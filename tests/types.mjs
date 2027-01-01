// Checks `proximity check` with a real TypeScript: what is right passes, and every mistake is
// found in the file a person wrote.
//   npm install --no-save typescript && node tests/types.mjs ./proximity
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const proximity = resolve(process.argv[2] ?? "./proximity");
const compiler = resolve(process.argv[3] ?? "node_modules/typescript");
const dir = mkdtempSync(join(tmpdir(), "proximity-types-"));
cpSync(compiler, join(dir, "node_modules/typescript"), { recursive: true });

let failed = 0;
const check = (what, ok, more = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) { failed++; if (more) console.log(more); }
};
const run = (...args) => {
  const r = spawnSync(proximity, args, { encoding: "utf8", cwd: dir });
  return { code: r.status, text: r.stdout + r.stderr };
};

const good = {
  "proximity.config.ts": `import { defineConfig } from "proximity/config";
export default defineConfig({
  site: "https://example.com",
  env: { LIMIT: 3 },
  alias: { "@parts": "src/components", "@lib": false },
  collections: { blog: { title: "string", date: "date", level: ["easy", "hard"], "tags?": "string[]", "author?": { name: "string" }, "links?": [{ url: "string" }] } },
});`,
  "src/content/blog/a.md": `---
title: First
date: 2026-01-02
level: easy
tags: [x]
---
Hi`,
  "src/data/hours.yaml": "- day: Monday\n  open: 9\n- day: Sunday\n",
  "src/images/dot.svg": `<svg xmlns="http://www.w3.org/2000/svg"/>`,
  "src/components/Card.ao": `---
interface Props { title: string; size?: number }
const { title, size = 1 } = Astro.props;
---
<!-- a comment -- with { braces } -->
<section class:list={["card", { big: size > 1 }]} @click="x" x-on:click.prevent=go><h2>{title}</h2><slot /></section>
<style>section { color: red }</style>`,
  "src/pages/index.ao": `---
import { getCollection } from "proximity:content";
import Card from "@parts/Card.ao";
import hours from "@data/hours.yaml";
import dot from "@images/dot.svg";
const posts = await getCollection("blog", ({ data }) => data.level === "easy");
const title = "Hi";
const limit: number = import.meta.env.LIMIT;
---
<!DOCTYPE html>
<html>
  <body>
    <p>1 > 0 and } too<br>line</p>
    <Card {title} size={2}>text</Card>
    <Card title=plain />
    <Card title={\`\${limit} \${hours[0].day}\`} />
    <Card title=\`a \${title}\` />
    <img src={dot.src} alt="">
    {posts.map((p) => <time datetime={p.data.date.toISOString()}>{p.data.tags?.join(", ")}</time>)}
    {/* a note */}
    <script>
      const button: HTMLButtonElement | null = document.querySelector("button");
      button?.focus();
    </script>
  </body>
</html>`,
  "src/pages/blog/!id.ao": `---
import { getCollection, render } from "astro:content";
export async function getStaticPaths() {
  return (await getCollection("blog")).map((post) => ({ params: { id: post.id }, props: { post } }));
}
const { post } = Astro.props;
const { Content } = await render(post);
const id: string = Astro.params.id;
if (!post) return Astro.redirect("/");
---
<h1>{post.data.title} {id}</h1><Content />`,
  "src/pages/list/!page.ao": `---
import type { Page } from "proximity";
export function getStaticPaths({ paginate }) { return paginate([1, 2, 3], { pageSize: 2 }); }
const { page } = Astro.props;
const same: Page<number> = page;
---
<p>{same.data.map((n) => n.toFixed(1))} {page.url.next}</p>`,
};

