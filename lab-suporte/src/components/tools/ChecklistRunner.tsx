import { useState } from 'react'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { checklistMeta, checklists } from '../../library'
import StepText from '../../StepText'

export default function ChecklistRunner({
  checks,
  setChecks,
  tipsOpen,
  setTipsOpen,
  openProcedure,
}: {
  checks: string[]
  setChecks: (next: string[]) => void
  tipsOpen: string[]
  setTipsOpen: (next: string[]) => void
  openProcedure?: (query: string) => void
}) {
  const [openRecords, setOpenRecords] = useState<Record<number, boolean>>(() => {
    const init: Record<number, boolean> = {}
    for (const key of tipsOpen) {
      const idx = Number(key.split('-')[0])
      if (!Number.isNaN(idx)) init[idx] = true
    }
    return init
  })

  return (
    <>
      <p className="small">
        Conferência rápida item a item (as marcações ficam apenas nesta sessão). Expanda “Como
        conferir” em cada item para ver onde clicar e o critério de alerta.
      </p>
      {checklists.map(([title, ...rows], i) => {
        const prefix = i + '-'
        const meta = checklistMeta[i]
        const doneCount = rows.filter((_, j) => checks.includes(prefix + j)).length
        const procQuery = meta?.procedureQuery
        return (
          <details className="record" key={title} open={!!openRecords[i]}>
            <summary
              onClick={(e) => {
                e.preventDefault()
                setOpenRecords((prev) => ({ ...prev, [i]: !prev[i] }))
              }}
            >
              {title} · {doneCount}/{rows.length}
              <ChevronDown />
            </summary>
            {procQuery && openProcedure && (
              <div className="tool-crosslink">
                <span>
                  Checklist = conferência rápida · precisa do passo a passo completo com rollback?
                </span>
                <button
                  type="button"
                  className="link"
                  onClick={() => openProcedure(procQuery)}
                >
                  {meta?.procedureLabel ?? 'Abrir em Procedimentos'}
                  <ArrowRight />
                </button>
              </div>
            )}
            {rows.map((s, j) => {
              const guide = meta?.items[j]
              const tipKey = prefix + j
              const tipOpen = tipsOpen.includes(tipKey)
              return (
                <div className="check-item" key={s}>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={checks.includes(tipKey)}
                      onChange={(e) =>
                        setChecks(
                          e.target.checked
                            ? [...checks, tipKey]
                            : checks.filter((k) => k !== tipKey),
                        )
                      }
                    />
                    {s}
                  </label>
                  {guide && (
                    <details className="check-tip" open={tipOpen}>
                      <summary
                        onClick={(e) => {
                          e.preventDefault()
                          setTipsOpen(
                            tipOpen
                              ? tipsOpen.filter((k) => k !== tipKey)
                              : [...tipsOpen, tipKey],
                          )
                        }}
                      >
                        Como conferir
                        <ChevronDown aria-hidden="true" />
                      </summary>
                      <p>
                        <b>Onde clicar / olhar:</b> <StepText text={guide.where} />
                      </p>
                      <p className="check-alert">{guide.alert}</p>
                    </details>
                  )}
                </div>
              )
            })}
            {doneCount > 0 && (
              <button
                type="button"
                className="link"
                onClick={() => {
                  if (!confirm('Limpar todas as marcações deste checklist?')) return
                  setChecks(checks.filter((x) => !x.startsWith(prefix)))
                }}
              >
                Limpar marcações
              </button>
            )}
          </details>
        )
      })}
    </>
  )
}
