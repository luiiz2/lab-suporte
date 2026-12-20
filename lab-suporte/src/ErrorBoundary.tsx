import { Component, type ErrorInfo, type ReactNode } from 'react'
import { ShieldAlert, RotateCcw, LogOut } from 'lucide-react'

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
          <div className="actions">
            <button className="primary" onClick={() => this.setState({ failed: false })}>
              <RotateCcw />
              Tentar voltar
            </button>
            <button
              className="secondary danger"
              onClick={() => {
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
