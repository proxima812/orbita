import { defineConfig } from "proximity/config";
import { about, title } from "./src/lib/site.ts";

export default defineConfig({
  site: "https://proxima812.github.io",
  base: "/proximity/examples/blog",
  lang: "ru",
  seo: { name: title, titleTemplate: `%s | ${title}`, description: about },
});
