---
title: Settings and assets
order: 6
summary: The settings file, images and the environment.
---
A site needs no settings at all. Before you publish it, tell Proximity its address in `proximity.config.ts`:

```ts
import { defineConfig } from "proximity/config";

export default defineConfig({
  site: "https://example.com",
});
```

That is enough for a sitemap, a `robots.txt` and full addresses in `Astro.url`. The file can also be `proximity.config.js`, `.mjs` or `.json`. It is a normal script: it can import other files of the project, and it can export a function that receives `{ dev }` and returns the settings.

A setting with a wrong name or a wrong kind of value stops the build, and the message says which one it is and what you may have meant.

## Every setting

| Setting | What it does | Without it |
| --- | --- | --- |
| `site` | The address of the finished site | No sitemap, no `robots.txt` |
| `base` | The folder the site is published under, such as `/docs` | `/` |
| `lang` | The language of your pages, for `<html lang>` | What the page says |
| `seo` | Names and defaults for [search engines and assistants](../seo/), or `false` | On |
| `outDir` | Where the finished site is written | `dist` |
| `redirects` | Old addresses and where they lead: `{ "/old": "/new/" }` | |
| `sitemap` | `false` for none, or `{ exclude: ["/drafts/*"] }` | On when there is a `site` |
| `robots` | `false` for none, or `{ disallow: ["/drafts/"] }` | On when there is a `site` |
| `alias` | [Short names for imports](#short-names-for-imports): `{ "@ui": "src/components/ui" }` | `@/` and one for every folder in `src/` |
| `collections` | [What the entries of each collection hold](../content/) | Nothing is checked |
| `env` | Values for `import.meta.env`: `{ API: "https://api.example.com" }` | |
| `server.port` | The port of the preview | `4321` |
| `build.assets` | The folder for files named by their content | `_assets` |
| `build.inlineCss` | Styles up to this many bytes are written into the page | `4096` |
| `build.inlineScripts` | Scripts up to this many bytes are written into the page | `4096` |
| `build.minify` | `false` to leave files readable, or `{ js, css, html }` to choose | `true` |
| `build.target` | The oldest browsers you care about: `["chrome100", "safari15"]` | Browsers since spring 2023 |
| `build.sourcemap` | Writes source maps next to scripts | `false` |
| `build.compress` | Also writes `.gz` and `.br` files, for servers that send them | `false` |
| `markdown.highlight` | Colours in code blocks | `true` |

Links in your pages are written as you wrote them, so add `import.meta.env.BASE_URL` in front when you use a `base`. Search engines read `robots.txt` only at the top of an address, so a site with a `base` does not get one. A `robots.txt` or `sitemap.xml` of your own in `public/` is left alone.

## Short names for imports

Every folder in `src/` has a short name, so an import reads the same wherever it stands:

```astro
---
import Base from "@layouts/Base.ao";          // src/layouts/Base.ao
import Card from "@components/Card.ao";        // src/components/Card.ao
import { link } from "@lib/links";             // src/lib/links.ts
import Base from "@/layouts/Base.ao";          // `@/` and `~/` are src/ itself
---
```

Add names of your own, for folders or for single files, and take away those you do not want:

```ts
export default defineConfig({
  alias: {
    "@ui": "src/components/ui",
    "@icons": "src/components/ui/icons",
    "#site": "src/lib/site.ts",
    "@pages": false,
  },
});
```

The longest name that fits wins. `alias: false` turns the names of folders off, and only `@/` and `~/` stay. The names work in components, in scripts for the browser, in `client:module` and in your editor. In scripts for the browser, a folder such as `src/acme` hides packages from npm that begin with `@acme/`; `"@acme": false` brings them back.

## What happens to your files

Scripts, styles and pages are made smaller. Newer CSS, such as nesting, is rewritten for the browsers in `build.target`. In pages only comments and repeated white space go, and never inside `<pre>` or `<textarea>`. If you show white space elsewhere with CSS, set `build.minify` to `{ html: false }`.

Files in `public/` are copied as they are.

## Images and other files

Importing a file that is not code gives you its address:

```astro
---
import { Image } from "astro:assets";
import photo from "@images/photo.jpg";
---
<Image src={photo} alt="The river at dusk" width={1200} height={800} />
```

The built file has its content in its name, so browsers can keep it forever. `Image` adds lazy loading and insists on `alt`. It does not resize anything.

Add `?raw` to an import to get the text of a file, or `?url` to get the address of one that would otherwise run as code.

## Environment

`import.meta.env` has `BASE_URL`, `SITE`, `MODE`, `DEV` and `PROD`, and whatever you add with `env`. All of it ends up in files that anyone can read, so keep secrets out.
