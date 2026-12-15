import { learningBatch1 } from './batch1'
import { learningBatch2 } from './batch2'
import { learningBatch3 } from './batch3'
import { learningBatch4 } from './batch4'
import type { QuestionLearningEntry } from './types'

export * from './types'

export const questionLearning: Record<string, QuestionLearningEntry> = {
  ...learningBatch1,
  ...learningBatch2,
  ...learningBatch3,
  ...learningBatch4,
}
