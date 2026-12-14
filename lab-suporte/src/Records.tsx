import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, Trash2, History, Plus, Pencil } from 'lucide-react'
import { type Data } from './storage'
import {
  match,
  statuses,
  priorities,
  uid,
  localDate,
  buildCompactTicket,
  type Ticket,
  type Asset,
} from './tickets'
import { flowById, current } from './flows'
import { buildSessionSummary } from './utils'
import { SearchBox, CopyButton } from './shared'
type Props = {
  db: Data
  commit: (data: Data) => boolean
  initial: string
  asset: string
  edit: (t: Ticket) => void
  history: (id: string) => void
  attend?: (a: Asset) => void
  inventory: boolean
}
function Inventory({ db, commit, initial, history, attend }: Props) {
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
      <p>
        Identifique cada equipamento pelo patrimônio único. As fichas existem só nesta sessão e são
        apagadas ao encerrar.
      </p>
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
            <span>{list.length} equipamento(s)</span>
          </div>
          {list.map((a) => (
            <article className="panel record" key={a.id}>
              <h3>
                {a.tag} · {a.device}
              </h3>
              <p>{[a.area, a.serial, a.note].filter(Boolean).join(' · ')}</p>
              <div className="actions">
                {attend && (
                  <button className="primary" onClick={() => attend(a)}>
                    Novo atendimento
                  </button>
                )}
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
export default function Records(props: Props) {
  const { db, initial, asset, commit, edit } = props
  const [term, find] = useState(initial),
    [filter, set] = useState(''),
    [prio, setPrio] = useState(''),
    [category, choose] = useState('')
  const [from, since] = useState(''),
    [to, until] = useState(''),
    [equip, select] = useState(asset),
    [compactIds, setCompactIds] = useState<string[]>([])
  const a = db.assets.find((x) => x.id === equip)
  const list = useMemo(
    () =>
      db.tickets.filter((t) => {
        const day = localDate(t.time)
        return (
          (!filter || t.status === filter) &&
          (!prio || t.priority === prio) &&
          (!category || t.category === category) &&
          (!from || day >= from) &&
          (!to || (day && day <= to)) &&
          (!a || t.assetId === a.id || (!t.assetId && t.tag.toUpperCase() === a.tag.toUpperCase())) &&
          match([t.id, t.title, t.text, t.device, t.tag].join(' '), term)
        )
      }),
    [db.tickets, filter, prio, category, from, to, a, term],
  )
  const categoriesInUse = useMemo(
    () => Array.from(new Set(db.tickets.map((t) => t.category))),
    [db.tickets],
  )
  if (props.inventory) return <Inventory {...props} />
  return (
    <>
      <div className="row">
        <h1>Histórico</h1>
        {list.length > 0 && (
          <div className="actions flush">
            <CopyButton
              text={buildSessionSummary(list)}
              label="Copiar resumo"
              sensitive
            />
          </div>
        )}
      </div>
      <p>
        {list.length} de {db.tickets.length} registros · somente desta sessão. Copie cada chamado para o
        sistema oficial antes de encerrar.
      </p>
      <div className="metrics">
        {statuses.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={filter === s}
            onClick={() => set(filter === s ? '' : s)}
          >
            <b>
              <i className="dot" data-status={s} aria-hidden="true" />
              {list.filter((t) => t.status === s).length}
            </b>
            <span>{s}</span>
          </button>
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
          <select aria-label="Prioridade" value={prio} onChange={(e) => setPrio(e.target.value)}>
            <option value="">Todas as prioridades</option>
            {priorities.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <select aria-label="Categoria" value={category} onChange={(e) => choose(e.target.value)}>
            <option value="">Todas as categorias</option>
            {categoriesInUse.map((k) => (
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
      {(from || to || filter || prio || category || term || equip) && (
        <button
          className="link"
          onClick={() => {
            find('')
            select('')
            choose('')
            set('')
            setPrio('')
            since('')
            until('')
          }}
        >
          Limpar filtros
        </button>
      )}
      {!list.length && (
        <p>
          {db.tickets.length
            ? 'Nenhum chamado com esses filtros.'
            : 'Salve um atendimento para consultar o histórico.'}
        </p>
      )}
      {list.map((t) => {
        const isCompact = compactIds.includes(t.id)
        const flow = t.draft ? flowById.get(t.draft.flow) : undefined
        const node = flow && t.draft ? current(flow, t.draft.steps) : undefined
        const canCompact = !!(flow && t.draft && node && 'title' in node)
        const display =
          isCompact && canCompact && node && 'title' in node
            ? buildCompactTicket(flow!, t.draft!.steps, node, t.draft!.info, t.date, t.id)
            : t.text
        return (
          <details key={t.id} className="panel record">
            <summary>
              <div>
                <div className="record-meta">
                  <span className="ticket-id">{t.id}</span>
                  <span>{t.date}</span>
                  <span className="badge" data-status={t.status}>
                    {t.status}
                  </span>
                  {t.priority !== 'Normal' && (
                    <span
                      className="badge"
                      data-status={t.priority === 'Crítica' ? 'Não resolvido' : 'Pendente'}
                    >
                      {t.priority}
                    </span>
                  )}
                </div>
                {t.title}
              </div>
              <ChevronDown />
            </summary>
            {canCompact && (
              <div className="row format-bar">
                <div className="pills" role="group" aria-label="Formato do texto">
                  <button
                    type="button"
                    aria-pressed={!isCompact}
                    onClick={() => setCompactIds((xs) => xs.filter((x) => x !== t.id))}
                  >
                    Completo
                  </button>
                  <button
                    type="button"
                    aria-pressed={isCompact}
                    onClick={() => setCompactIds((xs) => (xs.includes(t.id) ? xs : [...xs, t.id]))}
                  >
                    Compacto
                  </button>
                </div>
                <span className="small">{display.length} caracteres</span>
              </div>
            )}
            <pre>{display}</pre>
            <div className="actions">
              <CopyButton text={display} sensitive />
              <button className="secondary" onClick={() => edit(t)}>
                <Pencil />
                Editar
              </button>
              <button
                className="link danger"
                disabled={db.draft?.id === t.id}
                onClick={() => {
                  if (confirm('Apagar este chamado?'))
                    commit({ ...db, tickets: db.tickets.filter((x) => x.id !== t.id) })
                }}
              >
                <Trash2 />
                Apagar
              </button>
            </div>
          </details>
        )
      })}
    </>
  )
}
