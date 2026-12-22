import { ChevronDown, ClipboardCheck, GraduationCap } from 'lucide-react'
import { answerLabel, isQuestion, type Flow, type Step } from '../model'

export default function SessionLog({
  flow,
  steps,
  beginner,
  toggleBeginner,
  exit,
}: {
  flow: Flow
  steps: Step[]
  beginner: boolean
  toggleBeginner?: () => void
  exit: () => void
}) {
  return (
    <aside className="session-log">
      <details>
        <summary>
          <ClipboardCheck />
          Resumo do diagnóstico
          {steps.length > 0 ? ` · ${steps.length} ${steps.length === 1 ? 'resposta' : 'respostas'}` : ''}
          <ChevronDown />
        </summary>
        {steps.length === 0 ? (
          <p className="small">Nenhuma resposta registrada.</p>
        ) : (
          steps.map((s) => {
            const node = flow.nodes[s.id]
            if (!node || !isQuestion(node)) return null
            return (
              <div className="entry" key={s.id}>
                {node.question}
                <b>{answerLabel(node, s.answer)}</b>
                {s.note}
              </div>
            )
          })
        )}
      </details>
      <div className="row">
        {toggleBeginner && (
          <button
            type="button"
            className="link"
            aria-pressed={beginner}
            onClick={toggleBeginner}
          >
            <GraduationCap />
            {beginner ? 'Modo iniciante: ligado' : 'Ativar modo iniciante'}
          </button>
        )}
        <button className="link danger" onClick={exit}>
          Descartar diagnóstico
        </button>
      </div>
    </aside>
  )
}
