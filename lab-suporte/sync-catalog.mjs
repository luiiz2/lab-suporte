import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})

try {
  const { flows } = await server.ssrLoadModule('/src/flows.ts')
  const { catalogLoaders, learningLoaders } = await server.ssrLoadModule('/src/catalog/registry.ts')

  const ownerByFlow = new Map()
  const extraExamplesByFlow = new Map()
  const learningByFlow = new Map()
  const flowIdSet = new Set(flows.map((f) => f.id))

  for (const [source, loader] of Object.entries(catalogLoaders)) {
    const chunk = await loader()
    for (const flow of chunk.flows) {
      if (ownerByFlow.has(flow.id)) {
        throw Error(`Roteiro duplicado nos catálogos: ${flow.id} (${ownerByFlow.get(flow.id)} e ${source})`)
      }
      ownerByFlow.set(flow.id, source)
    }
    if (chunk.examples) {
      for (const key of Object.keys(chunk.examples)) {
        const flowId = key.split('.')[0]
        if (!flowIdSet.has(flowId)) throw Error(`Exemplo órfão em ${source}: ${key}`)
        if (!extraExamplesByFlow.has(flowId)) extraExamplesByFlow.set(flowId, new Set())
        extraExamplesByFlow.get(flowId).add(source)
      }
    }
  }

  for (const [batchIndex, loader] of learningLoaders.entries()) {
    const batch = await loader()
    for (const key of Object.keys(batch)) {
      const flowId = key.split('.')[0]
      if (!flowIdSet.has(flowId)) throw Error(`Aprendizagem órfã no lote ${batchIndex}: ${key}`)
      if (!learningByFlow.has(flowId)) learningByFlow.set(flowId, new Set())
      learningByFlow.get(flowId).add(batchIndex)
    }
  }

  const summaries = flows.map((f) => ({
    id: f.id,
    title: f.title,
    description: f.description,
    keywords: f.keywords,
    ...(f.category !== undefined ? { category: f.category } : {}),
    ...(f.icon ? { icon: f.icon } : {}),
    ...(f.tier ? { tier: f.tier } : {}),
    ...(f.platform ? { platform: f.platform } : {}),
    ...(f.specialty ? { specialty: f.specialty } : {}),
  }))

  const flowIndex = {}
  for (const f of flows) {
    const source = ownerByFlow.get(f.id)
    if (!source) throw Error(`Roteiro sem módulo de origem no registro: ${f.id}`)
    const extraExamples = [...(extraExamplesByFlow.get(f.id) ?? [])].filter((s) => s !== source)
    const learning = [...(learningByFlow.get(f.id) ?? [])].sort((a, b) => a - b)
    flowIndex[f.id] = {
      source,
      ...(extraExamples.length ? { examples: extraExamples } : {}),
      ...(learning.length ? { learning } : {}),
    }
  }

  const content = `// Gerado automaticamente por npm run sync:catalog — não editar manualmente.
import { normalize } from './tickets'
import type { Platform, Specialty, SupportTier } from './model'
import type { FlowIndexEntry } from './catalog/registry'

export type { FlowIndexEntry }

export type FlowSummary = {
  id: string
  title: string
  description: string
  keywords: string
  category?: number
  icon?: string
  tier?: SupportTier
  platform?: Platform
  specialty?: Specialty
}

export const flowSummaries: FlowSummary[] = ${JSON.stringify(summaries, null, 2)}

export const flowIndex: Record<string, FlowIndexEntry> = ${JSON.stringify(flowIndex, null, 2)}

export const flowSummaryById = new Map<string, FlowSummary>(flowSummaries.map((f) => [f.id, f]))
export const flowSummarySearch = new Map<string, string>(
  flowSummaries.map((f) => [
    f.id,
    normalize([f.title, f.description, f.keywords, f.tier ?? 'N1', f.platform ?? 'Windows'].join(' ')),
  ]),
)
`
  writeFileSync('src/catalogIndex.ts', content)
  console.log(`Synced src/catalogIndex.ts with ${summaries.length} flows and lazy index.`)
} finally {
  await server.close()
}
