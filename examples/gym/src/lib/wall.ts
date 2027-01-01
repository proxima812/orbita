export interface Route { name: string; colour: string; grade: number; holds: number; from: number; to: number; setter: string; set: Date }
export interface Hold { x: number; y: number; path: string }

export const link = (path: string): string => import.meta.env.BASE_URL.replace(/\/$/, "") + path;
export const idOf = (route: Route): string => route.name.toLowerCase().replaceAll(" ", "-");

/** Numbers that look random but are the same in every build, because they start from `text`. */
function dice(text: string): () => number {
  let a = [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Point = [x: number, y: number];

/** A lumpy closed shape around the middle, smooth through every corner. */
function lump(roll: () => number, size: number): string {
  const n = 7;
  const flat = 0.6 + roll() * 0.4;
  const turn = roll() * Math.PI;
  const points = Array.from({ length: n }, (_, i): Point => {
    const a = (i / n) * Math.PI * 2;
    const r = size * (0.75 + roll() * 0.5);
    const [x, y] = [Math.cos(a) * r, Math.sin(a) * r * flat];
    return [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)];
  });
  const mid = ([a, b]: Point, [c, d]: Point): Point => [(a + c) / 2, (b + d) / 2];
  const show = (p: Point) => p.map((v) => v.toFixed(1)).join(" ");
  const start = mid(points[n - 1], points[0]);
  return `M${show(start)}${points.map((p, i) => `Q${show(p)} ${show(mid(p, points[(i + 1) % n]))}`).join("")}Z`;
}

/** Where the holds of a route go on a wall of the given size, from the mat to the top. */
export function holds(route: Route, width: number, height: number): Hold[] {
  const roll = dice(route.name);
  return Array.from({ length: route.holds }, (_, i) => {
    const t = i / (route.holds - 1);
    const sway = (i % 2 ? 1 : -1) * (14 + roll() * 16);
    return {
      x: ((route.from + (route.to - route.from) * t) / 100) * width + sway,
      y: height - 40 - t * (height - 100) + (roll() - 0.5) * 20,
      path: lump(roll, 27 - route.grade * 2 + roll() * 6),
    };
  });
}
