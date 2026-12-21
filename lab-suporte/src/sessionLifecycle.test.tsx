// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'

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
