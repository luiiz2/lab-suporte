import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Activity,
  GraduationCap,
  Radio,
  Network,
  MonitorX,
  Cpu,
  HardDrive,
  Thermometer,
  Settings,
  Shield,
  ShieldAlert,
  Globe,
  RefreshCw,
  Cloud,
  Lock,
  BookOpen,
  ChevronRight,
  History,
  KeyRound,
  Keyboard,
  Mail,
  Mic,
  Monitor,
  Moon,
  Printer,
  Sun,
  Volume2,
  Wifi,
  Wrench,
  FolderOpen,
  AppWindow,
  Power,
  LayoutGrid,
  ShieldCheck,
  CloudOff,
  SearchX,
  LogOut,
  Clock,
  Eye,
  EyeOff,
} from 'lucide-react'
import { flows, type Flow } from './flows'
import { match, begin, makeTicket, type Draft, type Ticket } from './tickets'
import {
  readData,
  empty,
  commit as persist,
  wipe,
  purgeLegacy,
  hasData,
  idleLimit,
  type Data,
} from './storage'
import Records from './Records'
import Training from './Training'
import { tools, indexes } from './library'
import { Guide, Tools } from './Extras'
import { SearchBox } from './shared'
import Session from './Session'
import './App.css'
const nav = ['Diagnóstico', 'Histórico', 'Ferramentas', 'Treino', 'Guia']
const icons = [LayoutGrid, History, Wrench, GraduationCap, BookOpen]

