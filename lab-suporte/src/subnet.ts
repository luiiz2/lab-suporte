type Ipv4Octets = [number, number, number, number]

function parseIpv4(ip: string): Ipv4Octets | undefined {
  const raw = ip.trim().split('.')
  if (raw.length !== 4 || raw.some((s) => !/^\d{1,3}$/.test(s) || +s > 255)) return
  const nums = raw.map(Number)
  if (
    nums[0] === undefined ||
    nums[1] === undefined ||
    nums[2] === undefined ||
    nums[3] === undefined
  ) {
    return
  }
  return [nums[0], nums[1], nums[2], nums[3]]
}

const toAddr = (n: number) => [24, 16, 8, 0].map((k) => (n >>> k) & 255).join('.')

export function ipv4Scope(ip: string): string {
  const p = parseIpv4(ip)
  if (!p) return ''
  const [a, b, c] = p
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168))
    return 'Privado (RFC 1918)'
  if (a === 169 && b === 254) return 'Enlace local / APIPA (RFC 3927)'
  if (a === 127) return 'Loopback (RFC 1122)'
  if (a === 100 && b >= 64 && b <= 127) return 'CGNAT / compartilhado (RFC 6598)'
  if (
    (a === 192 && b === 0 && c === 2) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113)
  )
    return 'Documentação / exemplo (RFC 5737)'
  if (a >= 224 && a <= 239) return 'Multicast (RFC 5771)'
  if (a === 0 || a >= 240) return 'Reservado'
  return 'Público (roteável)'
}

export interface SubnetInfo {
  prefix: number
  mask: string
  wildcard: string
  network: string
  broadcast: string
  firstHost: string
  lastHost: string
  usableHosts: number
  total: number
  scope: string
  note?: string
}

export function subnetDetails(value: string): SubnetInfo | undefined {
  const [ip, rawBits, ...rest] = value.trim().split('/')
  if (!ip) return
  const bits = rawBits?.trim() ?? ''
  const parts = parseIpv4(ip)
  if (rest.length || !parts || !/^\d{1,2}$/.test(bits) || +bits > 32) return
  const prefix = Number(bits)
  const num = parts.reduce((s, n) => s * 256 + n, 0)
  const total = 2 ** (32 - prefix)
  const start = Math.floor(num / total) * total
  const end = start + total - 1
  const maskNum = (2 ** 32 - total) >>> 0
  const wildcardNum = (total - 1) >>> 0
  const is32 = prefix === 32
  const is31 = prefix === 31
  return {
    prefix,
    mask: toAddr(maskNum),
    wildcard: toAddr(wildcardNum),
    network: toAddr(start),
    broadcast: toAddr(end),
    firstHost: is32 || is31 ? toAddr(start) : toAddr(start + 1),
    lastHost: is32 ? toAddr(start) : is31 ? toAddr(end) : toAddr(end - 1),
    usableHosts: is32 ? 1 : is31 ? 2 : total - 2,
    total,
    scope: ipv4Scope(ip),
    note: is32
      ? 'Prefixo /32 representa um único endereço de host.'
      : is31
        ? 'Prefixo /31 usa os dois endereços em enlaces ponto a ponto (RFC 3021).'
        : undefined,
  }
}

export type SubnetPeerStatus =
  | 'invalid'
  | 'outside'
  | 'network'
  | 'broadcast'
  | 'p2p'
  | 'host-route'
  | 'usable'

export function compareSubnetPeer(cidrValue: string, otherIp: string): SubnetPeerStatus {
  const info = subnetDetails(cidrValue)
  const other = parseIpv4(otherIp)
  if (!info || !other) return 'invalid'
  const target = parseIpv4(info.network)
  if (!target) return 'invalid'
  const numOther = other.reduce((s, n) => s * 256 + n, 0)
  const start = target.reduce((s, n) => s * 256 + n, 0)
  const end = start + info.total - 1
  if (numOther < start || numOther > end) return 'outside'
  if (info.prefix === 32) return 'host-route'
  if (info.prefix === 31) return 'p2p'
  if (numOther === start) return 'network'
  if (numOther === end) return 'broadcast'
  return 'usable'
}

export function sameSubnet(cidrValue: string, otherIp: string): boolean | undefined {
  const info = subnetDetails(cidrValue)
  const other = parseIpv4(otherIp)
  if (!info || !other) return
  const target = parseIpv4(info.network)
  if (!target) return
  const numOther = other.reduce((s, n) => s * 256 + n, 0)
  const start = target.reduce((s, n) => s * 256 + n, 0)
  return numOther >= start && numOther < start + info.total
}

export function subnet(value: string): [string, string][] | undefined {
  const info = subnetDetails(value)
  if (!info) return
  return [
    ['Máscara', info.mask],
    ['Início do bloco', info.network],
    ['Fim do bloco', info.broadcast],
    ['Total de endereços', String(info.total)],
  ]
}

export function cidr(raw: string) {
  const s = raw.trim()
  if (!s) return
  if (/^\/?(0|[1-9]\d?)$/.test(s)) {
    const prefix = Number(s.replace('/', ''))
    const block = subnet('0.0.0.0/' + prefix)
    const first = block?.[0]
    return first ? { prefix, mask: first[1] } : undefined
  }
  const octets = s.split('.')
  if (octets.length !== 4 || octets.some((x) => !/^(0|[1-9]\d{0,2})$/.test(x) || +x > 255)) return
  const bits = octets.map((x) => (+x).toString(2).padStart(8, '0')).join('')
  if (!/^1*0*$/.test(bits)) return
  return { prefix: bits.replaceAll('0', '').length, mask: s }
}
