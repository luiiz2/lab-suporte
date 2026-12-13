import { flows, current, answers } from './flows'
import { blank, statuses, valid, makeTicket, type Ticket, type Asset, type Draft, uid } from './tickets'
export const key = 'lab-suporte-dados-v2'
export const oldKey = 'lab-suporte-chamados'
export type Data = {
  version: 2
  revision: string
  tickets: Ticket[]
  assets: Asset[]
  draft: Draft | null
  checks: string[]
}
export const empty: Data = { version: 2, revision: '', tickets: [], assets: [], draft: null, checks: [] }
function ensure(ok: unknown): asserts ok {
  if (!ok) throw Error('Arquivo incompatível ou danificado.')
}
function strings(obj: unknown, fields: string[]) {
  ensure(
    obj &&
      typeof obj === 'object' &&
      !Array.isArray(obj) &&
      fields.every((k) => Object.hasOwn(obj, k) && typeof Reflect.get(obj, k) === 'string'),
  )
}
function unique(rows: { id: string }[]) {
  ensure(rows.every((x) => x.id.trim()) && rows.length === new Set(rows.map((x) => x.id)).size)
}
function checkDraft(d: Draft) {
  strings(d, ['id', 'flow', 'pending', 'phase'])
  ensure(
    d.id.trim() &&
      Number.isSafeInteger(d.time) &&
      d.time > 0 &&
      d.time < 8640000000000000 &&
      typeof d.forward === 'boolean',
  )
  strings(d.info, Object.keys(blank))
  const i = d.info
  ensure(
    ['', 'Sim', 'Não', 'Não testei'].includes(i.result) &&
      (!d.forward ? !i.team : i.result !== 'Sim' && !!i.result),
  )
  const f = flows.find((f) => f.id === d.flow)
  ensure(
    f &&
      Array.isArray(d.steps) &&
      Array.isArray(d.previous) &&
      ['identificar', 'testar', 'fechar', 'revisar'].includes(d.phase),
  )
  for (const s of [...d.steps, ...d.previous]) {
    strings(s, ['id', 'answer'])
    ensure(answers.includes(s.answer) && (s.note === undefined || typeof s.note === 'string'))
  }
  const node = current(f, d.steps)
  current(f, [...d.steps, ...d.previous])
  ensure('question' in node === (d.phase === 'testar' || d.phase === 'identificar'))
  ensure(d.phase !== 'revisar' || valid(d))
  return f
}
export function parseBackup(raw: string): Data {
  const obj: Data = JSON.parse(raw)
  ensure(
    obj?.version === 2 &&
      typeof obj.revision === 'string' &&
      Array.isArray(obj.assets) &&
      Array.isArray(obj.tickets) &&
      Array.isArray(obj.checks) &&
      obj.checks.every((x) => typeof x === 'string'),
  )
  if (obj.draft !== null) checkDraft(obj.draft)
  for (const a of obj.assets) {
    strings(a, ['id', 'device', 'tag', 'serial', 'area', 'note'])
    ensure(a.tag.trim() && a.device.trim())
  }
  unique(obj.assets)
  ensure(new Set(obj.assets.map((a) => a.tag.trim().toUpperCase())).size === obj.assets.length)
  for (const t of obj.tickets) {
    strings(t, ['id', 'title', 'date', 'category', 'text', 'device', 'tag', 'assetId'])
    ensure(
      statuses.includes(t.status) &&
        Number.isSafeInteger(t.time) &&
        t.time >= 0 &&
        t.time < 8640000000000000,
    )
    if (t.draft !== undefined) {
      const f = checkDraft(t.draft)
      ensure(
        t.draft.phase === 'revisar' &&
          t.draft.id === t.id &&
          t.time === t.draft.time &&
          t.status === makeTicket(f, t.draft).status,
      )
    }
  }
  unique(obj.tickets)
  return obj
}
function legacyTime(date: string) {
  const m = /^(\d\d)\/(\d\d)\/(\d{4}),?\s+(\d\d):(\d\d)(?::(\d\d))?/.exec(date)
  return m ? new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +(m[6] ?? 0)).getTime() : 0
}
export function readData(store: Storage = localStorage): Data {
  const raw = store.getItem(key)
  if (raw !== null) return parseBackup(raw)
  const old = JSON.parse(store.getItem(oldKey) ?? '[]')
  ensure(Array.isArray(old))
  const tickets = old.map((t) => {
    strings(t, ['id', 'title', 'date', 'text'])
    const st =
      t.status === 'Escalado' || /Status: escalado/i.test(t.text)
        ? 'Encaminhado'
        : statuses.includes(t.status)
          ? t.status
          : /Status: resolvido/i.test(t.text)
            ? 'Resolvido'
            : 'Pendente'
    return {
      id: t.id,
      date: t.date,
      title: t.title,
      text: t.text,
      time: t.time || legacyTime(t.date),
      category: t.title.split(' — ')[0],
      status: st,
      device: '',
      tag: t.text.match(/^Patrimônio: (.+)$/m)?.[1] ?? '',
      assetId: '',
    }
  })
  return parseBackup(JSON.stringify({ ...empty, tickets }))
}
export function commit(previous: Data, next: Data, store: Storage = localStorage) {
  const current = readData(store)
  if (current.revision !== previous.revision)
    throw Error('Os dados mudaram em outra aba. Copie o texto e recarregue antes de continuar.')
  const saved = { ...next, revision: uid() }
  const raw = JSON.stringify(saved)
  parseBackup(raw)
  store.setItem(key, raw)
  if (store.getItem(oldKey) !== null) store.removeItem(oldKey)
  return saved
}
