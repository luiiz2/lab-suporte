// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import Tools from './Tools'
import Training from './Training'
import Guide from './Guide'
import Procedures from './Procedures'
import { SearchBox } from './shared'

afterEach(cleanup)

it('mantém uma categoria focável e ativa os painéis com setas, Home e End', () => {
  function ToolTabs() {
    const [tab, setTab] = useState(0)
    return (
      <Tools
        tab={tab}
        change={setTab}
        checks={[]}
        setChecks={() => {}}
      />
    )
  }
  render(<ToolTabs />)
  const tabs = screen.getAllByRole('tab')
  const commands = screen.getByRole('tab', { name: 'Comandos', selected: true })
  commands.focus()

  fireEvent.keyDown(commands, { key: 'ArrowLeft' })
  const lastTab = screen.getByRole('tab', { name: 'Cabeamento e Infra', selected: true })
  expect(lastTab).toHaveFocus()
  expect(tabs.filter((tab) => tab.tabIndex === 0)).toEqual([lastTab])
  const panel = screen.getByRole('tabpanel', { name: 'Cabeamento e Infra' })
  expect(lastTab).toHaveAttribute('aria-controls', panel.id)
  expect(panel.tabIndex).toBe(0)
  expect(screen.getAllByRole('tabpanel')).toEqual([panel])

  fireEvent.keyDown(lastTab, { key: 'Home' })
  expect(commands).toHaveFocus()
  fireEvent.keyDown(commands, { key: 'ArrowRight' })
  const checklistsTab = screen.getByRole('tab', { name: 'Checklists', selected: true })
  expect(checklistsTab).toHaveFocus()
  fireEvent.keyDown(checklistsTab, { key: 'End' })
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

it('foca a busca com / prevenindo digitação literal e ignora / em campos editáveis', () => {
  const change = vi.fn()
  render(
    <div>
      <SearchBox value="" onChange={change} placeholder="Buscar problema" />
      <textarea aria-label="Anotação" />
      <select aria-label="Tema">
        <option value="rede">Rede</option>
      </select>
      <div role="textbox" aria-label="Editor" contentEditable suppressContentEditableWarning />
    </div>,
  )
  const searchInput = screen.getByRole('textbox', { name: 'Buscar problema' })
  const note = screen.getByLabelText('Anotação')
  const select = screen.getByLabelText('Tema')
  const editable = screen.getByLabelText('Editor')

  // Fora de campos editáveis: foca busca e chama preventDefault() para não digitar "/"
  const focusEvent = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true })
  window.dispatchEvent(focusEvent)
  expect(focusEvent.defaultPrevented).toBe(true)
  expect(searchInput).toHaveFocus()
  expect(change).not.toHaveBeenCalled()

  // Dentro de textarea, select, input e contenteditable: não sequestra o foco nem bloqueia "/"
  for (const field of [note, select, editable, searchInput]) {
    field.focus()
    const ev = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true })
    field.dispatchEvent(ev)
    expect(ev.defaultPrevented).toBe(false)
    expect(field).toHaveFocus()
  }
})

it('expõe aria-expanded/aria-controls multiabertura na Guia e termos do Modo iniciante', () => {
  const toggle = vi.fn()
  const { rerender } = render(<Guide beginner={false} toggleBeginner={toggle} />)

  // Botão do Modo iniciante já visível no topo (fora de acordeão)
  const beginnerBtn = screen.getByRole('button', { name: 'Ativar Modo iniciante' })
  expect(beginnerBtn).toHaveAttribute('aria-pressed', 'false')
  fireEvent.click(beginnerBtn)
  expect(toggle).toHaveBeenCalledTimes(1)

  // Acordeões com aria-expanded, aria-controls e multiabertura simultânea
  const atalhosBtn = screen.getByRole('button', { name: 'Atalhos de teclado' })
  const offlineBtn = screen.getByRole('button', { name: 'Instalar e usar offline' })
  expect(atalhosBtn).toHaveAttribute('aria-expanded', 'false')
  expect(offlineBtn).toHaveAttribute('aria-expanded', 'false')

  const atalhosPanel = document.getElementById(atalhosBtn.getAttribute('aria-controls')!)
  const offlinePanel = document.getElementById(offlineBtn.getAttribute('aria-controls')!)
  expect(atalhosPanel).toHaveAttribute('hidden')
  expect(offlinePanel).toHaveAttribute('hidden')

  fireEvent.click(atalhosBtn)
  fireEvent.click(offlineBtn)
  expect(atalhosBtn).toHaveAttribute('aria-expanded', 'true')
  expect(offlineBtn).toHaveAttribute('aria-expanded', 'true')
  expect(atalhosPanel).not.toHaveAttribute('hidden')
  expect(offlinePanel).not.toHaveAttribute('hidden')

  // Modo iniciante ativado exibe chips inline para HTTPS, VPN e webmail
  rerender(<Guide beginner={true} toggleBeginner={toggle} />)
  expect(screen.getByRole('button', { name: 'Modo iniciante: ativado' })).toHaveAttribute('aria-pressed', 'true')
  const httpsChip = screen.getByRole('button', { name: 'O que é HTTPS?' })
  fireEvent.click(httpsChip)
  expect(httpsChip).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByRole('status')).toHaveTextContent(/https:\/\//i)
})

