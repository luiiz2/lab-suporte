import { useCallback, useEffect, useState } from 'react'
import {
  Check,
  X,
  HelpCircle,
  Lightbulb,
  ClipboardCheck,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react'
import Examples from './Examples'
import { CopyButton } from './shared'
import { current, depth, flowById, type Flow, type Question, type Step, type Answer } from './flows'
import {
  status,
  valid,
  makeTicket,
  buildCompactTicket,
  type Info,
  type Draft,
  type Asset,
  type Priority,
} from './tickets'
const risks: Record<string, string> = {
  rede: 'Use somente destinos autorizados. Trocar DNS ou IP pode interromper o serviço. Alterações de rede podem exigir administrador.',
  impressora:
    'Confirme o destino. Preserve trabalhos de terceiros. Instalar drivers e gerenciar o serviço de impressão pode exigir administrador.',
  lento: 'Salve o trabalho. Não encerre processos do sistema ou de proteção.',
  login: 'Não peça senhas nem códigos. Repetir tentativas pode bloquear a conta.',
  email: 'Não envie mensagens duplicadas e não copie conteúdo pessoal.',
  sistema: 'Não repita transações nem ignore avisos de certificado.',
  pasta: 'Respeite os acessos existentes. Alteração de permissões cabe ao gestor.',
  video: 'Observe as conexões sem desmontar o monitor ou interromper a estação.',
  energia:
    'Em caso de líquido, cheiro de queimado, calor ou dano, interrompa o teste e acione manutenção.',
  som: 'Mantenha o volume baixo para evitar desconforto.',
  microfone: 'Teste com consentimento fora de reuniões. Não grave o ambiente.',
  usb: 'Não desconecte outros dispositivos. Use somente periféricos autorizados.',
  instavel: 'Não desconecte a rede de trabalho durante uma operação.',
  ip: 'Não altere endereços. Mudanças exigem permissão administrativa e podem interromper a rede.',
  compartilhada:
    'Não reinicie o servidor nem limpe a fila coletiva. Administração da fila requer permissão.',
  azul: 'Não provoque a falha. Registros restritos e despejos exigem suporte autorizado.',
  ram: 'Não reinicie com arquivos abertos. Agende testes de memória com o administrador.',
  disco: 'Se houver falha de leitura, preserve os dados. Não execute reparos antes da avaliação.',
  calor: 'Sinais de perigo exigem interrupção imediata. Não faça testes de carga nem abra o gabinete.',
  driver: 'Alterar drivers pode parar o equipamento e exigir privilégios de administrador.',
  dominio: 'Só a equipe autorizada administra contas e vínculo com o domínio. Nunca guarde credenciais.',
  vpn: 'Não desative proteções, não mude perfis e não registre códigos de autenticação.',
  atualizacao:
    'Reiniciar pode causar perda de trabalho. Reparos e mudanças de política cabem ao administrador.',
  bitlocker:
    'Nunca formate o disco nem altere TPM/Secure Boot por tentativa. A chave de recuperação exige validação de identidade.',
  onedrive:
    'Não desvincule a conta nem apague pastas sincronizadas sem verificar arquivos ainda não enviados à nuvem.',
  certificado:
    'Nunca ignore alertas de certificado HTTPS nem solicite a senha PIN de tokens ou cartões digitais.',
  reuniao:
    'Não altere políticas globais de privacidade sem autorização e não exponha conversas ou telas confidenciais durante testes.',
  bluetooth:
    'Emparelhe somente acessórios autorizados. Evite instalar drivers Bluetooth de fontes não oficiais.',
  dock: 'Salve o trabalho aberto antes de desconectar a dock station, especialmente se houver discos ou rede ligados nela.',
}
type Props = {
  d: Draft
  assets: Asset[]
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
export default function Session({ d, assets, change, exit, pause, finish, stored }: Props) {
  const [editing, edit] = useState(false)
  const [notes, remember] = useState<Record<string, string>>({})
  const [compact, setCompact] = useState(false)
  const [elapsedMin, setElapsedMin] = useState(0)
  const { steps, previous, info: i, phase } = d
  useEffect(() => {
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('.session h1')?.focus({ preventScroll: true })
  }, [phase, steps.length, editing])
  useEffect(() => {
    const sync = () => setElapsedMin(Math.max(0, Math.floor((Date.now() - d.time) / 60000)))
    sync()
    const t = setInterval(sync, 30000)
    return () => clearInterval(t)
  }, [d.time])
  const f = flowById.get(d.flow)
  const answer = useCallback(
    (ans: Answer) => {
      if (!f) return
      const curId = identify(f, steps)
      const step = { id: curId, answer: ans, note: d.pending.trim() }
      const changed = previous.length > 0 && previous[0].answer !== ans
      if (changed) remember({})
      const next = changed ? [] : previous.slice(1)
      const path = [...steps, step]
      const res = current(f, path)
      change({
        ...d,
        steps: path,
        previous: next,
        pending: next[0]?.note ?? (changed ? '' : (notes[identify(f, path)] ?? '')),
        phase: 'question' in res ? 'testar' : 'fechar',
        ...(changed ? { forward: false, info: { ...i, result: '', team: '', cause: '', proof: '' } } : {}),
      })
    },
    [f, steps, previous, d, notes, i, change],
  )
  useEffect(() => {
    if (editing || phase !== 'testar' || !f) return
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const el = document.activeElement
      if (
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        el instanceof HTMLSelectElement ||
        (el as HTMLElement | null)?.isContentEditable
      )
        return
      if (e.key === '1') {
        e.preventDefault()
        answer('Sim')
      } else if (e.key === '2') {
        e.preventDefault()
        answer('Não')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editing, phase, f, answer])
  if (!f) return null
  const flow = f
  const riskNote = flow.risk ?? risks[flow.id] ?? 'Siga apenas procedimentos autorizados e preserve os dados do usuário.'
  const n = current(flow, steps)
  const id = identify(flow, steps)
  const patch = (v: Partial<Draft>) => change({ ...d, ...v })
  const update = (v: Partial<Info>) => patch({ info: { ...i, ...v } })
  const input = (field: keyof Info, label: string) => (
    <label>
      {label}
      <input
        maxLength={150}
        autoComplete="off"
        value={i[field]}
        onChange={(e) =>
          update({ [field]: e.target.value, ...(field === 'tag' ? { assetId: '' } : {}) })
        }
      />
    </label>
  )
  const phaseNames = ['Identificação', 'Diagnóstico', 'Resultado', 'Revisão']
  const stage = editing ? 0 : ['identificar', 'testar', 'fechar', 'revisar'].indexOf(phase)
  function back() {
    if (editing) {
      if (i.problem.trim()) edit(false)
      else alert('Informe o problema relatado para continuar.')
      return
    }
    if (phase === 'identificar') return pause()
    if (phase === 'revisar') return patch({ phase: 'fechar' })
    const last = steps.at(-1)
    if (!last) return patch({ phase: 'identificar' })
    if (phase === 'testar') remember({ ...notes, [id]: d.pending })
    patch({
      steps: steps.slice(0, -1),
      phase: 'testar',
      pending: last.note ?? '',
      previous: [last, ...previous],
    })
  }
  const ticket = !editing && phase === 'revisar' ? makeTicket(flow, d) : null
  const previewText =
    ticket && 'title' in n
      ? compact
        ? buildCompactTicket(f, steps, n, i, ticket.date, ticket.id)
        : ticket.text
      : ''
  return (
    <section className="session">
      <div className="row top">
        <button className="link" onClick={back}>
          <ArrowLeft />
          Voltar
        </button>
        <span>{f.title}</span>
        <button className="link" disabled={!stored} onClick={pause}>
          Pausar
        </button>
      </div>
      <div className="split">
        <div className="panel">
          <div className="progress" aria-label={'Etapa ' + (stage + 1) + ' de 4'}>
            {phaseNames.map((label, j) => (
              <span key={label} className={stage >= j ? 'reached' : ''} />
            ))}
          </div>
          <div className="over">
            {stage + 1}/4 · {phaseNames[stage]}
          </div>
          {editing || phase === 'identificar' ? (
            <>
              <h1 tabIndex={-1}>Dados do atendimento</h1>
              <p className="small">
                Use apenas dados autorizados. Não registre credenciais, dados clínicos ou nomes de
                pacientes.
              </p>
              {assets.length > 0 && (
                <label>
                  Selecionar do inventário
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
                {input('device', 'Equipamento')}
                {input('tag', 'Patrimônio')}
                {input('area', 'Setor')}
              </div>
              <label>
                Problema relatado
                <textarea
                  value={i.problem}
                  rows={2}
                  maxLength={1500}
                  onChange={(e) =>
                    patch({
                      info: { ...i, problem: e.target.value },
                      phase: phase === 'revisar' ? 'fechar' : phase,
                    })
                  }
                />
              </label>
              <div className="fields">
                {input('user', 'Solicitante')}
                {input('tech', 'Técnico responsável')}
                <label>
                  Sistema
                  <select value={i.system} onChange={(e) => update({ system: e.target.value })}>
                    {['Não identificado', 'Windows 11', 'Windows 10', 'Outro'].map((v) => (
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
                    <option value="Normal">Normal (individual)</option>
                    <option value="Alta">Alta (setor ou urgente)</option>
                    <option value="Crítica">Crítica (parada ou risco de dados)</option>
                  </select>
                </label>
              </div>
              <p className="small">
                Somente o relato é obrigatório. Para conferir a versão, use Windows + R, digite winver e
                pressione Enter.
              </p>
              <button
                disabled={!i.problem.trim()}
                className="primary full"
                onClick={() => (editing ? edit(false) : patch({ phase: 'testar' }))}
              >
                {editing ? 'Continuar atendimento' : 'Iniciar diagnóstico'}
                <ArrowRight />
              </button>
            </>
          ) : phase === 'testar' && 'question' in n ? (
            <div key={id}>
              <div className="small">
                Pergunta {steps.length + 1} ·{' '}
                {depth(f, n) > 1
                  ? 'até ' + (depth(f, n) - 1) + ' depois desta'
                  : 'última desta sequência'}
              </div>
              <h1 tabIndex={-1}>{n.question}</h1>
              <h3>Como verificar</h3>
              <ol>
                {n.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              {n.command && (
                <div className="command">
                  <code>{n.command}</code>
                  <CopyButton text={n.command} />
                </div>
              )}
              <Examples name={f.id + '.' + id} expected={n.yes[0]} other={n.no[0]} />
              <details className="why">
                <summary>
                  <Lightbulb />
                  Por que testar isso?
                  <ChevronDown />
                </summary>
                <p>{n.why}</p>
              </details>
              <p className="small">
                <ShieldCheck /> {riskNote}
              </p>
              <details open={!!d.pending || undefined} className="observation">
                <summary>
                  Registrar observação do teste
                  <ChevronDown />
                </summary>
                <textarea
                  aria-label="Observação do teste"
                  maxLength={600}
                  rows={2}
                  placeholder="Código de erro, valor observado ou impedimento"
                  value={d.pending}
                  onChange={(e) => patch({ pending: e.target.value })}
                />
              </details>
              <h3>O que você encontrou?</h3>
              {previous.length > 0 && (
                <p className="small">
                  Antes você marcou “{previous[0].answer}”. Mudar de caminho pede uma nova confirmação do
                  resultado.
                </p>
              )}
              <div className="choices">
                <button onClick={() => answer('Sim')}>
                  <strong>
                    <Check />
                    Sim
                    <kbd className="kbd-hint" aria-hidden="true">
                      1
                    </kbd>
                  </strong>
                  {n.yes[0]}
                </button>
                <button onClick={() => answer('Não')}>
                  <strong>
                    <X />
                    Não
                    <kbd className="kbd-hint" aria-hidden="true">
                      2
                    </kbd>
                  </strong>
                  {n.no[0]}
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
          ) : phase === 'fechar' && 'title' in n ? (
            <>
              <h1 tabIndex={-1}>{n.title}</h1>
              <p className="small">Avaliação inicial baseada nas suas respostas. {riskNote}</p>
              <div className="hint">
                <b>O que fazer agora</b>
                <p>{n.action}</p>
              </div>
              <details open={!!i.cause || undefined}>
                <summary>
                  Documentar uma causa confirmada
                  <ChevronDown />
                </summary>
                <p className="small">Deixe em branco se for apenas uma hipótese.</p>
                {input('cause', 'Causa confirmada')}
                {input('proof', 'Evidência da confirmação')}
              </details>
              <label>
                O que você fez de fato?
                <textarea
                  rows={3}
                  maxLength={3000}
                  placeholder="Deixe em branco se não houve intervenção."
                  value={i.action}
                  onChange={(e) =>
                    patch({
                      forward: false,
                      info: { ...i, action: e.target.value, result: '', team: '' },
                    })
                  }
                />
              </label>
              <h3>Como confirmar o resultado</h3>
              <p>{f.test}</p>
              <h3>Funcionou no reteste?</h3>
              <div className="actions">
                {['Sim', 'Não', 'Não testei'].map((s) => (
                  <button
                    key={s}
                    className={i.result === s ? 'primary' : 'secondary'}
                    aria-pressed={i.result === s}
                    onClick={() => patch({ forward: false, info: { ...i, result: s, team: '' } })}
                  >
                    {s}
                  </button>
                ))}
              </div>
              {i.result && i.result !== 'Sim' && (
                <>
                  <div className="hint">
                    <b>Próximo passo</b>
                    <p>{n.next}</p>
                  </div>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={d.forward}
                      onChange={(e) => patch({ forward: e.target.checked, info: { ...i, team: '' } })}
                    />
                    Já encaminhei o chamado
                  </label>
                  {d.forward && input('team', 'Equipe que recebeu')}
                </>
              )}
              <label>
                Observações
                <textarea
                  value={i.note}
                  rows={2}
                  maxLength={3000}
                  onChange={(e) => update({ note: e.target.value })}
                />
              </label>
              <div className="row">
                <b>
                  {valid(d)
                    ? 'Status · ' + status(i)
                    : !i.result
                      ? 'Informe o reteste.'
                      : d.forward && !i.team.trim()
                        ? 'Informe a equipe.'
                        : 'Informe a evidência da causa.'}
                </b>
                <button
                  className="primary"
                  disabled={!valid(d)}
                  onClick={() => patch({ phase: 'revisar' })}
                >
                  Revisar chamado
                  <ArrowRight />
                </button>
              </div>
            </>
          ) : (
            ticket && (
              <>
                <h1 tabIndex={-1}>Confira o chamado</h1>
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
                <p className="small">
                  Copie o texto para o sistema oficial antes de concluir. Nenhum histórico fica salvo
                  neste aplicativo.
                </p>
                <div className="actions">
                  <CopyButton text={previewText} label="Copiar chamado" sensitive />
                  <button className="primary" onClick={finish}>
                    <Check />
                    Concluir atendimento
                  </button>
                </div>
                <button className="link" onClick={back}>
                  Editar resultado
                </button>
              </>
            )
          )}
        </div>
        <aside className="panel">
          <h3>
            <ClipboardCheck />
            {d.id}
          </h3>
          <p className="small flush">
            Tempo decorrido: {elapsedMin < 1 ? 'menos de 1 min' : elapsedMin + ' min'}
          </p>
          {stage > 0 && (
            <>
              <b>{i.problem}</b>
              <p className="small">{[i.tag, i.device, i.system].filter(Boolean).join(' · ')}</p>
              <button className="link" onClick={() => edit(true)}>
                Editar identificação
              </button>
            </>
          )}
          {steps.map((s) => (
            <div className="entry" key={s.id}>
              {(f.nodes[s.id] as Question).question}
              <b>{s.answer}</b>
              {s.note}
            </div>
          ))}
          <p className="small">
            {stored
              ? 'Rascunho só em memória. Pause para consultar ferramentas; ao concluir, recarregar ou encerrar, ele é apagado.'
              : 'Rascunho em memória. Não feche esta tela.'}
          </p>
          <button className="link danger" onClick={exit}>
            Descartar rascunho
          </button>
        </aside>
      </div>
    </section>
  )
}
