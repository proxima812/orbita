// Finds links to pages, files and headings that are not there.
//   node tests/links.mjs docs/dist proximity
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

const [folder, under] = process.argv.slice(2);
const base = under ? `/${under}` : "";
const pages = readdirSync(folder, { recursive: true }).filter((f) => f.endsWith(".html")).map((f) => f.replaceAll("\\", "/"));
const text = (s) => s.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#39;", "'");
const read = new Map();
const page = (file) => {
  if (!read.has(file)) {
    const tags = readFileSync(join(folder, file), "utf8").replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, "").match(/<[a-zA-Z][^>]*>/g) ?? [];
    const all = (name) => tags.flatMap((t) => [...t.matchAll(new RegExp(`\\s${name}="([^"]*)"`, "g"))].map((m) => text(m[1])));
    read.set(file, { links: [...all("href"), ...all("src"), ...all("client-module")], ids: all("id") });
  }
  return read.get(file);
};

let count = 0;
const wrong = [];
for (const file of pages) {
  const { links, ids } = page(file);
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) wrong.push(`${file}: the id "${id}" is used twice`);
  const here = new URL(`http://site${base}/${file.replace(/index\.html$/, "")}`);
  for (const link of links) {
    const url = new URL(link, here);
    if (url.origin !== here.origin) continue;
    count++;
    const path = decodeURIComponent(url.pathname);
    if (path !== base && !path.startsWith(base + "/")) { wrong.push(`${file}: ${link} leaves ${base}`); continue; }
    let target = path.slice(base.length + 1);
    if (target === "" || target.endsWith("/")) target += "index.html";
    if (!existsSync(join(folder, target))) { wrong.push(`${file}: ${link} is not there`); continue; }
    if (statSync(join(folder, target)).isDirectory()) { wrong.push(`${file}: ${link} needs a slash at the end`); continue; }
    const id = decodeURIComponent(url.hash.slice(1));
    if (id && target.endsWith(".html") && !page(target).ids.includes(id)) wrong.push(`${file}: ${link} has no such id`);
  }
}
for (const line of wrong) console.error(line);
console.log(`${pages.length} pages, ${count} links, ${wrong.length} wrong`);
process.exit(wrong.length ? 1 : 0);
