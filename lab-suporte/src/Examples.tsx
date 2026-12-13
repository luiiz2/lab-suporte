import { ChevronDown, Monitor } from 'lucide-react'
import { examples } from './examplesData'

export default function Examples({
  name,
  expected,
  other,
}: {
  name: string
  expected: string
  other: string
}) {
  const sample = examples[name]
  if (!sample)
    return (
      <details className="why sample">
        <summary>
          <Monitor />
          Exemplo de interpretação
          <ChevronDown />
        </summary>
        <p>
          Se você observar “{expected}”, escolha Sim. Para “{other}”, escolha Não.
        </p>
        <small>Se nenhum cenário corresponder, registre a dúvida sem adivinhar o resultado.</small>
      </details>
    )
  return (
    <details className="why sample">
      <summary>
        <Monitor />
        Ver exemplo na tela
        <ChevronDown />
      </summary>
      <pre>{sample[0]}</pre>
      <p>{sample[1]}</p>
      <small>Exemplo fictício. Os valores podem variar.</small>
    </details>
  )
}
