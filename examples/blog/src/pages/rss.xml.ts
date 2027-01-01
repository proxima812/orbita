import type { APIContext } from "proximity";
import { about, allRides, link, title } from "@lib/site";

const escape = (text: string) => text.replace(/[<>&]/g, (c) => (c === "<" ? "&lt;" : c === ">" ? "&gt;" : "&amp;"));

export async function GET({ site }: APIContext) {
  const items = (await allRides()).map(({ id, data }) => {
    const url = new URL(link(`/rides/${id}/`), site).href;
    return `<item><title>${escape(data.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${data.date.toUTCString()}</pubDate><description>${escape(data.summary)}</description></item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${title}</title><link>${new URL(link("/"), site).href}</link><description>${escape(about)}</description><language>ru</language>
${items.join("\n")}
</channel></rss>
`);
}
