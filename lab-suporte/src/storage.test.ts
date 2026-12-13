import { it, expect } from 'vitest'
import { flows, current, type Step } from './flows'
import {
  commit,
  readData,
  parseData,
  key,
  empty,
  legacyKeys,
  memoryStorage,
  purgeLegacy,
  wipe,
  hasData,
} from './storage'
import { begin, makeTicket, valid, type Draft } from './tickets'
import { subnet, cidr } from './subnet'
const memory = memoryStorage
function end(): Draft {
  const d = begin(flows[0])
  d.phase = 'revisar'
  d.steps = [{ id: 'start', answer: 'Não se aplica' }]
  d.info.result = 'Não testei'
  return d
}
it('apaga os dados gravados por versões anteriores e preserva o tema', () => {
  const disk = memory()
  for (const k of legacyKeys) disk.setItem(k, '[]')
  disk.setItem('lab-tema', 'dark')
  purgeLegacy(disk)
  for (const k of legacyKeys) expect(disk.getItem(k)).toBeNull()
  expect(disk.getItem('lab-tema')).toBe('dark')
})
it('encerrar a sessão apaga tudo e não permite ressuscitar dados com cópia antiga', () => {
  const mem = memory()
  const db = commit(empty, { ...empty, draft: end(), checks: ['1-0'] }, mem)
  expect(hasData(readData(mem))).toBe(true)
  wipe(mem)
  expect(mem.length).toBe(0)
  expect(readData(mem)).toEqual(empty)
  expect(hasData(readData(mem))).toBe(false)
  expect(() => commit(db, db, mem)).toThrow(/mudaram/)
  expect(readData(mem)).toEqual(empty)
})
it('preserva origem corrompida e recusa sobrescrita', () => {
  const mem = memory()
  mem.setItem(key, '{')
  expect(() => commit(empty, empty, mem)).toThrow()
  expect(mem.getItem(key)).toBe('{')
})
it('uma cópia obsoleta não apaga registros', () => {
  const mem = memory()
  const db = commit(empty, { ...empty, draft: end() }, mem)
  expect(() => commit(empty, empty, mem)).toThrow(/mudaram/)
  expect(readData(mem)).toEqual(db)
})
it('rejeita dados estranhos, status inválido, passos contraditórios e patrimônio repetido', () => {
  const d = end()
  const item = makeTicket(flows[0], d)
  const asset = { id: '1', tag: 'A', device: 'estação', area: '', serial: '', note: '' }
  for (const data of [
    {},
    null,
    { ...empty, version: 3 },
    { ...empty, draft: { ...d, steps: [...d.steps, ...d.steps] } },
    { ...empty, tickets: [{ ...item, status: 'Resolvido' }] },
    { ...empty, tickets: [{ ...item, priority: 'Urgente' }] },
    { ...empty, tickets: [item, item] },
    { ...empty, assets: [asset, { ...asset, id: '2', tag: ' a ' }] },
  ]) {
    expect(() => parseData(JSON.stringify(data))).toThrow()
  }
})
it('mantém inventário, atendimento, histórico e checklist juntos na sessão', () => {
  const d = end()
  const snapshot = {
    ...empty,
    assets: [{ id: '1', tag: '01', device: 'Estação', area: 'Lab', serial: '', note: '' }],
    checks: ['1-0'],
    draft: begin(flows[4]),
    tickets: [makeTicket(flows[0], d)],
  }
  expect(parseData(JSON.stringify(snapshot))).toEqual(snapshot)
})
it('não registra ação presumida, causa sem evidência ou teste não aplicável como executado', () => {
  const d = end()
  const t = makeTicket(flows[0], d)
  expect(t.text).toContain('Nenhuma verificação concluída.')
  expect(t.text).toContain('Nenhum procedimento informado.')
  d.info.cause = 'Cabo'
  expect(valid(d)).toBe(false)
  d.info.proof = 'Inspeção'
  expect(makeTicket(flows[0], d).text).toContain('Evidência: Inspeção')
})
it('converte os 33 prefixos nas duas direções, inclusive /31 e /32', () => {
  for (let i = 0; i <= 32; i++) {
    const m = cidr('/' + i)!
    expect(cidr(m.mask)?.prefix).toBe(i)
    expect(subnet('255.255.255.255/' + i)?.[3][1]).toBe(String(2 ** (32 - i)))
  }
  expect(cidr('255.0.255.0')).toBeUndefined()
  expect(cidr('/33')).toBeUndefined()
  expect(cidr('255.255.255.254')?.prefix).toBe(31)
})
it('todos os trajetos podem gerar chamados e passam pelo validador', () => {
  let tests = 0,
    paths = 0,
    leaves = 0
  for (const f of flows) {
    tests += Object.values(f.nodes).filter((n) => 'question' in n).length
    leaves += Object.values(f.nodes).filter((n) => 'title' in n).length
    function walk(path: Step[], id: string) {
      const node = current(f, path)
      if ('question' in node) {
        for (const a of ['Sim', 'Não'] as const)
          walk([...path, { id, answer: a }], node[a === 'Sim' ? 'yes' : 'no'][1])
      } else {
        const d = { ...end(), flow: f.id, steps: path }
        const t = makeTicket(f, d)
        expect(parseData(JSON.stringify({ ...empty, tickets: [t] })).tickets[0]).toEqual(t)
        paths++
      }
    }
    walk([], 'start')
  }
  console.log({ categorias: flows.length, perguntas: tests, avaliacoes: leaves, caminhos: paths })
})
