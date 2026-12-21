import VisualGuide from './VisualGuide'
import { stepReferences } from './visuals/stepReferences'
import StepText from './StepText'
import './reference.css'
import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BookCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  RotateCcw,
  Shield,
  ShieldAlert,
} from 'lucide-react'
import {
  procedures,
  procedureSpecialties,
  type Procedure,
  type ProcedureSpecialty,
} from './procedures/data'
import { filterAndRankProcedures } from './procedures/search'
import { flowSummaryById, type FlowSummary } from './catalogIndex'
import { CopyButton, SearchBox } from './shared'
import CommandInterpreter from './CommandInterpreter'
import { findCommandGuide } from './commandGuides'
import BeginnerTermsBar from './BeginnerTermsBar'
import { commandCopyWarning, extractOperationalTerms } from './beginnerGuides'

function buildProcedureSummary(proc: Procedure): string {
  const lines = [
    `Procedimento: ${proc.title}`,
    `Nível: ${proc.tier} · Plataforma: ${proc.platform}`,
    '',
    'Etapas concluídas:',
    ...proc.steps.map((st, idx) => `${idx + 1}. ${st.title}`),
  ]
  if (proc.validation.length > 0) {
    lines.push('', 'Confirme o resultado:', ...proc.validation.map((v) => `- ${v}`))
  }
  lines.push('', 'Status: Aguardando validação')
  return lines.join('\n')
}

