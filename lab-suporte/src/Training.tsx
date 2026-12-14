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
    {
      prompt:
        'Durante o atendimento presencial, o usuário escreve a senha dele em um papel e entrega a você para testar o login. Como proceder?',
      correct: 1,
      answers: [
        [
          'Usar a senha para agilizar e descartar o papel depois.',
          'Credenciais são pessoais e intransferíveis. Recebê-las viola políticas de segurança e rastreabilidade.',
        ],
        [
          'Recusar a senha e pedir que o próprio titular digite quando necessário.',
          'Mantém a responsabilidade de acesso com o titular e evita exposição ou registro indevido.',
        ],
        [
          'Anotar a senha no chamado para a equipe de N2 continuar.',
          'Nunca se deve registrar senhas ou códigos de autenticação em chamados.',
        ],
      ],
    },
    {
      prompt:
        'O usuário não ouve nada em uma reunião após conectar um monitor HDMI. O headset USB está conectado. O que conferir primeiro?',
      correct: 0,
      answers: [
        [
          'Conferir o dispositivo de saída de som selecionado no Windows e no aplicativo.',
          'Conectar HDMI frequentemente muda o áudio padrão para o monitor, mesmo sem alto-falantes.',
        ],
        [
          'Desinstalar o driver de áudio imediatamente.',
          'Reinstalar drivers antes de conferir a saída ativa gera risco desnecessário.',
        ],
        [
          'Substituir o headset por defeito confirmado.',
          'Sem testar a seleção de saída e o volume, não há evidência de falha física.',
        ],
      ],
    },
    {
      prompt:
        'A webcam funciona no aplicativo Câmera do Windows, mas fica preta no Microsoft Teams. Qual é o próximo passo mais adequado?',
      correct: 2,
      answers: [
        [
          'Trocar a tela ou a webcam do notebook imediatamente.',
          'O funcionamento no aplicativo Câmera já demonstra que o hardware captura imagem.',
        ],
        [
          'Formatar o computador para corrigir o Teams.',
          'Reinstalar o sistema sem checar permissões e seleção de dispositivo é desproporcional.',
        ],
        [
          'Conferir a câmera selecionada no Teams, fechar outros apps usando a lente e validar permissões de privacidade.',
          'Isola configuração do aplicativo, disputa exclusiva da câmera e permissões do Windows.',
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
    {
      prompt:
        'Três estações do setor exibem erro 0x0000011b ao conectar na impressora compartilhada após uma janela de atualizações. Qual é a ação adequada?',
      correct: 2,
      answers: [
        [
          'Alterar o Registro do Windows em cada estação sem aprovação.',
          'Mudanças de segurança RPC/Spooler exigem padronização e autorização da TI.',
        ],
        [
          'Desinstalar a atualização de segurança em todas as máquinas por conta própria.',
          'Remover patches de segurança sem autorização expõe o ambiente.',
        ],
        [
          'Documentar o erro, o servidor de impressão e o alcance coletivo e encaminhar ao administrador.',
          'O sintoma coletivo indica ajuste centralizado e homologado no servidor/política.',
        ],
      ],
    },
    {
      prompt:
        'Ao abrir o sistema interno em HTTPS, o navegador exibe alerta de certificado inválido. O que fazer?',
      correct: 1,
      answers: [
        [
          'Clicar em “Avançar mesmo assim” para liberar o usuário.',
          'Ignorar avisos de certificado pode expor credenciais ou ocultar interceptação indevida.',
        ],
        [
          'Conferir URL oficial, relógio do sistema e se ocorre em outra estação antes de acionar a TI.',
          'Data incorreta, proxy ou certificado expirado explicam o aviso sem comprometer a segurança.',
        ],
        [
          'Desativar o antivírus da estação.',
          'Não se desativa proteção corporativa para contornar erro de certificado.',
        ],
      ],
    },
    {
      prompt:
        'Ao abrir um portal externo no computador da empresa, o navegador retorna erro HTTP 407 (Proxy Authentication Required). O que isso indica?',
      correct: 0,
      answers: [
        [
          'O servidor proxy corporativo exigiu autenticação de rede para liberar o acesso.',
          'Códigos 407 apontam autenticação no proxy; confirme credenciais de rede e política de acesso antes de mexer no site.',
        ],
        [
          'A placa de rede do computador queimou.',
          'Receber um código HTTP 407 prova que há comunicação local com o servidor proxy.',
        ],
        [
          'O site de destino foi excluído da internet.',
          'Site inexistente retorna 404, não 407.',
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
    {
      prompt:
        'Um notebook corporativo reiniciou após atualização de firmware e exibe tela azul do BitLocker pedindo chave de recuperação. Qual é a conduta correta?',
      correct: 1,
      answers: [
        [
          'Alterar configurações de TPM e Secure Boot na BIOS por tentativa até iniciar.',
          'Mudanças aleatórias no firmware podem agravar o bloqueio sem resolver a causa.',
        ],
        [
          'Registrar patrimônio e ID da chave e solicitar a chave pelo canal autorizado após validar o titular.',
          'A recuperação segue o fluxo controlado de custódia (AD/Entra ID) sem risco aos dados criptografados.',
        ],
        [
          'Reinstalar o Windows imediatamente para liberar a máquina.',
          'Formatar apaga os dados locais sem autorização e sem avaliar a recuperação.',
        ],
      ],
    },
    {
      prompt:
        'Uma estação do domínio está com o relógio 12 minutos atrasado e falha em autenticação SSO e acessos HTTPS. O que priorizar?',
      correct: 0,
      answers: [
        [
          'Registrar a divergência de horário e acionar correção de sincronização NTP/domínio.',
          'O Kerberos tolera desvio limitado (em geral 5 minutos) e certificados TLS dependem do relógio correto.',
        ],
        [
          'Trocar a senha do usuário no Active Directory.',
          'A diferença de relógio faz o ticket Kerberos falhar mesmo com a senha correta.',
        ],
        [
          'Formatar o perfil local do Windows.',
          'Recriar o perfil não corrige a dessincronização do relógio do sistema.',
        ],
      ],
    },
    {
      prompt:
        'Um notebook com Windows 11 não consegue conectar em uma rede Wi-Fi corporativa com controle por endereço MAC. O endereço informado começa com 02:1A:2B…. O que verificar?',
      correct: 1,
      answers: [
        [
          'Trocar a placa Wi-Fi por defeito físico no endereço de fábrica.',
          'Um prefixo com bit local ativo (ex.: 02, 06, 0A, 0E) não significa placa defeituosa.',
        ],
        [
          'Verificar se a opção “Endereços de hardware aleatórios” (privacidade de Wi-Fi) está ativa para essa rede.',
          'O MAC aleatório altera o endereço apresentado ao ponto de acesso, causando recusa em filtros MAC/NAC.',
        ],
        [
          'Mudar o DNS da estação para 8.8.8.8.',
          'Filtro MAC bloqueia a associação na camada de enlace, antes mesmo de DNS ou IP.',
        ],
      ],
    },
  ],
]

export default function Training() {
  const [level, choose] = useState(-1),
    [index, next] = useState(0),
    [results, record] = useState<number[]>([]),
    [best, setBest] = useState<Record<number, number>>({})
  const items = cases[level] ?? [],
    item = items[index]
  const score = results.filter((v, j) => items[j].correct === v).length
  function reset(n: number) {
    choose(n)
    record([])
    next(0)
  }
  function advance() {
    const nextIdx = index + 1
    if (nextIdx >= items.length) {
      setBest((prev) => ({ ...prev, [level]: Math.max(prev[level] ?? 0, score) }))
    }
    next(nextIdx)
    window.scrollTo(0, 0)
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
            <strong>{l}</strong>
            <span>
              {cases[j].length} situações práticas
              {best[j] !== undefined ? ' · melhor: ' + best[j] + '/' + cases[j].length : ''}
            </span>
          </button>
        ))
      ) : (
        <div className="panel">
          <div
            className="progress"
            style={{ gridTemplateColumns: 'repeat(' + items.length + ', minmax(0, 1fr))' }}
            aria-label={'Situação ' + Math.min(index + 1, items.length) + ' de ' + items.length}
          >
            {items.map((_, j) => (
              <span key={j} className={j < results.length ? 'reached' : ''} />
            ))}
          </div>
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
                <button className="primary mt-md" onClick={advance}>
                  {index === items.length - 1 ? 'Ver desempenho' : 'Próxima situação'}
                </button>
              )}
            </>
          ) : (
            <>
              <h2>{Math.round((100 * score) / items.length)}% de aproveitamento</h2>
              <p>
                Você acertou {score} de {items.length} situações simuladas no nível {levels[level]}.
              </p>
              {items.map((c, j) => {
                const ok = results[j] === c.correct
                return (
                  <div className="entry" key={j}>
                    <div className="error-head">
                      <span className="small">Situação {j + 1}</span>
                      <span className="badge" data-status={ok ? 'Resolvido' : 'Não resolvido'}>
                        {ok ? 'Correta' : 'Revisar'}
                      </span>
                    </div>
                    <p className="error-summary">{c.prompt}</p>
                    <p className="small">
                      <b>Conduta indicada:</b> {c.answers[c.correct][0]} — {c.answers[c.correct][1]}
                    </p>
                  </div>
                )
              })}
              <div className="actions">
                <button className="primary" onClick={() => reset(level)}>
                  Repetir nível
                </button>
              </div>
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
