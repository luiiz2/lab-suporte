import { it, expect } from 'vitest'
import { flows, current, isQuestion, type Step } from './flows'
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
import { begin, formatTicketPreview, type Draft } from './tickets'
import { subnet, cidr } from './subnet'

const memory = memoryStorage

function finishedDraft(): Draft {
  const d = begin(flows[0])
  d.steps = [{ id: 'start', answer: 'Não se aplica' }]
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
  const db = commit(empty, { ...empty, draft: finishedDraft(), checks: ['1-0'] }, mem)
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
  const db = commit(empty, { ...empty, draft: finishedDraft() }, mem)
  expect(() => commit(empty, empty, mem)).toThrow(/mudaram/)
  expect(readData(mem)).toEqual(db)
})

it('rejeita dados estranhos, prioridade ou status inválido, passos contraditórios e patrimônio repetido', () => {
  const d = finishedDraft()
  const asset = { id: '1', tag: 'A', device: 'estação', area: '', serial: '', note: '' }
  for (const data of [
    {},
    null,
    { ...empty, version: 2 },
    { ...empty, draft: { ...d, steps: [...d.steps, ...d.steps] } },
    { ...empty, draft: { ...d, info: { ...d.info, priority: 'Urgente' } } },
    { ...empty, draft: { ...d, info: { ...d.info, status: 'Desconhecido' } } },
    { ...empty, assets: [asset, { ...asset, id: '2', tag: ' a ' }] },
  ]) {
    expect(() => parseData(JSON.stringify(data))).toThrow()
  }
})

it('mantém inventário temporário, diagnóstico em andamento e checklist juntos na sessão', () => {
  const snapshot = {
    ...empty,
    assets: [{ id: '1', tag: '01', device: 'Estação', area: 'Lab', serial: '', note: '' }],
    checks: ['1-0'],
    draft: begin(flows[4]),
  }
  expect(parseData(JSON.stringify(snapshot))).toEqual(snapshot)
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

it('todos os trajetos geram texto opcional válido e passam pelo validador de rascunho', () => {
  let tests = 0,
    paths = 0,
    leaves = 0
  for (const f of flows) {
    tests += Object.values(f.nodes).filter((n) => isQuestion(n)).length
    leaves += Object.values(f.nodes).filter((n) => !isQuestion(n)).length
    function walk(path: Step[], id: string) {
      const node = current(f, path)
      if (isQuestion(node)) {
        for (const a of ['Sim', 'Não'] as const)
          walk([...path, { id, answer: a }], node[a === 'Sim' ? 'yes' : 'no'][1])
      } else {
        const d = { ...begin(f), steps: path }
        const preview = formatTicketPreview(f, d)
        expect(preview).toContain(f.title)
        expect(preview).toContain(node.title)
        expect(preview).not.toContain('LS-')
        expect(parseData(JSON.stringify({ ...empty, draft: d })).draft).toEqual(d)
        paths++
      }
    }
    walk([], 'start')
  }
  console.log({ categorias: flows.length, perguntas: tests, avaliacoes: leaves, caminhos: paths })
})
