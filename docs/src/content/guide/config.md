---
title: Settings and assets
order: 6
summary: The configuration file, images and the environment.
---
`orbita.config.json` may set any of these:

```json
{
  "site": "https://example.com",
  "base": "/docs",
  "outDir": "dist",
  "sitemap": true,
  "redirects": { "/old": "/new/" }
}
```

`site` is the address of the finished site, which `Astro.site` and the sitemap need. `base` is the folder it is published under. Links in your pages are written as you wrote them, so add `import.meta.env.BASE_URL` in front when you use a base.

## Images and other files

Importing a file that is not code gives you its address:

```astro
---
import { Image } from "astro:assets";
import photo from "../images/photo.jpg";
---
<Image src={photo} alt="The river at dusk" width={1200} height={800} />
```

The built file has its content in its name, so browsers can keep it forever. `Image` adds lazy loading and insists on `alt`. It does not resize anything.

Add `?raw` to an import to get the text of a file, or `?url` to get the address of one that would otherwise run as code.

## Environment

`import.meta.env` has `BASE_URL`, `SITE`, `MODE`, `DEV` and `PROD`.
