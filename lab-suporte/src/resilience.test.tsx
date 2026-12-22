// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  readFlagPreference,
  readThemePreference,
  safeParseJson,
} from './storage'
import { isSafeHttpsUrl, parseTabFromLocation } from './utils'
import TabErrorBoundary from './TabErrorBoundary'

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('Resiliência de runtime (storage, URL e ErrorBoundary)', () => {
  it('faz parse seguro de JSON corrompido ou com formato inesperado', () => {
    const isCountObj = (v: unknown): v is { count: number } =>
      typeof v === 'object' && v !== null && 'count' in v && typeof v.count === 'number'

    expect(safeParseJson(null, isCountObj, { count: 0 })).toEqual({ count: 0 })
    expect(safeParseJson('{json-quebrado', isCountObj, { count: 0 })).toEqual({ count: 0 })
    expect(safeParseJson('{"count":"nao-numero"}', isCountObj, { count: 0 })).toEqual({ count: 0 })
    expect(safeParseJson('{"count":7}', isCountObj, { count: 0 })).toEqual({ count: 7 })
  })

  it('tolera valores inválidos e exceções no localStorage sem travar', () => {
    localStorage.setItem('lab-tema', 'roxo-invalido')
    localStorage.setItem('lab-iniciante', 'sim-corrompido')
    expect(readThemePreference()).toBeNull()
    expect(readFlagPreference('lab-iniciante')).toBe(false)

    localStorage.setItem('lab-tema', 'dark')
    localStorage.setItem('lab-iniciante', '1')
    expect(readThemePreference()).toBe('dark')
    expect(readFlagPreference('lab-iniciante')).toBe(true)

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })
    expect(readThemePreference()).toBeNull()
    expect(readFlagPreference('lab-iniciante')).toBe(false)
  })

  it('valida estritamente parâmetros de URL, hashes suspeitos e URLs externas', () => {
    expect(parseTabFromLocation('', '?aba=invalida')).toBe(0)
    expect(parseTabFromLocation('', '?aba=<script>alert(1)</script>')).toBe(0)
    expect(parseTabFromLocation('#javascript:alert(1)')).toBe(0)
    expect(parseTabFromLocation('', '?aba=../../etc/passwd')).toBe(0)
    expect(parseTabFromLocation('#' + 'a'.repeat(10_000))).toBe(0)
    expect(parseTabFromLocation('#ferramentas')).toBe(2)
    expect(parseTabFromLocation('', '?aba=treino')).toBe(3)
    expect(parseTabFromLocation('', '?aba=guia')).toBe(4)

    expect(isSafeHttpsUrl('https://learn.microsoft.com/pt-br/')).toBe(true)
    expect(isSafeHttpsUrl('http://inseguro.example')).toBe(false)
    expect(isSafeHttpsUrl('javascript:alert(1)')).toBe(false)
    expect(isSafeHttpsUrl('data:text/html,<script>alert(1)</script>')).toBe(false)
  })

  it('isola falha de uma aba no TabErrorBoundary e permite recarregar ou limpar estado', () => {
    const onReset = vi.fn()
    function Harness() {
      const [shouldCrash, setShouldCrash] = useState(true)
      const [activeTab, setActiveTab] = useState<'a' | 'b'>('a')
      function Bomb() {
        if (shouldCrash) throw new Error('Falha simulada')
        return <p>Aba recuperada com sucesso</p>
      }
      return (
        <div>
          <nav>
            <button type="button" onClick={() => setActiveTab('a')}>
              Aba A
            </button>
            <button type="button" onClick={() => setActiveTab('b')}>
              Aba B
            </button>
          </nav>
          {activeTab === 'a' ? (
            <TabErrorBoundary
              tabName="Diagnóstico"
              resetKey="a"
              onResetTabState={() => {
                onReset()
                setShouldCrash(false)
              }}
            >
              <Bomb />
            </TabErrorBoundary>
          ) : (
            <p>Conteúdo normal da Aba B</p>
          )}
          <button type="button" onClick={() => setShouldCrash(false)}>
            Estabilizar componente
          </button>
        </div>
      )
    }

    render(<Harness />, { onCaughtError: () => {} })
    expect(screen.getByText('Algo interrompeu esta tela')).toBeInTheDocument()
    expect(screen.getByText(/aba Diagnóstico/)).toBeInTheDocument()

    // Irmã permanece operante mesmo com a aba A quebrada
    fireEvent.click(screen.getByRole('button', { name: 'Aba B' }))
    expect(screen.getByText('Conteúdo normal da Aba B')).toBeInTheDocument()

    // Volta para a aba A, estabiliza e testa "Recarregar esta aba"
    fireEvent.click(screen.getByRole('button', { name: 'Aba A' }))
    expect(screen.getByText('Algo interrompeu esta tela')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Estabilizar componente' }))
    fireEvent.click(screen.getByRole('button', { name: 'Recarregar esta aba' }))
    expect(screen.getByText('Aba recuperada com sucesso')).toBeInTheDocument()

    // Testa limpeza de estado via segunda montagem
    cleanup()
    onReset.mockClear()
    render(<Harness />, { onCaughtError: () => {} })
    fireEvent.click(screen.getByRole('button', { name: 'Limpar estado desta aba' }))
    expect(onReset).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Aba recuperada com sucesso')).toBeInTheDocument()
  })
})
