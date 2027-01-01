---
title: Scripts and islands
order: 5
summary: Sending JavaScript to the browser, and when.
---
Pages carry no script unless you add one. A plain `<script>` in a component becomes a module at the end of the page, once, however many times the component appears. It can be TypeScript, and it can import other files and packages:

```astro
<button class="copy">Copy the address</button>
<script>
  import { toast } from "@lib/toast";

  for (const button of document.querySelectorAll<HTMLButtonElement>(".copy")) {
    button.addEventListener("click", async () => {
      await navigator.clipboard.writeText(location.href);
      toast("Copied");
    });
  }
</script>
```

With `is:inline` a script stays exactly where you wrote it, untouched.

## Islands

An island is an element that a module brings to life:

```astro
<div client:visible client:module="../islands/counter.ts" client:props={{ start: 3 }}>
  <button>3</button>
</div>
```

The module's default export receives the element and the props:

```ts
// src/islands/counter.ts
export default function counter(root: HTMLElement, { start }: { start: number }) {
  const button = root.querySelector("button")!;
  let n = start;
  button.addEventListener("click", () => { button.textContent = ++n; });
}
```

What you write inside the element is what people see until the module arrives, and all they see if it never does.

| Directive | The module loads |
| --- | --- |
| `client:load` | At once |
| `client:idle` | When the browser has nothing else to do |
| `client:visible` | When the element scrolls into view |
| `client:media="(min-width: 60rem)"` | When the media query matches |

`client:module` takes a path next to the component, one that begins with a [short name](../config/#short-names-for-imports) such as `@islands/`, or the name of a package. A path that begins with `/` is a file of the finished site, for scripts in `public/` that you want to leave alone.

## Bundling

Before a site is written, its scripts go through [Rolldown](https://rolldown.rs), the bundler inside Vite. It is part of `proximity-pack`, a program that lies next to `proximity`, so there is nothing to install or set up.

- Code that two scripts share is sent once, in a file of its own
- `await import("./chart")` is fetched only when it runs
- Packages come from `node_modules`; add them with the package manager you like
- `import "./gallery.css"` adds the styles when the script runs
- `import photo from "./photo.jpg"` gives the address of the file, `?raw` its text
- `import.meta.env` has the same values as in components, so keep secrets out of it

Small scripts are written into the page, and the rest get a name that changes with their content, so browsers can keep them forever. Scripts that start at once are announced in the head of the page.

React, Vue and Svelte components cannot be used as tags. A module can still start one in its element, with the library of your choice.
