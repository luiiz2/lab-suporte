import { useState } from 'react'
import { ArrowRight, Contact, Phone, UserCheck, Keyboard, LockKeyhole, Smartphone, ClipboardList, Users, Clock } from 'lucide-react'
import type { ProcedureStep } from './procedures/data'
import VisualGuide from './VisualGuide'
import { officialByVisual } from './visuals/official'
import './stepImages.css'

const sequences = {
  privacy: [[Keyboard, 'Ceda o teclado'], [LockKeyhole, 'Usuário digita'], [Smartphone, 'Usuário valida']],
  identity: [[Contact, 'Cadastro oficial'], [Phone, 'Retorno'], [UserCheck, 'Confirmação']],
  handoff: [[Users, 'Impacto'], [Clock, 'Horário'], [ClipboardList, 'Evidências']],
} as const

export default function ProcedureVisual({ id }: { id: NonNullable<ProcedureStep['visual']> }) {
  const [showOfficial, setShowOfficial] = useState(false)
  if (id === 'disk') {
    return (
      <figure className="disk-example">
        <figcaption>Exemplo de uso do disco</figcaption>
        {([['/', 42], ['/var', 78], ['/boot', 100]] as const).map(([name, value]) => (
          <div key={name}>
            <code>{name}</code>
            <meter min={0} max={100} high={90} optimum={20} value={value} aria-label={name} />
            <b>{value}%</b>
          </div>
        ))}
      </figure>
    )
  }
  if (id === 'privacy' || id === 'identity' || id === 'handoff') {
    return (
      <div className="proc-sequence">
        {sequences[id].map(([Icon, label], i) => (
          <div key={label}>
            {i > 0 && <ArrowRight aria-hidden="true" />}
            <span><Icon aria-hidden="true" />{label}</span>
          </div>
        ))}
      </div>
    )
  }
  const official = officialByVisual[id]
  return (
    <div className="step-images">
      <VisualGuide
        id={id}
        illustration={showOfficial && official ? official : undefined}
        compact
        controls={
          official ? (
            <div role="group" aria-label="Referências desta etapa" className="step-image-options">
              <button type="button" aria-pressed={!showOfficial} onClick={() => setShowOfficial(false)}>
                Guia
              </button>
              <button type="button" aria-pressed={showOfficial} onClick={() => setShowOfficial(true)}>
                Oficial
              </button>
            </div>
          ) : (
            <span>Exemplo da etapa</span>
          )
        }
      />
    </div>
  )
}
