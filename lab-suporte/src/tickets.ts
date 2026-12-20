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
    'Solução encontrada: ' + finding.title,
  ].join('\n')
}

export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-\s\u2010-\u2014]/g, '')
export const queryWords = (query: string) =>
  query
    .trim()
    .split(/\s+/)
    .map(normalize)
    .filter(Boolean)
export const matchNormalized = (haystackNormalized: string, words: string[]) =>
  words.every((w) => haystackNormalized.includes(w))
export const match = (v: string, query: string) => {
  const words = queryWords(query)
  return !words.length || matchNormalized(normalize(v), words)
}

const laymanSynonyms: { triggers: string[]; targets: string[][] }[] = [
  {
    triggers: ['telaazul', 'telamorte', 'bsod'],
    targets: [['bsod'], ['telaazul'], ['minidump']],
  },
  {
    triggers: ['naoabresite', 'sitenaoabre', 'paginanaocarrega', 'naocarregasite', 'sitefora'],
    targets: [['dns'], ['navegador'], ['seminternet']],
  },
  {
    triggers: ['esqueciasenha', 'esquecisenha', 'contatravada', 'contabloqueada', 'naologanopc', 'naoconsigoentrar'],
    targets: [['bloqueio'], ['login'], ['senha'], ['dominio']],
  },
  {
    triggers: ['impressoratravada', 'filapresa', 'filatravada', 'naoimprime', 'impressoraparou'],
    targets: [['spooler'], ['impressora'], ['fila']],
  },
  {
    triggers: ['semcabo', 'redeamarela', 'trianguloamarelo', 'globoseminternet', 'iconedeglobo', 'cabodesconectado'],
    targets: [['ethernet'], ['dhcp'], ['apipa'], ['seminternet']],
  },
  {
    triggers: ['pctravando', 'computadortravando', 'notetravando', 'lentodemais', 'congelando', 'travandotudo'],
    targets: [['lento'], ['disco'], ['ram']],
  },
  {
    triggers: ['semsom', 'naosaiaudio', 'fonemudo', 'semvolume'],
    targets: [['som'], ['audio'], ['headset']],
  },
  {
    triggers: ['naoescutam', 'ninguemescuta', 'micmudo', 'semvoz'],
    targets: [['microfone'], ['reuniao']],
  },
  {
    triggers: ['telapreta', 'semimagem', 'monitorapagado', 'semsinal', 'segundatela'],
    targets: [['video'], ['monitor'], ['projetor']],
  },
  {
    triggers: ['naoliga', 'naocarrega', 'semenergia', 'morreu'],
    targets: [['energia'], ['bateria']],
  },
  {
    triggers: ['discocheio', 'semespaco', 'hdcheio', 'ssdcheio'],
    targets: [['espaco'], ['disco']],
  },
  {
    triggers: ['emailnaochega', 'emailvoltou', 'emaildevolvido', 'naorecebeemail'],
    targets: [['ndr'], ['email'], ['outlook']],
  },
  {
    triggers: ['pastasumiu', 'unidadez', 'pastaderede', 'servidorarquivo'],
    targets: [['pasta'], ['smb']],
  },
]

export function matchFlowQuery(haystackNormalized: string, rawQuery: string): boolean {
  const words = queryWords(rawQuery)
  if (!words.length) return true
  if (matchNormalized(haystackNormalized, words)) return true
  const compact = normalize(rawQuery)
  for (const entry of laymanSynonyms) {
    if (entry.triggers.some((t) => compact.includes(t) || (compact.length >= 5 && t.includes(compact)))) {
      if (entry.targets.some((targetWords) => matchNormalized(haystackNormalized, targetWords))) {
        return true
      }
    }
  }
  return false
}
