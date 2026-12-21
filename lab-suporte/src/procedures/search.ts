import type { Procedure, ProcedureSpecialty } from './data'
import { normalize, queryWords } from '../tickets'

const stopWords = new Set(['de', 'da', 'do', 'a', 'o', 'no', 'na', 'em', 'para', 'com'])

const synonymGroups: readonly (readonly string[])[] = [
  ['lento', 'lentidao', 'travando', 'desempenho', 'disco', 'ram', 'cpu'],
  ['bloqueado', 'bloqueada', 'bloqueio', 'lockout', 'travada', '4740', 'badpwdcount', 'usuario', 'conta'],
  ['internet', 'rede', 'conectividade', 'ip', 'dns', 'wifi', 'wi-fi', 'vpn', 'gateway', 'dhcp', 'caiu', 'caindo', 'queda', 'offline', 'conectar'],
  ['impressora', 'impressao', 'spooler', 'wsd', 'cups', 'fila', '9100', 'laser', 'toner'],
  ['senha', 'credencial', 'login', 'conta', 'kerberos', 'mfa', 'sso', 'esqueci', 'esquecida', 'esquecer', 'redefinir', 'reset', 'entrar'],
  ['email', 'e-mail', 'outlook', 'exchange', 'ndr', 'm365', 'quarentena', 'owa'],
  ['espaco', 'cheio', 'disco', 'armazenamento', 'df', 'du', 'limpeza'],
]

const synonymMap = new Map<string, string[]>()
for (const group of synonymGroups) {
  const normalizedGroup = Array.from(new Set(group.map(normalize).filter(Boolean)))
  for (const term of normalizedGroup) {
    const existing = new Set(synonymMap.get(term) ?? [])
    for (const other of normalizedGroup) {
      if (other !== term) existing.add(other)
    }
    synonymMap.set(term, Array.from(existing))
  }
}

interface IndexedProcedure {
  titleNorm: string
  titleWords: string[]
  metaWords: string[]
  stepsHeaderWords: string[]
  bodyWords: string[]
}

const indexCache = new WeakMap<Procedure, IndexedProcedure>()

const WORD_SPLIT = /[\s/+,;:!?().\\"'<>[\]{}|=:]+/
const HYPHEN_SPLIT = /[-\u2010-\u2014]+/

function tokenizeField(parts: readonly string[]): string[] {
  const tokens = new Set<string>()
  for (const part of parts) {
    if (!part) continue
    for (const raw of part.split(WORD_SPLIT)) {
      if (!raw) continue
      const joined = normalize(raw)
      if (joined) tokens.add(joined)
      if (HYPHEN_SPLIT.test(raw)) {
        for (const sub of raw.split(HYPHEN_SPLIT)) {
          const subNorm = normalize(sub)
          if (subNorm.length >= 2) tokens.add(subNorm)
        }
      }
    }
  }
  return Array.from(tokens)
}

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

function getUsefulTokens(query: string): string[] {
  const raw = queryWords(query)
  const filtered = raw.filter((w) => !stopWords.has(w))
  return filtered.length ? filtered : raw
}

export function scoreProcedureQuery(proc: Procedure, query: string): number {
  const tokens = getUsefulTokens(query)
  if (!tokens.length) return 0

  const idx = getIndexed(proc)
  let score = 0

  const phrase = normalize(query)
  if (phrase.length >= 2 && idx.titleNorm.includes(phrase)) {
    score += 30
  }

  for (const token of tokens) {
    const synonyms = synonymMap.get(token) ?? []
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

  if (!query.trim() || !getUsefulTokens(query).length) {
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
