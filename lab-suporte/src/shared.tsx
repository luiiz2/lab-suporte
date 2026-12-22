import { Check, Copy, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSlashSearchShortcut } from './hooks/useGlobalShortcuts'

export function CopyButton({
  text,
  label = 'Copiar',
  disabled = false,
}: {
  text: string
  label?: string
  disabled?: boolean
}) {
  const [copiedText, setCopiedText] = useState<string>()
  const [copyFailed, setCopyFailed] = useState(false)
  const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(
    () => () => {
      clearTimeout(copyTimer.current)
    },
    [],
  )
  async function copy() {
    if (disabled) return
    try {
      await navigator.clipboard.writeText(text)
      setCopiedText(text)
      setCopyFailed(false)
      clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => setCopiedText(undefined), 2300)
    } catch {
      setCopiedText(undefined)
      setCopyFailed(true)
    }
  }
  return (
    <>
      <button type="button" className="secondary" disabled={disabled} onClick={copy}>
        {copiedText === text ? (
          <>
            <Check />
            Copiado
          </>
        ) : (
          <>
            <Copy />
            {label}
          </>
        )}
      </button>
      <span className="sr-only" role="status">
        {copyFailed
          ? 'Cópia automática indisponível. Selecione e copie o texto manualmente.'
          : copiedText === text && 'Texto copiado.'}
      </span>
      {copyFailed && (
        <label>
          Selecione e copie o texto manualmente
          <textarea readOnly value={text} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </>
  )
}

export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (s: string) => void
  placeholder: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  useSlashSearchShortcut(ref)
  return (
    <div className="search">
      <Search />
      <input
        ref={ref}
        autoComplete="off"
        aria-label={placeholder}
        aria-keyshortcuts="/"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            e.preventDefault()
            onChange('')
          }
        }}
      />
      {value ? (
        <button
          type="button"
          className="icon"
          aria-label="Limpar busca"
          onClick={() => {
            onChange('')
            ref.current?.focus()
          }}
        >
          <X />
        </button>
      ) : (
        <kbd className="kbd-hint" aria-hidden="true">
          /
        </kbd>
      )}
    </div>
  )
}

export function DataTable({ heads, rows }: { heads: string[]; rows: string[][] }) {
  return (
    <table>
      <thead>
        <tr>
          {heads.map((s) => (
            <th key={s} scope="col">{s}</th>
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
