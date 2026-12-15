import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import VisualGuide from './VisualGuide'
import { visualIds } from './visuals/types'

const assets = import.meta.glob<string>('./assets/visuals/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

it('mantém um arquivo WebP por guia, sem sobras nem imagens trocadas', () => {
  expect(Object.keys(assets).sort()).toEqual(visualIds.map(id => './assets/visuals/' + id + '.webp').sort())
  const descriptions = new Set<string>()
  for (const id of visualIds) {
    const html = renderToStaticMarkup(<VisualGuide id={id} />)
    const src = assets['./assets/visuals/' + id + '.webp']
    expect(html, id).toContain('<img ')
    expect(html, id).toContain('src="' + src + '"')
    const description = html.match(/<img [^>]*alt="([^"]+)"/)?.[1] ?? ''
    expect(description.trim().length, id).toBeGreaterThan(20)
    expect(descriptions.has(description), id).toBe(false)
    descriptions.add(description)
    expect(html, id).toMatch(/<figcaption[^>]*><p[^>]*>[^<]{20,}/)
    expect(html, id).toContain('<li>')
  }
})
