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
