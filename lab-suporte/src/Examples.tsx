import { useState } from 'react'
import { AlertCircle, ArrowUpRight, CheckCircle2, ChevronDown, Monitor } from 'lucide-react'
import { extractOperationalTerms } from './beginnerGuides'
import { examples } from './examplesData'
import { questionLearning, type VerificationExample } from './learning'

export default function Examples({
  name,
  inline,
  beginner = false,
  openGlossary,
}: {
  name: string
  inline?: VerificationExample
  beginner?: boolean
  openGlossary?: () => void
}) {
  const [openTerm, setOpenTerm] = useState<string | null>(null)
  const structured = inline ?? questionLearning[name]?.example
  if (structured) {
    const terms = beginner
      ? extractOperationalTerms(
          [
            structured.normal.label ?? '',
            structured.normal.output,
            structured.normal.cue,
            structured.abnormal.label ?? '',
            structured.abnormal.output,
            structured.abnormal.cue,
            structured.tip,
          ].join(' '),
          6,
        )
      : []
    const activeTerm = terms.find((t) => t.term === openTerm)
    return (
      <details className="why sample">
        <summary>
          <Monitor />
          Ver exemplos: normal vs. anormal
          <ChevronDown />
        </summary>
        <div className="outcome-grid">
          <div className="outcome-box" data-kind="normal">
            <div className="outcome-head">
              <CheckCircle2 aria-hidden="true" />
              {structured.normal.label ?? 'Resultado normal'}
            </div>
            <pre>{structured.normal.output}</pre>
            <p className="outcome-cue">{structured.normal.cue}</p>
          </div>
          <div className="outcome-box" data-kind="abnormal">
            <div className="outcome-head">
              <AlertCircle aria-hidden="true" />
              {structured.abnormal.label ?? 'Resultado anormal'}
            </div>
            <pre>{structured.abnormal.output}</pre>
            <p className="outcome-cue">{structured.abnormal.cue}</p>
          </div>
        </div>
        <p className="sample-tip">
          <b>O que observar:</b> {structured.tip}
        </p>
        {terms.length > 0 && (
          <div className="sample-terms">
            <div className="term-chips">
              {terms.map((entry) => {
                const expanded = activeTerm?.term === entry.term
                return (
                  <button
                    key={entry.term}
                    type="button"
                    className="term-chip"
                    aria-expanded={expanded}
                    onClick={() => setOpenTerm(expanded ? null : entry.term)}
                  >
                    O que é {entry.term}?
                  </button>
                )
              })}
            </div>
            {activeTerm && (
              <div className="term-def" role="status">
                <b>{activeTerm.term}:</b> {activeTerm.definition}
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
        )}
        <small>Exemplos ilustrativos — nomes, IPs e textos variam conforme o equipamento e o ambiente.</small>
      </details>
    )
  }

  const sample = examples[name]
  if (!sample) return null
  return (
    <details className="why sample">
      <summary>
        <Monitor />
        Ver exemplo na tela
        <ChevronDown />
      </summary>
      <pre>{sample[0]}</pre>
      <p>{sample[1]}</p>
      <small>Exemplo ilustrativo — os nomes e números variam em cada estação.</small>
    </details>
  )
}
