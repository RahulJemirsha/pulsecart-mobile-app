import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const projectDir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(projectDir, "screenshots");
const port = Number(process.env.PORT ?? 4173);
const appUrl = `http://127.0.0.1:${port}/`;
const figmaUrl = `${appUrl}figma-board.html`;

fs.mkdirSync(outDir, { recursive: true });

const server = spawn(process.execPath, ["scripts/serve.js"], {
  cwd: projectDir,
  env: { ...process.env, PORT: String(port) },
  stdio: "ignore",
});

async function waitForServer() {
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Preview server exited with code ${server.exitCode}.`);
    try {
      const response = await fetch(appUrl);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
  throw new Error(`Preview server did not start at ${appUrl}.`);
}

let browser;
try {
  await waitForServer();
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  await page.goto(figmaUrl);
  const boards = page.locator(".board");
  await boards.nth(0).screenshot({ path: path.join(outDir, "figma-evidence1.png") });
  await boards.nth(1).screenshot({ path: path.join(outDir, "figma-evidence2.png") });

  const imageUrl = `${appUrl}assets/pulsecart-mark.svg`;
  const sampleCatalog = [
    { id: 1, title: "Everyday Ceramic Mug", category: "home", price: 18.5, description: "A favorite for slow mornings and little rituals.", image: imageUrl, rating: { rate: 4.8, count: 72 } },
    { id: 2, title: "Soft Knit Weekend Sweater", category: "clothing", price: 42, description: "A cozy layer for unhurried weekends.", image: imageUrl, rating: { rate: 4.6, count: 51 } },
    { id: 3, title: "Minimal Gold Pendant", category: "jewelry", price: 29.99, description: "A small detail to keep close every day.", image: imageUrl, rating: { rate: 4.7, count: 38 } },
    { id: 4, title: "Canvas Everyday Tote", category: "accessories", price: 24.5, description: "Room for all the good things you find.", image: imageUrl, rating: { rate: 4.5, count: 27 } },
    { id: 5, title: "Glass Vase in Soft Rose", category: "home", price: 32, description: "A lovely home for a little bunch of flowers.", image: imageUrl, rating: { rate: 4.9, count: 19 } },
    { id: 6, title: "Classic Silver Hoop Earrings", category: "jewelry", price: 21, description: "An easy favorite for every day.", image: imageUrl, rating: { rate: 4.4, count: 45 } },
  ];

  await page.route("https://fakestoreapi.com/products?limit=6", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(sampleCatalog),
  }));
  await page.goto(appUrl);
  await page.waitForFunction(() => typeof window.showScreen === "function");
  await page.locator(".product-card").first().waitFor({ timeout: 15000 });
  const phone = page.locator("#phoneFrame");

  await page.evaluate(() => window.showScreen("signup"));
  await phone.screenshot({ path: path.join(outDir, "signup_screen_evidence.png") });
  await page.evaluate(() => window.triggerSignupError());
  await phone.screenshot({ path: path.join(outDir, "signup_error.png") });

  await page.evaluate(() => window.showScreen("login"));
  await phone.screenshot({ path: path.join(outDir, "login_screen_evidence.png") });
  await page.evaluate(() => window.triggerLoginError());
  await phone.screenshot({ path: path.join(outDir, "login_error.png") });

  await page.evaluate(() => window.showScreen("home"));
  await phone.screenshot({ path: path.join(outDir, "home-screen-evidence.png") });
  await phone.screenshot({ path: path.join(outDir, "evidence-detail-navigation.png") });
  await page.evaluate(() => window.openDetail(0));
  await phone.screenshot({ path: path.join(outDir, "evidence-detail-screen.png") });

  await page.evaluate(() => window.showScreen("storage"));
  await page.locator("#localStorageDump").screenshot({ path: path.join(outDir, "evidence-persistence.png") });
  await phone.screenshot({ path: path.join(outDir, "evidence-integrateScreen-persistence.png") });

  await page.evaluate(() => window.showScreen("home"));
  await page.evaluate(() => window.loadApiItems());
  await page.locator(".product-card").first().waitFor({ timeout: 15000 });
  await phone.screenshot({ path: path.join(outDir, "evidence-api-ux.png") });

  await page.evaluate(() => window.showScreen("home"));
  await page.locator("header").screenshot({ path: path.join(outDir, "evidence-menu-icon.png") });
  await page.evaluate(() => window.toggleMenu(true));
  await phone.screenshot({ path: path.join(outDir, "evidence-menu-items.png") });

  await page.evaluate(() => window.showScreen("settings"));
  await phone.screenshot({ path: path.join(outDir, "evidence-settings-screen.png") });
  await page.evaluate(() => window.showScreen("notifications"));
  await phone.screenshot({ path: path.join(outDir, "evidence-notification-configure.png") });
  await page.evaluate(() => window.fireTestNotification());
  await phone.screenshot({ path: path.join(outDir, "evidence-notification-alert.png") });

  await page.evaluate(() => window.showScreen("home"));
  assert.equal(await page.locator(".product-card").count(), 6, "The catalog should render six products.");
  await page.locator('[data-favorite="1"]').click();
  assert.deepEqual(
    await page.evaluate(() => JSON.parse(localStorage.getItem("pulsecart:favorites"))),
    [1],
    "Saving a favorite should persist it in local storage.",
  );
  await page.reload();
  await page.locator(".product-card").first().waitFor();
  assert.equal(await page.locator('[data-favorite="1"]').getAttribute("aria-pressed"), "true");

  await page.evaluate(() => window.showScreen("settings"));
  await page.locator("#pref-email").check({ force: true });
  await page.locator("#pref-currency").selectOption("CAD");
  await page.locator('#preferences-form button[type="submit"]').click();
  assert.deepEqual(
    await page.evaluate(() => JSON.parse(localStorage.getItem("pulsecart:preferences"))),
    { emailUpdates: true, personalized: true, currency: "CAD" },
    "Saving preferences should persist toggles and selection.",
  );

  await page.evaluate(() => window.showScreen("signup"));
  await page.locator("#signup-username").fill("Alex Morgan");
  await page.locator("#signup-email").fill("alex@example.com");
  await page.locator("#signup-password").fill("demo-pass-123");
  await page.locator('#signup-form button[type="submit"]').click();
  await page.locator(".site-header").waitFor();
  assert.equal(
    await page.evaluate(() => Boolean(JSON.parse(localStorage.getItem("pulsecart:account"))?.passwordHash)),
    true,
    "Sign-up should persist an account with a password hash.",
  );

  await page.evaluate(() => window.showScreen("signup"));
  await page.locator("#signup-username").fill("Alex Morgan");
  await page.locator("#signup-email").fill("alex@example.com");
  await page.locator("#signup-password").fill("demo-pass-123");
  await page.locator('#signup-form button[type="submit"]').click();
  assert.match(await page.locator("#signup-error").innerText(), /already exists/i);

  await page.evaluate(() => window.showScreen("login"));
  await page.locator("#login-email").fill("alex@example.com");
  await page.locator("#login-password").fill("wrong-password");
  await page.locator('#login-form button[type="submit"]').click();
  assert.match(await page.locator("#login-error").innerText(), /don't match/i);

  await page.locator("#login-password").fill("demo-pass-123");
  await page.locator('#login-form button[type="submit"]').click();
  await page.locator(".site-header").waitFor();

  console.log(`Captured 17 screenshots in ${outDir}`);
} finally {
  if (browser) await browser.close();
  server.kill();
}
