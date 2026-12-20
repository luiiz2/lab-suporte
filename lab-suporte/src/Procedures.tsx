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
} from 'lucide-react'
import {
  procedures,
  procedureSpecialties,
  type Procedure,
  type ProcedureSpecialty,
} from './procedures/data'
import { flowSummaryById, type FlowSummary } from './catalogIndex'
import { matchNormalized, normalize, queryWords } from './tickets'
import { CopyButton, SearchBox } from './shared'
import CommandInterpreter from './CommandInterpreter'
import type { Data } from './storage'

const normalizedProcedures = procedures.map((p) =>
  normalize(
    [
      p.title,
      p.specialty,
      p.tier,
      p.platform,
      p.privilege,
      p.risk,
      p.summary,
      ...p.prerequisites,
      ...p.steps.flatMap((s) => [s.title, s.detail, s.command ?? '']),
      ...p.validation,
      ...p.rollback,
    ].join(' '),
  ),
)

export default function Procedures({
  db,
  commit,
  initial = '',
  startFlow,
}: {
  db: Data
  commit: (d: Data) => boolean
  initial?: string
  startFlow: (f: FlowSummary) => void
}) {
  const [term, setTerm] = useState(initial)
  const [specialty, setSpecialty] = useState<ProcedureSpecialty>('Todas')
  const [tier, setTier] = useState<'Todos' | 'N1' | 'N2'>('Todos')
  const [activeStep, setActiveStep] = useState(0)
  const [openId, setOpenId] = useState<string | null>(null)

  const words = useMemo(() => queryWords(term), [term])

  const filtered = useMemo(
    () =>
      procedures.filter(
        (p, idx) =>
          (specialty === 'Todas' || p.specialty === specialty) &&
          (tier === 'Todos' || p.tier === tier) &&
          (!words.length || matchNormalized(normalizedProcedures[idx], words)),
      ),
    [specialty, tier, words],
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
    commit({
      ...db,
      checks: checked ? [...db.checks, key] : db.checks.filter((k) => k !== key),
    })
  }

  function clearProcedure(proc: Procedure) {
    const prefix = 'proc-' + proc.id + '-'
    commit({
      ...db,
      checks: db.checks.filter((k) => !k.startsWith(prefix)),
    })
  }

  return (
    <>
      <h1>Biblioteca de procedimentos</h1>
      <p className="small">As marcações ficam só nesta sessão.</p>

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
                onClick={() => setTier(lv)}
              >
                {lv === 'Todos' ? 'Todos os níveis' : 'Nível ' + lv}
              </button>
            ))}
          </div>
        </details>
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
                setTier('Todos')
              }}
            >
              Limpar filtros
            </button>
          </div>
        )}

        {filtered.map((proc) => {
          const isOpen = openId === proc.id
          const doneCount = proc.steps.filter((_, j) =>
            db.checks.includes('proc-' + proc.id + '-' + j),
          ).length
          return (
            <article key={proc.id} className="proc-card">
              <button
                type="button"
                className="proc-toggle"
                aria-expanded={isOpen}
                onClick={() => {
                  setOpenId(isOpen ? null : proc.id)
                  const next = proc.steps.findIndex((_, j) => !db.checks.includes('proc-' + proc.id + '-' + j))
                  setActiveStep(Math.max(0, next))
                }}
              >
                <div className="proc-head-main">
                  <div className="sim-meta">
                    {isOpen && <span className="badge">{proc.specialty}</span>}
                    <span className="badge" data-state={proc.tier === 'N2' ? 'wrong' : 'ok'}>
                      {proc.tier}
                    </span>
                    {isOpen && <span className="badge">{proc.platform}</span>}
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
                  {isOpen && <span>{proc.summary}</span>}
                </div>
                <ChevronDown className={isOpen ? 'rotated' : ''} aria-hidden="true" />
              </button>

              {isOpen && (
                <div className="proc-body">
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
                      const checked = db.checks.includes('proc-' + proc.id + '-' + idx)
                      const reference = activeStep === idx ? stepReferences({
                        visual: st.visual,
                        steps: [st.title, st.detail],
                        command: st.command,
                        flowId: proc.platform === 'Linux' ? 'linux_procedure' : proc.id,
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
                                {st.command && (
                                  <>
                                    <div className="command">
                                      <code>{st.command}</code>
                                      <CopyButton text={st.command} />
                                    </div>
                                    <CommandInterpreter command={st.command} />
                                  </>
                                )}
                              </div>
                              {reference && <VisualGuide reference={reference} compact />}
                            </div>
                          )}
                        </div>
                      )
                    })}
                    {doneCount > 0 && (
                      <button
                        type="button"
                        className="link"
                        onClick={() => { clearProcedure(proc); setActiveStep(0) }}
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
