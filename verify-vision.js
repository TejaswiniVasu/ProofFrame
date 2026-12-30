import { readFileSync } from "node:fs";
import { infer } from "./providers.js";
import assert from "node:assert/strict";
if (
  !process.env.NEBIUS_API_KEY ||
  process.env.PF_FREE_CREDITS_CONFIRMED !== "yes"
)
  throw Error(
    "Check that free credits cover one request and paid overage is disabled. Set PF_FREE_CREDITS_CONFIRMED=yes only after checking.",
  );
const images = ["a", "b"].map((x) =>
  readFileSync("docs/captures/hi0-3" + x + ".jpg"),
);
const result = await infer(
  "Read the promised price in the first screenshot and the final total in the second. Return JSON with numeric promised and total, status Passed, Failed or Review, and a short observed explanation.",
  images,
);
assert.equal(Number(result.promised), 20);
assert.equal(Number(result.total), 24);
assert.equal(result.status, "Failed");
console.log(
  JSON.stringify(
    {
      model: "nvidia/Nemotron-3.5-Super-VL",
      verifiedAt: new Date().toISOString(),
      ...result,
    },
    null,
    2,
  ),
);
