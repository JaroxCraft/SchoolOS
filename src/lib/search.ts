// Letters and digits only, lower case, without accents: "N+T" and "n t" both become "nt", "Ärger"
// becomes "arger". Typing "a" for "ä" works, "ae" does not.
const normalizeSearch = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLowerCase();

// Whether the query is found in any of the texts, ignoring case, accents, spaces and punctuation
// ("nt" finds "n+t"). An empty query matches everything. A query of punctuation only ("+") has
// nothing left after normalizing, so it is looked up as typed.
export function matchesSearch(query: string, texts: (string | null | undefined)[]): boolean {
  const typed = query.trim().toLowerCase();
  if (!typed) return true;

  const needle = normalizeSearch(typed);
  return texts.some((text) => {
    if (!text) return false;
    return needle ? normalizeSearch(text).includes(needle) : text.toLowerCase().includes(typed);
  });
}
