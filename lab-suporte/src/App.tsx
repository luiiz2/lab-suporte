import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  BookCheck,
  BookOpen,
  ChevronRight,
  CloudOff,
  GraduationCap,
  LayoutGrid,
  Moon,
  ShieldCheck,
  Sun,
  Wrench,
} from 'lucide-react'
import { flowSummaryById } from './catalogIndex'
import { begin } from './tickets'
import ErrorBoundary from './ErrorBoundary'
import TabErrorBoundary from './TabErrorBoundary'
import Guide from './Guide'
import HomeView from './components/HomeView'
import { useServiceWorkerUpdate } from './hooks/useServiceWorkerUpdate'
import { useSessionState } from './hooks/useSessionState'
import {
  clearLegacyStorage,
  readFlagPreference,
  readThemePreference,
  writeFlagPreference,
  writeThemePreference,
} from './storage'
import { parseTabFromLocation, tabSlugs } from './utils'
import './App.css'
import './Home.css'

const Session = lazy(() => import('./Session'))
const Procedures = lazy(() => import('./Procedures'))
const Tools = lazy(() => import('./Tools'))
const Training = lazy(() => import('./Training'))

const nav = ['Diagnóstico', 'Procedimentos', 'Ferramentas', 'Treino', 'Guia']
const icons = [LayoutGrid, BookCheck, Wrench, GraduationCap, BookOpen]

function App() {
  const [dark, theme] = useState(() => {
    const saved = readThemePreference()
    if (saved) return saved === 'dark'
    try {
      return matchMedia('(prefers-color-scheme: dark)').matches
    } catch {
      return false
    }
  })
  const [beginner, setBeginner] = useState(() => readFlagPreference('lab-iniciante'))
  const [onboardingDismissed, setOnboardingDismissed] = useState(() =>
    readFlagPreference('lab-onboarding-visto'),
  )
  const [sessionDirty, setSessionDirty] = useState(false)
  const [sessionId, setSessionId] = useState(0)
  const { online, ready, waitingSw, pendingSwReload, applyUpdate } =
    useServiceWorkerUpdate(sessionDirty)

  const resetSession = useCallback(() => {
    // Remove os formulários e a tela de recuperação antes que a página seja congelada.
    flushSync(() => setSessionId((id) => id + 1))
    window.scrollTo(0, 0)
  }, [])

  useLayoutEffect(() => {
    function onPageHide() {
      resetSession()
    }
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) resetSession()
    }
    window.addEventListener('pagehide', onPageHide)
    window.addEventListener('pageshow', onPageShow)
    return () => {
      window.removeEventListener('pagehide', onPageHide)
      window.removeEventListener('pageshow', onPageShow)
    }
  }, [resetSession])

  useEffect(() => {
    clearLegacyStorage()
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#0c0e12' : '#181c22')
  }, [dark])

  function toggleTheme() {
    theme(!dark)
    writeThemePreference(dark ? 'light' : 'dark')
  }

  function toggleBeginner() {
    setBeginner((prev) => {
      const next = !prev
      writeFlagPreference('lab-iniciante', next)
      if (next) {
        writeFlagPreference('lab-onboarding-visto', true)
        setOnboardingDismissed(true)
      }
      return next
    })
  }

  function dismissOnboarding() {
    setOnboardingDismissed(true)
    writeFlagPreference('lab-onboarding-visto', true)
  }

  function activateBeginner() {
    setBeginner(true)
    setOnboardingDismissed(true)
    writeFlagPreference('lab-iniciante', true)
    writeFlagPreference('lab-onboarding-visto', true)
  }

  return (
    <ErrorBoundary key={sessionId}>
      <Workspace
        dark={dark}
        toggleTheme={toggleTheme}
        beginner={beginner}
        toggleBeginner={toggleBeginner}
        showOnboarding={!beginner && !onboardingDismissed}
        activateBeginner={activateBeginner}
        dismissOnboarding={dismissOnboarding}
        online={online}
        ready={ready}
        waitingSw={waitingSw}
        pendingSwReload={pendingSwReload}
        onApplyUpdate={applyUpdate}
        onDirtyChange={setSessionDirty}
      />
    </ErrorBoundary>
  )
}

