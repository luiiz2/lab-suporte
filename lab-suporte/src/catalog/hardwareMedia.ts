import { q, result as r, type Flow } from '../model'

const hwRisk =
  'Nunca abra fontes, baterias ou gabinetes sem autorização técnica. Diante de cheiro de queimado, faísca ou bateria estufada, interrompa imediatamente.'
const mediaRisk =
  'Peça consentimento antes de abrir câmera ou microfone em testes e não exponha conversas ou reuniões confidenciais.'
const sysRisk =
  'Salve o trabalho aberto antes de reiniciar ou testar planos de energia.'
const accessRisk =
  'Nunca peça nem anote PINs ou senhas do titular durante testes biométricos.'

export const hardwareMediaFlows: Flow[] = [
  {
    id: 'bateria',
    title: 'Notebook não carrega ou bateria acaba rápido',
    description: '“Conectada, sem carregar”, fonte sem LED ou autonomia baixa.',
    keywords: 'bateria notebook carregador fonte nao carrega autonomia estufada tomada',
    test: 'Observe o ícone da bateria na barra de tarefas por alguns minutos e confirme aumento do percentual de carga.',
    category: 5,
    icon: 'power',
    risk: hwRisk,
    nodes: {
      start: q(
        'Há sinal de bateria estufada (carcaça aberta/touchpad levantado) ou cheiro de queimado?',
        [
          'Observe visualmente a base, o teclado e o touchpad do notebook sem pressionar.',
          'Se houver deformação na carcaça ou aquecimento anormal na fonte, interrompa o uso imediatamente.',
        ],
        'Bateria de íon-lítio inchada representa risco físico de vazamento ou incêndio e exige retirada imediata de operação.',
        ['Há deformação, estufamento ou risco físico.', 'risco'],
        ['Equipamento íntegro externamente, sem sinais de perigo.', 'fonte'],
      ),
      fonte: q(
        'O Windows reconhece o carregador conectado (“Conectado”) quando ligado em outra tomada?',
        [
          'Confira se o cabo de força está firme no bloco da fonte e teste outra tomada elétrica comprovada.',
          'Passe o mouse no ícone da bateria na barra de tarefas e leia a mensagem (ex.: “80% disponível — conectada, sem carregar” pode ser limite de conservação de bateria do fabricante).',
        ],
        'Testar tomada/encaixe e verificar software de conservação de carga evita trocar carregador bom.',
        ['Reconhece o carregador conectado.', 'conservacao'],
        ['Não reconhece o carregador (ou LED do conector não acende).', 'carregador'],
      ),
      risco: r(
        'Risco físico na bateria — interrompa o uso',
        'Desconecte da tomada se for seguro, não pressione a carcaça e afaste de calor. Não ligue o equipamento.',
        'Acione imediatamente a manutenção de hardware/segurança predial para recolhimento seguro.',
      ),
      conservacao: r(
        'Possível limite de carga (conservação) ou desgaste da bateria',
        'Confira se o utilitário oficial do fabricante limita a carga em 80% para preservar a vida útil. Se descarrega muito rápido, anote a autonomia média e brilho/apps em uso.',
        'Encaminhe para avaliação da saúde da bateria (relatório de bateria) pela equipe de hardware.',
      ),
      carregador: r(
        'Falha de alimentação no carregador ou conector de energia',
        'Verifique se o carregador tem a potência (Watts) homologada para o modelo do notebook e, se disponível, teste com carregador oficial compatível.',
        'Anote patrimônio e modelo da fonte/notebook para troca de carregador ou reparo do conector.',
      ),
    },
  },
  {
    id: 'touchpad',
    title: 'Touchpad do notebook parou de funcionar',
    description: 'Cursor não mexe no pad, toque bloqueado ou tecla Fn.',
    keywords: 'touchpad trackpad cursor notebook nao mexe bloqueado fn mouse',
    test: 'Deslize o cursor, clique e faça rolagem com dois dedos no touchpad confirmando resposta normal.',
    category: 5,
    icon: 'keyboard',
    risk: hwRisk,
    nodes: {
      start: q(
        'O touchpad está ativado nas Configurações do Windows e sem bloqueio pela tecla Fn?',
        [
          'Observe nas teclas F1–F12 se existe um ícone de touchpad riscado (pressione Fn + tecla correspondente ou toque duplo no canto superior esquerdo do touchpad, conforme o modelo).',
          'Com um mouse USB ou teclado (Windows + I), abra Bluetooth e dispositivos › Touchpad e confira se a chave está ativada e se “Deixar o touchpad ligado quando um mouse estiver conectado” está marcada.',
        ],
        'Quase metade dos chamados de touchpad parado é apenas o bloqueio acidental pela tecla Fn ou desativação automática ao plugar mouse.',
        ['Estava desativado/bloqueado e voltou a responder.', 'ok'],
        ['Está ativado no Windows, mas o cursor não reage no touchpad.', 'driver'],
      ),
      ok: r(
        'Touchpad reativado',
        'Mostre ao titular qual tecla de atalho bloqueia o touchpad para evitar acionamento acidental.',
        'Confirme movimento e clique esquerdo/direito.',
      ),
      driver: r(
        'Possível falha de driver I2C/HID ou hardware do touchpad',
        'Verifique no Gerenciador de Dispositivos (devmgmt.msc) se há alerta em Dispositivos de Interface Humana ou Mouse.',
        'Agende reinício normal da estação e, persistindo, encaminhe à manutenção de hardware/TI.',
      ),
    },
  },
  {
    id: 'tecladonote',
    title: 'Teclas do notebook falham ou digitam números',
    description: 'Letras viram números, tecla sem resposta ou repetição contínua.',
    keywords: 'teclado notebook teclas nao funcionam numeros numlock falhando tecla presa',
    test: 'Abra o Bloco de Notas e teste todas as fileiras principais de letras, números, Enter e Backspace.',
    category: 5,
    icon: 'keyboard',
    risk: hwRisk,
    nodes: {
      start: q(
        'As teclas erradas são apenas o bloco direito digitando números (ex.: U/I/O/J/K/L viram 4/5/6/1/2/3)?',
        [
          'Verifique se o NumLock embutido está ativado (Fn + NumLk) em notebooks compactos.',
          'Observe também se há migalhas ou tecla fisicamente presa ou afundada.',
        ],
        'NumLock embutido transforma letras em teclado numérico e parece falha de teclado.',
        ['Sim, eram letras virando números e desativar NumLock corrigiu.', 'ok'],
        ['Teclas específicas não digitam nada ou repetem sozinhas.', 'externo'],
      ),
      externo: q(
        'Um teclado USB externo autorizado funciona perfeitamente no mesmo notebook?',
        [
          'Conecte um teclado USB homologado em uma porta nativa do notebook e teste digitar as mesmas teclas no Bloco de Notas.',
          'Não remova teclas do notebook à força.',
        ],
        'Se o teclado USB funciona e o interno falha nas mesmas teclas, isola-se defeito físico no teclado integrado.',
        ['O teclado USB funciona normalmente.', 'troca'],
        ['O teclado USB também apresenta o mesmo comportamento estranho.', 'sistema'],
      ),
      ok: r(
        'Modo numérico (NumLock) desativado',
        'Confirme digitação normal de letras e acentos com o titular.',
        'Sem necessidade de troca de peça.',
      ),
      troca: r(
        'Indício de falha física no teclado interno do notebook',
        'Anote quais teclas falham, patrimônio e se houve relato de derramamento de líquido (nunca ligue se ainda estiver úmido).',
        'Encaminhe para manutenção de hardware; se autorizado, disponibilize teclado USB temporário.',
      ),
      sistema: r(
        'Comportamento ligado ao sistema operacional ou idioma',
        'Confira layout ABNT2 e opções de Acessibilidade › Teclado (Teclas de Filtro/Aderência).',
        'Consulte Teclado desconfigurado ou Lupa, alto contraste ou teclas presas.',
      ),
    },
  },
  {
    id: 'usbc',
    title: 'Porta USB-C não carrega ou não reconhece',
    description: 'Carregador USB-C fraco, adaptador sem vídeo ou porta só dados.',
    keywords: 'usb-c usbc thunderbolt carregador potencia adaptador hub nao reconhece',
    test: 'Conecte o carregador ou acessório homologado na porta correta e confirme carga/detecção estável.',
    category: 5,
    icon: 'power',
    risk: hwRisk,
    nodes: {
      start: q(
        'O notebook possui outra porta USB-C (ou ícone de raio/energia ao lado da porta)?',
        [
          'Observe os símbolos impressos ao lado das portas USB-C: raio (Thunderbolt), D (DisplayPort vídeo) ou bateria/tomada (Power Delivery).',
          'Em muitos notebooks, apenas uma das portas USB-C aceita carregamento ou saída de vídeo; carregadores de celular (15W–25W) não carregam notebooks que exigem 45W–65W+.',
        ],
        'Nem toda porta USB-C tem os mesmos recursos; checar o símbolo e a potência do carregador resolve boa parte dos casos.',
        ['Havia outra porta compatível ou carregador com potência insuficiente.', 'compat'],
        ['É a porta oficial correta com acessório homologado e não responde.', 'falha'],
      ),
      compat: r(
        'Incompatibilidade de porta ou potência do carregador/cabo',
        'Conecte na porta USB-C com símbolo de energia/vídeo e utilize apenas fonte e cabo homologados com a potência exigida pelo fabricante.',
        'Valide o ícone de carga ou o dispositivo conectado.',
      ),
      falha: r(
        'Porta USB-C sem resposta com acessório homologado',
        'Inspecione visualmente se há sujeira ou pino torto (sem inserir objetos metálicos) e teste se o mesmo acessório funciona em outro notebook.',
        'Anote patrimônio e modelo do notebook/acessório para diagnóstico de driver USB-C/firmware ou reparo físico.',
      ),
    },
  },
  {
    id: 'telapis',
    title: 'Tela piscando, cintilando ou brilho travado',
    description: 'Imagem tremendo, piscando intermitente ou controle de brilho inativo.',
    keywords: 'tela piscando cintilando flicker brilho travado escuro driver video hz',
    test: 'Observe a imagem estável por um minuto e confirme que o ajuste de brilho responde normalmente.',
    category: 5,
    icon: 'monitor',
    risk: hwRisk,
    nodes: {
      start: q(
        'Ao abrir o Gerenciador de Tarefas (Ctrl + Shift + Esc), a janela dele também pisca junto com a tela?',
        [
          'Pressione Ctrl + Shift + Esc e observe atentamente se o próprio Gerenciador de Tarefas pisca ou fica estável enquanto só o fundo/outro app pisca.',
          'Em monitor externo, confira antes o encaixe firme do cabo HDMI/DisplayPort.',
        ],
        'Se o Gerenciador de Tarefas NÃO pisca, é falha de aplicativo/Explorer; se ELE pisca junto, envolve driver de vídeo, cabo ou tela.',
        ['Sim, o Gerenciador de Tarefas também pisca (ou brilho travado).', 'video'],
        ['O Gerenciador de Tarefas fica firme; só um aplicativo ou fundo pisca.', 'app'],
      ),
      video: r(
        'Falha ligada ao driver de vídeo, taxa de atualização ou cabo/tela',
        'Teste reiniciar o driver de vídeo com Windows + Ctrl + Shift + B (a tela pisca 1 vez e emite um bipe). Confira Configurações › Tela › Tela avançada (taxa em Hz) e o cabo em monitores externos.',
        'Se o problema ocorrer só ao abrir/fechar a tampa do notebook ou continuar após atualizar driver homologado, encaminhe à manutenção de hardware.',
      ),
      app: r(
        'Falha restrita a um aplicativo ou ao Explorer',
        'Anote qual programa está aberto e teste encerrá-lo após salvar o trabalho.',
        'Consulte Barra de tarefas ou Explorador travado ou Aplicativo específico congelou.',
      ),
    },
  },
  {
    id: 'suspensao',
    title: 'Notebook não acorda da suspensão ou hiberna só',
    description: 'Tela preta após fechar tampa, hibernação inesperada ou travamento ao retornar.',
    keywords: 'suspensao suspender hibernar dormir tampa tela preta nao acorda energia',
    test: 'Teste suspender e retomar a sessão com a estação salva e confirme retorno limpo à tela de bloqueio.',
    category: 5,
    icon: 'power',
    risk: sysRisk,
    nodes: {
      start: q(
        'O equipamento tem LED de energia aceso/piscando mas a tela não volta ao mexer no mouse ou teclado?',
        [
          'Pressione brevemente uma tecla ou o botão liga/desliga uma única vez (sem segurar) e aguarde 10 segundos.',
          'Teste Windows + Ctrl + Shift + B para acordar o driver de vídeo sem desligar o computador.',
        ],
        'Muitas vezes o Windows acordou normalmente, mas apenas o vídeo/monitor externo não recebeu sinal de retorno.',
        ['O vídeo acordou com Windows + Ctrl + Shift + B ou tecla.', 'energia'],
        ['Continua sem imagem e sem resposta após aguardar.', 'trava'],
      ),
      energia: r(
        'Falha de retorno do vídeo ou ajuste de plano de energia',
        'Confira em Painel de Controle › Opções de Energia o comportamento ao fechar a tampa e verifique se há atualização de driver/BIOS pendente no Windows Update.',
        'Documente se ocorre apenas quando conectado à dock station ou monitor externo.',
      ),
      trava: r(
        'Travamento na transição de suspensão (Modern Standby)',
        'Anote se estava na bateria ou na dock station e verifique o log Sistema (eventvwr.msc) após a retomada segura.',
        'Encaminhe ao suporte N2 para revisar driver gráfico, firmware e política de energia corporativa.',
      ),
    },
  },
  {
    id: 'biometria',
    title: 'Leitor de digital ou reconhecimento facial falha',
    description: 'Windows Hello não reconhece digital ou câmera infravermelho.',
    keywords: 'biometria digital dedo rosto facial infravermelho windows hello sensor',
    test: 'Peça ao titular para bloquear (Windows + L) e testar desbloqueio biométrico uma vez.',
    category: 5,
    icon: 'keyround',
    risk: accessRisk,
    nodes: {
      start: q(
        'O sensor biométrico aparece normalmente sem erro em Gerenciador de Dispositivos › Dispositivos biométricos?',
        [
          'Abra devmgmt.msc e expanda “Dispositivos biométricos” (ou Câmeras para reconhecimento facial IR).',
          'Confira se a superfície do leitor está limpa e seca e se a trava da webcam não cobre o sensor infravermelho.',
        ],
        'Verificar detecção no Gerenciador de Dispositivos separa erro de hardware/driver de leitura ou política Windows Hello.',
        ['Aparece listado sem ícone de erro.', 'cadastro'],
        ['Não aparece ou exibe triângulo amarelo / código de erro.', 'driver'],
        'devmgmt.msc',
      ),
      cadastro: r(
        'Ajuste de leitura ou recadastro pelo titular',
        'Peça ao titular para limpar suavemente o sensor e testar novamente. Se permitido pela política, ele pode recadastrar a digital/rosto em Configurações › Contas › Opções de entrada.',
        'Se aparecer aviso “Algumas configurações são gerenciadas pela sua organização”, é restrição de política corporativa.',
      ),
      driver: r(
        'Driver ou módulo biométrico com erro',
        'Anote o nome do sensor e o código de erro em Propriedades › Geral.',
        'Solicite atualização de driver homologado pela TI ou avaliação de hardware.',
      ),
    },
  },
  {
    id: 'pendrive',
    title: 'Pendrive ou HD externo não aparece',
    description: 'Mídia USB não abre, bloqueio corporativo ou sem letra de unidade.',
    keywords: 'pendrive hd externo usb nao aparece unidade letra disco removivel bloqueado',
    test: 'Conecte apenas mídia autorizada pela política da empresa e confirme leitura segura no Explorador.',
    category: 5,
    icon: 'harddrive',
    risk: 'NUNCA conecte pendrives desconhecidos e NUNCA clique em “Formatar disco” se o Windows sugerir — isso apaga os dados.',
    nodes: {
      start: q(
        'A política da empresa permite o uso de pendrives e mídias USB removíveis nesta estação?',
        [
          'Confirme se a estação possui bloqueio corporativo de armazenamento removível (DLP / GPO — geralmente exibe “Acesso negado” ou nem monta a unidade).',
          'Confirme também se a mídia pertence à organização ou foi autorizada.',
        ],
        'Na maioria das empresas, portas USB de armazenamento são bloqueadas intencionalmente por segurança da informação.',
        ['Sim, o uso desta mídia USB é autorizado na estação.', 'porta'],
        ['Mídia não autorizada ou bloqueio por política corporativa.', 'politica'],
      ),
      porta: q(
        'A mídia aparece em outra porta USB nativa do computador (ou emite som de conexão)?',
        [
          'Teste em uma porta USB direta do computador (evitando hubs sem energia ou portas frontais frouxas).',
          'Observe se o Windows emite som de conexão ou mostra o item em Gerenciador de Dispositivos. Se aparecer janela pedindo para formatar, clique em Cancelar.',
        ],
        'Testar porta nativa separa porta/cabo com defeito de falha lógica ou física na mídia.',
        ['Emite som ou aparece no Gerenciador, mas sem letra/erro de leitura.', 'logico'],
        ['Não há nenhum sinal em nenhuma porta (nem LED na mídia).', 'fisico'],
      ),
      politica: r(
        'Armazenamento removível bloqueado por política de segurança',
        'Não tente contornar o bloqueio. Oriente o uso de canais aprovados (como OneDrive/SharePoint ou pasta de rede).',
        'Para exceção formal, oriente solicitação junto à Segurança da Informação.',
      ),
      logico: r(
        'Mídia detectada sem letra de unidade ou sistema de arquivos corrompido',
        'Não formate a unidade se houver dados importantes. Anote se aparece em Get-Volume ou Gerenciamento de Disco.',
        'Encaminhe ao suporte N2/dados para verificação segura sem perda de arquivos.',
      ),
      fisico: r(
        'Mídia ou cabo USB sem resposta elétrica',
        'Em HD externo, verifique o cabo USB e se a porta fornece corrente suficiente. Valide se outro dispositivo USB simples (ex.: mouse) funciona nessa porta.',
        'Se a porta do PC estiver normal com outros dispositivos, há forte indício de falha na mídia externa.',
      ),
    },
  },
  {
    id: 'ruido',
    title: 'Barulho incomum (ventoinha alta ou estalo)',
    description: 'Cooler acelerado constante, vibração ou clique repetitivo no disco.',
    keywords: 'barulho ruido ventoinha cooler alto estalo clique hd zumbido',
    test: 'Observe o funcionamento silencioso e normal da estação em repouso após intervenção autorizada.',
    category: 5,
    icon: 'thermometer',
    risk: hwRisk,
    nodes: {
      start: q(
        'O barulho é um estalo/clique rítmico metálico, faísca elétrica ou cheiro de queimado?',
        [
          'Escute atentamente sem abrir o gabinete: estalos repetitivos (“tec-tec”) podem indicar falha mecânica em HD; chiado elétrico/cheiro exige desligamento imediato.',
          'Observe se o ruído é apenas ar forte (ventoinha em alta rotação).',
        ],
        'Separar risco elétrico/falha mecânica de disco de ventoinha acelerada define a urgência de proteger dados e desligar.',
        ['Estalo mecânico repetitivo, faísca ou cheiro anormal.', 'urgente'],
        ['É apenas ruído constante de vento/ventoinha acelerada.', 'cooler'],
      ),
      urgente: r(
        'Risco físico ou falha mecânica — prioridade de proteção',
        'Em risco elétrico/cheiro, desligue e afaste-se seguindo protocolo de segurança. Em estalo de HD sem risco elétrico, priorize backup imediato e retire de uso.',
        'Acione imediatamente manutenção de hardware/infraestrutura.',
      ),
      cooler: r(
        'Ventoinha em alta rotação (carga ou ventilação)',
        'Confira se as saídas de ar estão desobstruídas e verifique no Gerenciador de Tarefas (Ctrl + Shift + Esc) se algum processo mantém a CPU alta continuamente.',
        'Se continuar fazendo ruído alto ou raspando mesmo em repouso, solicite limpeza interna ou troca do cooler pela manutenção.',
      ),
    },
  },
  {
    id: 'webcam',
    title: 'Webcam não dá imagem ou fica preta',
    description: 'Câmera apagada, trava física, privacidade ou erro 0xA00F4244.',
    keywords: 'webcam camera imagem preta desligada trava shutter privacidade 0xA00F4244',
    test: 'Abra o aplicativo Câmera do Windows com o titular e confirme imagem nítida.',
    category: 6,
    icon: 'video',
    risk: mediaRisk,
    nodes: {
      start: q(
        'O aplicativo nativo “Câmera” do Windows exibe a imagem normalmente?',
        [
          'Confira primeiro se a lente do notebook não está fechada pela tampa deslizante física (shutter) ou tecla Fn de câmera.',
          'Abra o menu Iniciar, pesquise “Câmera” e teste a visualização (fechando antes Teams/Zoom para não disputar a lente).',
        ],
        'Testar no aplicativo Câmera separa bloqueio de aplicativo/navegador de problema físico, privacidade ou driver no Windows.',
        ['Funciona normalmente no app Câmera do Windows.', 'app'],
        ['Fica preta ou mostra erro (ex.: 0xA00F4244) também no app Câmera.', 'privacidade'],
      ),
      privacidade: q(
        'As permissões em Configurações › Privacidade › Câmera estão ativadas e o dispositivo aparece em devmgmt.msc?',
        [
          'Abra Windows + I › Privacidade e segurança › Câmera e confirme acesso ativado.',
          'Abra devmgmt.msc e verifique se a câmera aparece listada em “Câmeras” sem alerta.',
        ],
        'Se a permissão estiver desligada ou o driver ausente, nenhum aplicativo consegue acessar a imagem.',
        ['Permissão ativa e câmera listada normalmente.', 'conflito'],
        ['Permissão estava desativada ou câmera ausente/com erro.', 'corrigir'],
        'devmgmt.msc',
      ),
      app: r(
        'Câmera funcional no Windows; ajuste no app ou navegador',
        'Selecione a webcam correta nas configurações do aplicativo de chamada e clique no ícone de cadeado da barra de endereços (se no navegador) para liberar Câmera.',
        'Garanta que nenhum outro aplicativo de vídeo esteja usando a lente ao mesmo tempo.',
      ),
      corrigir: r(
        'Permissão de privacidade desativada ou driver de câmera ausente',
        'Ative a permissão de câmera se permitido pela política. Se a câmera sumiu do Gerenciador de Dispositivos ou mostra erro, anote o código e modelo.',
        'Encaminhe para instalação de driver homologado ou manutenção da webcam.',
      ),
      conflito: r(
        'Câmera reconhecida sem imagem',
        'Anote o código exato exibido no app Câmera e teste após um reinício normal da estação (salvando trabalhos abertos).',
        'Persistindo, encaminhe ao suporte de hardware/antivírus (alguns EDRs têm proteção própria de webcam).',
      ),
    },
  },
  {
    id: 'eco',
    title: 'Eco, microfonia ou chiado em chamadas',
    description: 'Voz voltando na reunião, apito agudo ou ruído de fundo.',
    keywords: 'eco microfonia apito chiado ruido chamada reuniao teams zoom audio',
    test: 'Realize uma fala rápida em chamada de teste e confirme voz limpa sem retorno para os participantes.',
    category: 6,
    icon: 'mic',
    risk: mediaRisk,
    nodes: {
      start: q(
        'Há mais de uma pessoa na mesma sala conectada à mesma reunião com áudio/microfone abertos?',
        [
          'Observe ao redor se outro notebook ou celular na mesma mesa/sala também entrou na reunião com caixa de som ou microfone ligados.',
          'Verifique se o usuário está usando alto-falante do notebook com volume alto em vez de fone de ouvido.',
        ],
        'Dois microfones e alto-falantes ligados no mesmo ambiente físico criam eco e microfonia imediatos.',
        ['Sim, havia mais de um aparelho com áudio na mesma sala.', 'sala'],
        ['Apenas um aparelho na sala; o chiado ou eco persiste mesmo de fone.', 'fone'],
      ),
      sala: r(
        'Realimentação acústica entre aparelhos na sala',
        'Deixe apenas um dispositivo com microfone e alto-falante ativos na sala (nos demais, entre com áudio desligado/mudo e volume zerado).',
        'Valide na chamada se o eco cessou imediatamente.',
      ),
      fone: r(
        'Ajuste de supressão de ruído ou teste de headset',
        'Confira o encaixe firme do conector P2/USB, ative a supressão de ruído no Teams/Zoom e teste o microfone interno vs headset para isolar cabo com mau contato.',
        'Se o chiado acompanhar apenas o headset, solicite substituição do acessório.',
      ),
    },
  },
  {
    id: 'headset',
    title: 'Headset só funciona fone ou só microfone',
    description: 'Conector P2/TRRS, botão mudo no cabo ou dispositivo dividido.',
    keywords: 'headset fone ouvido p2 usb so sai som microfone nao pega cabo adaptador',
    test: 'Teste ouvir um som e gravar/verificar a barra de voz no Windows usando o mesmo headset.',
    category: 6,
    icon: 'volume2',
    risk: mediaRisk,
    nodes: {
      start: q(
        'O headset usa conector redondo P2 (3,5 mm) em um desktop que tem duas entradas separadas (verde e rosa)?',
        [
          'Observe o plugue do headset: um único pino P2 com 3 anéis (TRRS) precisa de entrada combinada (comum em notebooks) ou adaptador divisor Y em desktops com entrada verde (fone) + rosa (microfone).',
          'Em headsets USB, confira o botão de mudo físico no fio (muitas vezes acende LED vermelho) e se o mesmo headset aparece tanto em Saída quanto em Entrada em Windows + I › Sistema › Som.',
        ],
        'Plugar um headset P2 único apenas na saída verde do desktop faz o som tocar, mas deixa o microfone fisicamente desconectado.',
        ['Sim, plugue único P2 em desktop com entradas separadas.', 'divisor'],
        ['É headset USB ou notebook com entrada P2 combinada.', 'config'],
      ),
      divisor: r(
        'Incompatibilidade física de conector P2 (TRRS vs 2 pinos)',
        'É necessário um adaptador divisor P2 (1 fêmea TRRS para 2 machos fone + microfone) ou um headset USB homologado.',
        'Registre o modelo da estação e solicite o adaptador/headset adequado.',
      ),
      config: r(
        'Seleção de entrada/saída ou controle mudo no fio',
        'Verifique o botão mudo no cabo, desconecte e reconecte o headset e confirme em Configurações › Sistema › Som (e no app de chamada) que Saída e Entrada apontam para o headset.',
        'Se o microfone do headset continuar mudo em outro PC autorizado, solicite troca do acessório.',
      ),
    },
  },
  {
    id: 'projetor',
    title: 'Projetor ou TV da sala de reunião sem imagem',
    description: 'HDMI da mesa sem sinal, resolução incompatível ou projeção.',
    keywords: 'projetor tv sala reuniao hdmi sem sinal projecao apresentacao tela',
    test: 'Projete uma tela simples em modo Duplicar ou Estender e confirme imagem estável na TV/projetor.',
    category: 6,
    icon: 'monitor',
    risk: hwRisk,
    nodes: {
      start: q(
        'A TV ou projetor está ligado na entrada HDMI/fonte correta correspondente ao cabo da mesa?',
        [
          'Use o controle remoto ou botão Source/Input do projetor/TV para confirmar que está na porta HDMI onde o cabo está conectado.',
          'No notebook, pressione Windows + P e selecione “Duplicar” ou “Estender”.',
        ],
        'Em salas de reunião compartilhadas, é muito comum a TV ficar em HDMI 2 enquanto o cabo da mesa entra no HDMI 1.',
        ['Entrada correta selecionada e Windows + P em Duplicar/Estender.', 'sinal'],
        ['A TV/projetor estava em outra entrada ou Windows + P em “Somente tela do PC”.', 'ok'],
      ),
      ok: r(
        'Entrada de vídeo ou projeção ajustada',
        'Valide se a resolução e o áudio (caso deseje som na TV) estão corretos para a apresentação.',
        'Se necessário, oriente o titular sobre o atalho Windows + P.',
      ),
      sinal: r(
        'Cabo HDMI, adaptador ou resolução incompatível',
        'Teste se outro notebook projeta no mesmo cabo (se disponível) e confira se está usando adaptador USB-C/HDMI em porta compatível com vídeo. Reduza temporariamente a resolução para 1920×1080 se o projetor for antigo.',
        'Se falhar em dois notebooks no mesmo cabo da sala, acione manutenção audiovisual/infraestrutura da sala.',
      ),
    },
  },
  {
    id: 'compartilha',
    title: 'Não consegue compartilhar tela em reunião',
    description: 'Botão desabilitado, tela preta ao apresentar ou permissão.',
    keywords: 'compartilhar tela apresentar teams zoom meet botao cinza permissao reuniao',
    test: 'Compartilhe uma janela de teste sem dados confidenciais e confirme visualização com outro participante.',
    category: 6,
    icon: 'video',
    risk: 'Antes de compartilhar a tela inteira, feche e-mails, chats ou planilhas confidenciais — prefira compartilhar apenas a janela necessária.',
    nodes: {
      start: q(
        'O botão de compartilhar tela aparece desabilitado (cinza) na reunião?',
        [
          'Observe se o ícone de compartilhamento está bloqueado ou se a mensagem diz “Somente organizadores e apresentadores podem compartilhar”.',
          'Confirme se o usuário entrou como participante/convidado em uma reunião externa ou webinar.',
        ],
        'Quando o botão está bloqueado pelo organizador, nenhum ajuste local no computador libera o compartilhamento.',
        ['Sim, o botão está bloqueado pela reunião.', 'permissao'],
        ['O botão funciona, mas a tela aparece preta ou dá erro ao compartilhar.', 'tecnico'],
      ),
      permissao: r(
        'Permissão de apresentador restrita na reunião',
        'Peça ao organizador da reunião para promover o usuário a “Apresentador” ou liberar o compartilhamento nas opções da reunião.',
        'Não há falha na estação de trabalho.',
      ),
      tecnico: r(
        'Falha ao renderizar ou capturar janela/tela',
        'Teste compartilhar uma janela específica em vez da tela inteira. Se estiver no navegador, teste no aplicativo desktop oficial (ou vice-versa) e confira se há dois monitores com escalas muito diferentes.',
        'Se persistir com tela preta em todas as reuniões, encaminhe informando plataforma, navegador/app e driver de vídeo.',
      ),
    },
  },
  {
    id: 'audiobaixo',
    title: 'Som muito baixo ou saindo só de um lado',
    description: 'Mixer por aplicativo, balanço L/R ou volume físico do fone.',
    keywords: 'som baixo volume fraco um lado so esquerdo direito mixer balanco audio',
    test: 'Reproduza o teste de som do Windows e um áudio no aplicativo afetado confirmando volume equilibrado.',
    category: 6,
    icon: 'volume2',
    risk: mediaRisk,
    nodes: {
      start: q(
        'O som está baixo apenas em um programa (ex.: navegador ou Teams), mas normal no teste do Windows?',
        [
          'Clique com o botão direito no ícone de alto-falante da barra de tarefas e abra “Abrir mixer de volume”.',
          'Observe a barra individual de volume do aplicativo afetado e a rodinha/botão físico de volume no cabo do fone ou na caixa de som.',
        ],
        'O Mixer de Volume do Windows permite reduzir o volume de um único aplicativo para 5% enquanto o volume geral marca 100%.',
        ['Sim, só um aplicativo estava baixo no mixer.', 'mixer'],
        ['Está baixo ou só de um lado em todo o computador.', 'balanco'],
      ),
      mixer: r(
        'Volume individual reduzido no Mixer ou no aplicativo',
        'Ajuste o controle do aplicativo no Mixer de Volume e no próprio player/navegador (confira também se a aba do navegador não está silenciada).',
        'Valide o volume em um áudio de teste.',
      ),
      balanco: r(
        'Balanço L/R, encaixe P2 ou defeito no fone/caixa',
        'Abra Configurações › Sistema › Som › dispositivo de saída › Propriedades e confira se Canal Esquerdo e Direito estão equilibrados. Em cabo P2, verifique encaixe até o fim.',
        'Se continuar saindo só de um lado com o balanço centralizado, teste outro fone para confirmar desgaste do cabo.',
      ),
    },
  },
  {
    id: 'video_trava',
    title: 'Vídeo congela ou áudio corta em reuniões',
    description: 'Chamada robotizada, atraso de voz ou travamento de câmera.',
    keywords: 'video congela audio corta voz robotica travando reuniao teams zoom lag',
    test: 'Acompanhe uma chamada de teste por dois minutos confirmando áudio contínuo e sem cortes.',
    category: 6,
    icon: 'video',
    risk: mediaRisk,
    nodes: {
      start: q(
        'CPU ou Memória passam de 85% no Gerenciador de Tarefas durante a chamada?',
        [
          'Com a reunião aberta, pressione Ctrl + Shift + Esc e observe CPU, Memória e Wi-Fi/Ethernet na guia Desempenho.',
          'Observe se há dezenas de abas de navegador, planilhas pesadas ou filtros/efeitos de fundo virtual ativos ao mesmo tempo.',
        ],
        'Separar sobrecarga local (CPU/RAM saturadas) de instabilidade de rede/Wi-Fi evita mexer na rede quando o gargalo é o PC.',
        ['Sim, CPU ou RAM ficam acima de 85% durante a reunião.', 'recursos'],
        ['CPU e RAM ficam folgadas; apenas a voz/imagem picota.', 'rede'],
        'taskmgr',
      ),
      recursos: r(
        'Sobrecarga de CPU/memória durante videoconferência',
        'Com o titular, feche abas e aplicativos pesados dispensáveis durante a reunião e teste desativar efeitos pesados de fundo/câmera HD.',
        'Se o computador tiver pouca RAM e travar mesmo só com a reunião aberta, registre a capacidade e encaminhe para avaliação.',
      ),
      rede: r(
        'Oscilação de rede ou latência afetando a chamada',
        'Compare se desligar a própria câmera estabiliza o áudio e confira o nível de sinal Wi-Fi (netsh wlan show interfaces) ou uso de VPN.',
        'Use Wi-Fi cai ao mudar de sala ou Internet lenta ou instável e reporte horário e rede à equipe de redes.',
      ),
    },
  },
]

