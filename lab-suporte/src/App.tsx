import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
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
  BookCheck,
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
  SlidersHorizontal,
  ChevronDown,
} from 'lucide-react'
import {
  flowSummaries,
  flowSummaryById,
  flowSummarySearch,
  type FlowSummary,
} from './catalogIndex'
import {
  match,
  matchNormalized,
  queryWords,
  scoreFlowQuery,
  suggestSearchTerms,
  begin,
  type Draft,
} from './tickets'
import { SearchBox } from './shared'
import ErrorBoundary from './ErrorBoundary'
import TabErrorBoundary from './TabErrorBoundary'
import Guide from './Guide'
import {
  clearLegacyStorage,
  readFlagPreference,
  readThemePreference,
  writeFlagPreference,
  writeThemePreference,
} from './storage'
import {
  hasActiveTraining,
  initialTrainingState,
  isSessionDirty,
  type TrainingState,
} from './trainingState'
import { parseTabFromLocation, tabSlugs } from './utils'
import './App.css'
import './Home.css'

const Session = lazy(() => import('./Session'))
const Procedures = lazy(() => import('./Procedures'))
const Tools = lazy(() => import('./Tools'))
const Training = lazy(() => import('./Training'))

type ToolIndexData = { tools: string[]; normalizedToolIndexes: string[] }
let toolIndexCache: ToolIndexData | null = null
let toolIndexPromise: Promise<ToolIndexData> | null = null
function loadToolIndex(): Promise<ToolIndexData> {
  if (toolIndexCache) return Promise.resolve(toolIndexCache)
  if (!toolIndexPromise) {
    toolIndexPromise = import('./library').then((m) => {
      toolIndexCache = { tools: m.tools, normalizedToolIndexes: m.normalizedToolIndexes }
      return toolIndexCache
    })
  }
  return toolIndexPromise
}

const nav = ['Diagnóstico', 'Procedimentos', 'Ferramentas', 'Treino', 'Guia']
const icons = [LayoutGrid, BookCheck, Wrench, GraduationCap, BookOpen]

const categories = [
  'Todos',
  'Rede e VPN',
  'Acesso e contas',
  'Impressão',
  'Sistema',
  'Equipamentos',
  'Áudio e vídeo',
  'Aplicativos',
  'AD e Identidade',
  'Microsoft 365',
  'Infra de Redes',
  'Linux',
  'Avançado N2',
] as const

const platforms = ['Todas', 'Windows', 'Linux', 'Rede/Infra', 'Nuvem/M365', 'Multiplataforma'] as const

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

function flowMeta(f: FlowSummary): [typeof Activity, number] {
  const mapped = topics[f.id]
  if (mapped) return mapped
  return [(f.icon && iconMap[f.icon]) || Activity, f.category ?? 4]
}

