/** Public address of the site; used for every link we share. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://geetaai.vercel.app").replace(/\/$/, "");

export const verseUrl = (chapter: number, verse: number) => `${SITE_URL}/explore/${chapter}/${verse}`;

/** Message text with a plain-URL link on its own line, so chat apps make it tappable. */
export const shareMessage = (lead: string, url: string) => `${lead}\n${url}`;
