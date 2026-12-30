import { VisionProof } from "./VisionProof.jsx";
import { replay, play, subscribe, issue } from "./replay.js";
import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Scan,
  LayoutDashboard,
  Layers,
  History,
  Plug,
  Plus,
  ArrowUpRight,
  Download,
  Globe,
  ChevronRight,
  Search,
  X,
  CheckCircle2,
  AlertTriangle,
  CircleDashed,
  RefreshCw,
  Monitor,
  Smartphone,
  ArrowLeft,
  Activity,
  FileText,
  GitCompareArrows,
  Box,
  PanelLeft,
  Languages,
  Route,
} from "lucide-react";
import { languages } from "./fixture.js";
import "@fontsource-variable/inter/index.css";
import "./ui.css";
const tabs = [
    "Overview",
    "Evidence",
    "Journeys",
    "Languages",
    "Audit history",
    "Integrations",
  ],
  icons = [LayoutDashboard, Layers, Route, Languages, History, Plug],
  states = ["Failed", "Review", "Passed"],
  colors = ["#ef645b", "#eda336", "#1eab85"];
async function post(path, d) {
  const r = await fetch("/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(d),
  });
  const v = await r.json();
  if (!r.ok) throw Error(v.error);
  return v;
}
const stamp = (id) =>
  new Date(id).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
