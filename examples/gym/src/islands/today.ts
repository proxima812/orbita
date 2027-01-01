interface Props {
  /** One for each day, from Monday. */
  hours: { open: number; close: number }[];
}

// Marks today's row and says whether the doors are open, by the visitor's own clock.
export default function today(root: HTMLElement, { hours }: Props) {
  const now = new Date();
  const i = (now.getDay() + 6) % 7;
  root.querySelectorAll("tbody tr")[i].setAttribute("aria-current", "date");
  const { open, close } = hours[i];
  const h = now.getHours();
  root.querySelector("output")!.textContent =
    h < open ? `Opens today at ${open}:00` : h < close ? `Open now, until ${close}:00` : "Closed for today";
}
