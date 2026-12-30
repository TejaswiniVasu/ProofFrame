import assert from "node:assert/strict";
process.env.PF_TEST = "1";
process.env.PORT = "4391";
await import("./server.js");
const url = "http://127.0.0.1:4391";
async function test(fixed) {
  const r = await fetch(url + "/run", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ fixed, lang: "hi" }),
  });
  assert.equal(r.status, 200);
  for (let i = 0; i < 100; i++) {
    await new Promise((r) => setTimeout(r, 300));
    const [a] = await (await fetch(url + "/history")).json();
    if (a.running) continue;
    assert.ifError(a.error);
    console.log(a.findings.map((f) => f.title + " " + f.status));
    assert.equal(a.findings.length, 10);
    assert.equal(
      a.findings.filter((f) => f.status === "Failed").length,
      fixed ? 0 : 5,
    );
    for (const f of a.findings)
      assert.equal((await fetch(url + f.after)).status, 200);
    return;
  }
  throw Error("timeout");
}
await test(true);
await test(false);
process.exit();
