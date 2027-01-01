// Builds a small site whose scripts need bundling, and looks at every file that comes out.
//   node tests/bundling.mjs ./proximity
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { gunzipSync, brotliDecompressSync } from "node:zlib";

const proximity = resolve(process.argv[2] ?? "./proximity");
const folder = mkdtempSync(join(tmpdir(), "proximity-"));
// The site is reached through a link, as it is in the temporary folder of macOS.
const site = join(folder, "site");
mkdirSync(join(folder, "real"));
symlinkSync(join(folder, "real"), site, "junction");
const files = {
  "proximity.config.ts": `import { defineConfig } from "proximity/config";
export default defineConfig({ base: "/docs", env: { LIMIT: 3 }, alias: { "@lib": "src/lib" }, build: { compress: true, inlineScripts: 400 } });`,
  "node_modules/tiny/package.json": `{"name":"tiny","version":"1.0.0","type":"module","exports":{".":"./i.js","./s.css":"./s.css"}}`,
  "node_modules/tiny/i.js": `export const loud = (s) => s.toUpperCase(); export const unused = () => "UNUSED";
export default (el) => { el.textContent = loud("pkg"); if (process.env.NODE_ENV !== "production") console.log("ONLY-DEV"); };`,
  "node_modules/tiny/s.css": ".tiny { color: #ff0000; & b { color: blue } }",
  "src/lib/store.ts": "export const count: { n: number } = { n: 0 }; export const step = (): number => ++count.n + import.meta.env.LIMIT;",
  "src/islands/a.ts": `import { step } from "@lib/store";
import { loud } from "tiny";
import "tiny/s.css";
import "./a.css";
import icon from "./dot.svg";
import raw from "./dot.svg?raw";
interface Props { start: number }
export default async function mount(el: HTMLElement, props: Props): Promise<void> {
  const { later } = await import("./later");
  el.textContent = loud(\`\${props.start + step()} \${icon.src} \${raw.length} \${later()} \${import.meta.env.BASE_URL}\`);
}`,
  "src/islands/later.ts": `export const later = (): string => "LATER";`,
  "src/islands/dot.svg": `<svg xmlns="http://www.w3.org/2000/svg"/>`,
  "src/islands/a.css": ".a { background: url(./dot.svg#x) }",
  "src/islands/b.ts": `import { step } from "../lib/store"; export default (el: HTMLElement) => { el.textContent = "b" + step(); };`,
  "src/Widget.ao": `<button class="w">x</button>
<script>
  import { loud } from "tiny";
  const all: NodeListOf<HTMLElement> = document.querySelectorAll(".w");
  for (const b of all) b.onclick = () => alert(loud("hi"));
</script>
<style>.w { color: red; &:hover { color: rgb(0 0 255 / 50%) } }</style>`,
  "src/pages/index.ao": `---
import Widget from "../Widget.ao";
---
<html><head></head><body>
<!-- note -->
<h1>Pack</h1>
<pre>
  two  spaces
</pre>
<Widget /> <Widget />
<div client:load client:module="../islands/a.ts" client:props={{ start: 1 }}></div>
<div client:visible client:module="@/islands/b"></div>
<div client:idle client:module="tiny"></div>
<div client:idle client:module="/plain.js"></div>
</body></html>`,
  "public/plain.js": "export default  (el)  =>  {  el.textContent = 'plain'  }",
  "public/long.css": "a  {  color : red  }\n".repeat(100),
};
const write = (name, text) => {
  mkdirSync(dirname(join(site, name)), { recursive: true });
  writeFileSync(join(site, name), text);
};
for (const [name, text] of Object.entries(files)) write(name, text);

let wrong = 0;
const check = (what, ok) => {
  if (!ok) wrong++;
  console.log(`${ok ? "ok   " : "WRONG"} ${what}`);
};
const read = (name) => readFileSync(join(site, "dist", name), "utf8");
const build = () => {
  try { return execFileSync(proximity, ["build", site], { encoding: "utf8", stdio: "pipe" }); } catch (e) { return e.stderr + e.stdout; }
};

const said = build();
if (!existsSync(join(site, "dist/index.html"))) { console.log(`The site was not built:\n${said}`); process.exit(1); }
const page = read("index.html");
const names = readdirSync(join(site, "dist/_assets"));
const script = (start) => names.find((n) => n.startsWith(start + ".") && n.endsWith(".js"));
const scripts = names.filter((n) => n.endsWith(".js")).map((n) => read(`_assets/${n}`)).join("\n");

