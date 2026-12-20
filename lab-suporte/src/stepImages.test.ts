import { it, expect } from 'vitest'
import { flowById, flows } from './flows'
import { supportByStep } from './visuals/official'
import { stepReferences } from './visuals/stepReferences'

it('prioriza uma captura oficial e alterna para outra referência da mesma etapa', () => {
  const flow = flowById.get('rede')!
  const props = { ...flow.nodes.start, flowId: flow.id, nodeId: 'start' }
  const [first, second] = stepReferences(props)
  expect(first.title).toContain('Ethernet')
  expect(second.title).toContain('Wi-Fi')
  expect(stepReferences({ ...props, previousSource: first.src })[0]).toEqual(second)
})

it('oferece imagens rastreáveis e omite telas Windows fora do contexto', () => {
  const sources = new Set<string>()
  for (const key of Object.keys(supportByStep)) {
    const [flowId, nodeId] = key.split('.')
    expect(flowById.get(flowId)?.nodes[nodeId], key).toBeDefined()
  }
  for (const flow of flows) {
    for (const [nodeId, node] of Object.entries(flow.nodes)) {
      const refs = stepReferences({ ...node, flowId: flow.id, nodeId })
      expect(new Set(refs.map(ref => ref.src)).size).toBe(refs.length)
      for (const ref of refs) {
        if (ref.source) {
          expect(ref.source).toMatch(/^https:\/\/(support|learn)\.microsoft\.com\//)
          expect(flow.id).not.toMatch(/^linux_|^mac_corporativo$/)
          sources.add(ref.src)
        } else {
          expect(ref.caption).toContain('Referência de hardware')
        }
      }
    }
  }
  expect(sources.size).toBeGreaterThan(20)
  expect(stepReferences({ flowId: 'rede', nodeId: '', steps: [] })).toEqual([])
})