function Badge({ s }) {
  return <span className={"badge " + s}>{s}</span>;
}
function App() {
  const [list, set] = state([]),
    [cfg, C] = state({ targets: {} }),
    [tab, T] = state(0),
    [id, I] = state(),
    [modal, M] = state(false),
    [lang, L] = state("hi"),
    [mode, V] = state("Original"),
    [url, U] = state(""),
    [focus, F] = state(null),
    [filter, B] = state("All"),
    [search, Q] = state(""),
    [busy, D] = state(false),
    [error, E] = state("");
  useEffect(() => {
    if (replay) {
      subscribe(set, E);
      return;
    }
    fetch("/config")
      .then((r) => r.json())
      .then((x) => {
        C(x);
        U(x.origin);
      });
    const s = new EventSource("/events");
    s.onmessage = (e) => set(JSON.parse(e.data));
    return () => s.close();
  }, []);
  const a = list.find((x) => x.id === id) || list[0],
    rows = a?.findings || [],
    counts = states.map((s) => rows.filter((f) => f.status === s).length),
    verified = counts[0] + counts[2],
    score = verified ? Math.round((100 * counts[2]) / verified) : null,
    f = rows[focus],
    prior = list.find(
      (x) =>
        x.id < a?.id &&
        x.name === a.name &&
        x.lang === a.lang &&
        !x.running &&
        !x.error,
    );
  function go(t) {
    T(t);
    F(null);
    B("All");
    Q("");
    E("");
    window.scrollTo(0, 0);
  }
  function choose(x) {
    I(x.id);
    go(0);
  }
  async function start(d) {
    D(true);
    E("");
    try {
      I(replay ? await play(d) : await post("run", d));
      go(0);
      M(false);
    } catch (e) {
      E(e.message);
    } finally {
      D(false);
    }
  }
  useEffect(() => {
    const esc = (e) => {
      if (e.key === "Escape") {
        F(null);
        M(false);
      }
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  const originalVision =
    replay && a?.sourceId === "hi0" && !a.running && !a.error;
  const audit = (
    <button
      className="primary"
      disabled={busy || list[0]?.running}
      onClick={() => {
        M(true);
        E("");
      }}
    >
      <Plus />
      {replay ? "New replay" : "New audit"}
    </button>
  );
  function exportData() {
    const link = document.createElement("a");
    link.download = "ProofFrame-" + a.id + ".json";
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify({ ...a, score }, null, 2)]),
    );
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  const filtered = rows.filter(
    (x) =>
      (filter === "All" || x.status === filter) &&
      (x.title + x.claim + x.observed)
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <aside>
        <div className="brand">
          <Scan />
          ProofFrame
        </div>
        <small>WORKSPACE</small>
        {tabs.map((t, i) => {
          const Icon = icons[i];
          return (
            <button
              aria-label={t}
              key={t}
              className={tab === i ? "on" : ""}
              onClick={() => go(i)}
            >
              <Icon />
              {t}
            </button>
          );
        })}
        <footer>
          <div className="avatar">PF</div>
          <div>
            ProofFrame<sub>{replay ? "Public demo" : "Local workspace"}</sub>
          </div>
        </footer>
      </aside>
      <main>
        <header>
          <div>
            <PanelLeft /> <span>Workspace</span>
            <ChevronRight />
            {tabs[tab]}
          </div>
          {audit}
        </header>
        <article>
          {error && !modal && <p className="error">{error}</p>}
          {tab === 5 ? (
            <>
              <h1>Integrations</h1>
              <p>
                {replay ? (
                  <>
                    The public demo runs without keys.{" "}
                    <a href="https://youtu.be/OUREMjwnIfE" target="_blank" rel="noreferrer">Watch the 50-second demo</a>{" · "}
                    <a href="https://github.com/TejaswiniVasu/ProofFrame">
                      Get the connected edition on GitHub
                    </a>
                    .
                  </>
                ) : (
                  "Server credentials stay in .env. Restart after editing."
                )}
                Configuration does not confirm connectivity.
              </p>
              {Object.entries({
                "Nebius Token Factory · NVIDIA Nemotron 3.5 Super VL":
                  cfg.nebius,
                "Tavily Search + Extract": cfg.tavily,
                "Authorized origin": cfg.origin,
                ...cfg.targets,
              }).map(([k, v]) => (
                <section key={k} className="line">
                  {k}
                  <b>
                    {v === true
                      ? "Key present"
                      : v || (replay ? "Local edition" : "Not configured")}
                  </b>
                </section>
              ))}
              <p>
                Composio actions require a connected account and destination for
                each service. No tickets or messages are sent automatically.
              </p>
            </>
          ) : tab === 4 || tab === 3 ? (
            <>
              <h1>{tabs[tab]}</h1>
              <p>
                {tab === 3
                  ? "Most recent audit per browser locale. Only the sample checkout label is localized."
                  : "Select an audit to inspect its evidence."}
              </p>
              {(tab === 3
                ? Object.keys(languages).map(
                    (l) => list.find((x) => x.lang === l) || { lang: l },
                  )
                : list
              ).map((x) => (
                <button
                  className="line"
                  key={x.id || x.lang}
                  onClick={() => (x.id ? choose(x) : (L(x.lang), M(true)))}
                >
                  {languages[x.lang]} · {x.name || "Run sample"}{" "}
                  {x.id && (
                    <span>
                      {stamp(x.id)} ·{" "}
                      {x.live ? "Live" : x.fixed ? "Patched" : "Original"} ·{" "}
                      {x.findings.filter((y) => y.status === "Failed").length}{" "}
                      failed
                    </span>
                  )}
                  <ChevronRight />
                </button>
              ))}
            </>
          ) : !a ? (
            <section className="empty">
              <Scan size={48} />
              <h1>Do your product promises hold up?</h1>
              <p>
                Watch Chrome check ten journeys in a sample workspace, then
                explore the evidence.
              </p>
              {audit}
            </section>
          ) : (
            <>
              <div className="line heading">
                <div>
                  <small className="eyebrow">
                    {a.live
                      ? "PUBLIC SITE · AI REVIEW"
                      : "SAMPLE PRODUCT · " +
                        (a.fixed ? "PATCHED" : "ORIGINAL")}
                  </small>
                  <h1>{a.name}</h1>
                  <div className="meta">
                    <Globe />
                    {languages[a.lang]} <i /> <History />
                    {stamp(a.id)} <i />{" "}
                    {a.live
                      ? "Nemotron VL"
                      : replay
                        ? "Chrome replay"
                        : "Chrome checks"}
                  </div>
                </div>
                <div className="actions">
                  <button
                    onClick={() =>
                      a.live
                        ? (V("Live"), U(a.url), L(a.lang), M(true))
                        : start({ fixed: a.fixed, lang: a.lang })
                    }
                    disabled={busy || list[0]?.running}
                  >
                    <RefreshCw />
                    {replay ? "Replay" : "Retest"}
                  </button>
                  <button onClick={exportData}>
                    <Download />
                    Export
                  </button>
                  <button onClick={() => window.print()}>
                    <FileText />
                    Print
                  </button>
                </div>
              </div>
              {tab === 0 && !a.live && !a.running && (
                <div className="guide">
                  <div>
                    <small>
                      {replay ? "RECORDED IN CHROME" : "LOCAL BROWSER"} · ORBIT
                    </small>
                    <h2>
                      {a.fixed
                        ? "What changed after the fix?"
                        : "A $20 promise. A $24 checkout."}
                    </h2>
                    <p>
                      {a.fixed
                        ? "Check the updated total and compare the two releases."
                        : "Inspect the extra fee, then compare the patched release."}
                    </p>
                  </div>
                  <div className="actions">
                    <button onClick={() => F(3)}>
                      View checkout <ArrowUpRight />
                    </button>
                    <button
                      disabled={busy || list[0]?.running}
                      onClick={() => start({ fixed: !a.fixed, lang: a.lang })}
                    >
                      <GitCompareArrows />
                      {a.fixed ? "View original" : "Run patched"}
                    </button>
                  </div>
                </div>
              )}
              {originalVision && tab === 0 && (
                <VisionProof compact open={() => F(3)} />
              )}
              {a.error && <p className="error">Incomplete audit · {a.error}</p>}
              {a.running && (
                <section className="running">
                  <div>
                    <Activity /> {a.phase}
                    <p>
                      {rows.length} of {a.total || "…"} checks complete
                    </p>
                    <progress value={rows.length} max={a.total || 1} />
                  </div>
                  {a.preview && <img src={a.preview} />}
                </section>
              )}
              {tab === 0 && (
                <section className="summary">
                  <div className="score">
                    <div
                      className="ring"
                      style={{ "--angle": (score || 0) * 3.6 + "deg" }}
                    >
                      <strong>
                        {score ?? "–"}
                        <em>%</em>
                      </strong>
                    </div>
                    <div>
                      <h3>Integrity score</h3>
                      <p>
                        {counts[2]} of {verified} verified claims passed
                      </p>
                      <sub>{counts[1]} pending review excluded</sub>
                    </div>
                  </div>
                  <div className="breakdown">
                    <div className="line">
                      <h3>Promise coverage</h3>
                      <span>{rows.length} claims</span>
                    </div>
                    <div className="bar">
                      {[2, 0, 1].map(
                        (n) =>
                          counts[n] > 0 && (
                            <i
                              key={n}
                              style={{ flex: counts[n], background: colors[n] }}
                            />
                          ),
                      )}
                    </div>
                    <div className="line">
                      {[2, 0, 1].map((n) => (
                        <button key={n} onClick={() => B(states[n])}>
                          <i style={{ background: colors[n] }} />
                          {states[n]} <b>{counts[n]}</b>
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              )}
              {tab === 2 ? (
                <>
                  <h2>Journey timeline</h2>
                  {rows.map((x, n) => (
                    <button key={n} className="line" onClick={() => F(n)}>
                      {x.title}
                      <span>{x.steps.join(" → ")}</span>
                      <Badge s={x.status} />
                    </button>
                  ))}
                </>
              ) : (
                <section className="table">
                  <div className="line tools">
                    <h2>
                      {tab === 1 ? "Evidence explorer" : "Promise checks"}
                    </h2>
                    <label>
                      <Search />
                      <input
                        placeholder="Search checks"
                        value={search}
                        onChange={(e) => Q(e.target.value)}
                      />
                    </label>
                  </div>
                  <div className="filters">
                    {["All", ...states].map((s, n) => (
                      <button
                        key={s}
                        className={filter === s ? "active" : ""}
                        onClick={() => B(s)}
                      >
                        {s} <b>{n ? counts[n - 1] : rows.length}</b>
                      </button>
                    ))}
                  </div>
                  <div className="row head">
                    <span>Product promise</span>
                    <span>Observed experience</span>
                    <span>Status</span>
                    <span>Evidence</span>
                  </div>
                  {filtered.map((x) => {
                    const old = prior?.findings.find(
                      (y) => y.claim === x.claim,
                    );
                    return (
                      <button
                        className="row"
                        key={rows.indexOf(x)}
                        onClick={() => F(rows.indexOf(x))}
                      >
                        <div>
                          <b>{x.title}</b>
                          <sub>{x.claim}</sub>
                        </div>
                        <span>{x.observed}</span>
                        <div>
                          <Badge s={x.status} />
                          {old && old.status !== x.status && (
                            <sub>Was {old.status}</sub>
                          )}
                        </div>
                        <div className="thumb">
                          <img src={x.after} />
                          <ChevronRight />
                        </div>
                      </button>
                    );
                  })}
                  {!filtered.length && (
                    <p style={{ padding: 25 }}>No matching checks yet.</p>
                  )}
                </section>
              )}
            </>
          )}
        </article>
      </main>
      {(modal || f) && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              M(false);
              F(null);
            }
          }}
        >
          <section className={modal ? "dialog" : "dialog wide"}>
            <button
              className="close"
              aria-label="Close"
              onClick={() => {
                M(false);
                F(null);
              }}
            >
              <X />
            </button>
            {modal ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  start({
                    lang,
                    live: mode === "Live",
                    fixed: mode === "Patched",
                    url,
                  });
                }}
              >
                <small className="eyebrow">PROOFFRAME</small>
                <h2>{replay ? "New replay" : "New audit"}</h2>
                <p>
                  {replay
                    ? "Select a recorded Chrome run. Replays use no credits."
                    : "Choose a product and browser language."}
                </p>
                Audit target
                <select value={mode} onChange={(e) => V(e.target.value)}>
                  <option value="Original">Orbit · Original sample</option>
                  <option value="Patched">Orbit · Patched sample</option>
                  {!replay && (
                    <option value="Live">Authorized public site · AI</option>
                  )}
                </select>
                {mode === "Live" && (
                  <>
                    Public URL
                    <input
                      required
                      type="url"
                      value={url}
                      onChange={(e) => U(e.target.value)}
                    />
                    <p>
                      Read-only page comparisons. This sends public content to
                      Tavily and screenshots to Nebius and may use credits.
                      Configure keys and AUDIT_ORIGIN first.
                    </p>
                    <label>
                      <input type="checkbox" required /> I have permission to
                      test and share this content.
                    </label>
                    <br />
                  </>
                )}
                Browser language
                <select value={lang} onChange={(e) => L(e.target.value)}>
                  {Object.entries(languages).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
                {error && <p className="error">{error}</p>}
                <button className="primary" disabled={busy || list[0]?.running}>
                  {replay ? "Play capture" : "Start audit"} <ArrowUpRight />
                </button>
              </form>
            ) : (
              <>
                <Badge s={f.status} />
                <h2>{f.title}</h2>
                <div className="pair">
                  {["Promise", "Reality"].map((s, i) => (
                    <div key={s}>
                      <h3>{s}</h3>
                      <p>{i ? f.observed : f.claim}</p>
                      <a
                        target="_blank"
                        rel="noreferrer"
                        href={i ? f.after : f.before}
                      >
                        <img src={i ? f.after : f.before} />
                      </a>
                    </div>
                  ))}
                </div>
                <p>
                  {f.steps.join(" → ")} ·{" "}
                  <a href={f.source || f.url} target="_blank" rel="noreferrer">
                    Open source ↗
                  </a>
                </p>
                {originalVision && f.i === 3 && <VisionProof />}
                {f.fix && (
                  <>
                    <h3>Recommended next step</h3>
                    <p>{f.fix}</p>
                  </>
                )}
                <div className="actions">
                  <button onClick={() => issue(f, originalVision && f.i === 3)}>
                    <Download />
                    Issue brief
                  </button>
                  <button disabled={focus === 0} onClick={() => F(focus - 1)}>
                    <ArrowLeft />
                    Previous
                  </button>
                  <button
                    disabled={focus === rows.length - 1}
                    onClick={() => F(focus + 1)}
                  >
                    Next
                    <ChevronRight />
                  </button>
                </div>
                {!replay && f.status !== "Passed" && (
                  <>
                    <h3>Engineering handoff</h3>
                    <p>
                      Share finding text and reproduction steps via Composio.
                      Configure destinations in Integrations.
                    </p>
                    <div className="actions">
                      {Object.entries(cfg.targets).map(([name, target]) => (
                        <button
                          key={name}
                          disabled={!target || busy || f.sent.includes(name)}
                          onClick={async () => {
                            if (
                              !confirm(
                                "Send this finding to " +
                                  name +
                                  " · " +
                                  target +
                                  "?",
                              )
                            )
                              return;
                            D(true);
                            try {
                              await post("send", {
                                name,
                                id: a.id,
                                index: focus,
                              });
                            } catch (e) {
                              alert(e.message);
                            } finally {
                              D(false);
                            }
                          }}
                        >
                          {name}
                          {f.sent.includes(name) ? " ✓" : ""}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
