import type { CollectionEntry } from "astro:content";
import { getCollection } from "astro:content";

export const title = "Сквозняк";
export const about = "Велосипедные маршруты на выходные: сколько ехать, где подъёмы и чем кормят на полпути.";

/** Адрес внутри сайта, в какой бы папке он ни лежал. */
export const link = (path: string): string => import.meta.env.BASE_URL.replace(/\/$/, "") + path;

/** Все поездки, сначала новые. */
export async function allRides(): Promise<CollectionEntry<"rides">[]> {
  const rides = await getCollection("rides", ({ data }) => !data.draft);
  return rides.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const longDate = (date: Date): string =>
  date.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const rules = new Intl.PluralRules("ru");
/** `count(3, "поездка", "поездки", "поездок")` → «3 поездки» */
export const count = (n: number, one: string, few: string, many: string): string =>
  `${n.toLocaleString("ru-RU")} ${({ one, few, many } as Record<string, string>)[rules.select(n)] ?? few}`;

/** Сумма всех подъёмов по отметкам высот. */
export const climb = (heights: number[]): number =>
  heights.reduce((sum, h, i) => sum + Math.max(0, h - (heights[i - 1] ?? h)), 0);

const letters: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p",
  р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};
export const slug = (text: string): string =>
  text.toLowerCase().replace(/[а-яё]/g, (c) => letters[c] ?? "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Метки с числом поездок, сначала частые. */
export function tagCounts(rides: CollectionEntry<"rides">[]): [string, number][] {
  const found = new Map<string, number>();
  for (const { data } of rides) for (const tag of data.tags) found.set(tag, (found.get(tag) ?? 0) + 1);
  return [...found].sort(([a, n], [b, m]) => m - n || a.localeCompare(b, "ru"));
}
