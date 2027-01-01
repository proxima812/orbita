---
title: Search engines and assistants
order: 7
summary: What every page tells search engines, link previews and AI assistants, and how to change it.
---
You can write a page with nothing but a heading and text. When the site is built, Proximity reads the finished page and adds what search engines and link previews expect to find in its head. Anything you wrote yourself stays as it is.

## What is added

| Part of the page | Where it comes from |
| --- | --- |
| `<title>` | `Astro.seo`, the frontmatter, then the first `<h1>` |
| Description | `Astro.seo`, the frontmatter, then the first paragraph of at least 50 characters |
| Canonical address, sharing tags | The address of the page, when the settings have a `site` |
| Structured data | `WebSite` on the home page, `Article` for anything with a date, breadcrumbs for pages below others |
| `noindex` | On `404` and `500` pages, and where you ask for it |
| Character set, viewport, icon | Always the same; the icon is `favicon.svg`, `.ico` or `.png` in `public/` |

A page made from a collection entry with `render(entry)` takes its title, description, date and picture from the frontmatter of that entry. So does a Markdown page. These names are understood:

- `title`
- `description`, `summary` or `excerpt`
- `image` or `cover`
- `date`, `pubDate`, `publishedAt` or `published`
- `updated`, `updatedDate` or `modified`
- `author` and `noindex`

## Saying it yourself

Call `Astro.seo` in the script of a page or a layout:

```astro
---
Astro.seo({
  title: "Prices",
  description: "What a day on the wall costs, and what is included.",
  image: "/shots/wall.jpg",
});
---
```

It also takes `type`, `author`, `published`, `modified`, `canonical`, `noindex` and `faq`. When a page and its layout both say something, the page wins, so a layout can give defaults. A name Proximity does not know stops the build.

`faq` describes questions and answers that are on the page:

```astro
---
const faq = [["Do I need my own shoes?", "No, we rent them."]];
Astro.seo({ faq });
---
{faq.map(([question, answer]) => <><h2>{question}</h2><p>{answer}</p></>)}
```

To write structured data of your own, put a `<script type="application/ld+json">` on the page. Proximity then adds none to it.

## For the whole site

```ts
export default defineConfig({
  site: "https://example.com",
  lang: "en",
  seo: {
    name: "Overhang",
    titleTemplate: "%s | Overhang",
    description: "A bouldering gym with new routes every Tuesday.",
    image: "/preview.png",
  },
});
```

`titleTemplate` applies everywhere except the home page, and only to titles that Proximity writes. `seo: false` switches all of this off, and pages come out exactly as you wrote them.

## llms.txt

A site with an address also gets an `llms.txt`: a list of its pages with their descriptions, in Markdown. It is a [proposal](https://llmstxt.org) for helping AI assistants find their way, not a standard, and nobody promises to read it. Put your own in `public/` to replace it, or set `seo.llms` to `false`.

## What the build tells you

After a build you see what is worth fixing: pages without a title, a description or an `<h1>`, pages with more than one `<h1>`, titles used twice, and images without `alt`. These are hints and never stop the build.
