import { useMemo, useState } from 'react'
import { ChevronDown, Terminal } from 'lucide-react'
import { commandSearchAliases, commands, normalizedCommands } from '../../library'
import { matchNormalized, scoreWeightedFields } from '../../searchEngine'
import { resolveCommandSafety } from '../../beginnerGuides'
import { resolveToolCommand, sanitizeHost, sanitizePort } from '../../utils'
import { CopyButton, SearchBox } from '../../shared'
import StepText from '../../StepText'
import CommandInterpreter from '../../CommandInterpreter'
import CommandWarningBanner from '../CommandWarningBanner'

const POPULAR_COMMAND_SUGGESTIONS = [
  'internet',
  'impressora',
  'lento',
  'reiniciar',
  'ipconfig /all',
  'ping',
  'Get-Service Spooler',
  'taskmgr',
] as const

export default function CommandCatalog({
  term,
  onTermChange,
  words,
}: {
  term: string
  onTermChange: (value: string) => void
  words: string[]
}) {
  const [shell, setShell] = useState<'Todos' | 'CMD' | 'PowerShell' | 'Bash'>('Todos')
  const [targetHost, setTargetHost] = useState('')
  const [targetPort, setTargetPort] = useState('')

  const safeHost = useMemo(() => sanitizeHost(targetHost), [targetHost])
  const safePort = useMemo(() => sanitizePort(targetPort), [targetPort])
  const hostInvalid = targetHost.length > 0 && !safeHost
  const portInvalid = targetPort.length > 0 && safePort === undefined

  const list = useMemo(() => {
    const filtered = commands
      .map((row, idx) => ({ row, idx }))
      .filter(
        ({ row, idx }) =>
          (shell === 'Todos' || row[0] === shell) &&
          (!words.length || matchNormalized(normalizedCommands[idx] ?? '', words)),
      )
    if (!words.length) return filtered.map((x) => x.row)
    return filtered
      .map(({ row, idx }) => ({
        row,
        idx,
        score: scoreWeightedFields(
          {
            title: row[1],
            tags: commandSearchAliases[row[1]],
            summary: row[2],
            body: row[0],
          },
          term,
        ),
      }))
      .sort((a, b) => b.score - a.score || a.idx - b.idx)
      .map((x) => x.row)
  }, [shell, words, term])

  return (
    <>
      <p className="small">Copie o comando e execute no terminal indicado, se autorizado.</p>
      <details className="why">
        <summary>
          <Terminal />
          Como abrir o terminal certo
          <ChevronDown />
        </summary>
        <ul className="plain-list">
          <li>
            <b>CMD (padrão):</b> pressione <StepText text="Windows + R" />, digite <code>cmd</code>{' '}
            e tecle Enter.
          </li>
          <li>
            <b>CMD (Administrador):</b> aperte a tecla Windows, digite <code>cmd</code> e clique em{' '}
            <b>Executar como administrador</b>.
          </li>
          <li>
            <b>PowerShell:</b> pressione <StepText text="Windows + X" /> › <b>Terminal</b> (ou
            digite <code>PowerShell</code> no Menu Iniciar).
          </li>
          <li>
            <b>Bash (Linux):</b> use <StepText text="Ctrl + Alt + T" /> ou abra o aplicativo{' '}
            <b>Terminal</b> da distribuição.
          </li>
        </ul>
      </details>

      <SearchBox
        value={term}
        onChange={onTermChange}
        placeholder="Buscar comando ou sintoma"
      />
      <div className="pills pills-spaced">
        {(['Todos', 'CMD', 'PowerShell', 'Bash'] as const).map((s) => (
          <button key={s} aria-pressed={shell === s} onClick={() => setShell(s)}>
            {s === 'Bash' ? 'Bash (Linux)' : s}
          </button>
        ))}
      </div>

      <details className="why">
        <summary>
          Personalizar destino e porta
          <ChevronDown />
        </summary>
        <p className="small">
          Cada comando usa um destino padrão compatível com o tipo de teste:{' '}
          <code>192.168.1.1</code> para rede local/gateway e <code>example.com</code> para
          DNS/HTTPS.
        </p>
        <div className="fields host-fields">
          <div>
            <label>
              Destino autorizado (IP ou host)
              <input
                autoComplete="off"
                aria-describedby="host-hint"
                placeholder="Ex.: 10.0.0.1 ou intranet.local"
                value={targetHost}
                onChange={(e) => setTargetHost(e.target.value)}
              />
            </label>
            <span id="host-hint" className="small">
              Aceita IP, domínio ou nome interno da máquina.
            </span>
          </div>
          <label>
            Porta TCP
            <input
              autoComplete="off"
              placeholder="443"
              value={targetPort}
              onChange={(e) => setTargetPort(e.target.value)}
            />
          </label>
        </div>
        {hostInvalid && (
          <p className="small danger" role="alert">
            Informe um IPv4 válido (octetos 0–255), domínio ou nome interno sem espaços ou símbolos.
            Corrija o destino para liberar a cópia dos comandos afetados.
          </p>
        )}
        {portInvalid && (
          <p className="small danger" role="alert">
            Informe uma porta entre 1 e 65535. Corrija a porta para liberar a cópia do comando.
          </p>
        )}
      </details>

      {!list.length && (
        <div className="empty-search-help" role="status">
          <p>Nenhum comando encontrado para esta busca.</p>
          <p className="small">Tente uma busca popular:</p>
          <div className="term-chips">
            {POPULAR_COMMAND_SUGGESTIONS.map((sug) => (
              <button
                key={sug}
                type="button"
                className="term-chip"
                onClick={() => {
                  setShell('Todos')
                  onTermChange(sug)
                }}
              >
                {sug}
              </button>
            ))}
            <button
              type="button"
              className="link"
              onClick={() => {
                setShell('Todos')
                onTermChange('')
              }}
            >
              Limpar busca
            </button>
          </div>
        </div>
      )}

      {list.map(([k, v, t]) => {
        const resolved = resolveToolCommand(v, targetHost, targetPort)
        const { blockedByHost, blockedByPort, blocked: copyBlocked, text: cmdText } = resolved
        const { guide: cmdGuide, warning: copyWarning } = resolveCommandSafety(v)
        return (
          <div className="cmd" key={v}>
            <div className="cmd-head-row">
              <b>{k}</b>
              {cmdGuide && (
                <span
                  className="badge"
                  data-state={cmdGuide.privilege === 'Padrão' ? 'ok' : undefined}
                >
                  {cmdGuide.privilege}
                </span>
              )}
            </div>
            {copyWarning && <CommandWarningBanner alert={copyWarning} />}
            <div className="command">
              <code>{cmdText}</code>
              <CopyButton text={cmdText} disabled={copyBlocked} />
            </div>
            {copyBlocked && (
              <p className="small danger" role="alert">
                Cópia bloqueada: corrija{' '}
                {blockedByHost && blockedByPort
                  ? 'o destino e a porta'
                  : blockedByHost
                    ? 'o destino'
                    : 'a porta'}{' '}
                em “Personalizar destino e porta”.
              </p>
            )}
            <p>{t}</p>
            {cmdGuide && (
              <CommandInterpreter
                guide={cmdGuide}
                summaryLabel="Interpretar resultado"
                showVisual
              />
            )}
          </div>
        )
      })}
    </>
  )
}
