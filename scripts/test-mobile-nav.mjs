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

  for (const width of [320, 360, 390, 540, 680, 760, 850, 900, 1024, 1280, 1440, 1600, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    const header = page.locator(".gh-top");
    const geometry = await header.evaluate(element => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
    }));
    assert(geometry.scrollWidth <= geometry.clientWidth + 1, `Header contents overflow at ${width}px: ${JSON.stringify(geometry)}`);
    assert(geometry.documentWidth <= geometry.viewportWidth + 1, `The page overflows horizontally at ${width}px: ${JSON.stringify(geometry)}`);
  }
  await page.setViewportSize({ width: 390, height: 844 });

  const menu = page.getByRole("button", { name: "Open navigation" });
  await menu.waitFor({ state: "visible" });
  assert.equal(await menu.getAttribute("aria-expanded"), "false");

  await menu.click();
  const drawer = page.locator("#precedent-mobile-navigation");
  await drawer.waitFor({ state: "visible" });
  assert((await drawer.getAttribute("class") || "").split(/\s+/).includes("show"), "Drawer did not enter its open state.");
  await drawer.getByText("My matters", { exact: true }).click();
  const authDialog = page.getByRole("dialog");
  await authDialog.waitFor({ state: "visible" });
  await authDialog.getByText("New account registration is paused. Existing accounts can still sign in. Public pages remain open to browse.", { exact: true }).waitFor({ state: "visible" });
  assert.equal(await authDialog.getByRole("button", { name: "Create an account" }).count(), 0, "The homepage private-workspace dialog must not expose a registration bypass.");
  await page.getByRole("button", { name: "Close sign-in dialog" }).click();
  await authDialog.waitFor({ state: "hidden" });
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
    "Glossary",
    "Templates",
    "Societies",
    "Mentors",
    "Studio",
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

  for (const width of [900, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    const laptopMenu = page.getByRole("button", { name: "Open navigation" });
    await laptopMenu.waitFor({ state: "visible" });
    await laptopMenu.click();
    await drawer.waitFor({ state: "visible" });
    const laptopHeader = await page.locator(".gh-top").boundingBox();
    const laptopDrawer = await drawer.boundingBox();
    assert(laptopHeader && laptopDrawer, `Header or drawer has no layout box at ${width}px.`);
    assert(Math.abs(laptopDrawer.y - (laptopHeader.y + laptopHeader.height)) <= 1, `The drawer must align below the header at ${width}px.`);
    await page.keyboard.press("Escape");
    await drawer.waitFor({ state: "hidden" });
  }
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto(origin + "/problems", { waitUntil: "domcontentloaded" });
  const publicMenu = page.getByRole("button", { name: "Open navigation" });
  await publicMenu.waitFor({ state: "visible" });
  await publicMenu.click();
  const publicNav = page.locator("#precedent-site-nav-links");
  await publicNav.waitFor({ state: "visible" });
  for (const label of ["Problems", "Projects", "Guides", "Societies", "Mentors", "Sprint", "About"]) {
    await publicNav.getByRole("link", { name: label, exact: true }).waitFor({ state: "visible" });
  }
  await page.keyboard.press("Escape");
  await publicNav.waitFor({ state: "hidden" });
  assert.equal(await page.getByRole("button", { name: "Open navigation" }).getAttribute("aria-expanded"), "false");

  await page.goto(origin + "/problems/new", { waitUntil: "domcontentloaded" });
  await page.getByText("New account registration is paused.", { exact: false }).waitFor({ state: "visible" });
  const problemForm = page.locator("form.public-form");
  await problemForm.waitFor({ state: "visible" });
  const problemTitle = page.getByLabel("Problem title");
  assert.equal(await problemTitle.evaluate(el => el.maxLength), 140, "Problem titles must have a 140-character limit.");
  await problemTitle.fill("Short");
  assert.equal(await problemTitle.evaluate(el => el.checkValidity()), false, "A problem title shorter than eight characters must fail validation.");
  await problemTitle.fill('Housing: "what next?" & more');
  assert.equal(await problemTitle.inputValue(), 'Housing: "what next?" & more', "Special characters must remain intact in the problem title.");
  await problemTitle.fill('Housing workflow: what next?');
  await page.getByLabel("Who has this problem?").fill("Volunteer advisers at a fictional community clinic.");
  await page.getByLabel("How often does it happen?").fill("Not yet verified; frequency to be confirmed.");
  await page.getByLabel("What is the current workaround?").fill("Staff copy information between a shared inbox and spreadsheet.");
  await page.getByLabel("Synthetic example input").fill("A fictional tenant asks for help with an unclear notice.");
  await page.getByLabel("Expected example output").fill("A human-reviewed summary with missing details and uncertainty.");
  await page.getByLabel("What would a good outcome look like?").fill("A reviewer can identify missing information and next steps.");
  await page.getByLabel("Acceptance tests").fill("Missing dates are flagged; no legal advice is generated.");
  await page.getByLabel("How will you know the first version is done?").fill("All acceptance tests pass on the synthetic sample.");
  await page.getByLabel("What must the tool never do?").fill("Never identify a client or make a legal decision.");
  assert.equal(await problemForm.evaluate(el => el.checkValidity()), false, "The synthetic-data confirmation must be required.");
  await page.getByRole("checkbox").check();
  assert.equal(await problemForm.evaluate(el => el.checkValidity()), true, "A complete synthetic problem brief should pass browser validation.");
  await page.getByRole("button", { name: "Publish public problem" }).click();
  const submissionStatus = page.locator(".public-status[role=\"status\"]");
  await submissionStatus.waitFor({ state: "visible" });
  const submissionNotice = await submissionStatus.innerText();
  assert(/temporarily unavailable|Sign in to publish|could not reach the publishing service/i.test(submissionNotice), "Unauthenticated or unavailable submission must show a friendly error without publishing data.");

  await page.goto(origin + "/build", { waitUntil: "domcontentloaded" });
  const builderForm = page.locator("form.builder-form");
  await builderForm.waitFor({ state: "visible" });
  const builderKey = page.locator('input[type="password"]');
  const builderModel = page.getByLabel("Model ID");
  const builderBrief = page.getByLabel("Describe the legal project");
  assert.equal(await builderBrief.evaluate(el => el.maxLength), 5000, "Builder brief must have a 5,000-character limit.");
  assert.equal(await page.getByRole("button", { name: /Build my project/ }).isDisabled(), true, "Builder must remain disabled until required fields are supplied.");
  await builderKey.fill("test-key-not-real");
  await builderModel.fill("test-model");
  await builderBrief.fill("A legal workflow tool for fictional case intake.");
  assert.equal(await page.getByRole("button", { name: /Build my project/ }).isDisabled(), true, "Builder must require external AI data-sharing acknowledgement.");
  await page.getByRole("checkbox").check();
  assert.equal(await page.getByRole("button", { name: /Build my project/ }).isDisabled(), false, "A complete builder brief with explicit provider data-sharing consent should enable the submit action.");
  const stored = await page.evaluate(() => JSON.stringify(Object.entries(localStorage)));
  assert(!stored.includes("test-key-not-real"), "Provider API keys must not be persisted in browser storage.");
  await page.locator('input[type="file"]').setInputFiles({ name: "large.txt", mimeType: "text/plain", buffer: Buffer.alloc(300001) });
  await page.getByRole("alert").filter({ hasText: "File must be under 300 KB." }).waitFor({ state: "visible" });

  await page.goto(origin + "/login", { waitUntil: "domcontentloaded" });
  const loginCard = page.locator(".law-login-card");
  await loginCard.waitFor({ state: "visible" });
  await loginCard.getByText("New account registration is currently paused. Existing members can still sign in, and public pages remain open to browse.", { exact: true }).waitFor({ state: "visible" });
  assert.equal(await loginCard.getByRole("button", { name: "Create an account" }).count(), 0, "The standalone login page must not expose registration while the launch gate is closed.");
  await loginCard.getByLabel("Email address").waitFor({ state: "visible" });

  for (const route of ["/problems/clinic-intake-triage", "/demos/casechronicle", "/societies", "/sprint", "/guides", "/projects/casechronicle", "/build", "/templates", "/community", "/safeguarding", "/about", "/problems", "/projects"]) {
    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(origin + route, { waitUntil: "domcontentloaded" });
      await page.locator("main h1").first().waitFor({ state: "visible" });
      if (route === "/societies") await page.getByRole("link", { name: "Download the one-page proposal" }).waitFor({ state: "visible" });
      if (route === "/problems/clinic-intake-triage") await page.getByText("New account registration is paused; existing members can still sign in and register interest.", { exact: false }).waitFor({ state: "visible" });
      if (route === "/build") await page.getByRole("link", { name: /No API key\? Prepare a problem brief instead/ }).waitFor({ state: "visible" });
      if (route === "/templates") await page.getByRole("link", { name: "Prepare a problem brief" }).waitFor({ state: "visible" });
      if (route === "/community") await page.getByText("only existing 18+ members can register interest.", { exact: false }).waitFor({ state: "visible" });
      if (route === "/safeguarding") await page.getByText("Current status: public preview, registration paused.", { exact: false }).waitFor({ state: "visible" });
      if (route === "/about") await page.getByText("Why it exists", { exact: false }).waitFor({ state: "visible" });
      const audit = await page.evaluate(() => ({
        h1Count: document.querySelectorAll("main h1").length,
        missingAlt: [...document.images].filter(image => !image.hasAttribute("alt")).map(image => image.src),
        horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1
      }));
      assert.equal(audit.h1Count, 1, `${route} must have exactly one main heading.`);
      assert.equal(audit.missingAlt.length, 0, `${route} contains images without an alt attribute: ${audit.missingAlt.join(", ")}`);
      assert.equal(audit.horizontalOverflow, false, `${route} overflows horizontally at ${width}px.`);
    }
  }

  await page.goto(origin + "/sprint", { waitUntil: "domcontentloaded" });
  await page.getByText("Newsletter subscriptions are temporarily paused while we finish the secure confirmation setup. The first issue will be announced here.", { exact: true }).waitFor({ state: "visible" });
  await page.goto(origin + "/sprint?waitlist=1", { waitUntil: "domcontentloaded" });
  await page.getByText("New account registration is paused. Sign in to an existing 18+ account to register interest.", { exact: false }).waitFor({ state: "visible" });

  await page.setViewportSize({ width: 390, height: 844 });
  const primaryTargets = await page.locator(".site-nav-menu, .site-nav-cta, .site-nav-account, a.public-button, button.public-button").evaluateAll(elements => elements.map(element => ({ label: element.textContent?.trim() || element.getAttribute("aria-label") || "unnamed", height: Math.round(element.getBoundingClientRect().height) })).filter(item => item.height > 0 && item.height < 44));
  assert.equal(primaryTargets.length, 0, `Primary interactive targets should be at least 44px high: ${JSON.stringify(primaryTargets)}`);

  console.log("Mobile navigation, registration-gate, thirteen public journeys, alt text, overflow, primary tap targets and form validation checks passed.");
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
