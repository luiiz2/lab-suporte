import { Component, Fragment, type ErrorInfo, type ReactNode } from 'react'
import { RotateCcw, ShieldAlert, Trash2 } from 'lucide-react'

type Props = {
  tabName: string
  resetKey?: string | number
  onResetTabState?: () => void
  children: ReactNode
}

type State = {
  failed: boolean
  retryCount: number
  lastResetKey: string | number | undefined
}

export default class TabErrorBoundary extends Component<Props, State> {
  state: State = {
    failed: false,
    retryCount: 0,
    lastResetKey: this.props.resetKey,
  }

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true }
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    if (props.resetKey !== state.lastResetKey) {
      return {
        failed: false,
        lastResetKey: props.resetKey,
      }
    }
    return null
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    /* Erros permanecem apenas em memória local, sem telemetria nem persistência em disco. */
  }

  private handleReload = () => {
    this.setState((prev) => ({
      failed: false,
      retryCount: prev.retryCount + 1,
    }))
  }

  private handleResetAndReload = () => {
    this.props.onResetTabState?.()
    this.setState((prev) => ({
      failed: false,
      retryCount: prev.retryCount + 1,
    }))
  }

  render() {
    if (!this.state.failed) {
      return <Fragment key={this.state.retryCount}>{this.props.children}</Fragment>
    }
    return (
      <div className="panel" role="alert">
        <h2>
          <ShieldAlert aria-hidden="true" /> Algo interrompeu esta tela
        </h2>
        <p>
          Ocorreu um erro inesperado na aba {this.props.tabName}. As demais abas continuam
          disponíveis e nenhum dado foi enviado pela rede nem gravado em disco.
        </p>
        <div className="actions">
          <button type="button" className="primary" onClick={this.handleReload}>
            <RotateCcw aria-hidden="true" />
            Recarregar esta aba
          </button>
          {this.props.onResetTabState && (
            <button type="button" className="secondary danger" onClick={this.handleResetAndReload}>
              <Trash2 aria-hidden="true" />
              Limpar estado desta aba
            </button>
          )}
        </div>
      </div>
    )
  }
}