function Home({
  start,
  draft,
  resume,
  discard,
  go,
  beginner,
  showOnboarding,
  activateBeginner,
  dismissOnboarding,
}: {
  start: (f: FlowSummary) => void
  draft: Draft | null
  resume: () => void
  discard: () => void
  go: (p: number, tab?: number, q?: string) => void
  beginner: boolean
  showOnboarding: boolean
  activateBeginner: () => void
  dismissOnboarding: () => void
}) {
  const [term, find] = useState('')
  const [group, filter] = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  const [tierOverride, setTierOverride] = useState<{
    beginner: boolean
    value: 'Todos' | 'N1' | 'N2'
  } | null>(null)
  const [platform, setPlatform] = useState<(typeof platforms)[number]>('Todas')
  const [toolIdx, setToolIdx] = useState<ToolIndexData | null>(toolIndexCache)
  const q = term.trim()
  const words = useMemo(() => queryWords(term), [term])
  const effectiveOverride = tierOverride?.beginner === beginner ? tierOverride.value : null
  const tier: 'Todos' | 'N1' | 'N2' = effectiveOverride ?? (beginner ? 'N1' : 'Todos')
  const setTierChoice = (value: 'Todos' | 'N1' | 'N2') => setTierOverride({ beginner, value })
  useEffect(() => {
    if (!words.length || toolIdx) return
    let active = true
    void loadToolIndex().then((data) => {
      if (active) setToolIdx(data)
    })
    return () => {
      active = false
    }
  }, [words.length, toolIdx])
  const n2Total = useMemo(() => flowSummaries.filter((f) => (f.tier ?? 'N1') === 'N2').length, [])
  const categoryCounts = useMemo(
    () =>
      categories.map((_, idx) =>
        idx === 0
          ? flowSummaries.length
          : flowSummaries.filter((f) => flowMeta(f)[1] === idx).length,
      ),
    [],
  )
  const items = useMemo(() => {
    const filtered = flowSummaries.filter((f) => {
      const flowTier = f.tier ?? 'N1'
      const flowPlatform = f.platform ?? 'Windows'
      return (
        (!group || flowMeta(f)[1] === group) &&
        (tier === 'Todos' || flowTier === tier) &&
        (platform === 'Todas' || flowPlatform === platform)
      )
    })
    if (!q) return filtered
    return filtered
      .map((f, index) => ({
        f,
        index,
        score: scoreFlowQuery(flowSummarySearch.get(f.id) ?? '', q, { id: f.id, title: f.title }),
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map((entry) => entry.f)
  }, [group, tier, platform, q])
  const unfilteredHits = useMemo(
    () =>
      !items.length && q && (group !== 0 || tier !== 'Todos' || platform !== 'Todas')
        ? flowSummaries.filter(
            (f) => scoreFlowQuery(flowSummarySearch.get(f.id) ?? '', q, { id: f.id, title: f.title }) > 0,
          ).length
        : 0,
    [items.length, q, group, tier, platform],
  )
  const searchSuggestions = useMemo(() => (!items.length && q ? suggestSearchTerms(q) : []), [items.length, q])
  const commonShortcuts = useMemo(() => flowSummaries.slice(0, 12), [])
  const manualTierLabel = effectiveOverride && effectiveOverride !== 'Todos' ? effectiveOverride : ''
  const filters = [group ? categories[group] : '', manualTierLabel, platform === 'Todas' ? '' : platform].filter(Boolean)
  const searching = !!q || filters.length > 0
  // Os 12 primeiros roteiros são os atalhos de atendimento. Evite repeti-los nas categorias.
  const sections = searching
    ? [{ title: 'Resultados', flows: items }]
    : [
        { title: 'Problemas comuns', flows: items.slice(0, 12) },
        ...categories.slice(1).map((title, index) => ({
          title,
          flows: items.slice(12).filter((flow) => flowMeta(flow)[1] === index + 1),
        })),
      ].filter((section) => section.flows.length)
  function clearFilters() {
    filter(0)
    setTierOverride(beginner ? { beginner, value: 'Todos' } : null)
    setPlatform('Todas')
  }
  const results = useMemo(
    () =>
      words.length && toolIdx
        ? toolIdx.tools
            .map((_, i) => i)
            .filter((i) => matchNormalized(toolIdx.normalizedToolIndexes[i], words))
        : [],
    [words, toolIdx],
  )
  return (
    <>
      {showOnboarding && (
        <div className="onboarding-banner row" role="region" aria-label="Boas-vindas ao Modo iniciante">
          <p>
            <GraduationCap aria-hidden="true" />
            <span>
              Está começando no suporte? Ative o <b>Modo iniciante</b> para filtrar casos N1, ver
              guias de terminal e explicações passo a passo.
            </span>
          </p>
          <div className="onboarding-actions">
            <button type="button" className="primary" onClick={activateBeginner}>
              Ativar Modo iniciante
            </button>
            <button type="button" className="link" onClick={dismissOnboarding}>
              Agora não
            </button>
          </div>
        </div>
      )}
      {draft && (
        <div className="hint row">
          <div>
            <b>Diagnóstico pausado</b>
            <div>
              {flowSummaryById.get(draft.flow)?.title} · {draft.steps.length} resposta(s)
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
      <div className="home-search">
        <h1>Qual é o problema?</h1>
        <p className="page-subtitle">Descubra a causa de um problema respondendo passo a passo.</p>
        <div className="home-search-row">
          <SearchBox value={term} onChange={find} placeholder="Buscar problema" />
          <button
            className="home-toggle"
            aria-expanded={showFilters}
            aria-controls="home-filters"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal aria-hidden="true" />
            Filtros
            <ChevronDown aria-hidden="true" />
          </button>
        </div>
        {filters.length > 0 && (
          <div className="home-applied">
            <span>{filters.join(' · ')}</span>
            <button className="link" onClick={clearFilters}>Limpar filtros</button>
          </div>
        )}
        {beginner && (
          <div className="tier-legend" role="note">
            <span>
              <b>N1</b>: atendimento inicial seguro · <b>N2</b>: avançado/escalonado (exige validação ou permissão).
            </span>
            {tier === 'N1' ? (
              <button type="button" className="link" onClick={() => setTierChoice('Todos')}>
                Mostrar também N2 (+{n2Total})
              </button>
            ) : (
              <button type="button" className="link" onClick={() => setTierChoice('N1')}>
                Focar em N1
              </button>
            )}
          </div>
        )}
      </div>
      <div id="home-filters" hidden={!showFilters}>
        <div className="pills" role="group" aria-label="Filtrar por categoria">
          <b>Categoria</b>
          {categories.map((s, i) => (
            <button
              key={s}
              aria-label={s}
              aria-pressed={group === i}
              onClick={() => filter(i)}
            >
              {s}
              <span className="pill-count" aria-hidden="true">{categoryCounts[i]}</span>
            </button>
          ))}
        </div>
        <div className="filter-row">
          <div className="pills" role="group" aria-label="Filtrar por nível">
            <b>Nível</b>
            {(['Todos', 'N1', 'N2'] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                aria-pressed={tier === lv}
                onClick={() => setTierChoice(lv)}
              >
                {lv === 'Todos' ? 'N1 + N2' : lv}
              </button>
            ))}
          </div>
          <div className="pills" role="group" aria-label="Filtrar por plataforma">
            <b>Plataforma</b>
            {platforms.map((pl) => (
              <button
                key={pl}
                type="button"
                aria-pressed={platform === pl}
                onClick={() => setPlatform(pl)}
              >
                {pl === 'Todas' ? 'Todas plataformas' : pl}
              </button>
            ))}
          </div>
        </div>
        <div className="filter-legend" role="note">
          <span><b>N1</b>: atendimento inicial seguro</span>
          <span><b>N2</b>: avançado / escalonado</span>
          <span><b>AD</b>: Active Directory (domínio e contas)</span>
          <span><b>M365</b>: Microsoft 365 (Outlook, Teams, OneDrive)</span>
          <span><b>Rede/Infra</b>: Wi-Fi, VPN, DNS, DHCP, VLAN e switches</span>
        </div>
      </div>
      {q && (
        <div className="actions">
          {match('procedimento procedimentos runbook sop protocolo especialidade passo a passo', q) && (
            <button className="secondary" onClick={() => go(1, 0, q)}>
              Biblioteca de procedimentos
            </button>
          )}
          {toolIdx && results.length > 0 && (
            <details className="home-tools" key={q} open={!items.length || undefined}>
              <summary>Ferramentas relacionadas ({results.length}) <ChevronDown /></summary>
              <div className="actions">
                {results.map((i) => (
                  <button key={i} className="secondary" onClick={() => go(2, i, q)}>
                    {toolIdx.tools[i]}
                  </button>
                ))}
              </div>
            </details>
          )}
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
      <div className="home-directory">
        {sections.map(({ title, flows }) => (
          <section key={title}>
            <h2>{title}{searching && <small> ({flows.length})</small>}</h2>
            <div className="cards">
              {flows.map((flow) => {
                const [Icon] = flowMeta(flow)
                return (
                  <button key={flow.id} className="card" onClick={() => start(flow)} title={flow.description}>
                    <Icon className="home-symbol" aria-hidden="true" />
                    <span className="home-label">
                      <strong>{flow.title}</strong>
                      {(q || title === 'Problemas comuns') && <span>{flow.description}</span>}
                    </span>
                    {flow.tier === 'N2' && <span className="badge card-tier">N2</span>}
                    <ChevronRight className="go" aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>
      {!items.length && (
        <div className="empty panel">
          <SearchX />
          <h3>Nenhum roteiro encontrado</h3>
          <p className="small">
            {unfilteredHits > 0
              ? `Existem ${unfilteredHits} roteiro(s) compatíveis fora dos filtros ativos.`
              : 'Tente termos mais simples (como “internet caiu”, “esqueci a senha” ou “impressora travada”) ou escolha um atalho abaixo.'}
          </p>
          <div className="actions empty-actions">
            {unfilteredHits > 0 && (
              <button type="button" className="primary" onClick={clearFilters}>
                Mostrar nos filtros completos ({unfilteredHits})
              </button>
            )}
            <button
              type="button"
              className="link"
              onClick={() => {
                find('')
                clearFilters()
              }}
            >
              Limpar busca e filtros
            </button>
          </div>
          {searchSuggestions.length > 0 && (
            <div className="empty-suggestions">
              <b>Sugestões próximas</b>
              <div className="empty-chips">
                {searchSuggestions.map((label) => (
                  <button
                    key={label}
                    type="button"
                    className="secondary"
                    onClick={() => find(label)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="empty-common">
            <b>Problemas comuns</b>
            <div className="empty-common-grid">
              {commonShortcuts.map((flow) => {
                const [Icon] = flowMeta(flow)
                return (
                  <button
                    key={flow.id}
                    type="button"
                    className="empty-common-btn"
                    onClick={() => start(flow)}
                  >
                    <Icon aria-hidden="true" />
                    <span>{flow.title}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function App() {
  const [dark, theme] = useState(() => {
    const saved = readThemePreference()
    if (saved) return saved === 'dark'
    try {
      return matchMedia('(prefers-color-scheme: dark)').matches
    } catch {
      return false
    }
  })
  const [beginner, setBeginner] = useState(() => readFlagPreference('lab-iniciante'))
  const [onboardingDismissed, setOnboardingDismissed] = useState(() =>
    readFlagPreference('lab-onboarding-visto'),
  )
  const [online, connected] = useState(navigator.onLine),
    [ready, offline] = useState(location.protocol === 'file:')
  const [waitingSw, setWaitingSw] = useState<ServiceWorker | null>(null)
  const [pendingSwReload, setPendingSwReload] = useState(false)
  const sessionDirtyRef = useRef(false)
  const [sessionId, setSessionId] = useState(0)

  const resetSession = useCallback(() => {
    // Remove os formulários e a tela de recuperação antes que a página seja congelada.
    flushSync(() => setSessionId((id) => id + 1))
    window.scrollTo(0, 0)
  }, [])

  useLayoutEffect(() => {
    function onPageHide() {
      resetSession()
    }
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) resetSession()
    }
    window.addEventListener('pagehide', onPageHide)
    window.addEventListener('pageshow', onPageShow)
    return () => {
      window.removeEventListener('pagehide', onPageHide)
      window.removeEventListener('pageshow', onPageShow)
    }
  }, [resetSession])

  useEffect(() => {
    clearLegacyStorage()
    function update() {
      connected(navigator.onLine)
    }
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    let reloading = false
    const hadController = 'serviceWorker' in navigator && !!navigator.serviceWorker.controller
    function onControllerChange() {
      if (!hadController || reloading) return
      if (sessionDirtyRef.current) {
        setPendingSwReload(true)
        return
      }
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
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#0c0e12' : '#181c22')
  }, [dark])

  function toggleTheme() {
    theme(!dark)
    writeThemePreference(dark ? 'light' : 'dark')
  }

  function toggleBeginner() {
    setBeginner((prev) => {
      const next = !prev
      writeFlagPreference('lab-iniciante', next)
      if (next) {
        writeFlagPreference('lab-onboarding-visto', true)
        setOnboardingDismissed(true)
      }
      return next
    })
  }

  function dismissOnboarding() {
    setOnboardingDismissed(true)
    writeFlagPreference('lab-onboarding-visto', true)
  }

  function activateBeginner() {
    setBeginner(true)
    setOnboardingDismissed(true)
    writeFlagPreference('lab-iniciante', true)
    writeFlagPreference('lab-onboarding-visto', true)
  }

  return (
    <ErrorBoundary key={sessionId}>
      <Workspace
        dark={dark}
        toggleTheme={toggleTheme}
        beginner={beginner}
        toggleBeginner={toggleBeginner}
        showOnboarding={!beginner && !onboardingDismissed}
        activateBeginner={activateBeginner}
        dismissOnboarding={dismissOnboarding}
        online={online}
        ready={ready}
        waitingSw={waitingSw}
        pendingSwReload={pendingSwReload}
        onDirtyChange={(dirty) => {
          sessionDirtyRef.current = dirty
        }}
      />
    </ErrorBoundary>
  )
}

export function Workspace({
  dark,
  toggleTheme,
  beginner,
  toggleBeginner,
  showOnboarding,
  activateBeginner,
  dismissOnboarding,
  online,
  ready,
  waitingSw,
  pendingSwReload = false,
  onDirtyChange,
}: {
  dark: boolean
  toggleTheme: () => void
  beginner: boolean
  toggleBeginner: () => void
  showOnboarding: boolean
  activateBeginner: () => void
  dismissOnboarding: () => void
  online: boolean
  ready: boolean
  waitingSw: ServiceWorker | null
  pendingSwReload?: boolean
  onDirtyChange?: (dirty: boolean) => void
}) {
  const [draftState, setDraftState] = useState<Draft | null>(null),
    [checks, setChecks] = useState<string[]>([]),
    [openCheckTips, setOpenCheckTips] = useState<string[]>([]),
    [openProcedureId, setOpenProcedureId] = useState<string | null>(null),
    [activeProcedureStep, setActiveProcedureStep] = useState(0),
    [trainingState, setTrainingState] = useState<TrainingState>(initialTrainingState),
    [active, setActive] = useState(false)
  const [saved, notice] = useState('')
  const [page, pageTo] = useState(() => parseTabFromLocation(location.hash, location.search)),
    [tab, change] = useState(0),
    [initial, search] = useState('')

  const trainingActive = hasActiveTraining(trainingState)
  const sessionDirty = isSessionDirty({
    draft: draftState,
    checksCount: checks.length,
    training: trainingState,
  })
  useEffect(() => {
    onDirtyChange?.(sessionDirty)
    if (!sessionDirty) return
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [sessionDirty, onDirtyChange])

  useEffect(() => {
    if (active && draftState) {
      const title = flowSummaryById.get(draftState.flow)?.title
      document.title = (title ? title + ' · ' : '') + 'Lab de Suporte'
    } else if (page > 0) {
      document.title = nav[page] + ' · Lab de Suporte'
    } else {
      document.title = 'Lab de Suporte'
    }
  }, [active, draftState, page])

  useEffect(() => {
    function onHashChange() {
      const rawHash = location.hash.replace(/^#/, '').toLowerCase()
      if (rawHash === 'conteudo') return
      const next = parseTabFromLocation(location.hash, location.search)
      setActive(false)
      pageTo(next)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  function navigate(p: number, t = 0, q = '') {
    setActive(false)
    pageTo(p)
    change(t)
    search(q)
    notice('')
    const targetHash = p === 0 ? '' : '#' + tabSlugs[p]
    if (location.hash !== targetHash) {
      try {
        history.replaceState(null, '', targetHash || location.pathname + location.search)
      } catch {
        location.hash = targetHash
      }
    }
    window.scrollTo(0, 0)
  }

  function updateDraft(d: Draft) {
    setDraftState(d)
    notice('')
  }

  function open(d: Draft) {
    if (
      draftState &&
      !confirm('Substituir o diagnóstico pausado? Para mantê-lo, cancele e toque em Retomar.')
    )
      return
    setDraftState(d)
    notice('')
    setActive(true)
    window.scrollTo(0, 0)
  }

  function discard() {
    if (!confirm('Descartar este diagnóstico em andamento?')) return
    setDraftState(null)
    setActive(false)
    window.scrollTo(0, 0)
  }

  function finish() {
    setDraftState(null)
    navigate(0)
    notice('Diagnóstico concluído. Nenhum dado foi salvo no histórico.')
  }

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className={active ? 'attending' : ''}>
          <div className="wrap bar">
            <button
              className="brand"
              title="Voltar para a tela inicial de Diagnóstico"
              onClick={() => navigate(0)}
            >
              <span className="brand-mark" aria-hidden="true">
                LS
              </span>
              Lab de Suporte
            </button>
            <nav className="main-tabs" aria-label="Navegação principal">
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
              <span
                className="status"
                title={!online ? 'Sem conexão' : ready ? 'Offline disponível' : 'Online'}
              >
                {online ? <i /> : <CloudOff />}
                {!online ? 'Sem conexão' : ready ? 'Offline disponível' : 'Online'}
              </span>
              <button
                className={beginner ? 'icon beginner-toggle-btn beginner-active' : 'icon beginner-toggle-btn'}
                aria-label={beginner ? 'Desativar modo iniciante' : 'Ativar modo iniciante'}
                aria-pressed={beginner}
                title={
                  beginner
                    ? 'Modo iniciante ativado (filtra casos N1, mostra guias de terminal e explicações passo a passo)'
                    : 'Ativar modo iniciante (explicações didáticas, guias de terminal e foco em casos N1)'
                }
                onClick={toggleBeginner}
              >
                <GraduationCap aria-hidden="true" />
                <span>{beginner ? 'Iniciante: ativo' : 'Iniciante'}</span>
              </button>
              <button
                className="icon"
                aria-label={dark ? 'Tema claro' : 'Tema escuro'}
                title={dark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
                onClick={toggleTheme}
              >
                {dark ? <Sun /> : <Moon />}
              </button>
            </div>
          </div>
        </header>
        <main id="conteudo" className={'wrap ' + (!active && page ? 'compact' : '')}>
          {(waitingSw || pendingSwReload) && (
            <div className="hint row" role="status" aria-live="polite">
              <span>
                {sessionDirty
                  ? 'Nova versão pronta. Conclua ou encerre a sessão para atualizar.'
                  : 'Nova versão do aplicativo disponível.'}
              </span>
              {!sessionDirty && (
                <button
                  className="primary"
                  onClick={() =>
                    pendingSwReload ? location.reload() : waitingSw?.postMessage('SKIP_WAITING')
                  }
                >
                  Atualizar agora
                </button>
              )}
            </div>
          )}
          {saved && (
            <p className="hint" role="status" aria-live="polite">
              {saved}
            </p>
          )}
          {active && draftState ? (
            <TabErrorBoundary
              tabName="Diagnóstico"
              resetKey={draftState.flow}
              onResetTabState={() => {
                setDraftState(null)
                setActive(false)
              }}
            >
              <Suspense fallback={<div className="panel small">Carregando diagnóstico…</div>}>
                <Session
                  d={draftState}
                  beginner={beginner}
                  toggleBeginner={toggleBeginner}
                  change={updateDraft}
                  exit={discard}
                  pause={() => navigate(0)}
                  finish={finish}
                  openGlossary={() => navigate(2, 2)}
                />
              </Suspense>
            </TabErrorBoundary>
          ) : page === 0 ? (
            <TabErrorBoundary
              tabName="Diagnóstico"
              resetKey="home"
              onResetTabState={() => setDraftState(null)}
            >
              <Home
                draft={draftState}
                go={navigate}
                beginner={beginner}
                showOnboarding={showOnboarding}
                activateBeginner={activateBeginner}
                dismissOnboarding={dismissOnboarding}
                start={(f) => open(begin(f))}
                resume={() => {
                  setActive(true)
                  window.scrollTo(0, 0)
                }}
                discard={discard}
              />
            </TabErrorBoundary>
          ) : page === 1 ? (
            <TabErrorBoundary
              tabName="Procedimentos"
              resetKey="procedures"
              onResetTabState={() => {
                setOpenProcedureId(null)
                setActiveProcedureStep(0)
                setChecks((prev) => prev.filter((k) => !k.startsWith('proc-')))
              }}
            >
              <Suspense fallback={<div className="panel small">Carregando procedimentos…</div>}>
                <Procedures
                  key={initial}
                  checks={checks}
                  setChecks={setChecks}
                  beginner={beginner}
                  initial={initial}
                  openId={openProcedureId}
                  setOpenId={setOpenProcedureId}
                  activeStep={activeProcedureStep}
                  setActiveStep={setActiveProcedureStep}
                  startFlow={(f) => open(begin(f))}
                  openGlossary={() => navigate(2, 2)}
                />
              </Suspense>
            </TabErrorBoundary>
          ) : page === 2 ? (
            <TabErrorBoundary
              tabName="Ferramentas"
              resetKey="tools"
              onResetTabState={() => {
                change(0)
                search('')
                setOpenCheckTips([])
                setChecks((prev) => prev.filter((k) => k.startsWith('proc-')))
              }}
            >
              <Suspense fallback={<div className="panel small">Carregando ferramentas…</div>}>
                <Tools
                  key={initial}
                  tab={tab}
                  change={(n) => {
                    change(n)
                    search('')
                  }}
                  checks={checks}
                  setChecks={setChecks}
                  openCheckTips={openCheckTips}
                  setOpenCheckTips={setOpenCheckTips}
                  initial={initial}
                  beginner={beginner}
                  startFlow={(f) => open(begin(f))}
                  openProcedure={(query) => navigate(1, 0, query)}
                />
              </Suspense>
            </TabErrorBoundary>
          ) : page === 3 ? (
            <TabErrorBoundary
              tabName="Treino"
              resetKey="training"
              onResetTabState={() => setTrainingState(initialTrainingState)}
            >
              <Suspense fallback={<div className="panel small">Carregando treinamento…</div>}>
                <Training
                  state={trainingState}
                  setState={setTrainingState}
                  beginner={beginner}
                  startFlow={(f) => open(begin(f))}
                  openGlossary={() => navigate(2, 2)}
                />
              </Suspense>
            </TabErrorBoundary>
          ) : (
            <TabErrorBoundary tabName="Guia" resetKey="guide">
              <Guide
                beginner={beginner}
                toggleBeginner={toggleBeginner}
                goTraining={() => navigate(3)}
              />
            </TabErrorBoundary>
          )}
        </main>
        <footer className="wrap row">
          <p className="footer-operations">
            Guia de apoio ao atendimento e ao treinamento. Execute comandos somente com autorização e
            conforme as políticas da TI local.
          </p>
          <span
            className="footer-privacy"
            title="Os dados ficam apenas na memória desta aba. Recarregar (F5) ou fechar a aba apaga o diagnóstico pausado, o progresso do treino e as marcações de listas."
          >
            <ShieldCheck aria-hidden="true" />
            <span>
              Sessão em memória
              {sessionDirty
                ? ` (${[
                    draftState && 'diagnóstico pausado',
                    trainingActive && 'treino ativo',
                    checks.length > 0 && `${checks.length} checklist(s)`,
                  ]
                    .filter(Boolean)
                    .join(' · ')})`
                : ''}
              {` · recarregar (F5) ou fechar apaga os dados · v6.0 · build ${__BUILD_ID__} · Luiz Artur Conceição`}
            </span>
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
