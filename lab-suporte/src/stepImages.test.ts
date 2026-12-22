import { it, expect } from 'vitest'
import { findCommandGuide } from './commandGuides'
import { flowById, flows } from './flows'
import { hardwareAtlas } from './hardwareVisuals'
import { procedures } from './procedures/data'
import { trainingCases } from './training/cases'
import { allCorporateSimulations } from './training/allSimulations'
import { cmdIpconfigRenewGuide, supportByStep, supportReference, visualReference } from './visuals/official'
import { stepReferences } from './visuals/stepReferences'
import { windowsReferenceByKey } from './visuals/windowsScreens'

function forStep(flowId: string, nodeId: string) {
  const flow = flowById.get(flowId)!
  const node = flow.nodes[nodeId]
  if (!node) throw Error(`Etapa ausente: ${flowId}.${nodeId}`)
  return stepReferences({ ...node, flowId, nodeId })
}

it('prioriza uma captura oficial e alterna para outra referência da mesma etapa', () => {
  const flow = flowById.get('rede')!
  const startNode = flow.nodes.start
  if (!startNode) throw Error('Etapa rede.start ausente')
  const props = { ...startNode, flowId: flow.id, nodeId: 'start' }
  const [first, second] = stepReferences(props)
  expect(first?.title).toContain('Ethernet')
  expect(second?.title).toContain('Wi-Fi')
  expect(stepReferences({ ...props, previousSource: first?.src })[0]).toEqual(second)
})

it('oferece imagens rastreáveis e omite telas Windows fora do contexto', () => {
  const sources = new Set<string>()
  for (const key of Object.keys(supportByStep)) {
    const [flowId, nodeId] = key.split('.')
    expect(flowId && nodeId ? flowById.get(flowId)?.nodes[nodeId] : undefined, key).toBeDefined()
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
  const linuxStart = linux.nodes.start
  if (!linuxStart) throw Error('Etapa linux_servicos.start ausente')
  const references = stepReferences({ ...linuxStart, flowId: linux.id, nodeId: 'start' })
  expect(references[0]?.caption).toContain('Ilustração didática')
  expect(references[0]?.source).toBeUndefined()
})

it('usa o exemplo do comando executado e separa a porta física da tela de rede', () => {
  const ipRefs = forStep('rede', 'ip')
  expect(ipRefs[0]?.title).toBe('Prompt de Comando · Saída do ipconfig')
  expect(ipRefs.some((r) => r.title.includes('/all'))).toBe(false)

  const startRefs = forStep('rede', 'start')
  expect(startRefs[0]?.caption).toContain('Captura oficial')

  const caboRefs = forStep('rede', 'cabo')
  expect(caboRefs[0]?.tabLabel).toBe('Cabo RJ-45')
  expect(caboRefs.map((ref) => ref.tabLabel)).toContain('Ethernet')
  expect(caboRefs.map((ref) => ref.tabLabel)).toContain('Cabos e portas')
})

it('restringe a referência de renovação a passos que renovam a concessão', () => {
  expect(forStep('rede', 'dhcp')).toEqual([cmdIpconfigRenewGuide])
  for (const flow of flows) {
    for (const [nodeId, node] of Object.entries(flow.nodes)) {
      if (node.command === 'ipconfig /flushdns') {
        expect(forStep(flow.id, nodeId).map((ref) => ref.src)).not.toContain(cmdIpconfigRenewGuide.src)
      }
    }
  }
  expect(findCommandGuide('ipconfig /flushdns')?.visual).toBeUndefined()
})

it('mostra capturas e equipamentos que correspondem à ação da etapa', () => {
  expect(forStep('compartilhada', 'local')[0]?.title).toBe('Impressora selecionada')
  expect(forStep('liberacao', 'start')[0]?.tabLabel).toBe('Leitor de crachá')
  expect(forStep('caixa_compartilhada', 'adicao_manual_perfil')[0]?.title).toBe('Novo Outlook · Adicionar caixa compartilhada')
  expect(forStep('wifisinal', 'start')[0]?.tabLabel).toBe('Sinal e canal')
  expect(forStep('acesso_condicional', 'revalidar_mfa')).toEqual([])
  expect(forStep('dock_multifabricante', 'atualizar_firmware').map((ref) => ref.title)).not.toContain('Tela de recuperação do BitLocker')
})

it('evita falsos positivos em referências de procedimentos e diferencia ilustrações de rede', () => {
  const procRef = (id: string, stepIdx: number, flowId = id) => {
    const proc = procedures.find((item) => item.id === id)!
    const step = proc.steps[stepIdx]
    if (!step) throw Error(`Etapa ${stepIdx} ausente em ${id}`)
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

  expect(procRef('redes-evidencias-firewall-proxy', 0)[0]?.title).toBe('Rede e Internet › Proxy')
  expect(procRef('redes-vpn-split-tunnel-rotas', 0)[0]?.title).toContain('ipconfig /all')
  expect(procRef('ad-relacao-confianca-canal-seguro', 0).some((ref) => ref.title.includes('nslookup'))).toBe(false)
  expect(procRef('m365-outlook-classico-vs-novo', 0)[0]?.title).toContain('novo Outlook')
})

it('mantém todas as referências do Atlas de Hardware, Treino, Simulações e casos críticos coerentes', () => {
  for (const card of hardwareAtlas) {
    expect(visualReference(card.visual), card.id).toBeDefined()
  }

  const audioFisicoLabels = forStep('audiobaixo', 'fisico').map((ref) => ref.tabLabel)
  expect(audioFisicoLabels).toContain('Som')
  expect(audioFisicoLabels).toContain('Áudio e webcam')
  expect(audioFisicoLabels).not.toContain('Fontes e potência')
  expect(forStep('mfa', 'metodo').some((ref) => /Barra de Tarefas/i.test(ref.title))).toBe(false)
  expect(forStep('mfa', 'start')[0]?.title).toContain('MFA')
  expect(forStep('biometria', 'politica').filter((ref) => /Opções de entrada/i.test(ref.title))).toHaveLength(1)
  expect(forStep('nobreak_rack', 'sobrecarga_bateria').some((ref) => ref.tabLabel === 'Cabos e portas')).toBe(false)
  expect(forStep('contaoutro', 'start')[0]?.title).toContain('Trocar de usuário')

  for (const id of [
    'ini-preservar-trabalho-explorer',
    'ini-headset-trrs-desktop-p2',
    'ini-teclado-eng-caps-senha',
    'int-onedrive-caminho-longo',
    'int-sharepoint-limite-300k',
    'ava-relacao-confianca-ad',
  ]) {
    const item = trainingCases.find((c) => c.id === id)!
    const ref = item.supportVisual
      ? supportReference(item.supportVisual)
      : item.windowsVisual
        ? windowsReferenceByKey(item.windowsVisual)
        : item.visual
          ? visualReference(item.visual)
          : undefined
    expect(ref?.src, id).toBeDefined()
  }

  const bitSim = allCorporateSimulations.find((s) => s.steps.some((st) => st.id === 'bit-3'))!
  const bit3 = bitSim.steps.find((st) => st.id === 'bit-3')!
  expect(bit3.visual).toBeUndefined()
  const ndrSim = allCorporateSimulations.find((s) => s.id === 'sim-n2-m365-ndr')!
  expect(ndrSim.steps[0]?.visual).toBe('n2-m365-ndr')
})
