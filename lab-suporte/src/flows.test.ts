import { describe, expect, it } from 'vitest'
import {
  answerLabel,
  current,
  depth,
  flows,
  flowById,
  flowSearch,
  isQuestion,
  type Question,
  type Step,
} from './flows'
import {
  blank,
  begin,
  buildTicket,
  buildCompactTicket,
  matchNormalized,
  queryWords,
} from './tickets'
import { subnet, subnetDetails, sameSubnet, ipv4Scope } from './subnet'
import { examples } from './examplesData'
import { visualIds } from './visuals/types'
import {
  commands,
  errorCodes,
  httpCodes,
  indexes,
  normalizedToolIndexes,
  shortcuts,
  specialRanges,
  tools,
} from './library'
import {
  sanitizeHost,
  sanitizePort,
  formatCommand,
  convertStorage,
  analyzeMac,
} from './utils'

const validVisuals = new Set<string>(visualIds)

describe('Diagnóstico guiado e soluções práticas', () => {
  for (const flow of flows)
    it(flow.title, () => {
      const seen = new Set<string>()
      function walk(id: string, steps: Step[]) {
        expect(steps.some((s) => s.id === id)).toBe(false)
        const node = current(flow, steps)
        expect(node).toBeDefined()
        expect(node).toBe(flow.nodes[id])
        seen.add(id)
        if (isQuestion(node)) {
          expect(node.question.endsWith('?')).toBe(true)
          expect(node.steps.length).toBeGreaterThanOrEqual(2)
          expect(node.why.length).toBeGreaterThan(15)
          expect(node.yes[0]).not.toBe(node.no[0])
          if (node.visual) expect(validVisuals.has(node.visual), 'Visual inválido: ' + node.visual).toBe(true)
          expect(current(flow, [...steps, { id, answer: 'Não consegui verificar' }])).toHaveProperty(
            'title',
            'Não foi possível concluir a verificação',
          )
          expect(current(flow, [...steps, { id, answer: 'Não se aplica' }])).toHaveProperty(
            'title',
            'Esta etapa não se aplica ao caso',
          )
          walk(node.yes[1], [...steps, { id, answer: 'Sim' }])
          walk(node.no[1], [...steps, { id, answer: 'Não' }])
        } else {
          expect(node.title.trim().length).toBeGreaterThan(4)
          expect(node.cause.trim().length).toBeGreaterThan(15)
          expect(node.steps.length).toBeGreaterThanOrEqual(2)
          expect(node.verify.trim().length).toBeGreaterThan(10)
          expect(node.escalate.trim().length).toBeGreaterThan(15)
          if (node.visual) expect(validVisuals.has(node.visual), 'Visual inválido: ' + node.visual).toBe(true)
          const text = buildTicket(flow, steps, node, blank, 'hoje')
          expect(text).toContain('ATENDIMENTO — ' + flow.title)
          expect(text).not.toContain('LS-')
          for (const s of steps) {
            const qNode = flow.nodes[s.id] as Question
            expect(text).toContain(qNode.question + ' ' + answerLabel(qNode, s.answer))
          }
        }
      }
      walk('start', [])
      expect(seen.size).toBe(Object.keys(flow.nodes).length)
    })
})

it('calcula blocos IPv4 e rejeita entradas inválidas', () => {
  expect(subnet('192.168.1.212/25')?.map((v) => v[1])).toEqual([
    '255.255.255.128',
    '192.168.1.128',
    '192.168.1.255',
    '128',
  ])
  expect(subnet('0.0.0.0/0')?.[3][1]).toBe('4294967296')
  expect(subnet('256.0.0.1/24')).toBeUndefined()
  expect(subnet('1.1.1.1/33')).toBeUndefined()
})