export const hardwareMediaExamples: Record<string, [string, string]> = {
  'bateria.start': [
    'Base do notebook levantada, fresta aberta próxima ao touchpad ou teclado abaulado',
    'Diante de qualquer estufamento ou deformação física, marque Sim e interrompa o uso imediatamente.',
  ],
  'touchpad.start': [
    'Tecla F6 com ícone de touchpad riscado pressionada sem querer\nou Configurações › Touchpad: [Desativado]',
    'Marque Sim se reativar o touchpad pelo atalho ou pelas Configurações restaurou o cursor.',
  ],
  'tecladonote.start': [
    'Usuário tenta digitar “julio” e aparece “14356”',
    'Marque Sim — isso é o modo NumLock embutido ativado no teclado compacto do notebook.',
  ],
  'usbc.start': [
    'Carregador de celular 20W conectado no notebook (exige 65W) ou porta USB-C sem símbolo de raio/energia',
    'Marque Sim quando a falha vem de carregador de baixa potência ou porta USB-C sem suporte àquela função.',
  ],
  'telapis.start': [
    'Tela inteira pisca, inclusive a janela do Gerenciador de Tarefas (Ctrl+Shift+Esc)',
    'Marque Sim quando o Gerenciador de Tarefas pisca junto. Se só o aplicativo atrás dele pisca, marque Não.',
  ],
  'suspensao.start': [
    'LED de energia aceso, tela preta após levantar a tampa → Windows + Ctrl + Shift + B acorda a tela',
    'Marque Sim se o atalho de reinício do vídeo ou uma tecla trouxer a tela de volta.',
  ],
  'biometria.start': [
    'devmgmt.msc › Dispositivos biométricos › Synaptics Fingerprint Sensor (com triângulo amarelo — Código 10)',
    'Marque Não quando o dispositivo estiver ausente ou com alerta de erro no Gerenciador de Dispositivos.',
  ],
  'pendrive.start': [
    'Política corporativa: “Acesso negado” ao abrir unidade removível F: (bloqueio DLP)',
    'Marque Não se o uso de pendrive não for liberado pela política da organização.',
  ],
  'ruido.start': [
    'Estalos rítmicos metálicos vindos do gabinete a cada 2 segundos enquanto arquivos travam',
    'Marque Sim para estalos mecânicos, cheiro de queimado ou chiado elétrico — exige ação imediata.',
  ],
  'webcam.start': [
    'App Câmera do Windows → Imagem nítida\nTeams → Tela preta',
    'Marque Sim quando a webcam funciona no app nativo Câmera do Windows.',
  ],
  'eco.start': [
    'Dois colegas na mesma sala de reunião entraram no Teams no próprio notebook com microfone e som ligados',
    'Marque Sim quando houver mais de um dispositivo na mesma sala com áudio ativo na chamada.',
  ],
  'headset.start': [
    'Desktop com entrada verde (fone) e rosa (microfone) + headset de celular com apenas 1 pino P2',
    'Marque Sim quando um plugue P2 único está ligado em um desktop de duas entradas separadas.',
  ],
  'projetor.start': [
    'TV da sala em HDMI 2 · Cabo da mesa conectado em HDMI 1\nApós mudar para HDMI 1 e Win+P › Duplicar → Imagem OK',
    'Marque Não se a TV estava na entrada errada ou o Windows + P estava em “Somente tela do computador”.',
  ],
  'compartilha.start': [
    'Teams: ícone Compartilhar acinzentado — “Somente organizadores e apresentadores podem compartilhar”',
    'Marque Sim quando o próprio aplicativo bloquear o botão por perfil da reunião.',
  ],
  'audiobaixo.start': [
    'Mixer de Volume: Alto-falantes 80% · Google Chrome 6%',
    'Marque Sim quando apenas um aplicativo específico está com volume reduzido no mixer.',
  ],
  'video_trava.start': [
    'Gerenciador de Tarefas durante chamada: CPU 96% · Memória 94% (35 abas abertas + efeito de fundo)',
    'Marque Sim quando CPU ou RAM ultrapassam 85% durante a reunião.',
  ],
}
