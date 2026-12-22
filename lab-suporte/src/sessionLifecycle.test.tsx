// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App, { Workspace } from './App'
import Tools from './Tools'

const sessionRender = vi.hoisted(() => ({ shouldFail: false }))

vi.mock('./Session', async (importOriginal) => {
  const { default: Session } = await importOriginal<typeof import('./Session')>()
  return {
    default: (props: Parameters<typeof Session>[0]) => {
      if (sessionRender.shouldFail) throw Error('Falha simulada no diagnóstico')
      return <Session {...props} />
    },
  }
})

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  localStorage.setItem('lab-tema', 'dark')
})

afterEach(() => {
  cleanup()
  sessionRender.shouldFail = false
  localStorage.removeItem('lab-tema')
  window.history.replaceState(null, '', window.location.pathname)
  vi.restoreAllMocks()
})

const search = () => screen.getByRole('textbox', { name: /Buscar problema/ })
const startDiagnosis = () => fireEvent.click(screen.getByRole('button', { name: /Sem internet/ }))

async function pauseWithSearch() {
  startDiagnosis()
  fireEvent.click(await screen.findByRole('button', { name: 'Pausar' }, { timeout: 10000 }))
  fireEvent.change(search(), { target: { value: 'busca da sessão' } })
  expect(screen.getByText('Diagnóstico pausado')).toBeInTheDocument()
}

function expectFreshSession() {
  expect(screen.getByRole('heading', { name: 'Qual é o problema?' })).toBeInTheDocument()
  expect(search()).toHaveValue('')
  expect(screen.queryByText('Diagnóstico pausado')).not.toBeInTheDocument()
  expect(localStorage.getItem('lab-tema')).toBe('dark')
  expect(screen.getByRole('button', { name: 'Tema claro' })).toBeInTheDocument()
}

it.each([true, false])('limpa os dados e formulários já no pagehide (persisted: %s)', async (persisted) => {
  render(<App />)
  await pauseWithSearch()

  fireEvent(window, new PageTransitionEvent('pagehide', { persisted }))

  expectFreshSession()
}, 15000)

it('limpa a tela de erro e o estado da sessão ao retornar do cache de navegação', async () => {
  sessionRender.shouldFail = true
  render(<App />, { onCaughtError: () => {} })
  startDiagnosis()
  expect(await screen.findByText('Algo interrompeu esta tela')).toBeInTheDocument()

  fireEvent(window, new PageTransitionEvent('pageshow', { persisted: true }))

  expectFreshSession()
  expect(screen.queryByText('Algo interrompeu esta tela')).not.toBeInTheDocument()
})

it('preserva a sessão ao perder o foco e descarta o diagnóstico somente após confirmar', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
  render(<App />)
  await pauseWithSearch()

  fireEvent(window, new Event('blur'))
  fireEvent(document, new Event('visibilitychange'))
  fireEvent(window, new PageTransitionEvent('pageshow', { persisted: false }))
  fireEvent.click(screen.getByRole('button', { name: 'Descartar' }))

  expect(search()).toHaveValue('busca da sessão')
  expect(screen.getByText('Diagnóstico pausado')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Descartar' }))

  expect(confirm).toHaveBeenCalledTimes(2)
  expect(screen.queryByText('Diagnóstico pausado')).not.toBeInTheDocument()
  expect(localStorage.getItem('lab-tema')).toBe('dark')
})

it('reidrata e exibe a anotação da etapa ao avançar e clicar em Voltar', async () => {
  render(<App />)
  startDiagnosis()

  const noteField = await screen.findByLabelText('Anotação desta etapa', {}, { timeout: 10000 })
  fireEvent.change(noteField, { target: { value: 'IP visto: 169.254.12.9' } })
  expect(noteField).toHaveValue('IP visto: 169.254.12.9')

  // Avança para a etapa 2
  fireEvent.click(screen.getByRole('button', { name: /Cabo de rede/ }))
  expect(screen.getByLabelText('Anotação desta etapa')).toHaveValue('')

  // Volta para a etapa 1 e verifica reidratação visual (details aberto + texto preservado)
  fireEvent.click(screen.getByRole('button', { name: 'Voltar' }))
  const restored = screen.getByLabelText('Anotação desta etapa')
  expect(restored).toHaveValue('IP visto: 169.254.12.9')
  expect(restored.closest('details')).toHaveAttribute('open')
  expect(screen.getByText(/anotação salva/i)).toBeInTheDocument()

  // Editar e esvaziar o campo não fecha o <details> na cara do técnico
  fireEvent.change(restored, { target: { value: '' } })
  expect(restored).toHaveValue('')
  expect(restored.closest('details')).toHaveAttribute('open')
})

