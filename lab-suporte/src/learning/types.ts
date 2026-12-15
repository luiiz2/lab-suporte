export interface VerificationOutcome {
  label?: string
  output: string
  cue: string
}

export interface VerificationExample {
  normal: VerificationOutcome
  abnormal: VerificationOutcome
  tip: string
}

export interface QuestionLearn {
  purpose: string
  eliminates: string
  riskIfSkipped: string
  beginnerTip: string
  beginnerTerms?: string[]
}

export interface QuestionLearningEntry {
  learn: QuestionLearn
  example: VerificationExample
}
