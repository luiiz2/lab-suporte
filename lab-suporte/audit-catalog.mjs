import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'

// Usa os módulos do próprio aplicativo, sem manter uma segunda lista de roteiros.
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})

try {
  const { flows, isQuestion } = await server.ssrLoadModule('/src/flows.ts')
  const { examples } = await server.ssrLoadModule('/src/examplesData.ts')
  const { questionLearning } = await server.ssrLoadModule('/src/learning/index.ts')
  const { hardwareAtlas } = await server.ssrLoadModule('/src/hardwareVisuals.ts')
  const { visualIds } = await server.ssrLoadModule('/src/visuals/types.ts')
  const guides = new Map(visualIds.map((id) => [id, new Set()]))
  for (const card of hardwareAtlas) {
    guides.get(card.visual)?.add('Atlas de Hardware')
  }
  const totals = [0, 0, 0, 0, 0, 0]
  const rows = flows.map(({ id, title, nodes }) => {
    const count = [0, 0, 0, 0, 0, 0]
    const seen = new Set()
    function walk(key, path) {
      if (path.has(key)) throw Error('Ciclo em ' + id + '.' + key)
      const node = nodes[key]
      if (!node) throw Error('Etapa ausente em ' + id + '.' + key)
      const question = isQuestion(node)
      if (!seen.has(key)) {
        seen.add(key)
        count[question ? 0 : 1]++
        if (!question && node.command) count[2]++
        if (question && (node.example || questionLearning[id + '.' + key] || examples[id + '.' + key])) count[3]++
        if (node.visual) guides.get(node.visual).add(title)
      }
      if (question) {
        count[5] += 2
        const next = new Set(path).add(key)
        walk(node.yes[1], next)
        walk(node.no[1], next)
      } else count[4]++
    }
    walk('start', new Set())
    if (seen.size !== Object.keys(nodes).length) throw Error('Etapa inacessível em ' + id)
    count.forEach((n, i) => (totals[i] += n))
    return '| ' + title + ' | ' + count.join(' | ') + ' |'
  })

  const report = [
    '# Cobertura dos diagnósticos',
    '',
    'Gerado por `npm run audit:catalog`. Cada pergunta e solução conta uma vez por roteiro. ' +
      'Um mesmo resultado pode ser atingido por caminhos diferentes. Cada visita a uma pergunta ' +
      'permite duas saídas parciais. A coluna “Com comando” conta apenas soluções com comando para copiar.',
    '',
    '| Roteiro | Perguntas | Soluções | Com comando | Exemplos | Caminhos | Saídas parciais |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...rows,
    '| **Total de ' + flows.length + ' roteiros** | ' + totals.join(' | ') + ' |',
    '',
    '## Guias visuais por roteiro',
    '',
    'Os links abrem as imagens de referência. A tabela considera o diagnóstico e a solução, sem repetir os usos na aba Ferramentas.',
    '',
    '| Guia | Roteiros que usam a imagem |',
    '| --- | --- |',
    ...Array.from(guides, ([id, names]) =>
      '| [' + id + '](../src/assets/visuals/' + id + '.webp) | ' + [...names].join(', ') + ' |'),
    '',
  ].join('\n')
  const file = 'docs/COBERTURA.md'
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== report) {
      throw Error('Atualize docs/COBERTURA.md com npm run audit:catalog')
    }
  } else writeFileSync(file, report)
  console.log(rows.length + ' roteiros, ' + totals[1] + ' soluções, ' + guides.size + ' guias.')
} finally {
  await server.close()
}
