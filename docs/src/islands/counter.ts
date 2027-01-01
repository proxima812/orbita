export default function counter(root: HTMLElement, { start }: { start: number }) {
  const button = root.querySelector("button")!;
  let n = start;
  const show = () => { button.textContent = `Pressed ${n} ${n === 1 ? "time" : "times"}`; };
  button.addEventListener("click", () => { n += 1; show(); });
  show();
  button.disabled = false;
}
