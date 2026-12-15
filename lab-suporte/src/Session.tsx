import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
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
  FileText,
  GraduationCap,
  RotateCcw,
} from 'lucide-react'
import Examples from './Examples'
import VisualGuide from './VisualGuide'
import CommandInterpreter from './CommandInterpreter'
import { questionLearning } from './learning'
import { glossaryByTerm } from './library'
import { CopyButton } from './shared'
import {
  answerLabel,
  current,
  depth,
  flowById,
  isQuestion,
  type Answer,
  type Flow,
  type Question,
  type Step,
} from './flows'
import {
  formatTicketPreview,
  statuses,
  type Asset,
  type Draft,
  type Info,
  type Priority,
  type Status,
} from './tickets'

type Props = {
  d: Draft
  assets: Asset[]
  beginner?: boolean
  toggleBeginner?: () => void
  change: (d: Draft) => void
  exit: () => void
  pause: () => void
  finish: () => void
  stored: boolean
}

function identify(f: Flow, steps: Step[]) {
  const last = steps.at(-1)
  if (!last) return 'start'
  if (last.answer !== 'Sim' && last.answer !== 'Não') return ''
  return (f.nodes[last.id] as Question)[last.answer === 'Sim' ? 'yes' : 'no'][1]
}

export default function Session({
  d,
  assets,
  beginner = false,
  toggleBeginner,
  change,
  exit,
  pause,
  finish,
  stored,
}: Props) {
  const [notes, remember] = useState<Record<string, string>>({})
  const [showTicket, setShowTicket] = useState(false)
  const [compact, setCompact] = useState(false)
  const [elapsedMin, setElapsedMin] = useState(0)
  const [openTerm, setOpenTerm] = useState<{ step: string; term: string } | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const ticketId = useId()
  const { steps, previous, info: i } = d
  const f = flowById.get(d.flow)
  const node = f ? current(f, steps) : undefined
  const onQuestion = !!(node && isQuestion(node))

  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus()
  }, [d.flow, steps.length, onQuestion])

  useEffect(() => {
    const sync = () => setElapsedMin(Math.max(0, Math.floor((Date.now() - d.time) / 60000)))
    sync()
    const t = setInterval(sync, 30000)
    return () => clearInterval(t)
  }, [d.time])

  function answer(ans: Answer) {
    if (!f) return
    const curId = identify(f, d.steps)
    const step = { id: curId, answer: ans, note: d.pending.trim() }
    const changed = d.previous.length > 0 && d.previous[0].answer !== ans
    if (changed) remember({})
    const next = changed ? [] : d.previous.slice(1)
    const path = [...d.steps, step]
    setShowTicket(false)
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
  const update = (v: Partial<Info>) => patch({ info: { ...i, ...v } })

  const input = (field: keyof Info, label: string, placeholder?: string) => (
    <label>
      {label}
      <input
        maxLength={150}
        autoComplete="off"
        placeholder={placeholder}
        value={i[field]}
        onChange={(e) =>
          update({ [field]: e.target.value, ...(field === 'tag' ? { assetId: '' } : {}) })
        }
      />
    </label>
  )

  function back() {
    const last = steps.at(-1)
    if (!last) return pause()
    if (onQuestion) remember({ ...notes, [id]: d.pending })
    setShowTicket(false)
    patch({
      steps: steps.slice(0, -1),
      pending: last.note ?? '',
      previous: [last, ...previous],
    })
  }

  function restart() {
    setShowTicket(false)
    remember({})
    patch({ steps: [], previous: [], pending: '' })
  }

  const realDanger = isQuestion(node) ? flow.danger : (node.danger ?? flow.danger)
  const learn = isQuestion(node)
    ? (node.learn ?? questionLearning[flow.id + '.' + id]?.learn)
    : undefined
  const activeGlossaryTerm = openTerm?.step === id ? openTerm.term : null
  const previewText = !isQuestion(node) && showTicket ? formatTicketPreview(flow, d, compact) : ''

  return (
    <section className="session" onKeyDown={handleShortcut}>
      <div className="row top">
        <button className="link" onClick={back}>
          <ArrowLeft />
          {steps.length ? 'Voltar' : 'Início'}
        </button>
        <span>{flow.title}</span>
        <button className="link" disabled={!stored} onClick={pause}>
          Pausar
        </button>
      </div>
      <div className="split">
        <div className="panel">
          <div
            className="progress progress-two"
            aria-hidden="true"
          >
            <span className="reached" />
            <span className={onQuestion ? '' : 'reached'} />
          </div>
          <div className="over">{onQuestion ? '1/2 · Diagnóstico' : '2/2 · Solução prática'}</div>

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
              <div className="small">
                Pergunta {steps.length + 1} ·{' '}
                {depth(flow, node) > 1
                  ? 'até ' + (depth(flow, node) - 1) + ' depois desta'
                  : 'última pergunta'}
              </div>
              <h1 ref={heading} tabIndex={-1}>{node.question}</h1>
              <h2 className="section-subheading">Como verificar</h2>
              <ol>
                {node.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              {node.command && (
                <>
                  <div className="command">
                    <code>{node.command}</code>
                    <CopyButton text={node.command} />
                  </div>
                  <CommandInterpreter command={node.command} />
                </>
              )}
              <VisualGuide id={node.visual} />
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
                  Por que verificar isso?
                  <ChevronDown />
                </summary>
                <p>{node.why}</p>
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
                  Anotar detalhe desta etapa (opcional)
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
              <h2 className="section-subheading">O que você encontrou?</h2>
              {previous.length > 0 && (
                <p className="small">
                  Antes você escolheu “{answerLabel(node, previous[0].answer)}”.
                </p>
              )}
              <div className="choices">
                <button aria-keyshortcuts="1" onClick={() => answer('Sim')}>
                  <strong>
                    <Check />
                    {node.yesLabel ?? 'Sim'}
                    <kbd className="kbd-hint" aria-hidden="true">
                      1
                    </kbd>
                  </strong>
                  {node.yes[0]}
                </button>
                <button aria-keyshortcuts="2" onClick={() => answer('Não')}>
                  <strong>
                    <X />
                    {node.noLabel ?? 'Não'}
                    <kbd className="kbd-hint" aria-hidden="true">
                      2
                    </kbd>
                  </strong>
                  {node.no[0]}
                </button>
              </div>
              <div className="actions skips">
                <button className="link" onClick={() => answer('Não consegui verificar')}>
                  <HelpCircle />
                  Não consegui verificar
                </button>
                <button className="link" onClick={() => answer('Não se aplica')}>
                  Não se aplica
                </button>
              </div>
            </div>
          ) : (
            <div className="solution-view">
              <h1 ref={heading} tabIndex={-1}>{node.title}</h1>
              <p className="solution-cause">{node.cause}</p>

              <h2 className="section-subheading">Como resolver passo a passo</h2>
              <ol>
                {node.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>

              {node.command && (
                <>
                  <div className="command">
                    <code>{node.command}</code>
                    <CopyButton text={node.command} />
                  </div>
                  <CommandInterpreter command={node.command} />
                </>
              )}

              <VisualGuide id={node.visual} />

              {beginner && (
                <div className="beginner-box">
                  <div className="beginner-head">
                    <GraduationCap aria-hidden="true" />
                    Orientação para iniciantes nesta solução
                  </div>
                  <p>
                    Execute um passo por vez dentro do que a TI autoriza, confirme no quadro verde
                    abaixo se o sintoma desapareceu com o usuário e, se precisar escalar, leve as
                    evidências já coletadas no resumo ao lado.
                  </p>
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
                <button
                  type="button"
                  className="secondary"
                  aria-expanded={showTicket}
                  aria-controls={showTicket ? ticketId : undefined}
                  onClick={() => setShowTicket((v) => !v)}
                >
                  <FileText />
                  {showTicket ? 'Ocultar texto do chamado' : 'Gerar texto para chamado (opcional)'}
                </button>
                <button type="button" className="link" onClick={restart}>
                  <RotateCcw />
                  Refazer diagnóstico
                </button>
              </div>

              {showTicket && (
                <div id={ticketId} className="ticket-drawer">
                  <h2>Texto para chamado (opcional)</h2>
                  <p className="small">
                    Todos os campos abaixo são opcionais. O aplicativo não inventa número de
                    protocolo nem salva histórico — copie o texto e cole no sistema oficial se
                    precisar.
                  </p>
                  {assets.length > 0 && (
                    <label>
                      Preencher a partir do inventário da sessão
                      <select
                        value={i.assetId}
                        onChange={(e) => {
                          const a = assets.find((x) => x.id === e.target.value)
                          update({
                            assetId: a?.id ?? '',
                            tag: a?.tag ?? '',
                            device: a?.device ?? '',
                            area: a?.area ?? '',
                          })
                        }}
                      >
                        <option value="">Preenchimento manual</option>
                        {assets.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.tag} · {a.device}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <div className="fields">
                    {input('ticketNumber', 'Nº do chamado (se já existir)', 'Ex.: INC-12345')}
                    {input('device', 'Equipamento', 'Ex.: Notebook Dell 5440')}
                    {input('tag', 'Patrimônio', 'Ex.: PAT-0123')}
                  </div>
                  <div className="fields">
                    {input('area', 'Setor', 'Ex.: Financeiro')}
                    {input('user', 'Solicitante')}
                    {input('tech', 'Técnico')}
                  </div>
                  <div className="fields">
                    <label>
                      Sistema
                      <select
                        value={i.system}
                        onChange={(e) => update({ system: e.target.value })}
                      >
                        {[
                          'Não identificado',
                          'Windows 11',
                          'Windows 10',
                          'Ubuntu / Debian (Linux)',
                          'Fedora / RHEL (Linux)',
                          'Outro Linux',
                          'macOS',
                          'Microsoft 365 / Entra ID',
                          'Rede / Infraestrutura',
                          'Outro',
                        ].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Prioridade
                      <select
                        value={i.priority}
                        onChange={(e) => update({ priority: e.target.value as Priority })}
                      >
                        <option value="Normal">Normal</option>
                        <option value="Alta">Alta</option>
                        <option value="Crítica">Crítica</option>
                      </select>
                    </label>
                    <label>
                      Status
                      <select
                        value={i.status}
                        onChange={(e) =>
                          update({
                            status: e.target.value as Status,
                            ...(e.target.value !== 'Encaminhado' ? { team: '' } : {}),
                          })
                        }
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {i.status === 'Encaminhado' &&
                    input('team', 'Equipe de destino', 'Ex.: Redes, Infraestrutura ou N2')}
                  <label>
                    O que foi feito
                    <textarea
                      rows={2}
                      maxLength={2000}
                      placeholder="Ex.: Reiniciado o Spooler e removida a fila travada. Impressão testada e normalizada."
                      value={i.action}
                      onChange={(e) => update({ action: e.target.value })}
                    />
                  </label>
                  <label>
                    Observações
                    <textarea
                      rows={2}
                      maxLength={2000}
                      placeholder="Detalhes extras úteis para o registro (nunca informe senhas)"
                      value={i.note}
                      onChange={(e) => update({ note: e.target.value })}
                    />
                  </label>
                  <div className="row format-bar">
                    <div className="pills" role="group" aria-label="Formato do texto">
                      <button
                        type="button"
                        aria-pressed={!compact}
                        onClick={() => setCompact(false)}
                      >
                        Completo
                      </button>
                      <button
                        type="button"
                        aria-pressed={compact}
                        onClick={() => setCompact(true)}
                      >
                        Compacto
                      </button>
                    </div>
                    <span className="small">{previewText.length} caracteres</span>
                  </div>
                  <pre>{previewText}</pre>
                  <div className="actions">
                    <CopyButton text={previewText} label="Copiar texto" sensitive />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="panel">
          <h2>
            <ClipboardCheck />
            Resumo do diagnóstico
          </h2>
          <p className="small flush">
            Tempo na tela: {elapsedMin < 1 ? 'menos de 1 min' : elapsedMin + ' min'}
          </p>
          {(i.tag || i.device) && (
            <p className="small">{[i.tag, i.device, i.area].filter(Boolean).join(' · ')}</p>
          )}
          {steps.length === 0 ? (
            <p className="small">
              Responda às perguntas ao lado para chegar direto à solução prática.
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
          <p className="small">
            {stored
              ? 'Mantido só em memória. Pause se quiser consultar uma ferramenta e voltar depois.'
              : 'Mantido só nesta tela.'}
          </p>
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
        </aside>
      </div>
    </section>
  )
}
