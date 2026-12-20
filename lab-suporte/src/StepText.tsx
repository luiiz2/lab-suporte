// Só trata atalhos explícitos. Não altera comandos, IPs, nomes ou texto copiado.
const shortcut = /(\b(?:Windows|Win|Ctrl|Shift|Alt|Fn|Cmd|Command|Option)(?:\s*\+\s*(?:Ctrl|Shift|Alt|Enter|Delete|Del|Esc|Tab|Espaço|F\d{1,2}|[A-Z0-9]))+\b)/gi

export default function StepText({ text }: { text: string }) {
  return (
    <span>
      {text.split(shortcut).map((part, index) =>
        index % 2 ? (
          <span key={index} className="key-combo">
            {part.split(/\s*\+\s*/).map((key, i) => (
              <span key={i}>{i > 0 && ' + '}<kbd>{key}</kbd></span>
            ))}
          </span>
        ) : part,
      )}
    </span>
  )
}