it('calcula detalhes completos de sub-rede, wildcard, RFC 3021 (/31), /32, escopo e mesma sub-rede', () => {
  const s24 = subnetDetails('192.168.10.45/24')!
  expect(s24).toMatchObject({
    mask: '255.255.255.0',
    wildcard: '0.0.0.255',
    network: '192.168.10.0',
    broadcast: '192.168.10.255',
    firstHost: '192.168.10.1',
    lastHost: '192.168.10.254',
    usableHosts: 254,
    total: 256,
    scope: 'Privado (RFC 1918)',
  })
  expect(subnetDetails('10.0.0.1/31')).toMatchObject({
    firstHost: '10.0.0.0',
    lastHost: '10.0.0.1',
    usableHosts: 2,
  })
  expect(subnetDetails('10.0.0.5/32')).toMatchObject({
    firstHost: '10.0.0.5',
    lastHost: '10.0.0.5',
    usableHosts: 1,
  })
  expect(ipv4Scope('169.254.12.3')).toContain('APIPA')
  expect(ipv4Scope('127.0.0.1')).toContain('Loopback')
  expect(ipv4Scope('100.64.1.1')).toContain('CGNAT')
  expect(ipv4Scope('192.0.2.15')).toContain('RFC 5737')
  expect(ipv4Scope('224.0.0.1')).toContain('Multicast')
  expect(ipv4Scope('8.8.8.8')).toContain('Público')
  expect(sameSubnet('192.168.1.212/25', '192.168.1.129')).toBe(true)
  expect(sameSubnet('192.168.1.212/25', '192.168.1.1')).toBe(false)
  expect(sameSubnet('192.168.1.212/25', 'invalido')).toBeUndefined()
})

it('exemplos, visuais, códigos de erro e biblioteca mantêm integridade com os 100 roteiros', () => {
  expect(flows.length).toBe(100)
  expect(flowById.size).toBe(100)
  expect(flowSearch.size).toBe(100)
  expect(new Set(flows.map((f) => f.title)).size).toBe(100)
  const usedVisuals = new Set<string>()
  for (const f of flows) {
    expect(depth(f, f.nodes.start)).toBeGreaterThanOrEqual(1)
    for (const node of Object.values(f.nodes)) {
      if (node.visual) usedVisuals.add(node.visual)
    }
  }
  expect(visualIds.length).toBe(50)
  expect(usedVisuals.size).toBe(50)
  for (const [key, sample] of Object.entries(examples)) {
    const [fid, nid] = key.split('.')
    const node = flowById.get(fid)?.nodes[nid]
    expect(node && isQuestion(node), 'Exemplo órfão: ' + key).toBe(true)
    expect(sample[1]).not.toMatch(/Se você observar .+ escolha Sim/i)
  }
  expect(tools.length).toBe(indexes.length)
  expect(normalizedToolIndexes.length).toBe(tools.length)
  expect(new Set(errorCodes.map((e) => e.code)).size).toBe(errorCodes.length)
  for (const e of errorCodes) {
    if (e.flowId) expect(flowById.has(e.flowId), 'Flow ausente em ' + e.code).toBe(true)
  }
  expect(new Set(commands.map((c) => c[1])).size).toBe(commands.length)
  expect(shortcuts.length).toBeGreaterThanOrEqual(8)
  expect(specialRanges.length).toBeGreaterThanOrEqual(5)
  expect(httpCodes.length).toBeGreaterThanOrEqual(8)
  expect(matchNormalized(flowSearch.get('bitlocker') ?? '', queryWords('recuperação tpm'))).toBe(true)
})

