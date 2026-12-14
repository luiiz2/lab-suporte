import { q, result as r, type Flow } from '../model'

const printRisk =
  'Respeite a temperatura de fusores/peças internas. Não remova peças fixas nem altere filas de outros setores.'
const sysRisk =
  'Salve o trabalho aberto antes de reiniciar ou encerrar tarefas. Não desative proteções nem altere o registro sem aprovação.'

export const printSystemFlows: Flow[] = [
  {
    id: 'scanner',
    title: 'Scanner ou digitalização não funciona',
    description: 'Falha ao digitalizar para o PC, pasta de rede ou e-mail.',
    keywords: 'scanner digitalizar digitalizacao multifuncional adf smb email wia',
    test: 'Realize uma digitalização de teste (folha simples sem dados sensíveis) e confirme a chegada do arquivo no destino.',
    category: 3,
    icon: 'printer',
    risk: printRisk,
    nodes: {
      start: q(
        'A digitalização falha direto no painel da multifuncional (para pasta/e-mail) ou no computador (USB/app)?',
        [
          'Confirme com o usuário se ele inicia a digitalização no painel da impressora (Scan to Folder / Scan to Email) ou em um aplicativo no Windows.',
          'Anote o código ou mensagem exibida no visor da multifuncional, se houver.',
        ],
        'Digitalização pelo painel depende da rede/credenciais configuradas na multifuncional; pelo PC depende do driver/app local.',
        ['Falha direto no painel da multifuncional (pasta ou e-mail).', 'painel'],
        ['Falha no aplicativo de scanner no computador.', 'pc'],
      ),
      painel: q(
        'A multifuncional imprime normalmente pela rede agora?',
        [
          'Verifique se o equipamento está online na rede e se outro colega consegue digitalizar no mesmo aparelho.',
          'Alterações recentes de senha da conta de serviço SMB/SMTP costumam derrubar o scanner para pasta/e-mail mesmo com impressão funcionando.',
        ],
        'Separar queda de rede do equipamento de erro de conta/pasta SMB orienta o encaminhamento exato.',
        ['Imprime normal; só a digitalização para pasta/e-mail falha.', 'destino'],
        ['A multifuncional também está fora da rede ou com erro no painel.', 'rede'],
      ),
      destino: r(
        'Configuração de destino SMB ou SMTP na multifuncional',
        'Anote o IP/patrimônio da multifuncional, pasta/e-mail de destino e a mensagem exata do painel.',
        'Encaminhe ao suporte de impressão/infraestrutura para revisar conta de serviço, porta SMB/SMTP ou permissão na pasta.',
      ),
      rede: r(
        'Multifuncional indisponível ou com alerta',
        'Verifique cabos e avisos no painel físico do equipamento.',
        'Consulte Impressora não imprime ou acione manutenção de impressão.',
      ),
      pc: r(
        'Falha no driver ou aplicativo de scanner no Windows',
        'Confirme o cabo USB/rede, teste o aplicativo oficial homologado (ou Scanner do Windows) e confira Gerenciador de Dispositivos.',
        'Se o scanner não aparecer ou retornar erro de driver, solicite reinstalação do pacote aprovado pela TI.',
      ),
    },
  },
  {
    id: 'atolamento',
    title: 'Papel atolado ou puxando várias folhas',
    description: 'Obstrução na bandeja, folhas coladas ou rolete desgastado.',
    keywords: 'papel atolado enroscado bandeja puxa varias folhas impressora jam',
    test: 'Após liberação segura, imprima duas páginas de teste simples e confirme passagem limpa sem enroscar.',
    category: 3,
    icon: 'printer',
    risk: printRisk,
    nodes: {
      start: q(
        'O painel indica onde o papel está preso e é possível acessar a tampa com segurança?',
        [
          'Leia o diagrama/aviso no visor da impressora (bandeja 1, traseira, frente ou alimentador superior).',
          'Evite tocar em áreas quentes (fusor) e nunca use objetos pontiagudos (tesoura/chave) para puxar papel.',
        ],
        'Abrir a tampa correta e puxar devagar no sentido do papel evita rasgar fragmentos dentro dos sensores.',
        ['Acesso seguro à área indicada pelo painel.', 'retirar'],
        ['Papel rasgado internamente ou área de difícil acesso.', 'manutencao'],
      ),
      retirar: q(
        'Após conferir o papel na bandeja (seco, alinhado e sem grampos), o atolamento se repete?',
        [
          'Retire a folha presa puxando suavemente com as duas mãos sem rasgar.',
          'Folheie a pilha de papel na bandeja, ajuste as guias laterais sem apertar demais e verifique se a gramatura está correta.',
        ],
        'Papel úmido, amassado ou guias tortas causam atolamento recorrente; se repetir com papel novo, indica desgaste mecânico.',
        ['Continua atolando ou puxando várias folhas mesmo com papel bom.', 'manutencao'],
        ['Voltou a passar folhas normalmente.', 'ok'],
      ),
      ok: r(
        'Atolamento resolvido e bandeja conferida',
        'Oriente a manter papel armazenado em local seco e remover grampos/clipes antes de usar o alimentador.',
        'Confirme uma impressão simples com o titular.',
      ),
      manutencao: r(
        'Necessária manutenção mecânica na impressora',
        'Não force engrenagens nem desmonte o equipamento. Anote patrimônio, modelo e código de atolamento do painel.',
        'Acione a equipe de manutenção/fornecedor (possível desgaste de rolete ou fragmento interno).',
      ),
    },
  },
  {
    id: 'qualidade',
    title: 'Impressão manchada, clara ou com listras',
    description: 'Falha de toner, cilindro, riscos verticais ou texto apagado.',
    keywords: 'mancha listra riscada clara fraca toner cilindro tambor qualidade impressao',
    test: 'Imprima uma página de relatório/configuração direto no painel do equipamento e avalie a nitidez.',
    category: 3,
    icon: 'printer',
    risk: printRisk,
    nodes: {
      start: q(
        'A página de status impressa direto pelo painel da impressora também sai manchada ou fraca?',
        [
          'Pelo menu físico do próprio equipamento, imprima uma página de status/suprimentos (sem usar o computador).',
          'Observe também o percentual restante de toner/tinta e unidade de imagem (cilindro) exibido no painel.',
        ],
        'Se o defeito aparece direto no relatório interno, o problema é físico (suprimento/fusor/cilindro), não driver do Windows.',
        ['Sim, o relatório interno também sai com falha.', 'suprimento'],
        ['O relatório interno sai perfeito; só falha imprimindo do PC.', 'driver'],
      ),
      suprimento: r(
        'Suprimento baixo ou desgaste físico de imagem',
        'Anote os níveis de toner e cilindro exibidos no relatório e se há mancha repetitiva ou risco contínuo.',
        'Substitua apenas suprimento oficial autorizado (se aplicável ao seu escopo) ou acione o fornecedor/manutenção.',
      ),
      driver: r(
        'Ajuste de qualidade ou modo rascunho no computador',
        'Confira em Preferências de Impressão se o modo Economia de Toner/Rascunho está ativado ou se o problema ocorre apenas em um PDF/imagem específico.',
        'Compare imprimindo outro documento simples antes de solicitar revisão de driver.',
      ),
    },
  },
  {
    id: 'spooler',
    title: 'Serviço de impressão (Spooler) para sozinho',
    description: 'Impressoras somem da lista ou erro “Spooler não está em execução”.',
    keywords: 'spooler servico impressao parou sumiu impressoras get-service erro',
    test: 'Verifique que Get-Service Spooler permanece em Running e que a fila exibe as impressoras normalmente.',
    category: 3,
    icon: 'printer',
    risk: printRisk,
    nodes: {
      start: q(
        'O comando Get-Service Spooler mostra Status como Stopped (Parado)?',
        [
          'Abra Windows + R, digite powershell e tecle Enter.',
          'Execute o comando abaixo e leia a coluna Status do serviço Spooler.',
        ],
        'Quando o Spooler para, todas as impressoras locais somem ou retornam erro imediato ao abrir a tela de impressão.',
        ['Status está Stopped (Parado).', 'parado'],
        ['Status está Running (Em execução).', 'ativo'],
        'Get-Service Spooler',
      ),
      parado: r(
        'Serviço de Spooler interrompido',
        'Registre se o travamento começou ao enviar um arquivo específico (PDF/planilha pesada) ou após instalar driver.',
        'Encaminhe à equipe com permissão administrativa para limpar a fila travada com segurança e reiniciar/revisar o Spooler.',
      ),
      ativo: r(
        'Spooler em execução normalmente',
        'O serviço local está ativo; o problema está na fila específica, porta ou permissão.',
        'Siga Impressora não imprime ou Impressora compartilhada.',
      ),
    },
  },
  {
    id: 'etiqueta',
    title: 'Impressora térmica ou de etiquetas desalinhada',
    description: 'Etiqueta cortada, pulando folhas ou impressão em branco.',
    keywords: 'zebra argox termica etiqueta codigo barras desalinhada ribbon calibrar',
    test: 'Imprima duas etiquetas de teste autorizadas e confirme alinhamento no espaço (gap) e leitura do código.',
    category: 3,
    icon: 'printer',
    risk: printRisk,
    nodes: {
      start: q(
        'A impressora térmica imprime em branco ou o texto sai deslocado/cortando entre etiquetas?',
        [
          'Observe o rolo de etiquetas e, se usar transferência térmica, verifique se o ribbon (fita) está intacto e sem enrosco.',
          'Verifique se a tampa está totalmente travada nos dois lados.',
        ],
        'Impressão em branco costuma ser etiqueta invertida ou falta de ribbon; deslocamento indica tamanho incorreto ou calibração do sensor.',
        ['Imprime deslocado, pulando etiquetas ou cortado.', 'tamanho'],
        ['Sai completamente em branco ou com LED vermelho.', 'midia'],
      ),
      tamanho: r(
        'Tamanho da etiqueta ou calibração do sensor',
        'Confira nas Preferências da Impressora no Windows se largura, altura e tipo de sensor (espaço/marca preta) batem com o rolo instalado.',
        'Execute a calibração de mídia conforme o manual do modelo (ex.: Zebra/Argox) ou solicite apoio do suporte de impressão.',
      ),
      midia: r(
        'Verificação de mídia, ribbon ou tampa aberta',
        'Confirme se a etiqueta é térmica direta ou exige ribbon, se o rolo não está invertido e se a tampa fechou com clique firme.',
        'Se o LED de erro persistir, anote modelo e padrão de piscadas e acione manutenção.',
      ),
    },
  },
  {
    id: 'liberacao',
    title: 'Impressão segura com crachá ou PIN falha',
    description: 'Fila Follow-Me / pull-print não lista documentos ou não lê crachá.',
    keywords: 'cracha pin liberacao follow me pull print papercut ndd segura cota',
    test: 'Envie uma página simples na fila segura oficial e confirme a liberação no equipamento autorizado.',
    category: 3,
    icon: 'printer',
    risk: printRisk,
    nodes: {
      start: q(
        'O leitor da impressora reconhece o crachá/PIN e abre a conta do usuário na tela?',
        [
          'Peça ao titular para encostar o crachá no leitor (ou digitar o próprio PIN sem revelar a você) e observar a tela.',
          'Confirme se o documento foi enviado para a fila segura oficial (e não para outra fila local).',
        ],
        'Separar falha na leitura do crachá de documento enviado para a fila errada resolve a maioria dos casos rapidamente.',
        ['Abre a conta, mas o documento não aparece ou não libera.', 'fila'],
        ['O leitor não lê o crachá ou diz usuário não cadastrado.', 'cracha'],
      ),
      fila: r(
        'Documento ausente na fila segura ou limite de cota',
        'Confira no PC qual impressora foi escolhida no aplicativo, se o usuário está logado com a conta corporativa certa e se há aviso de cota excedida.',
        'Se o trabalho foi enviado para a fila certa e não aparece no servidor, encaminhe ao administrador de bilhetagem.',
      ),
      cracha: r(
        'Leitor ou vínculo do crachá não reconhecido',
        'Teste se o crachá funciona em outro equipamento próximo (ou se outro colega consegue ler no mesmo leitor).',
        'Se falhar só esse crachá, solicite vínculo/recadastro; se falhar para todos, acione manutenção do leitor.',
      ),
    },
  },
  {
    id: 'pdfprint',
    title: 'Imprimir ou salvar em PDF falha',
    description: 'Microsoft Print to PDF trava, cria arquivo 0 KB ou dá erro.',
    keywords: 'pdf imprimir salvar microsoft print to pdf zero kb erro gerar',
    test: 'Gere um arquivo PDF de teste em uma pasta local simples (ex.: Documentos) e abra para conferir o conteúdo.',
    category: 3,
    icon: 'printer',
    risk: sysRisk,
    nodes: {
      start: q(
        'O nome do arquivo ou pasta de destino tem caracteres especiais ou fica em pasta de rede?',
        [
          'Observe se o nome escolhido contém vírgulas incomuns, acentos longos ou símbolos e se a pasta destino está em um servidor de rede.',
          'Teste salvar em uma pasta local simples (ex.: Documentos) com nome curto sem símbolos (ex.: teste.pdf).',
        ],
        'O Microsoft Print to PDF falha frequentemente com caminhos de rede longos, falta de espaço ou caracteres especiais no nome.',
        ['Funcionou ao salvar localmente com nome simples.', 'resolvido'],
        ['Continua falhando ou gera arquivo 0 KB mesmo localmente.', 'falha'],
      ),
      resolvido: r(
        'Restrição de caminho ou nome no destino anterior',
        'Oriente o usuário a gerar o PDF localmente com nome simples e depois mover para a pasta autorizada (ou usar “Salvar como PDF” do próprio Word/Excel).',
        'Confirme que o arquivo gerado abre normalmente.',
      ),
      falha: r(
        'Falha na impressora virtual Microsoft Print to PDF',
        'Verifique espaço livre em C: (Get-Volume) e se o serviço Spooler está em execução.',
        'Encaminhe à TI para reparo do recurso Microsoft Print to PDF ou uso do leitor/conversor corporativo.',
      ),
    },
  },
  {
    id: 'configprint',
    title: 'Impressão sai frente e verso, cor ou bandeja errada',
    description: 'Documento ignora formato, orientação, duplex ou colorido.',
    keywords: 'frente verso duplex colorido preto branco bandeja tamanho a4 carta',
    test: 'Imprima uma página de teste a partir do aplicativo usado e confirme o formato e a cor esperados.',
    category: 3,
    icon: 'printer',
    risk: printRisk,
    nodes: {
      start: q(
        'A configuração errada acontece em todos os aplicativos ou apenas em um programa (ex.: PDF ou navegador)?',
        [
          'Compare as opções na janela de impressão do aplicativo (Mais configurações / Propriedades da impressora) com um arquivo simples no Bloco de Notas.',
          'Observe se a política da empresa trava impressão em preto e branco ou frente e verso por padrão.',
        ],
        'Muitos aplicativos (Chrome, Edge, Adobe) mantêm preferências próprias separadas do padrão do Windows.',
        ['Só acontece em um aplicativo específico.', 'app'],
        ['Acontece em qualquer programa.', 'padrao'],
      ),
      app: r(
        'Preferência salva no aplicativo',
        'Ajuste tamanho do papel (A4 vs Carta), orientação, frente/verso e cor direto nas propriedades de impressão do aplicativo afetado.',
        'Refaça o teste com uma página.',
      ),
      padrao: r(
        'Padrão da fila ou política corporativa de impressão',
        'Confira Configurações › Impressoras › Preferências de impressão. Se as opções estiverem bloqueadas (acinzentadas), é regra de política corporativa.',
        'Para exceção de impressão colorida ou bandeja específica, oriente abertura de solicitação formal.',
      ),
    },
  },
  {
    id: 'bootloop',
    title: 'Windows trava em “Preparando Reparo Automático”',
    description: 'Loop de inicialização, tela azul de recuperação ou reparo travado.',
    keywords: 'reparo automatico loop boot inicializacao winre nao inicia recuperacao',
    test: 'Após liberação e recuperação pela equipe autorizada, confirme inicialização normal até a tela de login.',
    category: 4,
    icon: 'refreshcw',
    risk: 'NUNCA clique em “Restaurar o PC” removendo arquivos nem formate o disco sem autorização e verificação de backup.',
    nodes: {
      start: q(
        'Há pendrive, HD externo ou dock USB conectado que possa interferir na inicialização?',
        [
          'Observe todas as portas USB do equipamento e desconecte mídias removíveis externas antes de tentar uma única reinicialização.',
          'Anote se o problema surgiu logo após uma atualização do Windows ou queda de energia.',
        ],
        'Remover mídias externas afasta erro de boot antes de acionar recuperação avançada.',
        ['Havia mídia externa e sem ela o Windows iniciou.', 'ok'],
        ['Continua entrando em Reparo Automático / Opções Avançadas.', 'recuperacao'],
      ),
      ok: r(
        'Inicialização normalizada sem mídia externa',
        'Oriente a manter pendrives desconectados ao ligar o computador e verifique o histórico de atualizações.',
        'Acompanhe se o próximo reinício ocorre normalmente.',
      ),
      recuperacao: r(
        'Falha persistente de inicialização do Windows',
        'Não execute restauração destrutiva. Anote patrimônio, se o disco usa BitLocker, eventuais códigos exibidos e se houve queda de energia ou update recente.',
        'Encaminhe ao suporte N2/infraestrutura para diagnóstico do disco, desinstalação controlada de atualização recente ou preservação de dados.',
      ),
    },
  },
  {
    id: 'iniciolento',
    title: 'Computador demora muito para ligar e entrar',
    description: 'Inicialização lenta, excesso de programas abrindo juntos.',
    keywords: 'demora ligar iniciar lento boot startup aplicativos inicializacao',
    test: 'Após ajuste autorizado, acompanhe uma reinicialização normal e compare o tempo até abrir o sistema.',
    category: 4,
    icon: 'activity',
    risk: sysRisk,
    nodes: {
      start: q(
        'Há muitos aplicativos não essenciais habilitados na guia Aplicativos de Inicialização?',
        [
          'Abra o Gerenciador de Tarefas (Ctrl + Shift + Esc) e clique em Aplicativos de Inicialização (ou Inicializar no Windows 10).',
          'Observe os itens com status “Habilitado” e “Impacto na inicialização: Alto”, sem desativar antivírus, VPN ou agentes da TI.',
        ],
        'Programas pesados iniciando juntos no login consomem disco e CPU nos primeiros minutos de uso.',
        ['Há vários programas dispensáveis com impacto alto.', 'apps'],
        ['Poucos itens na inicialização; a demora acontece antes ou no login.', 'sistema'],
        'taskmgr',
      ),
      apps: r(
        'Excesso de programas na inicialização do usuário',
        'Com consentimento e respeitando a política local, desabilite apenas aplicativos pessoais/dispensáveis (nunca agentes corporativos ou antivírus).',
        'Registre os itens ajustados e valide no próximo reinício.',
      ),
      sistema: r(
        'Demora antes do desktop (disco, rede ou políticas de logon)',
        'Observe se o equipamento usa HD mecânico ou SSD, espaço livre em C: e se a demora ocorre na tela “Bem-vindo / Aplicando configurações”.',
        'Encaminhe ao suporte N2 com patrimônio, tipo de disco e tempo aproximado de boot.',
      ),
    },
  },
  {
    id: 'explorer',
    title: 'Barra de tarefas ou Explorador travado',
    description: 'Área de trabalho sem ícones, pastas não abrem ou relógio congelado.',
    keywords: 'explorer barra tarefas area de trabalho desktop travou congelou pastas',
    test: 'Abra o Explorador (Windows + E), o menu Iniciar e alterne entre duas janelas confirmando resposta imediata.',
    category: 4,
    icon: 'appwindow',
    risk: sysRisk,
    nodes: {
      start: q(
        'O Gerenciador de Tarefas (Ctrl + Shift + Esc) abre normalmente?',
        [
          'Pressione Ctrl + Shift + Esc e aguarde alguns segundos.',
          'Observe se o ponteiro do mouse se move e se outros programas já abertos ainda respondem.',
        ],
        'Se o Gerenciador de Tarefas abre, apenas a interface do Windows (Explorer) travou — não é necessário desligar o PC no botão.',
        ['Sim, o Gerenciador de Tarefas abre.', 'reiniciar_exp'],
        ['Nem Ctrl + Shift + Esc nem Ctrl + Alt + Del respondem.', 'travado'],
      ),
      reiniciar_exp: r(
        'Travamento localizado no Windows Explorer',
        'No Gerenciador de Tarefas › Processos, localize “Windows Explorer” (ícone de pasta amarela) e use a opção “Reiniciar” (sem perder programas abertos).',
        'Se voltar a travar ao abrir uma pasta de rede específica ou arquivo, anote o caminho e encaminhe ao suporte.',
      ),
      travado: r(
        'Travamento completo da estação',
        'Aguarde brevemente se houver atividade intensa de disco (LED piscando). Teste Windows + Ctrl + Shift + B para descartar congelamento só do vídeo.',
        'Persistindo sem resposta, documente a tarefa em andamento antes de seguir o procedimento de reinício seguro.',
      ),
    },
  },
  {
    id: 'menupesq',
    title: 'Menu Iniciar ou busca do Windows não responde',
    description: 'Clique no Iniciar não abre ou digitar na busca não mostra nada.',
    keywords: 'menu iniciar pesquisa busca windows nao abre nao digita taskbar',
    test: 'Pressione a tecla Windows, digite “Bloco de Notas” e confirme que o menu e o resultado aparecem normalmente.',
    category: 4,
    icon: 'appwindow',
    risk: sysRisk,
    nodes: {
      start: q(
        'Outros atalhos como Windows + E e Windows + R funcionam normalmente?',
        [
          'Teste pressionar Windows + E (Explorador) e Windows + R (Executar).',
          'Confira se o teclado não está com a tecla Windows travada/desativada (em teclados com modo jogo/Win Lock).',
        ],
        'Separar tecla física bloqueada de falha no componente de busca/Iniciar do Windows economiza tempo.',
        ['Sim, Windows + E e Windows + R funcionam; só o Iniciar/busca falha.', 'perfil'],
        ['Nenhuma combinação com a tecla Windows funciona.', 'teclado'],
      ),
      perfil: r(
        'Falha na interface do Menu Iniciar ou serviço de pesquisa',
        'Reinicie o processo Windows Explorer no Gerenciador de Tarefas ou agende um reinício normal da estação após salvar trabalhos.',
        'Se persistir após reiniciar (e em apenas um perfil), encaminhe à TI para verificar o serviço Windows Search ou perfil.',
      ),
      teclado: r(
        'Tecla Windows bloqueada ou falha no teclado',
        'Teste clicar no ícone Iniciar com o mouse e confira se há tecla Fn + Win Lock no teclado.',
        'Consulte Teclado ou mouse se outras teclas também falharem.',
      ),
    },
  },
  {
    id: 'defender',
    title: 'Antivírus bloqueou arquivo ou alerta de ameaça',
    description: 'Windows Defender / EDR exibiu alerta ou moveu arquivo para quarentena.',
    keywords: 'antivirus defender edr malware virus quarentena bloqueou ameaca phishing seguranca',
    test: 'Só libere a estação após validação da equipe de Segurança da Informação.',
    category: 4,
    icon: 'shieldalert',
    risk: 'NUNCA desative o antivírus/EDR nem restaure arquivos da quarentena sem autorização expressa da equipe de Segurança.',
    nodes: {
      start: q(
        'O alerta surgiu ao abrir um e-mail, anexo, link desconhecido ou pendrive externo?',
        [
          'Peça ao usuário para NÃO clicar em nada adicional e NÃO fechar o aviso antes de anotar o nome exato da ameaça e o caminho do arquivo.',
          'Observe se há comportamento suspeito (janelas inesperadas, arquivos renomeados ou lentidão repentina).',
        ],
        'Classificar rapidamente um possível incidente real de segurança garante resposta imediata e contenção de danos.',
        ['Origem suspeita/externa ou comportamento anormal no PC.', 'incidente'],
        ['Bloqueou um executável ou planilha interna conhecida da empresa.', 'falso'],
      ),
      incidente: r(
        'Possível incidente de segurança — acionar Segurança imediatamente',
        'Não restaure da quarentena e não conecte mídias externas. Siga o protocolo de isolamento da empresa (ex.: desconectar rede se orientado pela Segurança).',
        'Acione imediatamente a equipe de Segurança da Informação/SOC informando estação, usuário, horário e nome do alerta.',
      ),
      falso: r(
        'Possível falso positivo em ferramenta interna',
        'Não desative a proteção nem crie exclusão local. Anote o caminho completo do arquivo, nome da detecção e o processo que o disparou.',
        'Encaminhe à equipe de Segurança/TI para análise e eventual liberação centralizada.',
      ),
    },
  },
  {
    id: 'relogio',
    title: 'Data, hora ou fuso horário errado no Windows',
    description: 'Relógio atrasado/adiantado quebrando sites HTTPS ou login.',
    keywords: 'data hora relogio fuso horario ntp sincronizar atrasado kerberos',
    test: 'Execute Get-Date no PowerShell e confirme que hora e fuso batem com a referência oficial.',
    category: 4,
    icon: 'refreshcw',
    risk: 'Em computadores de domínio, o relógio deve sincronizar com o servidor NTP/AD corporativo (desvios > 5 min quebram login Kerberos).',
    nodes: {
      start: q(
        'O fuso horário está correto (ex.: UTC-03:00 Brasília) e apenas os minutos/dia estão errados?',
        [
          'Abra Windows + I › Hora e idioma › Data e hora ou execute Get-Date no PowerShell.',
          'Compare o fuso horário selecionado com a localização real da estação.',
        ],
        'Um fuso horário errado desloca em horas exatas os agendamentos do Outlook mesmo com o relógio sincronizado.',
        ['O fuso está certo; a hora ou a data está fora de sincronia.', 'ntp'],
        ['O fuso horário está incorreto.', 'fuso'],
        'Get-Date',
      ),
      fuso: r(
        'Fuso horário configurado incorretamente',
        'Ajuste para o fuso oficial da localidade em Configurações › Data e hora (se liberado pela política local) e confira o calendário do Outlook.',
        'Se o campo estiver bloqueado por política, solicite ajuste à TI.',
      ),
      ntp: r(
        'Falha de sincronização de horário (NTP / Domínio)',
        'Se o botão “Sincronizar agora” estiver disponível, teste uma vez com rede corporativa/VPN ativa. Se o relógio voltar a atrasar ao desligar o PC, anote (pode indicar bateria CMOS da placa-mãe).',
        'Encaminhe à equipe de infraestrutura/AD informando o desvio medido em Get-Date.',
      ),
    },
  },
  {
    id: 'c_cheio',
    title: 'Unidade C: sem espaço livre (disco vermelho)',
    description: 'Armazenamento lotado travando Windows, e-mail ou atualizações.',
    keywords: 'disco cheio espaco insuficiente c vermelho armazenamento limpeza 0x80070070',
    test: 'Execute Get-Volume e confirme espaço livre suficiente para operar o sistema e concluir a tarefa original.',
    category: 4,
    icon: 'harddrive',
    risk: 'Nunca apague arquivos pessoais ou pastas de trabalho do usuário sem consentimento explícito.',
    nodes: {
      start: q(
        'A unidade C: mostra menos de 5 GB livres (ou barra vermelha) em Get-Volume?',
        [
          'Abra PowerShell e execute Get-Volume (ou abra Windows + E › Este Computador).',
          'Confira em Configurações › Sistema › Armazenamento qual categoria ocupa mais espaço (Arquivos temporários, Lixeira, Downloads ou OneDrive).',
        ],
        'Identificar qual categoria consome o disco evita apagar itens errados e revela rapidamente caches ou sincronização excessiva.',
        ['Sim, a unidade C: está crítica/cheia.', 'origem'],
        ['Há bastante espaço livre em C:; o erro ocorre em outra unidade/nuvem.', 'outro'],
        'Get-Volume',
      ),
      origem: r(
        'Limpeza segura e liberação orientada de espaço',
        'Com o titular, avalie esvaziar Lixeira, limpar arquivos temporários pelo próprio Sensor de Armazenamento do Windows e ativar “Arquivos sob demanda” no OneDrive se aplicável.',
        'Se o consumo estiver em pastas de sistema (Windows/perfis antigos), encaminhe à equipe com acesso administrativo.',
      ),
      outro: r(
        'Unidade C: com folga; verifique destino da tarefa',
        'Confirme se a mensagem de falta de espaço refere-se a um pendrive, pasta de rede ou cota de e-mail/OneDrive.',
        'Registre a unidade exata citada na mensagem de erro.',
      ),
    },
  },
  {
    id: 'notificacao',
    title: 'Notificações do Windows ou apps não aparecem',
    description: 'Alertas do Teams, Outlook ou sistema silenciados.',
    keywords: 'notificacao alerta som nao aparece nao perturbe foco teams outlook',
    test: 'Envie uma notificação ou mensagem de teste autorizada e confirme o banner e o som na tela.',
    category: 4,
    icon: 'activity',
    risk: sysRisk,
    nodes: {
      start: q(
        'O modo “Não perturbe” ou “Assistente de Foco” está ativado no Windows?',
        [
          'Clique na data/hora no canto inferior direito e observe o ícone de sino (ou sino com “Zz”) indicando Não perturbe.',
          'Em Windows + I › Sistema › Notificações, confira se as notificações gerais e do aplicativo específico (ex.: Teams/Outlook) estão ativadas.',
        ],
        'O Windows ativa “Não perturbe” automaticamente ao projetar tela ou duplicar monitor, silenciando alertas de chamadas e mensagens.',
        ['Sim, o modo Não perturbe ou o app estava silenciado.', 'ajustar'],
        ['Notificações estão liberadas no Windows, mas o app não alerta.', 'app'],
      ),
      ajustar: r(
        'Notificações bloqueadas no Windows',
        'Desative o modo Não perturbe com o titular e ative as notificações apenas para os aplicativos de trabalho necessários.',
        'Valide o recebimento de um alerta de teste.',
      ),
      app: r(
        'Configuração interna de notificações do aplicativo',
        'Confira dentro das configurações do próprio aplicativo (ex.: Teams › Notificações ou status “Não incomodar”) se os alertas estão pausados.',
        'Compare também com a versão web se o problema persistir.',
      ),
    },
  },
  {
    id: 'area_transf',
    title: 'Copiar e colar (Ctrl+C / Ctrl+V) parou',
    description: 'Área de transferência não cola no PC, em sessões RDP ou apps.',
    keywords: 'copiar colar ctrl c ctrl v area transferencia clipboard nao cola rdp',
    test: 'Copie uma palavra simples no Bloco de Notas e cole no aplicativo afetado confirmando funcionamento.',
    category: 4,
    icon: 'appwindow',
    risk: 'Respeite políticas de prevenção contra vazamento de dados (DLP) — certos sistemas corporativos bloqueiam cópia intencionalmente.',
    nodes: {
      start: q(
        'Copiar e colar funciona no Bloco de Notas local, falhando só em um sistema ou sessão remota (RDP/VDI)?',
        [
          'Abra o Bloco de Notas, digite uma palavra qualquer, copie (Ctrl + C) e cole (Ctrl + V) na linha abaixo.',
          'Teste também clicando com o botão direito › Copiar/Colar para descartar defeito na tecla Ctrl.',
        ],
        'Testar no Bloco de Notas separa falha física do teclado/Ctrl de bloqueio de política DLP ou sessão remota.',
        ['Funciona no Bloco de Notas; falha só em um sistema ou RDP.', 'restricao'],
        ['Não funciona nem no Bloco de Notas local.', 'local'],
      ),
      restricao: r(
        'Restrição de aplicativo, sessão remota ou política DLP',
        'Em RDP/VDI, confirme se o redirecionamento de área de transferência é permitido pela segurança. Em sistemas web/protegidos, pode haver bloqueio proposital.',
        'Registre o sistema exato e confirme a política com o suporte responsável.',
      ),
      local: r(
        'Falha local no teclado ou serviço da área de transferência',
        'Teste o outro botão Ctrl do teclado e botão direito do mouse. Se o botão direito colar e o Ctrl não, verifique o teclado; se nada colar, agende reinício do Windows Explorer ou da sessão.',
        'Encaminhe ao suporte se persistir após reiniciar.',
      ),
    },
  },
  {
    id: 'idioma',
    title: 'Teclado desconfigurado (acentos e ç errados)',
    description: 'Layout trocado entre ABNT2 (PTB2) e Inglês (ENG-US).',
    keywords: 'teclado acento cedilha interrogacao layout idioma abnt2 ptb2 eng us',
    test: 'Digite “ção? /” no Bloco de Notas ou barra de busca e confirme que todas as teclas correspondem ao impresso.',
    category: 4,
    icon: 'keyboard',
    risk: sysRisk,
    nodes: {
      start: q(
        'O indicador de idioma perto do relógio mostra ENG (ou PTB sem ABNT2)?',
        [
          'Observe o canto inferior direito da barra de tarefas (próximo ao relógio) e veja se aparece “ENG” em vez de “POR / PTB2”.',
          'Pressione Windows + Espaço para ver os layouts instalados e selecione “Português (Brasil ABNT2)” se o teclado físico tiver a tecla Ç.',
        ],
        'O atalho Alt + Shift ou Windows + Espaço costuma ser apertado sem querer, trocando o teclado para o padrão americano.',
        ['Sim, o layout estava trocado e voltou ao normal.', 'ok'],
        ['O layout já está em ABNT2, mas teclas continuam erradas ou duplicando.', 'hardware'],
      ),
      ok: r(
        'Layout de teclado corrigido',
        'Se o usuário só utiliza um padrão, oriente a remover idiomas extras desnecessários em Configurações › Hora e idioma › Idioma e região.',
        'Valide acentos, ç e barra/interrogação.',
      ),
      hardware: r(
        'Layout correto, mas teclas respondem errado',
        'Confira se o teclado físico realmente é ABNT2 (com tecla Ç) ou padrão internacional (sem Ç — usa Estados Unidos Internacional) e se NumLock está ativo em notebooks.',
        'Teste com teclado USB externo para descartar defeito físico.',
      ),
    },
  },
  {
    id: 'acessibilidade',
    title: 'Lupa, alto contraste ou teclas presas ativados',
    description: 'Recursos de acessibilidade acionados por atalho acidental.',
    keywords: 'lupa zoom narrador alto contraste teclas aderencia filtro bip acessibilidade',
    test: 'Confirme que a tela, as cores e a digitação voltaram ao padrão confortável para o usuário.',
    category: 4,
    icon: 'monitor',
    risk: 'Pergunte sempre antes de desativar qualquer recurso — o usuário pode realmente utilizar aquela ferramenta de acessibilidade.',
    nodes: {
      start: q(
        'O recurso (zoom da Lupa, Narrador falando, tela preta em alto contraste ou bipes ao digitar) foi ativado sem querer?',
        [
          'Confirme com o usuário se ele usa o recurso ou se acionou um atalho acidental (ex.: Shift 5 vezes, Shift direito por 8s, Windows + +, Windows + Ctrl + Enter).',
          'Abra Windows + I › Acessibilidade para visualizar exatamente o que está ativo.',
        ],
        'Atalhos rápidos do Windows ativam Lupa, Narrador, Alto Contraste ou Teclas de Filtro acidentalmente, parecendo defeito de placa de vídeo ou teclado.',
        ['Sim, foi acionado acidentalmente.', 'desativar'],
        ['O usuário precisa do recurso ou o sintoma continua com tudo desativado.', 'outro'],
      ),
      desativar: r(
        'Ajuste em Configurações › Acessibilidade',
        'Com o titular, desative o item acionado: Lupa (Windows + Esc), Narrador (Windows + Ctrl + Enter), Temas de contraste ou Teclas de Aderência/Filtro em Acessibilidade › Teclado.',
        'Valide digitação e visualização normal na tela.',
      ),
      outro: r(
        'Sintoma fora das opções de acessibilidade',
        'Anote o comportamento exato observado em vídeo ou teclado.',
        'Consulte Monitor sem imagem, Tela piscando ou Teclado ou mouse.',
      ),
    },
  },
  {
    id: 'apppadrao',
    title: 'Arquivos abrem no programa errado',
    description: 'PDF abre no navegador, link de e-mail errado ou extensão desassociada.',
    keywords: 'programa padrao associacao abrir com pdf navegador outlook extensao',
    test: 'Clique duas vezes em um arquivo do tipo afetado e confirme a abertura no aplicativo homologado.',
    category: 4,
    icon: 'appwindow',
    risk: sysRisk,
    nodes: {
      start: q(
        'O aplicativo corporativo desejado (ex.: Adobe Reader, Outlook, Chrome) está instalado no computador?',
        [
          'Pesquise o aplicativo no menu Iniciar para confirmar que ele está instalado e abre normalmente.',
          'Clique com o botão direito no arquivo › Abrir com › Escolher outro aplicativo e observe qual programa está marcado como padrão.',
        ],
        'Atualizações do Windows ou navegadores às vezes redefinem a associação padrão de PDF e links.',
        ['Sim, o aplicativo está instalado e abre normalmente.', 'associar'],
        ['O aplicativo desejado não está instalado ou dá erro ao abrir.', 'instalar'],
      ),
      associar: r(
        'Redefinir aplicativo padrão do tipo de arquivo',
        'Use Abrir com › Escolher outro aplicativo › Sempre (ou Windows + I › Aplicativos › Aplicativos padrão) para vincular a extensão ao software homologado.',
        'Teste abrir dois arquivos daquela extensão para confirmar.',
      ),
      instalar: r(
        'Aplicativo ausente ou danificado',
        'Confira se o programa consta no catálogo de software autorizado da empresa.',
        'Consulte Não consegue instalar ou atualizar um programa ou acione suporte de aplicativos.',
      ),
    },
  },
]

