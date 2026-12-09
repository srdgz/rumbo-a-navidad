export interface ArtTexture {
  readonly key: string;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly frames: number;
  readonly svg: string;
}

export function hex(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}

export function svgDocument(width: number, height: number, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="${String(height)}" viewBox="0 0 ${String(width)} ${String(height)}">${body}</svg>`;
}

export function single(key: string, width: number, height: number, body: string): ArtTexture {
  return { key, frameWidth: width, frameHeight: height, frames: 1, svg: svgDocument(width, height, body) };
}

export function strip(key: string, width: number, height: number, frames: readonly string[]): ArtTexture {
  const body = frames
    .map((frame, index) => `<g transform="translate(${String(index * width)} 0)">${frame}</g>`)
    .join("");
  return {
    key,
    frameWidth: width,
    frameHeight: height,
    frames: frames.length,
    svg: svgDocument(width * frames.length, height, body),
  };
}

export function pick<T>(items: readonly [T, ...T[]], index: number): T {
  return items[((index % items.length) + items.length) % items.length] ?? items[0];
}
