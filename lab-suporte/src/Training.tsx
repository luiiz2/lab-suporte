import { useEffect, useRef, useState } from 'react'
import { GraduationCap } from 'lucide-react'
const levels = ['Iniciante', 'Intermediário', 'Avançado']
type Case = { prompt: string; answers: [string, string][]; correct: number }
const cases: Case[][] = [
  [
    {
      prompt: 'A impressora não imprime e o visor mostra “Sem papel”. O que você faz primeiro?',
      correct: 1,
      answers: [
        [
          'Reinstalar o driver da impressora.',
          'O painel já avisou que o problema é falta de papel. Mexer no driver não resolve nada aqui.',
        ],
        [
          'Conferir a bandeja indicada e repor o papel.',
          'Sempre comece pelo aviso do painel. Depois de repor, faça um teste rápido de impressão com o usuário.',
        ],
        [
          'Apagar todos os documentos da fila.',
          'Você vai derrubar impressões de outras pessoas sem resolver a falta de papel.',
        ],
      ],
    },
    {
      prompt:
        'O monitor mostra “Sem sinal”, mas o menu interno dele abre normalmente. O PC está ligado. O que conferir primeiro?',
      correct: 0,
      answers: [
        [
          'Conferir se a entrada escolhida no monitor (HDMI/DisplayPort/VGA) bate com o cabo conectado.',
          'Se o menu do monitor aparece, a tela funciona. Muitas vezes o monitor só está olhando para a entrada errada.',
        ],
        [
          'Condenar o monitor como queimado.',
          'O menu na tela já mostra que o monitor liga e gera imagem normalmente.',
        ],
        [
          'Segurar o botão para desligar o PC à força.',
          'Você pode fazer o usuário perder trabalho aberto antes mesmo de checar o cabo e a entrada de vídeo.',
        ],
      ],
    },
    {
      prompt:
        'O usuário conseguiu entrar no sistema, mas uma tela específica mostra “Acesso negado”. Qual é o caminho certo?',
      correct: 2,
      answers: [
        [
          'Resetar a senha do usuário.',
          'A senha funcionou, tanto que ele entrou no sistema. O bloqueio é só nessa tela.',
        ],
        [
          'Pedir para ele tentar logar várias vezes seguidas.',
          'Ficar repetindo login pode bloquear a conta sem liberar a permissão que falta.',
        ],
        [
          'Anotar qual tela deu bloqueio e pedir revisão de permissão do perfil.',
          'Entrar no sistema é autenticação; abrir a função é permissão. Quem ajusta isso é a equipe responsável pelo acesso.',
        ],
      ],
    },
    {
      prompt:
        'No atendimento presencial, o usuário anota a senha dele num papel e entrega para você testar o login. Como agir?',
      correct: 1,
      answers: [
        [
          'Usar a senha para andar mais rápido e rasgar o papel depois.',
          'Senha é pessoal e intransferível. Aceitar ou usar a senha do colega fere a política de segurança.',
        ],
        [
          'Recusar o papel e pedir para o próprio usuário digitar a senha quando precisar.',
          'Assim a responsabilidade do acesso fica com o titular e você evita expor a senha dele.',
        ],
        [
          'Colocar a senha no chamado para a equipe de N2 continuar depois.',
          'Nunca coloque senhas ou códigos de verificação em chamados ou anotações.',
        ],
      ],
    },
    {
      prompt:
        'O usuário ficou sem som na reunião logo depois de ligar um monitor HDMI, mesmo com o headset USB plugado. O que olhar primeiro?',
      correct: 0,
      answers: [
        [
          'Conferir qual saída de som está selecionada no Windows e no app da reunião.',
          'Ao conectar um cabo HDMI, o Windows costuma jogar o áudio para o monitor sozinho — mesmo quando ele não tem alto-falante.',
        ],
        [
          'Desinstalar o driver de áudio na hora.',
          'Mexer no driver antes de olhar a saída selecionada é trabalho à toa e pode piorar o problema.',
        ],
        [
          'Trocar o headset achando que queimou.',
          'Antes de condenar o fone, confira se o som não foi desviado para o monitor ou deixado no mudo.',
        ],
      ],
    },
    {
      prompt:
        'A webcam mostra imagem normal no app Câmera do Windows, mas fica toda preta no Microsoft Teams. Qual é o próximo passo?',
      correct: 2,
      answers: [
        [
          'Mandar trocar a webcam ou a tela do notebook.',
          'Se funcionou no app Câmera, a lente e o hardware estão bons.',
        ],
        [
          'Formatar o notebook para consertar o Teams.',
          'Reinstalar o Windows inteiro sem checar permissões e ajustes do Teams é exagero.',
        ],
        [
          'Conferir qual câmera está escolhida no Teams, fechar outros apps usando a câmera e checar as permissões de privacidade.',
          'Na maioria das vezes o Teams está apontando para outra câmera, outro app segurou a lente ou o Windows bloqueou o acesso.',
        ],
      ],
    },
  ],
  [
    {
      prompt:
        'O gateway não respondeu ao ping, mas o portal interno da empresa abre normalmente. O que dá para concluir?',
      correct: 2,
      answers: [
        ['O cabo de rede está rompido.', 'Se o portal abriu, tem rede passando pelo cabo normalmente.'],
        [
          'O DNS caiu.',
          'Ping direto para número IP não testa DNS — e o portal já abriu pelo nome.',
        ],
        [
          'O ping não respondeu, mas a rede funciona — vale comparar quais serviços realmente falham.',
          'Muitos firewalls bloqueiam resposta de ping (ICMP) por segurança sem bloquear navegação nem sistemas.',
        ],
      ],
    },
    {
      prompt:
        'O Gerenciador de Tarefas mostra Disco em 100%, mas a unidade C: ainda tem 80 GB livres. O que conferir?',
      correct: 1,
      answers: [
        [
          'Apagar arquivos do usuário para liberar espaço.',
          '100% no Gerenciador mede uso de leitura e gravação agora, não falta de espaço — sobram 80 GB livres.',
        ],
        [
          'Ordenar a coluna Disco para ver qual processo está puxando tanto uso durante a lentidão.',
          'Assim você descobre se é atualização do Windows, antivírus ou algum app travando o disco, sem apagar nada.',
        ],
        [
          'Cravar que o SSD/HD queimou.',
          'Uso alto de disco sozinho não prova defeito físico; precisa ver o processo causador e checar a saúde do disco.',
        ],
      ],
    },
    {
      prompt:
        'Os e-mails novos chegam no webmail pelo navegador, mas a Caixa de Entrada do Outlook instalado no PC parou de atualizar. O que testar primeiro?',
      correct: 0,
      answers: [
        [
          'Conferir se é a mesma conta, se há filtros ativos e se o botão Trabalhar Offline está ligado.',
          'Como o webmail funciona, o problema está no Outlook local. Checar isso é rápido e não coloca nenhum dado em risco.',
        ],
        [
          'Remover a conta do Outlook na hora.',
          'Pode haver rascunhos ou e-mails presos só no PC. Sempre teste ajustes reversíveis antes de recriar o perfil.',
        ],
        [
          'Avisar que o servidor de e-mail caiu para a empresa toda.',
          'O webmail atualizado já mostra que o servidor de e-mail está funcionando normal.',
        ],
      ],
    },
    {
      prompt:
        'Três computadores do mesmo setor passaram a dar erro 0x0000011b ao conectar na impressora compartilhada depois de uma atualização do Windows. O que fazer?',
      correct: 2,
      answers: [
        [
          'Alterar o Registro do Windows em cada PC por conta própria.',
          'Mexer em chaves de segurança de impressão (RPC/Spooler) sem autorização da TI quebra o padrão e abre brecha.',
        ],
        [
          'Desinstalar a atualização de segurança em todas as máquinas.',
          'Remover patch de segurança sem aprovação deixa a rede exposta.',
        ],
        [
          'Registrar o código 0x0000011b, o servidor de impressão e que afeta vários PCs, e encaminhar para o administrador.',
          'Quando o erro aparece em vários PCs ao mesmo tempo após update, o ajuste certo é centralizado no servidor ou na política da TI.',
        ],
      ],
    },
    {
      prompt:
        'Ao abrir um sistema interno em HTTPS, o navegador mostra aviso de certificado inválido. Qual é a conduta segura?',
      correct: 1,
      answers: [
        [
          'Clicar em “Avançar mesmo assim” para o usuário conseguir trabalhar.',
          'Pular aviso de certificado pode expor login e senha ou esconder uma conexão interceptada.',
        ],
        [
          'Conferir o endereço oficial, a data/hora do PC e se o alerta também aparece em outra máquina antes de acionar a TI.',
          'Relógio errado, proxy ou certificado vencido no servidor costumam causar esse alerta — e você investiga sem abrir brecha.',
        ],
        [
          'Desligar o antivírus do computador.',
          'Nunca desative a proteção corporativa para tentar contornar erro de certificado.',
        ],
      ],
    },
    {
      prompt:
        'Ao tentar abrir um site externo no PC da empresa, o navegador devolve erro HTTP 407 (Proxy Authentication Required). O que isso quer dizer?',
      correct: 0,
      answers: [
        [
          'O servidor proxy da empresa pediu autenticação de rede antes de liberar o acesso.',
          'O código 407 aponta direto para o proxy corporativo; confira o login de rede e a regra de acesso antes de culpar o site.',
        ],
        [
          'A placa de rede do PC queimou.',
          'Se chegou a responder HTTP 407, o computador está conversando normalmente com o proxy na rede.',
        ],
        [
          'O site foi apagado da internet.',
          'Página que não existe retorna 404, não 407.',
        ],
      ],
    },
  ],
  [
    {
      prompt:
        'O PC usa DHCP, apareceu com IP 169.254.x.x e registrou o evento 4199 no log. O que faz sentido registrar e encaminhar?',
      correct: 1,
      answers: [
        [
          'Que o servidor DHCP parou na empresa inteira.',
          'Um único PC sem IP não prova queda geral; outros setores podem estar funcionando normal.',
        ],
        [
          'Indício de conflito de IP ou falha na entrega do DHCP, pedindo análise das concessões pela equipe de rede.',
          'Junte horário, placa ativa e o evento 4199 para a equipe de rede cruzar nos logs do DHCP antes de cravar IP duplicado.',
        ],
        [
          'Colocar qualquer IP fixo manualmente para voltar a navegar.',
          'Chutar um IP fixo sem reserva pode derrubar outro equipamento ou impressora da rede.',
        ],
      ],
    },
    {
      prompt:
        'Um PC do domínio mostra “Falha na relação de confiança entre esta estação e o domínio primário”. Em outras máquinas o login funciona normal. Como agir?',
      correct: 2,
      answers: [
        [
          'Pedir uma senha nova para o usuário.',
          'O problema está na conta do computador no domínio, não na senha da pessoa — e nunca peça a senha dela.',
        ],
        [
          'Tirar o PC do domínio na hora para tentar resolver.',
          'Remover do domínio sem autorização pode travar o acesso local e exige credencial administrativa do AD.',
        ],
        [
          'Anotar o nome da máquina e o erro exato e encaminhar para a equipe de Active Directory.',
          'Só a equipe do domínio tem permissão para reparar a conta da estação e restabelecer o vínculo com segurança.',
        ],
      ],
    },
    {
      prompt:
        'O SSD está dando alerta crítico de saúde e falhas de leitura, mas o Windows ainda consegue ligar. Qual é a prioridade?',
      correct: 0,
      answers: [
        [
          'Parar o uso normal e acionar logo a equipe responsável para salvar os dados (backup).',
          'Quando o disco dá sinal de falha grave, proteger os arquivos vem antes de qualquer reparo ou teste.',
        ],
        [
          'Rodar um teste pesado de gravação para confirmar o defeito.',
          'Forçar leitura e gravação num SSD falhando pode terminar de travá-lo e impedir a recuperação dos arquivos.',
        ],
        [
          'Encerrar o chamado como resolvido porque o Windows ainda ligou.',
          'O PC ligar não significa que o disco está saudável; ele pode parar de vez a qualquer momento.',
        ],
      ],
    },
    {
      prompt:
        'Um notebook corporativo reiniciou após atualização de firmware e parou na tela azul do BitLocker pedindo a chave de recuperação. O que fazer?',
      correct: 1,
      answers: [
        [
          'Ficar mexendo em TPM e Secure Boot na BIOS até o Windows subir.',
          'Alterar ajustes de segurança na BIOS por tentativa e erro pode piorar o bloqueio sem resolver o pedido da chave.',
        ],
        [
          'Anotar patrimônio e os 8 primeiros dígitos do ID da chave e solicitar a recuperação pelo canal oficial após confirmar quem é o titular.',
          'A chave de recuperação fica guardada no AD ou Entra ID da empresa e libera o disco sem perder nenhum arquivo.',
        ],
        [
          'Formatar e reinstalar o Windows logo para liberar o notebook.',
          'Formatar apaga todos os arquivos locais do usuário sem necessidade, sendo que a chave existe na TI.',
        ],
      ],
    },
    {
      prompt:
        'Uma estação no domínio está com o relógio 12 minutos atrasado e começou a falhar no login único (SSO) e em sites HTTPS. O que corrigir primeiro?',
      correct: 0,
      answers: [
        [
          'Registrar a diferença de horário e acionar a correção do relógio/sincronização NTP com o domínio.',
          'O Kerberos normalmente só tolera até 5 minutos de diferença, e certificados HTTPS também falham com o relógio fora do horário.',
        ],
        [
          'Trocar a senha do usuário no Active Directory.',
          'Mesmo com a senha certa, o ticket Kerberos continua sendo recusado enquanto o relógio estiver fora de sincronia.',
        ],
        [
          'Apagar e recriar o perfil do usuário no Windows.',
          'Trocar o perfil não acerta o relógio do sistema, então os erros vão continuar iguais.',
        ],
      ],
    },
    {
      prompt:
        'Um notebook com Windows 11 não entra no Wi-Fi corporativo que filtra por endereço MAC. O MAC mostrado começa com 02:1A:2B…. O que checar?',
      correct: 1,
      answers: [
        [
          'Trocar a placa Wi-Fi achando que o endereço de fábrica veio corrompido.',
          'Prefixos como 02, 06, 0A ou 0E indicam endereço gerado localmente pelo sistema — não defeito físico na placa.',
        ],
        [
          'Ver se a opção “Endereços de hardware aleatórios” (privacidade de Wi-Fi) está ativada para essa rede.',
          'Quando essa opção está ligada, o Windows inventa outro MAC para o Wi-Fi e o filtro da empresa (MAC/NAC) bloqueia a entrada.',
        ],
        [
          'Trocar o DNS da placa para 8.8.8.8.',
          'O filtro por MAC barra o notebook antes mesmo de ele conectar no Wi-Fi ou pegar IP e DNS.',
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
  const answered = results.length > index
  const heading = useRef<HTMLHeadingElement>(null)
  const feedback = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (level < 0) return
    if (answered) feedback.current?.focus()
    else heading.current?.focus()
  }, [level, index, answered])

  const levelsHeading = useRef<HTMLHeadingElement>(null)

  function reset(n: number) {
    if (n < 0) levelsHeading.current?.focus()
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
      <h1 ref={levelsHeading} tabIndex={-1}>Treinamento</h1>
      <p className="hint">
        <GraduationCap /> Simulação prática · Nada aqui altera o computador nem gera chamado. A
        pontuação vale só para esta sessão.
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
            aria-hidden="true"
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
              <h2 ref={heading} tabIndex={-1}>{item.prompt}</h2>
              {item.answers.map(([answer, reason], i) => {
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
                      <p
                        data-state={state}
                        ref={i === results[index] ? feedback : undefined}
                        tabIndex={i === results[index] ? -1 : undefined}
                      >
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
              <h2 ref={heading} tabIndex={-1}>{Math.round((100 * score) / items.length)}% de aproveitamento</h2>
              <p>
                Você acertou {score} de {items.length} situações simuladas no nível {levels[level]}.
              </p>
              {items.map((c, j) => {
                const ok = results[j] === c.correct
                return (
                  <div className="entry" key={j}>
                    <div className="error-head">
                      <span className="small">Situação {j + 1}</span>
                      <span className="badge" data-state={ok ? 'ok' : 'wrong'}>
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
