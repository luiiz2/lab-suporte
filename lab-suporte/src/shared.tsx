import { Check, Copy, Search, X } from 'lucide-react'
import { useState } from 'react'
export function CopyButton({ text, label = 'Copiar' }: { text: string; label?: string }) {
  const [state, set] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      set(text)
      setTimeout(() => set(''), 2300)
    } catch {
      set('manual')
    }
  }
  return (
    <>
      <button className="secondary" onClick={copy}>
        {state === text ? (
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
      {state === 'manual' && (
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
  return (
    <div className="search">
      <Search />
      <input
        autoComplete="off"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button className="icon" aria-label="Limpar busca" onClick={() => onChange('')}>
          <X />
        </button>
      )}
    </div>
  )
}
