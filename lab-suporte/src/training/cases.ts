import { casesIniciante } from './casesIniciante'
import { casesIntermediario } from './casesIntermediario'
import { casesAvancado } from './casesAvancado'
import type { TrainingCase } from './types'

export {
  trainingLevels,
  trainingCategories,
  type TrainingLevel,
  type TrainingCategory,
  type TrainingCase,
} from './types'

export const trainingCases: TrainingCase[] = [
  ...casesIniciante,
  ...casesIntermediario,
  ...casesAvancado,
]
