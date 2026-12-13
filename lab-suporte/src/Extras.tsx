import { useState } from 'react'
import { ChevronDown, BookOpen, LockKeyhole, ArrowRight } from 'lucide-react'
import { subnetDetails, sameSubnet, cidr } from './subnet'
import { sanitizeHost, sanitizePort, formatCommand, convertStorage, type StorageUnit } from './utils'
import {
  checklists,
  commands,
  errorCodes,
  glossary,
  parts,
  pins,
  ports,
  ranges,
  shortcuts,
  specialRanges,
  tools,
} from './library'
import { flows, type Flow } from './flows'
import { match } from './tickets'
import { SearchBox, CopyButton } from './shared'
import Records from './Records'
import type { ComponentProps } from 'react'

function Table({ heads, rows }: { heads: string[]; rows: string[][] }) {
  return (
    <table>
      <thead>
        <tr>
          {heads.map((s) => (
            <th key={s}>{s}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((s, j) => (
              <td key={j}>{s}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
const errorAreas = [
  'Todos',
  'Rede/DNS',
  'Impressão',
  'Domínio/Acesso',
  'Sistema/BSOD',
  'Dispositivos',
  'Windows Update',
] as const

export function Tools({
  tab,
  change,
  records,
  startFlow,
}: {
  tab: number
  change: (n: number) => void
  records: ComponentProps<typeof Records>
  startFlow?: (f: Flow) => void
}) {
  const [ip, set] = useState(''),
    [peer, setPeer] = useState(''),
    [mask, convert] = useState(''),
    [term, find] = useState(records.initial),
    [shell, setShell] = useState<'Todos' | 'CMD' | 'PowerShell'>('Todos'),
    [targetHost, setTargetHost] = useState(''),
    [targetPort, setTargetPort] = useState(''),
    [sizeRaw, setSizeRaw] = useState(''),
    [sizeUnit, setSizeUnit] = useState<StorageUnit>('GB'),
    [area, setArea] = useState<string>('Todos')
  const { db, commit } = records
  const safeHost = sanitizeHost(targetHost),
    safePort = sanitizePort(targetPort),
    storage = convertStorage(sizeRaw, sizeUnit)
  const block = subnetDetails(ip),
    same = block && peer.trim() ? sameSubnet(ip, peer) : undefined,
    converted = cidr(mask)
  const list = (tab === 0 ? commands : tab === 7 ? parts : glossary).filter(
    (row) => (tab !== 0 || shell === 'Todos' || row[0] === shell) && match(row.join(' '), term),
  )
  const filteredErrors = errorCodes.filter(
    (e) =>
      (area === 'Todos' || e.area === area) &&
      match([e.code, e.area, e.summary, e.check].join(' '), term),
  )
  return (
    <>
      <h1>Ferramentas</h1>
      <div className="tooltabs">
        {tools.map((s, i) => (
          <button
            key={s}
            aria-pressed={i === tab}
            onClick={() => {
              find('')
              change(i)
            }}
          >
            {s}
          </button>
        ))}
      </div>
      {tab === 2 ? (
        <Records {...records} inventory />
      ) : (
        <div className="panel">
          <h2>
            {tab === 0
              ? 'Comandos do Windows'
              : tab === 1
                ? 'Calculadora de sub-rede'
                : tab === 3
                  ? 'Conversor CIDR'
                  : tools[tab]}
          </h2>
          {tab === 0 && (
            <p>
              Windows + R → digite cmd ou powershell conforme a indicação → Enter. São consultas locais
              ou testes de conectividade. Copiar não executa o comando. Use apenas destinos permitidos.
              Se faltarem permissões ou módulos, solicite apoio ao administrador.
            </p>
          )}
          {[0, 7, 9].includes(tab) && (
            <>
              <SearchBox
                value={term}
                onChange={find}
                placeholder={tab === 0 ? 'Buscar CMD ou PowerShell' : 'Buscar termo'}
              />
              {tab === 0 && (
                <>
                  <div className="pills" style={{ marginBottom: 10 }}>
                    {(['Todos', 'CMD', 'PowerShell'] as const).map((s) => (
                      <button key={s} aria-pressed={shell === s} onClick={() => setShell(s)}>
                        {s}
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
                </>
              )}
              {!list.length && <p>Nenhum resultado.</p>}
              {list.map(([k, v, t]) => {
                const cmdText = tab === 0 ? formatCommand(v, safeHost, safePort) : v
                return t ? (
                  <div className="cmd" key={v}>
                    <b>{k}</b>
                    <div className="command">
                      <code>{cmdText}</code>
                      <CopyButton text={cmdText} />
                    </div>
                    <p>{t}</p>
                  </div>
                ) : (
                  <div key={k} className="entry">
                    <b>{k}</b>
                    <p>{v}</p>
                  </div>
                )
              })}
              {tab === 7 && (
                <details className="why" style={{ marginTop: 18 }}>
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
                    <div style={{ marginTop: 10 }}>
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
              )}
            </>
          )}
          {tab === 1 && (
            <>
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
                      ['Máscara', block.mask],
                      ['Máscara wildcard', block.wildcard],
                      ['Endereço de rede (início)', block.network],
                      ['Broadcast (fim)', block.broadcast],
                      [
                        'Faixa de hosts utilizáveis',
                        block.firstHost === block.lastHost
                          ? block.firstHost
                          : block.firstHost + ' – ' + block.lastHost,
                      ],
                      ['Hosts utilizáveis', block.usableHosts.toLocaleString('pt-BR')],
                      ['Total de endereços', block.total.toLocaleString('pt-BR')],
                      ['Classificação', block.scope],
                    ] as const
                  ).map(([k, v]) => (
                    <div className="entry row" key={k}>
                      <span>{k}</span>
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
                  /{converted.prefix} · {converted.mask}
                </div>
              ) : (
                mask && <p>Use um prefixo de 0 a 32 ou uma máscara contígua.</p>
              )}
            </>
          )}
          {tab === 4 && (
            <>
              <p>
                Portas usuais. O ambiente pode adotar outras configurações. Consulte a política local
                antes de qualquer alteração.
              </p>
              <Table heads={['Serviço', 'Porta', 'Uso']} rows={ports} />
            </>
          )}
          {tab === 5 && (
            <>
              <p>
                Blocos IPv4 de uso privado definidos na RFC 1918 para redes internas corporativas.
              </p>
              <Table heads={['Bloco', 'Faixa', 'Escala']} rows={ranges} />
              <h3>Endereços especiais de diagnóstico</h3>
              <Table heads={['Bloco', 'Tipo', 'Uso prático']} rows={specialRanges} />
            </>
          )}
          {tab === 6 && (
            <>
              <p>
                Conector RJ-45 de oito posições (contatos voltados para você, trava para trás e cabo
                para baixo, pino 1 à esquerda ao 8 à direita). Em cabos diretos, use o mesmo padrão nas
                duas pontas (T568B é o mais comum em ambientes corporativos).
              </p>
              <table>
                <thead>
                  <tr>
                    <th style={{ width: '16%' }}>Pino</th>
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
            </>
          )}
          {tab === 8 && (
            <>
              <p>
                Listas desta sessão, apagadas ao encerrar. A marcação não altera chamados. Limpe a
                lista antes de atender outro equipamento.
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
              <div className="pills" style={{ marginBottom: 12 }}>
                {errorAreas.map((a) => (
                  <button key={a} aria-pressed={area === a} onClick={() => setArea(a)}>
                    {a}
                  </button>
                ))}
              </div>
              {!filteredErrors.length && <p>Nenhum código encontrado.</p>}
              {filteredErrors.map((e) => {
                const related = e.flowId ? flows.find((f) => f.id === e.flowId) : undefined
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
        </div>
      )}
    </>
  )
}
export function Guide() {
  return (
    <>
      <h1>Como usar</h1>
      <div className="panel">
        <h3>
          <BookOpen />
          Atendimento no Windows 10 e 11
        </h3>
        <ol>
          {[
            'Pesquise o sintoma, selecione o equipamento e ajuste o relato. O app não acessa o computador nem detecta a versão do Windows.',
            'Leia Como verificar e compare o que vê com Sim e Não. Windows é a tecla com o símbolo da janela. O sinal + significa pressionar as teclas juntas.',
            'Anote evidências antes de responder. Se não conseguiu executar, marque Não consegui verificar. Se o teste não faz sentido para o caso, marque Não se aplica. Ambas as opções registram o limite da investigação sem atribuir uma causa.',
            'Siga apenas procedimentos autorizados. Testes de consulta normalmente não precisam de elevação. Se houver restrição, peça apoio à equipe responsável.',
            'Use Voltar para corrigir o caminho ou Pausar para deixar o atendimento de lado. Há espaço para um rascunho por sessão.',
            'Descreva somente ações realizadas. Sim no reteste significa resolvido, Não significa não resolvido e Não testei indica pendência. Só confirme encaminhamento após a equipe receber o caso.',
            'Revise no formato Completo ou Compacto, copie e cole no sistema oficial antes de encerrar a sessão. Após colar, use Limpar cópia se quiser apagar a área de transferência. Para simulações use Treino (15 situações em 3 níveis).',
          ].map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <h3>
          <LockKeyhole />
          Armazenamento e privacidade
        </h3>
        <p>
          Nada é gravado no aparelho nem enviado pela internet. Histórico, inventário, rascunho e listas
          existem só na memória desta aba e são apagados ao fechar ou recarregar, ao tocar em Encerrar
          sessão ou após 15 minutos sem uso. Use Ocultar na barra de sessão para proteger a tela
          temporariamente enquanto atende no setor. Cada aba tem sua própria sessão. O único registro que
          sai do app é o texto que você copia para o sistema oficial. Não registre senhas nem dados de
          pacientes. Só a preferência de tema fica salva.
        </p>
        <h3>Instalar e usar offline</h3>
        <p>
          Abra o endereço HTTPS conectado. No Safari do iPhone escolha Compartilhar › Adicionar à Tela de
          Início, ative Abrir como App da Web se disponível e toque em Adicionar. No Chrome ou Edge do
          computador use a opção de instalar no menu quando oferecida.
        </p>
        <p>
          Abra pelo ícone ainda com internet. Aguarde Offline disponível e teste a reabertura sem rede. O
          HTML portátil funciona em navegadores compatíveis, separado da instalação.
        </p>
        <p>
          Roteiros, histórico, inventário, treino, calculadoras e biblioteca funcionam sem conexão.
          Instalação, atualização, abertura de sites, VPN, e-mail e envio a serviços externos dependem de
          conexão. Um teste de rede é realizado manualmente na estação atendida.
        </p>
        <h3>Atalhos úteis no Windows 10 e 11</h3>
        <Table heads={['Atalho', 'Função']} rows={shortcuts} />
        <h3>Sobre a aplicação</h3>
        <p>
          Lab de Suporte 2.2 · Luiz Artur. React e TypeScript apresentam as decisões. Vite gera a
          distribuição e o service worker guarda os recursos da PWA.
        </p>
      </div>
    </>
  )
}
