---
title: Components
order: 2
summary: Scripts, markup, props, slots and scoped styles.
---
A component is an `.ao` file with a script between `---` lines and markup below it. The script runs once for every place the component appears, while the site is being built.

```astro
---
import Card from "@components/Card.ao";
const books = ["Solaris", "Roadside Picnic"];
---
<ul>
  {books.map((title) => <li><Card title={title} /></li>)}
</ul>
```

## Expressions

Anything in braces is evaluated and written into the page. Text is escaped. `null`, `undefined`, `true` and `false` write nothing, which makes `{ready && <p>Done</p>}` work. To insert markup you already have, use `set:html`.

## Props and slots

`Astro.props` holds what the component was given. Declare `interface Props`, and your editor and `proximity check` [watch over every use](../types/). `<slot />` marks where its children go, and named slots let a parent fill several places:

```astro
---
interface Props { title: string }
const { title } = Astro.props;
---
<article>
  <h2>{title}</h2>
  <slot />
  <footer><slot name="footer">No notes</slot></footer>
</article>
```

A child goes to a named slot with `slot="footer"`. What stands inside `<slot>` is used when nobody fills it.

## Styles

Rules in `<style>` apply only to the component they are written in. Reach further on purpose with `:global(...)`, or put a whole block outside the scope with `<style is:global>`. Values from the script become CSS variables through `define:vars`:

```astro
<style define:vars={{ accent }}>
  h2 { color: var(--accent); }
</style>
```

Small stylesheets are written into the page. Anything over 4 KB becomes a file that pages share.

## Attributes

`class:list` accepts text, lists and objects, and `style` accepts an object. An attribute whose value is `false`, `null` or `undefined` is left out.

## File names and editors

Components end in `.ao`. Files that end in `.astro` work the same way, so you can bring components over from Astro before you rename them. If both `index.ao` and `index.astro` exist, the build stops and asks you to remove one.

Inside, the format is Astro's, so an editor that knows Astro can colour these files. In VS Code, install the Astro extension and add this to `.vscode/settings.json`. Sites made with `proximity new` already have it. [Types and hints](../types/) says how to get hints as well.

```json
{ "files.associations": { "*.ao": "astro" } }
```
