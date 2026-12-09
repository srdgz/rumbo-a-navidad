import { expect, test, type Page } from "@playwright/test";

const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;
const TAP_POINT = { x: 900, y: 520 };
const PAUSE_BUTTON = { x: GAME_WIDTH - 52, y: 46 };
const SAVE_KEY = "rumbo-a-navidad";
const ENDLESS_BUTTON = { x: GAME_WIDTH / 2 - 150, y: 580 };
const GOLDEN_CARD = { x: GAME_WIDTH / 2 + 190, y: 420 };
const INSTALL_HINT = { x: GAME_WIDTH / 2, y: 668 };
const PAUSE_EXIT = { x: GAME_WIDTH / 2 + 150, y: GAME_HEIGHT / 2 - 40 };

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

async function openLevel(page: Page): Promise<void> {
  await page.goto("/?nivel=1");
  await expect(page.locator("body")).toHaveAttribute("data-scene", "level");
}

async function expectScene(page: Page, scene: string): Promise<void> {
  await expect(page.locator("body")).toHaveAttribute("data-scene", scene);
}

async function throwUntilAGiftLeaves(page: Page, throwOnce: () => Promise<void>): Promise<void> {
  await expect(async () => {
    await throwOnce();
    await expect(page.locator("body")).not.toHaveAttribute("data-gifts", "8", { timeout: 600 });
  }).toPass({ timeout: 20_000 });
}

async function gamePoint(page: Page, x: number, y: number): Promise<{ x: number; y: number }> {
  const box = await page.locator("#game canvas").boundingBox();
  if (!box) throw new Error("Missing canvas");
  return { x: box.x + (x / GAME_WIDTH) * box.width, y: box.y + (y / GAME_HEIGHT) * box.height };
}

async function pressGame(page: Page, isMobile: boolean, target: { x: number; y: number }): Promise<void> {
  const point = await gamePoint(page, target.x, target.y);
  if (isMobile) await page.touchscreen.tap(point.x, point.y);
  else await page.mouse.click(point.x, point.y);
}

test("the menus lead from the title to level 1", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  await expectScene(page, "title");

  await page.keyboard.press("Enter");
  await expectScene(page, "name");
  const input = page.getByRole("textbox");
  await input.fill("Prueba");
  await input.press("Enter");

  await expectScene(page, "map");
  await expect(page.locator("body")).toHaveAttribute("data-unlocked", "1");
  await page.keyboard.press("Enter");
  await expectScene(page, "level");
  await expect(page.locator("body")).toHaveAttribute("data-level", "1");
  expect(errors).toEqual([]);
});

test("the name and the progress survive a reload", async ({ page }) => {
  await page.goto("/");
  await expectScene(page, "title");
  await page.evaluate((key) => {
    const levels = { 1: { stars: 2, bestScore: 900, bell: true } };
    const save = {
      version: 1,
      playerName: "Prueba",
      difficulty: "facil",
      levels,
      endlessBest: 0,
      goldenSleigh: false,
      audio: { music: 7, sfx: 8 },
    };
    localStorage.setItem(key, JSON.stringify(save));
  }, SAVE_KEY);

  await page.reload();
  await expectScene(page, "title");
  await page.keyboard.press("Enter");
  await expectScene(page, "map");
  await expect(page.locator("body")).toHaveAttribute("data-unlocked", "2");
  await expect(page.locator("body")).toHaveAttribute("data-total-stars", "2");

  await page.keyboard.press("Enter");
  await expectScene(page, "level");
  await expect(page.locator("body")).toHaveAttribute("data-level", "2");
  await expect(page.locator("body")).toHaveAttribute("data-hearts", "5");
});

test("the level pauses and resumes", async ({ page, isMobile }) => {
  await openLevel(page);
  if (isMobile) {
    const point = await gamePoint(page, PAUSE_BUTTON.x, PAUSE_BUTTON.y);
    await page.touchscreen.tap(point.x, point.y);
  } else {
    await page.keyboard.press("p");
  }
  await expectScene(page, "pause");

  await page.keyboard.press("Escape");
  await expectScene(page, "level");
});

test("the game boots into level 1 without errors", async ({ page }) => {
  const errors = collectErrors(page);
  await openLevel(page);

  await expect(page).toHaveTitle("Rumbo a Navidad");
  await expect(page.locator("#game canvas")).toBeVisible();
  await expect(page.getByRole("alert")).toBeHidden();
  await expect(page.locator("body")).toHaveAttribute("data-hearts", "3");
  await expect(page.locator("body")).toHaveAttribute("data-gifts", "8");
  expect(errors).toEqual([]);
});

