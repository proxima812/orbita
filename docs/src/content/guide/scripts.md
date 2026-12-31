---
title: Scripts and islands
order: 5
summary: Sending JavaScript to the browser, and when.
---
Pages carry no script unless you add one. A plain `<script>` in a component becomes a module at the end of the page, once, however many times the component appears. With `is:inline` it stays exactly where you wrote it.

## Islands

An island is an element that a module brings to life:

```astro
<div client:visible client:module="/islands/counter.js" client:props={{ start: 3 }}>
  <button>3</button>
</div>
```

The module's default export receives the element and the props:

```js
export default function counter(root, { start }) {
  const button = root.querySelector("button");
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

Modules are ordinary files in `public/`. They are not bundled, so they can import only what the browser can fetch.
