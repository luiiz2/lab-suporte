import { expect, it } from 'vitest'
import { flowSummaries, flowSummarySearch } from './catalogIndex'
import {
  commands,
  glossary,
  glossaryByTerm,
  normalizedCommands,
  normalizedGlossary,
} from './library'
import { procedures } from './procedures/data'
import { filterAndRankProcedures } from './procedures/search'
import { match, matchNormalized, queryWords, scoreFlowQuery, suggestSearchTerms } from './tickets'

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
  expect(rankIds('usuário bloqueado').slice(0, 3)).toEqual(
    expect.arrayContaining(['bloqueio_recorrente', 'login']),
  )
  expect(rankIds('impressora travada').slice(0, 3)).toEqual(expect.arrayContaining(['impressora', 'spooler']))
  expect(rankIds('fila presa')).toContain('impressora')
  expect(rankIds('rede amarela')).toContain('rede')
  expect(rankIds('zz-naoexiste')).toEqual([])
  expect(suggestSearchTerms('zz-naoexiste').length).toBeGreaterThanOrEqual(4)
})

it('encontra comandos e termos do glossário por linguagem leiga e inclui os 10 termos N1 básicos', () => {
  const findCmds = (q: string) =>
    commands.filter((_, i) => matchNormalized(normalizedCommands[i] ?? '', queryWords(q))).map((r) => r[1])
  const findTerms = (q: string) =>
    glossary.filter((_, i) => matchNormalized(normalizedGlossary[i] ?? '', queryWords(q))).map((r) => r[0])

  expect(findCmds('lento').length).toBeGreaterThanOrEqual(3)
  expect(findCmds('reiniciar').length).toBeGreaterThanOrEqual(3)
  expect(findCmds('internet').length).toBeGreaterThanOrEqual(5)
  expect(findCmds('impressora')).toContain('Get-Service Spooler')
  expect(findCmds('usuário bloqueado')).toEqual(
    expect.arrayContaining(['whoami /groups', 'klist', 'Test-ComputerSecureChannel']),
  )

  expect(findTerms('lento').length).toBeGreaterThanOrEqual(3)
  expect(findTerms('senha').length).toBeGreaterThanOrEqual(3)

  for (const term of [
    'SSID',
    'BIOS',
    'UEFI',
    'N1 / N2',
    'Firewall',
    'WAN',
    'Ping',
    'Bluetooth',
    'Backup',
    'Administrador',
  ]) {
    expect(glossaryByTerm.has(term), 'Falta termo básico no Glossário: ' + term).toBe(true)
  }
})

it('ranqueia procedimentos com pesos por campo, sinônimos e N1 antes de N2 em empates', () => {
  const rankIds = (q: string) => filterAndRankProcedures(procedures, q, 'Todas', 'Todos').map((p) => p.id)

  const printerIds = rankIds('impressora')
  const gpoIdx = printerIds.indexOf('ad-auditoria-gpo-sysvol')
  for (const expectedId of [
    'hw-impressora-porta-wsd-tcpip-spooler',
    'hw-manutencao-desatolamento-impressora',
    'linux-diagnostico-cups-impressao',
  ]) {
    const idx = printerIds.indexOf(expectedId)
    expect(idx, expectedId + ' deveria aparecer para impressora').toBeGreaterThanOrEqual(0)
    if (gpoIdx >= 0) {
      expect(idx, expectedId + ' deveria ficar acima de ad-auditoria-gpo-sysvol').toBeLessThan(gpoIdx)
    }
  }

  expect(rankIds('bloqueado')[0]).toBe('ad-bloqueio-recorrente-conta')
  expect(rankIds('usuário bloqueado')[0]).toBe('ad-bloqueio-recorrente-conta')
  expect(rankIds('esqueci senha').length).toBeGreaterThanOrEqual(1)
  expect(rankIds('internet caiu')).toEqual(
    expect.arrayContaining(['redes-diagnostico-camadas', 'redes-renovacao-ip-dns-segura']),
  )

  const slowIds = rankIds('lento')
  expect(slowIds).toContain('linux-lentidao-espaco-disco')
  expect(slowIds.length).toBeGreaterThanOrEqual(2)

  const netIds = rankIds('internet')
  expect(netIds).toEqual(
    expect.arrayContaining([
      'redes-diagnostico-camadas',
      'redes-renovacao-ip-dns-segura',
      'redes-wifi-sinal-roaming',
    ]),
  )

  expect(rankIds('zz-naoexiste')).toEqual([])
})
