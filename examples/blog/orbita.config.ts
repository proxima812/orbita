import { defineConfig } from "orbita/config";
import { about, title } from "./src/lib/site.ts";

export default defineConfig({
  site: "https://proxima812.github.io",
  base: "/orbita/examples/blog",
  lang: "ru",
  seo: { name: title, titleTemplate: `%s | ${title}`, description: about },
});
