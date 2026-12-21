import { useState } from 'react'
import { GraduationCap } from 'lucide-react'
import type { InlineOperationalTerm } from './beginnerGuides'

export default function BeginnerTermsBar({
  scopeKey,
  terms,
  heading = 'Glossário rápido (Modo iniciante)',
}: {
  scopeKey: string
  terms: InlineOperationalTerm[]
  heading?: string
}) {
  const [open, setOpen] = useState<{ scope: string; term: string } | null>(null)
  if (!terms.length) return null
  const active = open?.scope === scopeKey ? terms.find((t) => t.term === open.term) : undefined
  return (
    <div className="beginner-box" role="region" aria-label={heading}>
      <div className="beginner-head">
        <GraduationCap aria-hidden="true" />
        {heading}
      </div>
      <div className="term-chips">
        {terms.map((entry) => {
          const expanded = active?.term === entry.term
          return (
            <button
              key={entry.term}
              type="button"
              className="term-chip"
              aria-expanded={expanded}
              onClick={() =>
                setOpen(expanded ? null : { scope: scopeKey, term: entry.term })
              }
            >
              O que é {entry.term}?
            </button>
          )
        })}
      </div>
      {active && (
        <div className="term-def" role="status">
          <b>{active.term}:</b> {active.definition}
        </div>
      )}
    </div>
  )
}