const write = (site, files) => {
  rmSync(join(dir, site), { recursive: true, force: true });
  for (const [path, text] of Object.entries(files)) {
    const file = join(dir, site, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
};

write("good", good);
let r = run("check", "good");
check("a right site passes", r.code === 0 && r.text.includes("no mistakes"), r.text);
check("the types are kept out of Git", readFileSync(join(dir, "good/.proximity/.gitignore"), "utf8") === "*\n");
check("collections are typed by their schema", readFileSync(join(dir, "good/.proximity/site.d.ts"), "utf8").includes('blog: { title: string; date: Date; level: "easy" | "hard"; tags?: string[]; author?: { name: string }; links?: { url: string }[] }'));
r = run("build", "good");
check("and it builds", r.code === 0, r.text);

// [what, file, old text, new text, what is said, where]
const mistakes = [
  ["a missing prop", "src/pages/index.ao", "<Card title=plain />", "<Card />", "Property 'title' is missing", "src/pages/index.ao:15:6"],
  ["a prop of the wrong kind", "src/pages/index.ao", "size={2}", 'size="2"', "'string' is not assignable to type 'number'", "src/pages/index.ao:14:19"],
  ["a prop nobody declared", "src/pages/index.ao", "size={2}", "sise={2}", "'sise' does not exist", "src/pages/index.ao:14:19"],
  ["a field that does not exist", "src/pages/index.ao", "p.data.date", "p.data.dote", "Property 'dote' does not exist", "src/pages/index.ao:19:46"],
  ["a text that is not a choice", "src/pages/index.ao", '=== "easy"', '=== "esy"', "no overlap", "src/pages/index.ao:6:57"],
  ["an unknown collection", "src/pages/index.ao", 'getCollection("blog"', 'getCollection("blg"', `'"blg"' is not assignable`, "src/pages/index.ao:6:35"],
  ["a mistake in YAML data", "src/pages/index.ao", "hours[0].day", "hours[0].dy", "Property 'dy' does not exist", "src/pages/index.ao:16:39"],
  ["a mistake in a script for the browser", "src/pages/index.ao", "button?.focus()", "button?.fokus()", "Property 'fokus' does not exist", "src/pages/index.ao:23:15"],
  ["a mistake in an attribute of an element", "src/pages/index.ao", 'alt=""', "alt={{}}", "not assignable to type 'Text'", "src/pages/index.ao:18:24"],
  ["a param that is not in the address", "src/pages/blog/!id.ao", "Astro.params.id", "Astro.params.slug", "Property 'slug' does not exist", "src/pages/blog/!id.ao:8:33"],
  ["props that getStaticPaths does not give", "src/pages/blog/!id.ao", "const { post }", "const { pots: post }", "Property 'pots' does not exist", "src/pages/blog/!id.ao:6:9"],
  ["a setting of the wrong kind", "proximity.config.ts", "LIMIT: 3 }", "LIMIT: 3 }, lang: 5", "`lang` must be text, not 5", "proximity.config.ts"],
  ["a field missing in an entry", "src/content/blog/a.md", "title: First\n", "", "needs `title`, text", "src/content/blog/a.md:1:1"],
  ["a field spelled wrong in an entry", "src/content/blog/a.md", "tags:", "tgas:", "did you mean `tags`?", "src/content/blog/a.md:5:1"],
  ["a date that is none", "src/content/blog/a.md", "2026-01-02", "soon", "must be a date such as 2026-01-31, not `soon`", "src/content/blog/a.md:3:1"],
  ["a component that cannot be read", "src/components/Card.ao", "</h2>", "</h3>", "h2", "src/components/Card.ao:6"],
];
for (const [what, file, from, to, said, where] of mistakes) {
  if (!good[file].includes(from)) { check(what, false, `no \`${from}\` in ${file}`); continue; }
  write("bad", { ...good, [file]: good[file].replace(from, to) });
  r = run("check", "bad");
  check(what, r.code === 1 && r.text.includes(said) && r.text.includes(where), r.text);
}

r = run("new", "fresh");
check("a new site passes", run("check", "fresh").code === 0 && existsSync(join(dir, "fresh/.proximity/proximity.d.ts")), run("check", "fresh").text);

if (process.env.KEEP) console.log(dir); else rmSync(dir, { recursive: true, force: true });
console.log(failed ? `\n${failed} failed` : "\nall right");
process.exit(failed ? 1 : 0);
