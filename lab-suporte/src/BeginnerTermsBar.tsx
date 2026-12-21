import { useState } from 'react'
import { ArrowUpRight, GraduationCap } from 'lucide-react'
import type { InlineOperationalTerm } from './beginnerGuides'

export default function BeginnerTermsBar({
  scopeKey,
  terms,
  heading = 'Glossário rápido (Modo iniciante)',
  openGlossary,
}: {
  scopeKey: string
  terms: InlineOperationalTerm[]
  heading?: string
  openGlossary?: () => void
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
          {openGlossary && (
            <button
              type="button"
              className="link term-glossary-link"
              onClick={openGlossary}
            >
              Abrir Glossário completo
              <ArrowUpRight aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
