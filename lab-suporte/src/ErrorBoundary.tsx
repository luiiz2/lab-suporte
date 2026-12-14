import { Component, type ErrorInfo, type ReactNode } from 'react'
import { ShieldAlert, RotateCcw, LogOut } from 'lucide-react'
import { hasData, readData, wipe } from './storage'
import { buildSessionSummary } from './utils'
import { CopyButton } from './shared'

type Props = { children: ReactNode }
type State = { failed: boolean }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    /* Mantém dados fora de logs remotos; a recuperação ocorre apenas localmente. */
  }

  render() {
    if (!this.state.failed) return this.props.children
    let recovered = ''
    try {
      const db = readData()
      if (hasData(db)) {
        const parts: string[] = []
        if (db.tickets.length) parts.push(buildSessionSummary(db.tickets))
        if (db.draft) {
          parts.push(
            'RASCUNHO EM ANDAMENTO (' +
              db.draft.id +
              ')\nRelato: ' +
              db.draft.info.problem +
              (db.draft.info.action ? '\nAção: ' + db.draft.info.action : '') +
              (db.draft.info.note ? '\nObs.: ' + db.draft.info.note : ''),
          )
        }
        recovered = parts.join('\n\n')
      }
    } catch {
      recovered = ''
    }
    return (
      <main className="wrap compact">
        <div className="panel">
          <h1>
            <ShieldAlert /> Algo interrompeu esta tela
          </h1>
          <p>
            A aplicação encontrou um erro inesperado. Nenhum dado foi enviado pela rede nem gravado em
            disco.
          </p>
          {recovered && (
            <>
              <p className="small">
                Texto recuperado da memória desta sessão (copie antes de reiniciar se precisar):
              </p>
              <pre>{recovered}</pre>
            </>
          )}
          <div className="actions">
            {recovered && <CopyButton text={recovered} label="Copiar texto recuperado" sensitive />}
            <button className="primary" onClick={() => this.setState({ failed: false })}>
              <RotateCcw />
              Tentar voltar
            </button>
            <button
              className="secondary danger"
              onClick={() => {
                wipe()
                location.reload()
              }}
            >
              <LogOut />
              Limpar e recarregar
            </button>
          </div>
        </div>
      </main>
    )
  }
}
