import assert from "node:assert/strict";
Object.assign(process.env, {
  NEBIUS_API_KEY: "mock",
  TAVILY_API_KEY: "mock",
  AUDIT_ORIGIN: "https://sample.example",
  COMPOSIO_API_KEY: "mock",
  COMPOSIO_USER_ID: "user",
  GITHUB_ACCOUNT: "github",
  GITHUB_REPO: "test/repo",
  SLACK_ACCOUNT: "slack",
  SLACK_CHANNEL: "channel",
  LINEAR_ACCOUNT: "linear",
  LINEAR_TEAM: "team",
});
const { discover, infer, send } = await import("./providers.js");
const calls = [];
global.fetch = async (url, opts) => {
  const body = JSON.parse(opts.body);
  calls.push(url);
  if (url.endsWith("/search"))
    return Response.json({
      results: [{ url: "https://unrelated.example/test" }],
    });
  if (url.endsWith("/extract")) {
    assert.deepEqual(body.urls, ["https://sample.example/"]);
    return Response.json({
      results: [{ url: body.urls[0], raw_content: "Free" }],
    });
  }
  if (url.includes("tokenfactory")) {
    assert.equal(body.model, "nvidia/Nemotron-3.5-Super-VL");
    assert.equal(body.messages[1].content[1].type, "image_url");
    return Response.json({
      choices: [{ message: { content: '{"status":"Review"}' } }],
    });
  }
  assert.ok(body.arguments);
  assert.ok(body.connected_account_id);
  return Response.json({ successful: true });
};
for (const n of ["NEBIUS", "TAVILY", "COMPOSIO"])
  delete process.env["PF_FREE_" + n];
await assert.rejects(discover("https://sample.example/"), /TAVILY disabled/);
await assert.rejects(infer("blocked"), /NEBIUS disabled/);
await assert.rejects(send("Slack", { steps: [] }), /COMPOSIO disabled/);
assert.equal(calls.length, 0);
Object.assign(process.env, {
  PF_FREE_NEBIUS: "yes",
  PF_FREE_TAVILY: "yes",
  PF_FREE_COMPOSIO: "yes",
});
assert.equal((await discover("https://sample.example/"))[0].text, "Free");
assert.equal((await infer("test", [Buffer.from("fixture")])).status, "Review");
for (const name of ["GitHub", "Slack", "Linear"])
  await send(name, { title: "sample", steps: [] });
assert.equal(calls.length, 6);
console.log("Offline API request tests passed");