test("a level can be opened from the address", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/?nivel=8");

  await expect(page.locator("body")).toHaveAttribute("data-scene", "level");
  await expect(page.locator("body")).toHaveAttribute("data-level", "8");
  await expect(page.locator("body")).toHaveAttribute("data-gifts", "15");
  await expect(page.locator("body")).toHaveAttribute("data-bell", "false");
  expect(errors).toEqual([]);
});

test("the canvas keeps the 16:9 game inside the screen", async ({ page }) => {
  await openLevel(page);

  const viewport = page.viewportSize();
  const box = await page.locator("#game canvas").boundingBox();
  if (!viewport || !box) throw new Error("Missing viewport or canvas");

  expect(box.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(box.height).toBeLessThanOrEqual(viewport.height + 1);
  expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
});

test("the space bar throws a gift after takeoff", async ({ page, isMobile }) => {
  test.skip(isMobile, "Tablets throw with a tap");
  await openLevel(page);

  await throwUntilAGiftLeaves(page, () => page.keyboard.press("Space"));
});

test("a tap on the screen throws a gift after takeoff", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Only touch tablets throw with a tap");
  await openLevel(page);

  const point = await gamePoint(page, TAP_POINT.x, TAP_POINT.y);
  await throwUntilAGiftLeaves(page, () => page.touchscreen.tap(point.x, point.y));
});

test("a tablet in portrait asks to rotate it", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Only touch tablets show the rotate notice");
  await openLevel(page);

  const viewport = page.viewportSize();
  if (!viewport) throw new Error("Missing viewport");
  await page.setViewportSize({ width: viewport.height, height: viewport.width });
  await expect(page.getByRole("alert")).toHaveText("Gira la tablet para jugar");

  await page.setViewportSize(viewport);
  await expect(page.getByRole("alert")).toBeHidden();
});

test("the endless mode opens after level 8 and goes back to the title", async ({ page, isMobile }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  await expectScene(page, "title");
  await page.evaluate((key) => {
    const levels = Object.fromEntries(
      [1, 2, 3, 4, 5, 6, 7, 8].map((id) => [id, { stars: 1, bestScore: 500, bell: id < 8 }]),
    );
    const save = {
      version: 1,
      playerName: "Prueba",
      difficulty: "normal",
      levels,
      endlessBest: 0,
      goldenSleigh: false,
      audio: { music: 7, sfx: 8 },
    };
    localStorage.setItem(key, JSON.stringify(save));
  }, SAVE_KEY);
  await page.reload();
  await expectScene(page, "title");

  await pressGame(page, isMobile, ENDLESS_BUTTON);
  await expectScene(page, "endless");
  await pressGame(page, isMobile, GOLDEN_CARD);
  await expect(page.locator("body")).toHaveAttribute("data-sleigh", "red");

  await page.keyboard.press("Enter");
  await expectScene(page, "level");
  await expect(page.locator("body")).toHaveAttribute("data-mode", "endless");
  await expect(page.locator("body")).toHaveAttribute("data-gifts", "Infinity");

  if (isMobile) await pressGame(page, isMobile, PAUSE_BUTTON);
  else await page.keyboard.press("p");
  await expectScene(page, "pause");
  await pressGame(page, isMobile, PAUSE_EXIT);
  await expectScene(page, "title");
  expect(errors).toEqual([]);
});

test("Chrome can install the game and it plays offline", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "Chromium checks installability and the offline copy");
  await page.goto("/");
  await expectScene(page, "title");

  const manifest = (await (await page.request.get("/manifest.webmanifest")).json()) as Record<
    string,
    unknown
  >;
  expect(manifest).toMatchObject({
    name: "Rumbo a Navidad",
    display: "fullscreen",
    orientation: "landscape",
  });
  const cdp = await context.newCDPSession(page);
  const { installabilityErrors } = (await cdp.send("Page.getInstallabilityErrors")) as {
    installabilityErrors: unknown[];
  };
  expect(installabilityErrors).toEqual([]);

  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expectScene(page, "title");
  await context.setOffline(false);
});

test("the iPad explains how to install the game", async ({ page, browserName }) => {
  test.skip(browserName !== "webkit", "Only Safari on the iPad needs the instructions");
  await page.goto("/");
  await expectScene(page, "title");
  await expect(page.locator("body")).toHaveAttribute("data-install", "apple");

  await pressGame(page, true, INSTALL_HINT);
  await expect(page.locator("body")).toHaveAttribute("data-install-help", "open");
});