it('mantém selo e aviso N2 visíveis no roteiro aberto e permite pular etapa com Não se aplica', async () => {
  render(<App />)

  // 1. Roteiro N2 exibe selo N2 no topo e banner de aviso
  fireEvent.change(search(), { target: { value: 'Visualizador de Eventos' } })
  fireEvent.click(screen.getByRole('button', { name: /Análise estruturada de causa raiz no Visualizador de Eventos/ }))
  expect(await screen.findByText(/Roteiro avançado \(N2\)/i, {}, { timeout: 10000 })).toBeInTheDocument()
  expect(screen.getByText('N2')).toBeInTheDocument()

  // Volta para a Home (pausa e descarta)
  fireEvent.click(screen.getByRole('button', { name: 'Início' }))
  vi.spyOn(window, 'confirm').mockReturnValueOnce(true)
  fireEvent.click(screen.getByRole('button', { name: 'Descartar' }))
  fireEvent.change(search(), { target: { value: '' } })

  // 2. Computador lento P1 e P2 avançam com "Não se aplica · pular etapa" em vez de encerrar
  fireEvent.click(screen.getByRole('button', { name: /Computador lento/ }))
  expect(await screen.findByRole('heading', { name: /O PC está lento em todas as tarefas/ })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /Não se aplica · pular etapa/ }))
  expect(screen.getByRole('heading', { name: /uso de disco fica em 95–100%/ })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /Não se aplica · pular etapa/ }))
  expect(screen.getByRole('heading', { name: /memória passa de 85%/ })).toBeInTheDocument()
})

