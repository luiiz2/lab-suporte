import { it, expect } from 'vitest'
import { flowById, flows } from './flows'
import { procedures } from './procedures/data'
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
          expect(ref.source).toMatch(/^https:\/\/((support|learn)\.microsoft\.com\/|winscp\.net\/eng\/docs\/)/)
          expect(flow.id).not.toMatch(/^linux_|^mac_corporativo$/)
          sources.add(ref.src)
        } else {
          expect(ref.caption).toMatch(/Referência de hardware|Ilustração didática|Ilustração gerada/)
        }
      }
    }
  }
  expect(sources.size).toBeGreaterThan(20)
  expect(stepReferences({ flowId: 'rede', nodeId: '', steps: [] })).toEqual([])
})

it('liga caminhos do Windows 11 à tela correspondente e identifica a origem', () => {
  const forStep = (flowId: string, nodeId: string) => {
    const flow = flowById.get(flowId)!
    return stepReferences({ ...flow.nodes[nodeId], flowId, nodeId })
  }
  expect(forStep('impressora', 'instalada')).toContainEqual(expect.objectContaining({
    title: 'Impressoras e scanners',
    sourceLabel: 'Documentação oficial',
  }))
  expect(forStep('microfone', 'privacidade')).toContainEqual(expect.objectContaining({
    title: 'Permissões do microfone',
  }))
  expect(forStep('pdfprint', 'falha')).toContainEqual(expect.objectContaining({
    title: 'Impressora selecionada',
  }))
  expect(forStep('ftp', 'auth')).toContainEqual(expect.objectContaining({
    title: 'WinSCP · Login',
  }))
})

it('mantém uma referência visual pertinente em cada um dos 150 casos', () => {
  for (const flow of flows) {
    const references = Object.entries(flow.nodes).flatMap(([nodeId, node]) =>
      stepReferences({ ...node, flowId: flow.id, nodeId }),
    )
    expect(references.length, flow.title).toBeGreaterThan(0)
  }
  const linux = flowById.get('linux_servicos')!
  const references = stepReferences({ ...linux.nodes.start, flowId: linux.id, nodeId: 'start' })
  expect(references[0]?.caption).toContain('Ilustração didática')
  expect(references[0]?.source).toBeUndefined()
})

it('mostra ilustração de ipconfig em rede.ip, PT-BR em rede.start e rótulo curto em hw-network-physical', () => {
  const rede = flowById.get('rede')!
  const ipRefs = stepReferences({ ...rede.nodes.ip, flowId: 'rede', nodeId: 'ip' })
  expect(ipRefs[0]?.title).toContain('ipconfig')
  expect(ipRefs.some((r) => /Wi-Fi nas configurações rápidas/i.test(r.title))).toBe(false)

  const startRefs = stepReferences({ ...rede.nodes.start, flowId: 'rede', nodeId: 'start' })
  expect(startRefs[0]?.caption).toContain('em português')

  const caboRefs = stepReferences({ ...rede.nodes.cabo, flowId: 'rede', nodeId: 'cabo' })
  const hwNet = caboRefs.find((r) => r.tabLabel === 'Cabos e portas')
  expect(hwNet).toBeDefined()
})

it('evita falsos positivos em referências de procedimentos e diferencia ilustrações de rede', () => {
  const procRef = (id: string, stepIdx: number, flowId = id) => {
    const proc = procedures.find((item) => item.id === id)!
    const step = proc.steps[stepIdx]
    return stepReferences({
      visual: step.visual,
      steps: [step.title, step.detail],
      command: step.command,
      flowId,
      nodeId: String(stepIdx),
    })
  }

  const printerStepRefs = procRef('hw-manutencao-desatolamento-impressora', 4)
  expect(printerStepRefs[0]?.title).toMatch(/impressora|painel/i)
  expect(printerStepRefs.some((ref) => ref.title === 'Impressora selecionada')).toBe(false)

  const ipconfigAllRef = procRef('redes-renovacao-ip-dns-segura', 0)[0]
  const ipconfigRenewRef = procRef('redes-renovacao-ip-dns-segura', 2)[0]
  const nslookupRef = procRef('redes-renovacao-ip-dns-segura', 4)[0]
  expect(ipconfigRenewRef?.src).toBeDefined()
  expect(nslookupRef?.src).toBeDefined()
  expect(ipconfigRenewRef?.src).not.toBe(nslookupRef?.src)
  expect(ipconfigRenewRef?.src).not.toBe(ipconfigAllRef?.src)
  expect(nslookupRef?.src).not.toBe(ipconfigAllRef?.src)
  expect(ipconfigRenewRef?.caption).toContain('Ilustração didática')
  expect(ipconfigRenewRef?.source).toBeUndefined()
  expect(nslookupRef?.caption).toContain('Ilustração didática')
  expect(nslookupRef?.source).toBeUndefined()

  const privacyRefs = procRef('seg-protocolo-privacidade-presencial', 3)
  expect(privacyRefs.some((ref) => ref.title === 'Sistema · Recuperação')).toBe(false)

  const macRefs = procRef('hw-integracao-mac-corporativo', 3, 'mac_corporativo')
  expect(macRefs.some((ref) => ref.title === 'Impressoras e scanners')).toBe(false)
})
