import http from "node:http";
import fs from "node:fs";
import { build } from "esbuild";
import { config, send } from "./providers.js";
import { languages, fixture, cases } from "./fixture.js";
import { run } from "./audit.js";
await build({
  entryPoints: ["ui.jsx"],
  bundle: true,
  outdir: "dist",
  loader: { ".woff2": "dataurl" },
  minify: true,
});
const dir = process.env.PF_TEST ? "data/tests" : "data/workspace";
fs.mkdirSync(dir, { recursive: true });
const file = dir + "/history.json",
  history = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : [];
for (const a of history)
  if (a.running) {
    a.running = false;
    a.error = "Interrupted";
  }
const save = () => {
  fs.writeFileSync(file + ".tmp", JSON.stringify(history));
  fs.renameSync(file + ".tmp", file);
};
const port = Number(process.env.PORT || 4319),
  base = "http://127.0.0.1:" + port;
const clients = new Set();
function publish() {
  save();
  for (const r of clients) r.write("data: " + JSON.stringify(history) + "\n\n");
}
const pending = new Set();
http
  .createServer(async (req, res) => {
    const reply = (data, type = "application/json", code = 200) => {
      res.writeHead(code, {
        "Content-Type": type,
        "Cache-Control": "no-store",
        "X-Frame-Options": "DENY",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(type === "application/json" ? JSON.stringify(data) : data);
    };
    try {
      if (
        req.headers.host !== "127.0.0.1:" + port ||
        (req.headers.origin && req.headers.origin !== base)
      )
        return reply({}, undefined, 403);
      const { pathname: path, searchParams: q } = new URL(req.url, base);
      if (path === "/")
        return reply(
          '<!doctype html><html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>ProofFrame · Product integrity</title><link rel=stylesheet href=/ui.css><body><div id=root></div><script src=/ui.js></script></body></html>',
          "text/html",
        );
      if (["/ui.css", "/ui.js"].includes(path))
        return reply(
          fs.readFileSync("dist" + path),
          path.endsWith("css") ? "text/css" : "text/javascript",
        );
      if (/^\/\d+-\d+[ab]\.jpg$/.test(path))
        return reply(fs.readFileSync(dir + path), "image/jpeg");
      if (/^\/orbit\/\d$/.test(path))
        return reply(
          fixture(
            Number(path.at(-1)),
            Object.hasOwn(languages, q.get("lang")) ? q.get("lang") : "en",
            q.get("fixed") === "1",
          ),
          "text/html",
        );
      if (path === "/config") return reply(config);
      if (path === "/history") return reply(history);
      if (path === "/events") {
        res.writeHead(200, { "Content-Type": "text/event-stream" });
        clients.add(res);
        res.on("close", () => clients.delete(res));
        return res.write("data: " + JSON.stringify(history) + "\n\n");
      }
      if (
        req.method !== "POST" ||
        req.headers["content-type"] !== "application/json"
      )
        return reply({}, undefined, 404);
      let raw = "";
      for await (const b of req) {
        raw += b;
        if (raw.length > 8000) throw Error("Too large");
      }
      const d = JSON.parse(raw);
      if (path === "/run") {
        if (history[0]?.running) throw Error("Audit already running");
        if (!Object.hasOwn(languages, d.lang)) throw Error("Choose language");
        if (
          d.live &&
          (!config.nebius ||
            !config.tavily ||
            !config.origin ||
            !d.url.startsWith("https://") ||
            new URL(d.url).origin !== config.origin ||
            new URL(d.url).username ||
            new URL(d.url).password)
        )
          throw Error("Check keys and AUDIT_ORIGIN in .env");
        const a = {
          id: Date.now(),
          lang: d.lang,
          url: d.live ? d.url : base + "/orbit/0",
          name: d.live ? new URL(d.url).hostname : "Orbit Workspace",
          fixed: !d.live && !!d.fixed,
          live: !!d.live,
          log: [],
          findings: [],
          running: true,
          phase: "Starting Chrome",
        };
        history.unshift(a);
        publish();
        run(a, publish, base, dir)
          .catch((err) => {
            a.error = err.message.slice(0, 240);
          })
          .finally(() => {
            a.running = false;
            publish();
          });
        return reply(a.id);
      }
      if (path === "/send") {
        const f = history.find((a) => a.id === d.id)?.findings[d.index],
          key = [d.id, d.index, d.name].join();
        if (!f || pending.has(key) || f.sent.includes(d.name))
          throw Error("Invalid or duplicate action");
        pending.add(key);
        try {
          await send(d.name, f);
          f.sent.push(d.name);
          publish();
          return reply(true);
        } finally {
          pending.delete(key);
        }
      }
      reply({}, undefined, 404);
    } catch (err) {
      reply({ error: err.message }, undefined, 400);
    }
  })
  .listen(port, "127.0.0.1", () => console.log(base));
