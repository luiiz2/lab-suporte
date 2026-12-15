import { describe, expect, it } from 'vitest'
import { flows, flowById } from './flows'
import { procedures, procedureSpecialties } from './procedures/data'
import { vendorProfiles } from './vendorMatrix'
import { findCommandGuide } from './commandGuides'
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

  it('valida Biblioteca de Procedimentos com 35 SOPs distribuídos em 7 especialidades', () => {
    expect(procedures.length).toBeGreaterThanOrEqual(35)
    const ids = new Set<string>()
    const bySpecialty = new Map<string, number>()
    for (const p of procedures) {
      expect(ids.has(p.id), 'Procedimento duplicado: ' + p.id).toBe(false)
      ids.add(p.id)
      bySpecialty.set(p.specialty, (bySpecialty.get(p.specialty) ?? 0) + 1)
      expect(p.prerequisites.length, p.id).toBeGreaterThanOrEqual(2)
      expect(p.steps.length, p.id).toBeGreaterThanOrEqual(4)
      expect(p.validation.length, p.id).toBeGreaterThanOrEqual(2)
      expect(p.rollback.length, p.id).toBeGreaterThanOrEqual(2)
      expect(p.relatedFlows.length, p.id).toBeGreaterThanOrEqual(1)
      for (const fid of p.relatedFlows) {
        expect(flowById.has(fid), `Roteiro ausente ${fid} no procedimento ${p.id}`).toBe(true)
      }
      for (const st of p.steps) {
        if (st.command) {
          expect(st.command, p.id).not.toMatch(/rm\s+-rf|chmod\s+777|ipconfig\s+\/release/i)
          expect(
            findCommandGuide(st.command),
            `Comando sem guia no procedimento ${p.id}: ${st.command}`,
          ).toBeDefined()
        }
      }
    }
    for (const spec of procedureSpecialties.filter((s) => s !== 'Todas')) {
      expect(bySpecialty.get(spec) ?? 0, spec).toBeGreaterThanOrEqual(5)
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
