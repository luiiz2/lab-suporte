import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AppWindow,
  Bluetooth,
  ChevronDown,
  ChevronRight,
  Cloud,
  Cpu,
  FolderOpen,
  Globe,
  GraduationCap,
  HardDrive,
  KeyRound,
  Keyboard,
  Lock,
  Mail,
  Mic,
  Monitor,
  MonitorSmartphone,
  MonitorX,
  Network,
  Power,
  Printer,
  Radio,
  RefreshCw,
  SearchX,
  Settings,
  Shield,
  ShieldAlert,
  SlidersHorizontal,
  Thermometer,
  Video,
  Volume2,
  Wifi,
} from 'lucide-react'
import { flowSummaries, flowSummaryById, flowSummarySearch, type FlowSummary } from '../catalogIndex'
import { match, matchNormalized, queryWords, scoreFlowQuery, suggestSearchTerms, type Draft } from '../tickets'
import { SearchBox } from '../shared'

type ToolIndexData = { tools: string[]; normalizedToolIndexes: string[] }
let toolIndexCache: ToolIndexData | null = null
let toolIndexPromise: Promise<ToolIndexData> | null = null

function loadToolIndex(): Promise<ToolIndexData> {
  if (toolIndexCache) return Promise.resolve(toolIndexCache)
  if (!toolIndexPromise) {
    toolIndexPromise = import('../library').then((m) => {
      toolIndexCache = { tools: m.tools, normalizedToolIndexes: m.normalizedToolIndexes }
      return toolIndexCache
    })
  }
  return toolIndexPromise
}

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

export default function HomeView({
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
            .filter((i) => matchNormalized(toolIdx.normalizedToolIndexes[i] ?? '', words))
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
