import { fixture, languages, cases } from "./fixture.js";
const q = new URLSearchParams(location.search);
const i = q.get("case"),
  lang = q.get("lang");
if (/^\d$/.test(i) && cases[i] && Object.hasOwn(languages, lang)) {
  document.open();
  document.write(fixture(+i, lang, q.get("fixed") === "1"));
  document.close();
} else document.body.textContent = "Select an Orbit journey from ProofFrame.";