export const printSystemExamples: Record<string, [string, string]> = {
  'scanner.start': [
    'Visor da multifuncional: “Falha de login no servidor SMB (pasta Digitalizados)”',
    'Marque Sim quando a digitalização é feita pelo painel físico da multifuncional.',
  ],
  'atolamento.start': [
    'Visor da impressora: “Atolamento de papel — Abra a tampa traseira”',
    'Marque Sim quando o visor indica claramente a tampa e ela abre livremente, sem rasgo interno profundo.',
  ],
  'qualidade.start': [
    'Página de status direto do painel → Listras verticais escuras repetidas\nNível do cilindro: 2%',
    'Marque Sim quando o relatório impresso pelo próprio painel apresenta a mesma mancha/falha.',
  ],
  'spooler.start': [
    'Get-Service Spooler\nStatus : Stopped   Name : Spooler   DisplayName : Spooler de Impressão',
    'Marque Sim quando o status aparecer como Stopped (Parado).',
  ],
  'etiqueta.start': [
    'Etiqueta 1: metade do código no fim\nEtiqueta 2: restante do texto no topo',
    'Marque Sim para texto deslocado, cortado ou pulando etiquetas em branco entre uma impressão e outra.',
  ],
  'liberacao.start': [
    'Crachá encostado → Tela abre “Olá, João” → Lista de documentos vazia',
    'Marque Sim quando o crachá autentica na tela, mas o arquivo enviado não aparece ou não imprime.',
  ],
  'pdfprint.start': [
    'Salvando em \\\\srv\\pasta\\Relatório_Final,2026.pdf → Erro\nSalvando em Documentos\\teste.pdf → OK',
    'Marque Sim se salvar localmente com nome curto resolver o erro.',
  ],
  'configprint.start': [
    'Word imprime frente e verso normal\nChrome imprime só de um lado',
    'Marque Sim quando a configuração divergente acontece apenas em um aplicativo.',
  ],
  'bootloop.start': [
    'Tela azul clara: “Reparo Automático — O computador não foi iniciado corretamente”\nOpções: [Reiniciar] [Opções avançadas]',
    'Se não havia mídia USB conectada (ou se mesmo após remover continua nessa tela), marque Não.',
  ],
  'iniciolento.start': [
    'Gerenciador de Tarefas › Aplicativos de Inicialização\n7 programas pessoais com status Habilitado e Impacto: Alto',
    'Marque Sim quando houver vários aplicativos dispensáveis iniciando junto com o Windows.',
  ],
  'explorer.start': [
    'Barra de tarefas congelada, mas Ctrl + Shift + Esc abre o Gerenciador de Tarefas normalmente',
    'Marque Sim se o Gerenciador de Tarefas responder.',
  ],
  'menupesq.start': [
    'Botão Iniciar não abre ao clicar, mas Windows + E abre o Explorador normalmente',
    'Marque Sim quando outros atalhos da tecla Windows funcionam.',
  ],
  'defender.start': [
    'Segurança do Windows: “Ameaça encontrada” ao abrir anexo .zip recebido por e-mail externo',
    'Marque Sim diante de qualquer origem suspeita/externa ou comportamento incomum na estação.',
  ],
  'relogio.start': [
    'Get-Date → 13/12/2026 10:05 (horário real: 10:22) · Fuso: UTC-03:00 Brasília',
    'Marque Sim quando o fuso está certo e apenas os minutos/dia estão incorretos.',
  ],
  'c_cheio.start': [
    'Get-Volume\nC   NTFS   Saudável   SizeRemaining: 420 MB   Size: 237 GB',
    'Marque Sim quando o espaço livre em C: estiver crítico (abaixo de 5 GB ou barra vermelha).',
  ],
  'notificacao.start': [
    'Canto inferior direito: ícone de sino com “Zz” (Não perturbe ativado)',
    'Marque Sim quando Não perturbe estiver ligado ou o app específico estiver silenciado.',
  ],
  'area_transf.start': [
    'Bloco de Notas local: Ctrl+C / Ctrl+V OK\nSessão RDP / sistema web: não cola',
    'Marque Sim quando funciona localmente e falha apenas em um sistema específico ou sessão remota.',
  ],
  'idioma.start': [
    'Barra de tarefas: ENG (em vez de POR / PTB2)\nTecla “ç” digita “;”',
    'Marque Sim quando o idioma estava trocado e corrigir com Windows + Espaço resolveu.',
  ],
  'acessibilidade.start': [
    'Tela com zoom 200% seguindo o mouse (Lupa) ou bipes curtos ao segurar Shift (Teclas de Filtro)',
    'Marque Sim após confirmar com o usuário que o recurso foi ativado sem querer.',
  ],
  'apppadrao.start': [
    'Arquivo .pdf abre no navegador, mas o Adobe Acrobat Reader está instalado e funciona normalmente',
    'Marque Sim quando o programa corporativo desejado já está instalado na máquina.',
  ],
}
