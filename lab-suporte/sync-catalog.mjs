import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})

try {
  const { flows } = await server.ssrLoadModule('/src/flows.ts')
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

  const content = `// Gerado automaticamente por npm run sync:catalog — não editar manualmente.
import { normalize } from './tickets'
import type { Platform, Specialty, SupportTier } from './model'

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

export const flowSummaryById = new Map<string, FlowSummary>(flowSummaries.map((f) => [f.id, f]))
export const flowSummarySearch = new Map<string, string>(
  flowSummaries.map((f) => [
    f.id,
    normalize([f.title, f.description, f.keywords, f.tier ?? 'N1', f.platform ?? 'Windows'].join(' ')),
  ]),
)
`
  writeFileSync('src/catalogIndex.ts', content)
  console.log(`Synced src/catalogIndex.ts with ${summaries.length} flows.`)
} finally {
  await server.close()
}
