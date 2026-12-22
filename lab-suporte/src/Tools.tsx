import './reference.css'
import type { VisualId } from './visuals/types'
import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { ChevronDown, ArrowRight } from 'lucide-react'
import { convertStorage, analyzeMac, isSafeHttpsUrl, type StorageUnit } from './utils'
import {
  cableCategories,
  errorCodes,
  glossary,
  glossarySearchAliases,
  httpCodes,
  normalizedErrors,
  normalizedGlossary,
  normalizedParts,
  osiLayers,
  parts,
  pins,
  poeStandards,
  ports,
  ranges,
  specialRanges,
  toolDescriptions,
  toolGroups,
  tools,
  wifiChannels,
} from './library'
import { flowSummaryById, type FlowSummary } from './catalogIndex'
import { matchNormalized, normalize, queryWords, scoreWeightedFields } from './searchEngine'
import { SearchBox, DataTable } from './shared'
import StepText from './StepText'
import VisualGuide from './VisualGuide'
import { hardwareAtlas, hardwareZones, type HardwareZone } from './hardwareVisuals'
import { vendorProfiles, type VendorKind } from './vendorMatrix'
import CommandCatalog from './components/tools/CommandCatalog'
import ChecklistRunner from './components/tools/ChecklistRunner'
import { CidrConverter, SubnetCalculator } from './components/tools/SubnetCalculator'

const errorAreas = [
  'Todos',
  'Rede/DNS',
  'AD/Entra ID',
  'Microsoft 365',
  'Impressão',
  'Domínio/Acesso',
  'Sistema/BSOD',
  'Dispositivos',
  'Windows Update',
  'Linux',
] as const

const cableViews = [
  ['Conector', 'hw-rj45-leds'],
  ['Ponto de rede', 'hw-network-physical'],
] as const satisfies readonly (readonly [string, VisualId])[]

function isStorageUnit(value: string): value is StorageUnit {
  return value === 'B' || value === 'MB' || value === 'GB' || value === 'GiB'
}

function CableViews() {
  const [image, change] = useState<VisualId>('hw-rj45-leds')
  return (
    <div className="tool-reference">
      <div className="pills" role="group" aria-label="Imagens de infraestrutura">
        {cableViews.map(([label, id]) => (
          <button key={id} aria-pressed={image === id} onClick={() => change(id)}>
            {label}
          </button>
        ))}
      </div>
      <VisualGuide id={image} compact />
    </div>
  )
}

