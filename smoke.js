import { chromium } from "playwright";
import assert from "node:assert/strict";
process.env.PF_TEST = "1";
process.env.PORT = "4392";
await import("./server.js");
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1440, height: 980 } });
page.setDefaultTimeout(6000);
page.on("pageerror", console.error);
await page.goto("http://127.0.0.1:4392");
await page.locator("button.row").first().waitFor();
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(600);
await page.screenshot({ path: "Overview.png" });
await page.locator("button.row").nth(3).click();
await page.waitForTimeout(500);
await page.screenshot({ path: "Evidence.png" });
await page.locator(".close").click();
await page.getByText("New audit").click();
await page.locator("select").first().selectOption("Patched");
await page.getByText("Start audit").click();
await page.waitForFunction(
  () =>
    document.querySelector(".ring")?.textContent === "100%" &&
    document.querySelectorAll("button.row").length === 10,
  null,
  { timeout: 25000 },
);
await page.locator("button.row").nth(9).waitFor({ timeout: 25000 });
assert.equal(
  await page
    .locator(".ring")
    .innerText()
    .then((t) => t.replace(/\s/g, "")),
  "100%",
);
await page.locator(".running").waitFor({ state: "hidden" });
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(700);
await page.screenshot({ path: "Mobile.png" });
assert(await page.evaluate(() => document.documentElement.scrollWidth <= 390));
await browser.close();
console.log("UI passed");
process.exit();
