---
title: Getting started
order: 1
summary: Build the program, make a site and preview it.
---
Proximity is alpha software: file formats and settings can change between versions, and the [release notes](https://github.com/proxima812/proximity/releases) say what did. Try it on a small site first.

Proximity is two programs, `proximity` and `proximity-pack`, that belong in the same folder. Ready ones are in the [latest release](https://github.com/proxima812/proximity/releases/latest).

Building them yourself needs [Blood](https://github.com/anomalyco/blood) 0.0.28, the C toolchain it links with (clang, plus the Visual Studio Build Tools on Windows), and [Rust](https://rustup.rs) for the bundler.

```sh
blood build proximity.main --release -o proximity
cd packer && cargo build --release    # then copy target/release/proximity-pack next to proximity
```

Every release is built and tried on Windows, on Linux (x86-64 and ARM) and on macOS with Apple silicon.

## Make a site

```sh
proximity new my-site
proximity dev my-site
```

`dev` serves the site at `http://localhost:4321`. Each request reads the files again, so the page always matches what is on disk, and the browser reloads when something changes. When a page has a mistake, the browser shows the file, the line and the code around it.

## Publish it

```sh
proximity build my-site
```

Scripts, styles and pages are bundled and made smaller on the way. The finished site lands in `my-site/dist`. It is plain files, so any web host can serve it. If a build fails, the previous `dist` stays as it was.

## Where files go

| Path | What it is |
| --- | --- |
| `src/pages/` | One page per file. The path of the file is the address of the page. |
| `src/content/` | Collections of Markdown or data files. |
| `public/` | Copied into the site untouched. |
| `proximity.config.ts` | Settings, all of them optional. |

Components and layouts can live anywhere in `src/`.
