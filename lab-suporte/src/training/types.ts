import type { VisualId } from '../visuals/types'
import type { SupportId } from '../visuals/support'
import type { WindowsScreenKey } from '../visuals/windowsScreens'

export const trainingLevels = ['Iniciante', 'Intermediário', 'Avançado'] as const
export type TrainingLevel = (typeof trainingLevels)[number]

export const trainingCategories = [
  'Todas',
  'Rede e VPN',
  'Acesso e contas',
  'Impressão',
  'Sistema',
  'Equipamentos',
  'Áudio e vídeo',
  'Aplicativos',
  'Postura e segurança',
] as const
export type TrainingCategory = (typeof trainingCategories)[number]

export interface TrainingCase {
  id: string
  level: 0 | 1 | 2
  category: Exclude<TrainingCategory, 'Todas'>
  prompt: string
  snippet?: string
  visual?: VisualId
  supportVisual?: SupportId
  windowsVisual?: WindowsScreenKey
  answers: [option: string, feedback: string][]
  correct: number
  relatedFlowId?: string
}
