import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
  Video,
  Bluetooth,
  MonitorSmartphone,
  BookOpen,
  ChevronRight,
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
  Eye,
  EyeOff,
} from 'lucide-react'
import { flows, flowById, flowSearch, type Flow } from './flows'
import {
  match,
  matchNormalized,
  queryWords,
  begin,
  type Draft,
  type Asset,
} from './tickets'
import {
  readData,
  empty,
  commit as persist,
  wipe,
  purgeLegacy,
  hasData,
  type Data,
} from './storage'
import Training from './Training'
import { tools, normalizedToolIndexes } from './library'
import Tools from './Tools'
import Guide from './Guide'
import { SearchBox } from './shared'
import Session from './Session'
import './App.css'
const nav = ['Diagnóstico', 'Ferramentas', 'Treino', 'Guia']
const icons = [LayoutGrid, Wrench, GraduationCap, BookOpen]

const categories = [
  'Todos',
  'Rede e VPN',
  'Acesso e contas',
  'Impressão',
  'Sistema',
  'Equipamentos',
  'Áudio e vídeo',
  'Aplicativos',
] as const

const iconMap: Record<string, typeof Activity> = {
  activity: Activity,
  wifi: Wifi,
  printer: Printer,
  keyround: KeyRound,
  mail: Mail,
  appwindow: AppWindow,
  folderopen: FolderOpen,
  monitor: Monitor,
  power: Power,
  volume2: Volume2,
  mic: Mic,
  keyboard: Keyboard,
  radio: Radio,
  network: Network,
  monitorx: MonitorX,
  cpu: Cpu,
  harddrive: HardDrive,
  thermometer: Thermometer,
  settings: Settings,
  shield: Shield,
  shieldalert: ShieldAlert,
  globe: Globe,
  refreshcw: RefreshCw,
  lock: Lock,
  cloud: Cloud,
  video: Video,
  bluetooth: Bluetooth,
  monitorsmartphone: MonitorSmartphone,
}

const topics: Record<string, [typeof Activity, number]> = {
  rede: [Wifi, 1],
  instavel: [Radio, 1],
  ip: [Network, 1],
  vpn: [Globe, 1],
  pasta: [FolderOpen, 1],
  certificado: [ShieldAlert, 1],
  login: [KeyRound, 2],
  dominio: [Shield, 2],
  impressora: [Printer, 3],
  compartilhada: [Printer, 3],
  lento: [Activity, 4],
  azul: [MonitorX, 4],
  atualizacao: [RefreshCw, 4],
  bitlocker: [Lock, 4],
  video: [Monitor, 5],
  energia: [Power, 5],
  usb: [Keyboard, 5],
  ram: [Cpu, 5],
  disco: [HardDrive, 5],
  calor: [Thermometer, 5],
  driver: [Settings, 5],
  bluetooth: [Bluetooth, 5],
  dock: [MonitorSmartphone, 5],
  som: [Volume2, 6],
  microfone: [Mic, 6],
  reuniao: [Video, 6],
  email: [Mail, 7],
  sistema: [AppWindow, 7],
  onedrive: [Cloud, 7],
}

