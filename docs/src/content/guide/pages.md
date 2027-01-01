---
title: Pages and routes
order: 3
summary: Fixed addresses, parameters, pagination and other files.
---
Every file in `src/pages` becomes an address. `about.ao` is `/about/`, `index.ao` is the folder itself, and `404.ao` is written as `404.html`. Files and folders that begin with `_` are skipped.

## Parameters

A name that begins with `!` stands for many pages. `cities/!city.ao` makes `/cities/kazan/`, `/cities/perm/` and so on. The file lists them in `getStaticPaths`:

```astro
---
export function getStaticPaths() {
  return [
    { params: { city: "kazan" }, props: { name: "Kazan" } },
    { params: { city: "perm" }, props: { name: "Perm" } },
  ];
}
const { name } = Astro.props;
---
<h1>{name}</h1>
```

| File | Matches |
| --- | --- |
| `!id.ao` | One name: `/first/` |
| `!year-!id.ao` | Two parameters in one name: `/2026-first/` |
| `!!path.ao` | Any number of folders, including none: `/`, `/a/`, `/a/b/` |

Astro writes these as `[id]` and `[...path]`. Those names work too.

In a terminal, put such a name in single quotes: `git add 'src/pages/!id.ao'`. Bash gives `!` a meaning of its own.

## Pagination

`getStaticPaths` receives a `paginate` function. In a file named `news/!!page.ao`, this makes `/news/`, `/news/2/` and so on:

```js
export async function getStaticPaths({ paginate }) {
  return paginate(await getCollection("news"), { pageSize: 20 });
}
```

The page then finds its items in `Astro.props.page.data`, and its neighbours in `page.url.prev` and `page.url.next`.

## Markdown pages

A `.md` file in `src/pages` is a page too. Name a component in its frontmatter as `layout`, and the text arrives in that component's slot, with the frontmatter in `Astro.props.frontmatter`.

## Other files

A script named after the file it makes, such as `feed.xml.js`, exports `GET`:

```js
export function GET({ site }) {
  return new Response(`<feed><id>${site.href}</id></feed>`);
}
```
