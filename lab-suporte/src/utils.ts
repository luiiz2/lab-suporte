/**
 * Aceita apenas hostnames internos, FQDNs ou IPv4 válidos (octetos 0–255),
 * bloqueando metacaracteres de shell (espaços, ;, &, |, $, crases, redirecionamentos e hífens iniciais).
 */
export function sanitizeHost(raw: string): string | undefined {
  const s = raw.trim()
  if (!s) return
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9.-]{0,251}[a-zA-Z0-9])?$/.test(s)) return
  if (s.includes('..')) return
  const labels = s.split('.')
  if (labels.some((l) => !l || l.length > 63 || l.startsWith('-') || l.endsWith('-'))) return
  if (/^\d+(?:\.\d+)*$/.test(s)) {
    if (labels.length !== 4) return
    for (const oct of labels) {
      if (!/^\d{1,3}$/.test(oct)) return
      const n = Number(oct)
      if (!Number.isInteger(n) || n < 0 || n > 255) return
    }
    return s
  }
  const lastLabel = labels[labels.length - 1]
  if (!lastLabel || /^\d+$/.test(lastLabel)) return
  return s
}

export function sanitizePort(raw: string): number | undefined {
  const s = raw.trim()
  if (!/^\d{1,5}$/.test(s)) return
  const n = Number(s)
  return n >= 1 && n <= 65535 ? n : undefined
}

export function commandUsesHost(cmd: string): boolean {
  return cmd.includes('192.168.1.1') || cmd.includes('example.com')
}

export function commandUsesPort(cmd: string): boolean {
  return cmd.includes('-Port 443')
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

export type ToolCommandResult =
  | {
      text: string
      blocked: false
      blockedByHost: false
      blockedByPort: false
      hostInvalid: boolean
      portInvalid: boolean
    }
  | {
      text: string
      blocked: true
      blockedByHost: boolean
      blockedByPort: boolean
      hostInvalid: boolean
      portInvalid: boolean
    }

export function resolveToolCommand(
  cmd: string,
  targetHost: string,
  targetPort: string,
): ToolCommandResult {
  const safeHost = sanitizeHost(targetHost)
  const safePort = sanitizePort(targetPort)
  const hostInvalid = targetHost.length > 0 && !safeHost
  const portInvalid = targetPort.length > 0 && safePort === undefined
  const blockedByHost = commandUsesHost(cmd) && hostInvalid
  const blockedByPort = commandUsesPort(cmd) && portInvalid
  let text = formatCommand(cmd, safeHost, safePort)
  if (blockedByHost) {
    text = text
      .replaceAll('192.168.1.1', '<destino-inválido>')
      .replaceAll('example.com', '<destino-inválido>')
  }
  if (blockedByPort) {
    text = text.replace('-Port 443', '-Port <porta-inválida>')
  }
  if (blockedByHost || blockedByPort) {
    return {
      text,
      blocked: true,
      blockedByHost,
      blockedByPort,
      hostInvalid,
      portInvalid,
    }
  }
  return {
    text,
    blocked: false,
    blockedByHost: false,
    blockedByPort: false,
    hostInvalid,
    portInvalid,
  }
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
  admin:
    | 'Aleatório / local'
    | 'Universal (fábrica)'
    | 'Broadcast (todos os nós)'
    | 'Multicast (grupo)'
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
  const octets = hex.match(/.{2}/g)
  const ciscoGroups = hex.toLowerCase().match(/.{4}/g)
  if (!octets || octets.length !== 6 || !ciscoGroups || ciscoGroups.length !== 3) return
  const first = parseInt(octets[0] ?? '0', 16)
  const isBroadcast = hex === 'FFFFFFFFFFFF'
  const isMulticast = !isBroadcast && (first & 1) === 1
  const isLocal = !isBroadcast && (first & 2) === 2
  const cast: MacInfo['cast'] = isBroadcast ? 'Broadcast' : isMulticast ? 'Multicast' : 'Unicast'
  const admin: MacInfo['admin'] = isBroadcast
    ? 'Broadcast (todos os nós)'
    : isMulticast
      ? 'Multicast (grupo)'
      : isLocal
        ? 'Aleatório / local'
        : 'Universal (fábrica)'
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
    cisco: ciscoGroups.join('.'),
    oui: octets.slice(0, 3).join(':'),
    cast,
    admin,
    explanation,
  }
}

export function isSafeHttpsUrl(raw: string): boolean {
  try {
    return new URL(raw).protocol === 'https:'
  } catch {
    return false
  }
}

export const tabSlugs = ['diagnostico', 'procedimentos', 'ferramentas', 'treino', 'guia'] as const

const slugMap = new Map<string, number>([
  ['diagnostico', 0],
  ['procedimentos', 1],
  ['ferramentas', 2],
  ['treino', 3],
  ['treinamento', 3],
  ['guia', 4],
])

const MAX_SLUG_LENGTH = 64
const SAFE_SLUG_RE = /^[a-z0-9_-]+$/

function normalizeSlug(raw: string): string | null {
  if (!raw || raw.length > MAX_SLUG_LENGTH) return null
  const normalized = raw
    .trim()
    .replace(/^#/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  if (!normalized || !SAFE_SLUG_RE.test(normalized)) return null
  return normalized
}

export function parseTabFromLocation(hash: string, search = ''): number {
  const cleanHash = normalizeSlug(hash)
  if (cleanHash !== null) {
    const fromHash = slugMap.get(cleanHash)
    if (fromHash !== undefined) return fromHash
  }
  try {
    const param = new URLSearchParams(search).get('aba')
    const cleanQuery = param ? normalizeSlug(param) : null
    if (cleanQuery !== null) {
      const fromQuery = slugMap.get(cleanQuery)
      if (fromQuery !== undefined) return fromQuery
    }
  } catch {
    /* Query inválida: mantém aba inicial */
  }
  return 0
}