it('aceita atalhos 1–3 e Enter no Treino sem sequestrar controles secundários', () => {
  render(<Training beginner={true} />)
  fireEvent.click(screen.getByRole('button', { name: /^Iniciante/ }))
  const h2 = screen.getByRole('heading', { level: 2 })
  expect(h2).toHaveFocus()

  // Tecla "1" seleciona a 1ª alternativa
  fireEvent.keyDown(h2, { key: '1' })
  const nextBtn = screen.getByRole('button', { name: 'Próxima situação' })
  expect(nextBtn).toBeInTheDocument()

  // Focar um botão secundário (ex.: Escolher nível) e pressionar Enter NÃO dispara avanço automático
  const summary = document.querySelector('details summary')
  if (summary instanceof HTMLElement) {
    summary.focus()
    fireEvent.keyDown(summary, { key: 'Enter' })
    expect(screen.getByRole('button', { name: 'Próxima situação' })).toBeInTheDocument()
  }

  // Foco no feedback: Enter avança para a Situação 2
  const feedbackP = document.querySelector<HTMLElement>('.case p[tabindex="-1"]')!
  feedbackP.focus()
  fireEvent.keyDown(feedbackP, { key: 'Enter' })
  expect(screen.getByText(/Situação 2 de/)).toBeInTheDocument()
})

it('recolhe Redes e Avançado em Ferramentas no Modo iniciante e exibe tooltips nas sub-abas', () => {
  function BeginnerTools() {
    const [tab, setTab] = useState(0)
    return (
      <Tools
        tab={tab}
        change={setTab}
        checks={[]}
        setChecks={() => {}}
        beginner={true}
      />
    )
  }
  render(<BeginnerTools />)
  const commands = screen.getByRole('tab', { name: 'Comandos', selected: true })
  expect(commands).toHaveAttribute('title')
  expect(screen.queryByRole('tab', { name: 'Sub-rede' })).not.toBeInTheDocument()

  const expandBtn = screen.getByRole('button', { name: 'Mostrar Redes e Avançado (5)' })
  expect(expandBtn).toHaveAttribute('aria-expanded', 'false')
  fireEvent.click(expandBtn)

  const subnetTab = screen.getByRole('tab', { name: 'Sub-rede' })
  expect(subnetTab).toHaveAttribute('title')
  expect(screen.getByRole('button', { name: 'Ocultar Redes e Avançado' })).toHaveAttribute(
    'aria-expanded',
    'true',
  )
})

it('cita o bloco Como abrir o terminal certo na aba Guia', () => {
  render(<Guide />)
  expect(screen.getAllByText(/Como abrir o terminal certo/i).length).toBeGreaterThanOrEqual(1)
})

it('foca busca em Procedimentos com / e AltGr+/ sem sequestrar campos editáveis', () => {
  render(
    <div>
      <Procedures checks={[]} setChecks={() => {}} startFlow={() => {}} />
      <textarea aria-label="Observação técnica" />
    </div>,
  )
  const searchInput = screen.getByRole('textbox', { name: 'Buscar procedimento ou comando' })
  const note = screen.getByLabelText('Observação técnica')

  const slashEvent = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true })
  window.dispatchEvent(slashEvent)
  expect(slashEvent.defaultPrevented).toBe(true)
  expect(searchInput).toHaveFocus()

  note.focus()
  note.blur()
  const altGrEvent = new KeyboardEvent('keydown', {
    key: '/',
    ctrlKey: true,
    altKey: true,
    bubbles: true,
    cancelable: true,
  })
  window.dispatchEvent(altGrEvent)
  expect(altGrEvent.defaultPrevented).toBe(true)
  expect(searchInput).toHaveFocus()

  for (const field of [searchInput, note]) {
    field.focus()
    const insideEvent = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true })
    field.dispatchEvent(insideEvent)
    expect(insideEvent.defaultPrevented).toBe(false)
    expect(field).toHaveFocus()
  }
})
