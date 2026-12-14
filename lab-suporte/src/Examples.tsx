import { ChevronDown, Monitor } from 'lucide-react'
import { examples } from './examplesData'

export default function Examples({ name }: { name: string }) {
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