check("the build says nothing is wrong", !/error|warning/i.test(said));
check("no key is left in the page", !page.includes("proximity:script"));
check("islands point at hashed files", page.includes(`data-module="/docs/_assets/${script("a")}"`) && page.includes(`data-module="/docs/_assets/${script("b")}"`));
check("a path of the finished site is kept", page.includes(`data-module="/plain.js"`) && read("plain.js") === files["public/plain.js"]);
check("a script that starts at once is announced", page.includes(`<link rel="modulepreload" href="/docs/_assets/${script("a")}">`));
check("one that waits is not", !page.includes(`modulepreload" href="/docs/_assets/${script("b")}"`));
check("code of two scripts is shared", script("store") && scripts.split(".n").length === 2);
check("later code is a file of its own", read(`_assets/${script("later")}`).includes("LATER"));
check("unused and development code is gone", !/UNUSED|ONLY-DEV/.test(scripts + page));
check("settings reach scripts", scripts.includes("/docs") && !scripts.includes("import.meta.env"));
check("types are gone", !/: (number|string|HTMLElement)/.test(scripts));
check("styles from scripts are in them, nesting undone", scripts.includes(".tiny b{color:#00f}"));
check("files from styles and scripts are there", names.some((n) => /^dot\..+\.svg$/.test(n)) && /url\("\/docs\/_assets\/dot\.\w+\.svg#x"\)/.test(scripts));
check("page styles are small, nesting undone", page.includes(":hover{color:#00000080}") || /\.w[^{]*:hover\{color:#0000ff80\}/.test(page));
check("comments are gone, text in <pre> is not", !page.includes("note") && page.includes("<pre>\n  two  spaces\n</pre>"));
check("compressed files hold the same", gunzipSync(readFileSync(join(site, "dist/long.css.gz"))).equals(readFileSync(join(site, "dist/long.css"))) && brotliDecompressSync(readFileSync(join(site, "dist/long.css.br"))).equals(readFileSync(join(site, "dist/long.css"))));

write("src/islands/b.ts", `import x from "./nowhere";\nexport default x;`);
const broken = build();
check("a missing import is named", broken.includes("nowhere") && broken.includes("src/islands/b.ts") && !broken.includes(site));
check("the last good site is still there", read("index.html") === page);
write("src/islands/b.ts", "export default (el: HTMLElement) => { el.textContent = ; };");
check("a mistake in a script is shown with its place", /b\.ts:1:\d+/.test(build()));
write("src/islands/b.ts", files["src/islands/b.ts"]);
write("src/Widget.ao", files["src/Widget.ao"].replace("loud(\"hi\")", "loud("));
check("and so is one in a component", /src\/Widget\.ao:5:\d+/.test(build()));
write("src/Widget.ao", files["src/Widget.ao"]);

const port = 4300 + Math.floor(Math.random() * 600);
const dev = spawn(proximity, ["dev", site, "--port", String(port)], { stdio: "ignore" });
try {
  const get = async (path) => {
    for (let i = 0; i < 40; i++) {
      try { const r = await fetch(`http://localhost:${port}${path}`); return { status: r.status, type: r.headers.get("content-type"), text: await r.text() }; } catch { await new Promise((r) => setTimeout(r, 250)); }
    }
    throw new Error("the preview does not answer");
  };
  const live = await get("/docs/");
  const module = live.text.match(/data-module="(\/docs\/_assets\/b\.[^"]+)"/)?.[1];
  check("the preview bundles as well", live.status === 200 && module !== undefined);
  const code = await get(module);
  check("its scripts are served, and readable", code.status === 200 && code.type.includes("javascript") && code.text.includes("textContent = "));
  write("src/islands/b.ts", `import x from "./nowhere";\nexport default x;`);
  const shown = await get("/docs/");
  check("mistakes show in the browser", shown.status === 500 && shown.text.includes("nowhere"));
} finally {
  dev.kill();
}

await new Promise((r) => setTimeout(r, 300));
if (process.env.KEEP) console.log(site); else rmSync(folder, { recursive: true, force: true });
console.log(wrong ? `${wrong} wrong` : "all right");
process.exit(wrong ? 1 : 0);
