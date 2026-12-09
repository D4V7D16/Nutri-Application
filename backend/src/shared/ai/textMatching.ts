const DIACRITICS = /[̀-ͯ]/g;
const NON_LETTERS = /[^a-z0-9]+/;

// Lowercase, accent-free text so "Maní" and "mani" compare equal.
export function normalizeText(text: string): string {
  return text.normalize("NFD").replace(DIACRITICS, "").toLowerCase().trim();
}

export function tokenize(text: string): string[] {
  return normalizeText(text).split(NON_LETTERS).filter(Boolean);
}

// Spanish regular plurals: "pan/panes", "fideo/fideos", "nuez/nueces".
function pluralForms(word: string): string[] {
  return [word, `${word}s`, `${word}es`, ...(word.endsWith("z") ? [`${word.slice(0, -1)}ces`] : [])];
}

function isSameWord(token: string, keyword: string): boolean {
  return pluralForms(token).includes(keyword) || pluralForms(keyword).includes(token);
}

function matchesAt(tokens: readonly string[], keywordTokens: readonly string[], start: number): boolean {
  return keywordTokens.every((keywordToken, offset) => {
    const token = tokens[start + offset];
    return token !== undefined && isSameWord(token, keywordToken);
  });
}

// Whole-word match tolerating plurals on every word, so "res" does not match "fresca" and "salsas de soya" matches "salsa de soya".
// An occurrence that begins one of the excluded phrases ("harina de maiz" for "harina") does not count.
export function mentionsKeyword(text: string, keyword: string, excludedPhrases: readonly string[] = []): boolean {
  const tokens = tokenize(text);
  const keywordTokens = tokenize(keyword);
  const excludedTokens = excludedPhrases.map(tokenize);
  const isExcludedAt = (start: number) => excludedTokens.some((phrase) => matchesAt(tokens, phrase, start));
  return keywordTokens.length > 0 && tokens.some((_, start) => matchesAt(tokens, keywordTokens, start) && !isExcludedAt(start));
}
