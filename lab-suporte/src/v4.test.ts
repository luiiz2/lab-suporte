import { describe, expect, it } from 'vitest'
import { flows, flowById } from './flows'
import { procedures, procedureSpecialties } from './procedures/data'
import { vendorProfiles } from './vendorMatrix'
import { commandGuideById, findCommandGuide, type CommandId } from './commandGuides'
import { commandCopyWarning, sensitiveCommandWarning } from './beginnerGuides'
import { commands } from './library'
import { allCorporateSimulations } from './training/allSimulations'
import { visualIds } from './visuals/types'

function assertCommandSemanticCompatibility(label: string, rawCmd: string, commandId?: CommandId) {
  const cmd = rawCmd.trim()
  expect(cmd, label).not.toMatch(/rm\s+-rf|chmod\s+777|ipconfig\s+\/release/i)
  if (/Test-NetConnection\b/i.test(cmd)) {
    expect(
      !(/-Port\b/i.test(cmd) && /-TraceRoute\b/i.test(cmd)),
      `${label}: Test-NetConnection não aceita -Port e -TraceRoute juntos (${cmd})`,
    ).toBe(true)
  }
  const guide = findCommandGuide(cmd, commandId)
  expect(guide, `${label}: guia ausente para "${cmd}" (commandId=${commandId ?? 'auto'})`).toBeDefined()
  expect(
    guide!.match.test(cmd),
    `${label}: regex do guia ${guide!.id} não casa "${cmd}"`,
  ).toBe(true)
  if (/LogName\s*=\s*'Security'/i.test(cmd)) {
    expect(guide!.privilege, `${label}: ${cmd}`).toBe('Administrador')
    expect(
      /(?:Security|4740)/i.test(guide!.command + ' ' + guide!.summary),
      `${label}: guia ${guide!.id} incompatível com LogName='Security'`,
    ).toBe(true)
    expect(commandCopyWarning(cmd, guide)?.severity, `${label}: alerta de Security`).toBe('warn')
  }
  if (/^DISM(?:\.exe)?\b/i.test(cmd)) {
    expect(
      /^DISM\b/i.test(guide!.command),
      `${label}: guia ${guide!.id} (${guide!.command}) incompatível com DISM`,
    ).toBe(true)
    if (/\/StartComponentCleanup\b/i.test(cmd)) {
      expect(guide!.id, `${label}: StartComponentCleanup`).toBe('dism-startcomponentcleanup')
    } else if (/\/ScanHealth\b/i.test(cmd)) {
      expect(guide!.id, `${label}: ScanHealth`).toBe('dism-scanhealth')
    } else if (/\/RestoreHealth\b/i.test(cmd)) {
      expect(guide!.id, `${label}: RestoreHealth`).toBe('dism-restorehealth')
    }
    expect(commandCopyWarning(cmd, guide)?.severity, `${label}: alerta DISM`).toBe('warn')
  }
  if (/^sfc\b/i.test(cmd)) {
    expect(guide!.id, `${label}: SFC`).toBe('sfc-dism')
    expect(commandCopyWarning(cmd, guide)?.severity, `${label}: alerta SFC`).toBe('warn')
  }
  if (/^Test-NetConnection\b/i.test(cmd)) {
    if (/-Port\s+445\b/i.test(cmd)) {
      expect(guide!.command, `${label}: SMB 445 não deve usar guia 443`).toContain('445')
      expect(guide!.command).not.toContain('443')
    }
    if (/-Port\s+9100\b/i.test(cmd)) {
      expect(guide!.command, `${label}: guia deve referenciar porta 9100`).toContain('9100')
    }
    if (/-TraceRoute\b/i.test(cmd)) {
      expect(guide!.command, `${label}: TraceRoute sem -Port`).toContain('-TraceRoute')
      expect(guide!.command).not.toContain('-Port')
    }
  }
  if (/\bjournalctl\b.*--vacuum-/i.test(cmd)) {
    expect(guide!.privilege, `${label}: journalctl vacuum exige Administrador`).toBe('Administrador')
    expect(commandCopyWarning(cmd, guide)?.severity, `${label}: alerta danger vacuum`).toBe('danger')
  }
  if (cmd === 'journalctl --disk-usage') {
    expect(guide!.id, `${label}: --disk-usage não deve apontar para vacuum`).toBe(
      'linux-journalctl-disk-usage',
    )
  }
  if (/\bsudo\s+/i.test(cmd)) {
    expect(
      guide!.privilege,
      `${label}: comando com sudo (${cmd}) exige guia Administrador`,
    ).toBe('Administrador')
  }
  if (cmd === 'systemctl --failed') {
    expect(guide!.id, `${label}: ${cmd}`).toBe('linux-systemctl-failed')
  }
}

