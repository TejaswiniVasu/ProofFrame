import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { infer, discover, config, checkAccess } from "./providers.js";
import { cases, languages } from "./fixture.js";
export async function run(a, publish, base, dir) {
  const log = (s) => {
    a.phase = s;
    a.log.push(s);
    publish();
  };
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-background-networking"],
  });
  try {
    let jobs = [];
    if (a.live) {
      checkAccess("NEBIUS", "TAVILY");
      log("Discovering public claims with Tavily");
      const pages = await discover(a.url);
      log("Planning visual checks with Nemotron");
      const plan = await infer(
        'Select up to four verifiable claims. Return {"checks":[{"title":"short category","claim":"exact quote","source":0,"path":"/public-evidence-page"}]}. Source is zero-based page index. Use only paths in the input. ' +
          JSON.stringify(pages),
      );
      for (const j of plan.checks.slice(0, 4)) {
        const source = pages[j.source];
        if (!source || !j.claim || !source.text.includes(j.claim)) continue;
        const url = new URL(j.path, a.url).href;
        jobs.push({
          title: String(j.title),
          claim: j.claim,
          url: pages.some((p) => p.url === url) ? url : source.url,
          source: source.url,
        });
      }
      if (!jobs.length)
        throw Error(
          "No exact source quotes found. Try a different public page.",
        );
    } else
      jobs = cases.map(([title, claim], i) => ({
        title,
        claim,
        i,
        url:
          base +
          "/orbit/" +
          i +
          "?lang=" +
          a.lang +
          "&fixed=" +
          Number(a.fixed),
      }));
    a.total = jobs.length;
    for (const job of jobs) {
      const { i, url, title } = job;
      log("Inspecting " + title);
      const ctx = await browser.newContext({
        viewport: { width: i === 5 ? 375 : 960, height: 600 },
        locale: a.lang,
        serviceWorkers: "block",
        acceptDownloads: false,
      });
      try {
        const origin = new URL(url).origin;
        await ctx.route("**/*", (route) => {
          const req = route.request();
          return new URL(req.url()).origin === origin && req.method() === "GET"
            ? route.continue()
            : route.abort();
        });
        await ctx.routeWebSocket("**/*", (socket) => socket.close());
        const p = await ctx.newPage();
        p.setDefaultTimeout(10000);
        const open = async (u) => {
          const r = await p.goto(u, {
            waitUntil: "domcontentloaded",
            timeout: 20000,
          });
          if (!r?.ok() || new URL(p.url()).origin !== origin)
            throw Error("Page unavailable");
          await p.waitForTimeout(240);
        };
        let n = a.findings.length;
        const shot = async (suffix) => {
          const name = "/" + a.id + "-" + n + suffix + ".jpg";
          const bytes = await p.screenshot({
            type: "jpeg",
            quality: 84,
            animations: "disabled",
          });
          writeFileSync(dir + name, bytes);
          a.preview = name;
          publish();
          return bytes;
        };
        await open(job.source || url);
        const before = await shot("a");
        const steps = ["Open " + new URL(job.source || url).pathname];
        let result;
        if (!a.live) {
          const c = cases[i];
          await p.getByRole("button", { name: c[2], exact: true }).click();
          steps.push(c[2]);
          if (i === 6) {
            await p.keyboard.press("Tab");
            steps.push("Press Tab");
          }
          const heading = await p.locator("h1").innerText();
          const ok = [
            heading === "Subscription cancelled",
            heading === "Your export is ready",
            heading === "Welcome to your workspace",
            heading.endsWith("$20"),
            a.lang === "en" || heading !== "Confirm order",
            await p.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            await p
              .locator("button")
              .evaluate((b) => b === document.activeElement),
            false,
            heading === "Help center",
            heading === "Download invoice",
          ][i];
          const status =
            i === 7 || i === 9 ? "Review" : ok ? "Passed" : "Failed";
          result = {
            status,
            observed:
              i === 9
                ? "Download control visible. File delivery untested."
                : ok && i === 4
                  ? "Checkout label matches the fixture locale."
                  : ok && i === 5
                    ? "Control fits the mobile viewport."
                    : ok && a.fixed && [0, 1, 3].includes(i)
                      ? heading
                      : c[4],
            fix: i === 9 ? "Verify file delivery separately." : ok ? "" : c[5],
            detail: heading,
          };
        } else {
          await open(url);
          steps.push("Inspect " + new URL(url).pathname);
        }
        const after = await shot("b");
        if (a.live) {
          log("Reviewing screenshots with NVIDIA Nemotron");
          const r = await infer(
            "Review claim " +
              JSON.stringify(job.claim) +
              " against source and target screenshots in " +
              languages[a.lang] +
              '. Only pass or fail with direct visual proof. Repeated marketing copy is not proof. Otherwise Review. Return {"status":"Passed|Failed|Review","observed":"specific visual evidence","fix":"next step"}.',
            [before, after],
          );
          result = {
            status:
              ["Passed", "Failed"].includes(r.status) && r.observed
                ? r.status
                : "Review",
            observed: String(r.observed || "Insufficient evidence"),
            fix: String(r.fix || ""),
          };
        }
        a.findings.push({
          ...job,
          ...result,
          steps,
          before: "/" + a.id + "-" + n + "a.jpg",
          after: a.preview,
          sent: [],
        });
        publish();
      } finally {
        await ctx.close();
      }
    }
    log("Audit complete");
  } finally {
    await browser.close();
  }
}
