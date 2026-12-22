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
  begin,
  buildSummary,
  matchNormalized,
  queryWords,
} from './tickets'
import { subnet, subnetDetails, sameSubnet, compareSubnetPeer, ipv4Scope, cidr } from './subnet'
import { initialTrainingState, isSessionDirty } from './trainingState'
import { examples } from './examplesData'
import { flowSummaries } from './catalogIndex'
import { visualIds } from './visuals/types'
import { hardwareAtlas } from './hardwareVisuals'
import { trainingCases } from './training/cases'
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
  resolveToolCommand,
  convertStorage,
  analyzeMac,
  parseTabFromLocation,
} from './utils'

const validVisuals = new Set<string>(visualIds)

describe('Diagnóstico guiado e soluções práticas', () => {
  const rawMarkdownRe = /\*\*[^*]+\*\*|`[^`]+`/
  for (const flow of flows)
    it(flow.title, () => {
      expect(flow.title).not.toMatch(rawMarkdownRe)
      expect(flow.description).not.toMatch(rawMarkdownRe)
      if (flow.danger) expect(flow.danger).not.toMatch(rawMarkdownRe)
      const seen = new Set<string>()
      function walk(id: string, steps: Step[]) {
        expect(steps.some((s) => s.id === id)).toBe(false)
        const node = current(flow, steps)
        expect(node).toBeDefined()
        expect(node).toBe(flow.nodes[id])
        seen.add(id)
        if (isQuestion(node)) {
          expect(node.question.endsWith('?')).toBe(true)
          expect(node.question).not.toMatch(rawMarkdownRe)
          expect(node.steps.length).toBeGreaterThanOrEqual(2)
          for (const st of node.steps) {
            expect(st).not.toMatch(rawMarkdownRe)
            if (node.noLabel) {
              expect(st, `Rótulo desalinhado (noLabel) em ${flow.id}.${id}`).not.toMatch(
                /\b(?:marque|escolha|clique em|responda)\s+N[aã]o\b/i,
              )
            }
            if (node.yesLabel) {
              expect(st, `Rótulo desalinhado (yesLabel) em ${flow.id}.${id}`).not.toMatch(
                /\b(?:marque|escolha|clique em|responda)\s+Sim\b/i,
              )
            }
          }
          expect(node.why.length).toBeGreaterThan(15)
          expect(node.why).not.toMatch(rawMarkdownRe)
          expect(node.yes[0]).not.toBe(node.no[0])
          expect(node.yes[0]).not.toMatch(rawMarkdownRe)
          expect(node.no[0]).not.toMatch(rawMarkdownRe)
          if (node.visual) expect(validVisuals.has(node.visual), 'Visual inválido: ' + node.visual).toBe(true)
          expect(current(flow, [...steps, { id, answer: 'Não consegui verificar' }])).toHaveProperty(
            'title',
            'Não foi possível concluir a verificação',
          )
          if (node.skipTo) {
            expect(flow.nodes[node.skipTo], `skipTo inválido em ${flow.id}.${id}`).toBeDefined()
            expect(current(flow, [...steps, { id, answer: 'Não se aplica' }])).toBe(
              flow.nodes[node.skipTo],
            )
          } else {
            expect(current(flow, [...steps, { id, answer: 'Não se aplica' }])).toHaveProperty(
              'title',
              'Esta etapa não se aplica ao caso',
            )
          }
          walk(node.yes[1], [...steps, { id, answer: 'Sim' }])
          walk(node.no[1], [...steps, { id, answer: 'Não' }])
        } else {
          expect(node.title.trim().length).toBeGreaterThan(4)
          expect(node.title).not.toMatch(rawMarkdownRe)
          expect(node.cause.trim().length).toBeGreaterThan(15)
          expect(node.cause).not.toMatch(rawMarkdownRe)
          expect(node.steps.length).toBeGreaterThanOrEqual(2)
          for (const st of node.steps) expect(st).not.toMatch(rawMarkdownRe)
          expect(node.verify.trim().length).toBeGreaterThan(10)
          expect(node.verify).not.toMatch(rawMarkdownRe)
          expect(node.escalate.trim().length).toBeGreaterThan(15)
          expect(node.escalate).not.toMatch(rawMarkdownRe)
          if (node.danger) expect(node.danger).not.toMatch(rawMarkdownRe)
          if (node.visual) expect(validVisuals.has(node.visual), 'Visual inválido: ' + node.visual).toBe(true)
          const text = buildSummary(flow, steps, node)
          expect(text).toContain('Problema: ' + flow.title)
          expect(text).toContain('Orientação sugerida: ' + node.title)
          expect(text).toContain('Status: Aguardando validação')
          expect(text).not.toContain('Solução encontrada:')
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

it('identifica a interface antes de renovar DHCP tanto por cabo quanto por Wi-Fi', () => {
  const flow = flowById.get('rede')!
  const paths: Step[][] = [
    [{ id: 'start', answer: 'Não' }, { id: 'cabo', answer: 'Sim' }, { id: 'ip', answer: 'Não' }],
    [{ id: 'start', answer: 'Sim' }, { id: 'wifi', answer: 'Sim' }, { id: 'ip', answer: 'Não' }],
  ]
  for (const path of paths) {
    const solution = current(flow, path)
    expect(solution).toBe(flow.nodes.dhcp)
    expect(solution.command).toBe('ipconfig /renew "Ethernet"')
    expect(solution.steps.join(' ')).toMatch(/DHCP Habilitado: Sim.*canal alternativo.*ipconfig \/renew.*nome exato/i)
  }
})

it('mantém os comandos de diagnóstico de rede sem liberação de IP nem reset global automático', () => {
  for (const flow of flows) {
    for (const [id, node] of Object.entries(flow.nodes)) {
      expect(node.command ?? '', `${flow.id}.${id}`).not.toMatch(
        /ipconfig\s+\/release\b|netsh\s+(?:winsock|int ip)\s+reset\b/i,
      )
    }
  }
  const solution = flowById.get('rede')!.nodes.adaptador
  if (!solution) throw Error('Etapa rede.adaptador ausente')
  expect(solution.visual).toBe('cmd-netreset')
  expect(solution.steps.join(' ')).toMatch(/canal alternativo/i)
})

it('limita o tratamento de trabalhos presos à fila autorizada e preserva trabalhos de terceiros', () => {
  const printer = flowById.get('impressora')!.nodes.travada
  const spooler = flowById.get('spooler')!.nodes.corrompido
  if (!printer || !spooler) throw Error('Etapas de impressão ausentes')
  expect(printer.steps.join(' ')).toMatch(/trabalho dele.*terceiros.*autorização.*Spooler local/i)
  expect(spooler.command).toBe('Get-Service Spooler')
  expect(spooler.steps.join(' ')).toMatch(/todas as filas daquela máquina.*autorização.*servidor compartilhado/i)
  for (const flow of flows) {
    for (const [id, node] of Object.entries(flow.nodes)) {
      expect(node.command ?? '', `${flow.id}.${id}`).not.toMatch(
        /(?:remove-item|\bdel\b).*spool[\\/]+printers/i,
      )
    }
  }
})

it('preserva alterações locais antes de redefinir sincronização em OneDrive e SharePoint', () => {
  for (const id of ['onedrive', 'sharepoint']) {
    const nodes = Object.values(flowById.get(id)!.nodes)
    const resetOptions = nodes.filter((node) => node.command?.includes('onedrive.exe /reset'))
    expect(resetOptions.length).toBeGreaterThan(0)
    for (const node of resetOptions) {
      expect(node.steps.join(' ')).toMatch(/preserve (?:as )?alterações locais pendentes/i)
    }
  }
})

it('calcula blocos IPv4 e rejeita entradas inválidas', () => {
  expect(subnet('192.168.1.212/25')?.map((v) => v[1])).toEqual([
    '255.255.255.128',
    '192.168.1.128',
    '192.168.1.255',
    '128',
  ])
  expect(subnet('0.0.0.0/0')?.[3]?.[1]).toBe('4294967296')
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

it('exemplos, visuais, códigos de erro e biblioteca mantêm integridade com os 150 roteiros', () => {
  expect(flows.length).toBe(150)
  expect(flowById.size).toBe(150)
  expect(flowSearch.size).toBe(150)
  expect(new Set(flows.map((f) => f.title)).size).toBe(150)
  const usedVisuals = new Set<string>()
  for (const f of flows) {
    const startNode = f.nodes.start
    if (!startNode) throw Error('Etapa start ausente em ' + f.id)
    expect(depth(f, startNode)).toBeGreaterThanOrEqual(1)
    for (const node of Object.values(f.nodes)) {
      if (node.visual) usedVisuals.add(node.visual)
    }
  }
  for (const card of hardwareAtlas) {
    usedVisuals.add(card.visual)
  }
  for (const item of trainingCases) {
    if (item.visual) usedVisuals.add(item.visual)
  }
  expect(visualIds.length).toBeGreaterThanOrEqual(86)
  expect(usedVisuals.size).toBe(visualIds.length)
  for (const [key, sample] of Object.entries(examples)) {
    const [fid, nid] = key.split('.')
    const node = fid && nid ? flowById.get(fid)?.nodes[nid] : undefined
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
  expect(flowSummaries.length).toBe(flows.length)
  for (let i = 0; i < flows.length; i++) {
    const flow = flows[i]
    if (!flow) throw Error('Roteiro ausente no índice ' + i)
    expect(flowSummaries[i]).toEqual({
      id: flow.id,
      title: flow.title,
      description: flow.description,
      keywords: flow.keywords,
      ...(flow.category !== undefined ? { category: flow.category } : {}),
      ...(flow.icon ? { icon: flow.icon } : {}),
      ...(flow.tier ? { tier: flow.tier } : {}),
      ...(flow.platform ? { platform: flow.platform } : {}),
      ...(flow.specialty ? { specialty: flow.specialty } : {}),
    })
  }
})

it('garante coerência entre comando exibido e guia visual em todos os 150 roteiros', () => {
  const rules: [RegExp, RegExp, string][] = [
    [/Test-NetConnection/i, /^(cmd-tnc|cmd-net-dsreg)$/, 'Test-NetConnection deve usar cmd-tnc ou cmd-net-dsreg'],
    [/dsregcmd/i, /^cmd-net-dsreg$/, 'dsregcmd deve usar cmd-net-dsreg'],
    [/^ipconfig\s+\/renew\b/i, /^cmd-ipconfig-renew$/, 'ipconfig /renew deve usar cmd-ipconfig-renew'],
    [/netsh (winsock|int ip)/i, /^cmd-netreset$/, 'netsh winsock/int ip deve usar cmd-netreset'],
    [/netsh wlan/i, /^cmd-wlan$/, 'netsh wlan deve usar cmd-wlan'],
    [/\b(Get-Service|Restart-Service|Stop-Service|net stop|net start)\b/i, /^(cmd-services|win-services-spooler|win-printer-queue)$/, 'comandos de serviço devem usar cmd-services ou win-services-spooler'],
    [/w32tm/i, /^cmd-w32tm$/, 'w32tm deve usar cmd-w32tm'],
    [/(DISM|sfc \/scannow)/i, /^cmd-dism-sfc$/, 'DISM e sfc /scannow devem usar cmd-dism-sfc'],
    [/(gpupdate|gpresult)/i, /^cmd-gpupdate$/, 'gpupdate e gpresult devem usar cmd-gpupdate'],
    [/\bnet use\b/i, /^cmd-netuse$/, 'net use deve usar cmd-netuse'],
    [/(CredentialManager|cmdkey)/i, /^win-credman$/, 'CredentialManager/cmdkey deve usar win-credman'],
    [/certmgr\.msc/i, /^win-cert-proxy-profile$/, 'certmgr.msc deve usar win-cert-proxy-profile'],
    [/\b(ping|tracert)\b/i, /^cmd-ping$/, 'ping/tracert deve usar cmd-ping'],
    [/\b(nslookup|Resolve-DnsName)\b/i, /^cmd-nslookup$/, 'nslookup/Resolve-DnsName deve usar cmd-nslookup'],
  ]
  for (const flow of flows) {
    for (const [nid, node] of Object.entries(flow.nodes)) {
      if (!node.command || !node.visual) continue
      const ctx = `${flow.id}.${nid} (${node.command} -> ${node.visual})`
      if (node.visual === 'cmd-ping') {
        expect(/\b(ping|tracert)\b/i.test(node.command), `cmd-ping sem comando de ping em ${ctx}`).toBe(true)
      }
      for (const [cmdRe, visRe, msg] of rules) {
        if (cmdRe.test(node.command)) {
          expect(visRe.test(node.visual), `${msg}: ${ctx}`).toBe(true)
        }
      }
    }
  }
})

it('converte os 33 prefixos nas duas direções, inclusive /31 e /32', () => {
  for (let i = 0; i <= 32; i++) {
    const m = cidr('/' + i)!
    expect(cidr(m.mask)?.prefix).toBe(i)
    expect(subnet('255.255.255.255/' + i)?.[3]?.[1]).toBe(String(2 ** (32 - i)))
  }
  expect(cidr('255.0.255.0')).toBeUndefined()
  expect(cidr('/33')).toBeUndefined()
  expect(cidr('255.255.255.254')?.prefix).toBe(31)
})

it('analisa endereços MAC e inicia rascunho limpo em begin() sem campos de chamado', () => {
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
  expect(analyzeMac('ffff.ffff.ffff')).toMatchObject({
    cast: 'Broadcast',
    admin: 'Broadcast (todos os nós)',
  })
  expect(analyzeMac('01:00:5e:00:00:01')).toMatchObject({
    cast: 'Multicast',
    admin: 'Multicast (grupo)',
  })
  expect(analyzeMac('GG:11:22:33:44:55')).toBeUndefined()
  const firstFlow = flows[0]
  if (!firstFlow) throw Error('Catálogo vazio')
  const d = begin(firstFlow)
  expect(d.flow).toBe(firstFlow.id)
  expect(d.steps).toEqual([])
  expect('id' in d).toBe(false)
  expect('info' in d).toBe(false)
})

it('sanitiza destino e porta contra injeção de comandos e formata comandos de rede', () => {
  expect(sanitizeHost('10.0.0.1')).toBe('10.0.0.1')
  expect(sanitizeHost('srv-print01.empresa.local')).toBe('srv-print01.empresa.local')
  expect(sanitizeHost('srv01')).toBe('srv01')
  expect(sanitizeHost('dc01')).toBe('dc01')
  expect(sanitizeHost('imp-rec01')).toBe('imp-rec01')
  for (const bad of [
    '',
    '   ',
    '999.999.999.999',
    '10.0.0.256',
    '1.2.3',
    '12345',
    '10.0.0.1.2',
    'host.123',
    '10.0.0.1; calc',
    'host && whoami',
    'host | dir',
    '$(whoami)',
    '`id`',
    '"srv01"',
    "'srv01'",
    'a<b',
    '-n',
    'a..b',
    '10.0.0.1 > out.txt',
    'host com espaco',
  ]) {
    expect(sanitizeHost(bad), 'Devia rejeitar: ' + bad).toBeUndefined()
  }
  expect(sanitizePort('443')).toBe(443)
  expect(sanitizePort('445')).toBe(445)
  expect(sanitizePort('1')).toBe(1)
  expect(sanitizePort('65535')).toBe(65535)
  for (const bad of ['', '   ', '0', '65536', '999999', '-1', '443;calc', 'abc']) {
    expect(sanitizePort(bad), 'Devia rejeitar porta: ' + bad).toBeUndefined()
  }
  expect(formatCommand('ping 192.168.1.1', '10.20.30.1')).toBe('ping 10.20.30.1')
  expect(
    formatCommand('Test-NetConnection -ComputerName example.com -Port 443', 'intranet.local', 8443),
  ).toBe('Test-NetConnection -ComputerName intranet.local -Port 8443')
  const okCmd = resolveToolCommand(
    'Test-NetConnection -ComputerName example.com -Port 443',
    'srv01',
    '445',
  )
  expect(okCmd).toEqual({
    text: 'Test-NetConnection -ComputerName srv01 -Port 445',
    blocked: false,
    blockedByHost: false,
    blockedByPort: false,
    hostInvalid: false,
    portInvalid: false,
  })
  for (const badPort of ['0', '65536', 'abc', '   ']) {
    const blocked = resolveToolCommand(
      'Test-NetConnection -ComputerName example.com -Port 443',
      'srv01',
      badPort,
    )
    expect(blocked.blocked, 'Porta devia bloquear cópia: ' + badPort).toBe(true)
    expect(blocked.text).toContain('-Port <porta-inválida>')
    expect(blocked.text).not.toContain('-Port 443')
  }
  const blockedHost = resolveToolCommand(
    'Test-NetConnection -ComputerName example.com -Port 443',
    '999.999.999.999',
    '445',
  )
  expect(blockedHost.blocked).toBe(true)
  expect(blockedHost.hostInvalid).toBe(true)
  expect(blockedHost.text).toContain('<destino-inválido>')
  expect(blockedHost.text).not.toContain('999.999.999.999')
})

it('valida gateway como endereço de rede, broadcast, utilizável, /31 (p2p), /32 (host-route) e fora da sub-rede', () => {
  expect(compareSubnetPeer('192.168.1.20/24', '192.168.1.0')).toBe('network')
  expect(compareSubnetPeer('192.168.1.20/24', '192.168.1.255')).toBe('broadcast')
  expect(compareSubnetPeer('192.168.1.20/24', '192.168.1.1')).toBe('usable')
  expect(compareSubnetPeer('192.168.1.20/24', '10.0.0.1')).toBe('outside')
  expect(compareSubnetPeer('192.168.1.20/24', 'invalido')).toBe('invalid')
  expect(compareSubnetPeer('10.0.0.0/31', '10.0.0.0')).toBe('p2p')
  expect(compareSubnetPeer('10.0.0.0/31', '10.0.0.1')).toBe('p2p')
  expect(compareSubnetPeer('10.0.0.5/32', '10.0.0.5')).toBe('host-route')
})

it('centraliza isSessionDirty considerando diagnóstico, checklists e treino', () => {
  expect(isSessionDirty({ draft: null, checksCount: 0, training: initialTrainingState })).toBe(false)
  expect(isSessionDirty({ draft: { flow: 'rede' }, checksCount: 0, training: initialTrainingState })).toBe(true)
  expect(isSessionDirty({ draft: null, checksCount: 1, training: initialTrainingState })).toBe(true)
  expect(
    isSessionDirty({
      draft: null,
      checksCount: 0,
      training: { ...initialTrainingState, level: 0 },
    }),
  ).toBe(true)
})

it('converte unidades de armazenamento e memória', () => {
  const s500 = convertStorage('500', 'GB')!
  expect(s500.gib).toContain('465,7')
  const s1gib = convertStorage('1073741824', 'B')!
  expect(s1gib.gib).toContain('1 GiB')
  expect(convertStorage('-5', 'GB')).toBeUndefined()
  expect(convertStorage('abc', 'MB')).toBeUndefined()
})

it('resumo das verificações lista problema, respostas, anotações, etapas puladas e solução', () => {
  const f = flows[0]
  if (!f) throw Error('Catálogo vazio')
  const skippedSteps: Step[] = [{ id: 'start', answer: 'Não se aplica', note: 'Sem rede local' }]
  const skippedFinding = current(f, skippedSteps)
  if (isQuestion(skippedFinding)) throw Error('Esperado resultado')
  const summarySkipped = buildSummary(f, skippedSteps, skippedFinding)
  expect(summarySkipped).toContain('Problema: ' + f.title)
  expect(summarySkipped).toContain('Etapas não executadas')
  expect(summarySkipped).toContain('Sem rede local')
  expect(summarySkipped).toContain('Orientação sugerida: ' + skippedFinding.title)
  expect(summarySkipped).toContain('Status: Aguardando validação')
  expect(summarySkipped).not.toContain('LS-')

  const steps: Step[] = [
    { id: 'start', answer: 'Não', note: 'Cabo conectado' },
    { id: 'cabo', answer: 'Não' },
  ]
  const finding = current(f, steps)
  if (isQuestion(finding)) throw Error('Esperado resultado')
  const summary = buildSummary(f, steps, finding)
  expect(summary).toContain('Verificações realizadas')
  expect(summary).toContain('Cabo conectado')
  expect(summary).toContain('Orientação sugerida: ' + finding.title)
  expect(summary).toContain('Status: Aguardando validação')
  expect(summary).not.toContain('Etapas não executadas')
})

it('resolve abas por hash e query parameter mantendo compatibilidade com HTML portátil', () => {
  expect(parseTabFromLocation('')).toBe(0)
  expect(parseTabFromLocation('#diagnostico')).toBe(0)
  expect(parseTabFromLocation('#diagnóstico')).toBe(0)
  expect(parseTabFromLocation('#procedimentos')).toBe(1)
  expect(parseTabFromLocation('#ferramentas')).toBe(2)
  expect(parseTabFromLocation('#treino')).toBe(3)
  expect(parseTabFromLocation('#guia')).toBe(4)
  expect(parseTabFromLocation('', '?aba=ferramentas')).toBe(2)
  expect(parseTabFromLocation('', '?aba=procedimentos')).toBe(1)
  expect(parseTabFromLocation('#conteudo', '?aba=guia')).toBe(4)
  expect(parseTabFromLocation('#desconhecido')).toBe(0)
})
