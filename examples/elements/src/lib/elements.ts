import data from "@data/elements.json";

export type Block = "s" | "p" | "d" | "f";
export interface Element {
  number: number; symbol: string; name: string; mass: number; stable: boolean; state: string; year: number | null;
  melts: number | null; boils: number | null; density: number | null; note: string;
}
interface Subshell { shell: number; letter: Block; electrons: number }

export const elements = data as Element[];
export const link = (path: string): string => import.meta.env.BASE_URL.replace(/\/$/, "") + path;
export const pageOf = (e: Element): string => link(`/${e.name.toLowerCase()}/`);

export const letters: Block[] = ["s", "p", "d", "f"];
export const room = { s: 2, p: 6, d: 10, f: 14 };

/** The order in which electrons move in: the lowest `shell + letter` first, and the lower shell when two are level. */
const order = Array.from({ length: 7 }, (_, i) => i + 1)
  .flatMap((shell) => letters.slice(0, shell).map((letter, l) => ({ shell, letter, level: shell + l })))
  .sort((a, b) => a.level - b.level || a.shell - b.shell);

/** The elements that do not follow that order: which electrons sit somewhere else. */
const moved: Record<number, string> = {
  24: "4s-1 3d+1", 29: "4s-1 3d+1", 41: "5s-1 4d+1", 42: "5s-1 4d+1", 44: "5s-1 4d+1", 45: "5s-1 4d+1", 46: "5s-2 4d+2",
  47: "5s-1 4d+1", 57: "4f-1 5d+1", 58: "4f-1 5d+1", 64: "4f-1 5d+1", 78: "6s-1 5d+1", 79: "6s-1 5d+1", 89: "5f-1 6d+1",
  90: "5f-2 6d+2", 91: "5f-1 6d+1", 92: "5f-1 6d+1", 93: "5f-1 6d+1", 96: "5f-1 6d+1",
};

function fill(number: number): Subshell[] {
  const filled: Subshell[] = [];
  for (const { shell, letter } of order) {
    if (number <= 0) break;
    filled.push({ shell, letter, electrons: Math.min(number, room[letter]) });
    number -= room[letter];
  }
  return filled;
}

/** Where the electrons of an element are, from the innermost shell out. */
export function electrons(e: Element): Subshell[] {
  const filled = fill(e.number);
  for (const [, shell, letter, change] of (moved[e.number] ?? "").matchAll(/(\d)([spdf])([+-]\d)/g)) {
    const at = filled.find((s) => s.shell === Number(shell) && s.letter === letter);
    if (at) at.electrons += Number(change);
    else filled.push({ shell: Number(shell), letter: letter as Block, electrons: Number(change) });
  }
  return filled
    .filter((s) => s.electrons > 0)
    .sort((a, b) => a.shell - b.shell || letters.indexOf(a.letter) - letters.indexOf(b.letter));
}

/** How many electrons each shell has: `[2, 8, 1]` for sodium. */
export function shells(e: Element): number[] {
  const counts: number[] = [];
  for (const s of electrons(e)) counts[s.shell - 1] = (counts[s.shell - 1] ?? 0) + s.electrons;
  return counts;
}

/** The place in the table follows from the subshell that was filled last. */
export function place(e: Element): { block: Block; period: number; group: number | null; row: number; column: number } {
  const last = fill(e.number).at(-1)!;
  const block = last.letter;
  const period = Math.max(...fill(e.number).map((s) => s.shell));
  if (block === "f") return { block, period, group: null, row: period + 2, column: last.electrons + 2 };
  const before = { s: 0, d: 2, p: 12 }[block];
  const group = e.symbol === "He" ? 18 : before + last.electrons;
  return { block, period, group, row: period, column: group };
}
