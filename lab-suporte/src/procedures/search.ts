import type { Procedure, ProcedureSpecialty } from './data'
import { getSynonyms, meaningfulTokens, normalize, tokenizeField } from '../searchEngine'

interface IndexedProcedure {
  titleNorm: string
  titleWords: string[]
  metaWords: string[]
  stepsHeaderWords: string[]
  bodyWords: string[]
}

const indexCache = new WeakMap<Procedure, IndexedProcedure>()

function getIndexed(proc: Procedure): IndexedProcedure {
  const cached = indexCache.get(proc)
  if (cached) return cached
  const indexed: IndexedProcedure = {
    titleNorm: normalize(proc.title),
    titleWords: tokenizeField([proc.title]),
    metaWords: tokenizeField([proc.specialty, proc.platform, proc.summary, proc.tier]),
    stepsHeaderWords: tokenizeField(proc.steps.flatMap((s) => [s.title, s.command ?? ''])),
    bodyWords: tokenizeField([
      ...proc.prerequisites,
      ...proc.steps.map((s) => s.detail),
      ...proc.validation,
      ...proc.rollback,
    ]),
  }
  indexCache.set(proc, indexed)
  return indexed
}

function matchesToken(words: readonly string[], token: string): boolean {
  for (const w of words) {
    if (w === token || (token.length >= 4 && w.startsWith(token))) return true
  }
  return false
}

function matchesAny(words: readonly string[], terms: readonly string[]): boolean {
  for (const term of terms) {
    if (matchesToken(words, term)) return true
  }
  return false
}

export function scoreProcedureQuery(proc: Procedure, query: string): number {
  const tokens = meaningfulTokens(query)
  if (!tokens.length) return 0

  const idx = getIndexed(proc)
  let score = 0

  const phrase = normalize(query)
  if (phrase.length >= 2 && idx.titleNorm.includes(phrase)) {
    score += 30
  }

  for (const token of tokens) {
    const synonyms = getSynonyms(token)
    let matched = false

    if (matchesToken(idx.titleWords, token)) {
      score += 14
      matched = true
    } else if (synonyms.length && matchesAny(idx.titleWords, synonyms)) {
      score += 8
      matched = true
    }

    if (matchesToken(idx.metaWords, token)) {
      score += 7
      matched = true
    } else if (synonyms.length && matchesAny(idx.metaWords, synonyms)) {
      score += 4
      matched = true
    }

    if (matchesToken(idx.stepsHeaderWords, token)) {
      score += 3
      matched = true
    } else if (synonyms.length && matchesAny(idx.stepsHeaderWords, synonyms)) {
      score += 1.5
      matched = true
    }

    if (matchesToken(idx.bodyWords, token)) {
      score += 1
      matched = true
    } else if (synonyms.length && matchesAny(idx.bodyWords, synonyms)) {
      score += 0.5
      matched = true
    }

    if (!matched) return 0
  }

  return score
}

function tierRank(tier: Procedure['tier']): number {
  return tier === 'N1' ? 0 : 1
}

export function filterAndRankProcedures(
  list: Procedure[],
  query: string,
  specialty: ProcedureSpecialty,
  tier: 'Todos' | 'N1' | 'N2',
): Procedure[] {
  const candidates = list
    .map((proc, index) => ({ proc, index }))
    .filter(
      ({ proc }) =>
        (specialty === 'Todas' || proc.specialty === specialty) &&
        (tier === 'Todos' || proc.tier === tier),
    )

  if (!query.trim() || !meaningfulTokens(query).length) {
    return candidates
      .sort((a, b) => tierRank(a.proc.tier) - tierRank(b.proc.tier) || a.index - b.index)
      .map((item) => item.proc)
  }

  return candidates
    .map((item) => ({ ...item, score: scoreProcedureQuery(item.proc, query) }))
    .filter((item) => item.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || tierRank(a.proc.tier) - tierRank(b.proc.tier) || a.index - b.index,
    )
    .map((item) => item.proc)
}
