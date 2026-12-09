import { expect, test, type Page } from "@playwright/test";

const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;
const THROW_BUTTON = { x: 1170, y: 380 };

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

async function openLevel(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.locator("body")).toHaveAttribute("data-scene", "level");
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
