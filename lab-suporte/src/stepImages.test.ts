import { illustration } from './visuals/illustrations'
import { officialByVisual, officialVisual, supportByStep } from './visuals/official'
import { support } from './visuals/support'
import { procedures } from './procedures/data'
import { it, expect } from 'vitest'
import { flowById, flows, isQuestion } from './flows'
import { stepImageIds } from './visuals/stepImages'
import { visualIds, type VisualId } from './visuals/types'

const officialDiskFiles = import.meta.glob<string>('./assets/official/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
const supportDiskFiles = import.meta.glob<string>('./assets/support/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

it('mantém a referência de cada etapa e alterna a imagem quando há outra opção', () => {
  for (const flow of flows) {
    function visit(nodeId: string, previousVisual?: VisualId, previousImage?: string) {
      const node = flow.nodes[nodeId]
      const ids = stepImageIds({ ...node, flowId: flow.id, nodeId, previousVisual })
      const image = illustration(flow.id, nodeId)?.src ?? ids[0]
      expect(image, flow.id + '.' + nodeId).not.toBe(previousImage)
      expect(ids).toContain(node.visual)
      expect(ids.every(id => visualIds.includes(id))).toBe(true)
      expect(ids.length).toBe(new Set(ids).size)
      if (ids.length > 1) expect(ids[0]).not.toBe(previousVisual)
      if (isQuestion(node)) {
        visit(node.yes[1], ids[0], image)
        visit(node.no[1], ids[0], image)
      }
    }
    visit('start')
  }
})

it('não exibe ilustrações de Windows para comandos de terminal Linux', () => {
  expect(stepImageIds({
    flowId: 'linux_rede', nodeId: 'dns', steps: ['Execute nslookup.'], visual: 'n2-linux-network',
  })).toEqual(['n2-linux-network'])
})

it('não inventa imagens para saídas parciais', () => {
  expect(stepImageIds({ flowId: 'rede', nodeId: '', steps: [] })).toEqual([])
})

it('inclui ao menos uma referência visual em cada procedimento', () => {
  for (const procedure of procedures) {
    expect(procedure.steps.some(step => !!step.visual), procedure.id).toBe(true)
  }
})

it('integra todas as capturas oficiais (official e support) sem arquivos sobrando nem telas Windows no Linux/macOS', () => {
  expect(Object.keys(officialDiskFiles).length).toBe(25)
  expect(Object.keys(supportDiskFiles).length).toBe(18)

  const usedSupportIds = new Set<string>()
  for (const [stepKey, supportId] of Object.entries(supportByStep)) {
    const [flowId, nodeId] = stepKey.split('.')
    const flow = flowById.get(flowId)
    expect(flow, 'Fluxo ausente em supportByStep: ' + stepKey).toBeDefined()
    expect(flow?.nodes[nodeId], 'Nó ausente em supportByStep: ' + stepKey).toBeDefined()
    expect(support[supportId], 'SupportId ausente: ' + supportId).toBeDefined()
    usedSupportIds.add(supportId)
  }
  expect(usedSupportIds.size).toBe(Object.keys(support).length)

  const reachedSrcs = new Set<string>()
  for (const flow of flows) {
    for (const [nodeId, node] of Object.entries(flow.nodes)) {
      const off = officialVisual(flow.id, nodeId, node.visual)
      if (flow.id.startsWith('linux_') || flow.id === 'mac_corporativo') {
        expect(off, flow.id + '.' + nodeId).toBeUndefined()
      } else if (off) {
        reachedSrcs.add(off.src)
      }
    }
  }

  for (const [id, entry] of Object.entries(officialByVisual)) {
    expect(entry && reachedSrcs.has(entry.src), 'Oficial não alcançável: ' + id).toBe(true)
  }
  for (const [id, entry] of Object.entries(support)) {
    expect(reachedSrcs.has(entry.src), 'Support não alcançável: ' + id).toBe(true)
  }
  for (const [path, url] of [...Object.entries(officialDiskFiles), ...Object.entries(supportDiskFiles)]) {
    expect(reachedSrcs.has(url), 'Arquivo WebP oficial não usado: ' + path).toBe(true)
  }
})
