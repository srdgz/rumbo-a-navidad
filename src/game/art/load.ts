import type * as Phaser from "phaser";
import type { ArtTexture } from "./svg";

const pending = new Map<string, ArtTexture>();

export function queueArt(scene: Phaser.Scene, textures: readonly ArtTexture[]): void {
  for (const texture of textures) {
    if (scene.textures.exists(texture.key) || pending.has(texture.key)) continue;
    const url = URL.createObjectURL(new Blob([texture.svg], { type: "image/svg+xml" }));
    pending.set(texture.key, texture);
    scene.load.svg(texture.key, url);
    scene.load.once(`filecomplete-svg-${texture.key}`, () => {
      URL.revokeObjectURL(url);
      pending.delete(texture.key);
      addFrames(scene, texture);
    });
  }
}

function addFrames(scene: Phaser.Scene, texture: ArtTexture): void {
  if (texture.frames < 2) return;
  const target = scene.textures.get(texture.key);
  for (let index = 0; index < texture.frames; index += 1) {
    target.add(index, 0, index * texture.frameWidth, 0, texture.frameWidth, texture.frameHeight);
  }
}
