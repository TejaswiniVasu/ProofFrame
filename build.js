import { build } from "esbuild";
import { writeFileSync as save } from "node:fs";
import { cases } from "./fixture.js";
await build({
  entryPoints: ["ui.jsx", "orbit.js"],
  outdir: "docs",
  bundle: true,
  minify: true,
  loader: { ".woff2": "dataurl" },
});
const meta =
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">';
save(
  "docs/index.html",
  meta +
    '<title>ProofFrame | Inspect the promise</title><meta name="description" content="Compare product promises with Chrome evidence across ten customer journeys. Replay the original and patched Orbit releases."><link rel="stylesheet" href="ui.css"><body><div id="root" data-replay="yes"></div><script src="ui.js"></script></body></html>',
);
save(
  "docs/orbit.html",
  meta +
    '<title>Orbit · interactive test fixture</title><body><script src="orbit.js"></script></body></html>',
);
save(
  "docs/promises.html",
  meta +
    "<title>Orbit Workspace | Test product</title><style>body{font:22px system-ui;max-width:720px;margin:6% auto;padding:20px;color:#211b49}li{margin:18px}</style><h1>Orbit Workspace</h1>Fictional QA fixture for ProofFrame. Test these claims on the original release.<ol>" +
    cases
      .map(
        (c, i) =>
          '<li><a href="orbit.html?case=' +
          i +
          '&lang=hi&fixed=0">' +
          c[1] +
          "</a></li>",
      )
      .join("") +
    "</ol>",
);
save("docs/.nojekyll", "");
