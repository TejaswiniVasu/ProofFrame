import React from "react";
import result from "./docs/nemotron.json";
export function VisionProof({ compact = false, open }) {
  const diff = result.total - result.promised;
  const root = "https://tejaswinivasu.github.io/ProofFrame/";
  return (
    <div className={"vision " + (compact ? "summaryProof" : "detailProof")}>
      <div>
        <small>NVIDIA NEMOTRON 3.5 SUPER VL</small>
        <h3>Verified price gap · ${diff}</h3>
      </div>
      {compact ? (
        <>
          <div className="routeProof">
            <b>${result.promised}</b> pricing page <span>→</span>{" "}
            <b>${result.total}</b> checkout
          </div>
          <button onClick={open}>Inspect AI result ↗</button>
        </>
      ) : (
        <>
          <p>{result.observed}</p>
          <a href="https://github.com/TejaswiniVasu/ProofFrame/issues/1" target="_blank" rel="noreferrer">View GitHub issue #1 · sent via Composio ↗</a>
          <div className="proofLinks">
            <span>
              Nebius Token Factory · saved run ·{" "}
              {result.verifiedAt.slice(0, 10)}
            </span>
            <a href={root + "nemotron.json"} target="_blank" rel="noreferrer">
              Result JSON ↗
            </a>
          </div>
        </>
      )}
    </div>
  );
}
