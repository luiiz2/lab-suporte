import type { VisualId } from './visuals/types'
import type { QuestionLearn, VerificationExample } from './learning/types'

export type SupportTier = 'N1' | 'N2'
export type Platform = 'Windows' | 'Linux' | 'Multiplataforma' | 'Rede/Infra' | 'Nuvem/M365'
export type Specialty =
  | 'rede-infra'
  | 'identidade-ad'
  | 'microsoft-365'
  | 'windows-sistema'
  | 'hardware-fabricantes'
  | 'impressao'
  | 'audio-video'
  | 'linux'
  | 'seguranca-operacoes'

export const answers = ['Sim', 'Não', 'Não consegui verificar', 'Não se aplica'] as const
export type Answer = (typeof answers)[number]

export interface QuestionFallback {
  title?: string
  steps: string[]
  note?: string
}

export interface Question {
  question: string
  steps: string[]
  why: string
  yes: [string, string]
  no: [string, string]
  yesLabel?: string
  noLabel?: string
  command?: string
  commandId?: string
  visual?: VisualId
  learn?: QuestionLearn
  example?: VerificationExample
  fallback?: QuestionFallback
  skipTo?: string
}

export interface Finding {
  title: string
  cause: string
  steps: string[]
  verify: string
  escalate: string
  command?: string
  commandId?: string
  visual?: VisualId
  danger?: string
}

export interface Flow {
  id: string
  title: string
  description: string
  keywords: string
  category?: number
  icon?: string
  tier?: SupportTier
  platform?: Platform
  specialty?: Specialty
  danger?: string
  nodes: Record<string, Question | Finding>
}

export type Step = { id: string; answer: Answer; note?: string }

export type QuestionOptions =
  | string
  | {
      command?: string
      commandId?: string
      visual?: VisualId
      yesLabel?: string
      noLabel?: string
      learn?: QuestionLearn
      example?: VerificationExample
      fallback?: QuestionFallback
      skipTo?: string
    }

export const q = (
  question: string,
  steps: string[],
  why: string,
  yes: Question['yes'],
  no: Question['no'],
  opts?: QuestionOptions,
): Question => {
  const extra = typeof opts === 'string' ? { command: opts } : (opts ?? {})
  return { question, steps, why, yes, no, ...extra }
}

export const result = (
  title: string,
  cause: string,
  steps: string[],
  verify: string,
  escalate: string,
  opts?: { command?: string; commandId?: string; visual?: VisualId; danger?: string },
): Finding => ({ title, cause, steps, verify, escalate, ...opts })

export function isQuestion(node: Question | Finding): node is Question {
  return 'question' in node
}

export function answerLabel(node: Question, answer: Answer): string {
  if (answer === 'Sim') return node.yesLabel ?? 'Sim'
  if (answer === 'Não') return node.noLabel ?? 'Não'
  return answer
}

export function current(f: Flow, steps: Step[]): Question | Finding {
  let id = 'start'
  for (const [i, s] of steps.entries()) {
    const node = f.nodes[id]
    if (!node || !isQuestion(node) || id !== s.id || !answers.includes(s.answer))
      throw Error('Etapa incompatível')
    if (s.answer === 'Não se aplica' && node.skipTo) {
      id = node.skipTo
      continue
    }
    if (s.answer === 'Não consegui verificar' || s.answer === 'Não se aplica') {
      if (i !== steps.length - 1) throw Error('Há respostas após o encerramento')
      return s.answer === 'Não se aplica'
        ? result(
            'Esta etapa não se aplica ao caso',
            'O teste atual não corresponde ao cenário deste equipamento ou rede.',
            [
              'Clique em Voltar se quiser revisar a resposta anterior.',
              'Se o sintoma principal for outro, volte à tela inicial e escolha o roteiro mais próximo.',
              'Anote o motivo pelo qual a etapa não se aplica caso precise passar o atendimento adiante.',
            ],
            'Confirme com o usuário se o sintoma inicial ainda ocorre após escolher o caminho correto.',
            'Se nenhum roteiro local cobrir o cenário, encaminhe ao N2 levando o sintoma exato, a mensagem de erro e o modelo/patrimônio do equipamento.',
          )
        : result(
            'Não foi possível concluir a verificação',
            'Faltou acesso, permissão ou condição física para confirmar o resultado desta etapa.',
            [
              'Anote exatamente o que impediu o teste (ex.: tela sem senha de administrador, cabo inacessível ou equipamento bloqueado).',
              'Se houver outro teste seguro no roteiro, clique em Voltar e continue a partir da etapa anterior.',
              'Peça apoio de quem tem permissão administrativa ou acesso físico ao ponto antes de alterar configurações.',
            ],
            'Quando o acesso for liberado, repita esta verificação para confirmar a causa.',
            'Acione o N2 ou o responsável pela área informando em qual etapa o teste travou, o impedimento encontrado e o equipamento afetado.',
          )
    }
    id = node[s.answer === 'Sim' ? 'yes' : 'no'][1]
  }
  if (!f.nodes[id]) throw Error('Destino ausente')
  return f.nodes[id]
}

export function trail(f: Flow, steps: Step[]) {
  return steps.map((s) => {
    const node = f.nodes[s.id] as Question
    return (
      node.question +
      ' ' +
      answerLabel(node, s.answer) +
      (s.note?.trim() ? ' — ' + s.note.trim() : '')
    )
  })
}

const depthCache = new WeakMap<Flow, Map<Question | Finding, number>>()
export function depth(flow: Flow, node: Question | Finding): number {
  let memo = depthCache.get(flow)
  if (!memo) {
    memo = new Map()
    depthCache.set(flow, memo)
  }
  const hit = memo.get(node)
  if (hit !== undefined) return hit
  const d = isQuestion(node)
    ? 1 + Math.max(depth(flow, flow.nodes[node.yes[1]]), depth(flow, flow.nodes[node.no[1]]))
    : 0
  memo.set(node, d)
  return d
}