const topics: Record<string, [typeof Activity, number]> = {
  rede: [Wifi, 1],
  impressora: [Printer, 2],
  lento: [Activity, 2],
  login: [KeyRound, 1],
  email: [Mail, 3],
  sistema: [AppWindow, 3],
  pasta: [FolderOpen, 1],
  video: [Monitor, 2],
  energia: [Power, 2],
  som: [Volume2, 2],
  microfone: [Mic, 2],
  usb: [Keyboard, 2],
  instavel: [Radio, 1],
  ip: [Network, 1],
  compartilhada: [Printer, 2],
  azul: [MonitorX, 3],
  ram: [Cpu, 2],
  disco: [HardDrive, 2],
  calor: [Thermometer, 2],
  driver: [Settings, 2],
  dominio: [Shield, 1],
  vpn: [Globe, 1],
  atualizacao: [RefreshCw, 3],
  bitlocker: [Lock, 2],
  onedrive: [Cloud, 3],
  certificado: [ShieldAlert, 1],
}
const categories = ['Todos', 'Rede e acesso', 'Equipamentos', 'Aplicativos']
function Home({
  start,
  db,
  resume,
  discard,
  go,
}: {
  start: (f: Flow) => void
  db: Data
  resume: () => void
  discard: () => void
  go: (p: number, tab?: number, q?: string) => void
}) {
  const [term, find] = useState('')
  const [group, filter] = useState(0)
  const items = flows.filter(
    (f) =>
      (!group || topics[f.id][1] === group) &&
      match([f.title, f.keywords, f.description].join(' '), term),
  )
  const q = term.trim()
  const results = q ? tools.map((_, i) => i).filter((i) => match(tools[i] + ' ' + indexes[i], q)) : []
  const records = q
    ? db.tickets.filter((t) => match([t.id, t.title, t.text, t.device, t.tag].join(' '), q)).length
    : 0
  const assets = q
    ? db.assets.filter((a) => match([a.tag, a.device, a.area, a.serial, a.note].join(' '), q)).length
    : 0
  return (
    <>
      {db.draft && (
        <div className="hint row">
          <div>
            <b>Atendimento em andamento</b>
            <div>
              {flows.find((f) => f.id === db.draft?.flow)?.title} · {db.draft.steps.length} resposta(s)
            </div>
          </div>
          <button className="primary" onClick={resume}>
            Retomar
          </button>
          <button className="link danger" onClick={discard}>
            Descartar
          </button>
        </div>
      )}
      <div className="workspace-head">
        <div className="workspace-top">
          <div>
            <h1>Qual é o problema?</h1>
            <p>
              Selecione o sintoma para iniciar o diagnóstico guiado em estações Windows 10 e 11.
            </p>
          </div>
          {!hasData(db) && (
            <div className="workspace-meta">
              <span className="meta-chip">
                <ShieldCheck />
                Sessão em memória · {idleLimit / 60000} min
              </span>
            </div>
          )}
        </div>
        <SearchBox
          value={term}
          onChange={find}
          placeholder="Buscar problema, ferramenta ou registro"
        />
      </div>

      {q && (
        <div className="actions">
          {!!records && (
            <button className="secondary" onClick={() => go(1, 0, q)}>
              Chamados ({records})
            </button>
          )}
          {!!assets && (
            <button className="secondary" onClick={() => go(2, 2, q)}>
              Equipamentos ({assets})
            </button>
          )}
          {results.map((i) => (
            <button key={i} className="secondary" onClick={() => go(2, i, q)}>
              {tools[i]}
            </button>
          ))}
          {match('treino treinamento simulador simulação aprendizado', q) && (
            <button className="secondary" onClick={() => go(3)}>
              Treinamento
            </button>
          )}
          {match('atalho atalhos guia manual ajuda win+r win+i win+x', q) && (
            <button className="secondary" onClick={() => go(4)}>
              Guia e atalhos
            </button>
          )}
        </div>
      )}
      <div className="row sectionTitle">
        <h2>
          {term || group ? 'Roteiros' : 'Problemas comuns'} <small>({items.length})</small>
        </h2>
        <div className="pills">
          {categories.map((s, i) => (
            <button key={s} aria-pressed={group === i} onClick={() => filter(i)}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="cards">
        {items.map((flow) => {
          const [Icon, cat] = topics[flow.id]
          return (
            <button key={flow.id} className="card" onClick={() => start(flow)}>
              <div className="card-head">
                <span className="tile">
                  <Icon />
                </span>
                <span className="card-cat">{categories[cat]}</span>
                <ChevronRight className="go" />
              </div>
              <strong>{flow.title}</strong>
              <span>{flow.description}</span>
            </button>
          )
        })}
      </div>
      {!items.length && (
        <div className="empty panel">
          <SearchX />
          <h3>Nenhum roteiro encontrado</h3>
          <button
            className="link"
            onClick={() => {
              find('')
              filter(0)
            }}
          >
            Limpar busca e filtros
          </button>
        </div>
      )}
    </>
  )
}

function App() {
  const [db, setDb] = useState<Data>(empty),
    [active, setActive] = useState(false)
  const [failure, warn] = useState(''),
    [saved, notice] = useState('')
  const [page, pageTo] = useState(0),
    [tab, change] = useState(0),
    [initial, search] = useState(''),
    [asset, choose] = useState('')
  const [dark, theme] = useState(() => {
    try {
      return (
        (localStorage.getItem('lab-tema') ??
          (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark'
      )
    } catch {
      return false
    }
  })
  const [online, connected] = useState(navigator.onLine),
    [ready, offline] = useState(location.protocol === 'file:')
  const [sessionId, setSessionId] = useState(0)
  const [remaining, setRemaining] = useState(idleLimit / 60000)
  const [shield, setShield] = useState(false)
  const shieldBtn = useRef<HTMLButtonElement>(null)
  const last = useRef(0)
  useEffect(() => {
    if (shield) shieldBtn.current?.focus()
  }, [shield])
  const end = useCallback((message: string) => {
    wipe()
    last.current = Date.now()
    setRemaining(idleLimit / 60000)
    setShield(false)
    setDb(empty)
    setActive(false)
    setSessionId((n) => n + 1)
    pageTo(0)
    change(0)
    search('')
    choose('')
    warn('')
    notice(message)
    window.scrollTo(0, 0)
  }, [])
  useEffect(() => {
    last.current = Date.now()
    try {
      purgeLegacy()
    } catch {
      /* Sem acesso ao localStorage: não há dados antigos para apagar */
    }
    function update() {
      connected(navigator.onLine)
    }
    function expireIfIdle(reset: boolean) {
      const now = Date.now()
      const elapsed = now - last.current
      const idle = elapsed >= idleLimit
      if (reset || idle) {
        last.current = now
        setRemaining(idleLimit / 60000)
      } else {
        setRemaining(Math.max(1, Math.ceil((idleLimit - elapsed) / 60000)))
      }
      if (idle && hasData(readData()))
        end('Sessão encerrada após ' + idleLimit / 60000 + ' minutos sem uso. Os dados foram apagados.')
    }
    const touch = () => expireIfIdle(true)
    const check = () => expireIfIdle(false)
    function leave(e: BeforeUnloadEvent) {
      if (hasData(readData())) e.preventDefault()
    }
    function gone() {
      if (hasData(readData())) end('Sessão encerrada ao sair da página. Os dados foram apagados.')
      else wipe()
    }
    const activity = ['pointerdown', 'keydown', 'input', 'wheel', 'touchstart']
    for (const t of activity) window.addEventListener(t, touch, { capture: true, passive: true })
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    window.addEventListener('beforeunload', leave)
    window.addEventListener('pagehide', gone)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    const timer = setInterval(check, 15000)
    if (import.meta.env.PROD && location.protocol !== 'file:' && 'serviceWorker' in navigator)
      navigator.serviceWorker
        .register('./sw.js')
        .then(() => navigator.serviceWorker.ready)
        .then(() => offline(true))
        .catch(() => offline(false))
    return () => {
      for (const t of activity) window.removeEventListener(t, touch, { capture: true })
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
      window.removeEventListener('beforeunload', leave)
      window.removeEventListener('pagehide', gone)
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
      clearInterval(timer)
    }
  }, [end])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])
  useEffect(() => {
    if (shield) {
      document.title = 'Tela oculta · Lab de Suporte'
    } else if (active && db.draft) {
      const title = flows.find((f) => f.id === db.draft?.flow)?.title
      document.title = (title ? title + ' · ' : '') + 'Lab de Suporte'
    } else if (page > 0) {
      document.title = nav[page] + ' · Lab de Suporte'
    } else {
      document.title = 'Lab de Suporte'
    }
  }, [shield, active, db.draft, page])
  function navigate(p: number, t = 0, q = '', id = '') {
    if (active && failure) {
      window.scrollTo(0, 0)
      return
    }
    setActive(false)
    pageTo(p)
    change(t)
    search(q)
    choose(id)
    notice('')
    window.scrollTo(0, 0)
  }
  function commit(data: Data) {
    try {
      setDb(persist(db, data))
      warn('')
      notice('')
      return true
    } catch (e) {
      warn(
        e instanceof Error && e.message.startsWith('Os dados')
          ? e.message
          : 'Não foi possível registrar na sessão. Copie seu texto antes de sair.',
      )
      return false
    }
  }
  function draft(d: Draft) {
    if (!commit({ ...db, draft: d })) setDb({ ...db, draft: d })
  }
  function open(d: Draft) {
    if (
      db.draft &&
      !confirm('Substituir o rascunho em andamento? Para mantê-lo, cancele e use Retomar.')
    )
      return
    draft(d)
    setActive(true)
    window.scrollTo(0, 0)
  }
  function discard() {
    if (!confirm('Descartar este rascunho? Chamados encerrados ficam preservados.')) return
    if (commit({ ...db, draft: null })) {
      setActive(false)
      window.scrollTo(0, 0)
    } else {
      setActive(false)
      try {
        setDb(readData())
      } catch {
        setDb(empty)
      }
      window.scrollTo(0, 0)
    }
  }
  function save() {
    const d = db.draft!
    const t = makeTicket(flows.find((f) => f.id === d.flow)!, d)
    if (commit({ ...db, draft: null, tickets: [t, ...db.tickets.filter((x) => x.id !== t.id)] })) {
      navigate(1)
      notice('Chamado salvo · ' + t.id)
    } else window.scrollTo(0, 0)
  }
  const dirty = hasData(db)
  const summaryParts = [
    db.tickets.length ? db.tickets.length + ' chamado(s)' : '',
    db.assets.length ? db.assets.length + ' equipamento(s)' : '',
    db.draft ? '1 rascunho' : '',
    db.checks.length ? db.checks.length + ' item(ns) de checklist' : '',
  ].filter(Boolean)
  function confirmEnd() {
    if (
      confirm(
        'Encerrar a sessão? Chamados, inventário, rascunho e listas desta sessão serão apagados. Copie antes o que precisar.',
      )
    )
      end('Sessão encerrada. Os dados foram apagados.')
  }
  const props = {
    db,
    commit,
    asset,
    initial,
    inventory: false,
    edit: (t: Ticket) => {
      if (t.draft) open({ ...t.draft, phase: 'fechar' })
    },
    history: (id: string) => navigate(1, 0, '', id),
  }
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <div hidden={shield}>
        <header className={active ? 'attending' : ''}>
        <div className="wrap bar">
          <button className="brand" onClick={() => navigate(0)}>
            <span>
              <Activity />
            </span>
            Lab de Suporte
          </button>
          <nav aria-label="Navegação principal">
            {nav.map((s, i) => {
              const Icon = icons[i]
              return (
                <button
                  key={s}
                  className={page === i && !active ? 'active' : ''}
                  aria-current={page === i && !active ? 'page' : undefined}
                  onClick={() => navigate(i)}
                >
                  <Icon aria-hidden="true" />
                  {s}
                </button>
              )
            })}
          </nav>
          <div className="right">
            <span className="status">
              {online ? <i /> : <CloudOff />}
              {!online ? 'Sem conexão' : ready ? 'Offline disponível' : 'Online'}
            </span>
            <button
              className="icon"
              aria-label={dark ? 'Tema claro' : 'Tema escuro'}
              onClick={() => {
                theme(!dark)
                try {
                  localStorage.setItem('lab-tema', dark ? 'light' : 'dark')
                } catch {
                  /* Tema só nesta sessão */
                }
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className={dirty ? 'icon end-active' : 'icon'}
              aria-label="Encerrar sessão"
              title="Encerrar sessão e apagar os dados"
              onClick={confirmEnd}
            >
              <LogOut />
            </button>
          </div>
        </div>
      </header>
      <main id="conteudo" key={sessionId} className={'wrap ' + (!active && page ? 'compact' : '')}>
        {dirty && (
          <div className={'session-bar' + (remaining <= 3 ? ' warning' : '')} role="status">
            <span>
              <Clock />
              <span>
                <b>Em memória:</b> {summaryParts.join(' · ')} · expira em {remaining} min
              </span>
            </span>
            <span className="session-actions">
              <button
                className="link"
                aria-label="Ocultar tela"
                title="Ocultar dados da tela temporariamente"
                onClick={() => setShield(true)}
              >
                <EyeOff />
                Ocultar
              </button>
              <button className="link danger" onClick={confirmEnd}>
                Limpar
              </button>
            </span>
          </div>
        )}
        {failure && (
          <p className="hint danger" role="alert">
            {failure}
          </p>
        )}
        {saved && (
          <p className="hint" role="status" aria-live="polite">
            {saved}
          </p>
        )}
        {active && db.draft ? (
          <Session
            d={db.draft}
            stored={!failure}
            assets={db.assets}
            change={draft}
            exit={discard}
            pause={() => navigate(0)}
            save={save}
          />
        ) : page === 0 ? (
          <Home
            db={db}
            go={navigate}
            start={(f) => open(begin(f))}
            resume={() => {
              setActive(true)
              window.scrollTo(0, 0)
            }}
            discard={discard}
          />
        ) : page === 1 ? (
          <Records {...props} />
        ) : page === 2 ? (
          <Tools
            key={initial}
            tab={tab}
            change={(n) => {
              change(n)
              search('')
            }}
            records={props}
            startFlow={(f) => open(begin(f))}
          />
        ) : page === 3 ? (
          <Training />
        ) : (
          <Guide />
        )}
      </main>
      <footer className="wrap row">
        <span>
          <ShieldCheck />
          Sessão temporária · v2.2
        </span>
        <button className="link" onClick={() => navigate(4)}>
          Como usar
          <ChevronRight />
        </button>
      </footer>
      </div>
      {shield && (
        <div className="shield" role="dialog" aria-modal="true" aria-label="Tela oculta">
          <div className="panel shield-box">
            <ShieldCheck />
            <h2>Tela oculta</h2>
            <p>
              Os dados continuam apenas em memória e expiram automaticamente após {idleLimit / 60000}{' '}
              minutos sem uso.
            </p>
            <div className="actions">
              <button ref={shieldBtn} className="primary" onClick={() => setShield(false)}>
                <Eye />
                Voltar à sessão
              </button>
              <button className="secondary danger" onClick={confirmEnd}>
                <LogOut />
                Encerrar sessão
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
export default App
