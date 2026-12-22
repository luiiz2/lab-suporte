import { ChevronDown, Terminal } from 'lucide-react'
import { findCommandGuide, type CommandGuide, type CommandId } from './commandGuides'
import VisualGuide from './VisualGuide'

function InterpreterBody({ guide, showVisual = false }: { guide: CommandGuide; showVisual?: boolean }) {
  return (
    <div className="cmd-guide-body">
      <div className="cmd-meta">
        <span className="badge">{guide.shell}</span>
        <span
          className="badge"
          data-state={guide.privilege === 'Padrão' ? 'ok' : undefined}
        >
          Privilégio: {guide.privilege}
        </span>
      </div>
      <p className="cmd-summary">{guide.summary}</p>
      {guide.syntaxParts.length > 0 && (
        <div className="learn-section">
          <b>Partes do comando</b>
          <ul className="plain-list">
            {guide.syntaxParts.map(([token, meaning]) => (
              <li key={token}>
                <code>{token}</code> — {meaning}
              </li>
            ))}
          </ul>
        </div>
      )}
      {guide.lookFor.length > 0 && (
        <div className="learn-section">
          <b>O que observar na saída</b>
          <ul className="plain-list">
            {guide.lookFor.map(([field, meaning]) => (
              <li key={field}>
                <strong>{field}:</strong> {meaning}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="outcome-grid">
        <div className="outcome-box" data-kind="normal">
          <div className="outcome-head">Saída normal (esperada)</div>
          <pre>{guide.normalSample}</pre>
        </div>
        <div className="outcome-box" data-kind="abnormal">
          <div className="outcome-head">Sinal de falha / atenção</div>
          <pre>{guide.abnormalSample}</pre>
        </div>
      </div>
      {guide.pitfalls.length > 0 && (
        <div className="learn-section">
          <b>Cuidados e pegadinhas comuns</b>
          <ul className="plain-list">
            {guide.pitfalls.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}
      {showVisual && guide.visual && <VisualGuide id={guide.visual} compact />}
    </div>
  )
}

export default function CommandInterpreter({
  command,
  commandId,
  guide: provided,
  summaryLabel = 'Como interpretar este comando',
  showVisual = false,
}: {
  command?: string
  commandId?: CommandId
  guide?: CommandGuide
  summaryLabel?: string
  showVisual?: boolean
}) {
  const guide = provided ?? findCommandGuide(command, commandId)
  if (!guide) return null
  return (
    <details className="why cmd-guide">
      <summary>
        <Terminal />
        {summaryLabel}
        <ChevronDown />
      </summary>
      <InterpreterBody guide={guide} showVisual={showVisual} />
    </details>
  )
}
