import { expect, it } from 'vitest'
import { flowSummaries, flowSummarySearch } from './catalogIndex'
import { match, scoreFlowQuery, suggestSearchTerms } from './tickets'

it('aceita diferentes hifens, acentos e cedilha em termos e comandos copiados', () => {
  expect(match('Rede Wi-Fi corporativa', 'Wi‑Fi')).toBe(true)
  expect(match('Wi‑Fi sem conexão', 'conexao wifi')).toBe(true)
  expect(match('Não abre aplicação', 'nao abre aplicacao')).toBe(true)
  expect(match('Test-NetConnection', 'Test–NetConnection')).toBe(true)
  expect(match('Rede Wi-Fi', 'Wi‑Fi impressora')).toBe(false)
})

it('encontra e ranqueia fluxos usando linguagem leiga e sinônimos cotidianos', () => {
  const rankIds = (q: string) =>
    flowSummaries
      .map((f, index) => ({
        id: f.id,
        index,
        score: scoreFlowQuery(flowSummarySearch.get(f.id) ?? '', q, { id: f.id, title: f.title }),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map((x) => x.id)

  expect(rankIds('pc travando').slice(0, 3)).toEqual(expect.arrayContaining(['lento', 'explorer']))
  expect(rankIds('notebook travando').slice(0, 3)).toEqual(expect.arrayContaining(['lento', 'explorer']))
  expect(rankIds('esqueci senha').slice(0, 3)).toEqual(expect.arrayContaining(['login', 'senhaexp']))
  expect(rankIds('esqueci a senha').slice(0, 3)).toEqual(expect.arrayContaining(['login', 'senhaexp']))
  expect(rankIds('internet caiu').slice(0, 3)).toEqual(expect.arrayContaining(['rede', 'instavel']))
  expect(rankIds('sem rede').slice(0, 3)).toEqual(expect.arrayContaining(['rede', 'instavel']))
  expect(rankIds('outlook nao abre').slice(0, 3)).toEqual(expect.arrayContaining(['email', 'sistema']))
  expect(rankIds('email nao abre').slice(0, 3)).toEqual(expect.arrayContaining(['email', 'sistema']))
  expect(rankIds('tela azul')).toEqual(expect.arrayContaining(['azul', 'n2_bsod_dump']))
  expect(rankIds('não abre site')).toContain('rede')
  expect(rankIds('conta travada')).toContain('bloqueio_recorrente')
  expect(rankIds('impressora travada').slice(0, 3)).toEqual(expect.arrayContaining(['impressora', 'spooler']))
  expect(rankIds('fila presa')).toContain('impressora')
  expect(rankIds('rede amarela')).toContain('rede')
  expect(rankIds('zz-naoexiste')).toEqual([])
  expect(suggestSearchTerms('zz-naoexiste').length).toBeGreaterThanOrEqual(4)
})
