import { trail, type Flow, type Step, type Finding } from './model'

export interface Draft {
  flow: string
  steps: Step[]
  pending: string
  previous: Step[]
}

export function begin(f: Pick<Flow, 'id'>): Draft {
  return {
    flow: f.id,
    steps: [],
    previous: [],
    pending: '',
  }
}

export function buildSummary(f: Flow, steps: Step[], finding: Finding): string {
  const done = steps.filter((s) => s.answer === 'Sim' || s.answer === 'Não')
  const skipped = steps.filter((s) => !done.includes(s))
  return [
    'Problema: ' + f.title,
    '',
    'Verificações realizadas',
    ...(done.length ? trail(f, done).map((s) => '• ' + s) : ['Nenhuma verificação registrada.']),
    ...(skipped.length
      ? ['', 'Etapas não executadas', ...trail(f, skipped).map((s) => '• ' + s)]
      : []),
    '',
    'Orientação sugerida: ' + finding.title,
    'Status: Aguardando validação',
  ].join('\n')
}

export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-\s\u2010-\u2014]/g, '')

const stopWords = new Set([
  'a', 'o', 'as', 'os', 'de', 'do', 'da', 'dos', 'das', 'no', 'na', 'nos', 'nas',
  'em', 'para', 'pra', 'com', 'por', 'meu', 'minha', 'um', 'uma', 'esta', 'ta', 'e', 'que',
])

const softVerbs = new Set([
  'nao', 'sem', 'abre', 'abrir', 'funciona', 'funcionar', 'caiu', 'caindo',
  'entra', 'entrar', 'carrega', 'carregar', 'parou', 'pega', 'liga', 'conecta',
])

export const queryWords = (query: string) =>
  query
    .trim()
    .split(/[\s/+,;:!?().]+/)
    .map(normalize)
    .filter(Boolean)

function meaningfulTokens(query: string): string[] {
  const raw = queryWords(query)
  const filtered = raw.filter((w) => !stopWords.has(w))
  return filtered.length ? filtered : raw
}

export const matchNormalized = (haystackNormalized: string, words: string[]) =>
  words.every((w) => haystackNormalized.includes(w))
export const match = (v: string, query: string) => {
  const words = queryWords(query)
  return !words.length || matchNormalized(normalize(v), words)
}

