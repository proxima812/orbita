import { electrons, elements, place } from "../lib/elements";

export function GET() {
  const all = elements.map((e) => {
    const { block, period, group } = place(e);
    return { ...e, block, period, group, electrons: electrons(e).map((s) => `${s.shell}${s.letter}${s.electrons}`).join(" ") };
  });
  return new Response(JSON.stringify(all, null, 2));
}