function flowMeta(f: Flow): [typeof Activity, number] {
  const mapped = topics[f.id]
  if (mapped) return mapped
  return [(f.icon && iconMap[f.icon]) || Activity, f.category ?? 4]
}
function Home({
  start,
  db,
  selectedAsset,
  clearAsset,
  resume,
  discard,
  go,
}: {
  start: (f: Flow) => void
  db: Data
  selectedAsset?: Asset
  clearAsset: () => void
  resume: () => void
  discard: () => void
  go: (p: number, tab?: number, q?: string) => void
}) {
  const [term, find] = useState('')
  const [group, filter] = useState(0)
  const q = term.trim()
  const words = useMemo(() => queryWords(term), [term])
  const categoryCounts = useMemo(
    () =>
      categories.map((_, idx) =>
        idx === 0 ? flows.length : flows.filter((f) => flowMeta(f)[1] === idx).length,
      ),
    [],
  )
  const items = useMemo(
    () =>
      flows.filter(
        (f) =>
          (!group || flowMeta(f)[1] === group) &&
          (!words.length || matchNormalized(flowSearch.get(f.id) ?? '', words)),
      ),
    [group, words],
  )
  const results = useMemo(
    () =>
      words.length
        ? tools
            .map((_, i) => i)
            .filter((i) => matchNormalized(normalizedToolIndexes[i], words))
        : [],
    [words],
  )
  const assets = useMemo(
    () =>
      q
        ? db.assets.filter((a) => match([a.tag, a.device, a.area, a.serial, a.note].join(' '), q))
            .length
        : 0,
    [db.assets, q],
  )
  return (
    <>
      {selectedAsset && (
        <div className="hint row" role="status">
          <div>
            <b>Equipamento selecionado para o próximo atendimento</b>
            <div>
              {selectedAsset.tag} · {selectedAsset.device}
              {selectedAsset.area ? ' · ' + selectedAsset.area : ''} — escolha o sintoma abaixo.
            </div>
          </div>
          <button className="link" onClick={clearAsset}>
            Desmarcar
          </button>
        </div>
      )}
      {db.draft && (
        <div className="hint row">
          <div>
            <b>Atendimento em andamento</b>
            <div>
              {flowById.get(db.draft.flow)?.title} · {db.draft.steps.length} resposta(s)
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
                Sem gravação · sem histórico
              </span>
            </div>
          )}
        </div>
        <SearchBox
          value={term}
          onChange={find}
          placeholder="Buscar problema ou ferramenta"
        />
      </div>

      {q && (
        <div className="actions">
          {!!assets && (
            <button className="secondary" onClick={() => go(1, 2, q)}>
              Equipamentos ({assets})
            </button>
          )}
          {results.map((i) => (
            <button key={i} className="secondary" onClick={() => go(1, i, q)}>
              {tools[i]}
            </button>
          ))}
          {match('treino treinamento simulador simulação aprendizado', q) && (
            <button className="secondary" onClick={() => go(2)}>
              Treinamento
            </button>
          )}
          {match('atalho atalhos guia manual ajuda win+r win+i win+x', q) && (
            <button className="secondary" onClick={() => go(3)}>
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
            <button
              key={s}
              aria-label={s}
              aria-pressed={group === i}
              onClick={() => filter(i)}
            >
              {s}
              <span className="pill-count" aria-hidden="true">
                {categoryCounts[i]}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="cards">
        {items.map((flow) => {
          const [Icon, cat] = flowMeta(flow)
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
    [initial, search] = useState('')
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
  const [waitingSw, setWaitingSw] = useState<ServiceWorker | null>(null)
  const [sessionId, setSessionId] = useState(0)
  const [pickedAsset, setPickedAsset] = useState<Asset | undefined>(undefined)
  const [shield, setShield] = useState(false)
  const shieldBtn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (shield) shieldBtn.current?.focus()
  }, [shield])
  const end = useCallback((message: string) => {
    wipe()
    setShield(false)
    setPickedAsset(undefined)
    setDb(empty)
    setActive(false)
    setSessionId((n) => n + 1)
    pageTo(0)
    change(0)
    search('')
    warn('')
    notice(message)
    window.scrollTo(0, 0)
  }, [])
  useEffect(() => {
    try {
      purgeLegacy()
    } catch {
      /* Sem acesso ao localStorage: não há dados antigos para apagar */
    }
    function update() {
      connected(navigator.onLine)
    }
    function gone() {
      wipe()
    }
    window.addEventListener('pagehide', gone)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    let reloading = false
    const hadController = 'serviceWorker' in navigator && !!navigator.serviceWorker.controller
    function onControllerChange() {
      if (!hadController || reloading) return
      reloading = true
      location.reload()
    }
    if (import.meta.env.PROD && location.protocol !== 'file:' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange)
      navigator.serviceWorker
        .register('./sw.js')
        .then((reg) => {
          if (reg.waiting) setWaitingSw(reg.waiting)
          reg.addEventListener('updatefound', () => {
            const nextSw = reg.installing
            if (!nextSw) return
            nextSw.addEventListener('statechange', () => {
              if (nextSw.state === 'installed' && navigator.serviceWorker.controller) {
                setWaitingSw(nextSw)
              }
            })
          })
          return navigator.serviceWorker.ready
        })
        .then(() => offline(true))
        .catch(() => offline(false))
    }
    return () => {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange)
      }
      window.removeEventListener('pagehide', gone)
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])
  useEffect(() => {
    if (shield) {
      document.title = 'Tela oculta · Lab de Suporte'
    } else if (active && db.draft) {
      const title = flowById.get(db.draft.flow)?.title
      document.title = (title ? title + ' · ' : '') + 'Lab de Suporte'
    } else if (page > 0) {
      document.title = nav[page] + ' · Lab de Suporte'
    } else {
      document.title = 'Lab de Suporte'
    }
  }, [shield, active, db.draft, page])
  function navigate(p: number, t = 0, q = '') {
    if (active && failure) {
      window.scrollTo(0, 0)
      return
    }
    setActive(false)
    pageTo(p)
    change(t)
    search(q)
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
          : 'Não foi possível manter os dados em memória. Copie seu texto antes de sair.',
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
    setPickedAsset(undefined)
    setActive(true)
    window.scrollTo(0, 0)
  }
  function discard() {
    if (!confirm('Descartar este atendimento em andamento?')) return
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
  function finish() {
    if (commit({ ...db, draft: null })) {
      navigate(0)
      notice('Atendimento concluído. Nenhum dado foi salvo no histórico.')
    } else {
      setDb({ ...db, draft: null })
      navigate(0)
      notice('Atendimento concluído. Nenhum dado foi salvo no histórico.')
    }
  }
  const dirty = hasData(db)
  const summaryParts = [
    db.draft ? '1 rascunho' : '',
    db.assets.length ? db.assets.length + ' equipamento(s)' : '',
    db.checks.length ? db.checks.length + ' item(ns) de checklist' : '',
  ].filter(Boolean)
  function confirmEnd() {
    if (
      confirm(
        'Encerrar a sessão? O atendimento em andamento, o inventário e as listas desta sessão serão apagados. Copie antes o que precisar.',
      )
    )
      end('Sessão encerrada. Os dados foram apagados.')
  }
  const inventoryProps = {
    db,
    commit,
    initial,
    attend: (a: Asset) => {
      setPickedAsset(a)
      navigate(0)
    },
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
            <div className="session-bar" role="status">
              <span>
                <ShieldCheck />
                <span>
                  <b>Em memória:</b> {summaryParts.join(' · ')} · apaga ao recarregar ou encerrar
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
                  Encerrar
                </button>
              </span>
            </div>
          )}
          {waitingSw && (
            <div className="hint row" role="status" aria-live="polite">
              <span>
                {dirty
                  ? 'Nova versão pronta. Copie o atendimento em andamento e encerre a sessão para atualizar sem perder dados.'
                  : 'Nova versão do aplicativo disponível.'}
              </span>
              {!dirty && (
                <button
                  className="primary"
                  onClick={() => waitingSw.postMessage('SKIP_WAITING')}
                >
                  Atualizar agora
                </button>
              )}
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
              finish={finish}
            />
          ) : page === 0 ? (
            <Home
              db={db}
              selectedAsset={pickedAsset}
              clearAsset={() => setPickedAsset(undefined)}
              go={navigate}
              start={(f) => open(begin(f, pickedAsset))}
              resume={() => {
                setActive(true)
                window.scrollTo(0, 0)
              }}
              discard={discard}
            />
          ) : page === 1 ? (
            <Tools
              key={initial}
              tab={tab}
              change={(n) => {
                change(n)
                search('')
              }}
              inventory={inventoryProps}
              startFlow={(f) => open(begin(f))}
            />
          ) : page === 2 ? (
            <Training />
          ) : (
            <Guide />
          )}
        </main>
        <footer className="wrap row">
          <span>
            <ShieldCheck />
            Sessão em memória · v3.0
          </span>
          <button className="link" onClick={() => navigate(3)}>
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
              Os dados continuam apenas na memória desta página e só são apagados ao recarregar,
              fechar ou tocar em Encerrar sessão.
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