it('analisa endereços MAC e pré-preenche equipamento em begin() sem inventar protocolo', () => {
  expect(analyzeMac('02:1a:2b:3c:4d:5e')).toMatchObject({
    colon: '02:1A:2B:3C:4D:5E',
    windows: '02-1A-2B-3C-4D-5E',
    cisco: '021a.2b3c.4d5e',
    oui: '02:1A:2B',
    cast: 'Unicast',
    admin: 'Aleatório / local',
  })
  expect(analyzeMac('00-1A-2B-3C-4D-5E')).toMatchObject({
    cast: 'Unicast',
    admin: 'Universal (fábrica)',
  })
  expect(analyzeMac('ffff.ffff.ffff')).toMatchObject({ cast: 'Broadcast' })
  expect(analyzeMac('01:00:5e:00:00:01')).toMatchObject({ cast: 'Multicast' })
  expect(analyzeMac('GG:11:22:33:44:55')).toBeUndefined()
  const d = begin(flows[0], {
    id: 'a1',
    tag: 'PAT-99',
    device: 'Dell 5440',
    area: 'TI',
    serial: 'XYZ',
    note: '',
  })
  expect(d.info).toMatchObject({
    ticketNumber: '',
    assetId: 'a1',
    tag: 'PAT-99',
    device: 'Dell 5440',
    area: 'TI',
  })
  expect('id' in d).toBe(false)
})

it('sanitiza destino e porta contra injeção de comandos e formata comandos de rede', () => {
  expect(sanitizeHost('10.0.0.1')).toBe('10.0.0.1')
  expect(sanitizeHost('srv-print01.empresa.local')).toBe('srv-print01.empresa.local')
  for (const bad of [
    '',
    '   ',
    '10.0.0.1; calc',
    'host && whoami',
    'host | dir',
    '$(whoami)',
    '`id`',
    '-n',
    'a..b',
    '10.0.0.1 > out.txt',
    'host com espaco',
  ]) {
    expect(sanitizeHost(bad), 'Devia rejeitar: ' + bad).toBeUndefined()
  }
  expect(sanitizePort('443')).toBe(443)
  expect(sanitizePort('1')).toBe(1)
  expect(sanitizePort('65535')).toBe(65535)
  for (const bad of ['', '0', '65536', '-1', '443;calc', 'abc']) {
    expect(sanitizePort(bad), 'Devia rejeitar porta: ' + bad).toBeUndefined()
  }
  expect(formatCommand('ping 192.168.1.1', '10.20.30.1')).toBe('ping 10.20.30.1')
  expect(
    formatCommand('Test-NetConnection -ComputerName example.com -Port 443', 'intranet.local', 8443),
  ).toBe('Test-NetConnection -ComputerName intranet.local -Port 8443')
})

it('converte unidades de armazenamento e memória', () => {
  const s500 = convertStorage('500', 'GB')!
  expect(s500.gib).toContain('465,7')
  const s1gib = convertStorage('1073741824', 'B')!
  expect(s1gib.gib).toContain('1 GiB')
  expect(convertStorage('-5', 'GB')).toBeUndefined()
  expect(convertStorage('abc', 'MB')).toBeUndefined()
})

it('texto opcional de chamado usa número real só quando informado e oferece versão compacta', () => {
  const f = flows[0]
  const steps: Step[] = [{ id: 'start', answer: 'Não se aplica' }]
  const finding = current(f, steps)
  if (isQuestion(finding)) throw Error('Esperado resultado')
  const withoutId = buildTicket(f, steps, finding, blank, '13/12/2026')
  expect(withoutId).toContain('ATENDIMENTO — ' + f.title)
  expect(withoutId).not.toContain('LS-')

  const info = {
    ...blank,
    ticketNumber: 'INC-2026-441',
    device: 'PC-01',
    tag: 'PAT-10',
    status: 'Encaminhado' as const,
    team: 'Redes',
    action: 'Testado ipconfig /renew e troca de cabo.',
  }
  const full = buildTicket(f, steps, finding, info, '13/12/2026')
  const short = buildCompactTicket(f, steps, finding, info, '13/12/2026')
  expect(full).toContain('CHAMADO INC-2026-441')
  expect(short).toContain('[INC-2026-441]')
  expect(short).toContain('Encaminhado para: Redes')
  expect(short.length).toBeLessThan(full.length)
})
