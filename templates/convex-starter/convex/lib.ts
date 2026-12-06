/** Trims, collapses whitespace, caps at 200 chars. Returns null if empty. */
export function cleanTitle(input: string): string | null {
  const t = input.replace(/\s+/g, " ").trim().slice(0, 200);
  return t || null;
}
