# Orbita

[Documentation](https://proxima812.github.io/orbita/) · [Download](https://github.com/proxima812/orbita/releases/latest) · [Русская версия](README.ru.md)

Orbita is a static site engine written in [Blood](https://github.com/anomalyco/blood). It reads components in the format of Astro, runs their scripts while it builds, and writes plain HTML that any host can serve.

> **Alpha.** Orbita works and is tested, but file formats and settings can still change between versions. Blood itself is pre-alpha. Try it on a small site before you trust it with a big one.

It is two small programs: `orbita` builds the site, and `orbita-pack` bundles its scripts. There is no Node.js to install, no `node_modules` unless you want a package from npm, and no JavaScript on your pages unless you put it there.

A component is an `.ao` file. Files named `.astro` work too.

```astro
---
import { getCollection } from "astro:content";
import Base from "@layouts/Base.ao";

const posts = await getCollection("blog", ({ data }) => !data.draft);
---
<Base title="Blog">
  <ul>
    {posts.map((post) => (
      <li><a href={`/blog/${post.id}/`}>{post.data.title}</a></li>
    ))}
  </ul>
</Base>

<style>
  li { margin-block: 0.5rem; } /* only this page's list */
</style>
```

![The documentation site, built with Orbita: a component on the left, its result on the right](.github/home.png)

## Try it

On Windows, download `orbita-windows-x64.zip` from the [latest release](https://github.com/proxima812/orbita/releases/latest) and run `orbita.exe`. If Windows says `VCRUNTIME140.dll` is missing, install the [Visual C++ runtime](https://aka.ms/vs/17/release/vc_redist.x64.exe) from Microsoft. The program is not signed, so Windows may ask you to confirm the first start.

To build it yourself, you need Blood 0.0.28 and the C toolchain it links with: clang, plus the Visual Studio Build Tools on Windows.

```sh
git clone https://github.com/proxima812/orbita orbita
cd orbita
blood build orbita.main --release -o orbita    # orbita.exe on Windows

./orbita new my-site
./orbita dev my-site                 # http://localhost:4321
./orbita build my-site               # writes my-site/dist
./orbita check my-site               # looks for mistakes, needs TypeScript for types
```

The documentation in [`docs/`](docs/src/content/guide) is itself an Orbita site. Run `./orbita dev docs` to read it in the browser.

## Sites built with it

| [![Dark page with a list of bicycle rides and their elevation profiles](docs/public/shots/blog.png)](https://proxima812.github.io/orbita/examples/blog/) | [![Blue climbing wall with coloured holds](docs/public/shots/gym.png)](https://proxima812.github.io/orbita/examples/gym/) | [![Periodic table in four colours](docs/public/shots/elements.png)](https://proxima812.github.io/orbita/examples/elements/) |
| --- | --- | --- |
| [A cycling blog](examples/blog) in Russian: Markdown, tags, pages of older rides, RSS | [A climbing gym](examples/gym): one page from YAML and JSON, with two islands | [The periodic table](examples/elements): 118 pages from one JSON file, with search |

Each one is a folder you can copy and change: `./orbita dev examples/gym`.

## What it can do

- **Components** with props, named slots, dynamic tags, recursion and scoped styles
- **Pages from files**, including `!id.ao` and `!!path.ao` for many pages from one file, `getStaticPaths` and `paginate`
- **Content collections** from Markdown, YAML and JSON, with highlighted code
- **Islands**: a module that loads at once, when idle, when visible or on a media query
- **Scripts in TypeScript**, bundled with files of your project and packages from npm, by [Rolldown](https://rolldown.rs)
- **Types everywhere**: hints in the editor for props, settings and the fields of your content, and `orbita check` for the whole site
- **Checked content**: say what a collection holds in a line per field, and a mistake stops the build
- **Short imports**: `@layouts/Base.ao` from anywhere, with names of your own if you like
- **Small files**: scripts, styles and pages are minified, and newer CSS is rewritten for older browsers
- **Preview** that reloads the browser and shows mistakes with the file, the line and the code around it
- **Search engines and assistants**: titles, descriptions, sharing tags, structured data, a sitemap, `robots.txt` and `llms.txt` without asking
- **Extras**: endpoints such as `feed.xml.js`, redirects, and assets named by their content

## What it is not

Orbita is not a port of Astro and is not affiliated with it. It borrows the file format and the idea of islands, and covers part of what Astro does. React, Vue and Svelte components, server rendering and MDX are not supported. The [full comparison](docs/src/content/guide/differences.md) lists every gap I know of.

## How it works

Component scripts run in a small interpreter for a subset of JavaScript that also skips TypeScript types. Everything a page can need is loaded before it runs, so rendering never touches the disk.

| File | What it does |
| --- | --- |
| `engine/lexer.blood`, `parser.blood`, `markup.blood` | Turn a component into one tree of script and markup |
| `engine/interp.blood`, `builtins.blood`, `dates.blood`, `format.blood`, `regex.blood`, `url.blood` | Run the script: values, functions, text, lists, dates, `Intl`, regular expressions, addresses |
| `engine/render.blood`, `css.blood` | Write HTML, fill slots, scope styles, place islands |
| `engine/content.blood`, `markdown.blood` | Collections, frontmatter, Markdown and code colours |
| `engine/seo.blood` | What pages tell search engines, link previews and assistants |
| `engine/load.blood`, `settings.blood` | Find and link imports, read and check the settings |
| `engine/schema.blood`, `types.blood`, `typings.blood` | What collections hold, types for editors, `orbita check` |
| `engine/pack.blood` | Collect scripts for the bundler and hand the site to it |
| `engine/site.blood`, `dev.blood`, `main.blood` | Routes, the build, the preview server, the command line |

`packer/` holds `orbita-pack`, in Rust. The engine writes the whole site first, then hands it over with a list of scripts, and puts the result in place only when everything worked.

## Working on it

```sh
blood check                  # types
blood test                   # everything, needs clang
blood test --engine vm       # the tests that need no files, works without clang
blood lint

cd packer && cargo build --release   # the bundler; copy orbita-pack next to orbita
node tests/bundling.mjs ./orbita     # both together, on a real site

npm install --no-save typescript
node tests/types.mjs ./orbita        # the types, with a real TypeScript
```

Tests in `tests/` build whole small sites in memory and compare the output. Another 834 expressions are compared with what Node.js answers: add one to `tests/conformance/cases.mjs` and run `node tests/conformance/generate.mjs`.

Every push to `main` runs the tests, builds `docs/` and `examples/`, checks every link in them, and publishes the result.

## Licence

[MIT](LICENSE)
