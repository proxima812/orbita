/** An address inside this site, whatever folder it is published under. */
export const link = (path: string): string => import.meta.env.BASE_URL.replace(/\/$/, "") + path;

export const repo = "https://github.com/proxima812/proximity";

/** Whole sites in `examples/`, published next to this one. */
export const examples = [
  { id: "blog", title: "A cycling blog", text: "Markdown posts, tags, pages of older rides, RSS and drawn elevation profiles. In Russian." },
  { id: "gym", title: "A climbing gym", text: "One page from YAML and JSON. The wall is drawn from the list of routes, and two islands bring it to life." },
  { id: "elements", title: "The periodic table", text: "A page for each of 118 elements from one JSON file, with search, a year slider and the data as JSON." },
];
