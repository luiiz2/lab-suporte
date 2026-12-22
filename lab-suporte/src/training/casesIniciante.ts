import type { TrainingCase } from './types'

// =============================================================================
// NÍVEL 0 — INICIANTE (25 situações cotidianas exigentes — sem alternativas óbvias)
// =============================================================================
export const casesIniciante: TrainingCase[] = [
  {
    id: 'ini-impressora-offline-so-um-pc',
    level: 0,
    category: 'Impressão',
    visual: 'win-printer-queue',
    prompt:
      'A impressora de rede do setor imprime normalmente nos PCs dos colegas, mas no computador deste usuário aparece como “Offline” no Windows e o painel físico mostra “Pronta”. Qual é a verificação inicial mais precisa?',
    correct: 1,
    relatedFlowId: 'impressora',
    answers: [
      [
        'Reiniciar fisicamente a impressora do setor e pedir para todos reenviarem seus documentos.',
        'Como os colegas imprimem normalmente, o equipamento físico e a rede dele estão saudáveis; reiniciar a impressora só interrompe o setor inteiro.',
      ],
      [
        'Abrir a fila local no PC afetado para desmarcar “Usar impressora offline/Pausar” e conferir se a porta configurada (WSD vs. TCP/IP) bate com o IP atual dela.',
        'Quando só uma estação vê a fila como Offline, a causa mais comum é marcação lógica de modo offline no Windows, porta WSD travada ou IP desatualizado nessa estação.',
      ],
      [
        'Limpar a pasta `C:\\Windows\\System32\\spool\\PRINTERS` no servidor de impressão antes de checar a estação.',
        'Nunca limpe o spooler do servidor para um problema isolado em um único computador — isso derruba trabalhos pendentes de toda a empresa.',
      ],
    ],
  },
  {
    id: 'ini-monitor-sem-sinal',
    level: 0,
    category: 'Áudio e vídeo',
    visual: 'hw-monitor-back',
    prompt:
      'O monitor externo exibe “Sem sinal” ao conectar no notebook, mas o menu interno (OSD) do monitor abre normalmente e, em Configurações › Sistema › Tela do notebook, só aparece a Tela 1. Qual é a primeira ação técnica mais lógica?',
    correct: 0,
    relatedFlowId: 'video',
    answers: [
      [
        'Confirmar se a entrada selecionada no menu do monitor (HDMI 1/2 ou DisplayPort) bate com a porta física usada e testar o encaixe/outro cabo ou adaptador.',
        'Se o OSD abre, o painel do monitor liga bem; como o Windows não detectou a Tela 2, primeiro valida-se a entrada selecionada e o enlace físico (cabo/adaptador) antes de mexer em driver.',
      ],
      [
        'Alterar imediatamente a taxa de atualização da Tela 1 de 60 Hz para 120 Hz para forçar a detecção da saída.',
        'Mudar a taxa de atualização da tela interna do notebook não faz o Windows detectar um monitor externo que ainda nem aparece listado.',
      ],
      [
        'Usar `Windows + P` e escolher “Somente segunda tela” para obrigar o monitor externo a receber imagem.',
        'Escolher “Somente segunda tela” quando a Tela 2 nem é detectada pode deixar o usuário com a tela interna apagada e sem imagem em nenhum monitor.',
      ],
    ],
  },
  {
    id: 'ini-acesso-negado-tela',
    level: 0,
    category: 'Acesso e contas',
    prompt:
      'O colaborador faz login normalmente no ERP corporativo e consulta relatórios do setor, mas ao clicar no menu “Aprovar Pagamentos” recebe “Acesso negado”. Qual é o diagnóstico e encaminhamento corretos?',
    correct: 2,
    relatedFlowId: 'login',
    answers: [
      [
        'Solicitar redefinição de senha no Active Directory porque a credencial atual perdeu sincronia com o módulo financeiro.',
        'Se ele já entrou no ERP e acessa outras telas, a autenticação (usuário e senha) funcionou perfeitamente — trocar a senha não cria permissão de perfil.',
      ],
      [
        'Limpar o cache e os cookies do navegador e pedir para o usuário tentar novamente em janela anônima três vezes.',
        'Cache pode causar erro de sessão inteira, mas bloqueio seletivo em uma única função com mensagem “Acesso negado” indica falta de autorização/perfil, não cookies.',
      ],
      [
        'Diferenciar autenticação de autorização, anotar a tela exata e um usuário-modelo do mesmo cargo e encaminhar pedido formal de revisão de perfil/permissão com aprovação do gestor.',
        'Entrar no sistema valida identidade; abrir funções críticas depende de perfil/grupo de autorização, que exige registro exato da tela e aprovação formal.',
      ],
    ],
  },
  {
    id: 'ini-senha-no-papel',
    level: 0,
    category: 'Postura e segurança',
    prompt:
      'Durante um atendimento presencial urgente, o usuário precisa sair para uma reunião, deixa a senha anotada num post-it e pede para você finalizar o login no Outlook e no portal de RH por ele. Qual deve ser sua conduta?',
    correct: 1,
    relatedFlowId: 'login',
    answers: [
      [
        'Concluir o teste rapidamente usando a senha para não atrasar o SLA e destruir o post-it na frente do usuário quando ele voltar.',
        'Usar a credencial de outra pessoa — mesmo com permissão verbal dela — quebra a rastreabilidade de auditoria e viola a política de segurança.',
      ],
      [
        'Recusar o papel, orientar que senhas não devem ser anotadas nem compartilhadas, e reagendar a etapa de login para quando o próprio titular puder digitar.',
        'A credencial corporativa é pessoal e intransferível; apenas o titular deve autenticar suas sessões, preservando auditoria e confidencialidade.',
      ],
      [
        'Fotografar o post-it no chamado interno restrito à TI para continuar o teste depois sem correr risco de perder o papel na mesa.',
        'Registrar senhas em chamados, fotos ou chats internos expõe permanentemente a credencial e gera incidente grave de segurança.',
      ],
    ],
  },
  {
    id: 'ini-som-hdmi-headset',
    level: 0,
    category: 'Áudio e vídeo',
    visual: 'win-teams-devices',
    prompt:
      'O usuário ouve vídeos no YouTube normalmente pelo headset USB, mas assim que entra na reunião do Teams fica completamente mudo — e acabou de plugar um monitor HDMI na mesa. O que conferir primeiro?',
    correct: 0,
    relatedFlowId: 'som',
    answers: [
      [
        'Verificar o dispositivo de Alto-falante selecionado dentro das Configurações › Dispositivos do próprio Teams (que pode ter migrado para o áudio HDMI do monitor ou outro perfil) e o Mixer de Volume.',
        'Como o navegador reproduz som no headset, o hardware e o driver funcionam; o Teams mantém seleção própria de saída que frequentemente muda ao plugar monitor HDMI.',
      ],
      [
        'Desativar o driver de áudio do headset USB no Gerenciador de Dispositivos e reconectar em outra porta USB.',
        'Como o YouTube já toca no headset USB, a porta USB e o driver estão funcionando — mexer nisso não corrige a saída escolhida no aplicativo da reunião.',
      ],
      [
        'Alterar o dispositivo padrão do Windows para o monitor HDMI e aumentar o volume geral para 100%.',
        'Jogar a saída padrão para o monitor HDMI (muitas vezes sem alto-falantes) tira o áudio também do navegador em vez de direcionar o Teams para o headset.',
      ],
    ],
  },
  {
    id: 'ini-webcam-preta-teams',
    level: 0,
    category: 'Áudio e vídeo',
    visual: 'win-teams-devices',
    prompt:
      'A webcam interna mostra imagem nítida no aplicativo “Câmera” do Windows, mas ao abrir o Microsoft Teams a visualização fica totalmente preta (sem erro de hardware). Qual sequência faz mais sentido?',
    correct: 2,
    relatedFlowId: 'webcam',
    answers: [
      [
        'Atualizar a BIOS do notebook e reinstalar o driver de chipset porque o Teams usa um barramento diferente do app Câmera.',
        'Ambos os aplicativos usam a mesma câmera UVC via sistema operacional; não faz sentido mexer em BIOS antes de verificar disputa de dispositivo e permissões.',
      ],
      [
        'Procurar a chave física de privacidade (slider) da lente e testar em um monitor externo porque a tela do notebook pode estar ocultando o vídeo.',
        'Se a imagem já apareceu nítida no app Câmera, a tampa física está aberta e a lente está funcionando normalmente.',
      ],
      [
        'Fechar o app Câmera e outros apps de vídeo (Chrome/Zoom) que possam estar segurando a lente em modo exclusivo, conferir a câmera selecionada no Teams e validar “Permitir que apps da área de trabalho acessem sua câmera”.',
        'No Windows, um aplicativo segurando a webcam em uso exclusivo, câmera virtual errada no Teams ou bloqueio de privacidade para apps desktop explicam quase todos os casos de tela preta só no Teams.',
      ],
    ],
  },
  {
    id: 'ini-conectores-video-trava',
    level: 0,
    category: 'Áudio e vídeo',
    visual: 'hw-video-connectors',
    prompt:
      'Observe os conectores de vídeo no diagrama. Ao reposicionar uma estação, o cabo do monitor tem formato retangular com apenas UM canto chanfrado e resiste quando puxado. Qual é o conector e como desconectá-lo sem risco?',
    correct: 1,
    relatedFlowId: 'video',
    answers: [
      [
        'É um conector HDMI com pressão reforçada — segure pela base rígida e movimente suavemente para cima e para baixo até soltar os pinos.',
        'O HDMI tem os dois cantos inferiores chanfrados e não possui trava; forçar movimento vertical em um DisplayPort travado arranca o soquete da placa.',
      ],
      [
        'É um conector DisplayPort — pressione firmemente o botão-trava mecânico no corpo do plugue antes de puxar em linha reta.',
        'DisplayPort possui apenas um canto chanfrado e garras de retenção acionadas por trava; pressionar o botão retrai as garras e evita danificar a porta.',
      ],
      [
        'É um conector DVI-D — solte primeiro os dois parafusos laterais recartilhados antes de puxar reto.',
        'O DVI tem corpo bem mais largo com matriz de pinos e parafusos laterais visíveis, diferente do plugue compacto de canto único chanfrado.',
      ],
    ],
  },
  {
    id: 'ini-portas-usbc-carregador',
    level: 0,
    category: 'Equipamentos',
    visual: 'hw-usb-power-ports',
    prompt:
      'Analisando o diagrama de portas, o usuário conectou a dock station USB-C na única porta USB-C do lado direito (marcada apenas com o ícone simples de tridente USB + “SS 10”). Mouse e teclado na dock funcionam, mas o notebook não carrega e o monitor fica preto. Por quê?',
    correct: 2,
    relatedFlowId: 'usbc',
    answers: [
      [
        'A dock queimou o circuito interno de vídeo e energia, deixando apenas o hub USB 3.0 funcionando.',
        'Antes de condenar a dock, note que o ícone “SS 10” sem símbolo de raio/DP/bateria indica uma porta USB-C somente de dados.',
      ],
      [
        'O cabo da dock é USB-C 2.0, que suporta apenas teclado e mouse e exige ativar o modo “DisplayPort Alt Mode” manualmente no Painel de Controle.',
        'Alt Mode e Power Delivery dependem da capacidade física da porta do notebook; se a porta é só de dados, nenhuma opção no Windows ativa vídeo ou recarga nela.',
      ],
      [
        'Essa porta USB-C lateral suporta apenas dados SuperSpeed — é preciso mover a dock para a porta marcada com raio (Thunderbolt) ou ícone de DisplayPort/Power Delivery.',
        'O formato físico USB-C é idêntico entre portas, mas só as portas com PD e DP Alt Mode/Thunderbolt entregam energia e vídeo para a dock.',
      ],
    ],
  },
  {
    id: 'ini-leds-diagnostico-caps',
    level: 0,
    category: 'Equipamentos',
    visual: 'hw-status-leds',
    prompt:
      'Consultando o guia de LEDs no diagrama, o notebook está com a tela preta ao voltar do almoço, o LED Power pulsa devagar e o usuário afirma que “travou tudo” e quer segurar o botão ligar por 10 segundos. Qual conduta evita perda de trabalho?',
    correct: 0,
    relatedFlowId: 'suspensao',
    answers: [
      [
        'Identificar que o LED Power pulsando lento indica modo de Suspensão (Sleep), dar um toque curto no botão Power ou teclar espaço e, se o LED ficar fixo sem imagem, testar `Win + Ctrl + Shift + B`.',
        'Acordar da suspensão e reiniciar o driver de vídeo sem desligar à força preserva todos os documentos abertos sem risco de corromper arquivos.',
      ],
      [
        'Segurar o botão Power por 10 segundos por segurança, porque o Windows salva automaticamente planilhas e arquivos temporários antes do corte de energia.',
        'O desligamento forçado corta a energia no nível de hardware sem avisar o Windows nem salvar arquivos abertos na memória RAM.',
      ],
      [
        'Desconectar o carregador e pressionar o pinhole de reset de bateria na base para tirar a placa-mãe do travamento de energia.',
        'O reset de bateria por pinhole só entra quando há travamento elétrico real com máquina inerte — não em uma máquina apenas suspensa.',
      ],
    ],
  },
  {
    id: 'ini-atolamento-fusor-impressora',
    level: 0,
    category: 'Impressão',
    visual: 'hw-printer-sensors-rollers',
    prompt:
      'Veja o diagrama interno da impressora laser. Uma folha enroscou parcialmente na saída traseira, bem próxima ao rolo com o ícone de alerta térmico (fusor), e o usuário está com pressa para imprimir um contrato. Como proceder?',
    correct: 1,
    relatedFlowId: 'atolamento',
    answers: [
      [
        'Puxar a ponta visível de volta para a bandeja de entrada rapidamente enquanto o equipamento está ligado para o sensor limpar o erro sozinho.',
        'Puxar no sentido contrário ao trajeto do papel com a máquina ligada força engrenagens e pode rasgar restos de papel dentro do fusor quente.',
      ],
      [
        'Desligar a impressora, aguardar o conjunto fusor esfriar, remover o papel puxando devagar com as duas mãos no sentido de saída e conferir se não sobraram fragmentos nem guias desalinhadas na bandeja.',
        'Respeitar o resfriamento evita queimaduras no fusor (~180 °C), puxar no sentido de saída evita rasgar pedaços nos sensores e ajustar as guias previne novo atolamento.',
      ],
      [
        'Abrir e fechar a tampa frontal três vezes para acionar o ciclo de autolimpeza dos roletes e expelir a folha automaticamente.',
        'Forçar o motor a girar com uma folha presa na unidade fusora pode enrolar o papel no rolo térmico e danificar permanentemente o fusor.',
      ],
    ],
  },
  {
    id: 'ini-excel-arquivo-em-uso',
    level: 0,
    category: 'Aplicativos',
    prompt:
      'Uma planilha na pasta compartilhada da rede abre em “Somente leitura — bloqueada para edição pelo próprio usuário atual”, mesmo com todas as janelas do Excel fechadas na barra de tarefas. O que investigar primeiro?',
    correct: 0,
    relatedFlowId: 'arquivoemuso',
    answers: [
      [
        'Verificar no Gerenciador de Tarefas se existe um processo `EXCEL.EXE` preso em segundo plano e se o “Painel de Visualização” do Explorador de Arquivos está aberto segurando o arquivo.',
        'Processos ocultos do Excel ou o Painel de Visualização do Windows Explorer mantêm o lock (`~$arquivo.xlsx`) ativo com o nome do próprio usuário.',
      ],
      [
        'Pedir para o usuário salvar uma cópia com nome diferente na Área de Trabalho e sobrescrever o arquivo da rede no fim do dia.',
        'Trabalhar em cópia local para sobrescrever depois cria conflito e pode apagar alterações feitas por colegas na rede.',
      ],
      [
        'Solicitar que a Infraestrutura reinicie o serviço SMB do servidor de arquivos para derrubar os bloqueios da pasta.',
        'Reiniciar o serviço de arquivos derruba sessões abertas de dezenas de colaboradores para algo que quase sempre está preso na própria estação.',
      ],
    ],
  },
  {
    id: 'ini-preservar-trabalho-explorer',
    level: 0,
    category: 'Sistema',
    windowsVisual: 'taskmanager',
    prompt:
      'A barra de tarefas do Windows congelou e o Menu Iniciar não abre, mas o Word continua aberto na tela com 10 páginas digitadas sem salvar. Qual é a sequência que devolve a barra de tarefas sem risco aos dados?',
    correct: 2,
    relatedFlowId: 'explorer',
    answers: [
      [
        'Pressionar `Ctrl + Alt + Del` e clicar em “Sair” para reiniciar a sessão do usuário rapidamente.',
        'Fazer logoff encerra o Word e pode descartar o documento ainda não salvo se o usuário não salvar antes.',
      ],
      [
        'Pressionar `Win + Ctrl + Shift + B` para reiniciar a interface gráfica do Explorador e da barra de tarefas.',
        '`Win + Ctrl + Shift + B` reinicia o driver de vídeo (útil para tela preta), mas não destrava o processo `explorer.exe` congelado.',
      ],
      [
        'Garantir o salvamento do documento no Word (`Ctrl + S`), abrir o Gerenciador de Tarefas (`Ctrl + Shift + Esc`), localizar “Windows Explorer” e clicar em “Reiniciar”.',
        'Salvar primeiro protege o texto e reiniciar apenas o `explorer.exe` recarrega a barra de tarefas e o Menu Iniciar sem fechar os aplicativos abertos.',
      ],
    ],
  },
  {
    id: 'ini-rede-cabo-ipconfig-desconectado',
    level: 0,
    category: 'Rede e VPN',
    prompt:
      'Um desktop cabeado perdeu acesso à intranet e à internet. Você abriu o Prompt e rodou `ipconfig`. Diante dessa saída, qual é o primeiro passo coerente?',
    snippet: `C:\\> ipconfig

Configuração de IP do Windows

Adaptador Ethernet Ethernet:
   Estado da mídia. . . . . . . . . . . . . : mídia desconectada
   Sufixo DNS específico de conexão. . . . . :`,
    correct: 1,
    relatedFlowId: 'rede',
    answers: [
      [
        'Executar `ipconfig /renew "Ethernet"` e `ipconfig /flushdns` para forçar a placa a solicitar novo IP ao servidor DHCP.',
        'Com “mídia desconectada” não existe nem enlace físico (Camada 1) com o switch — o comando `/renew` falhará imediatamente enquanto o link estiver sem sinal.',
      ],
      [
        'Conferir fisicamente as duas pontas do cabo RJ-45, observar os LEDs da porta Ethernet/dock, validar se o adaptador não está desabilitado e testar outro patch cord bom.',
        '“Mídia desconectada” aponta diretamente para ausência de link físico (cabo frouxo/rompido, ponto de parede morto ou porta de switch inativa).',
      ],
      [
        'Executar `nslookup` para confirmar se o servidor DNS interno está respondendo nessa sub-rede.',
        'Consultas DNS operam acima de IP/TCP/UDP; sem link físico na placa Ethernet, qualquer teste de camada superior é inviável.',
      ],
    ],
  },
  {
    id: 'ini-rede-fisica-etiqueta-ponto',
    level: 0,
    category: 'Rede e VPN',
    visual: 'hw-network-physical',
    prompt:
      'Observando o diagrama físico de rede, um desktop na tomada de parede `PT-14` ficou sem link (`mídia desconectada`). Você trocou o patch cord por um cabo sabidamente bom e o LED continuou apagado. O que falta testar ANTES de encaminhar para Infraestrutura?',
    correct: 0,
    relatedFlowId: 'ponto',
    answers: [
      [
        'Testar o mesmo computador (ou um notebook de teste) com o cabo bom em uma tomada vizinha ativa para comprovar se a falha acompanha a tomada `PT-14` ou a placa de rede do PC, registrando a etiqueta `PT-14` no chamado.',
        'Trocar só o cabo ainda não separa defeito na tomada/switch de defeito na placa de rede do PC; cruzar com uma tomada vizinha fecha o isolamento de Camada 1.',
      ],
      [
        'Definir manualmente um IP estático da faixa do setor no adaptador Ethernet para verificar se a porta sai de “mídia desconectada”.',
        'IP estático atua na Camada 3 e nunca acende o LED físico de link quando não há sinal elétrico na tomada ou na placa.',
      ],
      [
        'Abrir o rack do andar e mover o patch cord de `PT-14` no patch panel para uma porta livre do switch.',
        'Manobras de rack sem autorização podem colocar o equipamento em uma rede (VLAN) errada — como telefonia ou visitantes — ou derrubar o controle de acesso da porta.',
      ],
    ],
  },
  {
    id: 'ini-notebook-base-calor-pinhole',
    level: 0,
    category: 'Equipamentos',
    visual: 'hw-laptop-bottom-ports',
    prompt:
      'Um notebook fica extremamente lento sempre após 15 minutos de reunião no Teams, com a ventoinha no máximo, mas CPU aparece em apenas 28% no Gerenciador de Tarefas com frequência cravada em `0,79 GHz`. O usuário trabalha com o aparelho sobre pastas de papel na mesa. O que explica esse padrão?',
    correct: 2,
    relatedFlowId: 'calor',
    answers: [
      [
        'Falta de memória RAM fazendo o Windows reduzir a frequência do processador para evitar tela azul.',
        'Escassez de RAM eleva paginação no disco, mas não derruba o clock do processador para 0,79 GHz com ventoinha no máximo.',
      ],
      [
        'O plano de energia foi trocado para “Economia de bateria” — basta selecionar “Alto desempenho” mesmo mantendo o notebook sobre as pastas.',
        'Forçar “Alto desempenho” com as entradas inferiores de ar obstruídas só aumenta a temperatura e pode causar desligamento térmico brusco.',
      ],
      [
        'Thermal throttling (estrangulamento térmico) por obstrução das entradas de ar inferiores: orientar uso em superfície rígida/livre, conferir poeira/saída de ar e coletar o Service Tag da base se o superaquecimento persistir.',
        'Frequência travada abaixo de 1 GHz com ventoinha no máximo é o sintoma clássico de proteção térmica da CPU/VRM; liberar o fluxo de ar e validar se o cooler segue obstruído resolve ou direciona manutenção.',
      ],
    ],
  },
  {
    id: 'ini-postura-uac-software-nao-homologado',
    level: 0,
    category: 'Postura e segurança',
    prompt:
      'Um analista baixou um leitor/editor de PDF gratuito de um site de downloads para juntar contratos e a tela do UAC pediu senha de administrador. Ele diz que precisa entregar o documento em 15 minutos. Qual é a condução correta?',
    correct: 1,
    relatedFlowId: 'uac',
    answers: [
      [
        'Autorizar a instalação apenas dessa vez com credencial técnica e agendar a desinstalação para o fim do expediente.',
        'Instaladores externos não homologados frequentemente embutem adware, extensões maliciosas ou violam licenças mesmo instalados por poucas horas.',
      ],
      [
        'Recusar a execução do instalador externo, verificar uma ferramenta já homologada no Portal da Empresa/Central de Software (ou recurso nativo/web aprovado) e orientar o fluxo formal caso falte alguma função.',
        'Unir recusa segura do UAC com oferta da alternativa homologada resolve a urgência do usuário sem abrir brecha de segurança ou compliance.',
      ],
      [
        'Orientar o usuário a procurar uma versão “portable (.zip)” do mesmo programa na internet para rodar sem precisar de UAC.',
        'Contornar o UAC com executáveis portáteis não homologados traz exatamente o mesmo risco de malware e vazamento de dados corporativos.',
      ],
    ],
  },
  {
    id: 'ini-teclado-numlock-abnt2',
    level: 0,
    category: 'Equipamentos',
    prompt:
      'Um usuário relata que o teclado do notebook “enlouqueceu”: quando digita `U, I, O, J, K, L`, aparecem números (`4, 5, 6, 1, 2, 3`), mas as letras `A, S, D, F` funcionam normalmente. Qual é a causa mais provável?',
    correct: 0,
    relatedFlowId: 'tecladonote',
    answers: [
      [
        'O modo NumLock embutido do notebook foi ativado acidentalmente (`Fn + NumLk` / `Fn + Insert`) — desativá-lo devolve as letras imediatamente.',
        'Notebooks compactos mapeiam um teclado numérico sobre as teclas U/I/O/J/K/L; quando o NumLock fica ligado, apenas esse bloco direito sai como número.',
      ],
      [
        'O layout de idioma do Windows mudou de `POR PTB2 (ABNT2)` para `ENG (Estados Unidos)` — basta pressionar `Windows + Espaço`.',
        'Troca de idioma altera acentos, ponto de interrogação e `ç`, mas nunca transforma as letras U, I, O, J, K e L em números.',
      ],
      [
        'A matriz física do teclado do notebook entrou em curto e exige troca imediata do teclado interno.',
        'Defeito físico só se cogita depois de descartar o NumLock embutido e testar com teclado USB externo.',
      ],
    ],
  },
  {
    id: 'ini-wifi-apipa-169',
    level: 0,
    category: 'Rede e VPN',
    prompt:
      'O notebook conectou ao Wi-Fi corporativo, mas exibe “Sem acesso à internet”. Ao rodar `ipconfig`, você vê o bloco abaixo. Qual é a leitura técnica correta?',
    snippet: `Adaptador de Rede sem Fio Wi-Fi:
   Sufixo DNS específico de conexão. . . . . :
   Endereço IPv4 de Configuração Automática. : 169.254.84.19
   Máscara de Sub-rede . . . . . . . . . . . : 255.255.0.0
   Gateway Padrão. . . . . . . . . . . . . . :`,
    correct: 2,
    relatedFlowId: 'ip',
    answers: [
      [
        'O Wi-Fi pegou IP normalmente, mas falta configurar o DNS público `8.8.8.8` nas propriedades do adaptador.',
        'O endereço `169.254.84.19` sem Gateway Padrão não é um IP válido da empresa — trocar DNS não corrige falta de IP/rota.',
      ],
      [
        'O Windows recebeu um endereço IP privado válido da rede interna, indicando que apenas o firewall externo bloqueou a navegação.',
        'Endereços começando em `169.254.x.x` são APIPA (IP provisório de falha quando não há resposta do DHCP), e não um IP interno válido da empresa (como `10.x`, `172.16–31.x` ou `192.168.x`).',
      ],
      [
        'A placa atribuiu um IP APIPA (`169.254.x.x`) porque não obteve concessão do servidor DHCP — conferir `ipconfig /all` (DHCP habilitado), tentar renovar na interface Wi-Fi e comparar com outro aparelho no mesmo SSID.',
        'IP `169.254` com Gateway vazio é o sinal clássico de falha para receber IP automático do DHCP — por exemplo, servidor DHCP sem IPs livres na rede, bloqueio de acesso no ponto/Wi-Fi ou serviço de rede travado na estação.',
      ],
    ],
  },
  {
    id: 'ini-senha-trocada-fora-vpn',
    level: 0,
    category: 'Acesso e contas',
    prompt:
      'Em home office (sem VPN ativa antes do login), o usuário trocou a senha corporativa pelo portal web no celular há 5 minutos. Agora tenta destravar o notebook Windows com a senha NOVA e recebe “A senha está incorreta”. Por quê?',
    correct: 1,
    relatedFlowId: 'senhaexp',
    answers: [
      [
        'A troca pelo celular falhou e bloqueou a conta no Active Directory, exigindo novo reset imediato pelo suporte.',
        'Antes de assumir bloqueio ou resetar de novo, lembre-se de que fora da rede corporativa o Windows não enxerga o controlador de domínio na tela de logon.',
      ],
      [
        'Fora da rede interna/VPN, o Windows valida o logon contra o cache local da senha ANTERIOR — o usuário deve entrar com a senha antiga, conectar a VPN e depois bloquear/desbloquear (`Win + L`) com a senha nova para atualizar o cache.',
        'Em estações da empresa fora do escritório (sem VPN ativa antes do login), a cópia local da senha salva no Windows só atualiza quando o PC volta a falar com o servidor de domínio pela VPN ou rede interna.',
      ],
      [
        'O teclado está com Caps Lock ligado ou em layout inglês, pois a senha nova sincroniza instantaneamente mesmo com o notebook desconectado.',
        'Mesmo digitada corretamente, uma estação sem alcance ao domínio não tem como validar uma senha recém-trocada na nuvem/AD antes de conectar a VPN.',
      ],
    ],
  },
  {
    id: 'ini-anexo-grande-email',
    level: 0,
    category: 'Aplicativos',
    prompt:
      'Um colaborador tenta enviar um e-mail pelo Outlook com 3 apresentações somando 32 MB e recebe devolução imediata informando que a mensagem excede o limite de tamanho permitido. Qual orientação resolve com segurança?',
    correct: 0,
    relatedFlowId: 'anexo',
    answers: [
      [
        'Salvar os arquivos no OneDrive/SharePoint corporativo e enviar pelo Outlook apenas o link compartilhado com permissão restrita aos destinatários autorizados.',
        'Compartilhar link corporativo contorna o limite típico de 20–25 MB do SMTP, evita sobrecarga nas caixas de e-mail e mantém controle de acesso e auditoria.',
      ],
      [
        'Compactar as três apresentações em um arquivo autoextraível `.exe` para reduzir o tamanho e enviar novamente pelo Outlook.',
        'Anexos `.exe` são bloqueados automaticamente pelos filtros de segurança de e-mail e ainda podem não reduzir arquivos `.pptx` já compactados internamente.',
      ],
      [
        'Orientar o envio dos arquivos por um serviço público de transferência gratuita de terceiros para não sobrecarregar o Exchange.',
        'Subir apresentações corporativas em sites públicos não homologados gera risco grave de vazamento de dados (DLP).',
      ],
    ],
  },
  {
    id: 'ini-assinatura-novo-outlook',
    level: 0,
    category: 'Aplicativos',
    visual: 'win-outlook-toggle',
    prompt:
      'O usuário liga dizendo que “o Outlook apagou minha assinatura, minhas pastas locais `.pst` e mudou toda a aparência sozinho” hoje cedo. O que verificar primeiro?',
    correct: 2,
    relatedFlowId: 'assinatura',
    answers: [
      [
        'Criar imediatamente um novo perfil MAPI pelo Painel de Controle › Mail para baixar a caixa novamente do servidor.',
        'Se o usuário ativou o “Novo Outlook”, recriar perfil do Outlook Clássico não explica a mudança visual e desperdiça tempo.',
      ],
      [
        'Restaurar o computador para um ponto anterior do Windows porque uma atualização apagou os dados da conta.',
        'Os e-mails, assinaturas antigas e arquivos `.pst` não foram apagados — apenas não são exibidos da mesma forma no Novo Outlook.',
      ],
      [
        'Confirmar se a chave “Novo Outlook” no canto superior direito foi ativada (migrando do Outlook Clássico para o app baseado em nuvem), checar o padrão da TI e verificar assinaturas/PST no Outlook Clássico se autorizado.',
        'A troca acidental para o Novo Outlook é uma das ocorrências mais comuns do dia a dia: ele muda o layout, usa assinaturas na nuvem e não carrega automaticamente perfis/PSTs legados.',
      ],
    ],
  },
  {
    id: 'ini-disco-c-cheio-barra-vermelha',
    level: 0,
    category: 'Sistema',
    visual: 'win-storage-clean',
    prompt:
      'O Windows mostra a unidade `C:` com barra vermelha (apenas 1,4 GB livres), o Outlook dá erro ao abrir e o Windows Update falha. Qual é a abordagem segura para liberar espaço?',
    correct: 1,
    relatedFlowId: 'c_cheio',
    answers: [
      [
        'Esvaziar imediatamente a pasta `Downloads` e a `Lixeira` do usuário e apagar o conteúdo de `C:\\Windows\\WinSxS` para recuperar mais de 20 GB rápido.',
        'Nunca exclua `WinSxS` (quebra o Windows) nem apague `Downloads`/`Lixeira` sem confirmação prévia do usuário — muitos guardam documentos ali.',
      ],
      [
        'Abrir Configurações › Sistema › Armazenamento (e `Get-Volume`) para identificar onde está o maior consumo, limpar arquivos temporários seguros, confirmar com o usuário antes de limpar Lixeira/Downloads e usar “Liberar espaço” em pastas já sincronizadas do OneDrive.',
        'Mapear o consumo real antes de apagar evita perda de arquivos pessoais e resolve rápido com recursos seguros como Arquivos Sob Demanda do OneDrive.',
      ],
      [
        'Desativar a criptografia BitLocker da unidade `C:` porque a criptografia consome cerca de 20% do espaço em disco.',
        'O BitLocker criptografa o volume sem ocupar 20% extras de espaço utilizável, além de ser uma política obrigatória de segurança.',
      ],
    ],
  },
  {
    id: 'ini-tela-preta-caps-responde',
    level: 0,
    category: 'Áudio e vídeo',
    prompt:
      'Ao sair de uma reunião e desconectar o cabo HDMI do projetor, a tela do notebook ficou totalmente preta. O LED Power está fixo e, ao apertar `Caps Lock`, a luzinha da tecla acende e apaga normalmente. Qual deve ser sua primeira tentativa?',
    correct: 0,
    relatedFlowId: 'suspensao',
    answers: [
      [
        'Pressionar `Windows + Ctrl + Shift + B` para reiniciar o driver de vídeo e testar `Windows + P` (seta + Enter) para devolver a projeção para “Tela do computador somente”.',
        'O Caps Lock respondendo prova que o Windows continua vivo; após desconectar um projetor, o driver de vídeo ou o modo “Somente segunda tela” frequentemente deixa o painel interno apagado.',
      ],
      [
        'Forçar o desligamento segurando o botão ligar por 10 segundos porque a placa de vídeo travou permanentemente.',
        'Forçar desligamento descarta arquivos abertos antes de tentar os dois atalhos seguros que recuperam vídeo na maioria dos casos.',
      ],
      [
        'Reconectar o carregador na tomada e aguardar 15 minutos para o sistema sair da hibernação.',
        'Se o LED Power está fixo e o Caps Lock alterna imediatamente, o notebook não está hibernando — o sistema está ativo, apenas sem saída no painel interno.',
      ],
    ],
  },
  {
    id: 'ini-site-funciona-aba-anonima',
    level: 0,
    category: 'Aplicativos',
    visual: 'win-cert-proxy-profile',
    prompt:
      'O portal de RH entra em loop infinito de login na aba normal do Edge, mas ao abrir uma janela InPrivate (`Ctrl + Shift + N`) no mesmo computador ele autentica e carrega perfeitamente. O que isso prova?',
    correct: 2,
    relatedFlowId: 'navegador',
    answers: [
      [
        'O proxy corporativo está bloqueando o certificado HTTPS do portal de RH apenas no perfil padrão do Edge.',
        'Proxy do sistema e certificados confiáveis são compartilhados entre a janela normal e a InPrivate; se abriu na InPrivate, rede e HTTPS estão íntegros.',
      ],
      [
        'O servidor DNS interno devolveu um IP antigo e exige executar `netsh winsock reset` e reiniciar o PC.',
        'A aba anônima usa o mesmo DNS e a mesma pilha TCP/IP do Windows — o problema não está na rede do sistema.',
      ],
      [
        'A rede, o DNS e o servidor estão saudáveis; a falha está restrita a cookies/cache corrompidos desse site ou a alguma extensão ativa na sessão normal — limpar dados apenas do site afetado e testar extensões.',
        'A janela anônima isola cookies, cache e extensões: quando funciona nela, a correção cirúrgica no navegador resolve sem tocar em rede ou outros sites.',
      ],
    ],
  },
  {
    id: 'ini-headset-trrs-desktop-p2',
    level: 0,
    category: 'Áudio e vídeo',
    visual: 'hw-audio-webcam',
    prompt:
      'Um colaborador trouxe um headset de celular com plugue único P2 (3 anéis pretos / TRRS) e conectou na entrada verde de um desktop corporativo que possui duas portas separadas (verde e rosa). Ele escuta bem, mas o microfone nem aparece nas Configurações. Por quê?',
    correct: 1,
    relatedFlowId: 'headset',
    answers: [
      [
        'O driver de áudio do Windows desativou o microfone automaticamente por segurança — basta ativar em Privacidade e segurança › Microfone.',
        'Na porta verde (TRS), fisicamente não há contato elétrico conectado ao pino de microfone; nenhuma permissão de software faz o sinal entrar.',
      ],
      [
        'A entrada verde do desktop é exclusiva para saída de áudio (TRS), sem canal de microfone — um headset TRRS de pino único precisa de adaptador divisor P2 Y (verde + rosa) ou de um headset USB homologado.',
        'Desktops tradicionais separam fone (verde) e microfone (rosa) em dois conectores TRS; só notebooks com porta combo aceitam TRRS direto.',
      ],
      [
        'Basta encaixar o plugue na entrada rosa em vez da verde para que o Windows roteie fone e microfone pelo mesmo conector.',
        'A entrada rosa é dedicada exclusivamente a microfone — ao mover o plugue para ela, o usuário perderia completamente o som nos fones.',
      ],
    ],
  },
  {
    id: 'ini-pdf-trava-fila-imagem',
    level: 0,
    category: 'Impressão',
    prompt:
      'A página de teste do Windows e documentos do Word imprimem normalmente na impressora do setor, mas um único PDF de relatório fiscal fica travado em “Imprimindo” por minutos e derruba a fila local. Qual contorno seguro testar primeiro?',
    correct: 1,
    relatedFlowId: 'impressora',
    answers: [
      [
        'Reinstalar o driver da impressora imediatamente porque o driver atual está corrompido.',
        'Como a página de teste do Windows e o Word imprimem perfeitamente, o driver e a fila estão funcionais — o gargalo está na renderização desse PDF específico.',
      ],
      [
        'Abrir o PDF no Adobe Reader (ou leitor padrão), clicar em Imprimir › Avançado e marcar “Imprimir como imagem” para enviar o arquivo já convertido.',
        'PDFs com muitas camadas, fontes embutidas ou vetores pesados costumam travar o processamento da impressora; enviar como imagem resolve sem mexer no servidor ou no driver.',
      ],
      [
        'Desligar o serviço Spooler do servidor de impressão do prédio inteiro para limpar o cache do documento.',
        'Nunca reinicie o Spooler de um servidor compartilhado sem janela e autorização — isso derruba todas as impressões em andamento de outros setores.',
      ],
    ],
  },
  {
    id: 'ini-impressora-padrao-salvar-pdf',
    level: 0,
    category: 'Impressão',
    prompt:
      'Uma usuária liga dizendo que clicou em Imprimir três vezes e “não saiu nenhuma folha na impressora”, mas toda vez o Windows abre uma janela perguntando onde salvar um arquivo `.pdf`. Qual é a causa mais provável?',
    correct: 0,
    relatedFlowId: 'impressora',
    answers: [
      [
        'Na tela de impressão (`Ctrl + P`), o destino selecionado está em “Microsoft Print to PDF” (ou “Salvar como PDF”) em vez da impressora física do setor.',
        'Quando uma impressora virtual de PDF fica definida como padrão ou última escolha, o Windows gera um arquivo digital em vez de enviar o trabalho para a impressora física.',
      ],
      [
        'O cabo de rede da impressora desconectou e o Windows converteu o documento em PDF automaticamente como backup.',
        'Quando a impressora fica offline, o documento acumula na fila física — o Windows não troca sozinho o destino para “Salvar como PDF”.',
      ],
      [
        'O toner acabou e a impressora bloqueou impressões em papel até a troca do cartucho.',
        'Falta de toner gera aviso no painel ou pausa a fila da impressora física, sem abrir caixa de salvamento de PDF.',
      ],
    ],
  },
  {
    id: 'ini-teclado-eng-caps-senha',
    level: 0,
    category: 'Acesso e contas',
    visual: 'hw-laptop-keys',
    prompt:
      'Logo cedo, um colaborador errou a senha de login duas vezes seguidas e afirma que está digitando exatamente a mesma senha de ontem (que contém `@` e `/`). No canto inferior direito da tela de login aparece `ENG`. O que orientar antes da próxima tentativa?',
    correct: 2,
    relatedFlowId: 'login',
    answers: [
      [
        'Pedir que ele digite a senha mais três vezes bem devagar para confirmar se a conta está realmente bloqueada.',
        'Insistir em tentativas extras com o teclado trocado vai atingir o limite de erros e bloquear a conta sem necessidade.',
      ],
      [
        'Pedir que ele dite a senha para você testar no seu notebook e conferir se o problema é na conta.',
        'Nunca peça, anote nem digite a senha de outro usuário — isso viola segurança e auditoria.',
      ],
      [
        'Trocar o idioma do teclado de `ENG` para `PTB2` (Português ABNT2), conferir se `Caps Lock` e `Num Lock` estão corretos e deixar o próprio usuário tentar novamente.',
        'O layout `ENG` muda a posição de símbolos como `@`, `/` e `?`; corrigir o idioma e os LEDs evita bloqueios falsos de conta.',
      ],
    ],
  },
  {
    id: 'ini-acesso-negado-modulo-perfil',
    level: 0,
    category: 'Acesso e contas',
    prompt:
      'Uma analista entrou normalmente no Windows e abriu o sistema ERP, mas ao clicar no menu “Relatórios de Folha” recebe “Acesso negado — usuário sem permissão”. Qual é a conduta correta?',
    correct: 1,
    relatedFlowId: 'login',
    answers: [
      [
        'Redefinir a senha da conta corporativa dela porque o login atual expirou parcialmente.',
        'Ela já está autenticada (entrou no Windows e no ERP); redefinir senha nunca concede permissão a um módulo restrito.',
      ],
      [
        'Explicar que a conta autenticou normalmente, mas o perfil não tem autorização para aquele módulo — registrar o nome da tela/módulo e orientar solicitação formal aprovada pelo gestor ao responsável pelo sistema/N2.',
        'Separar autenticação (login aceito) de autorização (permissão de módulo) evita resets inúteis e respeita o fluxo de aprovação de acessos.',
      ],
      [
        'Emprestar temporariamente o login de um colega do mesmo setor para ela emitir o relatório urgente.',
        'Compartilhar credenciais individuais viola políticas de segurança e impede rastrear quem acessou dados sensíveis.',
      ],
    ],
  },
  {
    id: 'ini-desligar-vs-reiniciar-uptime',
    level: 0,
    category: 'Sistema',
    prompt:
      'Um computador está travando e com memória quase lotada. O usuário afirma que “desliga o PC toda noite”, mas em Gerenciador de Tarefas › Desempenho › CPU o campo `Tempo de atividade` mostra `18:06:14:22` (18 dias). Por que isso acontece e o que fazer?',
    correct: 0,
    relatedFlowId: 'lento',
    answers: [
      [
        'A Inicialização Rápida do Windows hiberna o núcleo do sistema quando se clica em “Desligar” — após o usuário salvar tudo, usar a opção “Reiniciar” para renovar a sessão e a memória de verdade.',
        'No Windows 10/11 com Fast Startup ativo, apenas “Reiniciar” encerra o kernel e reinicia os drivers e a memória por completo.',
      ],
      [
        'O relógio da placa-mãe está desregulado e precisa trocar a pilha CMOS antes de usar o computador.',
        'O campo Tempo de atividade mede há quanto tempo o núcleo do Windows está sem reinício completo, não erro de data/hora do relógio.',
      ],
      [
        'O botão Desligar está quebrado e é necessário puxar o cabo de energia da tomada para zerar o contador.',
        'Desligar pela tomada pode corromper arquivos abertos e o sistema de arquivos; usar Reiniciar pelo Menu Iniciar é seguro e limpo.',
      ],
    ],
  },
  {
    id: 'ini-barra-tarefas-explorer-travado',
    level: 0,
    category: 'Sistema',
    prompt:
      'A barra de tarefas, o relógio e o Menu Iniciar congelaram completamente, mas o navegador e uma planilha do Excel aberta continuam respondendo normalmente. Qual ação resolve mais rápido sem perder o trabalho aberto?',
    correct: 1,
    relatedFlowId: 'explorer',
    answers: [
      [
        'Segurar o botão físico Power por 10 segundos para desligar o computador imediatamente.',
        'Forçar desligamento fecha o Excel sem salvar e é desnecessário quando apenas a interface da barra de tarefas travou.',
      ],
      [
        'Abrir o Gerenciador de Tarefas (`Ctrl + Shift + Esc`), localizar `Windows Explorer` (Explorador de Arquivos) e clicar em “Reiniciar”.',
        'Reiniciar apenas o processo `explorer.exe` destrava a barra de tarefas e o Menu Iniciar em segundos mantendo Word, Excel e navegador abertos.',
      ],
      [
        'Executar `sfc /scannow` imediatamente sem salvar os documentos abertos.',
        'O `sfc /scannow` demora vários minutos, exige elevação e não destrava a barra de tarefas na hora como reiniciar o Windows Explorer.',
      ],
    ],
  },
  {
    id: 'ini-bloquear-tela-win-l-atendimento',
    level: 0,
    category: 'Postura e segurança',
    prompt:
      'Durante um atendimento presencial no setor Financeiro, o computador ficou logado na conta do usuário com o sistema bancário aberto, e o usuário precisou atender uma ligação fora da sala enquanto você vai buscar um cabo reserva. O que fazer antes de se afastar da mesa?',
    correct: 2,
    relatedFlowId: 'login',
    answers: [
      [
        'Deixar a tela aberta apenas minimizando o navegador para não atrapalhar quando o usuário voltar.',
        'Minimizar a janela não protege a sessão autenticada — qualquer pessoa passando pela mesa consegue reabrir o sistema.',
      ],
      [
        'Desligar o monitor no botão físico para ninguém enxergar a tela enquanto você sai.',
        'Apagar só o monitor mantém o computador desbloqueado e pronto para uso imediato por terceiros.',
      ],
      [
        'Bloquear a tela imediatamente pressionando `Windows + L` antes de sair da mesa.',
        'Usar `Windows + L` protege a conta, preserva todas as janelas abertas e exige que apenas o titular desbloqueie a estação.',
      ],
    ],
  },
  {
    id: 'ini-codigo-mfa-por-chat',
    level: 0,
    category: 'Postura e segurança',
    prompt:
      'Em um atendimento remoto para reconfigurar o Outlook, surge a tela pedindo o código de 6 dígitos do aplicativo autenticador (MFA). O usuário oferece enviar o código pelo chat para “ir mais rápido”. Como agir?',
    correct: 0,
    relatedFlowId: 'login',
    answers: [
      [
        'Recusar receber o código pelo chat e orientar o próprio usuário a digitar a senha e aprovar/digitar o MFA diretamente na tela dele.',
        'Senhas e códigos MFA são estritamente pessoais e intransferíveis; nunca devem ser pedidos, recebidos em chat ou anotados em chamados.',
      ],
      [
        'Aceitar o código pelo chat apenas desta vez porque ele expira em 30 segundos e não gera risco.',
        'Mesmo códigos temporários validam identidade forte (segundo fator) e não podem ser solicitados pelo técnico — isso abre precedente grave para engenharia social.',
      ],
      [
        'Anotar o código no resumo do chamado como evidência de que o MFA foi validado durante o suporte.',
        'Jamais registre credenciais, códigos MFA ou chaves de recuperação em anotações ou chamados.',
      ],
    ],
  },
]
