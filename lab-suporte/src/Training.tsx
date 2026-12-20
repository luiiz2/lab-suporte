import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Briefcase, GraduationCap, RotateCcw } from 'lucide-react'
import {
  trainingCases,
  trainingCategories,
  trainingLevels,
  type TrainingCase,
  type TrainingCategory,
} from './training/cases'
import Simulator from './training/Simulator'
import { allCorporateSimulations } from './training/allSimulations'
import VisualGuide from './VisualGuide'
import { flowSummaryById, type FlowSummary } from './catalogIndex'

function InlineText({ text }: { text: string }) {
  if (!text.includes('`')) return <>{text}</>
  const parts = text.split(/`([^`]+)`/g)
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <code className="inline-code" key={i}>
            {part}
          </code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}

export default function Training({ startFlow }: { startFlow?: (f: FlowSummary) => void }) {
  const [mode, setMode] = useState<'quiz' | 'sim'>('quiz')
  const [level, choose] = useState(-1)
  const [category, setCategory] = useState<TrainingCategory>('Todas')
  const [retryIds, setRetryIds] = useState<string[] | null>(null)
  const [index, next] = useState(0)
  const [results, record] = useState<number[]>([])
  const [best, setBest] = useState<Record<number, number>>({})

  const levelCounts = useMemo(
    () =>
      trainingLevels.map((_, lv) =>
        trainingCases.filter(
          (c) => c.level === lv && (category === 'Todas' || c.category === category),
        ).length,
      ),
    [category],
  )

  const items: TrainingCase[] = useMemo(() => {
    if (level < 0) return []
    const base = trainingCases.filter(
      (c) => c.level === level && (category === 'Todas' || c.category === category),
    )
    return retryIds ? base.filter((c) => retryIds.includes(c.id)) : base
  }, [level, category, retryIds])

  const item = items[index]
  const score = results.filter((v, j) => items[j]?.correct === v).length
  const answered = results.length > index
  const heading = useRef<HTMLHeadingElement>(null)
  const feedback = useRef<HTMLParagraphElement>(null)
  const levelsHeading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (mode !== 'quiz' || level < 0) return
    if (answered) feedback.current?.focus()
    else heading.current?.focus()
  }, [mode, level, index, answered])

  function reset(n: number, onlyIds: string[] | null = null) {
    if (n < 0) levelsHeading.current?.focus()
    choose(n)
    setRetryIds(onlyIds)
    record([])
    next(0)
  }

  function advance() {
    const nextIdx = index + 1
    if (nextIdx >= items.length && category === 'Todas' && !retryIds) {
      setBest((prev) => ({ ...prev, [level]: Math.max(prev[level] ?? 0, score) }))
    }
    next(nextIdx)
    window.scrollTo(0, 0)
  }

  const wrongIds = useMemo(
    () => items.filter((c, j) => results[j] !== c.correct).map((c) => c.id),
    [items, results],
  )

  return (
    <>
      <h1 ref={levelsHeading} tabIndex={-1}>
        Treinamento
      </h1>
      {level < 0 && mode === 'quiz' && <p className="small">Treino sem alterações no computador. A pontuação vale só nesta sessão.</p>}
      <div className="pills pills-spaced" role="group" aria-label="Modo de treinamento">
        <button
          type="button"
          aria-pressed={mode === 'quiz'}
          onClick={() => {
            setMode('quiz')
            reset(-1)
          }}
        >
          <GraduationCap aria-hidden="true" />
          Situações práticas ({trainingCases.length})
        </button>
        <button
          type="button"
          aria-pressed={mode === 'sim'}
          onClick={() => setMode('sim')}
        >
          <Briefcase aria-hidden="true" />
          Simulações corporativas ({allCorporateSimulations.length})
        </button>
      </div>

      {mode === 'sim' ? (
        <Simulator startFlow={startFlow} />
      ) : level < 0 ? (
        <>
          <label>
            Tema
            <select value={category} onChange={(e) => setCategory(e.target.value as TrainingCategory)}>
              {trainingCategories.map((cat) => (
                <option key={cat} value={cat}>{cat === 'Todas' ? 'Todos os temas' : cat}</option>
              ))}
            </select>
          </label>
          {trainingLevels.map((l, j) => {
            const count = levelCounts[j]
            const totalInLevel = trainingCases.filter((c) => c.level === j).length
            return (
              <button
                key={l}
                type="button"
                className="panel training"
                disabled={count === 0}
                onClick={() => reset(j)}
              >
                <strong>{l}</strong>
                <span>
                  {count} {count === 1 ? 'questão' : 'questões'}
                  {category === 'Todas' && best[j] !== undefined
                    ? ' · melhor: ' + best[j] + '/' + totalInLevel
                    : ''}
                </span>
              </button>
            )
          })}
        </>
      ) : (
        <div className="panel">
          <div
            className="progress"
            style={{ gridTemplateColumns: 'repeat(' + Math.max(1, items.length) + ', minmax(0, 1fr))' }}
            aria-hidden="true"
          >
            {items.map((c, j) => (
              <span key={c.id} className={j < results.length ? 'reached' : ''} />
            ))}
          </div>
          {item ? (
            <>
              <div className="case-meta">
                <span>
                  Situação {index + 1} de {items.length} · {trainingLevels[level]}
                  {category !== 'Todas' ? ' · ' + category : ''}
                  {retryIds ? ' · Revisão de erros' : ''} · {score} {score === 1 ? 'acerto' : 'acertos'}
                </span>
                <span className="badge">{item.category}</span>
              </div>
              <h2 ref={heading} tabIndex={-1}>
                <InlineText text={item.prompt} />
              </h2>
              {item.snippet && <pre className="case-snippet">{item.snippet}</pre>}
              {item.visual && <VisualGuide id={item.visual} compact />}
              {item.answers.map(([answer, reason], i) => {
                const state = !answered
                  ? undefined
                  : i === item.correct
                    ? 'ok'
                    : i === results[index]
                      ? 'wrong'
                      : undefined
                return (
                  <div className="case" key={answer}>
                    <button
                      type="button"
                      className="secondary"
                      data-state={state}
                      disabled={answered}
                      aria-pressed={results[index] === i}
                      onClick={() => record([...results, i])}
                    >
                      <InlineText text={answer} />
                    </button>
                    {answered && state && (
                      <p
                        data-state={state}
                        ref={i === results[index] ? feedback : undefined}
                        tabIndex={i === results[index] ? -1 : undefined}
                      >
                        <b>
                          {i === item.correct
                            ? 'Correta'
                            : i === results[index]
                              ? 'Sua escolha · incorreta'
                              : 'Incorreta'}{' '}
                          ·{' '}
                        </b>
                        <InlineText text={reason} />
                      </p>
                    )}
                  </div>
                )
              })}
              {answered && item.answers.length > (results[index] === item.correct ? 1 : 2) && (
                <details key={item.id}>
                  <summary>Ver outras explicações</summary>
                  {item.answers.map(([answer, reason], i) =>
                    i !== item.correct && i !== results[index] ? (
                      <p key={answer}>
                        <b><InlineText text={answer} /></b>{' '}
                        <InlineText text={reason} />
                      </p>
                    ) : null,
                  )}
                </details>
              )}
              {results.length > index && (
                <button type="button" className="primary mt-md" onClick={advance}>
                  {index === items.length - 1 ? 'Ver desempenho' : 'Próxima situação'}
                </button>
              )}
            </>
          ) : (
            <>
              <div className="case-meta">
                <span>
                  {trainingLevels[level]}
                  {category !== 'Todas' ? ' · ' + category : ''} · {score} de {items.length} acertos
                </span>
              </div>
              <h2 ref={heading} tabIndex={-1}>
                {Math.round((100 * score) / Math.max(1, items.length))}% de aproveitamento
              </h2>
              <p>
                Você acertou {score} de {items.length} situações simuladas no nível{' '}
                {trainingLevels[level]}
                {category !== 'Todas' ? ' (' + category + ')' : ''}.
              </p>
              <div className="actions">
                <button type="button" className="primary" onClick={() => reset(level)}>
                  <RotateCcw />
                  Repetir nível
                </button>
                {wrongIds.length > 0 && (
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => reset(level, wrongIds)}
                  >
                    Refazer só as incorretas ({wrongIds.length})
                  </button>
                )}
              </div>
              {items.map((c, j) => {
                const ok = results[j] === c.correct
                const related = c.relatedFlowId ? flowSummaryById.get(c.relatedFlowId) : undefined
                return (
                  <div className="entry" key={c.id}>
                    <div className="error-head">
                      <span className="small">Situação {j + 1}</span>
                      <span className="badge">{c.category}</span>
                      <span className="badge" data-state={ok ? 'ok' : 'wrong'}>
                        {ok ? 'Correta' : 'Revisar'}
                      </span>
                    </div>
                    <p className="error-summary">
                      <InlineText text={c.prompt} />
                    </p>
                    <p className="small">
                      <b>Conduta indicada:</b> <InlineText text={c.answers[c.correct][0]} /> —{' '}
                      <InlineText text={c.answers[c.correct][1]} />
                    </p>
                    {related && startFlow && (
                      <button type="button" className="link" onClick={() => startFlow(related)}>
                        Abrir roteiro: {related.title}
                        <ArrowRight />
                      </button>
                    )}
                  </div>
                )
              })}
            </>
          )}
          <div>
            <button type="button" className="link" onClick={() => reset(-1)}>
              Escolher nível
            </button>
          </div>
        </div>
      )}
    </>
  )
}
