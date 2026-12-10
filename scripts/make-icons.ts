import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { icon } from "./icon-art.ts";

process.env.PLAYWRIGHT_BROWSERS_PATH ??= "0";

const root = new URL("../public/", import.meta.url);
const out = new URL("icons/", root);

const variants = [
  { file: "icon-192.png", size: 192, rounded: true },
  { file: "icon-512.png", size: 512, rounded: true },
  { file: "icon-maskable-512.png", size: 512, rounded: false },
  { file: "apple-touch-icon.png", size: 180, rounded: false },
  { file: "favicon-32.png", size: 32, rounded: true, small: true },
];

const FAVICON_SIZES = [16, 32, 48];

function ico(images: readonly { readonly size: number; readonly png: Buffer }[]): Buffer {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(({ png }) => png)]);
}

await mkdir(out, { recursive: true });
await writeFile(new URL("icon.svg", out), icon({ rounded: true, small: true }));
const browser = await chromium.launch();
const page = await browser.newPage();

async function render(size: number, rounded: boolean, small = false): Promise<Buffer> {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${icon({ rounded, small }).replace('width="512" height="512"', `width="${size}" height="${size}"`)}</body></html>`,
  );
  return page.locator("svg").screenshot({ omitBackground: true });
}

for (const { file, size, rounded, small } of variants) {
  await writeFile(new URL(file, out), await render(size, rounded, small));
}
const favicons = [];
for (const size of FAVICON_SIZES) favicons.push({ size, png: await render(size, true, true) });
await writeFile(new URL("favicon.ico", root), ico(favicons));
await browser.close();
