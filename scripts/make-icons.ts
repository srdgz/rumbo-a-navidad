import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

process.env.PLAYWRIGHT_BROWSERS_PATH ??= "0";

const out = new URL("../public/icons/", import.meta.url);

function icon({ rounded }: { readonly rounded: boolean }): string {
  const clip = rounded ? `<clipPath id="shape"><rect width="512" height="512" rx="112"/></clipPath>` : "";
  const group = rounded ? `clip-path="url(#shape)"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b1d3a"/><stop offset="1" stop-color="#24427e"/>
    </linearGradient>
    <linearGradient id="gift" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ec5050"/><stop offset="1" stop-color="#a82a2f"/>
    </linearGradient>
    <pattern id="brick" width="44" height="26" patternUnits="userSpaceOnUse">
      <rect width="44" height="26" fill="#a3573a"/>
      <path d="M0 1.5 H44 M0 14.5 H44 M22 1.5 V14.5 M0 14.5 V26 M44 14.5 V26" stroke="#7d4530" stroke-width="3"/>
    </pattern>
    <radialGradient id="glow">
      <stop offset="0" stop-color="#fff6d6" stop-opacity="0.45"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/>
    </radialGradient>
    ${clip}
  </defs>
  <g ${group}>
    <rect width="512" height="512" fill="url(#sky)"/>
    <circle cx="372" cy="138" r="96" fill="url(#glow)"/>
    <circle cx="372" cy="138" r="50" fill="#f4f7fb"/>
    <circle cx="356" cy="124" r="9" fill="#dfe5ee"/><circle cx="388" cy="152" r="6" fill="#dfe5ee"/>
    <g fill="#ffe9a8">
      <circle cx="110" cy="110" r="5"/><circle cx="182" cy="70" r="3.5"/><circle cx="250" cy="122" r="3"/>
      <circle cx="86" cy="220" r="3"/><circle cx="452" cy="262" r="4"/><circle cx="430" cy="60" r="3"/>
    </g>
    <path d="M150 512 L150 360 L362 360 L362 512 Z" fill="url(#brick)"/>
    <rect x="132" y="334" width="248" height="40" rx="10" fill="#8a4a32"/>
    <path d="M128 340 Q140 312 170 318 Q196 304 220 318 Q248 300 276 316 Q306 302 330 318 Q362 306 384 340 Q388 352 374 350 Q350 340 330 352 Q300 340 270 354 Q240 342 212 354 Q182 342 158 352 Q132 356 128 340 Z" fill="#f4f7fb"/>
    <g transform="translate(256 206) rotate(-12)">
      <path d="M-122 -10 Q-150 -40 -168 -72" stroke="#cfe3ff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.55"/>
      <path d="M-120 34 Q-156 20 -184 6" stroke="#cfe3ff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.4"/>
      <rect x="-82" y="-40" width="164" height="124" rx="12" fill="url(#gift)"/>
      <rect x="-96" y="-68" width="192" height="40" rx="10" fill="#d63a3a"/>
      <rect x="-16" y="-68" width="32" height="152" fill="#ffd166"/>
      <rect x="-82" y="10" width="164" height="26" fill="#ffd166"/>
      <path d="M0 -68 C-30 -120 -92 -108 -70 -78 C-58 -62 -24 -66 0 -68 Z" fill="#ffd166" stroke="#e0a83a" stroke-width="4"/>
      <path d="M0 -68 C30 -120 92 -108 70 -78 C58 -62 24 -66 0 -68 Z" fill="#ffd166" stroke="#e0a83a" stroke-width="4"/>
      <circle cx="0" cy="-70" r="14" fill="#e0a83a"/>
    </g>
  </g>
</svg>`;
}

const variants = [
  { file: "icon-192.png", size: 192, rounded: true },
  { file: "icon-512.png", size: 512, rounded: true },
  { file: "icon-maskable-512.png", size: 512, rounded: false },
  { file: "apple-touch-icon.png", size: 180, rounded: false },
];

await mkdir(out, { recursive: true });
await writeFile(new URL("icon.svg", out), icon({ rounded: true }));
const browser = await chromium.launch();
const page = await browser.newPage();
for (const { file, size, rounded } of variants) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${icon({ rounded }).replace('width="512" height="512"', `width="${size}" height="${size}"`)}</body></html>`,
  );
  await page.locator("svg").screenshot({ path: fileURLToPath(new URL(file, out)), omitBackground: true });
}
await browser.close();
