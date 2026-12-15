import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { ChevronDown, ArrowRight } from 'lucide-react'
import { subnetDetails, sameSubnet, cidr } from './subnet'
import {
  sanitizeHost,
  sanitizePort,
  formatCommand,
  convertStorage,
  analyzeMac,
  type StorageUnit,
} from './utils'
import {
  cableCategories,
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
  tools,
  wifiChannels,
} from './library'
import { flowSummaryById, type FlowSummary } from './catalogIndex'
import { matchNormalized, normalize, queryWords } from './tickets'
import { SearchBox, CopyButton, DataTable } from './shared'
import Inventory, { type InventoryProps } from './Inventory'
import VisualGuide from './VisualGuide'
import CommandInterpreter from './CommandInterpreter'
import { findCommandGuide } from './commandGuides'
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

export default function Tools({
  tab,
  change,
  inventory,
  startFlow,
}: {
  tab: number
  change: (n: number) => void
  inventory: InventoryProps
  startFlow?: (f: FlowSummary) => void
}) {
  const tabsId = useId()
  const tabButtons = useRef<Array<HTMLButtonElement | null>>([])
  const [ip, set] = useState(''),
    [peer, setPeer] = useState(''),
    [mask, convert] = useState(''),
    [term, find] = useState(inventory.initial),
    [shell, setShell] = useState<'Todos' | 'CMD' | 'PowerShell' | 'Bash'>('Todos'),
    [targetHost, setTargetHost] = useState(''),
    [targetPort, setTargetPort] = useState(''),
    [sizeRaw, setSizeRaw] = useState(''),
    [sizeUnit, setSizeUnit] = useState<StorageUnit>('GB'),
    [macRaw, setMacRaw] = useState(''),
    [area, setArea] = useState<string>('Todos'),
    [hwZone, setHwZone] = useState<HardwareZone>('Todos'),
    [vendorKind, setVendorKind] = useState<'Todos' | VendorKind>('Todos')

  const { db, commit } = inventory
  const safeHost = useMemo(() => sanitizeHost(targetHost), [targetHost])
  const safePort = useMemo(() => sanitizePort(targetPort), [targetPort])
  const storage = useMemo(() => convertStorage(sizeRaw, sizeUnit), [sizeRaw, sizeUnit])
  const macInfo = useMemo(() => analyzeMac(macRaw), [macRaw])
  const block = useMemo(() => subnetDetails(ip), [ip])
  const same = useMemo(
    () => (block && peer.trim() ? sameSubnet(ip, peer) : undefined),
    [block, ip, peer],
  )
  const converted = useMemo(() => cidr(mask), [mask])
  const words = useMemo(() => queryWords(term), [term])

  const list = useMemo(() => {
    const source = tab === 0 ? commands : tab === 7 ? parts : glossary
    const norm = tab === 0 ? normalizedCommands : tab === 7 ? normalizedParts : normalizedGlossary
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
    let next: number
    switch (event.key) {
      case 'ArrowLeft':
        next = (index - 1 + tools.length) % tools.length
        break
      case 'ArrowRight':
        next = (index + 1) % tools.length
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = tools.length - 1
        break
      default:
        return
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    selectTab(next)
    tabButtons.current[next]?.focus()
  }

  const categories = (
      <div className="tooltabs" role="tablist" aria-label="Categorias de ferramentas">
        {tools.map((s, i) => (
          <button
            key={s}
            type="button"
            ref={(button) => {
              tabButtons.current[i] = button
            }}
            id={`${tabsId}-tab-${i}`}
            role="tab"
            aria-selected={i === tab}
            aria-controls={`${tabsId}-panel-${i}`}
            tabIndex={i === tab ? 0 : -1}
            onClick={() => selectTab(i)}
            onKeyDown={(event) => moveTab(event, i)}
          >
            {s}
          </button>
        ))}
      </div>
  )

  const content = tab === 2 ? (
        <Inventory {...inventory} />
      ) : (
        <div className="panel">
          <h2>
            {tab === 0
              ? 'Comandos Windows e Linux'
              : tab === 1
                ? 'Calculadora de sub-rede'
                : tab === 3
                  ? 'Conversor CIDR'
                  : tab === 11
                    ? 'Referência multi-fabricante'
                    : tools[tab]}
          </h2>
          {tab === 0 && (
            <p>
              No Windows, pressione <b>Windows + R</b> e abra <code>cmd</code> ou{' '}
              <code>powershell</code>. No Linux, use o terminal <code>Bash</code>. Copiar não
              executa nada sozinho — você só cola no terminal da estação atendida.
            </p>
          )}
          {[0, 7, 9].includes(tab) && (
            <>
              <SearchBox
                value={term}
                onChange={find}
                placeholder={
                  tab === 0
                    ? 'Buscar CMD, PowerShell ou Bash (Linux)'
                    : tab === 7
                      ? 'Buscar peça, conector ou sintoma (ex.: NVMe, DisplayPort, CMOS)'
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
                      Personalizar destino e porta nos comandos
                      <ChevronDown />
                    </summary>
                    <div className="fields host-fields">
                      <label>
                        Destino autorizado (IP ou host)
                        <input
                          autoComplete="off"
                          placeholder="Ex.: 10.0.0.1 ou intranet.local"
                          value={targetHost}
                          onChange={(e) => setTargetHost(e.target.value)}
                        />
                      </label>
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
                    {targetHost.trim() && !safeHost && (
                      <p className="small danger" role="alert">
                        Use apenas letras, números, ponto e hífen (sem espaços ou símbolos).
                      </p>
                    )}
                    {targetPort.trim() && safePort === undefined && (
                      <p className="small danger" role="alert">
                        Informe uma porta entre 1 e 65535.
                      </p>
                    )}
                  </details>
                  <details className="why">
                    <summary>
                      Ver guia visual de ipconfig /all (o que observar na tela)
                      <ChevronDown />
                    </summary>
                    <VisualGuide id="cmd-ipconfig" compact />
                  </details>
                </>
              )}
              {tab !== 7 && !list.length && <p>Nenhum resultado.</p>}
              {tab !== 7 &&
                list.map(([k, v, t]) => {
                  const cmdText = tab === 0 ? formatCommand(v, safeHost, safePort) : v
                  const cmdGuide = tab === 0 ? findCommandGuide(v) : undefined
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
                      <div className="command">
                        <code>{cmdText}</code>
                        <CopyButton text={cmdText} />
                      </div>
                      <p>{t}</p>
                      {cmdGuide && (
                        <CommandInterpreter
                          guide={cmdGuide}
                          summaryLabel="Como interpretar a saída deste comando"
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
              {tab === 7 && (
                <>
                  <p className="small">
                    Identificação visual de conectores, módulos internos, LEDs de diagnóstico, rede
                    física e partes de impressora. Toque na imagem para ampliar os detalhes.
                  </p>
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
                      <VisualGuide id={card.visual} />
                      <details className="why">
                        <summary>
                          Ficha de identificação, cuidados e sintomas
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
          {tab === 1 && (
            <>
              <p>
                Calcule a faixa de endereços de uma rede a partir de um IP com prefixo (ex.:{' '}
                <code>192.168.1.20/24</code>) e confira se outro IP (como o gateway) pertence à
                mesma sub-rede.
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
                    [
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
                        block.firstHost === block.lastHost
                          ? block.firstHost
                          : block.firstHost + ' – ' + block.lastHost,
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
                    ] as const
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
                      className={'hint' + (same === false ? ' danger' : '')}
                      role="status"
                      aria-live="polite"
                    >
                      {same === undefined
                        ? 'Informe um IPv4 válido sem barra para comparar.'
                        : same
                          ? 'Pertence à mesma sub-rede (' + block.network + '/' + block.prefix + ').'
                          : 'Fora desta sub-rede. Confira a máscara ou o gateway configurado.'}
                    </p>
                  )}
                </>
              ) : (
                ip && <p>Digite quatro números de 0 a 255 e um prefixo de 0 a 32 após a barra.</p>
              )}
              <p className="small">
                O total inclui todos os endereços do bloco, inclusive rede e broadcast.
              </p>
            </>
          )}
          {tab === 3 && (
            <>
              <p>
                CIDR é a forma abreviada da máscara de rede (ex.: <code>/24</code> equivale a{' '}
                <code>255.255.255.0</code>). Quanto maior o número após a barra, menos endereços
                cabem na rede.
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
          {tab === 4 && (
            <>
              <p>
                Porta é o “canal numérico” que cada serviço usa na rede. <b>TCP</b> confirma a
                entrega dos dados (sites, e-mail, pastas); <b>UDP</b> prioriza velocidade sem
                confirmação (DNS, DHCP, chamadas). O ambiente pode adotar outras portas conforme a
                política local.
              </p>
              <DataTable heads={['Serviço', 'Porta', 'Para que serve']} rows={ports} />
              <h3>Códigos HTTP comuns em sistemas web</h3>
              <p className="small">
                Códigos <b>4xx</b> costumam apontar endereço, login, proxy ou permissão; códigos{' '}
                <b>5xx</b> indicam falha ou indisponibilidade do próprio servidor do sistema.
              </p>
              <DataTable heads={['Código', 'O que significa na prática']} rows={httpCodes} />
            </>
          )}
          {tab === 5 && (
            <>
              <p>
                <b>IPs privados (RFC 1918)</b> funcionam apenas dentro da rede interna da empresa ou
                residência — não são acessados diretamente da internet. Já os{' '}
                <b>endereços especiais</b> abaixo ajudam a reconhecer rapidamente falhas de DHCP (
                <code>169.254.x.x</code>) ou testes locais (<code>127.0.0.1</code>).
              </p>
              <DataTable heads={['Bloco', 'Faixa', 'Tamanho aproximado']} rows={ranges} />
              <h3>Endereços especiais de diagnóstico</h3>
              <DataTable heads={['Bloco', 'Tipo', 'O que significa na prática']} rows={specialRanges} />
              <details className="why block-spaced">
                <summary>
                  Analisar endereço MAC (formato e detecção de MAC aleatório)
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
          {tab === 6 && (
            <>
              <p>
                <b>T568A</b> e <b>T568B</b> são os dois padrões oficiais que definem a ordem das
                cores dos 8 fios dentro do conector de rede RJ-45. Em cabos diretos (PC ↔ tomada ou
                switch), use o <b>mesmo padrão nas duas pontas</b> — nas empresas, o T568B é o mais
                usado. Observe o conector de frente para os contatos dourados, trava para trás e
                cabo para baixo (pino 1 à esquerda ao 8 à direita).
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
              <VisualGuide id="hw-rj45-leds" />
              <VisualGuide id="hw-network-physical" />
              <VisualGuide id="n2-infra-rack-switch" />
              <VisualGuide id="n2-network-osi-vlan" />
              <VisualGuide id="hw-safety-dock" />
              <h3>Categorias de cabeamento estruturado e fibra</h3>
              <DataTable heads={['Padrão', 'Velocidade', 'Alcance / Banda', 'Uso típico']} rows={cableCategories} />
              <h3>Padrões PoE (Power over Ethernet)</h3>
              <DataTable heads={['Padrão', 'Potência', 'Equipamentos atendidos']} rows={poeStandards} />
              <h3>Bandas e canais Wi-Fi corporativos</h3>
              <DataTable heads={['Banda', 'Canais de referência', 'Observação prática']} rows={wifiChannels} />
              <h3>Diagnóstico de rede por camadas (OSI / TCP-IP)</h3>
              <DataTable heads={['Camada', 'O que envolve', 'Como testar primeiro']} rows={osiLayers} />
            </>
          )}
          {tab === 8 && (
            <>
              <p>
                Listas desta sessão, mantidas só em memória até recarregar a página ou encerrar a
                sessão. Limpe a lista antes de atender outro equipamento.
              </p>
              {checklists.map(([title, ...rows], i) => {
                const prefix = i + '-'
                return (
                  <details className="record" key={title}>
                    <summary>
                      {title} · {rows.filter((_, j) => db.checks.includes(prefix + j)).length}/
                      {rows.length}
                      <ChevronDown />
                    </summary>
                    {rows.map((s, j) => (
                      <label className="check" key={s}>
                        <input
                          type="checkbox"
                          checked={db.checks.includes(prefix + j)}
                          onChange={(e) =>
                            commit({
                              ...db,
                              checks: e.target.checked
                                ? [...db.checks, prefix + j]
                                : db.checks.filter((k) => k !== prefix + j),
                            })
                          }
                        />
                        {s}
                      </label>
                    ))}
                    <button
                      className="link"
                      onClick={() => {
                        if (confirm('Limpar as marcações desta lista?'))
                          commit({ ...db, checks: db.checks.filter((x) => !x.startsWith(prefix)) })
                      }}
                    >
                      Reiniciar lista
                    </button>
                  </details>
                )
              })}
            </>
          )}
          {tab === 10 && (
            <>
              <p>
                Referência rápida de códigos frequentes no Windows, Event Viewer, rede e impressão.
                Use o código como ponto de partida — confirme no contexto antes de concluir a causa.
              </p>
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
          {tab === 11 && (
            <>
              <p>
                Guia rápido de teclas de BIOS/UEFI, Menu de Boot, diagnósticos embarcados, códigos
                de LED/bipe e ferramentas homologadas dos principais fabricantes de computadores e
                impressoras corporativas.
              </p>
              <VisualGuide id="n2-vendor-bios-epsa" />
              <VisualGuide id="n2-macos-network" />
              <SearchBox
                value={term}
                onChange={find}
                placeholder="Buscar fabricante, tecla, ePSA, Service Tag ou impressora"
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
                  <details className="why">
                    <summary>
                      Códigos de LED/bipe e peculiaridades técnicas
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
    <>
      <h1>Ferramentas</h1>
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
    </>
  )
}
