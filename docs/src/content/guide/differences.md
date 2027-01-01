---
title: Compared with Astro
order: 9
summary: What carries over and what does not.
---
Orbita borrows Astro's file format and its idea of islands. It is a separate program written from scratch, not a port, and it covers only part of what Astro does.

## What carries over

Orbita names its components `.ao`, and reads `.astro` files too. Component files, layouts, slots, scoped styles, `class:list`, `set:html`, `define:vars`, file routes, `getStaticPaths`, `paginate`, content collections, Markdown layouts, endpoints and `Astro.redirect` behave the way Astro users expect. `Astro` is also available as `Orbita`, and `astro:content` as `orbita:content`.

## What is missing

- React, Vue, Svelte and other framework components
- Packages from npm in components; scripts for the browser can use them
- Server rendering, middleware, actions and sessions
- Astro integrations, MDX, and view transitions
- Sass, PostCSS and image resizing
- Classes, generators, and getters and setters in scripts

## Smaller differences

Component scripts run in an interpreter built into Orbita. Types are skipped while a site is built; [`orbita check`](../types/) checks them. `await` has nothing to wait for, because every file is read before the page runs, so there is no `fetch`. Dates are always in UTC, and dates and numbers are formatted in English and Russian only. Asking for a time zone or an option that Orbita does not know stops the build with a message. The `length` of text counts whole characters, so an emoji counts as one.

Collections are described in the settings rather than in `content.config.ts`, in a few words instead of Zod. Every folder in `src/` has a short name for imports.

`Astro.seo` exists only here: Astro leaves the head of a page to you.

Islands name a module in `client:module` instead of being components.
