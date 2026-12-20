import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Briefcase, CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react'
import { type CorporateSimulation, type SimulationDimension } from './simulations'
import { allCorporateSimulations } from './allSimulations'
import { flowSummaryById, type FlowSummary } from '../catalogIndex'
import VisualGuide from '../VisualGuide'

const dimensionLabels: Record<SimulationDimension, string> = {
  triagem: 'Triagem e evidências',
  seguranca: 'Segurança e postura',
  resolucao: 'Resolução e escalonamento',
}

const qualityLabels = {
  best: 'Conduta recomendada',
  partial: 'Aceitável com ressalvas',
  risky: 'Arriscada / inadequada',
} as const

export default function Simulator({ startFlow }: { startFlow?: (f: FlowSummary) => void }) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [levelFilter, setLevelFilter] = useState<'Todos' | 'Iniciante' | 'Intermediário' | 'Avançado'>('Todos')
  const [stepIdx, setStepIdx] = useState(0)
  const [picks, setPicks] = useState<number[]>([])
  const [completed, setCompleted] = useState<Record<string, number>>({})
  const heading = useRef<HTMLHeadingElement>(null)
  const feedbackRef = useRef<HTMLDivElement>(null)

  const sim: CorporateSimulation | undefined = allCorporateSimulations.find((s) => s.id === selectedId)
  const currentStep = sim?.steps[stepIdx]
  const answered = picks.length > stepIdx
  const chosen = answered && currentStep ? currentStep.choices[picks[stepIdx]] : undefined

  useEffect(() => {
    if (!sim) return
    if (answered) feedbackRef.current?.focus()
    else heading.current?.focus()
  }, [sim, stepIdx, answered])

  function startSim(id: string) {
    setSelectedId(id)
    setStepIdx(0)
    setPicks([])
    window.scrollTo(0, 0)
  }

  function advance() {
    if (!sim) return
    const next = stepIdx + 1
    if (next >= sim.steps.length) {
      const totals = scoreSimulation(sim, picks)
      const pct = Math.round((100 * totals.earned) / Math.max(1, totals.max))
      setCompleted((prev) => ({ ...prev, [sim.id]: Math.max(prev[sim.id] ?? 0, pct) }))
    }
    setStepIdx(next)
    window.scrollTo(0, 0)
  }

  const filtered = allCorporateSimulations.filter(
    (s) => levelFilter === 'Todos' || s.level === levelFilter,
  )

  if (!sim) {
    return (
      <>
        <div className="pills pills-spaced" role="group" aria-label="Filtrar simulações por nível">
          {(['Todos', 'Iniciante', 'Intermediário', 'Avançado'] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              aria-pressed={levelFilter === lv}
              onClick={() => setLevelFilter(lv)}
            >
              {lv}
            </button>
          ))}
        </div>
        {filtered.map((s) => (
          <button
            key={s.id}
            type="button"
            className="panel training sim-card"
            onClick={() => startSim(s.id)}
          >
            <div className="sim-card-body">
              <div className="sim-meta">
                <span className="badge">{s.level}</span>
                <span className="badge">{s.sector}</span>
                <span className="badge">{s.channel}</span>
                {completed[s.id] !== undefined && (
                  <span className="badge" data-state={completed[s.id] >= 75 ? 'ok' : undefined}>
                    Melhor: {completed[s.id]}%
                  </span>
                )}
              </div>
              <strong>{s.title}</strong>
              <span>{s.summary}</span>
            </div>
            <ArrowRight aria-hidden="true" />
          </button>
        ))}
      </>
    )
  }

  if (!currentStep) {
    const summary = scoreSimulation(sim, picks)
    const pct = Math.round((100 * summary.earned) / Math.max(1, summary.max))
    const related = flowSummaryById.get(sim.relatedFlowId)
    return (
      <div className="panel">
        <div className="case-meta">
          <span>
            Simulação concluída · {sim.level} · {sim.sector}
          </span>
        </div>
        <h2 ref={heading} tabIndex={-1}>
          {pct}% de desempenho em “{sim.title}”
        </h2>
        <p>
          Avaliação consolidada do atendimento simulado para {sim.requester} ({sim.channel}).
        </p>

        <div className="sim-scores">
          {(['triagem', 'seguranca', 'resolucao'] as const).map((dim) => {
            const dimPct = Math.round((100 * summary.byDim[dim]) / Math.max(1, summary.maxByDim[dim]))
            return (
              <div key={dim} className="entry">
                <div className="row">
                  <span>{dimensionLabels[dim]}</span>
                  <b>
                    {summary.byDim[dim]}/{summary.maxByDim[dim]} ({dimPct}%)
                  </b>
                </div>
                <div className="score-bar" aria-hidden="true">
                  <span style={{ width: dimPct + '%' }} data-state={dimPct >= 75 ? 'ok' : dimPct >= 50 ? 'mid' : 'wrong'} />
                </div>
              </div>
            )
          })}
        </div>

        <h3>
          <CheckCircle2 />
          Lições-chave deste atendimento
        </h3>
        <ul className="plain-list">
          {sim.takeaways.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        <h3>Revisão das etapas</h3>
        {sim.steps.map((st, idx) => {
          const picked = st.choices[picks[idx]]
          const best = st.choices.find((c) => c.quality === 'best')
          return (
            <div className="entry" key={st.id}>
              <div className="error-head">
                <span className="small">{st.stage}</span>
                <span
                  className="badge"
                  data-state={
                    picked?.quality === 'best'
                      ? 'ok'
                      : picked?.quality === 'risky'
                        ? 'wrong'
                        : undefined
                  }
                >
                  {picked ? qualityLabels[picked.quality] : ''}
                </span>
              </div>
              <p className="error-summary">Sua decisão: {picked?.label}</p>
              {picked?.quality !== 'best' && best && (
                <p className="small">
                  <b>Conduta recomendada:</b> {best.label} — {best.coaching}
                </p>
              )}
            </div>
          )
        })}

        <div className="actions">
          <button type="button" className="primary" onClick={() => startSim(sim.id)}>
            <RotateCcw />
            Refazer simulação
          </button>
          {related && startFlow && (
            <button type="button" className="secondary" onClick={() => startFlow(related)}>
              Abrir roteiro: {related.title}
              <ArrowRight />
            </button>
          )}
          <button type="button" className="link" onClick={() => setSelectedId(null)}>
            Voltar às simulações
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="panel">
      <div
        className="progress"
        style={{ gridTemplateColumns: 'repeat(' + sim.steps.length + ', minmax(0, 1fr))' }}
        aria-hidden="true"
      >
        {sim.steps.map((st, idx) => (
          <span key={st.id} className={idx < picks.length ? 'reached' : ''} />
        ))}
      </div>
      <div className="case-meta">
        <span>
          Etapa {stepIdx + 1} de {sim.steps.length} · {currentStep.stage} · {sim.level} · {sim.sector}
        </span>
        <span className="badge">{sim.channel}</span>
      </div>

      {stepIdx === 0 && (
        <div className="hint">
          <div>
            <b>
              <Briefcase /> Chamado simulado — {sim.requester} ({sim.sector})
            </b>
            <p>{sim.briefing}</p>
          </div>
        </div>
      )}

      <h2 ref={heading} tabIndex={-1}>
        {currentStep.situation}
      </h2>

      {currentStep.evidence && <pre className="sim-evidence">{currentStep.evidence}</pre>}
      {currentStep.visual && <VisualGuide id={currentStep.visual} compact />}

      {currentStep.choices.map((c, idx) => {
        const isPicked = answered && picks[stepIdx] === idx
        const state = !answered
          ? undefined
          : c.quality === 'best'
            ? 'ok'
            : isPicked && c.quality === 'risky'
              ? 'wrong'
              : undefined
        return (
          <div className="case" key={c.label}>
            <button
              type="button"
              className="secondary"
              data-state={state}
              disabled={answered}
              aria-pressed={isPicked}
              onClick={() => setPicks([...picks, idx])}
            >
              {c.label}
            </button>
          </div>
        )
      })}

      {answered && chosen && (
        <div
          ref={feedbackRef}
          tabIndex={-1}
          className={'sim-feedback ' + chosen.quality}
          role="status"
        >
          <div className="error-head">
            <ShieldCheck aria-hidden="true" />
            <b>{qualityLabels[chosen.quality]}</b>
          </div>
          <p>{chosen.response}</p>
          {chosen.evidence && <pre className="sim-evidence">{chosen.evidence}</pre>}
          <p className="small">
            <b>Avaliação técnica:</b> {chosen.coaching}
          </p>
          <button type="button" className="primary mt-sm" onClick={advance}>
            {stepIdx === sim.steps.length - 1 ? 'Ver debriefing final' : 'Avançar atendimento'}
          </button>
        </div>
      )}

      <div className="mt-md">
        <button type="button" className="link" onClick={() => setSelectedId(null)}>
          Escolher outra simulação
        </button>
      </div>
    </div>
  )
}

function scoreSimulation(sim: CorporateSimulation, picks: number[]) {
  const byDim: Record<SimulationDimension, number> = { triagem: 0, seguranca: 0, resolucao: 0 }
  const maxByDim: Record<SimulationDimension, number> = { triagem: 0, seguranca: 0, resolucao: 0 }
  for (const [idx, step] of sim.steps.entries()) {
    const picked = step.choices[picks[idx]]
    for (const dim of ['triagem', 'seguranca', 'resolucao'] as const) {
      maxByDim[dim] += Math.max(...step.choices.map((c) => c.points[dim]))
      if (picked) byDim[dim] += picked.points[dim]
    }
  }
  const earned = byDim.triagem + byDim.seguranca + byDim.resolucao
  const max = maxByDim.triagem + maxByDim.seguranca + maxByDim.resolucao
  return { byDim, maxByDim, earned, max }
}
