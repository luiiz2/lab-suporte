/// <reference types="node" />
import { existsSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { flows, flowById, isQuestion } from './flows'
import { flowIndex, flowSummaryById } from './catalogIndex'
import { catalogLoaders, type CatalogSource } from './catalog/registry'
import { loadFlowData } from './flowData'
import { procedures } from './procedures/data'
import { filterAndRankProcedures } from './procedures/search'
import { commandGuideById, findCommandGuide, isCommandId } from './commandGuides'
import { checklistMeta, errorCodes, glossaryByTerm } from './library'
import { questionLearning } from './learning'
import { hardwareAtlas } from './hardwareVisuals'
import { vendorProfiles } from './vendorMatrix'
import { trainingCases } from './training/cases'
import { allCorporateSimulations } from './training/allSimulations'
import { isSafeHttpsUrl } from './utils'
import { visualIds } from './visuals/types'
import {
  cmdIpconfigGuide,
  cmdIpconfigRenewGuide,
  cmdNslookupGuide,
  officialByVisual,
  supportReference,
  visualReference,
  type OfficialGuide,
} from './visuals/official'
import { support } from './visuals/support'
import { stepReferences } from './visuals/stepReferences'
import { windowsReferenceByKey } from './visuals/windowsScreens'
import { diagramReference, securePrintReaderReference } from './visuals/diagramReferences'
import diagramCatalog from './visuals/diagramCatalog.json'

function assertAssetFileExists(label: string, src: string) {
  expect(src, `${label}: src vazio`).toBeTruthy()
  const clean = src.split('?')[0]?.replace(/^\.\//, '').replace(/^\//, '') ?? ''
  const fullPath = resolve(process.cwd(), clean)
  expect(existsSync(fullPath), `${label}: arquivo de imagem inexistente (${clean})`).toBe(true)
  expect(statSync(fullPath).size, `${label}: arquivo de imagem vazio (${clean})`).toBeGreaterThan(0)
}

function collectAllGuides(): OfficialGuide[] {
  const list: OfficialGuide[] = [
    cmdIpconfigGuide,
    cmdIpconfigRenewGuide,
    cmdNslookupGuide,
    securePrintReaderReference,
  ]
  for (const guide of Object.values(officialByVisual)) {
    if (guide) list.push(guide)
  }
  for (const id of Object.keys(support) as (keyof typeof support)[]) {
    list.push(supportReference(id))
  }
  for (const id of visualIds) {
    const ref = visualReference(id)
    if (ref) list.push(ref)
  }
  for (const entry of diagramCatalog) {
    const ref = diagramReference(entry.flowId, 'start')
    if (ref) list.push(ref)
  }
  for (const tc of trainingCases) {
    if (tc.windowsVisual) list.push(windowsReferenceByKey(tc.windowsVisual))
    if (tc.supportVisual) list.push(supportReference(tc.supportVisual))
    if (tc.visual) {
      const ref = visualReference(tc.visual)
      if (ref) list.push(ref)
    }
  }
  for (const flow of flows) {
    for (const [nodeId, node] of Object.entries(flow.nodes)) {
      list.push(...stepReferences({ ...node, flowId: flow.id, nodeId }))
    }
  }
  for (const proc of procedures) {
    for (const [idx, step] of proc.steps.entries()) {
      list.push(
        ...stepReferences({
          visual: step.visual,
          steps: [step.title, step.detail],
          command: step.command,
          flowId:
            proc.platform === 'Linux'
              ? 'linux_procedure'
              : proc.id === 'hw-integracao-mac-corporativo'
                ? 'mac_corporativo'
                : proc.id,
          nodeId: String(idx),
        }),
      )
    }
  }
  return list
}

describe('Invariantes de integridade referencial em produção', () => {
  it('valida 100% dos commandId em roteiros e procedimentos', () => {
    for (const flow of flows) {
      for (const [nodeId, node] of Object.entries(flow.nodes)) {
        if (!node.commandId) continue
        expect(isCommandId(node.commandId), `${flow.id}.${nodeId}: commandId inválido`).toBe(true)
        const guide = commandGuideById.get(node.commandId)
        expect(guide, `${flow.id}.${nodeId}: guia ausente`).toBeDefined()
        if (node.command && guide) {
          expect(
            guide.match.test(node.command.trim()),
            `${flow.id}.${nodeId}: regex do guia ${guide.id} não casa "${node.command}"`,
          ).toBe(true)
          expect(findCommandGuide(node.command, node.commandId)?.id).toBe(guide.id)
        }
      }
    }
    for (const proc of procedures) {
      for (const [idx, step] of proc.steps.entries()) {
        if (step.command) {
          expect(isCommandId(step.commandId), `${proc.id}#${idx}: commandId inválido`).toBe(true)
          const guide = commandGuideById.get(step.commandId)
          expect(guide, `${proc.id}#${idx}: guia ausente`).toBeDefined()
          expect(guide?.match.test(step.command.trim()), `${proc.id}#${idx}: regex incompatível`).toBe(true)
        }
      }
    }
  })

  it('garante que todas as imagens referenciadas existem em disco e não estão vazias', () => {
    const checked = new Set<string>()
    for (const id of visualIds) {
      const ref = visualReference(id)
      if (ref && !checked.has(ref.src)) {
        checked.add(ref.src)
        assertAssetFileExists(`visual:${id}`, ref.src)
      }
    }
    for (const entry of diagramCatalog) {
      const ref = diagramReference(entry.flowId, 'start')
      expect(ref, `diagrama ausente em disco: ${entry.flowId}`).toBeDefined()
      if (ref && !checked.has(ref.src)) {
        checked.add(ref.src)
        assertAssetFileExists(`diagram:${entry.flowId}`, ref.src)
      }
    }
    for (const guide of collectAllGuides()) {
      if (checked.has(guide.src)) continue
      checked.add(guide.src)
      assertAssetFileExists(`guide:${guide.title}`, guide.src)
    }
    expect(checked.size).toBeGreaterThanOrEqual(120)
  })

  it('valida 100% dos links Abrir diagnóstico / Abrir roteiro e checklists → procedimentos', () => {
    const assertFlowLink = (label: string, flowId: string) => {
      expect(flowById.has(flowId), `${label}: ausente em flowById (${flowId})`).toBe(true)
      expect(flowSummaryById.has(flowId), `${label}: ausente em flowSummaryById (${flowId})`).toBe(true)
    }

    for (const proc of procedures) {
      for (const fid of proc.relatedFlows) assertFlowLink(`procedure:${proc.id}`, fid)
    }
    for (const err of errorCodes) {
      if (err.flowId) assertFlowLink(`error:${err.code}`, err.flowId)
    }
    for (const card of hardwareAtlas) {
      for (const fid of card.relatedFlows) assertFlowLink(`atlas:${card.id}`, fid)
    }
    for (const tc of trainingCases) {
      if (tc.relatedFlowId) assertFlowLink(`training:${tc.id}`, tc.relatedFlowId)
    }
    for (const sim of allCorporateSimulations) {
      assertFlowLink(`simulation:${sim.id}`, sim.relatedFlowId)
    }
    for (const fid of [
      'diagnostico_fabricante',
      'dock_multifabricante',
      'mac_corporativo',
      'impressora_fabricante',
    ]) {
      assertFlowLink('vendorMatrix', fid)
    }
    for (const [idx, meta] of checklistMeta.entries()) {
      if (!meta.procedureQuery) continue
      const matches = filterAndRankProcedures(procedures, meta.procedureQuery, 'Todas', 'Todos')
      expect(
        matches.length,
        `checklistMeta[${idx}].procedureQuery sem resultado: "${meta.procedureQuery}"`,
      ).toBeGreaterThanOrEqual(1)
    }
  })

  it('valida glossário inline e links externos HTTPS em todo o catálogo', () => {
    for (const [key, entry] of Object.entries(questionLearning)) {
      for (const term of entry.learn.beginnerTerms ?? []) {
        expect(glossaryByTerm.has(term), `glossário ausente para "${term}" em ${key}`).toBe(true)
      }
    }
    for (const flow of flows) {
      for (const [nid, node] of Object.entries(flow.nodes)) {
        if (!isQuestion(node)) continue
        for (const term of node.learn?.beginnerTerms ?? []) {
          expect(glossaryByTerm.has(term), `glossário ausente para "${term}" em ${flow.id}.${nid}`).toBe(true)
        }
      }
    }
    for (const vendor of vendorProfiles) {
      if (vendor.source) {
        expect(isSafeHttpsUrl(vendor.source), `URL insegura em vendor:${vendor.id}`).toBe(true)
      }
    }
    for (const guide of collectAllGuides()) {
      if (guide.source) {
        expect(isSafeHttpsUrl(guide.source), `URL insegura em guide:${guide.title}`).toBe(true)
      }
    }
  })

  it('mantém índice lazy sincronizado e carregável para cada módulo de catálogo', async () => {
    const sampleBySource = new Map<CatalogSource, string>()
    for (const flow of flows) {
      const entry = flowIndex[flow.id]
      expect(entry, `flowIndex ausente para ${flow.id}`).toBeDefined()
      if (entry && !sampleBySource.has(entry.source)) {
        sampleBySource.set(entry.source, flow.id)
      }
    }
    for (const source of Object.keys(catalogLoaders) as CatalogSource[]) {
      const flowId = sampleBySource.get(source)
      expect(flowId, `nenhum roteiro mapeado para catálogo ${source}`).toBeDefined()
      if (!flowId) continue
      const loaded = await loadFlowData(flowId)
      expect(loaded?.flow.id, `falha ao carregar ${flowId} de ${source}`).toBe(flowId)
    }
  })
})
