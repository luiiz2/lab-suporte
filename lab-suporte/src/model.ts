export const answers = ['Sim', 'Não', 'Não consegui verificar', 'Não se aplica'] as const
export type Answer = (typeof answers)[number]
export interface Question {
  question: string
  steps: string[]
  why: string
  yes: [string, string]
  no: [string, string]
  command?: string
}
export interface Finding {
  title: string
  action: string
  next: string
}
export interface Flow {
  id: string
  title: string
  description: string
  keywords: string
  test: string
  category?: number
  icon?: string
  risk?: string
  nodes: Record<string, Question | Finding>
}
export type Step = { id: string; answer: Answer; note?: string }
export const q = (
  question: string,
  steps: string[],
  why: string,
  yes: Question['yes'],
  no: Question['no'],
  command?: string,
): Question => ({ question, steps, why, yes, no, command })
export const result = (title: string, action: string, next: string): Finding => ({ title, action, next })

export function current(f: Flow, steps: Step[]): Question | Finding {
  let id = 'start'
  for (const [i, s] of steps.entries()) {
    const node = f.nodes[id]
    if (!node || !('question' in node) || id !== s.id || !answers.includes(s.answer))
      throw Error('Etapa incompatível')
    if (s.answer === 'Não consegui verificar' || s.answer === 'Não se aplica') {
      if (i !== steps.length - 1) throw Error('Há respostas após o encerramento')
      return s.answer === 'Não se aplica'
        ? result(
            'Teste fora do escopo',
            'Descreva por que essa etapa não vale para o equipamento. Se escolheu o ramo errado, use Voltar.',
            'Confirme o cenário com o responsável e escolha o roteiro compatível.',
          )
        : result(
            'Verificação incompleta',
            'Anote o impedimento e não faça alterações por suposição.',
            'Retome a verificação com autorização ou solicite suporte especializado.',
          )
    }
    id = node[s.answer === 'Sim' ? 'yes' : 'no'][1]
  }
  if (!f.nodes[id]) throw Error('Destino ausente')
  return f.nodes[id]
}
export function trail(f: Flow, steps: Step[]) {
  return steps.map(
    (s) =>
      (f.nodes[s.id] as Question).question +
      ' ' +
      s.answer +
      (s.note?.trim() ? ' — ' + s.note.trim() : ''),
  )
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
  const d =
    'question' in node
      ? 1 + Math.max(depth(flow, flow.nodes[node.yes[1]]), depth(flow, flow.nodes[node.no[1]]))
      : 0
  memo.set(node, d)
  return d
}
