/** An address inside this site, whatever folder it is published under. */
export const link = (path: string): string => import.meta.env.BASE_URL.replace(/\/$/, "") + path;
