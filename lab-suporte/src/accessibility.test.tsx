// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import Tools from './Tools'
import Training from './Training'
import { SearchBox } from './shared'
import { empty } from './storage'

afterEach(cleanup)

it('mantém uma categoria focável e ativa os painéis com setas, Home e End', () => {
  function ToolTabs() {
    const [tab, setTab] = useState(0)
    return (
      <Tools
        tab={tab}
        change={setTab}
        inventory={{ db: empty, commit: () => true, initial: '' }}
      />
    )
  }
  render(<ToolTabs />)
  const tabs = screen.getAllByRole('tab')
  const commands = screen.getByRole('tab', { name: 'Comandos', selected: true })
  commands.focus()

  fireEvent.keyDown(commands, { key: 'ArrowLeft' })
  const lastTab = screen.getByRole('tab', { name: 'Multi-fabricante', selected: true })
  expect(lastTab).toHaveFocus()
  expect(tabs.filter((tab) => tab.tabIndex === 0)).toEqual([lastTab])
  const panel = screen.getByRole('tabpanel', { name: 'Multi-fabricante' })
  expect(lastTab).toHaveAttribute('aria-controls', panel.id)
  expect(panel.tabIndex).toBe(0)
  expect(screen.getAllByRole('tabpanel')).toEqual([panel])

  fireEvent.keyDown(lastTab, { key: 'Home' })
  expect(commands).toHaveFocus()
  fireEvent.keyDown(commands, { key: 'ArrowRight' })
  const subnet = screen.getByRole('tab', { name: 'Sub-rede', selected: true })
  expect(subnet).toHaveFocus()
  fireEvent.keyDown(subnet, { key: 'End' })
  expect(lastTab).toHaveFocus()
})

it('leva o foco à pergunta e à devolutiva após responder no treinamento', () => {
  render(<Training />)
  fireEvent.click(screen.getByRole('button', { name: /^Iniciante/ }))
  expect(screen.getByRole('heading', { level: 2 })).toHaveFocus()

  const firstAnswer = document.querySelector<HTMLButtonElement>('.case button')!
  fireEvent.click(firstAnswer)
  const feedback = within(firstAnswer.parentElement!).getByRole('paragraph')
  expect(feedback).toHaveFocus()
})

it('leva o foco ao cenário e ao feedback nas simulações corporativas', () => {
  render(<Training />)
  fireEvent.click(screen.getByRole('button', { name: /Simulações corporativas/ }))
  const firstSim = document.querySelector<HTMLButtonElement>('.sim-card')!
  fireEvent.click(firstSim)
  expect(screen.getByRole('heading', { level: 2 })).toHaveFocus()

  const firstChoice = document.querySelector<HTMLButtonElement>('.case button')!
  fireEvent.click(firstChoice)
  expect(document.querySelector('.sim-feedback')).toHaveFocus()
})

it('devolve o foco ao campo quando o botão de limpar a busca desaparece', () => {
  const change = vi.fn()
  render(<SearchBox value="impressora" onChange={change} placeholder="Buscar" />)
  const clear = screen.getByRole('button', { name: 'Limpar busca' })
  clear.focus()
  fireEvent.click(clear)
  expect(change).toHaveBeenCalledWith('')
  expect(screen.getByRole('textbox', { name: 'Buscar' })).toHaveFocus()
})
