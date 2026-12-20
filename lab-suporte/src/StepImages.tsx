import { useState } from 'react'
import VisualGuide from './VisualGuide'
import { stepReferences, type StepReferenceProps } from './visuals/stepReferences'
import './stepImages.css'

export default function StepImages(props: StepReferenceProps) {
  const references = stepReferences(props)
  const [selected, select] = useState<string>()
  const active = references.find((ref) => ref.src === selected) ?? references[0]
  if (!active) return null

  return (
    <div className="step-reference step-images">
      <VisualGuide reference={active} compact controls={
        references.length > 1 ? (
          <div role="group" aria-label="Imagens desta etapa" className="step-image-options">
            {references.map((ref) => (
              <button
                key={ref.src}
                type="button"
                aria-pressed={ref.src === active.src}
                title={ref.title}
                onClick={() => select(ref.src)}
              >
                {ref.tabLabel ?? ref.title}
              </button>
            ))}
          </div>
        ) : <span>{active.title}</span>
      } />
    </div>
  )
}
