const INK = "#3b2250";

function sparkle(x: number, y: number, r: number, fill: string): string {
  const k = r * 0.28;
  return `<path d="M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z" fill="${fill}"/>`;
}

export function icon({
  rounded,
  small = false,
}: {
  readonly rounded: boolean;
  readonly small?: boolean;
}): string {
  const clip = rounded ? `<clipPath id="shape"><rect width="512" height="512" rx="112"/></clipPath>` : "";
  const group = rounded ? `clip-path="url(#shape)"` : "";
  const ink = `stroke="${INK}" stroke-width="${small ? 16 : 11}" stroke-linejoin="round" stroke-linecap="round"`;
  const zoom = small ? `transform="translate(256 300) scale(1.35) translate(-256 -300)"` : "";
  const details = small
    ? ""
    : `
    <circle cx="384" cy="126" r="52" fill="#fff6e9" ${ink}/>
    <circle cx="366" cy="112" r="10" fill="#f2e1c4"/><circle cx="398" cy="146" r="7" fill="#f2e1c4"/>
    <path d="M352 96 Q362 82 378 80" stroke="#ffffff" stroke-width="7" stroke-linecap="round" fill="none"/>
    ${sparkle(92, 104, 20, "#ffd54a")}${sparkle(190, 58, 12, "#fff6e9")}${sparkle(452, 250, 14, "#fff6e9")}
    <g fill="#fff6e9"><circle cx="262" cy="92" r="4"/><circle cx="70" cy="226" r="4"/><circle cx="460" cy="44" r="3.5"/><circle cx="312" cy="40" r="3"/></g>
    <path d="M86 300 Q62 268 54 236" stroke="#a9f0e3" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.7"/>
    <path d="M84 366 Q50 350 30 332" stroke="#a9f0e3" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.5"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0f2257"/><stop offset="0.6" stop-color="#25479a"/><stop offset="1" stop-color="#4a72c4"/>
    </linearGradient>
    <pattern id="brick" width="56" height="34" patternUnits="userSpaceOnUse" x="0" y="384">
      <rect width="56" height="34" fill="#ffc9a3"/>
      <path d="M0 2 H56 M0 19 H56 M28 2 V19 M2 19 V34 M54 19 V34" stroke="#f2a57e" stroke-width="5"/>
    </pattern>
    ${clip}
  </defs>
  <g ${group}>
    <rect width="512" height="512" fill="url(#sky)"/>${details}
    <g ${zoom}>
    <path d="M150 560 V384 H362 V560 Z" fill="url(#brick)" ${ink}/>
    <path d="M150 384 H362 V408 H150 Z" fill="#f2a57e"/>
    <rect x="124" y="356" width="264" height="44" rx="14" fill="#ffc9a3" ${ink}/>
    <path d="M116 366 Q122 330 158 334 Q184 316 214 330 Q244 312 274 328 Q306 314 332 330 Q370 318 394 352 Q402 372 380 370 Q368 386 352 372 Q324 386 300 374 Q272 390 246 376 Q216 388 192 376 Q164 392 142 376 Q112 384 116 366 Z" fill="#ffffff" ${ink}/>
    <g transform="translate(256 214) rotate(-10) scale(6.2) translate(-17 -22)">
      <rect x="4" y="15" width="26" height="19" rx="3" fill="#ff4d63"/>
      <rect x="4" y="28" width="26" height="6" rx="3" fill="#d6334c"/>
      <rect x="14.5" y="15" width="5" height="19" fill="#ffd54a"/>
      <rect x="4" y="15" width="26" height="19" rx="3" fill="none" stroke="${INK}" stroke-width="${small ? 2.6 : 1.8}" stroke-linejoin="round"/>
      <rect x="2" y="10" width="30" height="8" rx="3" fill="#ff4d63" stroke="${INK}" stroke-width="${small ? 2.6 : 1.8}" stroke-linejoin="round"/>
      <rect x="14.5" y="10" width="5" height="8" fill="#ffd54a" stroke="${INK}" stroke-width="1.5"/>
      <path d="M17 10 Q8 0 6 6 Q5 11 17 10 Z" fill="#ffd54a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M17 10 Q26 0 28 6 Q29 11 17 10 Z" fill="#ffd54a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="17" cy="10" r="2.8" fill="#ffd54a" stroke="${INK}" stroke-width="1.5"/>
      <path d="M7.5 19 V25" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>
    </g>
    </g>
  </g>
</svg>`;
}