const wordSynonyms: Record<string, string[]> = {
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

interface LaymanIntent {
  triggers: string[]
  boostIds?: string[]
  targets: string[][]
}

const laymanIntents: LaymanIntent[] = [
  {
    triggers: ['telaazul', 'teladamorte', 'telamorte', 'bsod'],
    boostIds: ['azul', 'n2_bsod_dump'],
    targets: [['bsod'], ['telaazul'], ['minidump']],
  },
  {
    triggers: ['naoabresite', 'sitenaoabre', 'paginanaocarrega', 'naocarregasite', 'sitefora'],
    boostIds: ['rede', 'dns', 'site'],
    targets: [['dns'], ['navegador'], ['seminternet']],
  },
  {
    triggers: ['esqueciasenha', 'esquecisenha', 'perdisenha', 'resetarsenha', 'redefinirsenha'],
    boostIds: ['login', 'senhaexp', 'bloqueio_recorrente'],
    targets: [['login'], ['senha'], ['sspr']],
  },
  {
    triggers: [
      'usuariobloqueado',
      'usuariobloqueada',
      'contatravada',
      'contabloqueada',
      'naologanopc',
      'naoconsigoentrar',
      'senhabloqueada',
    ],
    boostIds: ['bloqueio_recorrente', 'login', 'senhaexp'],
    targets: [['bloqueio'], ['login'], ['senha'], ['dominio']],
  },
  {
    triggers: ['internetcaiu', 'semrede', 'redecaiu', 'wificaiu', 'netcaiu', 'seminternet', 'semconexao'],
    boostIds: ['rede', 'instavel', 'ip', 'dns'],
    targets: [['seminternet'], ['instavel'], ['rede'], ['wifi']],
  },
  {
    triggers: ['outlooknaoabre', 'emailnaoabre', 'correionaoabre', 'outlooktravado', 'outlooknaoentra'],
    boostIds: ['email', 'sistema', 'outlook_novo_classico'],
    targets: [['outlook'], ['email'], ['sistema']],
  },
  {
    triggers: ['impressoratravada', 'filapresa', 'filatravada', 'naoimprime', 'impressoraparou'],
    boostIds: ['impressora', 'spooler', 'compartilhada'],
    targets: [['spooler'], ['impressora'], ['fila']],
  },
  {
    triggers: ['semcabo', 'redeamarela', 'trianguloamarelo', 'globoseminternet', 'iconedeglobo', 'cabodesconectado'],
    boostIds: ['rede', 'ip', 'dhcp_escopo'],
    targets: [['ethernet'], ['dhcp'], ['apipa'], ['seminternet']],
  },
  {
    triggers: ['pctravando', 'notebooktravando', 'computadortravando', 'notetravando', 'lentodemais', 'congelando', 'travandotudo'],
    boostIds: ['lento', 'explorer', 'disco', 'ram'],
    targets: [['lento'], ['explorer'], ['disco'], ['ram']],
  },
  {
    triggers: ['semsom', 'naosaiaudio', 'fonemudo', 'semvolume'],
    boostIds: ['som', 'headset'],
    targets: [['som'], ['audio'], ['headset']],
  },
  {
    triggers: ['naoescutam', 'ninguemescuta', 'micmudo', 'semvoz'],
    boostIds: ['microfone', 'reuniao', 'headset'],
    targets: [['microfone'], ['reuniao']],
  },
  {
    triggers: ['telapreta', 'semimagem', 'monitorapagado', 'semsinal', 'segundatela'],
    boostIds: ['video', 'explorer'],
    targets: [['video'], ['monitor'], ['projetor']],
  },
  {
    triggers: ['naoliga', 'naocarrega', 'semenergia', 'morreu'],
    boostIds: ['energia', 'bateria'],
    targets: [['energia'], ['bateria']],
  },
  {
    triggers: ['discocheio', 'semespaco', 'hdcheio', 'ssdcheio'],
    boostIds: ['c_cheio', 'disco', 'lento'],
    targets: [['espaco'], ['disco']],
  },
  {
    triggers: ['emailnaochega', 'emailvoltou', 'emaildevolvido', 'naorecebeemail'],
    boostIds: ['exchange_ndr', 'email'],
    targets: [['ndr'], ['email'], ['outlook']],
  },
  {
    triggers: ['pastasumiu', 'unidadez', 'pastaderede', 'servidorarquivo'],
    boostIds: ['pasta', 'smb'],
    targets: [['pasta'], ['smb']],
  },
]

export function scoreFlowQuery(
  haystackNormalized: string,
  rawQuery: string,
  meta?: { id?: string; title?: string },
): number {
  const rawWords = queryWords(rawQuery)
  if (!rawWords.length) return 1
  const tokens = meaningfulTokens(rawQuery)
  const compact = normalize(rawQuery)
  const compactMeaningful = tokens.join('')
  const titleNorm = meta?.title ? normalize(meta.title) : ''

  let score = 0

  // 1. Correspondência exata ou por todas as palavras
  if (titleNorm && titleNorm.includes(compact)) score = Math.max(score, 120)
  else if (titleNorm && matchNormalized(titleNorm, tokens)) score = Math.max(score, 96)
  if (matchNormalized(haystackNormalized, rawWords)) score = Math.max(score, 72)
  else if (tokens.length && matchNormalized(haystackNormalized, tokens)) score = Math.max(score, 62)

  // 2. Intenções em linguagem leiga (ex.: "pc travando", "esqueci a senha", "internet caiu")
  for (const intent of laymanIntents) {
    const matchedTrigger = intent.triggers.find(
      (t) =>
        compact.includes(t) ||
        compactMeaningful.includes(t) ||
        (compact.length >= 5 && t.includes(compact)) ||
        (compactMeaningful.length >= 5 && t.includes(compactMeaningful)),
    )
    if (!matchedTrigger) continue
    const focusedQuery = compactMeaningful.length <= matchedTrigger.length + 3
    if (meta?.id && intent.boostIds) {
      const idx = intent.boostIds.indexOf(meta.id)
      if (idx !== -1) {
        const boost = focusedQuery ? 132 - idx * 6 : 82 - idx * 4
        score = Math.max(score, boost)
      }
    }
    if (intent.targets.some((targetWords) => matchNormalized(haystackNormalized, targetWords))) {
      score = Math.max(score, 48)
    }
  }

  // 3. Expansão por sinônimos token a token + correspondência flexível
  if (score === 0 && tokens.length > 0) {
    const tokenHits: number[] = tokens.map((tok) => {
      if (haystackNormalized.includes(tok)) return 2
      const syns = wordSynonyms[tok]
      if (syns && syns.some((s) => haystackNormalized.includes(s))) return 1
      return 0
    })
    const matchedCount = tokenHits.filter((h) => h > 0).length
    if (matchedCount === tokens.length) {
      score = 40 + tokenHits.reduce((a, b) => a + b, 0) * 3
    } else if (tokens.length >= 2) {
      const domainTokens = tokens.filter((t) => !softVerbs.has(t) && t.length >= 3)
      const matchedDomain = domainTokens.filter((tok) => {
        if (haystackNormalized.includes(tok)) return true
        const syns = wordSynonyms[tok]
        return !!(syns && syns.some((s) => haystackNormalized.includes(s)))
      })
      if (
        (domainTokens.length > 0 && matchedDomain.length === domainTokens.length && matchedCount >= 1) ||
        matchedCount >= Math.max(2, Math.ceil(tokens.length * 0.65))
      ) {
        score = 20 + matchedDomain.length * 10 + matchedCount * 4
      }
    }
    if (score > 0 && titleNorm) {
      const titleHits = tokens.filter(
        (t) => !softVerbs.has(t) && (titleNorm.includes(t) || wordSynonyms[t]?.some((s) => titleNorm.includes(s))),
      ).length
      score += titleHits * 8
    }
  }

  return score
}

export function matchFlowQuery(
  haystackNormalized: string,
  rawQuery: string,
  meta?: { id?: string; title?: string },
): boolean {
  return scoreFlowQuery(haystackNormalized, rawQuery, meta) > 0
}

const suggestedSearches: { label: string; keys: string[] }[] = [
  { label: 'Sem internet', keys: ['internet', 'wifi', 'rede', 'cabo', 'caiu', 'site', 'dns'] },
  { label: 'Computador lento', keys: ['pc', 'notebook', 'lento', 'travando', 'disco', 'ram'] },
  { label: 'Esqueci a senha', keys: ['senha', 'login', 'entrar', 'conta', 'bloqueada', 'mfa'] },
  { label: 'Impressora travada', keys: ['impressora', 'imprimir', 'fila', 'spooler', 'papel'] },
  { label: 'Outlook não abre', keys: ['outlook', 'email', 'correio', 'sistema', 'office'] },
  { label: 'Tela azul', keys: ['tela', 'azul', 'bsod', 'reinicia', 'erro'] },
  { label: 'Sem som', keys: ['som', 'audio', 'fone', 'headset', 'microfone'] },
  { label: 'Pasta de rede', keys: ['pasta', 'rede', 'arquivo', 'unidade', 'smb'] },
]

export function suggestSearchTerms(rawQuery: string): string[] {
  const tokens = meaningfulTokens(rawQuery)
  if (!tokens.length) return suggestedSearches.slice(0, 5).map((s) => s.label)
  const scored = suggestedSearches
    .map((s) => {
      let pts = 0
      for (const t of tokens) {
        if (t.length < 2) continue
        const prefix = t.slice(0, Math.min(3, t.length))
        for (const k of s.keys) {
          if (k.includes(t) || t.includes(k)) pts += 3
          else if (k.startsWith(prefix)) pts += 1
        }
      }
      return { label: s.label, pts }
    })
    .filter((x) => x.pts > 0)
    .sort((a, b) => b.pts - a.pts)
    .map((x) => x.label)
  const fallback = suggestedSearches.map((s) => s.label)
  const merged = [...new Set([...scored, ...fallback])]
  return merged.slice(0, 5)
}
