# ProofFrame

**A $20 promise. A $24 checkout.** Find the gap with browser evidence.

[Watch the 50-second demo](https://youtu.be/OUREMjwnIfE) · [Explore the public demo](https://tejaswinivasu.github.io/ProofFrame/) · [Try the Orbit fixture](https://tejaswinivasu.github.io/ProofFrame/promises.html)

Open **View checkout**, inspect both screens and download an issue brief. Run **Run patched** and compare the same journey after the fix. New replay offers two releases in twelve browser locales. The public site replays recorded Chrome runs, without sending visitor information to a model. The linked Orbit pages are interactive. Replay history is temporary.

![ProofFrame checkout comparison](Evidence.png)

## What is live?

The public release contains 240 browser checks with paired screenshots from a fictional product. Scores count passes over resolved checks only. This benchmark measures the fixture, not model accuracy. The local connected edition supports real API calls. API credentials are not bundled. A live Tavily Search and Extract run returned [the Orbit fixture](https://tejaswinivasu.github.io/ProofFrame/promises.html) with the exact checkout claim. Composio authenticated successfully and returned the GitHub, Slack and Linear tool schemas. With approval, Composio created [GitHub sample issue #1](https://github.com/TejaswiniVasu/ProofFrame/issues/1) with both screenshots and the saved model result. Slack and Linear were not tested for delivery. A live Nebius Token Factory request to NVIDIA Nemotron 3.5 Super VL read the [$20 promise](docs/captures/hi0-3a.jpg) and [$24 checkout](docs/captures/hi0-3b.jpg) and identified the $4 service fee. [View the saved response](docs/nemotron.json) and [test assertions](verify-vision.js). In the original Hindi replay select **Inspect AI result**. Only this specific pair was submitted to Nemotron. The remaining checks are browser assertions.

- React renders the evidence, workflow and release comparisons. Node streams local run progress. Playwright takes before and after screenshots.
- Connected audits use Tavily Search and Extract. A direct Nebius Token Factory request to NVIDIA Nemotron 3.5 Super VL proposes checks anchored to exact quotes. A second stage sends source and target captures for visual comparison. No router or GPU VM is involved. These are visual checks of public pages. The model does not drive authenticated workflows.
- Composio sends an issue or message only after approval in the local app. Use Issue brief for a portable Markdown report.

## Rebuild and verify

Run npm ci, npm test, npm run build and node public-test.js. npm run captures regenerates the public dataset from the bundled fixture. node regression.js hi compares releases with a timestamped report in data/regression. A public GitHub Actions workflow checks the sample weekly and on demand. It has no sponsor keys.

For a single connected vision test, check the credit balance and disable paid overages first. Add PF_FREE_NEBIUS=yes to the local .env and run node --env-file=.env verify-vision.js. This sends only the two checkout images. It checks the quoted price, total and discrepancy. The flag records your confirmation and cannot enforce the provider's billing policy. Remove the flag afterward.

## Local setup

Local product-claim auditing workbench. Apache-2.0. Requires Node 24, npm and installed Google Chrome. Run commands from this directory.

    npm ci
    npm start

Open http://127.0.0.1:4319 (use this exact host). To seed an empty workspace use node --env-file-if-exists=.env demo.js instead of npm start. Stop with Ctrl+C. A double-click launcher is included for Windows. No keys are needed for Orbit.

## Reproduce the demo

Choose New audit → Orbit Original → Hindi. Watch the browser captures arrive. Inspect Checkout to see the advertised $20 and observed $24, including the fee. Click either image to open the original. Review the steps, filter failures, export JSON or print to PDF with filters cleared. Run Orbit Patched in Hindi to see the change. Historical comparisons use the most recent completed run of the same product and locale.

Eight checks are scored. Five fail in the original Hindi fixture. Three pass, giving 38% after rounding. All eight pass in the patched version. Two stay unscored because a download button does not prove delivery and permanent deletion is deliberately not confirmed. English already passes localization in the original fixture. Twelve browser locales are available. Only the patched sample checkout label is translated. The keyboard check verifies focus, not complete accessibility.

## Free-credit controls

Outbound API calls default to off. After checking each provider's remaining free allowance and disabling paid overages, enable only the verified services for the current session with PF_FREE_NEBIUS=yes, PF_FREE_TAVILY=yes or PF_FREE_COMPOSIO=yes. A full audit needs both Nebius and Tavily enabled before discovery. Budget for one basic Search and one basic Extract of up to five pages plus up to five model requests per audit. These switches cannot check balances or enforce billing limits at the provider. Clear them when finished.

## Optional connected mode

Copy .env.example to .env if missing. Never commit credentials. Restart the server after edits. The Integrations screen reports configuration only.

1. Create a Nebius Token Factory key and assign NEBIUS_API_KEY. Confirm access to nvidia/Nemotron-3.5-Super-VL in the Nebius catalog. No separate NVIDIA key or third-party inference router is used.
2. Set TAVILY_API_KEY and AUDIT_ORIGIN, for example https://staging.example.com without a trailing slash. Use a public, trusted staging origin you own or have authorization to test. Avoid private data and URL secrets. Only run sites you trust in this local prototype. Same-origin GET filtering is not a security sandbox.
3. Choose Authorized public site and confirm consent. Tavily Search and Extract retrieve public pages. The planning request selects up to four checks. Only exact quotes in retrieved text are accepted. Playwright captures source and target pages using a new context. Nemotron compares the screenshots. Treat visual conclusions as suggestions for human review. This mode uses credits and may cost money. Check balances first. It does not sign in, click through forms, or test private workflows. Static page comparisons can be inconclusive. No background or scheduled audits.
4. Optionally connect GitHub, Slack or Linear in Composio. Set COMPOSIO_API_KEY and COMPOSIO_USER_ID plus the service's connected account ID and destination from .env.example. Use owner/repo for GITHUB_REPO, channel ID for SLACK_CHANNEL, team ID for LINEAR_TEAM. Review destination and confirm per finding. Shares text, URL and steps, not image files. Check the remote destination before retrying an ambiguous delivery.

## Engineering notes

React, Inter and Lucide UI bundled by esbuild. Node HTTP server, server-sent events and Playwright. Local history and JPEG captures are stored in data/workspace, without encryption or automatic expiry. This is a single-user loopback app. Do not expose it publicly. The server uses a sequential audit pipeline, not independent long-running agents. No GPU VM is required. Test mode uses data/tests. Run npm test to execute offline request mocks, real browser checks against the two fixtures and a UI smoke test. These tests do not establish real sponsor connectivity. Ports 4391 and 4392 must be available. Preview screenshots are regenerated by the suite.

References
- https://nebius.com/services/token-factory/models/nvidia-nemotron-models-inference
- https://docs.tavily.com/documentation/api-reference/endpoint/extract
- https://docs.composio.dev/reference/api-reference/tools/postToolsExecuteByToolSlug


## Reproduce the GitHub handoff

Run `node sample-issue.js` to preview the checkout issue offline. The payload includes links to both captures and the recorded model response. The sender uses Composio's GITHUB_CREATE_AN_ISSUE tool. A connected GitHub account and explicit approval are required for delivery. Grant public_repo only. GitHub applies this permission across public repositories.

The sample sender restricts its destination to TejaswiniVasu/ProofFrame. Only the maintainer should use the --send flag. It writes a local pending receipt before sending and refuses to rerun if a receipt exists. After an ambiguous response check the repository and Composio logs before any retry. The local dashboard supports other configured destinations after separate approval. The hosted site never holds an API key.
