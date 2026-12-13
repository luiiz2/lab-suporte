import { useState } from 'react'
import { GraduationCap } from 'lucide-react'
const levels = ['Iniciante', 'Intermediário', 'Avançado']
type Case = { prompt: string; answers: [string, string][]; correct: number }
const cases: Case[][] = [
  [
    {
      prompt: 'A impressora não imprime e mostra “Sem papel”. O que fazer primeiro?',
      correct: 1,
      answers: [
        [
          'Reinstalar o driver.',
          'O aviso já indica um impedimento físico. A reinstalação muda a estação sem verificar a indicação.',
        ],
        [
          'Confirmar a bandeja indicada e repor o papel autorizado.',
          'O painel informa o primeiro impedimento. Depois, confirme uma impressão com o titular.',
        ],
        ['Apagar todos os trabalhos da fila.', 'Isso afeta terceiros sem corrigir a bandeja.'],
      ],
    },
    {
      prompt:
        'O monitor exibe “Sem sinal”, mas o menu aparece. O computador está ligado. Qual é a primeira comparação?',
      correct: 0,
      answers: [
        [
          'Comparar a entrada selecionada com a porta em uso.',
          'O menu funciona de forma independente. Uma entrada divergente pode explicar o sintoma.',
        ],
        ['Registrar que o monitor queimou.', 'O menu visível não sustenta essa conclusão.'],
        ['Forçar o desligamento da estação.', 'Há risco de perder trabalho antes de testar o sinal.'],
      ],
    },
    {
      prompt: 'O usuário entrou no sistema, mas uma tela diz “Acesso negado”. Qual é a melhor ação?',
      correct: 2,
      answers: [
        [
          'Redefinir a senha.',
          'A autenticação funcionou. A senha não explica por si só a recusa de uma função.',
        ],
        ['Repetir o login várias vezes.', 'Isso pode bloquear a conta sem esclarecer o acesso.'],
        [
          'Registrar a função e solicitar revisão do perfil.',
          'O teste distingue autenticação de autorização. A revisão cabe à equipe responsável.',
        ],
      ],
    },
  ],
  [
    {
      prompt: 'O gateway não respondeu ao ping, mas o portal abre. Qual conclusão é defensável?',
      correct: 2,
      answers: [
        ['O cabo está rompido.', 'Acesso ao portal não sustenta essa conclusão.'],
        ['O DNS está indisponível.', 'O ping numérico não testa o DNS.'],
        [
          'O ping não confirmou resposta. É preciso comparar os serviços afetados.',
          'Uma política pode limitar ICMP mesmo com tráfego web funcional.',
        ],
      ],
    },
    {
      prompt: 'O Windows indica 100% de disco e o Explorador mostra 80 GB livres. O que comparar?',
      correct: 1,
      answers: [
        [
          'Excluir arquivos imediatamente.',
          'O percentual mede atividade. Não há evidência suficiente de falta de espaço.',
        ],
        [
          'Observar a coluna Disco durante a tarefa lenta.',
          'O uso por processo e a duração ajudam a identificar o padrão sem alterar os dados.',
        ],
        [
          'Confirmar defeito físico.',
          'É necessária evidência adicional sobre a integridade do dispositivo.',
        ],
      ],
    },
    {
      prompt:
        'O webmail atualiza, mas a Caixa de Entrada do Outlook clássico não muda. Qual teste priorizar?',
      correct: 0,
      answers: [
        [
          'Comparar conta, filtros e estado Trabalhar Offline.',
          'O webmail funciona. Esses testes locais ajudam a avaliar a diferença sem remover o perfil.',
        ],
        [
          'Excluir a conta local.',
          'Pode haver dados não sincronizados. Comece pelas verificações reversíveis.',
        ],
        [
          'Declarar indisponibilidade geral.',
          'A comparação com o webmail indica outra linha de investigação.',
        ],
      ],
    },
  ],
  [
    {
      prompt: 'O PC usa DHCP, recebeu 169.254.x.x e há evento 4199. O que os dados permitem registrar?',
      correct: 1,
      answers: [
        ['Servidor DHCP parado em toda a empresa.', 'Uma estação não comprova o alcance.'],
        [
          'Há indício de conflito ou falha na atribuição. Solicitar análise da concessão.',
          'Cruze horário, interface e registros da rede antes de concluir duplicidade.',
        ],
        ['Configurar um endereço fixo qualquer.', 'Um endereço não reservado pode causar conflito.'],
      ],
    },
    {
      prompt:
        'Um computador do domínio exibe falha na relação de confiança. Outros usuários acessam normalmente em outras estações. Como agir?',
      correct: 2,
      answers: [
        [
          'Solicitar nova senha do titular.',
          'O erro pode estar no vínculo da máquina. Nunca peça a senha.',
        ],
        [
          'Retirar a estação do domínio imediatamente.',
          'Isso pode impedir o acesso e exige planejamento administrativo.',
        ],
        [
          'Documentar estação e erro e encaminhar à equipe do domínio.',
          'A equipe poderá validar a conta do computador e a conexão corporativa.',
        ],
      ],
    },
    {
      prompt:
        'Um SSD mostra aviso crítico e surgem falhas de leitura. O sistema ainda inicia. Qual é a prioridade?',
      correct: 0,
      answers: [
        [
          'Suspender atividades e acionar a equipe de proteção dos dados.',
          'A proteção dos dados precede reparos ou testes intensivos.',
        ],
        [
          'Executar um teste de gravação prolongado.',
          'A carga adicional pode dificultar a recuperação.',
        ],
        ['Marcar o caso resolvido porque o PC iniciou.', 'Inicialização não comprova integridade.'],
      ],
    },
  ],
]
export default function Training() {
  const [level, choose] = useState(-1),
    [index, next] = useState(0),
    [results, record] = useState<number[]>([])
  const items = cases[level] ?? [],
    item = items[index]
  const score = results.filter((v, j) => items[j].correct === v).length
  function reset(n: number) {
    choose(n)
    record([])
    next(0)
  }
  return (
    <>
      <h1>Treinamento</h1>
      <p className="hint">
        <GraduationCap /> Simulação · Nenhum teste real ou chamado será registrado. O desempenho vale
        para esta sessão.
      </p>
      {level < 0 ? (
        levels.map((l, j) => (
          <button key={l} className="panel training" onClick={() => reset(j)}>
            <strong>{l}</strong> 3 situações práticas
          </button>
        ))
      ) : (
        <div className="panel">
          <div className="over">
            {levels[level]} · {score} de {items.length} acertos
          </div>
          {item ? (
            <>
              <small>
                Situação {index + 1} de {items.length}
              </small>
              <h2>{item.prompt}</h2>
              {item.answers.map(([answer, reason], i) => {
                const answered = results.length > index
                const state = !answered
                  ? undefined
                  : i === item.correct
                    ? 'ok'
                    : i === results[index]
                      ? 'wrong'
                      : undefined
                return (
                  <div className="case" key={i}>
                    <button
                      className="secondary"
                      data-state={state}
                      disabled={answered}
                      aria-pressed={results[index] === i}
                      onClick={() => record([...results, i])}
                    >
                      {answer}
                    </button>
                    {answered && (
                      <p data-state={state}>
                        <b>
                          {i === item.correct
                            ? 'Correta'
                            : i === results[index]
                              ? 'Sua escolha · incorreta'
                              : 'Incorreta'}{' '}
                          ·{' '}
                        </b>
                        {reason}
                      </p>
                    )}
                  </div>
                )
              })}
              {results.length > index && (
                <button
                  className="primary"
                  onClick={() => {
                    next(index + 1)
                    window.scrollTo(0, 0)
                  }}
                >
                  {index === items.length - 1 ? 'Ver desempenho' : 'Próxima situação'}
                </button>
              )}
            </>
          ) : (
            <>
              <h2>{Math.round((100 * score) / items.length)}% de aproveitamento</h2>
              <p>
                Você acertou {score} de {items.length} situações simuladas.
              </p>
              <button className="primary" onClick={() => reset(level)}>
                Repetir nível
              </button>
            </>
          )}
          <div>
            <button className="link" onClick={() => reset(-1)}>
              Escolher nível
            </button>
          </div>
        </div>
      )}
    </>
  )
}
