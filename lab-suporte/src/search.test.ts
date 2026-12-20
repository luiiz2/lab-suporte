import { expect, it } from 'vitest'
import { flowSummarySearch } from './catalogIndex'
import { match, matchFlowQuery } from './tickets'

it('aceita diferentes hifens em termos e comandos copiados', () => {
  expect(match('Rede Wi-Fi corporativa', 'Wi‑Fi')).toBe(true)
  expect(match('Wi‑Fi sem conexão', 'conexao wifi')).toBe(true)
  expect(match('Test-NetConnection', 'Test–NetConnection')).toBe(true)
  expect(match('Rede Wi-Fi', 'Wi‑Fi impressora')).toBe(false)
})

it('encontra fluxos usando linguagem leiga e sinônimos cotidianos', () => {
  const findIds = (q: string) =>
    [...flowSummarySearch.entries()]
      .filter(([, hay]) => matchFlowQuery(hay, q))
      .map(([id]) => id)

  expect(findIds('tela azul')).toContain('azul')
  expect(findIds('não abre site')).toContain('rede')
  expect(findIds('esqueci a senha')).toContain('login')
  expect(findIds('conta travada')).toContain('bloqueio_recorrente')
  expect(findIds('impressora travada')).toContain('impressora')
  expect(findIds('fila presa')).toContain('impressora')
  expect(findIds('rede amarela')).toContain('rede')
  expect(findIds('pc travando')).toContain('lento')
  expect(findIds('zz-naoexiste')).toEqual([])
})