const validVisuals = new Set<string>(visualIds)

describe('v4.0 — Expansão profissional', () => {
  it('cobre todos os novos domínios N2, AD, M365, Infra, Multi-fabricante e Linux com 150 roteiros', () => {
    expect(flows.length).toBeGreaterThanOrEqual(150)
    const platforms = new Set(flows.map((f) => f.platform ?? 'Windows'))
    expect(platforms.has('Windows')).toBe(true)
    expect(platforms.has('Linux')).toBe(true)
    expect(platforms.has('Rede/Infra')).toBe(true)
    expect(platforms.has('Nuvem/M365')).toBe(true)
    expect(platforms.has('Multiplataforma')).toBe(true)
    expect(flows.filter((f) => f.tier === 'N2').length).toBeGreaterThanOrEqual(40)
  })

  it('valida Biblioteca de Procedimentos com 42 SOPs distribuídos em 7 especialidades', () => {
    expect(procedures.length).toBeGreaterThanOrEqual(42)
    const ids = new Set<string>()
    const bySpecialty = new Map<string, number>()
    for (const p of procedures) {
      expect(ids.has(p.id), 'Procedimento duplicado: ' + p.id).toBe(false)
      ids.add(p.id)
      bySpecialty.set(p.specialty, (bySpecialty.get(p.specialty) ?? 0) + 1)
      expect(p.prerequisites.length, p.id).toBeGreaterThanOrEqual(2)
      expect(p.steps.length, p.id).toBeGreaterThanOrEqual(5)
      expect(p.validation.length, p.id).toBeGreaterThanOrEqual(2)
      expect(p.rollback.length, p.id).toBeGreaterThanOrEqual(2)
      expect(p.relatedFlows.length, p.id).toBeGreaterThanOrEqual(1)
      for (const fid of p.relatedFlows) {
        expect(flowById.has(fid), `Roteiro ausente ${fid} no procedimento ${p.id}`).toBe(true)
      }
      for (const st of p.steps) {
        if (st.command) {
          expect(
            st.commandId,
            `commandId ausente no procedimento ${p.id}: ${st.command}`,
          ).toBeTruthy()
          const guide = commandGuideById.get(st.commandId!)
          expect(
            guide,
            `commandId inválido (${st.commandId}) no procedimento ${p.id}: ${st.command}`,
          ).toBeDefined()
          expect(
            findCommandGuide(st.command, st.commandId),
            `findCommandGuide retornou guia diferente de ${guide!.id} no procedimento ${p.id}: ${st.command}`,
          ).toBe(guide)
          assertCommandSemanticCompatibility(`procedimento ${p.id}`, st.command, st.commandId)
        }
      }
    }
    const vpn = procedures.find((x) => x.id === 'redes-vpn-split-tunnel-rotas')!
    expect(vpn.steps[3]?.commandId).toBe('test-netconnection-smb-445')
    expect(vpn.steps[4]?.commandId).toBe('test-netconnection-traceroute')

    const disk = procedures.find((x) => x.id === 'linux-lentidao-espaco-disco')!
    expect(disk.summary).not.toMatch(/\brevers[ií]ve/i)
    expect(disk.summary).toMatch(/irrevers[ií]vel/i)
    expect(disk.rollback.join(' ')).toMatch(/irrevers[ií]vel/i)
    expect(disk.steps[3]?.commandId).toBe('linux-journalctl-disk-usage')
    expect(disk.steps[4]?.commandId).toBe('linux-journalctl-vacuum')
    expect(commandCopyWarning(disk.steps[4]?.command)?.severity).toBe('danger')

    const sysd = procedures.find((x) => x.id === 'linux-diagnostico-systemd-journalctl')!
    expect(sysd.risk).toBe('Moderado')
    expect(sysd.steps[2]?.commandId).toBe('linux-journalctl-unit-since')
    expect(sysd.steps[3]?.commandId).toBe('linux-journalctl-err')
    expect(sysd.steps[2]?.commandId).not.toBe(sysd.steps[3]?.commandId)
    expect(sysd.steps[4]?.command).toMatch(/sudo systemctl restart/i)
    expect(sensitiveCommandWarning(sysd.steps[4]?.command)?.severity).toBe('warn')

    const prn = procedures.find((x) => x.id === 'hw-impressora-porta-wsd-tcpip-spooler')!
    expect(prn.risk).toBe('Moderado')

    for (const spec of procedureSpecialties.filter((s) => s !== 'Todas')) {
      expect(bySpecialty.get(spec) ?? 0, spec).toBeGreaterThanOrEqual(6)
    }
  })

  it('valida compatibilidade semântica de comandos em todos os 150 roteiros, biblioteca e alertas unificados', () => {
    for (const flow of flows) {
      for (const [nodeId, node] of Object.entries(flow.nodes)) {
        if (node.command) {
          assertCommandSemanticCompatibility(`fluxo ${flow.id}.${nodeId}`, node.command, node.commandId)
        }
      }
    }
    for (const [, cmd] of commands) {
      assertCommandSemanticCompatibility(`library`, cmd)
    }
    expect(commandCopyWarning('sfc /scannow')?.severity).toBe('warn')
    expect(commandCopyWarning('DISM /Online /Cleanup-Image /RestoreHealth')?.severity).toBe('warn')
    expect(commandCopyWarning('net stop spooler && net start spooler')?.severity).toBe('danger')
    expect(commandCopyWarning('sudo systemctl restart cups')?.severity).toBe('warn')
    expect(commandCopyWarning('sudo journalctl --vacuum-time=14d')?.severity).toBe('danger')
    expect(
      commandCopyWarning("Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4740}")?.message,
    ).toMatch(/Event Log Readers/i)
    expect(commandCopyWarning('gpupdate /force')?.severity).toBe('warn')
    expect(commandCopyWarning('ipconfig /renew "Ethernet"')?.severity).toBe('warn')
  })

  it('valida Matriz Multi-fabricante (computadores e impressoras)', () => {
    expect(vendorProfiles.length).toBeGreaterThanOrEqual(10)
    expect(vendorProfiles.filter((v) => v.kind === 'Computadores').length).toBeGreaterThanOrEqual(5)
    expect(vendorProfiles.filter((v) => v.kind === 'Impressoras').length).toBeGreaterThanOrEqual(5)
    for (const v of vendorProfiles) {
      expect(v.biosKey.trim().length, v.id).toBeGreaterThan(2)
      expect(v.diagnostics.trim().length, v.id).toBeGreaterThan(5)
      expect(v.ledPatterns.length, v.id).toBeGreaterThanOrEqual(2)
      expect(v.notes.length, v.id).toBeGreaterThanOrEqual(2)
    }
  })

  it('valida todas as 18 simulações corporativas (N1 + N2)', () => {
    expect(allCorporateSimulations.length).toBeGreaterThanOrEqual(18)
    const ids = new Set<string>()
    for (const sim of allCorporateSimulations) {
      expect(ids.has(sim.id), 'Simulação duplicada: ' + sim.id).toBe(false)
      ids.add(sim.id)
      expect(flowById.has(sim.relatedFlowId), sim.id).toBe(true)
      expect(sim.steps.length, sim.id).toBeGreaterThanOrEqual(4)
      for (const st of sim.steps) {
        if (st.visual) expect(validVisuals.has(st.visual), st.visual).toBe(true)
        const quals = new Set(st.choices.map((c) => c.quality))
        expect(quals.has('best') && quals.has('partial') && quals.has('risky'), sim.id + '.' + st.id).toBe(true)
      }
    }
  })
})
