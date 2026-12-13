import { it, expect } from 'vitest'
import { flows, current, type Step } from './flows'
import { commit, readData, parseBackup, oldKey, key, empty } from './storage'
import { begin, makeTicket, csv, valid, type Draft } from './tickets'
import { subnet, cidr } from './subnet'
function memory() {
  const data = new Map<string, string>()
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
    removeItem: (k: string) => data.delete(k),
  } as unknown as Storage
}
function end(): Draft {
  const d = begin(flows[0])
  d.phase = 'revisar'
  d.steps = [{ id: 'start', answer: 'Não se aplica' }]
  d.info.result = 'Não testei'
  return d
}
it('migra o formato anterior apenas após uma gravação bem-sucedida', () => {
  const mem = memory()
  mem.setItem(
    oldKey,
    JSON.stringify([
      {
        id: 'a',
        title: 'Rede — Wi-Fi',
        date: '01/02/2025, 10:11:12',
        text: 'Patrimônio: 0001\nStatus: escalado',
      },
    ]),
  )
  const old = readData(mem)
  expect(old.tickets[0]).toMatchObject({ tag: '0001', status: 'Encaminhado', category: 'Rede' })
  expect(mem.getItem(oldKey)).not.toBeNull()
  commit(old, old, mem)
  expect(mem.getItem(oldKey)).toBeNull()
  expect(readData(mem).tickets).toEqual(old.tickets)
})
it('preserva origem corrompida e recusa sobrescrita', () => {
  const mem = memory()
  mem.setItem(key, '{')
  expect(() => commit(empty, empty, mem)).toThrow()
  expect(mem.getItem(key)).toBe('{')
})
it('a cópia obsoleta de outra aba não apaga registros', () => {
  const mem = memory()
  const db = commit(empty, { ...empty, draft: end() }, mem)
  expect(() => commit(empty, empty, mem)).toThrow(/outra aba/)
  expect(readData(mem)).toEqual(db)
})
it('rejeita arquivos estranhos, status inválido, passos contraditórios e patrimônio repetido', () => {
  const d = end()
  const item = makeTicket(flows[0], d)
  const asset = { id: '1', tag: 'A', device: 'estação', area: '', serial: '', note: '' }
  for (const data of [
    {},
    null,
    { ...empty, version: 3 },
    { ...empty, draft: { ...d, steps: [...d.steps, ...d.steps] } },
    { ...empty, tickets: [{ ...item, status: 'Resolvido' }] },
    { ...empty, tickets: [item, item] },
    { ...empty, assets: [asset, { ...asset, id: '2', tag: ' a ' }] },
  ]) {
    expect(() => parseBackup(JSON.stringify(data))).toThrow()
  }
})
it('restaura inventário, atendimento, histórico e checklist juntos', () => {
  const d = end()
  const snapshot = {
    ...empty,
    assets: [{ id: '1', tag: '01', device: 'Estação', area: 'Lab', serial: '', note: '' }],
    checks: ['1-0'],
    draft: begin(flows[4]),
    tickets: [makeTicket(flows[0], d)],
  }
  expect(parseBackup(JSON.stringify(snapshot))).toEqual(snapshot)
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
it('CSV inclui BOM, aspas, quebras de linha e neutralização de fórmulas', () => {
  expect(csv([['Olá;"um"\nlinha', '=1', '+A', ' -B', '@C']])).toBe(
    '\uFEFF"Olá;""um""\nlinha";"\'=1";"\'+A";"\' -B";"\'@C"',
  )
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
it('todos os trajetos podem gerar chamados e passam pelo validador de backup', () => {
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
        expect(parseBackup(JSON.stringify({ ...empty, tickets: [t] })).tickets[0]).toEqual(t)
        paths++
      }
    }
    walk([], 'start')
  }
  console.log({ categorias: flows.length, perguntas: tests, avaliacoes: leaves, caminhos: paths })
})
