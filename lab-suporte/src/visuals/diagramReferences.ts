import catalog from './diagramCatalog.json'
import securePrintReader from '../assets/diagrams/securePrintReader.webp'
import type { OfficialGuide } from './official'

const assets = import.meta.glob<string>('../assets/diagrams/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

const entries = new Map(catalog.map(guide => [guide.flowId, guide]))

export function diagramReference(flowId: string, nodeId: string): OfficialGuide | undefined {
  if (nodeId !== 'start') return undefined
  const guide = entries.get(flowId)
  if (!guide) return undefined
  const src = assets[`../assets/diagrams/${flowId}.webp`]
  if (!src) return undefined

  return {
    src,
    title: guide.title,
    alt: guide.items.map(([, heading, detail]) => heading + '. ' + detail).join('. '),
    caption: 'Ilustração didática. Consulte as instruções do caso para executar cada ação.',
    tabLabel: 'Diagrama',
    points: [],
  }
}

export const securePrintReaderReference: OfficialGuide = {
  src: securePrintReader,
  title: 'Leitor de crachá · Ilustração',
  alt: 'Crachá aproximado de um leitor por proximidade ao lado do painel de uma impressora.',
  caption: 'Ilustração gerada. O leitor e a posição dele variam conforme o modelo.',
  tabLabel: 'Leitor de crachá',
  points: [],
}
