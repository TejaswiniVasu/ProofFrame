import fs from "node:fs";
import assert from "node:assert/strict";
import { send, config, checkAccess } from "./providers.js";
const read = (path) => JSON.parse(fs.readFileSync(path, "utf8"));
const result = read("docs/nemotron.json");
const checkout = read("docs/captures/hi0.json").findings.find((x) => x.i === 3);
assert.equal(result.promised, 20);
assert.equal(result.total, 24);
assert.equal(result.status, checkout.status);
const root = "https://tejaswinivasu.github.io/ProofFrame/";
const sample = {
  ...checkout,
  title: "[Sample] Orbit checkout adds a $4 fee to the $20 promise",
  claim:
    "**Demo fixture only.** Orbit is fictional. This example documents the original release. The patched fixture resolves it.\n\n**Promise** " +
    checkout.claim,
  observed:
    "**Observed by " +
    result.model +
    " via Nebius Token Factory**\n\n" +
    result.observed +
    "\n\n[Before](" +
    new URL(checkout.before, root) +
    ") · [After](" +
    new URL(checkout.after, root) +
    ") · [Saved model result](" +
    root +
    "nemotron.json)",
  fix: "**Expected** Show the final price up front. In the patched release checkout is $20.",
  url: new URL(checkout.url, root).href,
  steps: [
    "Open the original Hindi Orbit fixture",
    "Choose Review order",
    "Compare the total with the promise",
  ],
};
if (!process.argv.includes("--send")) {
  console.log(
    "Preview only. No network requests.",
    sample.title,
    sample.observed,
  );
} else {
  checkAccess("COMPOSIO");
  assert.equal(
    config.targets.GitHub,
    "TejaswiniVasu/ProofFrame",
    "Set the approved repository and connected account first",
  );
  const dir = "data";
  fs.mkdirSync(dir, { recursive: true });
  const receipt = dir + "/sample-issue.json";
  fs.writeFileSync(
    receipt,
    JSON.stringify({ status: "pending", title: sample.title }),
    { flag: "wx" },
  );
  const outcome = await send("GitHub", sample);
  const link = outcome?.html_url || outcome?.data?.html_url;
  assert.match(
    link || "",
    /^https:\/\/github\.com\/TejaswiniVasu\/ProofFrame\/issues\/\d+$/i,
    "Check delivery manually before retrying",
  );
  fs.writeFileSync(receipt, JSON.stringify({ status: "created", link }));
  console.log(link);
}
