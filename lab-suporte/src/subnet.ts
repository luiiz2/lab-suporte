export function subnet(value: string) {
  const [ip, bits, ...rest] = value.trim().split('/')
  const parts = ip.split('.').map(Number)
  if (
    rest.length ||
    parts.length !== 4 ||
    ip.split('.').some((s) => !/^\d{1,3}$/.test(s) || +s > 255) ||
    !/^\d{1,2}$/.test(bits) ||
    +bits > 32
  )
    return
  const num = parts.reduce((s, n) => s * 256 + n, 0),
    size = 2 ** (32 - Number(bits)),
    start = Math.floor(num / size) * size
  const addr = (n: number) => [24, 16, 8, 0].map((k) => (n >>> k) & 255).join('.')
  return [
    ['Máscara', addr(2 ** 32 - size)],
    ['Início do bloco', addr(start)],
    ['Fim do bloco', addr(start + size - 1)],
    ['Total de endereços', String(size)],
  ]
}
export function cidr(raw: string) {
  const s = raw.trim()
  if (!s) return
  if (/^\/?(0|[1-9]\d?)$/.test(s)) {
    const prefix = Number(s.replace('/', ''))
    const block = subnet('0.0.0.0/' + prefix)
    return block ? { prefix, mask: block[0][1] } : undefined
  }
  const octets = s.split('.')
  if (octets.length !== 4 || octets.some((x) => !/^(0|[1-9]\d{0,2})$/.test(x) || +x > 255)) return
  const bits = octets.map((x) => (+x).toString(2).padStart(8, '0')).join('')
  if (!/^1*0*$/.test(bits)) return
  return { prefix: bits.replaceAll('0', '').length, mask: s }
}
