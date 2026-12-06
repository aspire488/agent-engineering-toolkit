/** Returns a normalised http(s) URL, or null if invalid. Adds https:// when no scheme is given. */
export function normalizeUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw || /\s/.test(raw)) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const u = new URL(withScheme);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (!u.hostname.includes(".") && u.hostname !== "localhost") return null;
    return u.toString();
  } catch {
    return null;
  }
}

/** Collapses whitespace, caps at 200 chars, falls back to the URL hostname. */
export function normalizeTitle(title: string, url: string): string {
  const t = title.replace(/\s+/g, " ").trim().slice(0, 200);
  return t || new URL(url).hostname;
}
