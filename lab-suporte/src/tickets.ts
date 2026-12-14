import { current, trail, type Flow, type Step, type Finding } from './model'
export const statuses = ['Pendente', 'Resolvido', 'Encaminhado', 'Não resolvido'] as const
export type Status = (typeof statuses)[number]
export const priorities = ['Normal', 'Alta', 'Crítica'] as const
export type Priority = (typeof priorities)[number]
export const blank = {
  user: '',
  area: '',
  tag: '',
  device: '',
  tech: '',
  problem: '',
  note: '',
  action: '',
  result: '',
  team: '',
  cause: '',
  proof: '',
  assetId: '',
  system: 'Não identificado',
  priority: 'Normal' as Priority,
}
export type Info = typeof blank
export interface Draft {
  id: string
  time: number
  flow: string
  info: Info
  phase: 'identificar' | 'testar' | 'fechar' | 'revisar'
  steps: Step[]
  pending: string
  previous: Step[]
  forward: boolean
}
export interface Ticket {
  id: string
  time: number
  date: string
  text: string
  title: string
  status: Status
  priority: Priority
  category: string
  tag: string
  device: string
  assetId: string
  draft?: Draft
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
export function begin(f: Flow, asset?: Asset): Draft {
  return {
    id: 'LS-' + uid().replaceAll('-', '').slice(0, 12).toUpperCase(),
    flow: f.id,
    time: Date.now(),
    info: {
      ...blank,
      problem: f.title,
      ...(asset
        ? { assetId: asset.id, tag: asset.tag, device: asset.device, area: asset.area }
        : {}),
    },
    phase: 'identificar',
    steps: [],
    previous: [],
    forward: false,
    pending: '',
  }
}
export function status(i: Info): Status {
  if (i.result === 'Sim') return 'Resolvido'
  if (i.team.trim()) return 'Encaminhado'
  return i.result === 'Não' ? 'Não resolvido' : 'Pendente'
}
export function valid(d: Draft) {
  const i = d.info
  return !!(
    i.problem.trim() &&
    i.result &&
    (!d.forward || i.team.trim()) &&
    (!i.cause.trim() || i.proof.trim())
  )
}
export function buildTicket(
  f: Flow,
  steps: Step[],
  finding: Finding,
  i: Info,
  date: string,
  id?: string,
) {
  const done = steps.filter((s) => s.answer === 'Sim' || s.answer === 'Não')
  const skipped = steps.filter((s) => !done.includes(s))
  const show = (k: string, v: string) => (v.trim() ? [k + ': ' + v.trim()] : [])
  return [
    'CHAMADO ' + (id ?? '') + ' — ' + f.title,
    'Abertura: ' + date,
    ...(i.priority !== 'Normal' ? ['Prioridade: ' + i.priority] : []),
    'Equipamento: ' + (i.device.trim() || 'Não informado'),
    ...show('Patrimônio', i.tag),
    ...show('Setor', i.area),
    ...show('Sistema', i.system),
    ...show('Solicitante', i.user),
    ...show('Técnico', i.tech),
    'Problema relatado: ' + (i.problem.trim() || f.title),
    '',
    'Verificações e resultados informados',
    ...(done.length ? trail(f, done).map((s) => '• ' + s) : ['Nenhuma verificação concluída.']),
    ...(skipped.length ? ['Etapas sem teste', ...trail(f, skipped).map((s) => '• ' + s)] : []),
    '',
    'Avaliação inicial: ' + finding.title,
    ...(i.cause.trim() && i.proof.trim()
      ? ['Causa confirmada pelo técnico: ' + i.cause.trim(), 'Evidência: ' + i.proof.trim()]
      : ['Causa: não confirmada.']),
    'Procedimento aplicado: ' + (i.action.trim() || 'Nenhum procedimento informado.'),
    'Reteste: ' +
      (i.result === 'Sim'
        ? 'Funcionamento confirmado.'
        : i.result === 'Não'
          ? 'Problema persiste.'
          : 'Sem confirmação.'),
    ...(i.result === 'Sim'
      ? []
      : [...show('Encaminhado para', i.team), 'Próximo passo sugerido: ' + finding.next]),
    ...show('Observações', i.note),
    'Status: ' + status(i),
  ].join('\n')
}
export function buildCompactTicket(
  f: Flow,
  steps: Step[],
  finding: Finding,
  i: Info,
  date: string,
  id?: string,
) {
  const done = steps.filter((s) => s.answer === 'Sim' || s.answer === 'Não')
  const skipped = steps.filter((s) => !done.includes(s))
  const equip = [i.device.trim() || 'Não informado', i.tag.trim() ? 'Pat. ' + i.tag.trim() : '', i.area.trim()]
    .filter(Boolean)
    .join(' · ')
  const cause =
    i.cause.trim() && i.proof.trim()
      ? i.cause.trim() + ' (Evidência: ' + i.proof.trim() + ')'
      : 'Não confirmada'
  const retest =
    i.result === 'Sim' ? 'OK' : i.result === 'Não' ? 'Falhou' : 'Sem confirmação'
  return [
    '[' +
      (id ?? 'CHAMADO') +
      '] ' +
      f.title +
      ' · ' +
      status(i) +
      (i.priority !== 'Normal' ? ' · Prioridade ' + i.priority : '') +
      ' (' +
      date +
      ')',
    'Estação: ' + equip + (i.system !== 'Não identificado' ? ' · ' + i.system : ''),
    'Relato: ' + (i.problem.trim() || f.title),
    'Avaliação: ' +
      finding.title +
      ' | Verificações: ' +
      done.length +
      (skipped.length ? ' (+' + skipped.length + ' sem teste)' : '') +
      ' | Causa: ' +
      cause,
    'Ação: ' + (i.action.trim() || 'Nenhuma informada') + ' | Reteste: ' + retest,
    ...(i.result !== 'Sim' && i.team.trim() ? ['Encaminhado: ' + i.team.trim()] : []),
    ...(i.note.trim() ? ['Obs.: ' + i.note.trim()] : []),
  ].join('\n')
}
export function makeTicket(f: Flow, d: Draft): Ticket {
  const node = current(f, d.steps)
  if ('question' in node || !valid(d)) throw Error('Encerramento incompleto')
  const i = d.info,
    date = new Date(d.time).toLocaleString('pt-BR')
  return {
    id: d.id,
    time: d.time,
    date,
    title: f.title + ' — ' + node.title,
    category: f.title,
    text: buildTicket(f, d.steps, node, i, date, d.id),
    status: status(i),
    priority: i.priority,
    tag: i.tag.trim(),
    device: i.device.trim(),
    assetId: i.assetId,
    draft: d,
  }
}
export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-\s]/g, '')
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
export function localDate(ms: number) {
  if (!ms) return ''
  const d = new Date(ms)
  return new Date(ms - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
