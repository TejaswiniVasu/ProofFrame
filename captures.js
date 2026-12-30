import http from "node:http";
import fs from "node:fs";
import { fixture, languages } from "./fixture.js";
import { run } from "./audit.js";
import assert from "node:assert/strict";
const dir = "docs/captures";
fs.mkdirSync(dir, { recursive: true });
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, "http://localhost");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(
    fixture(
      +u.pathname.at(-1),
      u.searchParams.get("lang"),
      u.searchParams.get("fixed") === "1",
    ),
  );
});
await new Promise((resolve) => srv.listen(0, "127.0.0.1", resolve));
try {
  const queue = Object.keys(languages).flatMap((lang) =>
    [false, true].map((fixed) => ({ fixed, lang })),
  );
  await Promise.all(
    [1, 2].map(async () => {
      while (queue.length) {
        const { fixed, lang } = queue.shift(),
          id = lang + Number(fixed);
        const a = {
          id,
          fixed,
          lang,
          name: "Orbit Workspace",
          log: [],
          findings: [],
        };
        await run(a, () => {}, "http://127.0.0.1:" + srv.address().port, dir);
        assert.equal(a.findings.length, 10);
        assert.equal(
          a.findings.filter((f) => f.status === "Failed").length,
          fixed ? 0 : lang === "en" ? 4 : 5,
        );
        for (const f of a.findings) {
          f.url =
            "./orbit.html?case=" +
            f.i +
            "&lang=" +
            lang +
            "&fixed=" +
            Number(fixed);
          f.before = "captures" + f.before;
          f.after = "captures" + f.after;
        }
        delete a.preview;
        fs.writeFileSync(dir + "/" + id + ".json", JSON.stringify(a));
        console.log(id, "verified");
      }
    }),
  );
} finally {
  srv.close();
}
