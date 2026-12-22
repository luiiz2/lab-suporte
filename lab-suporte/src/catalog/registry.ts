import type { Flow } from '../model'
import type { QuestionLearningEntry } from '../learning/types'

/** Exemplo de tela legado: [saída ilustrativa, o que observar]. */
export type ScreenExample = [string, string]

export interface CatalogChunk {
  flows: readonly Flow[]
  examples?: Readonly<Record<string, ScreenExample>>
}

/**
 * Fonte única dos módulos de roteiros carregados sob demanda.
 * Cada entrada vira um chunk próprio no build da PWA; no HTML portátil
 * (`inlineDynamicImports`) tudo é embutido no mesmo arquivo.
 * A ordem segue `flows.ts` e é usada por `npm run sync:catalog`.
 */
export const catalogLoaders = {
  core: () =>
    Promise.all([import('./core'), import('../baseExamples')]).then(([f, e]) => ({
      flows: f.coreFlows,
      examples: e.baseExamples,
    })),
  additional: () =>
    Promise.all([import('../additional'), import('../additionalExamples')]).then(([f, e]) => ({
      flows: f.additional,
      examples: e.additionalExamples,
    })),
  networkAccess: () =>
    import('./networkAccess').then((m) => ({ flows: m.networkAccessFlows, examples: m.networkAccessExamples })),
  printSystem: () =>
    import('./printSystem').then((m) => ({ flows: m.printSystemFlows, examples: m.printSystemExamples })),
  hardwareMedia: () =>
    import('./hardwareMedia').then((m) => ({ flows: m.hardwareMediaFlows, examples: m.hardwareMediaExamples })),
  appsCloud: () =>
    import('./appsCloud').then((m) => ({ flows: m.appsCloudFlows, examples: m.appsCloudExamples })),
  corpNetwork: () => import('./corpNetwork').then((m) => ({ flows: m.corpNetworkFlows })),
  networkInfra: () => import('./networkInfra').then((m) => ({ flows: m.networkInfraFlows })),
  identityAd: () => import('./identityAd').then((m) => ({ flows: m.identityAdFlows })),
  microsoft365: () => import('./microsoft365').then((m) => ({ flows: m.microsoft365Flows })),
  multiVendor: () => import('./multiVendor').then((m) => ({ flows: m.multiVendorFlows })),
  linuxSupport: () => import('./linuxSupport').then((m) => ({ flows: m.linuxSupportFlows })),
  advancedN2: () => import('./advancedN2').then((m) => ({ flows: m.advancedN2Flows })),
} satisfies Record<string, () => Promise<CatalogChunk>>

export type CatalogSource = keyof typeof catalogLoaders

/** Lotes de aprendizagem por etapa (`flowId.nodeId`), na mesma ordem de `learning/index.ts`. */
export const learningLoaders: ReadonlyArray<() => Promise<Readonly<Record<string, QuestionLearningEntry>>>> = [
  () => import('../learning/batch1').then((m) => m.learningBatch1),
  () => import('../learning/batch2').then((m) => m.learningBatch2),
  () => import('../learning/batch3').then((m) => m.learningBatch3),
  () => import('../learning/batch4').then((m) => m.learningBatch4),
]

export interface FlowIndexEntry {
  /** Módulo que define o roteiro. */
  source: CatalogSource
  /** Outros módulos com exemplos de tela para etapas deste roteiro (raro). */
  examples?: readonly CatalogSource[]
  /** Índices em `learningLoaders` com entradas para este roteiro. */
  learning?: readonly number[]
}
