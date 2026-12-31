// Lights up one route while its name is pointed at, or keeps it lit after a click.
export default function wall(root) {
  const links = [...root.querySelectorAll("a[data-for]")];
  let kept = "";
  const show = (id) => {
    root.toggleAttribute("data-shown", id !== "");
    for (const g of root.querySelectorAll("[data-route]")) g.toggleAttribute("data-on", g.dataset.route === id);
    for (const a of links) a.setAttribute("aria-pressed", String(a.dataset.for === kept));
  };
  for (const a of links) {
    const id = a.dataset.for;
    a.setAttribute("role", "button");
    a.addEventListener("pointerenter", () => show(id));
    a.addEventListener("pointerleave", () => show(kept));
    a.addEventListener("focus", () => show(id));
    a.addEventListener("blur", () => show(kept));
    const press = (event) => {
      event.preventDefault();
      kept = kept === id ? "" : id;
      show(kept);
    };
    a.addEventListener("click", press);
    a.addEventListener("keydown", (event) => { if (event.key === " ") press(event); });
  }
  show("");
}
