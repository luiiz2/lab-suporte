import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type KeyboardEvent,
  type SetStateAction,
} from 'react'
import { ArrowRight, Briefcase, GraduationCap, RotateCcw, ShieldAlert } from 'lucide-react'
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
import { supportReference, visualReference } from './visuals/official'
import { windowsReferenceByKey } from './visuals/windowsScreens'
import BeginnerTermsBar from './BeginnerTermsBar'
import { extractOperationalTerms } from './beginnerGuides'
import { flowSummaryById, type FlowSummary } from './catalogIndex'
import { initialTrainingState, type TrainingState } from './trainingState'
import { shouldIgnoreShortcutEvent } from './hooks/useGlobalShortcuts'

function isTrainingCategory(value: string): value is TrainingCategory {
  return trainingCategories.some((cat) => cat === value)
}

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

export default function Training({
  state: controlledState,
  setState: setControlledState,
  beginner = false,
  startFlow,
  openGlossary,
}: {
  state?: TrainingState
  setState?: Dispatch<SetStateAction<TrainingState>>
  beginner?: boolean
  startFlow?: (f: FlowSummary) => void
  openGlossary?: () => void
}) {
  const [localState, setLocalState] = useState<TrainingState>(initialTrainingState)
  const state = controlledState ?? localState
  const setState = setControlledState ?? setLocalState
  const { mode, level, category, retryIds, index, results } = state
  const patch = (next: Partial<TrainingState>) => setState((prev) => ({ ...prev, ...next }))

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
    patch({ level: n, retryIds: onlyIds, results: [], index: 0 })
  }

  function leaveQuiz() {
    if (
      item &&
      results.length > 0 &&
      !confirm('Descartar o andamento desta bateria de situações práticas?')
    ) {
      return
    }
    reset(-1)
  }

  function advance() {
    patch({ index: index + 1 })
    window.scrollTo(0, 0)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (!item || shouldIgnoreShortcutEvent(event)) return
    const target = event.target
    if (!(target instanceof HTMLElement)) return
    if (!answered) {
      const idx = Number(event.key) - 1
      if (Number.isInteger(idx) && idx >= 0 && idx < item.answers.length) {
        event.preventDefault()
        patch({ results: [...results, idx] })
      }
      return
    }
    if (event.key === 'Enter' && !target.closest('button, summary, a')) {
      event.preventDefault()
      advance()
    }
  }

  const wrongIds = useMemo(
    () => items.filter((c, j) => results[j] !== c.correct).map((c) => c.id),
    [items, results],
  )
  const itemTerms = useMemo(() => {
    if (!beginner || !item) return []
    const text = [
      item.prompt,
      item.snippet ?? '',
      ...item.answers.flatMap(([ans, reason]) => (answered ? [ans, reason] : [ans])),
    ].join(' ')
    return extractOperationalTerms(text, 8)
  }, [beginner, item, answered])
  const currentRelated = item?.relatedFlowId ? flowSummaryById.get(item.relatedFlowId) : undefined
  const itemVisualRef = useMemo(() => {
    if (!item) return undefined
    if (item.supportVisual) return supportReference(item.supportVisual)
    if (item.windowsVisual) return windowsReferenceByKey(item.windowsVisual)
    return item.visual ? visualReference(item.visual) : undefined
  }, [item])

  return (
    <>
      <h1 ref={levelsHeading} tabIndex={-1}>
        Treinamento
      </h1>
      <p className="page-subtitle">
        Simule chamados reais sem risco de errar no computador de alguém.
      </p>
      <div className="pills pills-spaced" role="group" aria-label="Modo de treinamento">
        <button
          type="button"
          aria-pressed={mode === 'quiz'}
          onClick={() => patch({ mode: 'quiz' })}
        >
          <GraduationCap aria-hidden="true" />
          Situações práticas ({trainingCases.length})
        </button>
        <button
          type="button"
          aria-pressed={mode === 'sim'}
          onClick={() => patch({ mode: 'sim' })}
        >
          <Briefcase aria-hidden="true" />
          Simulações corporativas ({allCorporateSimulations.length})
        </button>
      </div>
      {((mode === 'quiz' && level < 0) || (mode === 'sim' && !state.simSelectedId)) && (
        <div className="training-mode-guide" role="note">
          <span>
            <b>Situações práticas:</b> perguntas rápidas de múltipla escolha para fixar conceitos e
            comandos.
          </span>
          <span>
            <b>Simulações corporativas:</b> chamados completos em 4 etapas simulando atendimento
            real — comece por <b>Iniciante</b>.
          </span>
        </div>
      )}

      {mode === 'sim' ? (
        <Simulator
          state={state}
          setState={setState}
          beginner={beginner}
          startFlow={startFlow}
          openGlossary={openGlossary}
        />
      ) : level < 0 ? (
        <>
          <label>
            Tema
            <select
              value={category}
              onChange={(e) => {
                if (isTrainingCategory(e.target.value)) patch({ category: e.target.value })
              }}
            >
              {trainingCategories.map((cat) => (
                <option key={cat} value={cat}>{cat === 'Todas' ? 'Todos os temas' : cat}</option>
              ))}
            </select>
          </label>
          {trainingLevels.map((l, j) => {
            const count = levelCounts[j]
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
                </span>
              </button>
            )
          })}
        </>
      ) : (
        <div className="panel" onKeyDown={handleKeyDown}>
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
              {level === 2 && (
                <div className="sim-advanced-banner" role="note">
                  <ShieldAlert aria-hidden="true" />
                  <span>
                    <b>Questão de nível Avançado (N2)</b> — envolve tópicos administrativos ou de
                    infraestrutura.
                    {beginner
                      ? ' Como o Modo iniciante está ativo, consulte o glossário rápido abaixo se surgir uma sigla nova ou comece pelo nível Iniciante.'
                      : ' Pode exigir permissão de administrador ou validação prévia no ambiente real.'}
                  </span>
                </div>
              )}
              <h2 ref={heading} tabIndex={-1}>
                <InlineText text={item.prompt} />
              </h2>
              {item.snippet && <pre className="case-snippet">{item.snippet}</pre>}
              {itemVisualRef && <VisualGuide reference={itemVisualRef} compact />}
              {beginner && itemTerms.length > 0 && (
                <BeginnerTermsBar
                  scopeKey={item.id}
                  terms={itemTerms}
                  openGlossary={openGlossary}
                />
              )}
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
                      className="secondary choice-btn"
                      data-state={state}
                      disabled={answered}
                      aria-pressed={results[index] === i}
                      aria-keyshortcuts={String(i + 1)}
                      onClick={() => patch({ results: [...results, i] })}
                    >
                      <kbd className="kbd-hint" aria-hidden="true">
                        {i + 1}
                      </kbd>
                      <span className="choice-text">
                        <InlineText text={answer} />
                      </span>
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
                <div className="actions mt-md">
                  <button type="button" className="primary" onClick={advance}>
                    {index === items.length - 1 ? 'Ver desempenho' : 'Próxima situação'}
                  </button>
                  {currentRelated && startFlow && (
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => startFlow(currentRelated)}
                    >
                      Abrir roteiro: {currentRelated.title}
                      <ArrowRight aria-hidden="true" />
                    </button>
                  )}
                </div>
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
                      {(() => {
                        const correctAnswer = c.answers[c.correct]
                        if (!correctAnswer) return null
                        return (
                          <>
                            <b>Conduta indicada:</b> <InlineText text={correctAnswer[0]} /> —{' '}
                            <InlineText text={correctAnswer[1]} />
                          </>
                        )
                      })()}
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
            <button type="button" className="link" onClick={leaveQuiz}>
              Escolher nível
            </button>
          </div>
        </div>
      )}
    </>
  )
}
