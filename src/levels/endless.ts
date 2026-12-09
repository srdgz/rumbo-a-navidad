import type { Section, SectionDifficulty } from "../core/endless";
import type { LevelElement } from "../core/levels/types";
import {
  balloon,
  bird,
  cloud,
  cookie,
  fog,
  house,
  plane,
  snowman,
  starArc,
  storm,
  tower,
  wind,
  type HouseSpec,
} from "./build";

export const SECTION_LENGTH = 1700;

function section(
  name: string,
  difficulty: SectionDifficulty,
  spec: HouseSpec,
  extras: (gap: number) => readonly (LevelElement | readonly LevelElement[])[],
): Section {
  const gap = Math.round((spec[0] + SECTION_LENGTH) / 2);
  const elements = [house(0, spec), ...extras(gap).flat()].sort((a, b) => a.x - b.x);
  return { name, difficulty, length: SECTION_LENGTH, elements };
}

export const sections: readonly Section[] = [
  section("nube", 1, [210, 590, 150], (gap) => [cloud(gap, 220), starArc(gap - 70, 360)]),
  section("estrellas altas", 1, [220, 580, 160], (gap) => [cloud(gap, 320), starArc(gap - 70, 170)]),
  section("galleta", 1, [200, 595, 55], (gap) => [cloud(gap - 200, 200), cookie(gap + 300, 330)]),
  section("pájaros", 2, [210, 585, 150], (gap) => [bird(gap + 250, 300, "wave", 2), starArc(gap - 70, 170)]),
  section("edificio", 2, [200, 590, 60], (gap) => [tower(gap, 90, 330), starArc(gap - 70, 200)]),
  section("humo", 2, [220, 580, 160, "lit"], (gap) => [cloud(gap, 250), starArc(gap - 70, 400)]),
  section("bandada", 2, [190, 600, 50], (gap) => [bird(gap + 250, 220, "line", 3), cookie(gap - 250, 360)]),
  section("globos", 3, [230, 575, 170], (gap) => [balloon(gap + 200, 580), cloud(gap - 300, 200)]),
  section("antena", 3, [210, 595, 160], (gap) => [tower(gap, 26, 240, "antenna"), starArc(gap - 300, 170)]),
  section("muñeco", 3, [200, 590, 55], (gap) => [snowman(gap, 900), starArc(gap - 70, 200)]),
  section("tormenta", 3, [220, 585, 150], (gap) => [storm(gap, 200), cookie(gap + 350, 380)]),
  section("avión", 4, [210, 590, 150], (gap) => [plane(gap + 300, 220), starArc(gap - 70, 360)]),
  section("viento", 4, [220, 580, 160], (gap) => [wind(gap - 600, 1300, 60, 220), cloud(gap, 180)]),
  section("tormenta y muñeco", 4, [200, 595, 55, "lit"], (gap) => [
    snowman(gap - 250, 920),
    storm(gap + 200, 200),
  ]),
  section("dos aviones", 5, [230, 585, 170], (gap) => [plane(gap + 300, 180), plane(gap + 300, 340)]),
  section("niebla", 5, [210, 600, 60], (gap) => [
    fog(0, SECTION_LENGTH),
    bird(gap + 250, 250, "wave", 2),
    cloud(gap - 300, 330),
  ]),
  section("ventisca", 5, [220, 590, 165], (gap) => [
    wind(gap - 600, 1300, -60, -200),
    storm(gap, 300),
    cookie(gap + 400, 180),
  ]),
];
