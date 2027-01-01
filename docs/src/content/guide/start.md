---
title: Getting started
order: 1
summary: Build the program, make a site and preview it.
---
Orbita is alpha software: file formats and settings can change between versions, and the [release notes](https://github.com/proxima812/orbita/releases) say what did. Try it on a small site first.

Orbita is one executable. For Windows there is a ready one in the [latest release](https://github.com/proxima812/orbita/releases/latest).

Building it yourself needs [Blood](https://github.com/anomalyco/blood) 0.0.28 and the C toolchain Blood links with (clang, plus the Visual Studio Build Tools on Windows).

```sh
blood build orbita.main --release -o orbita
```

Orbita is tested on Windows and on Linux x86-64. Nobody has reported on macOS yet.

## Make a site

```sh
orbita new my-site
orbita dev my-site
```

`dev` serves the site at `http://localhost:4321`. Each request reads the files again, so the page always matches what is on disk, and the browser reloads when something changes. When a page has a mistake, the browser shows the file, the line and the code around it.

## Publish it

```sh
orbita build my-site
```

The finished site lands in `my-site/dist`. It is plain files, so any web host can serve it. If a build fails, the previous `dist` stays as it was.

## Where files go

| Path | What it is |
| --- | --- |
| `src/pages/` | One page per file. The path of the file is the address of the page. |
| `src/content/` | Collections of Markdown or data files. |
| `public/` | Copied into the site untouched. |
| `orbita.config.json` | Settings, all of them optional. |

Components and layouts can live anywhere in `src/`.
