import { statuses, type Ticket } from './tickets'

/**
 * Aceita apenas hostnames ou IPv4 seguros, bloqueando metacaracteres de shell
 * (espaços, ;, &, |, $, crases, redirecionamentos e hífens iniciais).
 */
export function sanitizeHost(raw: string): string | undefined {
  const s = raw.trim()
  if (!s) return
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9.-]{0,251}[a-zA-Z0-9])?$/.test(s)) return
  if (s.includes('..')) return
  return s
}

export function sanitizePort(raw: string): number | undefined {
  const s = raw.trim()
  if (!/^\d{1,5}$/.test(s)) return
  const n = Number(s)
  return n >= 1 && n <= 65535 ? n : undefined
}

export function formatCommand(cmd: string, host?: string, port?: number): string {
  let out = cmd
  if (host) {
    out = out.replaceAll('192.168.1.1', host).replaceAll('example.com', host)
  }
  if (port !== undefined) {
    out = out.replace('-Port 443', '-Port ' + port)
  }
  return out
}

export function buildSessionSummary(tickets: Ticket[]) {
  const counts = statuses
    .map((s) => s + ': ' + tickets.filter((t) => t.status === s).length)
    .join(' · ')
  return [
    'RESUMO DA SESSÃO — Lab de Suporte',
    'Total: ' + tickets.length + ' atendimento(s) | ' + counts,
    '',
    ...tickets.map((t, idx) => {
      const equip = [t.device, t.tag ? 'Pat. ' + t.tag : ''].filter(Boolean).join(' · ')
      const prio = t.priority !== 'Normal' ? ' [Prioridade ' + t.priority + ']' : ''
      return (
        idx +
        1 +
        '. ' +
        t.id +
        ' · ' +
        t.status +
        prio +
        ' — ' +
        t.title +
        (equip ? ' (' + equip + ')' : '')
      )
    }),
  ].join('\n')
}

export type StorageUnit = 'B' | 'MB' | 'GB' | 'GiB'
export function convertStorage(raw: string, unit: StorageUnit) {
  const cleaned = raw.trim().replace(',', '.')
  if (!cleaned || !/^\d+(?:\.\d+)?$/.test(cleaned)) return
  const n = Number(cleaned)
  if (!Number.isFinite(n) || n < 0) return
  const factors: Record<StorageUnit, number> = {
    B: 1,
    MB: 1000 ** 2,
    GB: 1000 ** 3,
    GiB: 1024 ** 3,
  }
  const bytes = n * factors[unit]
  const fmt = (v: number) =>
    v >= 100
      ? v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
      : v.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
  return {
    bytes: Math.round(bytes).toLocaleString('pt-BR') + ' B',
    mb: fmt(bytes / 1000 ** 2) + ' MB (decimal)',
    mib: fmt(bytes / 1024 ** 2) + ' MiB (Windows)',
    gb: fmt(bytes / 1000 ** 3) + ' GB (fabricante)',
    gib: fmt(bytes / 1024 ** 3) + ' GiB (exibido no Windows)',
  }
}

export interface MacInfo {
  colon: string
  windows: string
  cisco: string
  oui: string
  cast: 'Broadcast' | 'Multicast' | 'Unicast'
  admin: 'Aleatório / local' | 'Universal (fábrica)'
  explanation: string
}

export function analyzeMac(raw: string): MacInfo | undefined {
  const s = raw.trim()
  if (!s) return
  const validFormat =
    /^([0-9a-fA-F]{2}[:-]){5}[0-9a-fA-F]{2}$/.test(s) ||
    /^([0-9a-fA-F]{4}\.){2}[0-9a-fA-F]{4}$/.test(s) ||
    /^[0-9a-fA-F]{12}$/.test(s)
  if (!validFormat) return
  const hex = s.replace(/[^0-9a-fA-F]/g, '').toUpperCase()
  const octets = hex.match(/.{2}/g)!
  const first = parseInt(octets[0], 16)
  const isBroadcast = hex === 'FFFFFFFFFFFF'
  const isMulticast = !isBroadcast && (first & 1) === 1
  const isLocal = !isBroadcast && (first & 2) === 2
  const cast: MacInfo['cast'] = isBroadcast ? 'Broadcast' : isMulticast ? 'Multicast' : 'Unicast'
  const admin: MacInfo['admin'] = isLocal ? 'Aleatório / local' : 'Universal (fábrica)'
  const explanation = isBroadcast
    ? 'Endereço de broadcast (todos os dispositivos da rede local), não pertence a uma placa específica.'
    : isMulticast
      ? 'Endereço multicast de grupo, não é o MAC individual de uma estação.'
      : isLocal
        ? 'Bit localmente administrado ativo: geralmente indica MAC aleatório (Privacidade de Wi-Fi no Windows 11, Android ou iPhone) ou máquina virtual. Pode causar bloqueio em redes com filtro por MAC.'
        : 'Endereço padrão gravado de fábrica (OUI indica o fabricante da placa de rede).'
  return {
    colon: octets.join(':'),
    windows: octets.join('-'),
    cisco: hex.toLowerCase().match(/.{4}/g)!.join('.'),
    oui: octets.slice(0, 3).join(':'),
    cast,
    admin,
    explanation,
  }
}
