// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'
import { empty, readData, wipe } from './storage'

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
  wipe()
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
  expect(readData().draft).toBeTruthy()
}

function expectFreshSession() {
  expect(screen.getByRole('heading', { name: 'Qual é o problema?' })).toBeInTheDocument()
  expect(search()).toHaveValue('')
  expect(screen.queryByText('Diagnóstico pausado')).not.toBeInTheDocument()
  expect(readData()).toEqual(empty)
  expect(localStorage.getItem('lab-tema')).toBe('dark')
  expect(screen.getByRole('button', { name: 'Tema claro' })).toBeInTheDocument()
}

it.each([true, false])('limpa os dados e formulários já no pagehide (persisted: %s)', async (persisted) => {
  render(<App />)
  await pauseWithSearch()

  fireEvent(window, new PageTransitionEvent('pagehide', { persisted }))

  expectFreshSession()
}, 15000)

it('limpa a recuperação e a memória ao retornar do cache de navegação', async () => {
  sessionRender.shouldFail = true
  render(<App />, { onCaughtError: () => {} })
  startDiagnosis()
  expect(await screen.findByText('Algo interrompeu esta tela')).toBeInTheDocument()
  expect(screen.getByText(/ATENDIMENTO EM ANDAMENTO/)).toBeInTheDocument()
  expect(readData().draft).toBeTruthy()

  fireEvent(window, new PageTransitionEvent('pageshow', { persisted: true }))

  expectFreshSession()
  expect(screen.queryByText(/ATENDIMENTO EM ANDAMENTO/)).not.toBeInTheDocument()
})

it('preserva a sessão ao perder o foco e limpa somente após confirmar o encerramento', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
  render(<App />)
  await pauseWithSearch()
  const data = readData()

  fireEvent(window, new Event('blur'))
  fireEvent(document, new Event('visibilitychange'))
  fireEvent(window, new PageTransitionEvent('pageshow', { persisted: false }))
  fireEvent.click(screen.getByRole('button', { name: 'Encerrar sessão' }))

  expect(search()).toHaveValue('busca da sessão')
  expect(readData()).toEqual(data)

  fireEvent.click(screen.getByRole('button', { name: 'Encerrar sessão' }))

  expect(confirm).toHaveBeenCalledTimes(2)
  expectFreshSession()
  expect(screen.getByText('Sessão encerrada. Os dados foram apagados.')).toBeInTheDocument()
})
