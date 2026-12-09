const DIACRITICS = /[̀-ͯ]/g;
const NON_LETTERS = /[^a-z0-9]+/;

// Lowercase, accent-free text so "Maní" and "mani" compare equal.
export function normalizeText(text: string): string {
  return text.normalize("NFD").replace(DIACRITICS, "").toLowerCase().trim();
}

export function tokenize(text: string): string[] {
  return normalizeText(text).split(NON_LETTERS).filter(Boolean);
}

function isSameWord(token: string, keyword: string): boolean {
  return [token, `${token}s`, `${token}es`].includes(keyword) || [`${keyword}s`, `${keyword}es`].includes(token);
}

// Whole-word match tolerating simple plurals, so "res" does not match "fresca"; multi-word keywords match as phrases.
export function mentionsKeyword(text: string, keyword: string): boolean {
  const tokens = tokenize(text);
  const keywordTokens = tokenize(keyword);
  const [single] = keywordTokens;
  if (keywordTokens.length === 1 && single) return tokens.some((token) => isSameWord(token, single));
  return ` ${tokens.join(" ")} `.includes(` ${keywordTokens.join(" ")} `);
}
