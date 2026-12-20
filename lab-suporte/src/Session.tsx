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
} from 'lucide-react'
import Examples from './Examples'
import StepImages from './StepImages'
import { stepReferences } from './visuals/stepReferences'
import StepText from './StepText'
import './sessionLayout.css'
import CommandInterpreter from './CommandInterpreter'
import { findCommandGuide } from './commandGuides'
import {
  sensitiveCommandWarning,
  solutionBeginnerGuides,
  solutionOperationalTerms,
} from './beginnerGuides'
import { questionLearning } from './learning'
import { glossaryByTerm } from './library'
import { CopyButton } from './shared'
import {
  answerLabel,
  current,
  flowById,
  isQuestion,
  type Answer,
  type Flow,
  type Question,
  type Step,
} from './flows'
import { buildSummary, type Draft } from './tickets'

type Props = {
  d: Draft
  beginner?: boolean
  toggleBeginner?: () => void
  change: (d: Draft) => void
  exit: () => void
  pause: () => void
  finish: () => void
}

function identify(f: Flow, steps: Step[]) {
  const last = steps.at(-1)
  if (!last) return 'start'
  if (last.answer !== 'Sim' && last.answer !== 'Não') return ''
  return (f.nodes[last.id] as Question)[last.answer === 'Sim' ? 'yes' : 'no'][1]
}

export default function Session({
  d,
  beginner = false,
  toggleBeginner,
  change,
  exit,
  pause,
  finish,
}: Props) {
  const [notes, remember] = useState<Record<string, string>>({})
  const [openTerm, setOpenTerm] = useState<{ step: string; term: string } | null>(null)
  const [fallbackStep, setFallbackStep] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const fallbackRef = useRef<HTMLDivElement>(null)
  const { steps, previous } = d
  const f = flowById.get(d.flow)
  const node = f ? current(f, steps) : undefined
  const onQuestion = !!(node && isQuestion(node))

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
    setFallbackStep(null)
    change({
      ...d,
      steps: path,
      previous: next,
      pending: next[0]?.note ?? (changed ? '' : (notes[identify(f, path)] ?? '')),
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

  if (!f || !node) return null
  const flow = f
  const id = identify(flow, steps)
  const patch = (v: Partial<Draft>) => change({ ...d, ...v })

  function back() {
    const last = steps.at(-1)
    if (!last) return pause()
    if (onQuestion) remember({ ...notes, [id]: d.pending })
    setFallbackStep(null)
    patch({
      steps: steps.slice(0, -1),
      pending: last.note ?? '',
      previous: [last, ...previous],
    })
  }

  function restart() {
    setFallbackStep(null)
    remember({})
    patch({ steps: [], previous: [], pending: '' })
  }

  const realDanger = isQuestion(node) ? flow.danger : (node.danger ?? flow.danger)
  const commandAlert = sensitiveCommandWarning(node.command)
  const stepFallback = isQuestion(node) ? node.fallback : undefined
  const showFallback = !!(stepFallback && fallbackStep === id)
  const learn = isQuestion(node)
    ? (node.learn ?? questionLearning[flow.id + '.' + id]?.learn)
    : undefined
  const activeGlossaryTerm = openTerm?.step === id ? openTerm.term : null
  const solutionGuides = !isQuestion(node) && beginner
    ? solutionBeginnerGuides(node, findCommandGuide(node.command))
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
        <span>{flow.title}</span>
        <button className="link" onClick={pause}>
          Pausar
        </button>
      </div>
      <div className="session-work">
        <div className="panel">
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
              <div className="step-label">Pergunta {steps.length + 1}</div>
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
                    <button type="button" className="link" onClick={() => answer('Não se aplica')}>
                      Não se aplica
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
                {node.command && <CommandInterpreter command={node.command} />}
                <Examples name={flow.id + '.' + id} inline={node.example} />
                {beginner && learn && (
                  <div className="beginner-box">
                    <div className="beginner-head">
                      <GraduationCap aria-hidden="true" />
                      Para técnicos iniciantes
                    </div>
                    <p>{learn.beginnerTip}</p>
                    {learn.beginnerTerms && learn.beginnerTerms.length > 0 && (
                      <>
                        <div className="term-chips">
                          {learn.beginnerTerms.map((t) => {
                            const activeTerm = activeGlossaryTerm === t
                            return (
                              <button
                                key={t}
                                type="button"
                                className="term-chip"
                                aria-expanded={activeTerm}
                                onClick={() => setOpenTerm(activeTerm ? null : { step: id, term: t })}
                              >
                                O que é {t}?
                              </button>
                            )
                          })}
                        </div>
                        {activeGlossaryTerm && glossaryByTerm.has(activeGlossaryTerm) && (
                          <div className="term-def" role="status">
                            <b>{activeGlossaryTerm}:</b> {glossaryByTerm.get(activeGlossaryTerm)}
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
                <details open={!!d.pending || undefined} className="observation">
                  <summary>
                    Anotar nesta etapa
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
              <div className="step-label">2/2 · Solução prática</div>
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
                {node.command && <CommandInterpreter command={node.command} />}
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
                  ) : (
                    <p>
                      Siga os passos na ordem, valide o resultado junto com o usuário e só execute
                      ações autorizadas pela TI.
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
