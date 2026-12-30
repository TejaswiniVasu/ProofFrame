import { run } from "./audit.js";
import { languages } from "./fixture.js";
import { mkdirSync, writeFileSync } from "node:fs";
import http from "node:http";
import { fixture } from "./fixture.js";
const lang = process.argv[2] || "hi";
if (!Object.hasOwn(languages, lang)) throw Error("Unknown language");
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, "http://localhost");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(
    fixture(+u.pathname.at(-1), lang, u.searchParams.get("fixed") === "1"),
  );
});
await new Promise((resolve) => srv.listen(0, "127.0.0.1", resolve));
const dir = "data/regression/" + Date.now();
mkdirSync(dir, { recursive: true });
try {
  const results = [];
  for (const fixed of [false, true]) {
    const a = { id: Number(fixed), fixed, lang, log: [], findings: [] };
    await run(a, () => {}, "http://127.0.0.1:" + srv.address().port, dir);
    results.push(a.findings);
  }
  const comparison = results[1].map((f, i) => ({
    journey: f.title,
    original: results[0][i].status,
    patched: f.status,
  }));
  console.table(comparison);
  writeFileSync(
    dir + "/report.json",
    JSON.stringify({ comparison, results }, null, 2),
  );
  if (
    comparison.some(
      (x) =>
        x.patched === "Failed" ||
        (x.original === "Passed" && x.patched !== "Passed"),
    )
  )
    process.exitCode = 1;
} finally {
  srv.close();
}
