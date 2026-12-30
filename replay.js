import result from "./docs/nemotron.json";
import { languages } from "./fixture.js";
export const replay = document.querySelector("#root").dataset.replay === "yes";
let runs = [],
  notify;
export async function play({ lang, fixed }, instant = false) {
  if (!Object.hasOwn(languages, lang)) throw Error("Unknown locale");
  const r = await fetch("captures/" + lang + Number(!!fixed) + ".json");
  if (!r.ok) throw Error("Capture unavailable. Reload to retry.");
  const data = await r.json(),
    id = Date.now(),
    a = {
      ...data,
      id,
      sourceId: data.id,
      running: !instant,
      total: 10,
      findings: instant ? data.findings : [],
      phase: "Opening recorded session",
    };
  runs = [a, ...runs.slice(0, 29)];
  notify([...runs]);
  if (!instant)
    (async () => {
      for (const f of data.findings) {
        a.phase = "Replay · " + f.title;
        a.preview = f.before;
        notify([...runs]);
        await new Promise((r) => setTimeout(r, 300));
        a.preview = f.after;
        a.findings.push(f);
        notify([...runs]);
        await new Promise((r) => setTimeout(r, 300));
      }
      a.running = false;
      notify([...runs]);
    })();
  return id;
}
export function subscribe(set, fail) {
  notify = set;
  play({ lang: "hi", fixed: false }, true).catch((e) => fail(e.message));
}
export function issue(f, withProof = false) {
  const link = document.createElement("a");
  link.download = "ProofFrame-" + f.title.replace(/[^a-z0-9]/gi, "-") + ".md";
  link.href = URL.createObjectURL(
    new Blob(
      [
        [
          "# " + f.title,
          "**Claim** " + f.claim,
          "**Observed** " + f.observed,
          ...(withProof
            ? [
                result.model +
                  " · " +
                  result.observed +
                  " [Saved model output](" +
                  new URL("nemotron.json", location.href) +
                  ")",
              ]
            : []),
          "**Reproduce** " + f.steps.join(" → "),
          "**Recommendation** " + f.fix,
          "[Source](" + new URL(f.source || f.url, location.href) + ")",
          ...(replay
            ? [
                "[Before](" +
                  new URL(f.before, location.href) +
                  ") · [After](" +
                  new URL(f.after, location.href) +
                  ")",
              ]
            : []),
        ].join("\n\n"),
      ],
      { type: "text/markdown" },
    ),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