it('preserva o progresso do Treino e filtro Tema ao trocar de aba e confirma antes de descartar', async () => {
  const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
  render(<App />)

  fireEvent.click(screen.getByRole('button', { name: 'Treino' }))
  const temaSelect = await screen.findByLabelText('Tema', {}, { timeout: 10000 })
  fireEvent.change(temaSelect, { target: { value: 'Impressão' } })
  fireEvent.click(screen.getByRole('button', { name: /^Iniciante/ }))

  // Responde Situação 1
  const firstOption = document.querySelector<HTMLButtonElement>('.case button')!
  fireEvent.click(firstOption)
  expect(screen.getByRole('button', { name: 'Próxima situação' })).toBeInTheDocument()

  // Troca para Guia e volta para Treino: progresso e filtro preservados
  fireEvent.click(screen.getByRole('button', { name: 'Guia' }))
  expect(screen.getByRole('heading', { name: 'Como usar' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Treino' }))
  expect(screen.getByRole('button', { name: 'Próxima situação' })).toBeInTheDocument()

  // Escolher nível pede confirmação antes de descartar
  fireEvent.click(screen.getByRole('button', { name: 'Escolher nível' }))
  expect(confirmSpy).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('button', { name: 'Próxima situação' })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Escolher nível' }))
  expect(confirmSpy).toHaveBeenCalledTimes(2)
  expect(screen.getByLabelText('Tema')).toHaveValue('Impressão')
})

it('bloqueia Atualizar agora quando há marcação ativa em Checklists', async () => {
  const waitingSw = { postMessage: vi.fn() } as unknown as ServiceWorker
  render(
    <Workspace
      dark={false}
      toggleTheme={() => {}}
      beginner={false}
      toggleBeginner={() => {}}
      showOnboarding={false}
      activateBeginner={() => {}}
      dismissOnboarding={() => {}}
      online
      ready
      waitingSw={waitingSw}
    />,
  )
  expect(screen.getByRole('button', { name: 'Atualizar agora' })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Ferramentas' }))
  fireEvent.click(await screen.findByRole('tab', { name: 'Checklists' }, { timeout: 10000 }))
  const firstSummary = document.querySelector<HTMLElement>('.record summary')!
  fireEvent.click(firstSummary)
  const firstCheckbox = screen.getAllByRole('checkbox')[0]!
  fireEvent.click(firstCheckbox)

  expect(screen.queryByRole('button', { name: 'Atualizar agora' })).not.toBeInTheDocument()
  expect(screen.getByText('Nova versão pronta. Conclua ou encerre a sessão para atualizar.')).toBeInTheDocument()

  fireEvent.click(firstCheckbox)
  expect(screen.getByRole('button', { name: 'Atualizar agora' })).toBeInTheDocument()
})

it('remove fallback silencioso de porta e desabilita Copiar quando porta é inválida em Comandos', () => {
  render(<Tools tab={0} change={() => {}} checks={[]} setChecks={() => {}} />)
  fireEvent.click(screen.getByText('Personalizar destino e porta'))
  fireEvent.change(screen.getByLabelText('Porta TCP'), { target: { value: '999999' } })

  expect(screen.getByText(/Test-NetConnection -ComputerName example.com -Port <porta-inválida>/)).toBeInTheDocument()
  const cmdCard = screen
    .getByText(/Test-NetConnection -ComputerName example.com -Port <porta-inválida>/)
    .closest('.cmd')!
  expect(cmdCard.querySelector('button.secondary')).toBeDisabled()
})

it('abre Glossário completo a partir do popup inline do Modo iniciante mantendo diagnóstico pausado', async () => {
  render(
    <Workspace
      dark={false}
      toggleTheme={() => {}}
      beginner={true}
      toggleBeginner={() => {}}
      showOnboarding={false}
      activateBeginner={() => {}}
      dismissOnboarding={() => {}}
      online
      ready
      waitingSw={null}
    />,
  )
  startDiagnosis()
  const chip = (await screen.findAllByRole('button', { name: /^O que é / }, { timeout: 10000 }))[0]!
  fireEvent.click(chip)
  fireEvent.click(screen.getByRole('button', { name: 'Abrir Glossário completo' }))

  expect(await screen.findByRole('tab', { name: 'Glossário', selected: true }, { timeout: 10000 })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Diagnóstico' }))
  expect(screen.getByText('Diagnóstico pausado')).toBeInTheDocument()
})

it('preserva Como conferir expandido ao trocar de aba e exige confirmação em Limpar marcações', async () => {
  const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
  render(<App />)

  fireEvent.click(screen.getByRole('button', { name: 'Ferramentas' }))
  fireEvent.click(await screen.findByRole('tab', { name: 'Checklists' }, { timeout: 10000 }))

  const firstRecord = document.querySelector<HTMLDetailsElement>('.record')!
  fireEvent.click(firstRecord.querySelector('summary')!)
  const firstCheckbox = firstRecord.querySelector<HTMLInputElement>('input[type="checkbox"]')!
  fireEvent.click(firstCheckbox)
  const firstTip = firstRecord.querySelector<HTMLDetailsElement>('.check-tip')!
  fireEvent.click(firstTip.querySelector('summary')!)
  expect(firstTip).toHaveAttribute('open')

  // Troca de aba e volta: checklist e item "Como conferir" permanecem abertos
  fireEvent.click(screen.getByRole('button', { name: 'Guia' }))
  expect(screen.getByRole('heading', { name: 'Como usar' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Ferramentas' }))
  fireEvent.click(await screen.findByRole('tab', { name: 'Checklists' }))
  expect(screen.getByRole('tab', { name: 'Checklists', selected: true })).toBeInTheDocument()

  const restoredRecord = document.querySelector<HTMLDetailsElement>('.record')!
  const restoredTip = restoredRecord.querySelector<HTMLDetailsElement>('.check-tip')!
  const restoredCheckbox = restoredRecord.querySelector<HTMLInputElement>('input[type="checkbox"]')!
  expect(restoredRecord).toHaveAttribute('open')
  expect(restoredTip).toHaveAttribute('open')
  expect(restoredCheckbox).toBeChecked()

  // Limpar marcações pede confirmação antes de limpar
  fireEvent.click(screen.getByRole('button', { name: 'Limpar marcações' }))
  expect(confirmSpy).toHaveBeenCalledTimes(1)
  expect(restoredCheckbox).toBeChecked()

  fireEvent.click(screen.getByRole('button', { name: 'Limpar marcações' }))
  expect(confirmSpy).toHaveBeenCalledTimes(2)
  expect(restoredCheckbox).not.toBeChecked()
})

it('exibe conclusão, exige confirmação ao limpar e mostra banner N2 com glossário rápido em Procedimentos', async () => {
  const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
  render(
    <Workspace
      dark={false}
      toggleTheme={() => {}}
      beginner={true}
      toggleBeginner={() => {}}
      showOnboarding={false}
      activateBeginner={() => {}}
      dismissOnboarding={() => {}}
      online
      ready
      waitingSw={null}
    />,
  )

  fireEvent.click(screen.getByRole('button', { name: 'Procedimentos' }))
  fireEvent.click(
    await screen.findByRole('button', { name: /Diagnóstico estruturado em camadas/ }, { timeout: 10000 }),
  )

  // Marca etapas fora de ordem até N/N
  const checkboxes = screen.getAllByRole('checkbox', { name: /^Concluir etapa / })
  expect(checkboxes.length).toBeGreaterThan(1)
  for (let i = checkboxes.length - 1; i >= 0; i--) {
    const box = checkboxes[i]
    if (box) fireEvent.click(box)
  }

  expect(
    screen.getByText(
      `Todas as ${checkboxes.length} etapas concluídas. Confirme o resultado com o usuário e registre no sistema de chamados.`,
    ),
  ).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Copiar resumo para chamado' })).toBeInTheDocument()

  // Limpar marcações exige confirmação (cancelar mantém; confirmar limpa)
  fireEvent.click(screen.getByRole('button', { name: 'Limpar marcações deste procedimento' }))
  expect(confirmSpy).toHaveBeenCalledTimes(1)
  expect(checkboxes[0]).toBeChecked()
  expect(screen.getByRole('button', { name: 'Copiar resumo para chamado' })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Limpar marcações deste procedimento' }))
  expect(confirmSpy).toHaveBeenCalledTimes(2)
  expect(checkboxes[0]).not.toBeChecked()
  expect(screen.queryByRole('button', { name: 'Copiar resumo para chamado' })).not.toBeInTheDocument()

  // Com Modo iniciante ativo, exibe N2 e abre um procedimento N2 com banner e glossário rápido
  fireEvent.click(screen.getByRole('button', { name: /Mostrar também N2/ }))
  fireEvent.click(screen.getByRole('button', { name: /Investigação de origem de bloqueio recorrente de conta AD/ }))

  expect(screen.getByText(/Procedimento N2 — exige permissão elevada/)).toBeInTheDocument()
  const termChips = screen.getAllByRole('button', { name: /^O que é / })
  expect(termChips.length).toBeGreaterThan(0)
  fireEvent.click(termChips[0]!)
  expect(screen.getByRole('button', { name: 'Abrir Glossário completo' })).toBeInTheDocument()
})

it('exibe selos de plataforma nos cartões fechados e preserva procedimento aberto e etapa marcada ao trocar de aba', async () => {
  render(<App />)

  fireEvent.click(screen.getByRole('button', { name: 'Procedimentos' }))
  const toggleBtn = await screen.findByRole(
    'button',
    { name: /Diagnóstico estruturado em camadas/ },
    { timeout: 10000 },
  )

  // Cartões fechados já exibem o selo de plataforma
  const closedToggles = Array.from(
    document.querySelectorAll<HTMLButtonElement>('.proc-toggle[aria-expanded="false"]'),
  )
  expect(closedToggles.length).toBeGreaterThan(0)
  const closedBadgeTexts = closedToggles.flatMap((btn) =>
    Array.from(btn.querySelectorAll('.badge')).map((badge) => badge.textContent?.trim()),
  )
  expect(closedBadgeTexts).toContain('Windows')
  expect(closedBadgeTexts).toContain('Linux')
  expect(closedBadgeTexts).toContain('Rede/Infra')

  // Abre procedimento, marca etapa 1 (que avança para etapa 2) e troca para Guia
  fireEvent.click(toggleBtn)
  expect(toggleBtn).toHaveAttribute('aria-expanded', 'true')
  const stepCheckboxes = screen.getAllByRole('checkbox', { name: /^Concluir etapa / })
  fireEvent.click(stepCheckboxes[0]!)
  expect(stepCheckboxes[0]).toBeChecked()
  const step2Btn = screen.getByRole('button', { name: /^2\. / })
  expect(step2Btn).toHaveAttribute('aria-expanded', 'true')

  fireEvent.click(screen.getByRole('button', { name: 'Guia' }))
  expect(screen.getByRole('heading', { name: 'Como usar' })).toBeInTheDocument()

  // Ao voltar para Procedimentos, mesmo procedimento, etapa ativa e marcação seguem preservados
  fireEvent.click(screen.getByRole('button', { name: 'Procedimentos' }))
  const restoredToggle = await screen.findByRole('button', {
    name: /Diagnóstico estruturado em camadas/,
  })
  expect(restoredToggle).toHaveAttribute('aria-expanded', 'true')
  const restoredCheckboxes = screen.getAllByRole('checkbox', { name: /^Concluir etapa / })
  expect(restoredCheckboxes[0]).toBeChecked()
  expect(screen.getByRole('button', { name: /^2\. / })).toHaveAttribute('aria-expanded', 'true')
})
