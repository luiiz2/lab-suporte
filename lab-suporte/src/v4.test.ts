import { describe, expect, it } from 'vitest'
import { flows, flowById } from './flows'
import { procedures, procedureSpecialties } from './procedures/data'
import { vendorProfiles } from './vendorMatrix'
import { commandGuideById, findCommandGuide } from './commandGuides'
import { sensitiveCommandWarning } from './beginnerGuides'
import { allCorporateSimulations } from './training/allSimulations'
import { visualIds } from './visuals/types'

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
          const cmd = st.command.trim()
          expect(st.command, p.id).not.toMatch(/rm\s+-rf|chmod\s+777|ipconfig\s+\/release/i)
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
            guide!.match.test(cmd),
            `Regex do guia ${guide!.id} não corresponde ao comando no procedimento ${p.id}: ${st.command}`,
          ).toBe(true)
          expect(
            findCommandGuide(st.command, st.commandId),
            `findCommandGuide retornou guia diferente de ${guide!.id} no procedimento ${p.id}: ${st.command}`,
          ).toBe(guide)
          if (/LogName='Security'/i.test(cmd)) {
            expect(guide!.privilege, `${p.id}: ${st.command}`).toBe('Administrador')
            expect(
              /(?:Security|4740)/i.test(guide!.command + ' ' + guide!.summary),
              `${p.id}: guia ${guide!.id} incompatível com LogName='Security'`,
            ).toBe(true)
          }
          if (/^DISM(?:\.exe)?\b/i.test(cmd)) {
            expect(
              /^DISM\b/i.test(guide!.command),
              `${p.id}: guia ${guide!.id} (${guide!.command}) incompatível com DISM`,
            ).toBe(true)
          }
          if (/-Port\s+9100\b/i.test(cmd)) {
            expect(
              guide!.command.includes('9100'),
              `${p.id}: guia ${guide!.id} (${guide!.command}) deve referenciar porta 9100`,
            ).toBe(true)
          }
          if (/\bsudo\s+/i.test(cmd)) {
            expect(
              guide!.privilege,
              `${p.id}: comando com sudo (${st.command}) exige guia Administrador`,
            ).toBe('Administrador')
          }
          if (cmd === 'systemctl --failed') {
            expect(guide!.id, `${p.id}: ${st.command}`).toBe('linux-systemctl-failed')
          }
        }
      }
    }
    const sysd = procedures.find((x) => x.id === 'linux-diagnostico-systemd-journalctl')!
    expect(sysd.risk).toBe('Moderado')
    expect(sysd.steps[2].commandId).toBe('linux-journalctl-unit-since')
    expect(sysd.steps[3].commandId).toBe('linux-journalctl-err')
    expect(sysd.steps[2].commandId).not.toBe(sysd.steps[3].commandId)
    expect(sysd.steps[4].command).toMatch(/sudo systemctl restart/i)
    expect(sensitiveCommandWarning(sysd.steps[4].command)?.severity).toBe('warn')

    const prn = procedures.find((x) => x.id === 'hw-impressora-porta-wsd-tcpip-spooler')!
    expect(prn.risk).toBe('Moderado')

    for (const spec of procedureSpecialties.filter((s) => s !== 'Todas')) {
      expect(bySpecialty.get(spec) ?? 0, spec).toBeGreaterThanOrEqual(6)
    }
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
