import { defineConfig } from "proximity/config";

export default defineConfig({
  site: "https://proxima812.github.io",
  base: "/proximity",
  lang: "en",
  seo: {
    name: "Proximity",
    titleTemplate: "%s | Proximity",
    description: "A static site engine written in Blood.",
    image: "/preview.png",
  },
});
