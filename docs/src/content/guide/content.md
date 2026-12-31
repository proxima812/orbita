---
title: Content collections
order: 4
summary: Markdown, YAML and JSON as data for your pages.
---
Each folder in `src/content` is a collection. Its Markdown files bring their frontmatter as data, and `.json` and `.yaml` files are data as a whole.

```astro
---
import { getCollection, getEntry, render } from "astro:content";

const posts = await getCollection("blog", ({ data }) => !data.draft);
const about = await getEntry("blog", "about");
const { Content, headings } = await render(about);
---
<Content />
```

An entry has an `id` (its path without the extension), `data` and `body`. A bare date in the frontmatter, such as `2026-01-15`, becomes a `Date`.

## Markdown

Tables, task lists, strikethrough and bare links work as they do on GitHub. Headings get an `id`, and `render` lists them in `headings` as `{ depth, slug, text }`.

Code blocks are coloured while the site builds. The colours are CSS variables, `--code-bg`, `--code-keyword`, `--code-string` and so on, so you can change them in your own styles. For code that is not in Markdown, import `Code` from `astro:components`.
