import { describe, expect, it } from "vitest";
import { buildHouse } from "../../core/house";
import { GROUND_Y } from "../../core/world";
import { staticArt } from ".";
import { houseArt, houseTextureKey } from "./houses";

function house(id: number, chimney: "normal" | "lit" | "special", x = 1000) {
  return buildHouse(id, { kind: "house", x, width: 220, eaveY: 585, chimney, chimneyOffset: 160 });
}

describe("static art", () => {
  const textures = staticArt();

  it("gives every texture its own key", () => {
    const keys = textures.map((texture) => texture.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("builds every texture as a sized SVG that fits all its frames", () => {
    for (const texture of textures) {
      expect(texture.svg.startsWith("<svg ")).toBe(true);
      expect(texture.svg).toContain(`width="${String(texture.frameWidth * texture.frames)}"`);
      expect(texture.svg).toContain(`height="${String(texture.frameHeight)}"`);
      expect(texture.svg).not.toContain("NaN");
      expect(texture.svg).not.toContain("undefined");
    }
  });
});

describe("houseArt", () => {
  it("places the texture over the chimney and down to the ground", () => {
    const target = house(3, "normal");
    const art = houseArt(target);
    expect(art.y).toBeLessThan(target.chimney.topY);
    expect(art.y + art.texture.frameHeight).toBeGreaterThanOrEqual(GROUND_Y);
    expect(art.x).toBeLessThan(target.left);
    expect(art.x + art.texture.frameWidth).toBeGreaterThan(target.right);
  });

  it("puts both windows inside the walls, below the eaves", () => {
    const target = house(1, "lit");
    for (const window of houseArt(target).windows) {
      expect(window.x).toBeGreaterThan(target.left + 12);
      expect(window.x).toBeLessThan(target.right - 12);
      expect(window.y).toBeGreaterThan(target.eaveY);
      expect(window.y).toBeLessThan(GROUND_Y);
    }
  });

  it("draws the home with its neighbours on both sides", () => {
    const home = houseArt(house(16, "special"));
    expect(home.texture.svg).toContain("url(#brick)");
    expect(home.texture.svg).toContain("url(#tiles)");
    expect(home.texture.svg).toContain("url(#brickDim)");
    expect(home.texture.frameWidth).toBeGreaterThan(220 + 200);
  });

  it("reuses one texture for houses that look the same wherever they stand", () => {
    expect(houseTextureKey(house(2, "normal", 500))).toBe(houseTextureKey(house(2, "normal", 9000)));
    expect(houseTextureKey(house(2, "normal"))).not.toBe(houseTextureKey(house(3, "normal")));
    expect(houseArt(house(2, "normal", 500)).texture.svg).toBe(
      houseArt(house(2, "normal", 9000)).texture.svg,
    );
  });
});
