import { useEffect, useId, useRef, useState, type ReactNode, type MouseEvent } from 'react'
import { Image as ImageIcon, Maximize2, X } from 'lucide-react'
import type { VisualId } from './visuals/types'
import { visualReference, type OfficialGuide } from './visuals/official'

export default function VisualGuide({
  id,
  compact = false,
  controls,
  reference,
}: {
  id?: VisualId
  compact?: boolean
  controls?: ReactNode
  reference?: OfficialGuide
}) {
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const thumbnailId = useId()
  const captionId = useId()

  useEffect(() => {
    if (!open || !dialog.current || dialog.current.open) return
    dialog.current.showModal()
    close.current?.focus()
  }, [open])

  function showZoom(event: MouseEvent<HTMLButtonElement>) {
    trigger.current = event.currentTarget
    setOpen(true)
  }

  const guide = reference ?? (id && visualReference(id))
  if (!guide) return null

  return (
    <>
      <figure className={'visual-card' + (compact ? ' visual-compact' : '')}>
        <div className="visual-head">
          {controls ?? (
            <span>
              <ImageIcon aria-hidden="true" />
              <span className="visual-title">
                {guide.title}
              </span>
            </span>
          )}
          <button
            type="button"
            className="visual-zoom-btn"
            aria-label={'Ampliar imagem: ' + guide.title}
            aria-haspopup="dialog"
            onClick={showZoom}
          >
            <Maximize2 aria-hidden="true" />
            Ampliar
          </button>
        </div>
        <button
          type="button"
          className="visual-frame"
          aria-label={'Abrir visual em tamanho maior: ' + guide.title}
          aria-describedby={thumbnailId + ' ' + captionId}
          aria-haspopup="dialog"
          onClick={showZoom}
        >
          <img id={thumbnailId} src={guide.src} alt={guide.alt} loading="lazy" />
        </button>
        <figcaption className="visual-caption">
          <p id={captionId}>{guide.caption}</p>
          {!compact && guide.source && <a href={guide.source} target="_blank" rel="noreferrer">{guide.sourceLabel ?? 'Fonte oficial'}</a>}
          {!compact && guide.points.length > 0 && (
            <ol className="visual-points" role="list">
              {guide.points.map((pt, idx) => (
                <li key={pt}>
                  <span className="visual-badge" aria-hidden="true">
                    {idx + 1}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ol>
          )}
        </figcaption>
      </figure>
      {open && (
        <dialog
          ref={dialog}
          className="lightbox"
          aria-labelledby={titleId}
          onClose={() => {
            setOpen(false)
            trigger.current?.focus()
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) e.currentTarget.close()
          }}
        >
          <div className="lightbox-inner">
            <div className="lightbox-bar">
              <b id={titleId}>{guide.title}</b>
              <button
                ref={close}
                type="button"
                className="secondary"
                aria-label="Fechar imagem ampliada"
                onClick={() => dialog.current?.close()}
              >
                <X aria-hidden="true" />
                Fechar
              </button>
            </div>
            <p className="small">
              {guide.caption}
              {guide.source && <> · <a href={guide.source} target="_blank" rel="noreferrer">{guide.sourceLabel ?? 'Fonte oficial'}</a></>}
            </p>
            <img src={guide.src} alt={guide.alt} className="lightbox-img" />
            {guide.points.length > 0 && (
              <ol className="visual-points" role="list">
                {guide.points.map((pt, idx) => (
                  <li key={pt}>
                    <span className="visual-badge" aria-hidden="true">
                      {idx + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </dialog>
      )}
    </>
  )
}
