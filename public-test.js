import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
fs.mkdirSync("data", { recursive: true });
const remote = process.argv[2];
const srv = http.createServer((req, res) => {
  const p = new URL(req.url, "http://localhost").pathname;
  if (!/^\/[\w./-]*$/.test(p) || p.includes("..")) return res.end();
  const f = "docs" + (p === "/" ? "/index.html" : p);
  if (!fs.existsSync(f)) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader(
    "Content-Type",
    {
      css: "text/css",
      js: "text/javascript",
      html: "text/html",
      jpg: "image/jpeg",
    }[f.split(".").pop()] || "application/json",
  );
  res.end(fs.readFileSync(f));
});
await new Promise((resolve) => srv.listen(0, "127.0.0.1", resolve));
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.setDefaultTimeout(18000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const root = remote || "http://127.0.0.1:" + srv.address().port + "/";
  await p.goto(root);
  const shot = async (name) => {
    await p.waitForTimeout(540);
    await p.evaluate(() =>
      Promise.all([...document.images].map((i) => i.decode())),
    );
    await p.screenshot({ path: "data/" + name + ".png" });
  };
  await p.getByText("View checkout").waitFor();
  await shot("main");
  await p.getByText("Inspect AI result ↗").click();
  await p.locator('a[href="https://github.com/TejaswiniVasu/ProofFrame/issues/1"]').waitFor({timeout:6000});
  assert.match(await p.locator(".detailProof").innerText(), /service fee/);
  await p.keyboard.press("Escape");
  assert.equal(await p.locator("button.row").count(), 10);
  for (const [i, n] of [
    [3, "checkout"],
    [5, "mobile"],
    [4, "hindi"],
    [7, "privacy"],
  ]) {
    await p.locator("button.row").nth(i).click();
    await shot(n);
    await p.keyboard.press("Escape");
  }
  await p.evaluate(() => scrollTo(0, 0));
  await p.getByText("Run patched").click();
  await p.locator(".running").waitFor();
  await shot("progress");
  await p.locator(".running").waitFor({ state: "hidden" });
  assert.equal(await p.locator(".ring").textContent(), "100%");
  await shot("patched");
  await p.getByText("View checkout").click();
  await shot("fixed");
  assert.equal(await p.locator(".vision").count(), 0);
  await p.keyboard.press("Escape");
  await p.setViewportSize({ width: 390, height: 844 });
  await shot("phone");
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= 390));
  await p.goto(root + "orbit.html?case=3&lang=hi&fixed=0");
  await p.getByText("Review order").click();
  assert((await p.locator("h1").innerText()).includes("$24"));
  assert.deepEqual(errors, []);
  console.log("Public demo passed", root);
} finally {
  await b.close();
  srv.close();
}