export default function Tools({
  tab,
  change,
  checks,
  setChecks,
  openCheckTips: controlledCheckTips,
  setOpenCheckTips: setControlledCheckTips,
  initial = '',
  beginner = false,
  startFlow,
  openProcedure,
}: {
  tab: number
  change: (n: number) => void
  checks: string[]
  setChecks: (next: string[]) => void
  openCheckTips?: string[]
  setOpenCheckTips?: (next: string[]) => void
  initial?: string
  beginner?: boolean
  startFlow?: (f: FlowSummary) => void
  openProcedure?: (query: string) => void
}) {
  const tabsId = useId()
  const tabButtons = useRef<Array<HTMLButtonElement | null>>([])
  const [localCheckTips, setLocalCheckTips] = useState<string[]>([])
  const tipsOpen = controlledCheckTips ?? localCheckTips
  const setTipsOpen = setControlledCheckTips ?? setLocalCheckTips
  const [advancedToggle, setAdvancedToggle] = useState<{ beginner: boolean; open: boolean } | null>(
    null,
  )
  const showAdvanced =
    !beginner || tab >= 6 || (advancedToggle?.beginner === beginner && advancedToggle.open)
  const [term, find] = useState(initial)
  const [sizeRaw, setSizeRaw] = useState('')
  const [sizeUnit, setSizeUnit] = useState<StorageUnit>('GB')
  const [macRaw, setMacRaw] = useState('')
  const [area, setArea] = useState<string>('Todos')
  const [hwZone, setHwZone] = useState<HardwareZone>('Todos')
  const [vendorKind, setVendorKind] = useState<'Todos' | VendorKind>('Todos')

  const storage = useMemo(() => convertStorage(sizeRaw, sizeUnit), [sizeRaw, sizeUnit])
  const macInfo = useMemo(() => analyzeMac(macRaw), [macRaw])
  const words = useMemo(() => queryWords(term), [term])

  const filteredGlossary = useMemo(() => {
    const matches = glossary
      .map((row, idx) => ({ row, idx }))
      .filter(({ idx }) => !words.length || matchNormalized(normalizedGlossary[idx] ?? '', words))
    if (!words.length) return matches.map((x) => x.row)
    return matches
      .map(({ row, idx }) => ({
        row,
        idx,
        score: scoreWeightedFields(
          { title: row[0], tags: glossarySearchAliases[row[0]], summary: row[1] },
          term,
        ),
      }))
      .sort((a, b) => b.score - a.score || a.idx - b.idx)
      .map((x) => x.row)
  }, [words, term])

  const filteredParts = useMemo(
    () => parts.filter((_, idx) => !words.length || matchNormalized(normalizedParts[idx] ?? '', words)),
    [words],
  )

  const filteredErrors = useMemo(
    () =>
      errorCodes.filter(
        (e, idx) =>
          (area === 'Todos' || e.area === area) &&
          (!words.length || matchNormalized(normalizedErrors[idx] ?? '', words)),
      ),
    [area, words],
  )

  const filteredAtlas = useMemo(
    () =>
      hardwareAtlas.filter((card) => {
        if (hwZone !== 'Todos' && card.zone !== hwZone) return false
        if (!words.length) return true
        const hay = [
          card.title,
          card.zone,
          card.summary,
          card.doNotConfuse,
          card.safety,
          ...card.howToSpot,
          ...card.symptoms,
        ].join(' ')
        return matchNormalized(normalize(hay), words)
      }),
    [hwZone, words],
  )

  const filteredVendors = useMemo(
    () =>
      vendorProfiles.filter((v) => {
        if (vendorKind !== 'Todos' && v.kind !== vendorKind) return false
        if (!words.length) return true
        const hay = [
          v.vendor,
          v.kind,
          v.lines,
          v.biosKey,
          v.bootMenuKey,
          v.diagnostics,
          v.serialInfo,
          v.managementTool,
          ...v.ledPatterns,
          ...v.notes,
        ].join(' ')
        return matchNormalized(normalize(hay), words)
      }),
    [vendorKind, words],
  )

  function selectTab(index: number) {
    if (index === tab) return
    find('')
    change(index)
  }

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const visibleIndices = showAdvanced ? tools.map((_, i) => i) : (toolGroups[0]?.indices ?? [])
    const pos = visibleIndices.indexOf(index)
    if (pos < 0) return
    let nextPos: number
    switch (event.key) {
      case 'ArrowLeft':
        nextPos = (pos - 1 + visibleIndices.length) % visibleIndices.length
        break
      case 'ArrowRight':
        nextPos = (pos + 1) % visibleIndices.length
        break
      case 'Home':
        nextPos = 0
        break
      case 'End':
        nextPos = visibleIndices.length - 1
        break
      default:
        return
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    const next = visibleIndices[nextPos]
    if (next === undefined) return
    selectTab(next)
    tabButtons.current[next]?.focus()
  }

  const categories = (
    <div className="tool-groups" role="tablist" aria-label="Categorias de ferramentas">
      {toolGroups.map((grp, grpIndex) => {
        const isAdvancedGroup = grpIndex === 1
        const isCollapsed = isAdvancedGroup && beginner && !showAdvanced
        return (
          <div key={grp.label} className="tool-group">
            <div className="tool-group-header">
              <span className="tool-group-label" aria-hidden="true">
                {grp.label}
              </span>
              {isAdvancedGroup && beginner && (
                <button
                  type="button"
                  className="secondary tool-group-toggle"
                  aria-expanded={showAdvanced}
                  onClick={() => {
                    if (showAdvanced) {
                      if (tab >= 6) selectTab(0)
                      setAdvancedToggle({ beginner, open: false })
                    } else {
                      setAdvancedToggle({ beginner, open: true })
                    }
                  }}
                >
                  {showAdvanced
                    ? 'Ocultar Redes e Avançado'
                    : `Mostrar Redes e Avançado (${grp.indices.length})`}
                </button>
              )}
            </div>
            {isCollapsed ? (
              <div className="tool-advanced-collapsed">
                <span className="small">
                  Sub-rede, CIDR, Portas e protocolos, IPs privados e Cabeamento — recolhido no Modo
                  iniciante para focar nos recursos N1.
                </span>
              </div>
            ) : (
              <div className="tooltabs">
                {grp.indices.map((i) => {
                  const s = tools[i]
                  return (
                    <button
                      key={s}
                      type="button"
                      ref={(button) => {
                        tabButtons.current[i] = button
                      }}
                      id={`${tabsId}-tab-${i}`}
                      role="tab"
                      title={toolDescriptions[i]}
                      aria-selected={i === tab}
                      aria-controls={`${tabsId}-panel-${i}`}
                      tabIndex={i === tab ? 0 : -1}
                      onClick={() => selectTab(i)}
                      onKeyDown={(event) => moveTab(event, i)}
                    >
                      {s}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )

  const content = (
    <div className="panel">
      <h2>
        {tab === 0
          ? 'Comandos Windows e Linux'
          : tab === 6
            ? 'Calculadora de sub-rede'
            : tab === 7
              ? 'Conversor CIDR'
              : tab === 5
                ? 'Referência multi-fabricante'
                : tools[tab]}
      </h2>
      {tab === 0 && <CommandCatalog term={term} onTermChange={find} words={words} />}
      {tab === 1 && (
        <ChecklistRunner
          checks={checks}
          setChecks={setChecks}
          tipsOpen={tipsOpen}
          setTipsOpen={setTipsOpen}
          openProcedure={openProcedure}
        />
      )}
      {tab === 2 && (
        <>
          <p className="small">
            <b>Quando usar:</b> para traduzir rapidamente siglas e termos técnicos que apareceram em
            um chamado, tela de erro ou roteiro (ex.: APIPA, DHCP, SSID, N1/N2).
          </p>
          <SearchBox value={term} onChange={find} placeholder="Buscar termo" />
          {!filteredGlossary.length && (
            <div className="empty-search-help" role="status">
              <p>Nenhum termo encontrado para esta busca.</p>
              <p className="small">Tente consultar um termo comum:</p>
              <div className="term-chips">
                {[
                  'APIPA',
                  'DHCP',
                  'DNS',
                  'SSID',
                  'VPN',
                  'Firewall',
                  'BIOS',
                  'N1 / N2',
                  'Backup',
                  'lento',
                  'senha',
                ].map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    className="term-chip"
                    onClick={() => find(sug)}
                  >
                    {sug}
                  </button>
                ))}
                <button type="button" className="link" onClick={() => find('')}>
                  Limpar busca
                </button>
              </div>
            </div>
          )}
          {filteredGlossary.map(([k, v]) => (
            <div key={k} className="entry">
              <b>{k}</b>
              <p>{v}</p>
            </div>
          ))}
        </>
      )}
      {tab === 3 && (
        <>
          <p className="small">Confirme o contexto do erro antes de agir.</p>
          <div className="tool-callout" role="note">
            <p>
              <b>Onde encontrar IDs como 4199, 4625 e 41:</b> pressione{' '}
              <StepText text="Windows + R" />, digite <code>eventvwr.msc</code> e abra{' '}
              <b>Logs do Windows</b> (<b>Sistema</b> ou <b>Aplicativo</b>).
            </p>
            <p>
              Consulte a coluna <b>ID do Evento</b> filtrando pelo horário aproximado da falha
              relatada pelo usuário.
            </p>
          </div>
          <SearchBox
            value={term}
            onChange={find}
            placeholder="Buscar código (ex.: 4199, 0x0000011b, WHEA)"
          />
          <div className="pills pills-spaced">
            {errorAreas.map((a) => (
              <button key={a} aria-pressed={area === a} onClick={() => setArea(a)}>
                {a}
              </button>
            ))}
          </div>
          {!filteredErrors.length && <p>Nenhum código encontrado.</p>}
          {filteredErrors.map((e) => {
            const related = e.flowId ? flowSummaryById.get(e.flowId) : undefined
            return (
              <div key={e.code} className="entry error-item">
                <div className="error-head">
                  <code className="error-code">{e.code}</code>
                  <span className="badge">{e.area}</span>
                </div>
                <p className="error-summary">{e.summary}</p>
                <p className="small">{e.check}</p>
                {related && startFlow && (
                  <button className="link" onClick={() => startFlow(related)}>
                    Abrir roteiro: {related.title}
                    <ArrowRight />
                  </button>
                )}
              </div>
            )
          })}
        </>
      )}
      {tab === 4 && (
        <>
          <p className="small">
            <b>Quando usar:</b> para identificar portas, cabos, peças e sinais físicos sem abrir o
            equipamento — ou converter valores entre Bytes, MB, GB e GiB.
          </p>
          <SearchBox value={term} onChange={find} placeholder="Buscar peça, conector ou sintoma" />
          <div className="pills pills-spaced" role="group" aria-label="Filtrar por área física">
            {hardwareZones.map((z) => (
              <button
                key={z}
                type="button"
                aria-pressed={hwZone === z}
                onClick={() => setHwZone(z)}
              >
                {z}
              </button>
            ))}
          </div>
          {!filteredAtlas.length && !filteredParts.length && (
            <p>Nenhum componente encontrado para este filtro.</p>
          )}
          {filteredAtlas.map((card) => (
            <article key={card.id} className="hw-atlas-card">
              <div className="error-head">
                <h3>{card.title}</h3>
                <span className="badge">{card.zone}</span>
              </div>
              <p>{card.summary}</p>
              <VisualGuide id={card.visual} compact />
              <details className="why">
                <summary>
                  Identificação e cuidados
                  <ChevronDown />
                </summary>
                <div className="learn-section">
                  <b>Como identificar a olho nu</b>
                  <ul className="plain-list">
                    {card.howToSpot.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="learn-section">
                  <b>Não confunda com</b>
                  <p>{card.doNotConfuse}</p>
                </div>
                <div className="learn-section">
                  <b>Sintomas comuns ligados a esta peça</b>
                  <ul className="plain-list">
                    {card.symptoms.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="learn-section">
                  <b>Cuidado físico e segurança</b>
                  <p>{card.safety}</p>
                </div>
                {startFlow && card.relatedFlows.length > 0 && (
                  <div className="actions">
                    {card.relatedFlows.map((fid) => {
                      const rel = flowSummaryById.get(fid)
                      if (!rel) return null
                      return (
                        <button
                          key={fid}
                          type="button"
                          className="link"
                          onClick={() => startFlow(rel)}
                        >
                          Roteiro: {rel.title}
                          <ArrowRight />
                        </button>
                      )
                    })}
                  </div>
                )}
              </details>
            </article>
          ))}
          {filteredParts.length > 0 && (
            <details className="why block-spaced">
              <summary>
                Resumo rápido dos componentes principais ({filteredParts.length})
                <ChevronDown />
              </summary>
              {filteredParts.map(([k, v]) => (
                <div key={k} className="entry">
                  <b>{k}</b>
                  <p>{v}</p>
                </div>
              ))}
            </details>
          )}
          <details className="why block-spaced">
            <summary>
              Conversor de armazenamento e memória (Bytes / MB / GB / GiB)
              <ChevronDown />
            </summary>
            <p className="small">
              Útil para converter WorkingSet64 (bytes) ou explicar a diferença entre GB decimal
              (fabricante) e GiB binário (Windows).
            </p>
            <div className="fields host-fields">
              <label>
                Valor numérico
                <input
                  autoComplete="off"
                  placeholder="Ex.: 500 ou 524288000"
                  value={sizeRaw}
                  onChange={(e) => setSizeRaw(e.target.value)}
                />
              </label>
              <label>
                Unidade
                <select
                  value={sizeUnit}
                  onChange={(e) => {
                    if (isStorageUnit(e.target.value)) setSizeUnit(e.target.value)
                  }}
                >
                  <option value="GB">GB (decimal)</option>
                  <option value="GiB">GiB (Windows)</option>
                  <option value="MB">MB (decimal)</option>
                  <option value="B">Bytes (B)</option>
                </select>
              </label>
            </div>
            {storage ? (
              <div className="mt-sm">
                {(
                  [
                    ['Bytes', storage.bytes],
                    ['Megabytes (decimal)', storage.mb],
                    ['Mebibytes (Windows)', storage.mib],
                    ['Gigabytes (fabricante)', storage.gb],
                    ['Gibibytes (Windows)', storage.gib],
                  ] as const
                ).map(([k, v]) => (
                  <div className="entry row" key={k}>
                    <span>{k}</span>
                    <b>{v}</b>
                  </div>
                ))}
              </div>
            ) : (
              sizeRaw.trim() && (
                <p className="small danger" role="alert">
                  Digite um número positivo (ex.: 500 ou 1024).
                </p>
              )
            )}
          </details>
        </>
      )}
      {tab === 5 && (
        <>
          <SearchBox
            value={term}
            onChange={find}
            placeholder="Buscar fabricante, modelo ou tecla"
          />
          <div className="pills pills-spaced" role="group" aria-label="Filtrar por tipo de equipamento">
            {(['Todos', 'Computadores', 'Impressoras'] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={vendorKind === k}
                onClick={() => setVendorKind(k)}
              >
                {k}
              </button>
            ))}
          </div>
          {!filteredVendors.length && <p>Nenhum fabricante encontrado.</p>}
          {filteredVendors.map((v) => (
            <article key={v.id} className="hw-atlas-card">
              <div className="error-head">
                <h3>{v.vendor}</h3>
                <span className="badge">{v.kind}</span>
                <span className="small">{v.lines}</span>
              </div>
              <div className="entry row">
                <span>{v.kind === 'Computadores' ? 'BIOS / UEFI' : 'Painel / Menu'}</span>
                <b>{v.biosKey}</b>
              </div>
              <div className="entry row">
                <span>
                  {v.kind === 'Computadores' ? 'Menu de Boot' : 'Página de configuração'}
                </span>
                <b>{v.bootMenuKey}</b>
              </div>
              <div className="entry row">
                <span>Diagnóstico embarcado</span>
                <b>{v.diagnostics}</b>
              </div>
              <div className="entry row">
                <span>Serial / Service Tag</span>
                <b>{v.serialInfo}</b>
              </div>
              <div className="entry row">
                <span>Ferramenta oficial</span>
                <b>{v.managementTool}</b>
              </div>
              {v.source && isSafeHttpsUrl(v.source) && (
                <a href={v.source} target="_blank" rel="noopener noreferrer">
                  Suporte do fabricante
                </a>
              )}
              <details className="why">
                <summary>
                  Luzes, bipes e dicas
                  <ChevronDown />
                </summary>
                <div className="learn-section">
                  <b>Padrões de LED, bipe ou alertas frequentes</b>
                  <ul className="plain-list">
                    {v.ledPatterns.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div className="learn-section">
                  <b>Observações de campo</b>
                  <ul className="plain-list">
                    {v.notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </div>
              </details>
            </article>
          ))}
          {startFlow && (
            <div className="actions mt-md">
              {(
                [
                  'diagnostico_fabricante',
                  'dock_multifabricante',
                  'mac_corporativo',
                  'impressora_fabricante',
                ] as const
              ).map((fid) => {
                const rel = flowSummaryById.get(fid)
                if (!rel) return null
                return (
                  <button
                    key={fid}
                    type="button"
                    className="secondary"
                    onClick={() => startFlow(rel)}
                  >
                    Roteiro: {rel.title}
                    <ArrowRight />
                  </button>
                )
              })}
            </div>
          )}
        </>
      )}
      {tab === 6 && <SubnetCalculator />}
      {tab === 7 && <CidrConverter />}
      {tab === 8 && (
        <>
          <p className="small">
            <b>Quando usar:</b> para consultar portas TCP/UDP ao abrir liberação no firewall ou
            interpretar erros HTTP de sistemas web corporativos. Lembre-se:{' '}
            <code>Test-NetConnection -Port</code> testa <b>apenas TCP</b> (não serve para portas
            exclusivamente UDP como DHCP 67/68, NTP 123 ou SNMP 161/162).
          </p>
          <DataTable heads={['Serviço', 'Porta', 'Para que serve']} rows={ports} />
          <h3>Códigos HTTP comuns em sistemas web</h3>
          <p className="small">
            <b>4xx</b> · Confira o pedido e as permissões. <b>5xx</b> · Verifique o servidor.
          </p>
          <DataTable heads={['Código', 'O que significa na prática']} rows={httpCodes} />
        </>
      )}
      {tab === 9 && (
        <>
          <p className="small">
            <b>Quando usar:</b> para identificar na hora se um IP do <code>ipconfig</code> é de rede
            interna, falha de DHCP (APIPA <code>169.254.x.x</code>), CGNAT ou público — e conferir
            se um MAC é de fábrica ou aleatório (Privacidade de Wi-Fi).
          </p>
          <DataTable heads={['Bloco', 'Faixa', 'Tamanho aproximado']} rows={ranges} />
          <h3>Endereços especiais de diagnóstico</h3>
          <DataTable
            heads={['Bloco', 'Tipo', 'O que significa na prática']}
            rows={specialRanges}
          />
          <details className="why block-spaced">
            <summary>
              Analisar endereço MAC
              <ChevronDown />
            </summary>
            <p className="small">
              Cole um MAC em qualquer formato (ex.: <code>AA:BB:CC:11:22:33</code>,{' '}
              <code>AA-BB-CC-11-22-33</code> ou <code>aabb.cc11.2233</code>) para converter e
              descobrir se é um MAC de fábrica ou aleatório (Privacidade de Wi-Fi).
            </p>
            <label>
              Endereço MAC
              <input
                autoComplete="off"
                placeholder="Ex.: 02:1A:2B:3C:4D:5E"
                value={macRaw}
                onChange={(e) => setMacRaw(e.target.value)}
              />
            </label>
            {macInfo ? (
              <div className="mt-sm">
                {(
                  [
                    ['Padrão (Linux / rede)', macInfo.colon],
                    ['Formato Windows', macInfo.windows],
                    ['Formato Cisco / switch', macInfo.cisco],
                    ['Prefixo fabricante (OUI)', macInfo.oui],
                    ['Tipo de tráfego', macInfo.cast],
                    ['Origem do endereço', macInfo.admin],
                  ] as const
                ).map(([k, v]) => (
                  <div className="entry row" key={k}>
                    <span>{k}</span>
                    <b>{v}</b>
                  </div>
                ))}
                <p className="hint">{macInfo.explanation}</p>
              </div>
            ) : (
              macRaw.trim() && (
                <p className="small danger" role="alert">
                  Formato inválido. Informe 12 dígitos hexadecimais (0–9, A–F).
                </p>
              )
            )}
          </details>
        </>
      )}
      {tab === 10 && (
        <>
          <p className="small">
            <b>Quando usar:</b> em atendimentos presenciais de ponto de rede, crimpagem RJ-45,
            telefones IP / Access Points PoE e diagnóstico estruturado por camadas OSI. Cabo direto
            usa o mesmo padrão nas duas pontas (contatos dourados de frente, trava atrás).
          </p>
          <table>
            <thead>
              <tr>
                <th className="pin-col">Pino</th>
                <th>T568A</th>
                <th>T568B</th>
              </tr>
            </thead>
            <tbody>
              {pins.map(([a, b], i) => (
                <tr key={i}>
                  <td>
                    <code>{i + 1}</code>
                  </td>
                  <td>
                    <span className="wire-cell">
                      <i className="wire" data-wire={a} aria-hidden="true" />
                      {a}
                    </span>
                  </td>
                  <td>
                    <span className="wire-cell">
                      <i className="wire" data-wire={b} aria-hidden="true" />
                      {b}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <CableViews />
          <h3>Categorias de cabeamento estruturado e fibra</h3>
          <DataTable
            heads={['Padrão', 'Velocidade', 'Alcance / Banda', 'Uso típico']}
            rows={cableCategories}
          />
          <h3>Padrões PoE (Power over Ethernet)</h3>
          <DataTable
            heads={['Padrão', 'Potência', 'Equipamentos atendidos']}
            rows={poeStandards}
          />
          <h3>Bandas e canais Wi-Fi corporativos</h3>
          <DataTable
            heads={['Banda', 'Canais de referência', 'Observação prática']}
            rows={wifiChannels}
          />
          <h3>Diagnóstico de rede por camadas (OSI / TCP-IP)</h3>
          <p className="small">
            Esta referência exibe as camadas <b>1, 2, 3, 4 e 7</b> porque as camadas 5 (Sessão) e 6
            (Apresentação) raramente entram na triagem prática de suporte de campo.
          </p>
          <DataTable
            heads={['Camada', 'O que envolve', 'Como testar primeiro']}
            rows={osiLayers}
          />
        </>
      )}
    </div>
  )

  return (
    <section className="tool-view">
      <h1>Ferramentas</h1>
      <p className="page-subtitle">
        Comandos, checklists, glossário e calculadoras de apoio rápido.
      </p>
      {categories}
      {tools.map((name, index) => (
        <div
          key={name}
          id={`${tabsId}-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`${tabsId}-tab-${index}`}
          hidden={index !== tab}
          tabIndex={0}
        >
          {index === tab && content}
        </div>
      ))}
    </section>
  )
}