export function Workspace({
  dark,
  toggleTheme,
  beginner,
  toggleBeginner,
  showOnboarding,
  activateBeginner,
  dismissOnboarding,
  online,
  ready,
  waitingSw,
  pendingSwReload = false,
  onDirtyChange,
  onApplyUpdate,
}: {
  dark: boolean
  toggleTheme: () => void
  beginner: boolean
  toggleBeginner: () => void
  showOnboarding: boolean
  activateBeginner: () => void
  dismissOnboarding: () => void
  online: boolean
  ready: boolean
  waitingSw: ServiceWorker | null
  pendingSwReload?: boolean
  onDirtyChange?: (dirty: boolean) => void
  onApplyUpdate?: () => void
}) {
  const [page, pageTo] = useState(() => parseTabFromLocation(location.hash, location.search))
  const [tab, change] = useState(0)
  const [initial, search] = useState('')

  const onResetToolsTab = useCallback(() => {
    change(0)
    search('')
  }, [])

  const session = useSessionState({ onDirtyChange, onResetToolsTab })
  const {
    draftState,
    active,
    setActive,
    checks,
    setChecks,
    openCheckTips,
    setOpenCheckTips,
    openProcedureId,
    setOpenProcedureId,
    activeProcedureStep,
    setActiveProcedureStep,
    trainingState,
    setTrainingState,
    saved,
    notice,
    trainingActive,
    sessionDirty,
    openDraft,
    updateDraft,
    discardDraft,
    finishDraft,
    resetTabState,
  } = session

  useEffect(() => {
    if (active && draftState) {
      const title = flowSummaryById.get(draftState.flow)?.title
      document.title = (title ? title + ' · ' : '') + 'Lab de Suporte'
    } else if (page > 0) {
      document.title = nav[page] + ' · Lab de Suporte'
    } else {
      document.title = 'Lab de Suporte'
    }
  }, [active, draftState, page])

  useEffect(() => {
    function onHashChange() {
      const rawHash = location.hash.replace(/^#/, '').toLowerCase()
      if (rawHash === 'conteudo') return
      const next = parseTabFromLocation(location.hash, location.search)
      setActive(false)
      pageTo(next)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [setActive])

  function navigate(p: number, t = 0, q = '') {
    setActive(false)
    pageTo(p)
    change(t)
    search(q)
    notice('')
    const targetHash = p === 0 ? '' : '#' + tabSlugs[p]
    if (location.hash !== targetHash) {
      try {
        history.replaceState(null, '', targetHash || location.pathname + location.search)
      } catch {
        location.hash = targetHash
      }
    }
    window.scrollTo(0, 0)
  }

  function handleUpdateClick() {
    if (sessionDirty) return
    if (onApplyUpdate) {
      onApplyUpdate()
    } else if (pendingSwReload) {
      location.reload()
    } else {
      waitingSw?.postMessage('SKIP_WAITING')
    }
  }

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className={active ? 'attending' : ''}>
        <div className="wrap bar">
          <button
            className="brand"
            title="Voltar para a tela inicial de Diagnóstico"
            onClick={() => navigate(0)}
          >
            <span className="brand-mark" aria-hidden="true">
              LS
            </span>
            Lab de Suporte
          </button>
          <nav className="main-tabs" aria-label="Navegação principal">
            {nav.map((s, i) => {
              const Icon = icons[i]
              if (!Icon) return null
              return (
                <button
                  key={s}
                  className={page === i && !active ? 'active' : ''}
                  aria-current={page === i && !active ? 'page' : undefined}
                  onClick={() => navigate(i)}
                >
                  <Icon aria-hidden="true" />
                  {s}
                </button>
              )
            })}
          </nav>
          <div className="right">
            <span
              className="status"
              title={!online ? 'Sem conexão' : ready ? 'Offline disponível' : 'Online'}
            >
              {online ? <i /> : <CloudOff />}
              {!online ? 'Sem conexão' : ready ? 'Offline disponível' : 'Online'}
            </span>
            <button
              className={
                beginner ? 'icon beginner-toggle-btn beginner-active' : 'icon beginner-toggle-btn'
              }
              aria-label={beginner ? 'Desativar modo iniciante' : 'Ativar modo iniciante'}
              aria-pressed={beginner}
              title={
                beginner
                  ? 'Modo iniciante ativado (filtra casos N1, mostra guias de terminal e explicações passo a passo)'
                  : 'Ativar modo iniciante (explicações didáticas, guias de terminal e foco em casos N1)'
              }
              onClick={toggleBeginner}
            >
              <GraduationCap aria-hidden="true" />
              <span>{beginner ? 'Iniciante: ativo' : 'Iniciante'}</span>
            </button>
            <button
              className="icon"
              aria-label={dark ? 'Tema claro' : 'Tema escuro'}
              title={dark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
              onClick={toggleTheme}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </div>
      </header>
      <main id="conteudo" className={'wrap ' + (!active && page ? 'compact' : '')}>
        {(waitingSw || pendingSwReload) && (
          <div className="hint row" role="status" aria-live="polite">
            <span>
              {sessionDirty
                ? 'Nova versão pronta. Conclua ou encerre a sessão para atualizar.'
                : 'Nova versão do aplicativo disponível.'}
            </span>
            {!sessionDirty && (
              <button className="primary" onClick={handleUpdateClick}>
                Atualizar agora
              </button>
            )}
          </div>
        )}
        {saved && (
          <p className="hint" role="status" aria-live="polite">
            {saved}
          </p>
        )}
        {active && draftState ? (
          <TabErrorBoundary
            tabName="Diagnóstico"
            resetKey={draftState.flow}
            onResetTabState={() => resetTabState(0)}
          >
            <Suspense fallback={<div className="panel small">Carregando diagnóstico…</div>}>
              <Session
                d={draftState}
                beginner={beginner}
                toggleBeginner={toggleBeginner}
                change={updateDraft}
                exit={discardDraft}
                pause={() => navigate(0)}
                finish={() => finishDraft(() => navigate(0))}
                openGlossary={() => navigate(2, 2)}
              />
            </Suspense>
          </TabErrorBoundary>
        ) : page === 0 ? (
          <TabErrorBoundary
            tabName="Diagnóstico"
            resetKey="home"
            onResetTabState={() => resetTabState(0)}
          >
            <HomeView
              draft={draftState}
              go={navigate}
              beginner={beginner}
              showOnboarding={showOnboarding}
              activateBeginner={activateBeginner}
              dismissOnboarding={dismissOnboarding}
              start={(f) => openDraft(begin(f))}
              resume={() => {
                setActive(true)
                window.scrollTo(0, 0)
              }}
              discard={discardDraft}
            />
          </TabErrorBoundary>
        ) : page === 1 ? (
          <TabErrorBoundary
            tabName="Procedimentos"
            resetKey="procedures"
            onResetTabState={() => resetTabState(1)}
          >
            <Suspense fallback={<div className="panel small">Carregando procedimentos…</div>}>
              <Procedures
                key={initial}
                checks={checks}
                setChecks={setChecks}
                beginner={beginner}
                initial={initial}
                openId={openProcedureId}
                setOpenId={setOpenProcedureId}
                activeStep={activeProcedureStep}
                setActiveStep={setActiveProcedureStep}
                startFlow={(f) => openDraft(begin(f))}
                openGlossary={() => navigate(2, 2)}
              />
            </Suspense>
          </TabErrorBoundary>
        ) : page === 2 ? (
          <TabErrorBoundary
            tabName="Ferramentas"
            resetKey="tools"
            onResetTabState={() => resetTabState(2)}
          >
            <Suspense fallback={<div className="panel small">Carregando ferramentas…</div>}>
              <Tools
                key={initial}
                tab={tab}
                change={(n) => {
                  change(n)
                  search('')
                }}
                checks={checks}
                setChecks={setChecks}
                openCheckTips={openCheckTips}
                setOpenCheckTips={setOpenCheckTips}
                initial={initial}
                beginner={beginner}
                startFlow={(f) => openDraft(begin(f))}
                openProcedure={(query) => navigate(1, 0, query)}
              />
            </Suspense>
          </TabErrorBoundary>
        ) : page === 3 ? (
          <TabErrorBoundary
            tabName="Treino"
            resetKey="training"
            onResetTabState={() => resetTabState(3)}
          >
            <Suspense fallback={<div className="panel small">Carregando treinamento…</div>}>
              <Training
                state={trainingState}
                setState={setTrainingState}
                beginner={beginner}
                startFlow={(f) => openDraft(begin(f))}
                openGlossary={() => navigate(2, 2)}
              />
            </Suspense>
          </TabErrorBoundary>
        ) : (
          <TabErrorBoundary tabName="Guia" resetKey="guide">
            <Guide
              beginner={beginner}
              toggleBeginner={toggleBeginner}
              goTraining={() => navigate(3)}
            />
          </TabErrorBoundary>
        )}
      </main>
      <footer className="wrap row">
        <p className="footer-operations">
          Guia de apoio ao atendimento e ao treinamento. Execute comandos somente com autorização e
          conforme as políticas da TI local.
        </p>
        <span
          className="footer-privacy"
          title="Os dados ficam apenas na memória desta aba. Recarregar (F5) ou fechar a aba apaga o diagnóstico pausado, o progresso do treino e as marcações de listas."
        >
          <ShieldCheck aria-hidden="true" />
          <span>
            Sessão em memória
            {sessionDirty
              ? ` (${[
                  draftState && 'diagnóstico pausado',
                  trainingActive && 'treino ativo',
                  checks.length > 0 && `${checks.length} checklist(s)`,
                ]
                  .filter(Boolean)
                  .join(' · ')})`
              : ''}
            {` · recarregar (F5) ou fechar apaga os dados · v6.0 · build ${__BUILD_ID__} · Luiz Artur Conceição`}
          </span>
        </span>
        <button className="link" onClick={() => navigate(4)}>
          Como usar
          <ChevronRight />
        </button>
      </footer>
    </>
  )
}
export default App
