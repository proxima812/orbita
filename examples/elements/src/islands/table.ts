// Search, the year slider, and walking around the table with the arrow keys.
export default function table(root: HTMLElement) {
  const [find, year] = root.querySelectorAll("input");
  const output = root.querySelector("output")!;
  const cells = [...root.querySelectorAll<HTMLAnchorElement>("nav a")];
  const all = output.textContent;

  const matches = (cell: HTMLElement, text: string) => {
    const [number, symbol, name] = cell.dataset.find!.split(" ");
    return text === number || symbol.startsWith(text) || name.startsWith(text);
  };
  const show = () => {
    const text = find.value.trim().toLowerCase();
    const now = Number(year.value);
    const known = cells.filter((cell) => Number(cell.dataset.year) <= now);
    for (const cell of cells) {
      cell.classList.toggle("other", text !== "" && !matches(cell, text));
      cell.classList.toggle("unknown", !known.includes(cell));
    }
    output.textContent = now === Number(year.max) ? all : `${known.length} were known in ${now}`;
    const url = new URL(location.href);
    text ? url.searchParams.set("find", text) : url.searchParams.delete("find");
    now === Number(year.max) ? url.searchParams.delete("year") : url.searchParams.set("year", String(now));
    history.replaceState(null, "", url);
  };

  const asked = new URLSearchParams(location.search);
  find.value = asked.get("find") ?? find.value;
  year.value = asked.get("year") ?? year.value;
  find.addEventListener("input", show);
  year.addEventListener("input", show);
  find.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || !find.value.trim()) return;
    const found = cells.filter((cell) => !cell.classList.contains("other"));
    const text = find.value.trim().toLowerCase();
    const exact = found.find((cell) => cell.dataset.find!.split(" ").includes(text));
    (exact ?? found[0])?.click();
  });

  // The nearest cell in the direction of the arrow, by where the cells are on the screen.
  const steps: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  root.querySelector("nav")!.addEventListener("keydown", (event) => {
    const step = steps[event.key];
    const here = (event.target as Element).closest("a")?.getBoundingClientRect();
    if (!step || !here) return;
    event.preventDefault();
    let best: HTMLElement | undefined, least = Infinity;
    for (const cell of cells) {
      const box = cell.getBoundingClientRect();
      const [x, y] = [box.x - here.x, box.y - here.y];
      const along = x * step[0] + y * step[1];
      const across = Math.abs(x * step[1]) + Math.abs(y * step[0]);
      if (along > 1 && across < here.width / 2 && along < least) [best, least] = [cell, along];
    }
    best?.focus();
  });

  root.querySelector<HTMLElement>(".controls")!.hidden = false;
  show();
}
