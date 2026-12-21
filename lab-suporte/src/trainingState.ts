export type SimLevelFilter = 'Todos' | 'Iniciante' | 'Intermediário' | 'Avançado'

export interface TrainingState {
  mode: 'quiz' | 'sim'
  level: number
  category: string
  retryIds: string[] | null
  index: number
  results: number[]
  simSelectedId: string | null
  simLevelFilter: SimLevelFilter
  simStepIdx: number
  simPicks: number[]
  completedSims: Record<string, number>
}

export const initialTrainingState: TrainingState = {
  mode: 'quiz',
  level: -1,
  category: 'Todas',
  retryIds: null,
  index: 0,
  results: [],
  simSelectedId: null,
  simLevelFilter: 'Todos',
  simStepIdx: 0,
  simPicks: [],
  completedSims: {},
}

export function hasActiveTraining(state: TrainingState): boolean {
  return (
    state.level >= 0 ||
    state.simSelectedId !== null ||
    Object.keys(state.completedSims).length > 0
  )
}
