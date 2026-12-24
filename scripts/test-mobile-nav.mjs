import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

const origin = "http://127.0.0.1:3000";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "3000"], {
  env: { ...process.env, NEXT_PUBLIC_SITE_URL: origin },
  stdio: "inherit"
});
let browser;

try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(origin);
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {}
    await delay(1000);
  }
  assert(ready, "Next.js production server did not become ready.");

  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  await page.goto(origin, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.locator(".gh-top").waitFor({ state: "visible" });

  const menu = page.getByRole("button", { name: "Open navigation" });
  await menu.waitFor({ state: "visible" });
  assert.equal(await menu.getAttribute("aria-expanded"), "false");

  await menu.click();
  const drawer = page.locator("#precedent-mobile-navigation");
  await drawer.waitFor({ state: "visible" });
  assert((await drawer.getAttribute("class") || "").split(/\s+/).includes("show"), "Drawer did not enter its open state.");
  assert.equal(await page.locator(".gh-top").getByRole("button", { name: "Close navigation" }).getAttribute("aria-expanded"), "true");

  const headerBox = await page.locator(".gh-top").boundingBox();
  const drawerBox = await drawer.boundingBox();
  assert(headerBox && drawerBox, "Header or drawer has no layout box.");
  assert.equal(Math.round(headerBox.height), 66, "The mobile header should be 66px high at 390px.");
  console.log("Mobile drawer geometry", { headerBox, drawerBox });
  assert(Math.abs(drawerBox.y - (headerBox.y + headerBox.height)) <= 1, "The drawer must begin directly below the mobile header.");

  const backdrop = page.locator(".gh-sidebar-backdrop");
  await backdrop.waitFor({ state: "visible" });
  const layers = await page.evaluate(() => ({
    drawer: Number.parseInt(getComputedStyle(document.querySelector("#precedent-mobile-navigation")).zIndex, 10),
    backdrop: Number.parseInt(getComputedStyle(document.querySelector(".gh-sidebar-backdrop")).zIndex, 10)
  }));
  assert(layers.drawer > layers.backdrop, "The drawer must layer above its backdrop.");

  for (const label of [
    "Find a problem to build",
    "CaseChronicle demo",
    "Browse projects",
    "Search Precedent",
    "Sprint plan",
    "Practical guides",
    "About Precedent",
    "Founding cohort",
    "Builder (optional)",
    "My matters"
  ]) {
    await drawer.getByText(label, { exact: true }).waitFor({ state: "visible" });
  }

  await backdrop.click({ position: { x: 350, y: 200 } });
  await drawer.waitFor({ state: "hidden" });
  assert.equal(await page.getByRole("button", { name: "Open navigation" }).getAttribute("aria-expanded"), "false");

  await page.getByRole("button", { name: "Open navigation" }).click();
  await drawer.waitFor({ state: "visible" });
  await page.keyboard.press("Escape");
  await drawer.waitFor({ state: "hidden" });
  assert.equal(await page.getByRole("button", { name: "Open navigation" }).getAttribute("aria-expanded"), "false");

  await page.goto(origin + "/problems", { waitUntil: "domcontentloaded" });
  const publicMenu = page.getByRole("button", { name: "Open navigation" });
  await publicMenu.waitFor({ state: "visible" });
  await publicMenu.click();
  const publicNav = page.locator("#precedent-site-nav-links");
  await publicNav.waitFor({ state: "visible" });
  for (const label of ["Problems", "Projects", "Sprint", "Community", "About", "Guides"]) {
    await publicNav.getByRole("link", { name: label, exact: true }).waitFor({ state: "visible" });
  }
  await page.keyboard.press("Escape");
  await publicNav.waitFor({ state: "hidden" });
  assert.equal(await page.getByRole("button", { name: "Open navigation" }).getAttribute("aria-expanded"), "false");

  console.log("Homepage and public-page mobile navigation passed at 390x844: menu visibility, drawer alignment, layering, all links, backdrop close and Escape close.");
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
