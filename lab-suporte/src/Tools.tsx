import './reference.css'
import type { VisualId } from './visuals/types'
import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { AlertTriangle, ChevronDown, ArrowRight, Terminal } from 'lucide-react'
import { subnetDetails, compareSubnetPeer, cidr } from './subnet'
import {
  sanitizeHost,
  sanitizePort,
  resolveToolCommand,
  convertStorage,
  analyzeMac,
  isSafeHttpsUrl,
  type StorageUnit,
} from './utils'
import {
  cableCategories,
  checklistMeta,
  checklists,
  commands,
  errorCodes,
  glossary,
  httpCodes,
  normalizedCommands,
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
import { matchNormalized, normalize, queryWords } from './tickets'
import { SearchBox, CopyButton, DataTable } from './shared'
import StepText from './StepText'
import VisualGuide from './VisualGuide'
import CommandInterpreter from './CommandInterpreter'
import { findCommandGuide } from './commandGuides'
import { commandCopyWarning } from './beginnerGuides'
import { hardwareAtlas, hardwareZones, type HardwareZone } from './hardwareVisuals'
import { vendorProfiles, type VendorKind } from './vendorMatrix'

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

function CableViews() {
  const [image, change] = useState<VisualId>('hw-rj45-leds')
  return (
    <div className="tool-reference">
      <div className="pills" role="group" aria-label="Imagens de infraestrutura">
        {cableViews.map(([label, id]) => (
          <button key={id} aria-pressed={image === id} onClick={() => change(id)}>{label}</button>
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
  const [openRecords, setOpenRecords] = useState<Record<number, boolean>>(() => {
    const init: Record<number, boolean> = {}
    for (const key of tipsOpen) {
      const idx = Number(key.split('-')[0])
      if (!Number.isNaN(idx)) init[idx] = true
    }
    return init
  })
  const [advancedToggle, setAdvancedToggle] = useState<{ beginner: boolean; open: boolean } | null>(
    null,
  )
  const showAdvanced =
    !beginner || tab >= 6 || (advancedToggle?.beginner === beginner && advancedToggle.open)
  const [ip, set] = useState(''),
    [peer, setPeer] = useState(''),
    [mask, convert] = useState(''),
    [term, find] = useState(initial),
    [shell, setShell] = useState<'Todos' | 'CMD' | 'PowerShell' | 'Bash'>('Todos'),
    [targetHost, setTargetHost] = useState(''),
    [targetPort, setTargetPort] = useState(''),
    [sizeRaw, setSizeRaw] = useState(''),
    [sizeUnit, setSizeUnit] = useState<StorageUnit>('GB'),
    [macRaw, setMacRaw] = useState(''),
    [area, setArea] = useState<string>('Todos'),
    [hwZone, setHwZone] = useState<HardwareZone>('Todos'),
    [vendorKind, setVendorKind] = useState<'Todos' | VendorKind>('Todos')

  const safeHost = useMemo(() => sanitizeHost(targetHost), [targetHost])
  const safePort = useMemo(() => sanitizePort(targetPort), [targetPort])
  const hostInvalid = targetHost.length > 0 && !safeHost
  const portInvalid = targetPort.length > 0 && safePort === undefined
  const storage = useMemo(() => convertStorage(sizeRaw, sizeUnit), [sizeRaw, sizeUnit])
  const macInfo = useMemo(() => analyzeMac(macRaw), [macRaw])
  const block = useMemo(() => subnetDetails(ip), [ip])
  const peerStatus = useMemo(
    () => (block && peer.trim() ? compareSubnetPeer(ip, peer) : undefined),
    [block, ip, peer],
  )
  const converted = useMemo(() => cidr(mask), [mask])
  const words = useMemo(() => queryWords(term), [term])

  const list = useMemo(() => {
    const source = tab === 0 ? commands : tab === 4 ? parts : glossary
    const norm = tab === 0 ? normalizedCommands : tab === 4 ? normalizedParts : normalizedGlossary
    return source.filter(
      (row, idx) =>
        (tab !== 0 || shell === 'Todos' || row[0] === shell) &&
        (!words.length || matchNormalized(norm[idx], words)),
    )
  }, [tab, shell, words])

  const filteredErrors = useMemo(
    () =>
      errorCodes.filter(
        (e, idx) =>
          (area === 'Todos' || e.area === area) &&
          (!words.length || matchNormalized(normalizedErrors[idx], words)),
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
    const visibleIndices = showAdvanced ? tools.map((_, i) => i) : toolGroups[0].indices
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
          {tab === 0 && (
            <>
              <p className="small">Copie o comando e execute no terminal indicado, se autorizado.</p>
              <details className="why">
                <summary>
                  <Terminal />
                  Como abrir o terminal certo
                  <ChevronDown />
                </summary>
                <ul className="plain-list">
                  <li>
                    <b>CMD (padrão):</b> pressione <StepText text="Windows + R" />, digite{' '}
                    <code>cmd</code> e tecle Enter.
                  </li>
                  <li>
                    <b>CMD (Administrador):</b> aperte a tecla Windows, digite <code>cmd</code> e
                    clique em <b>Executar como administrador</b>.
                  </li>
                  <li>
                    <b>PowerShell:</b> pressione <StepText text="Windows + X" /> ›{' '}
                    <b>Terminal</b> (ou digite <code>PowerShell</code> no Menu Iniciar).
                  </li>
                  <li>
                    <b>Bash (Linux):</b> use <StepText text="Ctrl + Alt + T" /> ou abra o aplicativo{' '}
                    <b>Terminal</b> da distribuição.
                  </li>
                </ul>
              </details>
            </>
          )}
          {[0, 4, 2].includes(tab) && (
            <>
              {tab === 2 && (
                <p className="small">
                  <b>Quando usar:</b> para traduzir rapidamente siglas e termos técnicos que
                  apareceram em um chamado, tela de erro ou roteiro (ex.: APIPA, DHCP, SSID, N1/N2).
                </p>
              )}
              {tab === 4 && (
                <p className="small">
                  <b>Quando usar:</b> para identificar portas, cabos, peças e sinais físicos sem
                  abrir o equipamento — ou converter valores entre Bytes, MB, GB e GiB.
                </p>
              )}
              <SearchBox
                value={term}
                onChange={find}
                placeholder={
                  tab === 0
                    ? 'Buscar comando ou sintoma'
                    : tab === 4
                      ? 'Buscar peça, conector ou sintoma'
                      : 'Buscar termo'
                }
              />
              {tab === 0 && (
                <>
                  <div className="pills pills-spaced">
                    {(['Todos', 'CMD', 'PowerShell', 'Bash'] as const).map((s) => (
                      <button key={s} aria-pressed={shell === s} onClick={() => setShell(s)}>
                        {s === 'Bash' ? 'Bash (Linux)' : s}
                      </button>
                    ))}
                  </div>
                  <details className="why">
                    <summary>
                      Personalizar destino e porta
                      <ChevronDown />
                    </summary>
                    <p className="small">
                      Cada comando usa um destino padrão compatível com o tipo de teste:{' '}
                      <code>192.168.1.1</code> para rede local/gateway e <code>example.com</code>{' '}
                      para DNS/HTTPS.
                    </p>
                    <div className="fields host-fields">
                      <div>
                        <label>
                          Destino autorizado (IP ou host)
                          <input
                            autoComplete="off"
                            aria-describedby="host-hint"
                            placeholder="Ex.: 10.0.0.1 ou intranet.local"
                            value={targetHost}
                            onChange={(e) => setTargetHost(e.target.value)}
                          />
                        </label>
                        <span id="host-hint" className="small">
                          Aceita IP, domínio ou nome interno da máquina.
                        </span>
                      </div>
                      <label>
                        Porta TCP
                        <input
                          autoComplete="off"
                          placeholder="443"
                          value={targetPort}
                          onChange={(e) => setTargetPort(e.target.value)}
                        />
                      </label>
                    </div>
                    {hostInvalid && (
                      <p className="small danger" role="alert">
                        Informe um IPv4 válido (octetos 0–255), domínio ou nome interno sem espaços
                        ou símbolos. Corrija o destino para liberar a cópia dos comandos afetados.
                      </p>
                    )}
                    {portInvalid && (
                      <p className="small danger" role="alert">
                        Informe uma porta entre 1 e 65535. Corrija a porta para liberar a cópia do
                        comando.
                      </p>
                    )}
                  </details>

                </>
              )}
              {tab === 0 && !list.length && (
                <div className="empty-search-help" role="status">
                  <p>Nenhum comando encontrado para esta busca.</p>
                  <p className="small">Tente uma busca popular:</p>
                  <div className="term-chips">
                    {[
                      'internet',
                      'impressora',
                      'lento',
                      'reiniciar',
                      'ipconfig /all',
                      'ping',
                      'Get-Service Spooler',
                      'taskmgr',
                    ].map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        className="term-chip"
                        onClick={() => {
                          setShell('Todos')
                          find(sug)
                        }}
                      >
                        {sug}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="link"
                      onClick={() => {
                        setShell('Todos')
                        find('')
                      }}
                    >
                      Limpar busca
                    </button>
                  </div>
                </div>
              )}
              {tab === 2 && !list.length && (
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
              {tab !== 4 &&
                list.map(([k, v, t]) => {
                  const resolved =
                    tab === 0
                      ? resolveToolCommand(v, targetHost, targetPort)
                      : {
                          text: v,
                          blocked: false,
                          blockedByHost: false,
                          blockedByPort: false,
                          hostInvalid: false,
                          portInvalid: false,
                        }
                  const { blockedByHost, blockedByPort, blocked: copyBlocked, text: cmdText } =
                    resolved
                  const cmdGuide = tab === 0 ? findCommandGuide(v) : undefined
                  const copyWarning = tab === 0 ? commandCopyWarning(v, cmdGuide) : undefined
                  return t ? (
                    <div className="cmd" key={v}>
                      <div className="cmd-head-row">
                        <b>{k}</b>
                        {cmdGuide && (
                          <span
                            className="badge"
                            data-state={cmdGuide.privilege === 'Padrão' ? 'ok' : undefined}
                          >
                            {cmdGuide.privilege}
                          </span>
                        )}
                      </div>
                      {copyWarning && (
                        <div
                          className={
                            copyWarning.severity === 'danger'
                              ? 'command-warning command-warning-danger'
                              : 'command-warning'
                          }
                          role={copyWarning.severity === 'danger' ? 'alert' : 'note'}
                        >
                          <AlertTriangle aria-hidden="true" />
                          <div>
                            <b>{copyWarning.title}</b>
                            <p>{copyWarning.message}</p>
                          </div>
                        </div>
                      )}
                      <div className="command">
                        <code>{cmdText}</code>
                        <CopyButton text={cmdText} disabled={copyBlocked} />
                      </div>
                      {copyBlocked && (
                        <p className="small danger" role="alert">
                          Cópia bloqueada: corrija{' '}
                          {blockedByHost && blockedByPort
                            ? 'o destino e a porta'
                            : blockedByHost
                              ? 'o destino'
                              : 'a porta'}{' '}
                          em “Personalizar destino e porta”.
                        </p>
                      )}
                      <p>{t}</p>
                      {cmdGuide && (
                        <CommandInterpreter
                          guide={cmdGuide}
                          summaryLabel="Interpretar resultado"
                          showVisual
                        />
                      )}
                    </div>
                  ) : (
                    <div key={k} className="entry">
                      <b>{k}</b>
                      <p>{v}</p>
                    </div>
                  )
                })}
              {tab === 4 && (
                <>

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
                  {!filteredAtlas.length && !list.length && (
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
                  {list.length > 0 && (
                    <details className="why block-spaced">
                      <summary>
                        Resumo rápido dos componentes principais ({list.length})
                        <ChevronDown />
                      </summary>
                      {list.map(([k, v]) => (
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
                        onChange={(e) => setSizeUnit(e.target.value as StorageUnit)}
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
            </>
          )}
          {tab === 6 && (
            <>
              <p className="small">
                <b>Quando usar:</b> para confirmar se a estação e o gateway estão na mesma faixa de
                rede, descobrir o range de uma VLAN ou calcular a máscara wildcard para regras de
                firewall/roteador. Exemplo: <code>192.168.1.20/24</code>.
              </p>
              <label>
                IPv4/prefixo
                <input
                  autoComplete="off"
                  placeholder="Exemplo fictício · 192.168.1.20/24"
                  value={ip}
                  onChange={(e) => set(e.target.value)}
                />
              </label>
              {block ? (
                <>
                  {(
                    (block.prefix === 32
                      ? ([
                          ['Máscara', 'Define uma rota de host único (/32)', block.mask],
                          [
                            'Máscara wildcard',
                            'Inverso da máscara (0.0.0.0 = endereço exato)',
                            block.wildcard,
                          ],
                          [
                            'Rota de host único (/32)',
                            'Representa apenas este IP isolado (sem rede nem broadcast)',
                            block.network,
                          ],
                          [
                            'Total de endereços',
                            'Apenas 1 endereço nesta rota de host',
                            '1',
                          ],
                          [
                            'Classificação',
                            'Indica se o endereço é interno, automático (APIPA) ou público',
                            block.scope,
                          ],
                        ] as const)
                      : block.prefix === 31
                        ? ([
                            ['Máscara', 'Define um enlace ponto a ponto (/31)', block.mask],
                            [
                              'Máscara wildcard',
                              'Inverso da máscara, usado em regras de roteador e firewall',
                              block.wildcard,
                            ],
                            [
                              'Enlace ponto a ponto (RFC 3021)',
                              'Ambos os endereços são utilizáveis (sem broadcast tradicional)',
                              block.firstHost + ' – ' + block.lastHost,
                            ],
                            [
                              'Hosts utilizáveis',
                              'Os dois IPs do enlace ponto a ponto',
                              '2',
                            ],
                            [
                              'Total de endereços',
                              'Soma dos dois IPs do bloco /31',
                              '2',
                            ],
                            [
                              'Classificação',
                              'Indica se o endereço é interno, automático (APIPA) ou público',
                              block.scope,
                            ],
                          ] as const)
                        : ([
                            ['Máscara', 'Define o tamanho da rede', block.mask],
                            [
                              'Máscara wildcard',
                              'Inverso da máscara, usado em regras de roteador e firewall',
                              block.wildcard,
                            ],
                            [
                              'Endereço de rede (início)',
                              'Identifica o bloco; não é atribuído a um computador',
                              block.network,
                            ],
                            [
                              'Broadcast (fim)',
                              'Usado para enviar mensagens a todos os aparelhos do bloco',
                              block.broadcast,
                            ],
                            [
                              'Faixa de hosts utilizáveis',
                              'Endereços válidos para computadores, impressoras e gateway',
                              block.firstHost + ' – ' + block.lastHost,
                            ],
                            [
                              'Hosts utilizáveis',
                              'Quantidade máxima de aparelhos nesta sub-rede',
                              block.usableHosts.toLocaleString('pt-BR'),
                            ],
                            [
                              'Total de endereços',
                              'Soma de todos os IPs do bloco, incluindo rede e broadcast',
                              block.total.toLocaleString('pt-BR'),
                            ],
                            [
                              'Classificação',
                              'Indica se o endereço é interno, automático (APIPA) ou público',
                              block.scope,
                            ],
                          ] as const))
                  ).map(([k, desc, v]) => (
                    <div className="entry row" key={k}>
                      <span className="metric-label">
                        {k}
                        <span className="small">{desc}</span>
                      </span>
                      <b>{v}</b>
                    </div>
                  ))}
                  {block.note && <p className="small">{block.note}</p>}
                  <label>
                    Comparar com outro IPv4 (ex.: gateway)
                    <input
                      autoComplete="off"
                      placeholder="Exemplo · 192.168.1.1"
                      value={peer}
                      onChange={(e) => setPeer(e.target.value)}
                    />
                  </label>
                  {peer.trim() && (
                    <p
                      className={
                        'hint' +
                        (peerStatus === 'outside' ||
                        peerStatus === 'network' ||
                        peerStatus === 'broadcast' ||
                        peerStatus === 'host-route'
                          ? ' danger'
                          : '')
                      }
                      role="status"
                      aria-live="polite"
                    >
                      {peerStatus === 'invalid'
                        ? 'Informe um IPv4 válido sem barra para comparar.'
                        : peerStatus === 'host-route'
                          ? 'Rota de host único (/32): ' +
                            block.network +
                            ' representa apenas este endereço isolado e não possui faixa para usar a si mesmo como gateway.'
                          : peerStatus === 'p2p'
                            ? 'Enlace ponto a ponto /31 (RFC 3021): ambos os endereços (' +
                              block.firstHost +
                              ' e ' +
                              block.lastHost +
                              ') são utilizáveis, sem broadcast tradicional; o outro IP atua como par/gateway do enlace.'
                            : peerStatus === 'usable'
                              ? 'Pertence à mesma sub-rede (' +
                                block.network +
                                '/' +
                                block.prefix +
                                ') e está na faixa utilizável para hosts/gateway.'
                              : peerStatus === 'network'
                                ? 'Endereço de rede (' +
                                  block.network +
                                  ') — pertence ao bloco, mas não pode ser utilizado como gateway. Use um IP utilizável entre ' +
                                  block.firstHost +
                                  ' e ' +
                                  block.lastHost +
                                  '.'
                                : peerStatus === 'broadcast'
                                  ? 'Endereço de broadcast (' +
                                    block.broadcast +
                                    ') — reservado para difusão da sub-rede e não pode ser utilizado como gateway. Use um IP utilizável entre ' +
                                    block.firstHost +
                                    ' e ' +
                                    block.lastHost +
                                    '.'
                                  : 'Fora desta sub-rede. Confira a máscara ou o gateway configurado. Próximo passo: rode ipconfig no adaptador para conferir máscara/gateway ou valide com a TI se o ponto está na VLAN correta.'}
                    </p>
                  )}
                </>
              ) : (
                ip && <p>Digite quatro números de 0 a 255 e um prefixo de 0 a 32 após a barra.</p>
              )}
              <p className="small">
                Em redes padrão (até /30), o total inclui rede e broadcast; em /31 (RFC 3021) não há
                broadcast tradicional e em /32 há apenas um host.
              </p>
            </>
          )}
          {tab === 7 && (
            <>
              <p className="small">
                <b>Quando usar:</b> quando um chamado ou switch informa a rede em prefixo (ex.:{' '}
                <code>/23</code>) e você precisa digitar a máscara decimal no Windows (ex.:{' '}
                <code>255.255.254.0</code>), ou vice-versa.
              </p>
              <label>
                Prefixo ou máscara IPv4
                <input
                  autoComplete="off"
                  value={mask}
                  onChange={(e) => convert(e.target.value)}
                  placeholder="Exemplo · /24 ou 255.255.255.0"
                />
              </label>
              {converted ? (
                <div className="hint">
                  <code>/{converted.prefix}</code> equivale à máscara <code>{converted.mask}</code>{' '}
                  (
                  {(converted.prefix === 32
                    ? 1
                    : converted.prefix === 31
                      ? 2
                      : 2 ** (32 - converted.prefix) - 2
                  ).toLocaleString('pt-BR')}{' '}
                  host(s) utilizáveis)
                </div>
              ) : (
                mask && <p>Use um prefixo de 0 a 32 ou uma máscara contígua.</p>
              )}
            </>
          )}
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
              <p className="small"><b>4xx</b> · Confira o pedido e as permissões. <b>5xx</b> · Verifique o servidor.</p>
              <DataTable heads={['Código', 'O que significa na prática']} rows={httpCodes} />
            </>
          )}
          {tab === 9 && (
            <>
              <p className="small">
                <b>Quando usar:</b> para identificar na hora se um IP do <code>ipconfig</code> é de
                rede interna, falha de DHCP (APIPA <code>169.254.x.x</code>), CGNAT ou público — e
                conferir se um MAC é de fábrica ou aleatório (Privacidade de Wi-Fi).
              </p>
              <DataTable heads={['Bloco', 'Faixa', 'Tamanho aproximado']} rows={ranges} />
              <h3>Endereços especiais de diagnóstico</h3>
              <DataTable heads={['Bloco', 'Tipo', 'O que significa na prática']} rows={specialRanges} />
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
                telefones IP / Access Points PoE e diagnóstico estruturado por camadas OSI. Cabo
                direto usa o mesmo padrão nas duas pontas (contatos dourados de frente, trava atrás).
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
              <DataTable heads={['Padrão', 'Velocidade', 'Alcance / Banda', 'Uso típico']} rows={cableCategories} />
              <h3>Padrões PoE (Power over Ethernet)</h3>
              <DataTable heads={['Padrão', 'Potência', 'Equipamentos atendidos']} rows={poeStandards} />
              <h3>Bandas e canais Wi-Fi corporativos</h3>
              <DataTable heads={['Banda', 'Canais de referência', 'Observação prática']} rows={wifiChannels} />
              <h3>Diagnóstico de rede por camadas (OSI / TCP-IP)</h3>
              <p className="small">
                Esta referência exibe as camadas <b>1, 2, 3, 4 e 7</b> porque as camadas 5 (Sessão)
                e 6 (Apresentação) raramente entram na triagem prática de suporte de campo.
              </p>
              <DataTable heads={['Camada', 'O que envolve', 'Como testar primeiro']} rows={osiLayers} />
            </>
          )}
          {tab === 1 && (
            <>
              <p className="small">
                Conferência rápida item a item (as marcações ficam apenas nesta sessão). Expanda
                “Como conferir” em cada item para ver onde clicar e o critério de alerta.
              </p>
              {checklists.map(([title, ...rows], i) => {
                const prefix = i + '-'
                const meta = checklistMeta[i]
                const doneCount = rows.filter((_, j) => checks.includes(prefix + j)).length
                return (
                  <details className="record" key={title} open={!!openRecords[i]}>
                    <summary
                      onClick={(e) => {
                        e.preventDefault()
                        setOpenRecords((prev) => ({ ...prev, [i]: !prev[i] }))
                      }}
                    >
                      {title} · {doneCount}/{rows.length}
                      <ChevronDown />
                    </summary>
                    {meta?.procedureQuery && openProcedure && (
                      <div className="tool-crosslink">
                        <span>
                          Checklist = conferência rápida · precisa do passo a passo completo com
                          rollback?
                        </span>
                        <button
                          type="button"
                          className="link"
                          onClick={() => openProcedure(meta.procedureQuery!)}
                        >
                          {meta.procedureLabel ?? 'Abrir em Procedimentos'}
                          <ArrowRight />
                        </button>
                      </div>
                    )}
                    {rows.map((s, j) => {
                      const guide = meta?.items[j]
                      const tipKey = prefix + j
                      const tipOpen = tipsOpen.includes(tipKey)
                      return (
                        <div className="check-item" key={s}>
                          <label className="check">
                            <input
                              type="checkbox"
                              checked={checks.includes(tipKey)}
                              onChange={(e) =>
                                setChecks(
                                  e.target.checked
                                    ? [...checks, tipKey]
                                    : checks.filter((k) => k !== tipKey),
                                )
                              }
                            />
                            {s}
                          </label>
                          {guide && (
                            <details className="check-tip" open={tipOpen}>
                              <summary
                                onClick={(e) => {
                                  e.preventDefault()
                                  setTipsOpen(
                                    tipOpen
                                      ? tipsOpen.filter((k) => k !== tipKey)
                                      : [...tipsOpen, tipKey],
                                  )
                                }}
                              >
                                Como conferir
                                <ChevronDown aria-hidden="true" />
                              </summary>
                              <p>
                                <b>Onde clicar / olhar:</b> <StepText text={guide.where} />
                              </p>
                              <p className="check-alert">{guide.alert}</p>
                            </details>
                          )}
                        </div>
                      )
                    })}
                    {doneCount > 0 && (
                      <button
                        type="button"
                        className="link"
                        onClick={() => {
                          if (!confirm('Limpar todas as marcações deste checklist?')) return
                          setChecks(checks.filter((x) => !x.startsWith(prefix)))
                        }}
                      >
                        Limpar marcações
                      </button>
                    )}
                  </details>
                )
              })}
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
                    <span>{v.kind === 'Computadores' ? 'Menu de Boot' : 'Página de configuração'}</span>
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
                    <a href={v.source} target="_blank" rel="noopener noreferrer">Suporte do fabricante</a>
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
                  {(['diagnostico_fabricante', 'dock_multifabricante', 'mac_corporativo', 'impressora_fabricante'] as const).map((fid) => {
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
          tabIndex={index === tab ? 0 : undefined}
        >
          {index === tab && content}
        </div>
      ))}
    </section>
  )
}
