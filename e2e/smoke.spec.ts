import { expect, test, type Page } from "@playwright/test";

const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;
const THROW_BUTTON = { x: 1170, y: 380 };
const PAUSE_BUTTON = { x: GAME_WIDTH - 52, y: 46 };
const SAVE_KEY = "rumbo-a-navidad";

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
  test.skip(isMobile, "Tablets throw with the on-screen button");
  await openLevel(page);
  await expect(page.locator("body")).toHaveAttribute("data-throw-button", "hidden");

  await throwUntilAGiftLeaves(page, () => page.keyboard.press("Space"));
});

test("the on-screen button throws a gift after takeoff", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Only touch tablets need the button");
  await openLevel(page);
  await expect(page.locator("body")).toHaveAttribute("data-throw-button", "visible");

  const point = await gamePoint(page, THROW_BUTTON.x, THROW_BUTTON.y);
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
