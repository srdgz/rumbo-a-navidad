import { expect, test, type Page } from "@playwright/test";

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

test("the game boots into the test scene without errors", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");

  await expect(page).toHaveTitle("Rumbo a Navidad");
  await expect(page.locator("body")).toHaveAttribute("data-scene", "sky-test");
  await expect(page.locator("#game canvas")).toBeVisible();
  await expect(page.getByRole("alert")).toBeHidden();
  expect(errors).toEqual([]);
});

test("the canvas keeps the 16:9 game inside the screen", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body")).toHaveAttribute("data-scene", "sky-test");

  const viewport = page.viewportSize();
  const box = await page.locator("#game canvas").boundingBox();
  if (!viewport || !box) throw new Error("Missing viewport or canvas");

  expect(box.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(box.height).toBeLessThanOrEqual(viewport.height + 1);
  expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
});

test("a tablet in portrait asks to rotate it", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Only touch tablets show the rotate notice");
  await page.goto("/");
  await expect(page.locator("body")).toHaveAttribute("data-scene", "sky-test");

  const viewport = page.viewportSize();
  if (!viewport) throw new Error("Missing viewport");
  await page.setViewportSize({ width: viewport.height, height: viewport.width });
  await expect(page.getByRole("alert")).toHaveText("Gira la tablet para jugar");

  await page.setViewportSize(viewport);
  await expect(page.getByRole("alert")).toBeHidden();
});
