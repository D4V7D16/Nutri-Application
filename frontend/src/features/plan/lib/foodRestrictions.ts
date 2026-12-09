import { RESTRICTING_CONDITION_TYPES, RESTRICTION_KEYWORDS } from '../constants'
import type { MealPlanCondition } from '../types'

const DIACRITICS = /[̀-ͯ]/g
const NON_LETTERS = /[^a-z0-9]+/

// Lowercase, accent-free text so "Maní" and "mani" compare equal.
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(DIACRITICS, '').toLowerCase().trim()
}

function tokenize(text: string): string[] {
  return normalizeText(text).split(NON_LETTERS).filter(Boolean)
}

function isSameWord(token: string, keyword: string): boolean {
  return [token, `${token}s`, `${token}es`].includes(keyword) || [`${keyword}s`, `${keyword}es`].includes(token)
}

// Whole-word match (tolerating simple plurals) so "res" does not match "fresca"; multi-word keywords match as phrases.
export function mentionsKeyword(text: string, keyword: string): boolean {
  const tokens = tokenize(text)
  const keywordTokens = tokenize(keyword)
  if (keywordTokens.length === 1) return tokens.some((token) => isSameWord(token, keywordTokens[0]))
  return ` ${tokens.join(' ')} `.includes(` ${keywordTokens.join(' ')} `)
}

function keywordsForDescription(description: string): readonly string[] {
  const matches = Object.entries(RESTRICTION_KEYWORDS)
    .filter(([condition]) => mentionsKeyword(description, condition))
    .flatMap(([, keywords]) => keywords)
  return matches.length > 0 ? matches : [description]
}

// Food words excluded by allergies, intolerances and dietary restrictions; other condition types never filter foods.
export function getBlockedKeywords(conditions: readonly MealPlanCondition[]): string[] {
  const keywords = conditions
    .filter((condition) => RESTRICTING_CONDITION_TYPES.includes(condition.type) && condition.description.trim() !== '')
    .flatMap((condition) => keywordsForDescription(condition.description))
  return [...new Set(keywords.map(normalizeText))]
}

export function isFoodAllowed(text: string, blockedKeywords: readonly string[]): boolean {
  return !blockedKeywords.some((keyword) => mentionsKeyword(text, keyword))
}
