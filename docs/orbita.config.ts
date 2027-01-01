import { defineConfig } from "orbita/config";

export default defineConfig({
  site: "https://proxima812.github.io",
  base: "/orbita",
  lang: "en",
  seo: {
    name: "Orbita",
    titleTemplate: "%s | Orbita",
    description: "A static site engine written in Blood.",
    image: "/preview.png",
  },
});
