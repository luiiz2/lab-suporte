import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import VisualGuide from './VisualGuide'

it('exibe fonte oficial na referência e omite a tela simulada quando falta captura', () => {
  expect(renderToStaticMarkup(<VisualGuide id="win-bsod" />)).toContain('Fonte oficial')
  expect(renderToStaticMarkup(<VisualGuide id="cmd-netreset" />)).toBe('')
  const hardware = renderToStaticMarkup(<VisualGuide id="hw-rj45-leds" />)
  expect(hardware).toContain('Referência de hardware')
  expect(hardware).toContain('<img ')
  const fuser = renderToStaticMarkup(<VisualGuide id="hw-printer-sensors-rollers" />)
  expect(fuser).toContain('fusor')
  expect(fuser).toContain('<img ')
})
