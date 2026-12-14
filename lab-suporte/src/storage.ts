import { flowById, current, answers } from './flows'
import {
  blank,
  statuses,
  priorities,
  valid,
  makeTicket,
  type Ticket,
  type Asset,
  type Draft,
  uid,
} from './tickets'
export const key = 'lab-suporte-dados'
/** Chaves gravadas no localStorage pelas versões 1 e 2. São apagadas ao abrir. */
export const legacyKeys = ['lab-suporte-dados-v2', 'lab-suporte-chamados']
/** Tempo sem uso, em milissegundos, antes de apagar a sessão. */
export const idleLimit = 15 * 60 * 1000
/** Armazenamento apenas em memória: nada é gravado em disco e tudo some ao fechar ou recarregar. */
export function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    key: (i: number) => [...data.keys()][i] ?? null,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
  }
}
export const session = memoryStorage()
/** Apaga a sessão atual. */
export function wipe(store: Storage = session) {
  store.clear()
}
/** Remove dados que versões anteriores deixaram gravados no aparelho. */
export function purgeLegacy(store: Storage = localStorage) {
  for (const k of legacyKeys) store.removeItem(k)
}
export function hasData(d: Data) {
  return !!(d.tickets.length || d.assets.length || d.draft || d.checks.length)
}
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
      priorities.includes(i.priority) &&
      (!d.forward ? !i.team : i.result !== 'Sim' && !!i.result),
  )
  const f = flowById.get(d.flow)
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
export function parseData(raw: string): Data {
  ensure(raw.length <= 8 * 1024 * 1024)
  const obj: Data = JSON.parse(raw)
  ensure(
    obj?.version === 2 &&
      typeof obj.revision === 'string' &&
      Array.isArray(obj.assets) &&
      obj.assets.length <= 2000 &&
      Array.isArray(obj.tickets) &&
      obj.tickets.length <= 2000 &&
      Array.isArray(obj.checks) &&
      obj.checks.length <= 500 &&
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
        priorities.includes(t.priority) &&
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
export function readData(store: Storage = session): Data {
  const raw = store.getItem(key)
  return raw === null ? empty : parseData(raw)
}
export function commit(previous: Data, next: Data, store: Storage = session) {
  const current = readData(store)
  if (current.revision !== previous.revision)
    throw Error('Os dados mudaram durante a operação. Copie o texto antes de continuar.')
  const saved = { ...next, revision: uid() }
  const raw = JSON.stringify(saved)
  parseData(raw)
  store.setItem(key, raw)
  return saved
}