export default function Procedures({
  checks,
  setChecks,
  beginner = false,
  initial = '',
  startFlow,
  openGlossary,
  openId: controlledOpenId,
  setOpenId: controlledSetOpenId,
  activeStep: controlledActiveStep,
  setActiveStep: controlledSetActiveStep,
}: {
  checks: string[]
  setChecks: (next: string[]) => void
  beginner?: boolean
  initial?: string
  startFlow: (f: FlowSummary) => void
  openGlossary?: () => void
  openId?: string | null
  setOpenId?: (id: string | null) => void
  activeStep?: number
  setActiveStep?: (idx: number) => void
}) {
  const [term, setTerm] = useState(initial)
  const [specialty, setSpecialty] = useState<ProcedureSpecialty>('Todas')
  const [tierOverride, setTierOverride] = useState<{
    beginner: boolean
    value: 'Todos' | 'N1' | 'N2'
  } | null>(null)
  const [localActiveStep, setLocalActiveStep] = useState(0)
  const [localOpenId, setLocalOpenId] = useState<string | null>(null)
  const openId = controlledOpenId !== undefined ? controlledOpenId : localOpenId
  const setOpenId = controlledSetOpenId ?? setLocalOpenId
  const activeStep = controlledActiveStep !== undefined ? controlledActiveStep : localActiveStep
  const setActiveStep = controlledSetActiveStep ?? setLocalActiveStep

  const effectiveOverride = tierOverride?.beginner === beginner ? tierOverride.value : null
  const tier: 'Todos' | 'N1' | 'N2' = effectiveOverride ?? (beginner ? 'N1' : 'Todos')
  const setTierChoice = (value: 'Todos' | 'N1' | 'N2') => setTierOverride({ beginner, value })

  const n2Count = useMemo(() => procedures.filter((p) => p.tier === 'N2').length, [])

  const filtered = useMemo(
    () => filterAndRankProcedures(procedures, term, specialty, tier),
    [term, specialty, tier],
  )

  const specialtyCounts = useMemo(
    () =>
      procedureSpecialties.map((s) =>
        s === 'Todas' ? procedures.length : procedures.filter((p) => p.specialty === s).length,
      ),
    [],
  )

  function toggleStep(proc: Procedure, stepIdx: number, checked: boolean) {
    const key = 'proc-' + proc.id + '-' + stepIdx
    setChecks(checked ? [...checks, key] : checks.filter((k) => k !== key))
  }

  function clearProcedure(proc: Procedure) {
    if (!confirm('Limpar todas as marcações deste procedimento?')) return
    const prefix = 'proc-' + proc.id + '-'
    setChecks(checks.filter((k) => !k.startsWith(prefix)))
    setActiveStep(0)
  }

  return (
    <>
      <h1>Biblioteca de procedimentos</h1>
      <p className="page-subtitle">
        Roteiros prontos para executar quando você já sabe qual tarefa fazer.
      </p>
      <p className="small">
        Procedimentos trazem o passo a passo completo com comandos, validação e rollback; para conferência rápida item a item, use Ferramentas › Checklists. As marcações ficam apenas nesta sessão e os itens N1 aparecem primeiro.
      </p>

      <div className="panel">
        <SearchBox
          value={term}
          onChange={setTerm}
          placeholder="Buscar procedimento ou comando"
        />
        <details className="reference-filters">
          <summary>
            {specialty === 'Todas' && tier === 'Todos'
              ? 'Filtrar por especialidade e nível'
              : [specialty, tier].join(' · ')}
            <ChevronDown />
          </summary>
          <div className="pills pills-spaced mt-sm" role="group" aria-label="Filtrar por especialidade">
            {procedureSpecialties.map((s, i) => (
              <button
                key={s}
                type="button"
                aria-pressed={specialty === s}
                onClick={() => setSpecialty(s)}
              >
                {s}
                <span className="pill-count" aria-hidden="true">
                  {specialtyCounts[i]}
                </span>
              </button>
            ))}
          </div>
          <div className="pills pills-spaced" role="group" aria-label="Filtrar por nível">
            {(['Todos', 'N1', 'N2'] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                aria-pressed={tier === lv}
                onClick={() => setTierChoice(lv)}
              >
                {lv === 'Todos' ? 'Todos os níveis' : 'Nível ' + lv}
              </button>
            ))}
          </div>
        </details>
        {beginner && (
          <div className="tier-legend" role="note">
            <span>
              <b>N1</b>: execução inicial segura · <b>N2</b>: avançado/escalonado (exige validação ou permissão).
            </span>
            {tier === 'N1' ? (
              <button type="button" className="link" onClick={() => setTierChoice('Todos')}>
                Mostrar também N2 (+{n2Count})
              </button>
            ) : (
              <button type="button" className="link" onClick={() => setTierChoice('N1')}>
                Focar em N1
              </button>
            )}
          </div>
        )}
        <p className="small">
          Exibindo {filtered.length} de {procedures.length} procedimentos.
        </p>

        {!filtered.length && (
          <div className="empty">
            <h3>Nenhum procedimento encontrado</h3>
            <button
              type="button"
              className="link"
              onClick={() => {
                setTerm('')
                setSpecialty('Todas')
                setTierChoice('Todos')
              }}
            >
              Limpar filtros
            </button>
          </div>
        )}

        {filtered.map((proc) => {
          const isOpen = openId === proc.id
          const doneCount = proc.steps.filter((_, j) =>
            checks.includes('proc-' + proc.id + '-' + j),
          ).length
          const procTerms = isOpen && beginner
            ? extractOperationalTerms(
                [
                  proc.summary,
                  ...proc.prerequisites,
                  ...proc.steps.flatMap((s) => [s.title, s.detail, s.command ?? '']),
                  ...proc.validation,
                  ...proc.rollback,
                ].join(' '),
                10,
              )
            : []
          return (
            <article key={proc.id} className="proc-card">
              <button
                type="button"
                className="proc-toggle"
                aria-expanded={isOpen}
                onClick={() => {
                  setOpenId(isOpen ? null : proc.id)
                  const next = proc.steps.findIndex((_, j) => !checks.includes('proc-' + proc.id + '-' + j))
                  setActiveStep(Math.max(0, next))
                }}
              >
                <div className="proc-head-main">
                  <div className="sim-meta">
                    {isOpen && <span className="badge">{proc.specialty}</span>}
                    <span className="badge" data-state={proc.tier === 'N2' ? 'wrong' : 'ok'}>
                      {proc.tier}
                    </span>
                    <span className="badge">{proc.platform}</span>
                    <span className="badge">
                      <Clock aria-hidden="true" /> ~{proc.estimatedMin} min
                    </span>
                    {doneCount > 0 && (
                      <span className="badge" data-state="ok">
                        {doneCount}/{proc.steps.length} etapas
                      </span>
                    )}
                  </div>
                  <strong>{proc.title}</strong>
                  <span className={isOpen ? undefined : 'proc-summary-preview'}>{proc.summary}</span>
                </div>
                <ChevronDown className={isOpen ? 'rotated' : ''} aria-hidden="true" />
              </button>

              {isOpen && (
                <div className="proc-body">
                  {beginner && proc.tier === 'N2' && (
                    <div className="sim-advanced-banner" role="note">
                      <ShieldAlert aria-hidden="true" />
                      <span>
                        Procedimento N2 — exige permissão elevada ou validação prévia da equipe de TI antes de executar alterações.
                      </span>
                    </div>
                  )}
                  <div className="sim-meta">
                    <span className="badge">
                      <Shield aria-hidden="true" /> Privilégio: {proc.privilege}
                    </span>
                    <span
                      className="badge"
                      data-state={
                        proc.risk === 'Baixo'
                          ? 'ok'
                          : proc.risk.startsWith('Alto')
                            ? 'wrong'
                            : undefined
                      }
                    >
                      <AlertTriangle aria-hidden="true" /> Risco: {proc.risk}
                    </span>
                  </div>
                  {proc.riskNote && <p className="small">{proc.riskNote}</p>}
                  {beginner && procTerms.length > 0 && (
                    <BeginnerTermsBar
                      scopeKey={proc.id}
                      terms={procTerms}
                      openGlossary={openGlossary}
                    />
                  )}

                  <div className="learn-section">
                    <b>Antes de começar</b>
                    <ul className="plain-list">
                      {proc.prerequisites.map((pre) => (
                        <li key={pre}>{pre}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="learn-section">
                    <b>Etapas ({doneCount}/{proc.steps.length})</b>
                    {proc.steps.map((st, idx) => {
                      const checked = checks.includes('proc-' + proc.id + '-' + idx)
                      const reference = activeStep === idx ? stepReferences({
                        visual: st.visual,
                        steps: [st.title, st.detail],
                        command: st.command,
                        flowId:
                          proc.platform === 'Linux'
                            ? 'linux_procedure'
                            : proc.id === 'hw-integracao-mac-corporativo'
                              ? 'mac_corporativo'
                              : proc.id,
                        nodeId: String(idx),
                      })[0] : undefined
                      return (
                        <div key={st.title} className="proc-step">
                          <div className="step-header">
                            <input
                              type="checkbox"
                              aria-label={'Concluir etapa ' + (idx + 1) + ' · ' + st.title}
                              checked={checked}
                              onChange={(e) => {
                                toggleStep(proc, idx, e.target.checked)
                                if (e.target.checked && activeStep === idx && idx + 1 < proc.steps.length)
                                  setActiveStep(idx + 1)
                              }}
                            />
                            <button
                              type="button"
                              aria-expanded={activeStep === idx}
                              onClick={() => setActiveStep(activeStep === idx ? -1 : idx)}
                            >
                              {idx + 1}. {st.title}
                              <ChevronDown aria-hidden="true" />
                            </button>
                          </div>
                          {activeStep === idx && (
                            <div className="proc-instruction">
                              <div>
                                <p><StepText text={st.detail} /></p>
                                {st.command && (() => {
                                  const stepGuide = findCommandGuide(st.command, st.commandId)
                                  const cmdAlert = commandCopyWarning(st.command, stepGuide)
                                  return (
                                    <>
                                      {cmdAlert && (
                                        <div
                                          className={
                                            cmdAlert.severity === 'danger'
                                              ? 'command-warning command-warning-danger'
                                              : 'command-warning'
                                          }
                                          role="alert"
                                        >
                                          <AlertTriangle aria-hidden="true" />
                                          <div>
                                            <b>{cmdAlert.title}</b>
                                            <p>{cmdAlert.message}</p>
                                          </div>
                                        </div>
                                      )}
                                      <div className="command">
                                        <code>{st.command}</code>
                                        <CopyButton text={st.command} />
                                      </div>
                                      {/<[^>]+>/.test(st.command) && (
                                        <p className="small placeholder-hint">
                                          Não digite os sinais <code>&lt; &gt;</code> — substitua pelo valor real.
                                          {'placeholderHint' in st &&
                                          typeof st.placeholderHint === 'string' &&
                                          st.placeholderHint
                                            ? ' ' + st.placeholderHint
                                            : ''}
                                        </p>
                                      )}
                                      <CommandInterpreter command={st.command} commandId={st.commandId} />
                                    </>
                                  )
                                })()}
                              </div>
                              {reference && <VisualGuide reference={reference} compact />}
                            </div>
                          )}
                        </div>
                      )
                    })}
                    {doneCount === proc.steps.length && (
                      <div className="proc-complete-box" role="status">
                        <span>
                          Todas as {proc.steps.length} etapas concluídas. Confirme o resultado com o usuário e registre no sistema de chamados.
                        </span>
                        <CopyButton
                          text={buildProcedureSummary(proc)}
                          label="Copiar resumo para chamado"
                        />
                      </div>
                    )}
                    {doneCount > 0 && (
                      <button
                        type="button"
                        className="link"
                        onClick={() => clearProcedure(proc)}
                      >
                        <RotateCcw />
                        Limpar marcações deste procedimento
                      </button>
                    )}
                  </div>

                  <div className="verify-box">
                    <CheckCircle2 aria-hidden="true" />
                    <div>
                      <b>Confirme o resultado</b>
                      <ul className="plain-list">
                        {proc.validation.map((v) => (
                          <li key={v}>{v}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="escalate-box">
                    <BookCheck aria-hidden="true" />
                    <div>
                      <b>Se falhar ou precisar desfazer</b>
                      <ul className="plain-list">
                        {proc.rollback.map((rb) => (
                          <li key={rb}>{rb}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {proc.relatedFlows.length > 0 && (
                    <div className="actions">
                      {proc.relatedFlows.map((fid) => {
                        const rel = flowSummaryById.get(fid)
                        if (!rel) return null
                        return (
                          <button
                            key={fid}
                            type="button"
                            className="secondary"
                            onClick={() => startFlow(rel)}
                          >
                            Abrir diagnóstico: {rel.title}
                            <ArrowRight />
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </>
  )
}
