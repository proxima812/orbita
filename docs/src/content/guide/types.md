---
title: Types and hints
order: 8
summary: Hints in your editor, and one command that checks the whole site.
---
Every part of a site has a type: the settings, the props of your components, the fields of your collections, the params of a page, `Astro` itself. Your editor uses them for hints, and `proximity check` uses them to find mistakes before your visitors do.

## Hints in the editor

In VS Code, install the [Astro extension](https://marketplace.visualstudio.com/items?itemName=astro-build.astro-vscode), which knows this file format. A site made with `proximity new` needs nothing else. It has two small files for this, which you can add to an older site:

```json
// tsconfig.json
{ "extends": "./.proximity/tsconfig.json" }
```

```json
// .vscode/settings.json
{ "files.associations": { "*.ao": "astro" } }
```

The types are in `.proximity/`, which Proximity writes on every build and, while `proximity dev` runs, every time you save. To write them without doing anything else, run `proximity types`. The folder keeps itself out of Git.

When the extension starts, it may say that it cannot find Astro. That is true, and you can close the message.

## Check the whole site

```sh
npm install --save-dev typescript
proximity check
```

This reads every component and has TypeScript check them all: props that are missing or misspelled, fields that no entry has, scripts for the browser. Nothing is built. Each mistake is shown with its place in your own file:

```
error: Property 'title' is missing in type '{}' but required in type 'Props'. (TS2741)
  src/pages/index.ao:12:6

    11 | <main>
>   12 |     <Card />
    13 | </main>
```

The command answers with an error code, so it can guard a deployment. Without TypeScript it still checks the settings, the collections and whether every component can be read. TypeScript is the only part of Proximity that needs Node.js.

The rules are strict. To relax one, add it to your `tsconfig.json`:

```json
{
  "extends": "./.proximity/tsconfig.json",
  "compilerOptions": { "noImplicitAny": false }
}
```

## Props

Declare `Props`, and every place that uses the component is checked against it:

```astro
---
interface Props { title: string; size?: number }
const { title, size = 1 } = Astro.props;
---
<h2>{title}</h2>
```

A page with `getStaticPaths` needs no declaration. Its `Astro.props` and `Astro.params` have the types of what the function returns.

## Collections

Without any work of yours, the fields of a collection are read from its entries. Describe them in the settings, and every build checks them as well. [Content collections](../content/) has the details.

## Names you can import

`proximity` has the types for your own code: `Page`, `PropsOf`, `GetStaticPaths`, `APIRoute`, `APIContext`, `ImageFile` and `Seo`. `CollectionEntry<"blog">` comes from `astro:content`.

```ts
import type { APIRoute } from "proximity";

export const GET: APIRoute = ({ site }) => new Response(`Hello from ${site}`);
```
