import { useEffect, useState } from 'react'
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
  Globe,
  RefreshCw,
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
} from 'lucide-react'
import { flows, type Flow } from './flows'
import { match, begin, makeTicket, type Draft, type Ticket } from './tickets'
import { readData, empty, commit as persist, key, type Data } from './storage'
import Records from './Records'
import Training from './Training'
import { tools, indexes } from './library'
import { Guide, Tools } from './Extras'
import { SearchBox } from './shared'
import Session from './Session'
import Art from './Art'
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
      <div className="hero">
        <div>
          <div className="over">
            <span />
            Novo atendimento
          </div>
          <h1>Qual é o problema?</h1>
          <p>Escolha o sintoma para iniciar um atendimento.</p>
          <SearchBox
            value={term}
            onChange={find}
            placeholder="Buscar problema, ferramenta ou registro"
          />
        </div>
        <Art />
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
            <button key={i} className="secondary" onClick={() => go(2, i)}>
              {tools[i]}
            </button>
          ))}
          {match('treino treinamento simulador simulação aprendizado', q) && (
            <button className="secondary" onClick={() => go(3)}>
              Treinamento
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
          const [Icon] = topics[flow.id]
          return (
            <button key={flow.id} className="card" onClick={() => start(flow)}>
              <span className="tile">
                <Icon />
              </span>
              <ChevronRight className="go" />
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
  useEffect(() => {
    function read() {
      try {
        setDb(readData())
        warn('')
      } catch {
        warn(
          'Dados locais indisponíveis ou inválidos. Os registros foram preservados. Não feche a tela antes de copiar o texto.',
        )
      }
    }
    function update() {
      connected(navigator.onLine)
    }
    read()
    function conflict(e: StorageEvent) {
      if (e.key === key || !e.key)
        warn('Os dados mudaram em outra aba. Preserve seu texto e recarregue.')
    }
    window.addEventListener('storage', conflict)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    if (import.meta.env.PROD && location.protocol !== 'file:' && 'serviceWorker' in navigator)
      navigator.serviceWorker
        .register('./sw.js')
        .then(() => navigator.serviceWorker.ready)
        .then(() => offline(true))
        .catch(() => offline(false))
    return () => {
      window.removeEventListener('storage', conflict)
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])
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
          : 'Não foi possível salvar. Verifique o espaço e as permissões do navegador. Copie seu texto antes de sair.',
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
      <header className={active ? 'attending' : ''}>
        <div className="wrap bar">
          <button className="brand" onClick={() => navigate(0)}>
            <span>
              <Activity />
            </span>
            Lab de Suporte
          </button>
          <nav>
            {nav.map((s, i) => {
              const Icon = icons[i]
              return (
                <button key={s} className={page === i ? 'active' : ''} onClick={() => navigate(i)}>
                  <Icon />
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
          </div>
        </div>
      </header>
      <main className={'wrap ' + (!active && page ? 'compact' : '')}>
        {failure && (
          <p className="hint danger" role="alert">
            {failure}
          </p>
        )}
        {saved && (
          <p className="hint" role="status">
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
            tab={tab}
            change={(n) => {
              change(n)
              search('')
            }}
            records={props}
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
          Dados locais · v2.0
        </span>
        <button className="link" onClick={() => navigate(4)}>
          Como usar
          <ChevronRight />
        </button>
      </footer>
    </>
  )
}
export default App
