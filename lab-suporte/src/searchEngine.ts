export const normalize = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-\s\u2010-\u2014]/g, '')

const stopWords = new Set([
  'a', 'o', 'as', 'os', 'de', 'do', 'da', 'dos', 'das', 'no', 'na', 'nos', 'nas',
  'em', 'para', 'pra', 'com', 'por', 'meu', 'minha', 'um', 'uma', 'esta', 'ta', 'e', 'que',
])

const WORD_SPLIT = /[\s/+,;:!?().\\"'<>[\]{}|=:]+/
const HYPHEN_SPLIT = /[-\u2010-\u2014]+/

export const queryWords = (query: string): string[] =>
  query
    .trim()
    .split(/[\s/+,;:!?().]+/)
    .map(normalize)
    .filter(Boolean)

export function meaningfulTokens(query: string): string[] {
  const raw = queryWords(query)
  const filtered = raw.filter((w) => !stopWords.has(w))
  return filtered.length ? filtered : raw
}

export function tokenizeField(parts: readonly string[]): string[] {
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

export const matchNormalized = (haystackNormalized: string, words: readonly string[]): boolean =>
  words.every((w) => haystackNormalized.includes(w))

export const match = (value: string, query: string): boolean => {
  const words = queryWords(query)
  return !words.length || matchNormalized(normalize(value), words)
}

const directionalSynonyms: Record<string, readonly string[]> = {
  pc: ['computador', 'pc', 'notebook', 'windows', 'estacao'],
  notebook: ['computador', 'notebook', 'pc', 'windows', 'estacao'],
  note: ['computador', 'notebook', 'pc'],
  laptop: ['computador', 'notebook', 'pc'],
  maquina: ['computador', 'estacao', 'pc'],
  travando: ['lento', 'travando', 'travado', 'travou', 'congelou', 'desempenho'],
  travado: ['lento', 'travando', 'travado', 'travou', 'congelou'],
  travou: ['lento', 'travando', 'travado', 'travou', 'congelou'],
  congelando: ['lento', 'travando', 'travado', 'congelou'],
  congelou: ['lento', 'travando', 'travado', 'congelou'],
  devagar: ['lento', 'desempenho'],
  esqueci: ['senha', 'login', 'sspr', 'bloqueio', 'expirada'],
  esquecida: ['senha', 'login', 'sspr', 'bloqueio', 'expirada'],
  resetar: ['senha', 'redefinir', 'sspr', 'login'],
  redefinir: ['senha', 'sspr', 'login'],
  usuario: ['conta', 'login', 'acesso', 'ad'],
  bloqueado: ['travado', 'bloqueio', 'lockout', 'conta'],
  bloqueada: ['travada', 'bloqueio', 'lockout', 'conta'],
  caiu: ['seminternet', 'instavel', 'offline', 'queda', 'rede', 'desconectado'],
  caindo: ['instavel', 'oscila', 'queda', 'rede'],
  net: ['internet', 'rede', 'wifi'],
  wifi: ['wifi', 'semfio', 'rede', 'internet'],
  email: ['email', 'outlook', 'exchange', 'correio'],
  mail: ['email', 'outlook', 'exchange'],
  outlook: ['outlook', 'email', 'exchange'],
  abre: ['naoabre', 'abrir', 'sistema', 'aplicativo', 'outlook', 'site'],
  abrir: ['naoabre', 'abrir', 'sistema', 'aplicativo'],
  imprime: ['impressora', 'impressao', 'spooler', 'fila'],
  imprimir: ['impressora', 'impressao', 'spooler', 'fila'],
  impressora: ['impressora', 'impressao', 'spooler', 'fila'],
  som: ['som', 'audio', 'headset', 'volume'],
  audio: ['som', 'audio', 'headset', 'volume'],
  fone: ['headset', 'fone', 'som', 'audio', 'microfone'],
  mic: ['microfone', 'headset', 'reuniao'],
  tela: ['tela', 'video', 'monitor', 'bsod'],
  hd: ['disco', 'armazenamento', 'ssd'],
  ssd: ['disco', 'armazenamento', 'ssd'],
}

const synonymGroups: readonly (readonly string[])[] = [
  ['lento', 'lentidao', 'travando', 'desempenho', 'disco', 'ram', 'cpu'],
  ['bloqueado', 'bloqueada', 'bloqueio', 'lockout', 'travada', '4740', 'badpwdcount', 'usuario', 'conta'],
  ['internet', 'rede', 'conectividade', 'ip', 'dns', 'wifi', 'wi-fi', 'vpn', 'gateway', 'dhcp', 'caiu', 'caindo', 'queda', 'offline', 'conectar'],
  ['impressora', 'impressao', 'spooler', 'wsd', 'cups', 'fila', '9100', 'laser', 'toner'],
  ['senha', 'credencial', 'login', 'conta', 'kerberos', 'mfa', 'sso', 'esqueci', 'esquecida', 'esquecer', 'redefinir', 'reset', 'entrar'],
  ['email', 'e-mail', 'outlook', 'exchange', 'ndr', 'm365', 'quarentena', 'owa'],
  ['espaco', 'cheio', 'disco', 'armazenamento', 'df', 'du', 'limpeza'],
]

const synonymMap = new Map<string, readonly string[]>()
{
  const builder = new Map<string, Set<string>>()
  const add = (key: string, term: string) => {
    const k = normalize(key)
    const t = normalize(term)
    if (!k || !t || k === t) return
    let set = builder.get(k)
    if (!set) {
      set = new Set()
      builder.set(k, set)
    }
    set.add(t)
  }
  for (const [key, list] of Object.entries(directionalSynonyms)) {
    for (const term of list) add(key, term)
  }
  for (const group of synonymGroups) {
    for (const a of group) {
      for (const b of group) add(a, b)
    }
  }
  for (const [k, set] of builder) {
    synonymMap.set(k, Array.from(set))
  }
}

export function getSynonyms(token: string): readonly string[] {
  return synonymMap.get(token) ?? []
}

function fieldHasTerm(haystackNorm: string, term: string): boolean {
  return haystackNorm.includes(term)
}

export interface WeightedSearchDoc {
  title: string
  tags?: string
  summary?: string
  body?: string
}

/**
 * Pontuação ponderada reutilizável (título > tags > resumo > corpo).
 * Exige correspondência (direta ou por sinônimo) de todos os tokens úteis.
 */
export function scoreWeightedFields(doc: WeightedSearchDoc, rawQuery: string): number {
  const tokens = meaningfulTokens(rawQuery)
  if (!tokens.length) return 1

  const titleNorm = normalize(doc.title)
  const tagsNorm = doc.tags ? normalize(doc.tags) : ''
  const summaryNorm = doc.summary ? normalize(doc.summary) : ''
  const bodyNorm = doc.body ? normalize(doc.body) : ''
  const phrase = normalize(rawQuery)

  let score = 0
  if (phrase.length >= 2 && titleNorm.includes(phrase)) {
    score += 30
  }

  for (const token of tokens) {
    const syns = getSynonyms(token)
    let matched = false

    if (fieldHasTerm(titleNorm, token)) {
      score += 14
      matched = true
    } else if (syns.some((s) => fieldHasTerm(titleNorm, s))) {
      score += 8
      matched = true
    }

    if (tagsNorm) {
      if (fieldHasTerm(tagsNorm, token)) {
        score += 10
        matched = true
      } else if (syns.some((s) => fieldHasTerm(tagsNorm, s))) {
        score += 5
        matched = true
      }
    }

    if (summaryNorm) {
      if (fieldHasTerm(summaryNorm, token)) {
        score += 7
        matched = true
      } else if (syns.some((s) => fieldHasTerm(summaryNorm, s))) {
        score += 3.5
        matched = true
      }
    }

    if (bodyNorm) {
      if (fieldHasTerm(bodyNorm, token)) {
        score += 1
        matched = true
      } else if (syns.some((s) => fieldHasTerm(bodyNorm, s))) {
        score += 0.5
        matched = true
      }
    }

    if (!matched) return 0
  }

  return score
}
