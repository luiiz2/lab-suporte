// Regenera os PNGs didáticos a partir de textos e ícones revisáveis.
const { chromium } = require('playwright')
const { createElement } = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const icons = require('lucide-react')
const fs = require('node:fs/promises')
const path = require('node:path')

const catalog = require('../src/visuals/diagramCatalog.json')
const outputDir = path.join(__dirname, '../src/assets/diagrams')
const escape = text => text.replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c])

async function main() {
  await fs.mkdir(outputDir, { recursive: true })
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 380 } })
    for (const { flowId, title, items } of catalog) {
      const rows = items.map(([icon, heading, detail]) => {
        if (!icons[icon]) throw new Error('Ícone desconhecido: ' + icon)
        const glyph = renderToStaticMarkup(createElement(icons[icon], {
          size: 42, strokeWidth: 1.7, 'aria-hidden': true,
        }))
        return '<li>' + glyph + '<h2>' + escape(heading) + '</h2><p>' + escape(detail) + '</p></li>'
      }).join('')
      await page.setContent('<html lang="pt-BR"><style>' + [
        'body { box-sizing:border-box; margin:0; padding:30px 36px; background:#f0f6fc; color:#102a43; font:20px "Segoe UI",Arial,sans-serif }',
        'h1 { font-size:35px; letter-spacing:-0.025em; margin:0 0 22px; line-height:1.18; font-weight:700 }',
        'ol { list-style:none; padding:0; margin:0; display:grid; grid-template-columns:repeat(3,1fr); gap:25px }',
        'li { min-height:155px; padding:17px 0 9px; border-top:2px solid #9db9d2 }',
        'li svg { display:block; color:#145a8d; margin-bottom:8px }',
        'h2 { margin:0 0 5px; font-size:24px; line-height:1.15 }',
        'li p { margin:0; line-height:1.32; color:#29465f; max-width:28ch }',
        'footer { border-top:1px solid #b6cadc; margin-top:18px; padding-top:12px; font-size:17px; color:#365572 }',
      ].join('\n') + '</style><main><h1>' + escape(title) + '</h1><ol>' + rows +
        '</ol><footer>Ilustração didática · Lab de Suporte</footer></main></html>')
      if (await page.evaluate(() => document.documentElement.scrollHeight > innerHeight)) {
        throw new Error('Conteúdo cortado: ' + flowId)
      }
      await page.screenshot({ path: path.join(outputDir, flowId + '.png') })
    }
  } finally {
    await browser.close()
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
