import { useEffect, useState } from 'react'
import { type Draft } from '../tickets'
import {
  hasActiveTraining,
  initialTrainingState,
  isSessionDirty,
  type TrainingState,
} from '../trainingState'

export function useSessionState({
  onDirtyChange,
  onResetToolsTab,
}: {
  onDirtyChange?: (dirty: boolean) => void
  onResetToolsTab: () => void
}) {
  const [draftState, setDraftState] = useState<Draft | null>(null)
  const [checks, setChecks] = useState<string[]>([])
  const [openCheckTips, setOpenCheckTips] = useState<string[]>([])
  const [openProcedureId, setOpenProcedureId] = useState<string | null>(null)
  const [activeProcedureStep, setActiveProcedureStep] = useState(0)
  const [trainingState, setTrainingState] = useState<TrainingState>(initialTrainingState)
  const [active, setActive] = useState(false)
  const [saved, notice] = useState('')

  const trainingActive = hasActiveTraining(trainingState)
  const sessionDirty = isSessionDirty({
    draft: draftState,
    checksCount: checks.length,
    training: trainingState,
  })

  useEffect(() => {
    onDirtyChange?.(sessionDirty)
    if (!sessionDirty) return
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [sessionDirty, onDirtyChange])

  function updateDraft(d: Draft) {
    setDraftState(d)
    notice('')
  }

  function openDraft(d: Draft) {
    if (
      draftState &&
      !confirm('Substituir o diagnóstico pausado? Para mantê-lo, cancele e toque em Retomar.')
    ) {
      return
    }
    setDraftState(d)
    notice('')
    setActive(true)
    window.scrollTo(0, 0)
  }

  function discardDraft() {
    if (!confirm('Descartar este diagnóstico em andamento?')) return
    setDraftState(null)
    setActive(false)
    window.scrollTo(0, 0)
  }

  function finishDraft(navigateHome: () => void) {
    setDraftState(null)
    navigateHome()
    notice('Diagnóstico concluído. Nenhum dado foi salvo no histórico.')
  }

  function resetTabState(page: number) {
    if (page === 0) {
      setDraftState(null)
      setActive(false)
    } else if (page === 1) {
      setOpenProcedureId(null)
      setActiveProcedureStep(0)
      setChecks((prev) => prev.filter((k) => !k.startsWith('proc-')))
    } else if (page === 2) {
      onResetToolsTab()
      setOpenCheckTips([])
      setChecks((prev) => prev.filter((k) => k.startsWith('proc-')))
    } else if (page === 3) {
      setTrainingState(initialTrainingState)
    }
  }

  return {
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
  }
}
