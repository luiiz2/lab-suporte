import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import {
  Check,
  X,
  HelpCircle,
  Lightbulb,
  ClipboardCheck,
  ChevronDown,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  GraduationCap,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react'
import Examples from './Examples'
import StepImages from './StepImages'
import { stepReferences } from './visuals/stepReferences'
import StepText from './StepText'
import './sessionLayout.css'
import CommandInterpreter from './CommandInterpreter'
import { findCommandGuide } from './commandGuides'
import {
  commandCopyWarning,
  extractOperationalTerms,
  solutionBeginnerGuides,
  solutionOperationalTerms,
  type InlineOperationalTerm,
} from './beginnerGuides'
import { flowSummaryById } from './catalogIndex'
import { getCachedFlowData, loadFlowData, type LoadedFlowData } from './flowData'
import { glossaryByTerm } from './library'
import { CopyButton } from './shared'
import {
  answerLabel,
  current,
  isQuestion,
  type Answer,
  type Flow,
  type Question,
  type Step,
} from './model'
import { buildSummary, type Draft } from './tickets'

type Props = {
  d: Draft
  beginner?: boolean
  toggleBeginner?: () => void
  change: (d: Draft) => void
  exit: () => void
  pause: () => void
  finish: () => void
  openGlossary?: () => void
}

function identify(f: Flow, steps: Step[]) {
  let id = 'start'
  for (const s of steps) {
    const node = f.nodes[id] as Question | undefined
    if (!node || !isQuestion(node)) return ''
    if (s.answer === 'Não se aplica' && node.skipTo) {
      id = node.skipTo
      continue
    }
    if (s.answer !== 'Sim' && s.answer !== 'Não') return ''
    id = node[s.answer === 'Sim' ? 'yes' : 'no'][1]
  }
  return id
}

export default function Session({
  d,
  beginner = false,
  toggleBeginner,
  change,
  exit,
  pause,
  finish,
  openGlossary,
}: Props) {
  const [notes, remember] = useState<Record<string, string>>({})
  const [noteOpen, setNoteOpen] = useState<Record<string, boolean>>({})
  const [openTerm, setOpenTerm] = useState<{ step: string; term: string } | null>(null)
  const [fallbackStep, setFallbackStep] = useState<string | null>(null)
  const [loaded, setLoaded] = useState<{ flowId: string; data: LoadedFlowData } | null>(() => {
    const cached = getCachedFlowData(d.flow)
    return cached ? { flowId: d.flow, data: cached } : null
  })
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [loadError, setLoadError] = useState<{ flowId: string; attempt: number; message: string } | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const fallbackRef = useRef<HTMLDivElement>(null)
  const { steps, previous } = d
  const cachedNow = getCachedFlowData(d.flow)
  const flowData = loaded?.flowId === d.flow ? loaded.data : cachedNow
  const f = flowData?.flow
  const node = f ? current(f, steps) : undefined
  const onQuestion = !!(node && isQuestion(node))
  const activeLoadError =
    loadError?.flowId === d.flow && loadError.attempt === loadAttempt ? loadError.message : null

  useEffect(() => {
    if (cachedNow) return
    let active = true
    loadFlowData(d.flow)
      .then((data) => {
        if (!active) return
        if (!data) {
          setLoadError({ flowId: d.flow, attempt: loadAttempt, message: 'Roteiro não encontrado no catálogo.' })
          return
        }
        setLoaded({ flowId: d.flow, data })
      })
      .catch(() => {
        if (!active) return
        setLoadError({
          flowId: d.flow,
          attempt: loadAttempt,
          message:
            'Não foi possível carregar este roteiro. Verifique a conexão ou baixe o acervo offline completo na aba Guia.',
        })
      })
    return () => {
      active = false
    }
  }, [d.flow, cachedNow, loadAttempt])

  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus()
  }, [d.flow, steps.length, onQuestion])

  function answer(ans: Answer) {
    if (!f) return
    const curId = identify(f, d.steps)
    const step = { id: curId, answer: ans, note: d.pending.trim() }
    const changed = d.previous.length > 0 && d.previous[0].answer !== ans
    if (changed) remember({})
    const next = changed ? [] : d.previous.slice(1)
    const path = [...d.steps, step]
    const nextId = identify(f, path)
    const restoredNextNote = changed ? '' : (notes[nextId] ?? next[0]?.note ?? '')
    if (restoredNextNote.trim() && nextId) {
      setNoteOpen((prev) => ({ ...prev, [nextId]: true }))
    }
    setFallbackStep(null)
    change({
      ...d,
      steps: path,
      previous: next,
      pending: restoredNextNote,
    })
  }

  function handleShortcut(event: KeyboardEvent<HTMLElement>) {
    if (!onQuestion || (event.key !== '1' && event.key !== '2')) return
    if (
      event.defaultPrevented || event.repeat || event.nativeEvent.isComposing ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey
    ) return
    const target = event.target
    if (
      !(target instanceof HTMLElement) || target.isContentEditable ||
      target.closest('input, textarea, select, dialog[open]')
    ) return

    event.preventDefault()
    answer(event.key === '1' ? 'Sim' : 'Não')
  }

  if (!f || !node || !flowData) {
    const summary = flowSummaryById.get(d.flow)
    return (
      <section className="session">
        <div className="row top">
          <button className="link" onClick={pause}>
            <ArrowLeft />
            Início
          </button>
          <span className="session-title">{summary?.title ?? 'Diagnóstico'}</span>
          <button className="link" onClick={pause}>
            Pausar
          </button>
        </div>
        <div className="panel small" role={activeLoadError ? 'alert' : 'status'}>
          {activeLoadError ? (
            <>
              <p>{activeLoadError}</p>
              <div className="actions">
                <button type="button" className="primary" onClick={() => setLoadAttempt((n) => n + 1)}>
                  Tentar novamente
                </button>
                <button type="button" className="secondary" onClick={pause}>
                  Voltar ao início
                </button>
              </div>
            </>
          ) : (
            'Carregando roteiro…'
          )}
        </div>
      </section>
    )
  }
  const flow = f
  const id = identify(flow, steps)
  const patch = (v: Partial<Draft>) => change({ ...d, ...v })

  function back() {
    const last = steps.at(-1)
    if (!last) return pause()
    if (onQuestion) remember({ ...notes, [id]: d.pending })
    const savedNote = last.note ?? ''
    if (savedNote.trim()) {
      setNoteOpen((prev) => ({ ...prev, [last.id]: true }))
    }
    setFallbackStep(null)
    patch({
      steps: steps.slice(0, -1),
      pending: savedNote,
      previous: [last, ...previous],
    })
  }

  function restart() {
    setFallbackStep(null)
    setNoteOpen({})
    remember({})
    patch({ steps: [], previous: [], pending: '' })
  }

  const realDanger = isQuestion(node) ? flow.danger : (node.danger ?? flow.danger)
  const nodeGuide = findCommandGuide(node.command, node.commandId)
  const commandAlert = commandCopyWarning(node.command, nodeGuide)
  const stepFallback = isQuestion(node) ? node.fallback : undefined
  const showFallback = !!(stepFallback && fallbackStep === id)
  const learningEntry = flowData.learning[flow.id + '.' + id]
  const learn = isQuestion(node) ? (node.learn ?? learningEntry?.learn) : undefined
  const questionTerms: InlineOperationalTerm[] = isQuestion(node) && beginner
    ? (() => {
        const seen = new Set<string>()
        const merged: InlineOperationalTerm[] = []
        for (const t of learn?.beginnerTerms ?? []) {
          const def = glossaryByTerm.get(t)
          if (def && !seen.has(t)) {
            seen.add(t)
            merged.push({ term: t, definition: def })
          }
        }
        const detected = extractOperationalTerms(
          [node.question, ...node.steps, node.why, learn?.beginnerTip ?? '', learn?.eliminates ?? ''].join(' '),
          6,
        )
        for (const entry of detected) {
          if (!seen.has(entry.term)) {
            seen.add(entry.term)
            merged.push(entry)
          }
        }
        return merged.slice(0, 7)
      })()
    : []
  const activeQuestionTerm =
    isQuestion(node) && openTerm?.step === id
      ? questionTerms.find((t) => t.term === openTerm.term)
      : undefined
  const solutionGuides = !isQuestion(node) && beginner
    ? solutionBeginnerGuides(node, nodeGuide)
    : []
  const solutionTerms = !isQuestion(node) && beginner ? solutionOperationalTerms(node) : []
  const activeSolutionTerm =
    !isQuestion(node) && openTerm?.step === id
      ? solutionTerms.find((t) => t.term === openTerm.term)
      : undefined

  const instructions = (
    <div className="step-copy">
      <ol>
        {node.steps.map((step, index) => (
          <li key={index}><StepText text={step} /></li>
        ))}
      </ol>
      {commandAlert && (
        <div
          className={commandAlert.severity === 'danger' ? 'command-warning command-warning-danger' : 'command-warning'}
          role="alert"
        >
          <AlertTriangle aria-hidden="true" />
          <div>
            <b>{commandAlert.title}</b>
            <p>{commandAlert.message}</p>
          </div>
        </div>
      )}
      {node.command && (
        <div className="command">
          <code>{node.command}</code>
          <CopyButton text={node.command} />
        </div>
      )}
    </div>
  )
  const previousSource = steps.reduce<string | undefined>((previous, step) =>
    stepReferences({
      ...flow.nodes[step.id],
      nodeId: step.id,
      flowId: flow.id,
      previousSource: previous,
    })[0]?.src, undefined,
  )
  const images = id && (
    <StepImages
      key={flow.id + '.' + id}
      previousSource={previousSource}
      visual={node.visual}
      steps={node.steps}
      command={node.command}
      flowId={flow.id}
      nodeId={id}
    />
  )

  return (
    <section className="session" onKeyDown={handleShortcut}>
      <div className="row top">
        <button className="link" onClick={back}>
          <ArrowLeft />
          {steps.length ? 'Voltar' : 'Início'}
        </button>
        <span className="session-title">
          {flow.title}
          {flow.tier === 'N2' && <span className="badge card-tier">N2</span>}
        </span>
        <button className="link" onClick={pause}>
          Pausar
        </button>
      </div>
      <div className="session-work">
        <div className="panel">
          {flow.tier === 'N2' && (
            <div className="n2-banner" role="note">
              <ShieldAlert aria-hidden="true" />
              <span>
                <b>Roteiro avançado (N2)</b> — pode exigir permissão de administrador ou validação
                prévia da TI.
              </span>
            </div>
          )}
          {realDanger && (
            <div className="danger-box" role="alert">
              <AlertTriangle aria-hidden="true" />
              <div>
                <b>Atenção de segurança</b>
                <p>{realDanger}</p>
              </div>
            </div>
          )}

          {isQuestion(node) ? (
            <div key={id}>
              <div className="step-label">
                <span>{steps.length === 0 ? 'Triagem' : 'Verificação'}</span>
                <span aria-hidden="true"> · </span>
                <span>Pergunta {steps.length + 1}</span>
              </div>
              <h1 ref={heading} tabIndex={-1}>{node.question}</h1>
              <div className="step-layout">
                {instructions}
                {images}
                <div className="step-answer">
                  {previous.length > 0 && (
                    <p className="small">
                      Antes você escolheu “{answerLabel(node, previous[0].answer)}”.
                    </p>
                  )}
                  <div className="choices">
                    <button aria-keyshortcuts="1" onClick={() => answer('Sim')}>
                      <strong>
                        {!node.yesLabel && <Check />}
                        {node.yesLabel ?? 'Sim'}
                        <kbd className="kbd-hint" aria-hidden="true">
                          1
                        </kbd>
                      </strong>
                      {!node.yesLabel && node.yes[0]}
                    </button>
                    <button aria-keyshortcuts="2" onClick={() => answer('Não')}>
                      <strong>
                        {!node.noLabel && <X />}
                        {node.noLabel ?? 'Não'}
                        <kbd className="kbd-hint" aria-hidden="true">
                          2
                        </kbd>
                      </strong>
                      {!node.noLabel && node.no[0]}
                    </button>
                  </div>
                  <div className="actions skips">
                    <button
                      type="button"
                      className="link"
                      aria-expanded={stepFallback ? showFallback : undefined}
                      onClick={() => {
                        if (stepFallback && !showFallback) {
                          setFallbackStep(id)
                          setTimeout(() => fallbackRef.current?.focus(), 0)
                        } else {
                          answer('Não consegui verificar')
                        }
                      }}
                    >
                      <HelpCircle />
                      Não consegui verificar
                    </button>
                    <button
                      type="button"
                      className="link"
                      title={
                        node.skipTo
                          ? 'Pula esta verificação e segue para a próxima etapa do roteiro'
                          : 'Encerra este roteiro caso a etapa não corresponda ao problema'
                      }
                      onClick={() => answer('Não se aplica')}
                    >
                      {node.skipTo ? 'Não se aplica · pular etapa' : 'Não se aplica (encerrar)'}
                    </button>
                  </div>
                  {showFallback && stepFallback && (
                    <div
                      ref={fallbackRef}
                      tabIndex={-1}
                      className="fallback-box"
                      role="region"
                      aria-label="Plano B antes de encerrar"
                    >
                      <div className="fallback-head">
                        <Lightbulb aria-hidden="true" />
                        <b>Plano B · {stepFallback.title ?? 'Alternativa para verificar esta etapa'}</b>
                      </div>
                      <ol className="fallback-steps">
                        {stepFallback.steps.map((st) => (
                          <li key={st}>
                            <StepText text={st} />
                          </li>
                        ))}
                      </ol>
                      {stepFallback.note && <p className="small">{stepFallback.note}</p>}
                      <div className="actions">
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => setFallbackStep(null)}
                        >
                          Voltar e responder acima
                        </button>
                        <button
                          type="button"
                          className="link danger"
                          onClick={() => answer('Não consegui verificar')}
                        >
                          Ainda não consegui — encerrar etapa
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="step-help">
                {node.command && <CommandInterpreter command={node.command} commandId={node.commandId} />}
                <Examples
                  inline={node.example ?? learningEntry?.example}
                  screenExample={flowData.examples[flow.id + '.' + id]}
                  beginner={beginner}
                  openGlossary={openGlossary}
                />
                {beginner && learn && (
                  <div className="beginner-box">
                    <div className="beginner-head">
                      <GraduationCap aria-hidden="true" />
                      Para técnicos iniciantes
                    </div>
                    <p>{learn.beginnerTip}</p>
                    {questionTerms.length > 0 && (
                      <>
                        <div className="term-chips">
                          {questionTerms.map((entry) => {
                            const activeTerm = activeQuestionTerm?.term === entry.term
                            return (
                              <button
                                key={entry.term}
                                type="button"
                                className="term-chip"
                                aria-expanded={activeTerm}
                                onClick={() =>
                                  setOpenTerm(activeTerm ? null : { step: id, term: entry.term })
                                }
                              >
                                O que é {entry.term}?
                              </button>
                            )
                          })}
                        </div>
                        {activeQuestionTerm && (
                          <div className="term-def" role="status">
                            <b>{activeQuestionTerm.term}:</b> {activeQuestionTerm.definition}
                            {openGlossary && (
                              <button
                                type="button"
                                className="link term-glossary-link"
                                onClick={openGlossary}
                              >
                                Abrir Glossário completo
                                <ArrowUpRight aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
                <details className="why" open={beginner || undefined}>
                  <summary>
                    <Lightbulb />
                    Por que verificar?
                    <ChevronDown />
                  </summary>
                  <p>{node.why}</p>
                  {node.yesLabel && <p><b>{node.yesLabel}</b> · {node.yes[0]}</p>}
                  {node.noLabel && <p><b>{node.noLabel}</b> · {node.no[0]}</p>}
                  {learn && (
                    <>
                      <div className="learn-section">
                        <b>Objetivo desta verificação</b>
                        <p>{learn.purpose}</p>
                      </div>
                      <div className="learn-section">
                        <b>O que ela confirma ou elimina</b>
                        <p>{learn.eliminates}</p>
                      </div>
                      <div className="learn-section">
                        <b>Risco de pular esta etapa</b>
                        <p>{learn.riskIfSkipped}</p>
                      </div>
                      {!beginner && (
                        <div className="learn-section">
                          <b>Dica para iniciantes</b>
                          <p>{learn.beginnerTip}</p>
                        </div>
                      )}
                    </>
                  )}
                </details>
                <details
                  open={noteOpen[id] ?? d.pending.length > 0}
                  onToggle={(e) => {
                    const openNow = e.currentTarget.open
                    setNoteOpen((prev) => (prev[id] === openNow ? prev : { ...prev, [id]: openNow }))
                  }}
                  className="observation"
                >
                  <summary>
                    Anotar nesta etapa
                    {d.pending.trim().length > 0 && (
                      <span className="note-saved-badge"> · anotação salva</span>
                    )}
                    <ChevronDown />
                  </summary>
                  <textarea
                    aria-label="Anotação desta etapa"
                    maxLength={600}
                    rows={2}
                    placeholder="Código de erro, IP visto na tela ou observação rápida"
                    value={d.pending}
                    onChange={(e) => patch({ pending: e.target.value })}
                  />
                </details>
              </div>
            </div>
          ) : (
            <div className="solution-view" key={id}>
              <div className="step-label step-phases">
                <span>Triagem</span>
                <span aria-hidden="true">→</span>
                <span>Verificação</span>
                <span aria-hidden="true">→</span>
                <strong>Solução prática</strong>
                {steps.length > 0 && (
                  <span className="step-phase-count">
                    · {steps.length} {steps.length === 1 ? 'verificação' : 'verificações'}
                  </span>
                )}
              </div>
              <h1 ref={heading} tabIndex={-1}>{node.title}</h1>
              <details
                className={beginner ? 'solution-cause solution-cause-beginner' : 'solution-cause'}
                open={beginner || undefined}
              >
                <summary>Entender a causa<ChevronDown /></summary>
                <p>{node.cause}</p>
              </details>
              <h2 className="section-subheading">Como resolver passo a passo</h2>
              <div className="step-layout">
                {instructions}
                {images}
                {node.command && <CommandInterpreter command={node.command} commandId={node.commandId} />}
              </div>

              {beginner && (
                <div className="beginner-box">
                  <div className="beginner-head">
                    <GraduationCap aria-hidden="true" />
                    Apoio prático para iniciantes nesta solução
                  </div>
                  {solutionGuides.length > 0 ? (
                    <div className="beginner-guides">
                      {solutionGuides.map((guide) => (
                        <details key={guide.id} className="beginner-micro-guide">
                          <summary>
                            {guide.title}
                            <ChevronDown aria-hidden="true" />
                          </summary>
                          <ol className="beginner-guide-steps">
                            {guide.steps.map((st) => (
                              <li key={st}>
                                <StepText text={st} />
                              </li>
                            ))}
                          </ol>
                          {guide.sample && <pre>{guide.sample}</pre>}
                          {guide.note && <p className="small">{guide.note}</p>}
                        </details>
                      ))}
                    </div>
                  ) : solutionTerms.length > 0 ? (
                    <p>
                      Toque nos termos abaixo se algum conceito técnico desta solução não estiver
                      claro antes de aplicar os passos com o usuário.
                    </p>
                  ) : (
                    <p>
                      Execute os passos na ordem acima, valide com o usuário usando o bloco “Como
                      confirmar se resolveu” e escale ao N2 se pedir senha de administrador.
                    </p>
                  )}
                  {solutionTerms.length > 0 && (
                    <>
                      <div className="term-chips">
                        {solutionTerms.map((entry) => {
                          const isExpanded = activeSolutionTerm?.term === entry.term
                          return (
                            <button
                              key={entry.term}
                              type="button"
                              className="term-chip"
                              aria-expanded={isExpanded}
                              onClick={() =>
                                setOpenTerm(isExpanded ? null : { step: id, term: entry.term })
                              }
                            >
                              O que é {entry.term}?
                            </button>
                          )
                        })}
                      </div>
                      {activeSolutionTerm && (
                        <div className="term-def" role="status">
                          <b>{activeSolutionTerm.term}:</b> {activeSolutionTerm.definition}
                          {openGlossary && (
                            <button
                              type="button"
                              className="link term-glossary-link"
                              onClick={openGlossary}
                            >
                              Abrir Glossário completo
                              <ArrowUpRight aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              <div className="verify-box">
                <CheckCircle2 aria-hidden="true" />
                <div>
                  <b>Como confirmar se resolveu</b>
                  <p>{node.verify}</p>
                </div>
              </div>

              <div className="escalate-box">
                <ArrowUpRight aria-hidden="true" />
                <div>
                  <b>Se ainda não resolveu</b>
                  <p>{node.escalate}</p>
                </div>
              </div>

              <div className="actions solution-actions">
                <button className="primary" onClick={finish}>
                  <Check />
                  Concluir e voltar
                </button>
                <CopyButton
                  text={buildSummary(flow, steps, node)}
                  label="Copiar resumo das verificações"
                />
                <button type="button" className="link" onClick={restart}>
                  <RotateCcw />
                  Refazer diagnóstico
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="session-log">
          <details>
            <summary>
              <ClipboardCheck />
              Resumo do diagnóstico{steps.length > 0 ? ` · ${steps.length} ${steps.length === 1 ? 'resposta' : 'respostas'}` : ''}
              <ChevronDown />
            </summary>
            {steps.length === 0 ? (
              <p className="small">
                Nenhuma resposta registrada.
              </p>
            ) : (
              steps.map((s) => {
                const qNode = flow.nodes[s.id] as Question
                return (
                  <div className="entry" key={s.id}>
                    {qNode.question}
                    <b>{answerLabel(qNode, s.answer)}</b>
                    {s.note}
                  </div>
                )
              })
            )}
          </details>
          <div className="row">
            {toggleBeginner && (
              <button
                type="button"
                className="link"
                aria-pressed={beginner}
                onClick={toggleBeginner}
              >
                <GraduationCap />
                {beginner ? 'Modo iniciante: ligado' : 'Ativar modo iniciante'}
              </button>
            )}
            <button className="link danger" onClick={exit}>
              Descartar diagnóstico
            </button>
          </div>
        </aside>
      </div>
    </section>
  )
}
