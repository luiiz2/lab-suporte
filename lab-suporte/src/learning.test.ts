import { describe, expect, it } from 'vitest'
import { flows, flowById, isQuestion } from './flows'
import { questionLearning } from './learning'
import { commands, glossaryByTerm } from './library'
import { commandGuideById, commandGuides, findCommandGuide, isCommandId } from './commandGuides'
import {
  commandCopyWarning,
  extractOperationalTerms,
  sensitiveCommandWarning,
  solutionBeginnerGuides,
  solutionOperationalTerms,
} from './beginnerGuides'
import { hardwareAtlas } from './hardwareVisuals'
import { visualIds } from './visuals/types'
import { trainingCases } from './training/cases'
import { allCorporateSimulations } from './training/allSimulations'

const validVisuals = new Set<string>(visualIds)

describe('v3.3 + v4.0 — Aprendizado técnico e treinamento ampliado', () => {
  it('cobre 100% das perguntas com explicação estruturada, Modo Iniciante e exemplos Normal vs Anormal', () => {
    let totalQuestions = 0
    for (const flow of flows) {
      for (const [nid, node] of Object.entries(flow.nodes)) {
        if (!isQuestion(node)) continue
        totalQuestions++
        const key = flow.id + '.' + nid
        const learn = node.learn ?? questionLearning[key]?.learn
        const example = node.example ?? questionLearning[key]?.example
        expect(learn, 'Falta explicação didática para ' + key).toBeDefined()
        expect(example, 'Falta exemplo Normal vs Anormal para ' + key).toBeDefined()
        expect(learn!.purpose.trim().length, key).toBeGreaterThan(20)
        expect(learn!.eliminates.trim().length, key).toBeGreaterThan(15)
        expect(learn!.riskIfSkipped.trim().length, key).toBeGreaterThan(15)
        expect(learn!.beginnerTip.trim().length, key).toBeGreaterThan(20)
        for (const term of learn!.beginnerTerms ?? []) {
          expect(glossaryByTerm.has(term), `Termo inválido "${term}" em ${key}`).toBe(true)
        }
        expect(example!.normal.output.trim().length, key).toBeGreaterThan(5)
        expect(example!.normal.cue.trim().length, key).toBeGreaterThan(12)
        expect(example!.abnormal.output.trim().length, key).toBeGreaterThan(5)
        expect(example!.abnormal.cue.trim().length, key).toBeGreaterThan(12)
        expect(example!.tip.trim().length, key).toBeGreaterThan(15)
        expect(example!.tip, key).not.toMatch(/Se você observar .+ escolha Sim/i)
        expect(example!.normal.cue, key).not.toMatch(/Se você observar .+ escolha Sim/i)
        expect(example!.abnormal.cue, key).not.toMatch(/Se você observar .+ escolha Sim/i)
        const rawMd = /\*\*[^*]+\*\*|`[^`]+`/
        expect(learn!.purpose, key).not.toMatch(rawMd)
        expect(learn!.eliminates, key).not.toMatch(rawMd)
        expect(learn!.riskIfSkipped, key).not.toMatch(rawMd)
        expect(learn!.beginnerTip, key).not.toMatch(rawMd)
        expect(example!.normal.cue, key).not.toMatch(rawMd)
        expect(example!.abnormal.cue, key).not.toMatch(rawMd)
        expect(example!.tip, key).not.toMatch(rawMd)
      }
    }
    expect(totalQuestions).toBeGreaterThanOrEqual(350)
    // Garante que não há chaves órfãs no mapa questionLearning
    for (const key of Object.keys(questionLearning)) {
      const [fid, nid] = key.split('.')
      const node = fid && nid ? flowById.get(fid)?.nodes[nid] : undefined
      expect(node && isQuestion(node), 'Chave órfã em questionLearning: ' + key).toBe(true)
    }
  })

  it('oferece guia de interpretação para todos os comandos da biblioteca e dos roteiros', () => {
    expect(commandGuides.length).toBeGreaterThanOrEqual(38)
    for (const [, cmd] of commands) {
      const g = findCommandGuide(cmd)
      expect(g, 'Sem guia de interpretação para comando da biblioteca: ' + cmd).toBeDefined()
      expect(g!.lookFor.length, cmd).toBeGreaterThanOrEqual(1)
      expect(g!.normalSample.trim().length, cmd).toBeGreaterThan(3)
      expect(g!.abnormalSample.trim().length, cmd).toBeGreaterThan(3)
    }
    for (const flow of flows) {
      for (const [nid, node] of Object.entries(flow.nodes)) {
        if (node.commandId) {
          expect(commandGuideById.has(node.commandId), `commandId inexistente em ${flow.id}.${nid}`).toBe(true)
        }
        if (!node.command) continue
        const g = findCommandGuide(node.command, node.commandId)
        expect(g, `Sem guia para ${flow.id}.${nid}: ${node.command}`).toBeDefined()
      }
    }
    // Integridade estrita de commandId e documentação própria por comando
    expect(isCommandId('id-inexistente')).toBe(false)
    expect(commandGuideById.get('id-inexistente')).toBeUndefined()
    expect(findCommandGuide('comando-desconhecido-xyz')).toBeUndefined()

    const cleanmgrGuide = findCommandGuide('cleanmgr', 'cleanmgr')
    expect(cleanmgrGuide?.id).toBe('cleanmgr')
    expect(cleanmgrGuide?.summary).toMatch(/Limpeza de Disco/i)
    expect(cleanmgrGuide?.command).toBe('cleanmgr')

    const sndvolGuide = findCommandGuide('sndvol', 'sndvol')
    expect(sndvolGuide?.id).toBe('sndvol')
    expect(sndvolGuide?.summary).toMatch(/Mixer de Volume/i)
    expect(sndvolGuide?.command).toBe('sndvol')

    const pingExtGuide = findCommandGuide('ping 8.8.8.8', 'ping-external')
    expect(pingExtGuide?.id).toBe('ping-external')
    expect(pingExtGuide?.command).toBe('ping 8.8.8.8')
    expect(pingExtGuide?.normalSample).toContain('8.8.8.8')

    const spoolerRestart = findCommandGuide('net stop spooler && net start spooler', 'net-spooler-restart')
    expect(spoolerRestart?.id).toBe('net-spooler-restart')
    expect(spoolerRestart?.shell).toBe('CMD')
    expect(spoolerRestart?.privilege).toBe('Administrador')
    expect(spoolerRestart?.command).toContain('net stop spooler')

    const audioRestart = findCommandGuide('net stop audiosrv && net start audiosrv', 'net-audiosrv-restart')
    expect(audioRestart?.id).toBe('net-audiosrv-restart')
    expect(audioRestart?.shell).toBe('CMD')
    expect(audioRestart?.privilege).toBe('Administrador')
    expect(audioRestart?.summary).toMatch(/[Áá]udio/i)

    const dhcpFinding = flowById.get('rede')!.nodes.dhcp
    if (!dhcpFinding || isQuestion(dhcpFinding)) throw Error('Esperado resultado em rede.dhcp')
    const dhcpGuides = solutionBeginnerGuides(dhcpFinding, findCommandGuide(dhcpFinding.command))
    expect(dhcpGuides.map((g) => g.id)).toEqual(
      expect.arrayContaining(['preserve-static-ip', 'adapter-name', 'tcp-ipv4-path']),
    )
    const dhcpTerms = solutionOperationalTerms(dhcpFinding).map((t) => t.term)
    expect(dhcpTerms).toEqual(expect.arrayContaining(['SSID', 'Ponto de parede', 'Endereço físico / MAC']))

    const travadaFinding = flowById.get('impressora')!.nodes.travada
    if (!travadaFinding || isQuestion(travadaFinding)) throw Error('Esperado resultado em impressora.travada')
    const spoolerGuides = solutionBeginnerGuides(
      travadaFinding,
      findCommandGuide(travadaFinding.command),
    )
    expect(spoolerGuides.map((g) => g.id)).toEqual(
      expect.arrayContaining(['cmd-admin', 'cmd-and-operator', 'pdf-print-image']),
    )

    expect(sensitiveCommandWarning('ipconfig /renew "Ethernet"')?.severity).toBe('warn')
    expect(sensitiveCommandWarning('net stop spooler && net start spooler')?.severity).toBe('danger')
    expect(sensitiveCommandWarning('ipconfig')).toBeUndefined()

    const gpupdateGuide = findCommandGuide('gpupdate /force')
    expect(gpupdateGuide?.privilege).toBe('Depende da política')
    expect(commandCopyWarning('gpupdate /force', gpupdateGuide)?.severity).toBe('warn')
    expect(commandCopyWarning('sfc /scannow', findCommandGuide('sfc /scannow'))?.severity).toBe('warn')
    expect(commandCopyWarning('ipconfig', findCommandGuide('ipconfig'))).toBeUndefined()

    const newBasicTerms = extractOperationalTerms(
      'SSID UEFI N1 N2 Firewall WAN Ping Bluetooth Backup Administrador',
      20,
    ).map((t) => t.term)
    expect(newBasicTerms).toEqual(
      expect.arrayContaining([
        'SSID',
        'UEFI',
        'N1 / N2',
        'Firewall',
        'WAN',
        'Ping',
        'Bluetooth',
        'Backup',
        'Administrador',
      ]),
    )

    const ipQuestion = flowById.get('rede')!.nodes.ip
    expect(ipQuestion && isQuestion(ipQuestion) && ipQuestion.fallback?.steps.length).toBeGreaterThanOrEqual(2)

    // Novos termos operacionais inline para Modo iniciante (soluções e exemplos)
    const loginBloqueio = flowById.get('login')!.nodes.bloqueio
    if (!loginBloqueio || isQuestion(loginBloqueio)) throw Error('Esperado resultado em login.bloqueio')
    expect(solutionOperationalTerms(loginBloqueio).map((t) => t.term)).toContain('SSPR')

    const energiaBoot = flowById.get('energia')!.nodes.boot
    if (!energiaBoot || isQuestion(energiaBoot)) throw Error('Esperado resultado em energia.boot')
    expect(solutionOperationalTerms(energiaBoot).map((t) => t.term)).toEqual(
      expect.arrayContaining(['BIOS / TPM', 'Docks USB']),
    )

    const slowTerms = extractOperationalTerms(
      'ERP demora, disco HDD vs SSD e Tempo médio de resposta alto',
    ).map((t) => t.term)
    expect(slowTerms).toEqual(expect.arrayContaining(['ERP', 'HDD', 'SSD', 'Tempo médio de resposta']))

    const evTerms = extractOperationalTerms(
      'Analise o timestamp no PowerShell, ignore DCOM 10016 e compare log System e log Application',
    ).map((t) => t.term)
    expect(evTerms).toEqual(
      expect.arrayContaining(['Timestamp', 'DCOM 10016', 'System / Application', 'PowerShell']),
    )

    const procedureTerms = extractOperationalTerms(
      'FQDN APIPA ICMP WSD EWS Pull Print PDC Emulator badPwdCount sAMAccountName PST OST OWA',
      20,
    ).map((t) => t.term)
    expect(procedureTerms).toEqual(
      expect.arrayContaining([
        'DHCP / APIPA',
        'WSD vs. TCP/IP',
        'FQDN',
        'ICMP',
        'EWS',
        'Pull Print',
        'PDC Emulator',
        'badPwdCount',
        'sAMAccountName',
        'PST / OST',
        'OWA',
      ]),
    )
  })

  it('mantém integridade do Atlas Visual de Componentes Físicos', () => {
    expect(hardwareAtlas.length).toBeGreaterThanOrEqual(11)
    const ids = new Set<string>()
    for (const card of hardwareAtlas) {
      expect(ids.has(card.id), 'ID duplicado no Atlas: ' + card.id).toBe(false)
      ids.add(card.id)
      expect(validVisuals.has(card.visual), 'Visual inválido: ' + card.visual).toBe(true)
      expect(card.howToSpot.length).toBeGreaterThanOrEqual(3)
      expect(card.doNotConfuse.length).toBeGreaterThan(20)
      expect(card.safety.length).toBeGreaterThan(20)
      for (const fid of card.relatedFlows) {
        expect(flowById.has(fid), `Roteiro inexistente ${fid} em ${card.id}`).toBe(true)
      }
    }
  })

  it('valida 75 situações de treino distribuídas nos 3 níveis e 18 simulações corporativas multi-etapa', () => {
    expect(trainingCases.length).toBeGreaterThanOrEqual(75)
    const caseIds = new Set<string>()
    const byLevel = [0, 0, 0]
    for (const c of trainingCases) {
      expect(caseIds.has(c.id), 'ID duplicado no treino: ' + c.id).toBe(false)
      caseIds.add(c.id)
      byLevel[c.level] = (byLevel[c.level] ?? 0) + 1
      expect(c.answers.length).toBe(3)
      expect(c.correct).toBeGreaterThanOrEqual(0)
      expect(c.correct).toBeLessThan(3)
      if (c.visual) expect(validVisuals.has(c.visual), 'Visual inválido: ' + c.visual).toBe(true)
      if (c.relatedFlowId) expect(flowById.has(c.relatedFlowId), 'Flow inválido: ' + c.relatedFlowId).toBe(true)
    }
    expect(byLevel[0]).toBeGreaterThanOrEqual(25)
    expect(byLevel[1]).toBeGreaterThanOrEqual(25)
    expect(byLevel[2]).toBeGreaterThanOrEqual(25)

    expect(allCorporateSimulations.length).toBeGreaterThanOrEqual(18)
    const simIds = new Set<string>()
    for (const sim of allCorporateSimulations) {
      expect(simIds.has(sim.id), 'Simulação duplicada: ' + sim.id).toBe(false)
      simIds.add(sim.id)
      expect(flowById.has(sim.relatedFlowId), 'Flow inválido na simulação: ' + sim.relatedFlowId).toBe(true)
      expect(sim.steps.length).toBeGreaterThanOrEqual(4)
      expect(sim.takeaways.length).toBeGreaterThanOrEqual(3)
      for (const st of sim.steps) {
        expect(st.choices.length).toBe(3)
        const qualities = new Set(st.choices.map((ch) => ch.quality))
        expect(qualities.has('best'), `${sim.id}.${st.id}`).toBe(true)
        expect(qualities.has('partial'), `${sim.id}.${st.id}`).toBe(true)
        expect(qualities.has('risky'), `${sim.id}.${st.id}`).toBe(true)
        if (st.visual) expect(validVisuals.has(st.visual), 'Visual inválido: ' + st.visual).toBe(true)
      }
    }
  })
})
