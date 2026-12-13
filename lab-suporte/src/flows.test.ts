import { describe, expect, it } from 'vitest'
import { current, flows, type Question, type Step } from './flows'
import { blank, buildTicket, status } from './tickets'
import { subnet } from './subnet'
describe('Diagnóstico guiado', () => {
  for (const flow of flows)
    it(flow.title, () => {
      const seen = new Set<string>()
      function walk(id: string, steps: Step[]) {
        expect(steps.some((s) => s.id === id)).toBe(false)
        const node = current(flow, steps)
        expect(node).toBeDefined()
        expect(node).toBe(flow.nodes[id])
        seen.add(id)
        if ('question' in node) {
          expect(node.question.endsWith('?')).toBe(true)
          expect(node.steps.length).toBeGreaterThanOrEqual(2)
          expect(node.why.length).toBeGreaterThan(15)
          expect(node.yes[0]).not.toBe(node.no[0])
          expect(current(flow, [...steps, { id, answer: 'Não consegui verificar' }])).toHaveProperty(
            'title',
            'Verificação incompleta',
          )
          expect(current(flow, [...steps, { id, answer: 'Não se aplica' }])).toHaveProperty(
            'title',
            'Teste fora do escopo',
          )
          walk(node.yes[1], [...steps, { id, answer: 'Sim' }])
          walk(node.no[1], [...steps, { id, answer: 'Não' }])
        } else {
          const text = buildTicket(flow, steps, node, blank, 'hoje')
          expect(text).toContain('Status: Pendente')
          expect(text).not.toContain(node.action)
          for (const s of steps)
            expect(text).toContain((flow.nodes[s.id] as Question).question + ' ' + s.answer)
        }
      }
      walk('start', [])
      expect(seen.size).toBe(Object.keys(flow.nodes).length)
    })
})
it('exige confirmação do reteste ou encaminhamento', () => {
  expect(status({ ...blank, action: 'Reencaixei o cabo' })).toBe('Pendente')
  expect(status({ ...blank, result: 'Não' })).toBe('Não resolvido')
  expect(status({ ...blank, result: 'Não testei', team: ' ' })).toBe('Pendente')
  expect(status({ ...blank, result: 'Não', team: 'Suporte' })).toBe('Encaminhado')
  expect(status({ ...blank, result: 'Sim' })).toBe('Resolvido')
})
it('calcula blocos IPv4 e rejeita entradas inválidas', () => {
  expect(subnet('192.168.1.212/25')?.map((v) => v[1])).toEqual([
    '255.255.255.128',
    '192.168.1.128',
    '192.168.1.255',
    '128',
  ])
  expect(subnet('0.0.0.0/0')?.[3][1]).toBe('4294967296')
  expect(subnet('256.0.0.1/24')).toBeUndefined()
  expect(subnet('1.1.1.1/33')).toBeUndefined()
})
