import { Check, Copy, Eraser, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export function CopyButton({
  text,
  label = 'Copiar',
  sensitive = false,
}: {
  text: string
  label?: string
  sensitive?: boolean
}) {
  const [copiedText, setCopiedText] = useState<string>()
  const [copyFailed, setCopyFailed] = useState(false)
  const [cleared, setCleared] = useState(false)
  const [hasCopied, setHasCopied] = useState(false)
  const copyButton = useRef<HTMLButtonElement>(null)
  const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const clearTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(
    () => () => {
      clearTimeout(copyTimer.current)
      clearTimeout(clearTimer.current)
    },
    [],
  )
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedText(text)
      setCopyFailed(false)
      setCleared(false)
      if (sensitive) setHasCopied(true)
      clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => setCopiedText(undefined), 2300)
    } catch {
      setCopiedText(undefined)
      setCopyFailed(true)
      setCleared(false)
    }
  }
  async function clearClipboard() {
    try {
      await navigator.clipboard.writeText('')
      copyButton.current?.focus()
      setHasCopied(false)
      setCleared(true)
      setCopiedText(undefined)
      setCopyFailed(false)
      clearTimeout(clearTimer.current)
      clearTimer.current = setTimeout(() => setCleared(false), 2600)
    } catch {
      setCleared(false)
    }
  }
  return (
    <>
      <button ref={copyButton} type="button" className="secondary" onClick={copy}>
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
      {sensitive && hasCopied && (
        <button
          className="link"
          type="button"
          title="Apagar o texto do chamado da área de transferência após colar no sistema oficial"
          onClick={clearClipboard}
        >
          <Eraser />
          Limpar cópia
        </button>
      )}
      <span className={cleared ? 'small copy-status' : 'sr-only'} role="status">
        {cleared
          ? 'Área de transferência limpa.'
          : copyFailed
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
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== '/' || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
      const el = document.activeElement
      if (
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        el instanceof HTMLSelectElement ||
        (el as HTMLElement | null)?.isContentEditable ||
        el?.closest('dialog[open]')
      )
        return
      if (!ref.current || !ref.current.offsetParent) return
      e.preventDefault()
      ref.current.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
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
