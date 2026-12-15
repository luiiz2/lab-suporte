import type { VisualId } from '../visuals/types'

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
  answers: [option: string, feedback: string][]
  correct: number
  relatedFlowId?: string
}

export const trainingCases: TrainingCase[] = [
  // ===========================================================================
  // NÍVEL 0 — INICIANTE (16 casos)
  // ===========================================================================
  {
    id: 'ini-impressora-sem-papel',
    level: 0,
    category: 'Impressão',
    prompt: 'A impressora não imprime e o visor mostra “Sem papel”. O que você faz primeiro?',
    correct: 1,
    relatedFlowId: 'impressora',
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
    id: 'ini-monitor-sem-sinal',
    level: 0,
    category: 'Áudio e vídeo',
    prompt:
      'O monitor mostra “Sem sinal”, mas o menu interno dele abre normalmente. O PC está ligado. O que conferir primeiro?',
    correct: 0,
    relatedFlowId: 'video',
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
    id: 'ini-acesso-negado-tela',
    level: 0,
    category: 'Acesso e contas',
    prompt:
      'O usuário conseguiu entrar no sistema, mas uma tela específica mostra “Acesso negado”. Qual é o caminho certo?',
    correct: 2,
    relatedFlowId: 'login',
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
    id: 'ini-senha-no-papel',
    level: 0,
    category: 'Postura e segurança',
    prompt:
      'No atendimento presencial, o usuário anota a senha dele num papel e entrega para você testar o login. Como agir?',
    correct: 1,
    relatedFlowId: 'login',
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
    id: 'ini-som-hdmi-headset',
    level: 0,
    category: 'Áudio e vídeo',
    prompt:
      'O usuário ficou sem som na reunião logo depois de ligar um monitor HDMI, mesmo com o headset USB plugado. O que olhar primeiro?',
    correct: 0,
    relatedFlowId: 'som',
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
    id: 'ini-webcam-preta-teams',
    level: 0,
    category: 'Áudio e vídeo',
    prompt:
      'A webcam mostra imagem normal no app Câmera do Windows, mas fica toda preta no Microsoft Teams. Qual é o próximo passo?',
    correct: 2,
    relatedFlowId: 'reuniao',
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
  {
    id: 'ini-conectores-video-trava',
    level: 0,
    category: 'Áudio e vídeo',
    visual: 'hw-video-connectors',
    prompt:
      'Observe os conectores de vídeo no diagrama. Ao trocar um monitor de mesa, o cabo tem apenas UM canto chanfrado e não sai quando o usuário puxa. Qual é o conector e como removê-lo sem danificar a porta?',
    correct: 1,
    relatedFlowId: 'video',
    answers: [
      [
        'É um cabo HDMI travado por sujeira — basta puxar com mais firmeza para os lados até soltar.',
        'HDMI tem os dois cantos inferiores chanfrados e não tem trava. Balançar e puxar à força pode arrancar a porta da placa.',
      ],
      [
        'É um cabo DisplayPort — pressione o botão-trava no corpo do plugue antes de puxar reto.',
        'O DisplayPort tem apenas um canto chanfrado e uma trava mecânica; apertar a trava libera o encaixe sem danificar o conector.',
      ],
      [
        'É um cabo VGA — solte a trava girando o plugue em sentido anti-horário.',
        'O VGA tem formato trapezoidal azul com 15 pinos e dois parafusos laterais, nunca deve ser girado.',
      ],
    ],
  },
  {
    id: 'ini-portas-usbc-carregador',
    level: 0,
    category: 'Equipamentos',
    visual: 'hw-usb-power-ports',
    prompt:
      'Com base no diagrama de portas, o usuário conectou a dock USB-C (energia + monitor) em uma porta USB-C lateral que tem apenas o ícone simples de tridente USB. A dock não carrega o notebook nem envia vídeo. O que fazer?',
    correct: 2,
    relatedFlowId: 'usbc',
    answers: [
      [
        'Trocar a dock imediatamente, porque toda porta USB-C tem obrigatoriamente vídeo e carregamento.',
        'O formato físico USB-C é igual, mas os recursos variam por porta: algumas aceitam apenas transferência de dados.',
      ],
      [
        'Reinstalar o Windows para ativar a função de carregamento na porta USB-C.',
        'Suporte a Power Delivery (PD) e vídeo (DP Alt Mode/Thunderbolt) depende do hardware da porta, não de formatação.',
      ],
      [
        'Testar a dock na porta USB-C marcada com ícone de raio (Thunderbolt) ou bateria/PD/DP.',
        'Mover o cabo para a porta USB-C com suporte a energia e vídeo resolve rápido sem trocar equipamento bom.',
      ],
    ],
  },
  {
    id: 'ini-leds-diagnostico-caps',
    level: 0,
    category: 'Equipamentos',
    visual: 'hw-status-leds',
    prompt:
      'Olhando os sinais externos do diagrama, o notebook está com a tela apagada, o LED Power pisca devagar e a luz do monitor externo está acesa. O usuário quer segurar o botão ligar por 10 segundos. Como orientar?',
    correct: 0,
    relatedFlowId: 'energia',
    answers: [
      [
        'Explicar que o LED Power piscando devagar indica suspensão (Sleep) e dar apenas um toque curto no botão ou em uma tecla antes de desligar à força.',
        'Acordar o equipamento da suspensão evita perda de arquivos abertos; a luz do monitor sozinha também não prova se o PC está ativo.',
      ],
      [
        'Desligar à força imediatamente, pois tela preta com monitor aceso sempre significa sistema travado.',
        'Segurar o botão ligar derruba a sessão sem salvar documentos quando a máquina pode estar apenas suspensa.',
      ],
      [
        'Abrir a tampa traseira para desconectar a bateria antes de testar o teclado.',
        'Nunca parta para intervenção física sem antes verificar estado de suspensão, Caps Lock e vídeo.',
      ],
    ],
  },
  {
    id: 'ini-atolamento-fusor-impressora',
    level: 0,
    category: 'Impressão',
    visual: 'hw-printer-sensors-rollers',
    prompt:
      'Veja o diagrama interno da impressora laser. Uma folha atolou perto da tampa traseira, ao lado do ícone de alta temperatura (unidade fusora). Qual é o procedimento seguro?',
    correct: 1,
    relatedFlowId: 'atolamento',
    answers: [
      [
        'Usar uma chave de fenda ou pinça metálica para puxar o papel rapidamente enquanto a impressora está ligada.',
        'Objetos metálicos arranham o cilindro/fusor e oferecem risco elétrico e de queimadura grave.',
      ],
      [
        'Desligar a impressora, aguardar a área do fusor esfriar, puxar o papel devagar no sentido de saída e conferir as guias da bandeja.',
        'Esperar esfriar protege contra queimaduras, puxar suavemente evita rasgar restos dentro do mecanismo e ajustar as guias previne novo atolamento.',
      ],
      [
        'Enviar outra página de teste para que a nova folha empurre a folha presa para fora.',
        'Mandar novas impressões com folha atolada só acumula mais papel dentro dos roletes e pode quebrar o mecanismo.',
      ],
    ],
  },
  {
    id: 'ini-excel-arquivo-em-uso',
    level: 0,
    category: 'Aplicativos',
    prompt:
      'Uma planilha compartilhada na pasta do setor abre com o aviso “Arquivo em uso por outro usuário — Somente leitura”. O usuário pede para você reiniciar o servidor de arquivos para liberar a edição. O que fazer?',
    correct: 0,
    relatedFlowId: 'arquivoemuso',
    answers: [
      [
        'Conferir quem aparece como bloqueando o arquivo (ou se o Painel de Visualização do Explorador segurou a planilha) e alinhar com o colega antes de editar.',
        'Reiniciar o servidor derruba toda a empresa e pode corromper o trabalho salvo de quem está editando a planilha.',
      ],
      [
        'Renomear a pasta do setor inteiro para forçar a liberação do bloqueio.',
        'Renomear pastas compartilhadas quebra atalhos, vínculos de planilhas e derruba o trabalho de toda a equipe.',
      ],
      [
        'Pedir para o usuário salvar uma cópia com nome parecido na Área de Trabalho e apagar o original da rede depois.',
        'Substituir o original sem alinhar apaga as alterações que o outro colega estava fazendo.',
      ],
    ],
  },
  {
    id: 'ini-preservar-trabalho-explorer',
    level: 0,
    category: 'Sistema',
    prompt:
      'A barra de tarefas do Windows congelou e o Menu Iniciar não abre, mas o usuário está com uma planilha importante aberta no Excel sem salvar. Qual é a melhor ação imediata?',
    correct: 2,
    relatedFlowId: 'explorer',
    answers: [
      [
        'Segurar o botão ligar do computador por 5 segundos para destravar rápido.',
        'Desligamento forçado faz o usuário perder toda alteração não salva e pode corromper arquivos abertos.',
      ],
      [
        'Encerrar o processo do Excel no Gerenciador de Tarefas para aliviar a memória.',
        'O travamento está na interface do Windows (Explorer), não no Excel — matar o Excel descarta a planilha aberta.',
      ],
      [
        'Orientar o usuário a salvar a planilha (Ctrl + S) e reiniciar apenas o processo “Windows Explorer” pelo Gerenciador de Tarefas.',
        'Garantir o salvamento primeiro e reiniciar só o explorer.exe devolve a barra de tarefas sem fechar o trabalho aberto.',
      ],
    ],
  },
  {
    id: 'ini-rede-cabo-ipconfig-desconectado',
    level: 0,
    category: 'Rede e VPN',
    prompt:
      'O desktop do setor financeiro ficou sem acesso à rede cabeada. Você rodou `ipconfig` e obteve a saída abaixo. Qual deve ser o primeiro passo?',
    snippet: `C:\\> ipconfig

Configuração de IP do Windows

Adaptador Ethernet Ethernet:
   Estado da mídia. . . . . . . . . . . . . : mídia desconectada
   Sufixo DNS específico de conexão. . . . . :`,
    correct: 1,
    relatedFlowId: 'ponto',
    answers: [
      [
        'Limpar o cache DNS com `ipconfig /flushdns` e trocar os servidores DNS manualmente.',
        'Com “mídia desconectada” não há sequer enlace físico na placa de rede; ajustar DNS não traz o link de volta.',
      ],
      [
        'Inspecionar fisicamente o cabo RJ-45, a trava do conector, os LEDs da placa e testar outro patch cord ou ponto de parede.',
        '“Mídia desconectada” aponta falha na camada física (cabo solto/rompido, tomada de parede sem sinal ou porta desativada).',
      ],
      [
        'Reinstalar o navegador de internet para restaurar o acesso aos sites.',
        'O navegador depende da conexão do sistema; se o adaptador está sem link físico, trocar o navegador não resolve.',
      ],
    ],
  },
  {
    id: 'ini-rede-fisica-etiqueta-ponto',
    level: 0,
    category: 'Rede e VPN',
    visual: 'hw-network-physical',
    prompt:
      'Observando os componentes físicos de rede no diagrama, você já testou o desktop com outro patch cord sabidamente bom na tomada de parede identificada como `PT-14`, mas os LEDs da porta RJ-45 continuam apagados. Como prosseguir?',
    correct: 0,
    relatedFlowId: 'ponto',
    answers: [
      [
        'Registrar o código da tomada (`PT-14`), o patrimônio da máquina e o teste com outro cabo, e encaminhar à equipe de Infraestrutura/Redes.',
        'A etiqueta da tomada permite à equipe de Redes localizar rapidamente a porta correspondente no patch panel e no switch.',
      ],
      [
        'Abrir o rack do andar e trocar o cabo do patch panel de porta no switch por conta própria.',
        'Mexer em cabeamento e portas de switch sem autorização pode derrubar VLANs, telefonia ou outros setores.',
      ],
      [
        'Configurar um endereço IP fixo na placa de rede para forçar o LED a acender.',
        'LED de link apagado indica ausência de sinal físico na tomada ou porta desabilitada no switch; IP fixo não gera enlace físico.',
      ],
    ],
  },
  {
    id: 'ini-notebook-base-calor-pinhole',
    level: 0,
    category: 'Equipamentos',
    visual: 'hw-laptop-bottom-ports',
    prompt:
      'Observe a base do notebook no diagrama. O usuário trabalha horas com o equipamento apoiado sobre uma almofada e reclama de ventoinha no máximo, lentidão súbita e desligamentos. Qual orientação e cuidado fazem sentido?',
    correct: 2,
    relatedFlowId: 'calor',
    answers: [
      [
        'Inserir um clipe no pinhole de reset da base com o carregador plugado para esfriar o processador.',
        'O pinhole desconecta a bateria em travamentos elétricos (sempre sem carregador e com procedimento); ele não resolve superaquecimento.',
      ],
      [
        'Instalar um programa de limpeza de memória para reduzir a temperatura da CPU.',
        'O aquecimento é físico por obstrução de fluxo de ar nas entradas da base, não por excesso de arquivos temporários.',
      ],
      [
        'Orientar o uso em superfície rígida com as entradas/saídas de ar livres, verificar acúmulo de poeira e anotar o Serial/Service Tag da base se precisar de manutenção.',
        'Superfícies macias bloqueiam a admissão inferior de ar e causam thermal throttling; se o aquecimento persistir em mesa plana, o Service Tag agiliza o atendimento N2.',
      ],
    ],
  },
  {
    id: 'ini-postura-uac-software-nao-homologado',
    level: 0,
    category: 'Postura e segurança',
    prompt:
      'Um usuário baixou um “conversor de PDF gratuito” de um site desconhecido e pede para você digitar sua credencial de administrador na tela do UAC “só rapidinho”. Qual é a conduta correta?',
    correct: 1,
    relatedFlowId: 'uac',
    answers: [
      [
        'Digitar a senha de administrador só dessa vez para resolver rápido e aumentar a satisfação do usuário.',
        'Instalar executáveis externos sem homologação pode introduzir adware, malware ou violar licenciamento corporativo.',
      ],
      [
        'Não autorizar a instalação, explicar o risco de segurança e orientar o uso do catálogo oficial (Portal da Empresa) ou abertura de pedido de homologação.',
        'O UAC existe justamente para barrar softwares não aprovados; oferecer a alternativa homologada mantém segurança e produtividade.',
      ],
      [
        'Desativar o UAC no computador do usuário para que ele não precise chamar o suporte de novo.',
        'Desligar o controle de conta de usuário reduz drasticamente a proteção da estação contra ameaças.',
      ],
    ],
  },

  // ===========================================================================
  // NÍVEL 1 — INTERMEDIÁRIO (16 casos)
  // ===========================================================================
  {
    id: 'int-ping-gateway-firewall',
    level: 1,
    category: 'Rede e VPN',
    prompt:
      'O gateway não respondeu ao ping, mas o portal interno da empresa abre normalmente. O que dá para concluir?',
    correct: 2,
    relatedFlowId: 'rede',
    answers: [
      [
        'O cabo de rede está rompido.',
        'Se o portal abriu, tem rede passando pelo cabo normalmente.',
      ],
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
    id: 'int-disco-100-espaco-livre',
    level: 1,
    category: 'Sistema',
    prompt:
      'O Gerenciador de Tarefas mostra Disco em 100%, mas a unidade C: ainda tem 80 GB livres. O que conferir?',
    correct: 1,
    relatedFlowId: 'lento',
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
    id: 'int-outlook-vs-webmail',
    level: 1,
    category: 'Aplicativos',
    prompt:
      'Os e-mails novos chegam no webmail pelo navegador, mas a Caixa de Entrada do Outlook instalado no PC parou de atualizar. O que testar primeiro?',
    correct: 0,
    relatedFlowId: 'email',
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
    id: 'int-impressora-0x0000011b',
    level: 1,
    category: 'Impressão',
    prompt:
      'Três computadores do mesmo setor passaram a dar erro 0x0000011b ao conectar na impressora compartilhada depois de uma atualização do Windows. O que fazer?',
    correct: 2,
    relatedFlowId: 'compartilhada',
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
    id: 'int-certificado-https',
    level: 1,
    category: 'Postura e segurança',
    prompt:
      'Ao abrir um sistema interno em HTTPS, o navegador mostra aviso de certificado inválido. Qual é a conduta segura?',
    correct: 1,
    relatedFlowId: 'certificado',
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
    id: 'int-http-407-proxy',
    level: 1,
    category: 'Rede e VPN',
    prompt:
      'Ao tentar abrir um site externo no PC da empresa, o navegador devolve erro HTTP 407 (Proxy Authentication Required). O que isso quer dizer?',
    correct: 0,
    relatedFlowId: 'proxy',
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
  {
    id: 'int-ping-perda-latencia',
    level: 1,
    category: 'Rede e VPN',
    prompt:
      'O usuário reclama que o Teams corta a voz e o sistema trava na sala de reunião via Wi-Fi. Um colega no cabo trabalha normal. Analise a saída do `ping` para o gateway local:',
    snippet: `C:\\> ping 10.20.10.1 -n 8
Resposta de 10.20.10.1: bytes=32 tempo=218ms TTL=64
Esgotado o tempo limite do pedido.
Resposta de 10.20.10.1: bytes=32 tempo=342ms TTL=64
Esgotado o tempo limite do pedido.
Estatísticas do Ping para 10.20.10.1:
    Pacotes: Enviados = 8, Recebidos = 6, Perdidos = 2 (25% de perda)
    Mínimo = 18ms, Máximo = 342ms, Média = 179ms`,
    correct: 0,
    relatedFlowId: 'wifisinal',
    answers: [
      [
        'Há perda de pacotes (25%) e picos altos de latência já no primeiro salto local — investigar sinal Wi-Fi, banda/roaming ou testar no cabo antes de culpar o Teams.',
        'Latência acima de 200 ms e perda de pacotes até o próprio gateway indicam link sem fio degradado ou interferência na sala.',
      ],
      [
        'O servidor do Microsoft Teams está fora do ar na nuvem.',
        'O teste nem saiu da rede interna (foi até o gateway 10.20.10.1), então a instabilidade já acontece no Wi-Fi local.',
      ],
      [
        'O resultado está ótimo porque 6 de 8 pacotes voltaram.',
        'Para chamadas em tempo real (voz e vídeo), 25% de perda e picos acima de 300 ms na rede local derrubam completamente a qualidade.',
      ],
    ],
  },
  {
    id: 'int-nslookup-dns-externo',
    level: 1,
    category: 'Rede e VPN',
    prompt:
      'A estação navega normalmente em sites públicos, mas não abre `intranet.empresa.local`. Ao rodar `nslookup`, aparece o resultado abaixo. O que esse retorno denuncia?',
    snippet: `C:\\> nslookup intranet.empresa.local
Servidor:  dns.google
Address:  8.8.8.8

*** dns.google não encontrou intranet.empresa.local: Non-existent domain`,
    correct: 1,
    relatedFlowId: 'dns',
    answers: [
      [
        'O servidor da intranet queimou e foi desligado.',
        'Um DNS público externo não conhece nomes internos `.local`; o erro veio antes mesmo de tentar falar com o servidor.',
      ],
      [
        'O computador está consultando um DNS público (8.8.8.8) em vez do DNS corporativo interno — confira se o DNS da placa está fixo ou se a VPN não empurrou o DNS da empresa.',
        'Nomes internos só são resolvidos pelo servidor DNS do domínio; trocar para DNS automático (DHCP/VPN) costuma restaurar a resolução.',
      ],
      [
        'O certificado HTTPS da intranet venceu.',
        '`Non-existent domain` no `nslookup` é falha de resolução de nome (DNS), anterior a qualquer validação de certificado TLS.',
      ],
    ],
  },
  {
    id: 'int-hw-ram-chanfro-esd',
    level: 1,
    category: 'Equipamentos',
    visual: 'hw-ram-modules',
    prompt:
      'Com base no diagrama de módulos de memória RAM, uma estação apresenta telas azuis `MEMORY_MANAGEMENT` e reconhece só 8 GB de 16 GB. Na inspeção autorizada em bancada, o módulo reserva tem o chanfro deslocado em relação ao slot da placa-mãe. Como agir?',
    correct: 2,
    relatedFlowId: 'ram',
    answers: [
      [
        'Pressionar com força nos dois lados até as travas fecharem, pois DDR4 e DDR5 têm o mesmo tamanho externo.',
        'O chanfro desalinhado indica geração diferente (ex.: DDR4 vs. DDR5); forçar quebra o slot e pode causar curto na placa-mãe.',
      ],
      [
        'Limpar os contatos dourados diretamente com os dedos para remover estática e testar com o PC em modo de suspensão.',
        'Jamais mexa em hardware interno com energia ligada nem toque nos contatos dourados; use proteção ESD e segure apenas pelas bordas.',
      ],
      [
        'Não forçar o encaixe, manter o PC fora da tomada com cuidados ESD segurando pelas bordas, confirmar o padrão exato (DIMM/SO-DIMM e geração DDR) no manual e solicitar o módulo compatível.',
        'O chanfro guia existe para impedir incompatibilidade elétrica entre gerações DDR; validar especificação antes evita dano permanente.',
      ],
    ],
  },
  {
    id: 'int-carregador-potencia-fonte',
    level: 1,
    category: 'Equipamentos',
    visual: 'hw-power-supply-cables',
    prompt:
      'Veja a etiqueta de potência no diagrama. Um notebook corporativo pede fonte de 65W (`20V ⎓ 3,25A`), mas o usuário está usando um carregador USB-C de celular marcado `15V ⎓ 2A` e reclama de aviso “Carregador lento” e PC arrastado na tomada. O que explica isso?',
    correct: 0,
    relatedFlowId: 'bateria',
    answers: [
      [
        'Multiplicando tensão por corrente (`15V × 2A = 30W`), o carregador entrega menos da metade da potência exigida, fazendo o notebook reduzir desempenho e carregar devagar.',
        'Conferir `Volts × Amperes = Watts` na etiqueta evita condenar a bateria ou a placa-mãe quando a causa é um carregador subdimensionado.',
      ],
      [
        'A bateria do notebook estufou e precisa ser trocada na hora, pois qualquer cabo USB-C entrega 65W.',
        'O conector USB-C sozinho não garante 65W; a potência máxima depende da especificação da fonte e do cabo.',
      ],
      [
        'É um defeito no Windows Update que reduziu a velocidade do processador.',
        'Notebooks corporativos entram em modo de potência reduzida quando detectam carregador abaixo da wattage homologada.',
      ],
    ],
  },
  {
    id: 'int-perfil-temporario-dados',
    level: 1,
    category: 'Acesso e contas',
    prompt:
      'Ao entrar no Windows, o usuário vê a Área de Trabalho vazia e o alerta “Não é possível entrar na sua conta” (perfil temporário em `C:\\Users\\TEMP`). Ele começa a baixar arquivos novos na tela para continuar trabalhando. O que você orienta imediatamente?',
    correct: 2,
    relatedFlowId: 'perfiltemp',
    answers: [
      [
        'Deixar ele trabalhar na Área de Trabalho atual e só corrigir o perfil no fim do mês.',
        'Tudo que for salvo dentro de um perfil temporário é apagado automaticamente pelo Windows ao fazer logoff ou reiniciar.',
      ],
      [
        'Apagar a pasta antiga `C:\\Users\\<usuario>` para o Windows criar uma nova do zero.',
        'A pasta original normalmente ainda guarda os arquivos do usuário; apagá-la causa perda irreversível de dados.',
      ],
      [
        'Interromper o salvamento local no perfil temporário, tranquilizá-lo conferindo se os arquivos originais seguem em `C:\\Users\\<usuario>` e seguir o fluxo de recuperação/escalonamento do perfil.',
        'Preservar dados é prioridade máxima: evitar gravação em `TEMP` impede perda silenciosa no próximo reinício.',
      ],
    ],
  },
  {
    id: 'int-hw-storage-m2-chaves',
    level: 1,
    category: 'Equipamentos',
    visual: 'hw-storage-drives',
    prompt:
      'Observe os formatos de armazenamento no diagrama. Você precisa solicitar reposição de SSD para um notebook corporativo cujo slot M.2 aceita apenas PCIe NVMe (chave M, um corte), mas o estoque enviou um módulo M.2 com dois cortes (chave B+M, SATA). Qual é a decisão correta?',
    correct: 0,
    relatedFlowId: 'disco',
    answers: [
      [
        'Conferir a especificação do equipamento, rejeitar a peça incompatível e solicitar um SSD M.2 NVMe (chave M) homologado.',
        'Diferenciar M.2 SATA (chave B+M, dois cortes) de M.2 NVMe (chave M, um corte) evita retrabalho, devolução e parada prolongada do usuário.',
      ],
      [
        'Instalar mesmo assim porque todo módulo M.2 funciona em qualquer slot M.2 independentemente da chave.',
        'Nem todo slot M.2 NVMe suporta barramento SATA; instalar um módulo incompatível faz o disco não ser detectado na BIOS.',
      ],
      [
        'Cortar a trava do slot M.2 da placa-mãe para adaptar o conector.',
        'Modificar fisicamente a placa-mãe destrói o equipamento, anula garantia e oferece risco de curto-circuito.',
      ],
    ],
  },
  {
    id: 'int-onedrive-caminho-longo',
    level: 1,
    category: 'Aplicativos',
    prompt:
      'O OneDrive exibe X vermelho em uma biblioteca sincronizada do SharePoint, apontando falha apenas em alguns arquivos dentro de 7 subpastas com nomes muito extensos e caracteres especiais. Qual é a conduta certa?',
    correct: 1,
    relatedFlowId: 'sharepoint',
    answers: [
      [
        'Desvincular a conta do OneDrive e apagar toda a pasta local imediatamente.',
        'Remover a pasta local antes de verificar itens pendentes pode apagar arquivos que ainda não subiram para a nuvem.',
      ],
      [
        'Abrir o detalhamento do erro no ícone do OneDrive e alinhar com o usuário para encurtar nomes/subpastas e remover caracteres inválidos.',
        'Caminhos muito longos e caracteres proibidos travam a sincronização de arquivos específicos; ajustar os nomes resolve sem pôr dados em risco.',
      ],
      [
        'Trocar o navegador padrão do Windows de Edge para Chrome.',
        'O limite de caminho e caracteres inválidos é do cliente de sincronização/SharePoint, independente do navegador padrão.',
      ],
    ],
  },
  {
    id: 'int-headset-eco-microfonia',
    level: 1,
    category: 'Áudio e vídeo',
    prompt:
      'Dois colegas estão sentados lado a lado na mesma sala de reunião, ambos conectados na mesma chamada do Teams pelos notebooks com microfone e alto-falante ligados, gerando apito agudo e eco forte. Como resolver rápido?',
    correct: 2,
    relatedFlowId: 'eco',
    answers: [
      [
        'Aumentar o volume do alto-falante dos dois notebooks para abafar o eco.',
        'Aumentar o volume amplifica o retorno acústico entre microfone e caixa de som, piorando a microfonia.',
      ],
      [
        'Reinstalar o driver de áudio nos dois equipamentos durante a reunião.',
        'Não há defeito de driver: o som de um notebook está sendo captado pelo microfone do outro em loop.',
      ],
      [
        'Deixar apenas um equipamento com microfone e alto-falante ativos na sala (silenciando microfone e saída de som no segundo notebook) ou usar headsets individuais.',
        'Cortar o loop acústico elimina eco e microfonia imediatamente sem derrubar a reunião.',
      ],
    ],
  },
  {
    id: 'int-spooler-parou-fila',
    level: 1,
    category: 'Impressão',
    prompt:
      'Todas as impressoras sumiram da lista do Windows em um PC e o diálogo de impressão informa que o serviço de spooler não está ativo. Você conferiu no PowerShell e viu o retorno abaixo. Qual é a ação adequada?',
    snippet: `PS C:\\> Get-Service -Name Spooler

Status   Name               DisplayName
------   ----               -----------
Stopped  Spooler            Spooler de Impressão`,
    correct: 0,
    relatedFlowId: 'spooler',
    answers: [
      [
        'Verificar o Visualizador de Eventos para ver se um trabalho ou driver corrompido derrubou o serviço, iniciar o Spooler (com procedimento autorizado) e monitorar se volta a cair.',
        'Um job corrompido na fila local ou driver problemático costuma derrubar o Spooler; investigar a causa evita que o serviço pare de novo minutos depois.',
      ],
      [
        'Reinstalar fisicamente todas as impressoras do andar porque elas foram apagadas do servidor.',
        'Quando o serviço local `Spooler` para, o Windows apenas deixa de listar as impressoras até o serviço voltar a rodar.',
      ],
      [
        'Trocar o cabo de rede do computador porque a placa Ethernet desligou o Spooler.',
        'O serviço de Spooler de Impressão é do Windows e funciona mesmo sem cabo de rede para filas locais.',
      ],
    ],
  },
  {
    id: 'int-defender-alerta-phishing',
    level: 1,
    category: 'Postura e segurança',
    prompt:
      'O usuário baixou um anexo `.zip` de um e-mail “Nota Fiscal Urgente” e o antivírus corporativo (Defender/EDR) moveu o arquivo para a quarentena. Ele insiste para você “colocar na lista de exclusões” para abrir logo. Como agir?',
    correct: 1,
    relatedFlowId: 'defender',
    answers: [
      [
        'Restaurar o arquivo da quarentena e adicionar a pasta Downloads nas exclusões do antivírus.',
        'Criar exclusão na pasta Downloads ou liberar um anexo suspeito pode disparar ransomware ou roubo de credenciais na rede.',
      ],
      [
        'Manter o arquivo em quarentena, não desativar proteções, coletar os dados do alerta e do remetente e encaminhar para a equipe de Segurança/N2 validar.',
        'Anexos compactados de e-mails urgentes são vetor clássico de phishing/malware; só Segurança pode validar falso positivo com segurança.',
      ],
      [
        'Pedir para o usuário encaminhar o arquivo suspeito para o e-mail pessoal dele para abrir no celular.',
        'Movimentar possível malware para outros canais espalha o risco e viola a política de segurança da informação.',
      ],
    ],
  },

  // ===========================================================================
  // NÍVEL 2 — AVANÇADO (16 casos)
  // ===========================================================================
  {
    id: 'ava-apipa-evento-4199',
    level: 2,
    category: 'Rede e VPN',
    prompt:
      'O PC usa DHCP, apareceu com IP 169.254.x.x e registrou o evento 4199 no log. O que faz sentido registrar e encaminhar?',
    correct: 1,
    relatedFlowId: 'ip',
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
    id: 'ava-relacao-confianca-ad',
    level: 2,
    category: 'Acesso e contas',
    prompt:
      'Um PC do domínio mostra “Falha na relação de confiança entre esta estação e o domínio primário”. Em outras máquinas o login funciona normal. Como agir?',
    correct: 2,
    relatedFlowId: 'dominio',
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
    id: 'ava-ssd-alerta-critico',
    level: 2,
    category: 'Equipamentos',
    prompt:
      'O SSD está dando alerta crítico de saúde e falhas de leitura, mas o Windows ainda consegue ligar. Qual é a prioridade?',
    correct: 0,
    relatedFlowId: 'disco',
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
    id: 'ava-bitlocker-firmware',
    level: 2,
    category: 'Acesso e contas',
    prompt:
      'Um notebook corporativo reiniciou após atualização de firmware e parou na tela azul do BitLocker pedindo a chave de recuperação. O que fazer?',
    correct: 1,
    relatedFlowId: 'bitlocker',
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
    id: 'ava-relogio-kerberos-ntp',
    level: 2,
    category: 'Sistema',
    prompt:
      'Uma estação no domínio está com o relógio 12 minutos atrasado e começou a falhar no login único (SSO) e em sites HTTPS. O que corrigir primeiro?',
    correct: 0,
    relatedFlowId: 'relogio',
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
    id: 'ava-mac-aleatorio-win11',
    level: 2,
    category: 'Rede e VPN',
    prompt:
      'Um notebook com Windows 11 não entra no Wi-Fi corporativo que filtra por endereço MAC. O MAC mostrado começa com 02:1A:2B…. O que checar?',
    correct: 1,
    relatedFlowId: 'macnac',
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
  {
    id: 'ava-dsregcmd-prt-ausente',
    level: 2,
    category: 'Acesso e contas',
    prompt:
      'Teams, OneDrive e Outlook passaram a pedir senha repetidamente e falhar no SSO em um notebook corporativo. Você executou `dsregcmd /status` e observou o trecho abaixo. Qual é a leitura correta?',
    snippet: `C:\\> dsregcmd /status
+----------------------------------------------------------------------+
| Device State                                                         |
+----------------------------------------------------------------------+
             AzureAdJoined : YES
              DomainJoined : YES
+----------------------------------------------------------------------+
| SSO State                                                            |
+----------------------------------------------------------------------+
                AzureAdPrt : NO
          EnterprisePrt    : NO`,
    correct: 2,
    relatedFlowId: 'entraid',
    answers: [
      [
        'O equipamento não está ingressado no Entra ID nem no domínio, exigindo formatação imediata.',
        '`AzureAdJoined : YES` e `DomainJoined : YES` mostram que a estação está em ingresso híbrido; o problema está no token SSO.',
      ],
      [
        'O pacote Office está sem licença e precisa ser desinstalado e instalado novamente.',
        'A falha é na obtenção do Primary Refresh Token (`AzureAdPrt : NO`), que afeta todos os apps Microsoft 365 ao mesmo tempo.',
      ],
      [
        'A estação está em ingresso híbrido, mas sem Primary Refresh Token (`AzureAdPrt : NO`) — validar conectividade/relógio, reconectar a conta corporativa e, se persistir, escalar com o log completo do `dsregcmd`.',
        'Sem PRT o SSO não renova sessões; levar a saída de `dsregcmd /status` e códigos de erro do broker acelera muito o diagnóstico no N2/Identidade.',
      ],
    ],
  },
  {
    id: 'ava-tnc-rdp-porta-bloqueada',
    level: 2,
    category: 'Rede e VPN',
    prompt:
      'Em home office com VPN ativa, o usuário não consegue abrir a Área de Trabalho Remota (`mstsc`) no servidor `srv-fin02.empresa.local`. Como o ping responde, ele insiste que “o RDP do Windows estragou”. Veja a saída do `Test-NetConnection`:',
    snippet: `PS C:\\> Test-NetConnection -ComputerName srv-fin02.empresa.local -Port 3389

ComputerName     : srv-fin02.empresa.local
RemoteAddress    : 10.40.2.18
RemotePort       : 3389
InterfaceAlias   : FortiSSL
PingSucceeded    : True
TcpTestSucceeded : False`,
    correct: 0,
    relatedFlowId: 'rdp',
    answers: [
      [
        'DNS e rota pela VPN funcionaram (`PingSucceeded : True`), mas a porta TCP 3389 não respondeu — escalar com essa evidência para checar regra de firewall/VPN ou serviço RDP no servidor.',
        'O `Test-NetConnection` prova que o nome resolveu para `10.40.2.18` e há alcance até o host, isolando o bloqueio especificamente na porta 3389.',
      ],
      [
        'O DNS interno caiu porque `TcpTestSucceeded` deu `False`.',
        'O DNS funcionou perfeitamente: traduziu `srv-fin02.empresa.local` para `10.40.2.18`.',
      ],
      [
        'A placa de rede do notebook está com defeito e precisa ser trocada.',
        'O tráfego saiu pela interface da VPN (`FortiSSL`) e o servidor até respondeu ao ping; o bloqueio é na camada de transporte/serviço (TCP 3389).',
      ],
    ],
  },
  {
    id: 'ava-get-physicaldisk-predictive',
    level: 2,
    category: 'Equipamentos',
    prompt:
      'Durante uma investigação de travamentos intermitentes sem aviso visual do Windows, você rodou `Get-PhysicalDisk` no PowerShell. Como interpretar e agir diante desse retorno?',
    snippet: `PS C:\\> Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus

FriendlyName            MediaType HealthStatus OperationalStatus
------------            --------- ------------ -----------------
NVMe KBG40ZNS512G KIOX  SSD       Warning      Predictive Failure`,
    correct: 2,
    relatedFlowId: 'disco',
    answers: [
      [
        'Rodar `chkdsk /f /r` e desfragmentar o SSD para apagar os setores ruins e normalizar o status.',
        'Leituras e gravações intensas (`chkdsk /r` ou desfragmentação) aceleram a morte de um SSD com falha preditiva e aumentam o risco de perda de dados.',
      ],
      [
        'Ignorar o aviso porque `Warning` não é `Unhealthy` e liberar a máquina para uso normal.',
        '`Predictive Failure` vem dos indicadores SMART do próprio SSD avisando que a falha iminente já começou.',
      ],
      [
        'Tratar como falha física iminente: registrar o serial/patrimônio com o print do comando, priorizar backup imediato dos dados do usuário e abrir substituição do SSD.',
        'Detectar `Predictive Failure` antes da parada total permite salvar o trabalho do usuário e planejar a troca sem perda.',
      ],
    ],
  },
  {
    id: 'ava-get-winevent-app-crash',
    level: 2,
    category: 'Aplicativos',
    prompt:
      'O Excel fecha sozinho sempre que o usuário abre planilhas financeiras. Você consultou o log de Aplicativo com `Get-WinEvent` e encontrou este registro repetido. Qual é o próximo passo mais técnico?',
    snippet: `PS C:\\> Get-WinEvent -LogName Application -MaxEvents 1 | Format-List Id,ProviderName,Message
Id           : 1000
ProviderName : Application Error
Message      : Nome do aplicativo com falha: EXCEL.EXE, versão: 16.0.17928.20114
               Nome do módulo com falha: ERPAddin_x64.dll, código de exceção: 0xc0000005`,
    correct: 1,
    relatedFlowId: 'excel',
    answers: [
      [
        'Formatar o Windows imediatamente porque o código `0xc0000005` sempre significa placa-mãe queimada.',
        'Aqui a exceção de acesso ocorreu dentro de uma DLL específica de suplemento (`ERPAddin_x64.dll`), não indicando defeito de placa-mãe.',
      ],
      [
        'Testar o Excel em Modo de Segurança (`excel /safe`) para confirmar se o suplemento `ERPAddin_x64.dll` é o causador e escalar ao time do ERP/Apps com o evento 1000 anexado.',
        'O Event ID 1000 aponta diretamente o módulo com falha (`ERPAddin_x64.dll`); isolar em modo seguro evita reinstalar o Office ou o Windows à toa.',
      ],
      [
        'Apagar manualmente todas as DLLs da pasta `System32` para limpar o erro.',
        'Remover arquivos de sistema ou DLLs sem critério quebra o Windows e não resolve incompatibilidade de suplemento.',
      ],
    ],
  },
  {
    id: 'ava-whoami-groups-pasta-smb',
    level: 2,
    category: 'Acesso e contas',
    prompt:
      'A gestão de acessos avisou há 10 minutos que incluiu o usuário no grupo `CORP\\GG_Financeiro_Escrita`, mas ele continua recebendo “Acesso negado” ao salvar em `\\\\srv-arq\\Financeiro`. Observe a saída de `whoami /groups`:',
    snippet: `C:\\> whoami /groups | findstr /i Financeiro
CORP\\GG_Financeiro_Leitura   Alias   S-1-5-21-...-4102   Grupo habilitado`,
    correct: 0,
    relatedFlowId: 'pasta',
    answers: [
      [
        'O token da sessão atual ainda não contém o grupo `GG_Financeiro_Escrita` — orientar o usuário a salvar arquivos abertos, fazer logoff/logon (com alcance ao domínio/VPN) e revalidar `whoami /groups` antes de reabrir chamado de permissão.',
        'Novos grupos do Active Directory só entram no token Kerberos após novo logon ou renovação de ticket; sem aparecer no `whoami /groups`, o servidor SMB continua vendo apenas leitura.',
      ],
      [
        'Desmapear todas as unidades de rede e trocar a letra `F:` para `Z:`.',
        'A permissão é avaliada pelo token do usuário no servidor SMB, independentemente da letra da unidade mapeada.',
      ],
      [
        'Pedir a senha do colega do setor para mapear a pasta com outra credencial.',
        'Compartilhar senhas viola gravemente a segurança e quebra a rastreabilidade de quem alterou os arquivos.',
      ],
    ],
  },
  {
    id: 'ava-gpresult-gpo-nao-aplicada',
    level: 2,
    category: 'Sistema',
    prompt:
      'Um colaborador mudou para a área Comercial em trabalho remoto, mas os mapeamentos automáticos e políticas novas nunca apareceram. Veja o trecho de `gpresult /r` coletado na estação:',
    snippet: `C:\\> gpresult /r
CONFIGURAÇÕES DO USUÁRIO
    CN=Ana Souza,OU=Operacoes,OU=Usuarios,DC=empresa,DC=local
    Última hora em que a Diretiva de Grupo foi aplicada: 24/10/2026 às 09:12:04
    A Diretiva de Grupo foi aplicada de: (não disponível — controlador inacessível)
    Objetos de Diretiva de Grupo Aplicados:
        GPO_Padrao_Estacoes`,
    correct: 2,
    relatedFlowId: 'gpo',
    answers: [
      [
        'Criar manualmente todas as pastas e regras no Registro do Windows sem avisar o time de AD.',
        'Improvisar ajustes locais sem corrigir o vínculo de GPO deixa o PC fora do padrão e quebra de novo quando a política sincronizar.',
      ],
      [
        'Desinstalar o cliente de VPN porque ele está apagando as diretivas do Windows.',
        'Na verdade, sem VPN ativa para alcançar o controlador de domínio, o Windows não consegue baixar as novas diretivas.',
      ],
      [
        'Conectar a VPN para alcançar o controlador de domínio, conferir se a usuária ainda está na OU antiga (`OU=Operacoes`) e escalar ao time de AD com a saída do `gpresult /r` para mover/aplicar a GPO correta.',
        'O `gpresult /r` revelou dois fatos objetivos: falta de contato recente com o DC e a conta ainda vinculada à `OU=Operacoes`.',
      ],
    ],
  },
  {
    id: 'ava-fila-compartilhada-followme',
    level: 2,
    category: 'Impressão',
    prompt:
      'Na fila compartilhada de impressão segura com crachá (Follow-Me / Pull Print), um usuário pede para “zerar a fila do servidor” porque os documentos dele não aparecem ao passar o crachá — e outros dois colegas do andar relatam o mesmo sintoma. Qual é a conduta correta?',
    correct: 2,
    relatedFlowId: 'liberacao',
    answers: [
      [
        'Purgar todos os documentos pendentes no servidor de impressão para destravar a fila do setor.',
        'Limpar a fila compartilhada apaga trabalhos pendentes de toda a empresa sem tratar a falha do serviço de liberação ou do leitor de crachá.',
      ],
      [
        'Desativar a exigência de crachá e criar uma porta TCP/IP direta no PC de cada usuário sem autorização.',
        'Contornar a fila Pull Print quebra a política de confidencialidade de documentos impressos e a bilhetagem corporativa.',
      ],
      [
        'Confirmar se o job chega ao spooler local sem cancelar itens de terceiros, testar em outra multifuncional do andar e escalar ao time de Impressão/Infra com fila, horário, patrimônio do equipamento e usuários afetados.',
        'Quando vários usuários param de ver jobs na fila Follow-Me ao mesmo tempo, o foco é o serviço de bilhetagem/servidor — preservando as filas compartilhadas.',
      ],
    ],
  },
  {
    id: 'ava-reuniao-vpn-video-trava',
    level: 2,
    category: 'Áudio e vídeo',
    prompt:
      'Em reuniões no Teams com compartilhamento de tela, o vídeo congela e a voz fica robotizada apenas quando o usuário está na VPN corporativa em home office; fora da VPN (ou sem vídeo) o áudio estabiliza. O usuário pede a troca da webcam e do headset. Como investigar e escalar?',
    correct: 1,
    relatedFlowId: 'video_trava',
    answers: [
      [
        'Trocar webcam e headset imediatamente, pois áudio picotado e vídeo congelado sempre indicam defeito nos periféricos USB.',
        'Como fora da VPN o áudio estabiliza, os periféricos funcionam normalmente; o gargalo está no caminho de rede/túnel ou saturação de CPU/banda.',
      ],
      [
        'Medir latência/perda com e sem VPN, testar em cabo de rede, verificar consumo de CPU/GPU na chamada e escalar para Redes/Colaboração com essas evidências para avaliar split-tunneling ou QoS de mídia.',
        'Tráfego de mídia em tempo real (UDP) passando por VPN full-tunnel congestionada sofre jitter e perda; comparar cenários com dados objetivos evita troca inútil de hardware.',
      ],
      [
        'Orientar o usuário a desinstalar o cliente de VPN definitivamente para melhorar todas as chamadas.',
        'Remover a VPN impede acesso seguro aos sistemas internos; otimização de tráfego de reuniões é decisão da equipe de Redes/Segurança.',
      ],
    ],
  },
  {
    id: 'ava-hw-placa-mae-cmos-bitlocker',
    level: 2,
    category: 'Equipamentos',
    visual: 'hw-motherboard-map',
    prompt:
      'Consulte o mapa da placa-mãe. Um desktop corporativo com BitLocker perde data e hora toda vez que fica fora da tomada, quebrando Kerberos e HTTPS. Ao encaminhar para troca da pilha CMOS (`CR2032`), qual precaução crítica o N1 deve registrar antes da intervenção?',
    correct: 0,
    relatedFlowId: 'bitlocker',
    answers: [
      [
        'Confirmar que a chave de recuperação do BitLocker está salva no AD/Entra ID e anexar patrimônio e sintomas no chamado antes de remover a pilha CMOS.',
        'Remover a pilha CR2032 pode resetar ajustes de BIOS/TPM/Secure Boot e disparar a tela de recuperação do BitLocker no próximo boot.',
      ],
      [
        'Pedir para trocar a bateria principal do notebook porque a CR2032 só controla as portas USB.',
        'Desktops não usam bateria principal; a pilha moeda CR2032 na placa-mãe é justamente quem mantém relógio (RTC) e configurações da BIOS.',
      ],
      [
        'Apenas ajustar o relógio no Windows todos os dias de manhã, pois pilha CMOS fraca nunca afeta segurança.',
        'Relógio zerando continuamente interrompe SSO/Kerberos e certificados e indica necessidade real de manutenção preventiva da CR2032.',
      ],
    ],
  },
  {
    id: 'ava-postura-engenharia-social-mfa',
    level: 2,
    category: 'Postura e segurança',
    prompt:
      'Alguém liga de um telefone celular não cadastrado afirmando ser o diretor financeiro em viagem, pressionando para você resetar o MFA e mandar uma senha temporária pelo WhatsApp “em 2 minutos antes da reunião do conselho”. Qual é a conduta obrigatória?',
    correct: 2,
    relatedFlowId: 'mfa',
    answers: [
      [
        'Fazer o reset imediato e enviar pelo WhatsApp para não atrasar um executivo da empresa.',
        'Urgência extrema e pressão de autoridade são sinais clássicos de engenharia social para sequestro de contas privilegiadas.',
      ],
      [
        'Resetar apenas a senha, mas manter o MFA sem validar identidade, já que ele disse o próprio nome completo.',
        'Nome e cargo são públicos (LinkedIn/site) e nunca servem como prova de identidade para redefinição de credenciais.',
      ],
      [
        'Recusar o envio por canal não oficial, seguir rigorosamente o protocolo formal de validação de identidade (retorno em canal corporativo cadastrado/aprovação definida na política) e registrar a tentativa suspeita para Segurança.',
        'Nenhum cargo está acima da verificação de identidade; seguir o protocolo protege a conta executiva contra invasão.',
      ],
    ],
  },
]
