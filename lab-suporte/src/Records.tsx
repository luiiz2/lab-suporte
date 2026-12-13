import { useEffect, useState } from 'react'
import { Download, ChevronDown, Trash2, History, Plus, Pencil } from 'lucide-react'
import { parseBackup, type Data } from './storage'
import { match, download, file, statuses, uid, localDate, type Ticket, type Asset } from './tickets'
import { SearchBox, CopyButton } from './shared'
type Props = {
  db: Data
  commit: (data: Data) => boolean
  initial: string
  asset: string
  edit: (t: Ticket) => void
  history: (id: string) => void
  inventory: boolean
}
function Inventory({ db, commit, initial, history }: Props) {
  const blank = { id: '', tag: '', area: '', device: '', serial: '', note: '' }
  const [draft, fill] = useState<Asset | null>(null)
  const [term, find] = useState(initial)
  const [url, photo] = useState('')
  const list = db.assets.filter((a) =>
    match([a.tag, a.area, a.device, a.serial, a.note].join(' '), term),
  )
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  function reset() {
    photo('')
    fill(null)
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
        <h1>Inventário</h1>
        <button className="primary" disabled={!!draft} onClick={() => fill(blank)}>
          <Plus />
          Cadastrar
        </button>
      </div>
      <p>Identifique cada equipamento pelo patrimônio único. As fichas ficam neste navegador.</p>
      {draft ? (
        <div className="panel">
          <h2>{draft.id ? 'Editar equipamento' : 'Novo equipamento'}</h2>
          <label>
            Foto da etiqueta para consulta
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => photo(e.target.files?.[0] ? URL.createObjectURL(e.target.files[0]) : '')}
            />
          </label>
          {url && <img className="photo" src={url} alt="Etiqueta em conferência" />}
          <p className="small">Transcreva o número manualmente. Não guardamos a imagem.</p>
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
            <span>{list.length} equipamento(s)</span>
            <button
              className="link"
              disabled={!list.length}
              onClick={() =>
                download('inventario', [
                  ['Patrimônio', 'Equipamento', 'Setor', 'Série', 'Observações'],
                  ...list.map((a) => [a.tag, a.device, a.area, a.serial, a.note]),
                ])
              }
            >
              <Download />
              Exportar CSV
            </button>
          </div>
          {list.map((a) => (
            <article className="panel record" key={a.id}>
              <h3>
                {a.tag} · {a.device}
              </h3>
              <p>{[a.area, a.serial, a.note].filter(Boolean).join(' · ')}</p>
              <div className="actions">
                <button className="secondary" onClick={() => history(a.id)}>
                  <History />
                  Ver chamados
                </button>
                <button
                  className="link"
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
                  onClick={() => {
                    if (
                      confirm('Remover este equipamento do inventário? Os chamados serão preservados.')
                    )
                      commit({ ...db, assets: db.assets.filter((x) => x.id !== a.id) })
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
function Backup({ db, commit }: { db: Data; commit: Props['commit'] }) {
  const [message, say] = useState('')
  return (
    <details className="panel record">
      <summary>
        Backup e restauração
        <ChevronDown />
      </summary>
      <p>
        O arquivo JSON inclui chamados, rascunho, inventário e listas de verificação. Guarde-o em local
        autorizado. Não é criptografado.
      </p>
      <button
        className="secondary"
        onClick={() =>
          file('lab-suporte-' + localDate(Date.now()) + '.json', JSON.stringify(db), 'application/json')
        }
      >
        <Download />
        Baixar backup
      </button>
      <label>
        Restaurar arquivo JSON
        <input
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const f = e.currentTarget.files?.[0]
            e.currentTarget.value = ''
            if (!f) return
            try {
              if (f.size > 16 * 1024 * 1024) throw Error()
              const data = parseBackup(await f.text())
              if (
                !confirm(
                  'Substituir todos os dados locais, inclusive o rascunho? O arquivo contém ' +
                    data.tickets.length +
                    ' chamado(s) e ' +
                    data.assets.length +
                    ' equipamento(s). Faça backup antes de continuar.',
                )
              ) {
                say('Restauração cancelada.')
                return
              }
              say(
                commit(data)
                  ? 'Backup restaurado. Limpe os filtros para ver todos os registros.'
                  : 'Não foi possível restaurar.',
              )
            } catch {
              say('Arquivo inválido ou incompatível. Dados locais preservados.')
            }
          }}
        />
      </label>
      <span role="status">{message}</span>
    </details>
  )
}
export default function Records(props: Props) {
  const { db, initial, asset, commit, edit } = props
  const [term, find] = useState(initial),
    [filter, set] = useState(''),
    [category, choose] = useState('')
  const [from, since] = useState(''),
    [to, until] = useState(''),
    [equip, select] = useState(asset)
  const [legacy, revise] = useState<Ticket | null>(null)
  const a = db.assets.find((x) => x.id === equip)
  const list = db.tickets.filter((t) => {
    const day = localDate(t.time)
    return (
      (!filter || t.status === filter) &&
      (!category || t.category === category) &&
      (!from || day >= from) &&
      (!to || (day && day <= to)) &&
      (!a || t.assetId === a.id || (!t.assetId && t.tag.toUpperCase() === a.tag.toUpperCase())) &&
      match([t.id, t.title, t.text, t.device, t.tag].join(' '), term)
    )
  })
  if (props.inventory) return <Inventory {...props} />
  return (
    <>
      <div className="row">
        <h1>Histórico</h1>
        <button
          className="secondary"
          disabled={!list.length}
          onClick={() =>
            download('chamados', [
              ['Número', 'Abertura', 'Categoria', 'Patrimônio', 'Equipamento', 'Status', 'Chamado'],
              ...list.map((t) => [t.id, t.date, t.category, t.tag, t.device, t.status, t.text]),
            ])
          }
        >
          <Download />
          Exportar CSV
        </button>
      </div>
      <p>
        {list.length} de {db.tickets.length} registros · CSV conforme os filtros
      </p>
      <div className="metrics">
        {statuses.map((s) => (
          <div key={s}>
            <b>{list.filter((t) => t.status === s).length}</b>
            {s}
          </div>
        ))}
      </div>
      <SearchBox value={term} onChange={find} placeholder="Número, solicitante, texto ou patrimônio" />
      <details className="criteria">
        <summary>
          Filtrar por status, categoria e período
          <ChevronDown />
        </summary>
        <div className="filters">
          <select aria-label="Status" value={filter} onChange={(e) => set(e.target.value)}>
            <option value="">Todos os status</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select aria-label="Categoria" value={category} onChange={(e) => choose(e.target.value)}>
            <option value="">Todas as categorias</option>
            {Array.from(new Set(db.tickets.map((t) => t.category))).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <select
            aria-label="Equipamento cadastrado"
            value={equip}
            onChange={(e) => select(e.target.value)}
          >
            <option value="">Todos os equipamentos</option>
            {db.assets.map((x) => (
              <option key={x.id} value={x.id}>
                {x.tag} · {x.device}
              </option>
            ))}
          </select>
        </div>
        <div className="range">
          <label>
            De
            <input type="date" value={from} onChange={(e) => since(e.target.value)} />
          </label>
          <label>
            Até
            <input type="date" value={to} onChange={(e) => until(e.target.value)} />
          </label>
        </div>
        {from && to && from > to && (
          <p role="alert">A data inicial deve ser anterior ou igual à final.</p>
        )}
      </details>
      {(from || to || filter || category || term || equip) && (
        <button
          className="link"
          onClick={() => {
            find('')
            select('')
            choose('')
            set('')
            since('')
            until('')
          }}
        >
          Limpar filtros
        </button>
      )}
      <Backup db={db} commit={commit} />
      {!list.length && (
        <p>
          {db.tickets.length
            ? 'Nenhum chamado com esses filtros.'
            : 'Salve um atendimento para consultar o histórico.'}
        </p>
      )}
      {list.map((t) => (
        <details key={t.id} className="panel record">
          <summary>
            <div>
              <small>
                {t.id} · {t.date} · {t.status}
              </small>
              {t.title}
            </div>
            <ChevronDown />
          </summary>
          {legacy?.id === t.id ? (
            <>
              <label>
                Registro anterior à versão 2
                <textarea
                  rows={10}
                  value={legacy.text}
                  onChange={(e) => revise({ ...legacy, text: e.target.value })}
                />
              </label>
              <button
                className="primary"
                disabled={!legacy.text.trim()}
                onClick={() => {
                  if (commit({ ...db, tickets: db.tickets.map((x) => (x.id === t.id ? legacy : x)) }))
                    revise(null)
                }}
              >
                Salvar texto
              </button>{' '}
              <button className="secondary" onClick={() => revise(null)}>
                Cancelar
              </button>
            </>
          ) : (
            <>
              <pre>{t.text}</pre>
              <div className="actions">
                <CopyButton text={t.text} />
                <button className="secondary" onClick={() => (t.draft ? edit(t) : revise(t))}>
                  <Pencil />
                  Editar
                </button>
                <button
                  className="secondary"
                  onClick={() =>
                    download('chamado', [
                      ['Número', 'Chamado'],
                      [t.id, t.text],
                    ])
                  }
                >
                  CSV
                </button>
                <button
                  className="link danger"
                  disabled={db.draft?.id === t.id}
                  onClick={() => {
                    if (confirm('Apagar este chamado permanentemente?'))
                      commit({ ...db, tickets: db.tickets.filter((x) => x.id !== t.id) })
                  }}
                >
                  <Trash2 />
                  Apagar
                </button>
              </div>
            </>
          )}
        </details>
      ))}
    </>
  )
}
