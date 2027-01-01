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

## Describe the fields

Say in the settings what the entries of a collection hold, and a wrong one stops the build instead of reaching a page:

```ts
export default defineConfig({
  collections: {
    blog: {
      title: "string",
      date: "date",
      level: ["easy", "hard"],
      "tags?": "string[]",
      "author?": { name: "string", "site?": "string" },
      "links?": [{ label: "string", url: "string" }],
    },
  },
});
```

| Written as | What it means |
| --- | --- |
| `"string"`, `"number"`, `"boolean"`, `"date"` | One value of that kind |
| `"any"` | Anything |
| `"string[]"` | A list, of any kind above |
| `["easy", "hard"]` | One of these texts |
| `{ .. }` | An object with fields of its own |
| `[{ .. }]` | A list of such objects |

A name that ends in `?` may be missing. Everything else must be there, and a field that is not described is a mistake too, with a hint when it looks like a typing error:

```
error: src/content/blog/first.md has `tgas`, which is not in the schema of its collection; did you mean `tags`?
  src/content/blog/first.md:5:1
```

Your editor knows the same fields: `post.data.` offers them, each with [its type](../types/). In `.json` files, where dates are text, a `"date"` is turned into a `Date`.

## Markdown

Tables, task lists, strikethrough and bare links work as they do on GitHub. Headings get an `id`, and `render` lists them in `headings` as `{ depth, slug, text }`.

Code blocks are coloured while the site builds. The colours are CSS variables, `--code-bg`, `--code-keyword`, `--code-string` and so on, so you can change them in your own styles. For code that is not in Markdown, import `Code` from `astro:components`.
