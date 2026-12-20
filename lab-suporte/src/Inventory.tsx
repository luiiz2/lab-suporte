import { useEffect, useId, useRef, useState } from 'react'
import { Plus, Pencil, ChevronDown } from 'lucide-react'
import { type Data } from './storage'
import { match, uid, type Asset } from './tickets'
import { SearchBox } from './shared'

export type InventoryProps = {
  db: Data
  commit: (data: Data) => boolean
  initial: string
  attend?: (a: Asset) => void
}

export default function Inventory({ db, commit, initial, attend }: InventoryProps) {
  const blank = { id: '', tag: '', area: '', device: '', serial: '', note: '' }
  const [draft, fill] = useState<Asset | null>(null)
  const [term, find] = useState(initial)
  const [url, photo] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const formHeading = useRef<HTMLHeadingElement>(null)
  const editing = draft !== null
  const assetHeadingId = useId()
  const list = db.assets.filter((a) =>
    match([a.tag, a.area, a.device, a.serial, a.note].join(' '), term),
  )
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  useEffect(() => {
    if (editing) formHeading.current?.focus()
  }, [editing])

  function reset() {
    photo('')
    fill(null)
    heading.current?.focus()
  }
  function write(a: Asset) {
    const row = { ...a, id: a.id || uid(), tag: a.tag.trim(), device: a.device.trim() }
    if (db.assets.some((x) => x.id !== a.id && x.tag.toUpperCase() === row.tag.toUpperCase())) {
      alert('Esse patrimônio já está cadastrado.')
      return
    }
    if (commit({ ...db, assets: [row, ...db.assets.filter((x) => x.id !== row.id)] })) {
      reset()
      find('')
    }
  }
  return (
    <>
      <div className="row">
        <h2 ref={heading} className="inventory-heading" tabIndex={-1}>Inventário</h2>
        <button className="primary" disabled={!!draft} onClick={() => fill(blank)}>
          <Plus />
          Cadastrar
        </button>
      </div>
      <p className="small">Recarregar ou encerrar a sessão apaga os equipamentos.</p>
      {draft ? (
        <div className="panel">
          <h3 ref={formHeading} className="inventory-form-heading" tabIndex={-1}>
            {draft.id ? 'Editar equipamento' : 'Novo equipamento'}
          </h3>
          <details className="reference-filters">
            <summary>Consultar foto da etiqueta<ChevronDown /></summary>
            <label>
              Escolher foto
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => photo(e.target.files?.[0] ? URL.createObjectURL(e.target.files[0]) : '')}
              />
            </label>
            {url && <img className="photo" src={url} alt="Etiqueta em conferência" />}
            <p className="small">Digite o número abaixo. A imagem não é salva.</p>
          </details>
          {(
            [
              ['tag', 'Patrimônio'],
              ['device', 'Equipamento'],
              ['area', 'Setor'],
              ['serial', 'Número de série'],
              ['note', 'Observações'],
            ] as const
          ).map(([k, l]) => (
            <label key={k}>
              {l}
              <input
                autoComplete="off"
                value={draft[k]}
                maxLength={180}
                onChange={(e) => fill({ ...draft, [k]: e.target.value })}
              />
            </label>
          ))}
          <div className="actions">
            <button
              className="primary"
              disabled={!draft.tag.trim() || !draft.device.trim()}
              onClick={() => write(draft)}
            >
              Salvar equipamento
            </button>
            <button className="secondary" onClick={reset}>
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <>
          <SearchBox
            value={term}
            onChange={find}
            placeholder="Buscar patrimônio, equipamento ou setor"
          />
          <div className="row">
            <span>{list.length} {list.length === 1 ? 'equipamento' : 'equipamentos'}</span>
          </div>
          {list.map((a) => (
            <article className="panel record" key={a.id}>
              <h3 id={`${assetHeadingId}-${a.id}`}>
                {a.tag} · {a.device}
              </h3>
              <p>{[a.area, a.serial, a.note].filter(Boolean).join(' · ')}</p>
              <div className="actions">
                {attend && (
                  <button className="primary" onClick={() => attend(a)}>
                    Novo atendimento
                  </button>
                )}
                <button
                  className="link"
                  aria-describedby={`${assetHeadingId}-${a.id}`}
                  onClick={() => {
                    fill(a)
                    window.scrollTo(0, 0)
                  }}
                >
                  <Pencil />
                  Editar
                </button>
                <button
                  className="link danger"
                  aria-describedby={`${assetHeadingId}-${a.id}`}
                  onClick={() => {
                    if (confirm('Remover este equipamento do inventário desta sessão?') &&
                        commit({ ...db, assets: db.assets.filter((x) => x.id !== a.id) })) {
                      heading.current?.focus()
                    }
                  }}
                >
                  Remover
                </button>
              </div>
            </article>
          ))}
        </>
      )}
    </>
  )
}
