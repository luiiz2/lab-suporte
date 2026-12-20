import { current, trail, type Flow, type Step, type Finding } from './model'

export const statuses = ['Em andamento', 'Resolvido', 'Encaminhado', 'Não resolvido'] as const
export type Status = (typeof statuses)[number]
export const priorities = ['Normal', 'Alta', 'Crítica'] as const
export type Priority = (typeof priorities)[number]

export const blank = {
  ticketNumber: '',
  user: '',
  area: '',
  tag: '',
  device: '',
  tech: '',
  problem: '',
  note: '',
  action: '',
  status: 'Resolvido' as Status,
  team: '',
  assetId: '',
  system: 'Não identificado',
  priority: 'Normal' as Priority,
}
export type Info = typeof blank

export interface Draft {
  time: number
  flow: string
  info: Info
  steps: Step[]
  pending: string
  previous: Step[]
}

export type Asset = {
  id: string
  tag: string
  device: string
  area: string
  serial: string
  note: string
}

export function uid() {
  return (
    crypto.randomUUID?.() ??
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, '0')).join(
      '',
    )
  )
}

export function begin(f: Pick<Flow, 'id' | 'title'>, asset?: Asset): Draft {
  return {
    flow: f.id,
    time: Date.now(),
    info: {
      ...blank,
      problem: f.title,
      ...(asset
        ? { assetId: asset.id, tag: asset.tag, device: asset.device, area: asset.area }
        : {}),
    },
    steps: [],
    previous: [],
    pending: '',
  }
}

export function buildTicket(
  f: Flow,
  steps: Step[],
  finding: Finding,
  i: Info,
  date: string,
) {
  const done = steps.filter((s) => s.answer === 'Sim' || s.answer === 'Não')
  const skipped = steps.filter((s) => !done.includes(s))
  const show = (k: string, v: string) => (v.trim() ? [k + ': ' + v.trim()] : [])
  const header = i.ticketNumber.trim()
    ? 'CHAMADO ' + i.ticketNumber.trim() + ' — ' + f.title
    : 'ATENDIMENTO — ' + f.title
  return [
    header,
    'Data/hora: ' + date,
    ...(i.priority !== 'Normal' ? ['Prioridade: ' + i.priority] : []),
    ...show('Equipamento', i.device),
    ...show('Patrimônio', i.tag),
    ...show('Setor', i.area),
    ...(i.system !== 'Não identificado' ? ['Sistema: ' + i.system] : []),
    ...show('Solicitante', i.user),
    ...show('Técnico', i.tech),
    'Problema relatado: ' + (i.problem.trim() || f.title),
    '',
    'Verificações realizadas',
    ...(done.length ? trail(f, done).map((s) => '• ' + s) : ['Nenhuma verificação registrada.']),
    ...(skipped.length ? ['Etapas não executadas', ...trail(f, skipped).map((s) => '• ' + s)] : []),
    '',
    'Diagnóstico: ' + finding.title,
    ...show('Ação executada', i.action),
    ...(i.status === 'Encaminhado' ? show('Encaminhado para', i.team) : []),
    ...(i.status !== 'Resolvido' ? ['Próximo passo: ' + finding.escalate] : []),
    ...show('Observações', i.note),
    'Status: ' + i.status,
  ].join('\n')
}

export function buildCompactTicket(
  f: Flow,
  steps: Step[],
  finding: Finding,
  i: Info,
  date: string,
) {
  const done = steps.filter((s) => s.answer === 'Sim' || s.answer === 'Não')
  const skipped = steps.filter((s) => !done.includes(s))
  const equip = [i.device.trim(), i.tag.trim() ? 'Pat. ' + i.tag.trim() : '', i.area.trim()]
    .filter(Boolean)
    .join(' · ')
  const tagHead = i.ticketNumber.trim() ? '[' + i.ticketNumber.trim() + '] ' : ''
  return [
    tagHead +
      f.title +
      ' · ' +
      i.status +
      (i.priority !== 'Normal' ? ' · Prioridade ' + i.priority : '') +
      ' (' +
      date +
      ')',
    ...(equip || i.system !== 'Não identificado'
      ? [
          'Estação: ' +
            [equip, i.system !== 'Não identificado' ? i.system : ''].filter(Boolean).join(' · '),
        ]
      : []),
    ...(i.problem.trim() && i.problem.trim() !== f.title ? ['Relato: ' + i.problem.trim()] : []),
    'Diagnóstico: ' +
      finding.title +
      ' (' +
      done.length +
      ' verificação(ões)' +
      (skipped.length ? ', ' + skipped.length + ' pulada(s)' : '') +
      ')',
    ...(i.action.trim() ? ['Ação: ' + i.action.trim()] : []),
    ...(i.status === 'Encaminhado' && i.team.trim() ? ['Encaminhado para: ' + i.team.trim()] : []),
    ...(i.note.trim() ? ['Obs.: ' + i.note.trim()] : []),
  ].join('\n')
}

export function formatTicketPreview(f: Flow, d: Draft, compact = false) {
  const node = current(f, d.steps)
  if ('question' in node) throw Error('Diagnóstico ainda em andamento')
  const date = new Date(d.time).toLocaleString('pt-BR')
  return compact
    ? buildCompactTicket(f, d.steps, node, d.info, date)
    : buildTicket(f, d.steps, node, d.info, date)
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
