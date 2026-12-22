import { flowIndex } from './catalogIndex'
import {
  catalogLoaders,
  learningLoaders,
  type CatalogChunk,
  type CatalogSource,
  type ScreenExample,
} from './catalog/registry'
import type { Flow } from './model'
import type { QuestionLearningEntry } from './learning/types'

export interface LoadedFlowData {
  flow: Flow
  examples: Readonly<Record<string, ScreenExample>>
  learning: Readonly<Record<string, QuestionLearningEntry>>
}

const catalogCache = new Map<CatalogSource, CatalogChunk>()
const catalogPending = new Map<CatalogSource, Promise<CatalogChunk>>()

const learningCache = new Map<number, Readonly<Record<string, QuestionLearningEntry>>>()
const learningPending = new Map<number, Promise<Readonly<Record<string, QuestionLearningEntry>>>>()

function fetchCatalog(source: CatalogSource): Promise<CatalogChunk> {
  const hit = catalogCache.get(source)
  if (hit) return Promise.resolve(hit)
  const inflight = catalogPending.get(source)
  if (inflight) return inflight
  const promise = catalogLoaders[source]()
    .then((chunk) => {
      catalogCache.set(source, chunk)
      catalogPending.delete(source)
      return chunk
    })
    .catch((err) => {
      // Remove da lista de promessas pendentes para permitir nova tentativa após reconexão.
      catalogPending.delete(source)
      throw err
    })
  catalogPending.set(source, promise)
  return promise
}

function fetchLearningBatch(index: number): Promise<Readonly<Record<string, QuestionLearningEntry>>> {
  const hit = learningCache.get(index)
  if (hit) return Promise.resolve(hit)
  const inflight = learningPending.get(index)
  if (inflight) return inflight
  const loader = learningLoaders[index]
  if (!loader) return Promise.resolve({})
  const promise = loader()
    .then((batch) => {
      learningCache.set(index, batch)
      learningPending.delete(index)
      return batch
    })
    .catch((err) => {
      learningPending.delete(index)
      throw err
    })
  learningPending.set(index, promise)
  return promise
}

function assembleFlowData(
  flowId: string,
  primary: CatalogChunk,
  extraChunks: CatalogChunk[],
  batches: Readonly<Record<string, QuestionLearningEntry>>[],
): LoadedFlowData | null {
  const flow = primary.flows.find((f) => f.id === flowId)
  if (!flow) return null
  const prefix = flowId + '.'
  const examples: Record<string, ScreenExample> = {}
  for (const chunk of [primary, ...extraChunks]) {
    if (!chunk.examples) continue
    for (const [k, v] of Object.entries(chunk.examples)) {
      if (k.startsWith(prefix)) examples[k] = v
    }
  }
  const learning: Record<string, QuestionLearningEntry> = {}
  for (const batch of batches) {
    for (const [k, v] of Object.entries(batch)) {
      if (k.startsWith(prefix)) learning[k] = v
    }
  }
  return { flow, examples, learning }
}

/** Retorna os dados já carregados em memória para evitar flash de carregamento ao reabrir um roteiro. */
export function getCachedFlowData(flowId: string): LoadedFlowData | null {
  const entry = flowIndex[flowId]
  if (!entry) return null
  const primary = catalogCache.get(entry.source)
  if (!primary) return null
  const extraChunks: CatalogChunk[] = []
  for (const source of entry.examples ?? []) {
    const extra = catalogCache.get(source)
    if (!extra) return null
    extraChunks.push(extra)
  }
  const batches: Readonly<Record<string, QuestionLearningEntry>>[] = []
  for (const idx of entry.learning ?? []) {
    const batch = learningCache.get(idx)
    if (!batch) return null
    batches.push(batch)
  }
  return assembleFlowData(flowId, primary, extraChunks, batches)
}

/** Carrega sob demanda apenas o catálogo, exemplos e lotes de aprendizagem do roteiro informado. */
export async function loadFlowData(flowId: string): Promise<LoadedFlowData | null> {
  const cached = getCachedFlowData(flowId)
  if (cached) return cached
  const entry = flowIndex[flowId]
  if (!entry) return null
  const [primary, extraChunks, batches] = await Promise.all([
    fetchCatalog(entry.source),
    Promise.all((entry.examples ?? []).map(fetchCatalog)),
    Promise.all((entry.learning ?? []).map(fetchLearningBatch)),
  ])
  return assembleFlowData(flowId, primary, extraChunks, batches)
}
