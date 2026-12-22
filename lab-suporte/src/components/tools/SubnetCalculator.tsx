import { useMemo, useState } from 'react'
import { cidr, compareSubnetPeer, subnetDetails } from '../../subnet'

export function SubnetCalculator() {
  const [ip, setIp] = useState('')
  const [peer, setPeer] = useState('')
  const block = useMemo(() => subnetDetails(ip), [ip])
  const peerStatus = useMemo(
    () => (block && peer.trim() ? compareSubnetPeer(ip, peer) : undefined),
    [block, ip, peer],
  )

  return (
    <>
      <p className="small">
        <b>Quando usar:</b> para confirmar se a estação e o gateway estão na mesma faixa de rede,
        descobrir o range de uma VLAN ou calcular a máscara wildcard para regras de
        firewall/roteador. Exemplo: <code>192.168.1.20/24</code>.
      </p>
      <label>
        IPv4/prefixo
        <input
          autoComplete="off"
          placeholder="Exemplo fictício · 192.168.1.20/24"
          value={ip}
          onChange={(e) => setIp(e.target.value)}
        />
      </label>
      {block ? (
        <>
          {(block.prefix === 32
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
                ['Total de endereços', 'Apenas 1 endereço nesta rota de host', '1'],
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
                  ['Hosts utilizáveis', 'Os dois IPs do enlace ponto a ponto', '2'],
                  ['Total de endereços', 'Soma dos dois IPs do bloco /31', '2'],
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
                ] as const)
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
  )
}

export function CidrConverter() {
  const [mask, setMask] = useState('')
  const converted = useMemo(() => cidr(mask), [mask])

  return (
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
          onChange={(e) => setMask(e.target.value)}
          placeholder="Exemplo · /24 ou 255.255.255.0"
        />
      </label>
      {converted ? (
        <div className="hint">
          <code>/{converted.prefix}</code> equivale à máscara <code>{converted.mask}</code> (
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
  )
}
