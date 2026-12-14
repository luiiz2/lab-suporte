import { q, result as r, type Flow } from '../model'

const appRisk =
  'Salve arquivos abertos antes de fechar aplicativos. Nunca exclua dados do usuário ou desabilite proteções de macro sem autorização.'

export const appsCloudFlows: Flow[] = [
  {
    id: 'excel',
    title: 'Excel travando, lento ou não abre planilha',
    description: 'Planilha em branco, Modo de Exibição Protegido ou suplemento.',
    keywords: 'excel planilha travando lento modo protegido macro suplemento erro abrir',
    test: 'Abra a planilha original (ou uma cópia de teste) e confirme navegação e salvamento normais.',
    category: 7,
    icon: 'appwindow',
    risk: appRisk,
    nodes: {
      start: q(
        'O erro ou travamento acontece apenas com uma planilha específica ou com qualquer arquivo do Excel?',
        [
          'Abra o Excel em uma pasta de trabalho em branco e compare o comportamento com a planilha afetada.',
          'Observe se o arquivo veio da internet/e-mail (faixa amarela “Modo de Exibição Protegido” ou aviso de macros bloqueadas) ou se está em uma pasta de rede.',
        ],
        'Se o Excel em branco abre rápido, o problema está no tamanho, vínculos, macros ou origem daquela planilha específica.',
        ['Só acontece com uma planilha específica.', 'arquivo'],
        ['Qualquer planilha (mesmo em branco) trava ou fecha o Excel.', 'app'],
      ),
      arquivo: r(
        'Restrição ou peso da planilha específica',
        'Se estiver em pasta de rede ou e-mail, teste copiar localmente para avaliar se há lentidão de rede ou vínculo externo quebrado. Para avisos de macros/Modo Protegido, só habilite edição se a origem for confiável e autorizada.',
        'Se o arquivo apresentar erro de corrupção, preserve a cópia original e acione backup/suporte de aplicativos.',
      ),
      app: r(
        'Instabilidade geral do aplicativo Excel (suplemento ou reparo)',
        'Teste iniciar o Excel em Modo de Segurança (Windows + R → excel /safe) para verificar se um suplemento está causando travamento.',
        'Se funcionar em modo seguro, registre os suplementos ativos; caso falhe também em modo seguro, encaminhe para reparo autorizado do Office.',
      ),
    },
  },
  {
    id: 'officeativ',
    title: 'Office (Word/Excel) sem licença ou só leitura',
    description: '“Produto Não Licenciado”, barra vermelha ou edição bloqueada.',
    keywords: 'office word excel powerpoint licenca ativacao nao licenciado somente leitura 365',
    test: 'Abra Word ou Excel, confirme a conta corporativa em Arquivo › Conta e valide edição de um documento novo.',
    category: 7,
    icon: 'keyround',
    risk: 'Nunca use ativadores não oficiais. Peça ao titular para digitar a própria conta corporativa ao entrar.',
    nodes: {
      start: q(
        'Em Arquivo › Conta dentro do Word/Excel, a conta corporativa certa está conectada?',
        [
          'Abra Word ou Excel › Arquivo › Conta e observe o e-mail conectado em “Informações do Usuário” e o texto em “Informações do Produto”.',
          'Confira se o aviso diz “Entrar para corrigir” ou “Assinatura expirada / Produto não licenciado”.',
        ],
        'Troca de senha recente ou conta pessoal logada no lugar da corporativa deixa todo o Office em modo somente leitura.',
        ['Conta corporativa está conectada, mas diz sem licença/expirada.', 'licenca'],
        ['Estava desconectada, pedindo login ou com conta pessoal.', 'entrar'],
      ),
      entrar: r(
        'Sessão desconectada ou conta divergente no Office',
        'Peça ao titular para entrar com a conta corporativa oficial em Arquivo › Conta e reiniciar o aplicativo do Office.',
        'Se continuar pedindo senha em loop, consulte Conta corporativa Microsoft (Entra ID) ou Gerenciador de Credenciais.',
      ),
      licenca: r(
        'Atribuição de licença Microsoft 365 / Office pela TI',
        'Anote o e-mail corporativo, nome do produto exibido em Arquivo › Conta e a mensagem exata.',
        'Encaminhe à equipe de acessos/licenciamento para conferir se o plano (ex.: aplicativos desktop) está atribuído à conta.',
      ),
    },
  },
  {
    id: 'navegador',
    title: 'Navegador lento, travando ou com abas estranhas',
    description: 'Chrome/Edge pesado, extensões indesejadas ou erro de cache.',
    keywords: 'chrome edge firefox navegador lento travando cache extensao popup aba',
    test: 'Reabra o site corporativo autorizado no navegador oficial e confirme navegação ágil e limpa.',
    category: 7,
    icon: 'globe',
    risk: 'Não apague senhas salvas nem favoritos sem consentimento. Diante de anúncios/redirecionamentos suspeitos, acione Segurança.',
    nodes: {
      start: q(
        'O mesmo site funciona normalmente ao abrir em uma janela anônima (InPrivate) ou em outro navegador aprovado?',
        [
          'Abra uma janela anônima/InPrivate (Ctrl + Shift + N) sem extensões e teste o endereço oficial.',
          'Observe também se há muitas abas abertas ou extensões desconhecidas instaladas no canto superior direito.',
        ],
        'Se na janela anônima funciona bem, a causa quase sempre está no cache/cookies antigos ou em uma extensão do perfil.',
        ['Funciona normalmente na janela anônima ou outro navegador.', 'cache'],
        ['Continua lento ou abrindo propagandas/abas estranhas em qualquer janela.', 'suspeito'],
      ),
      cache: r(
        'Cache/cookies desatualizados ou extensão interferindo',
        'Com o titular, limpe apenas “Imagens e arquivos em cache” e cookies do site afetado (preservando favoritos/senhas) e revise extensões não homologadas.',
        'Valide o acesso normal após reabrir o navegador.',
      ),
      suspeito: r(
        'Possível extensão maliciosa, sobrecarga de RAM ou política do navegador',
        'Confira uso de memória em Ctrl + Shift + Esc. Se houver redirecionamentos estranhos ou pop-ups indesejados, não clique nos avisos e acione Segurança da Informação.',
        'Encaminhe para verificação de antivírus/EDR ou redefinição segura do perfil do navegador.',
      ),
    },
  },
  {
    id: 'pdf',
    title: 'PDF não abre, trava ou assinatura não valida',
    description: 'Erro no Adobe Reader, página em branco ou selo de assinatura.',
    keywords: 'pdf adobe reader acrobat nao abre assinatura digital certificado corrompido',
    test: 'Abra o arquivo PDF no leitor homologado e confirme visualização de todas as páginas e selos.',
    category: 7,
    icon: 'appwindow',
    risk: appRisk,
    nodes: {
      start: q(
        'Outros arquivos PDF abrem normalmente no mesmo leitor?',
        [
          'Teste abrir outro PDF conhecido no mesmo computador (ex.: manual ou documento simples).',
          'Se o problema for apenas em um PDF específico, verifique o tamanho do arquivo (0 KB indica download incompleto) ou se exige senha do remetente.',
        ],
        'Testar um segundo PDF separa arquivo corrompido/baixado pela metade de problema no leitor Adobe/Edge.',
        ['Outros PDFs abrem normalmente; só este arquivo falha.', 'arquivo'],
        ['Nenhum arquivo PDF abre no leitor padrão.', 'leitor'],
      ),
      arquivo: r(
        'Arquivo PDF corrompido, incompleto ou protegido',
        'Peça para baixar novamente o arquivo a partir da origem oficial e confira se exige validação de assinatura no Adobe Reader (navegadores não validam todas as cadeias ICP-Brasil).',
        'Se o arquivo continuar corrompido na origem, solicite reenvio ao remetente.',
      ),
      leitor: r(
        'Falha no leitor de PDF ou associação padrão',
        'Teste abrir temporariamente no navegador homologado (Edge/Chrome) para não travar o trabalho e verifique se o Adobe Reader precisa de atualização/reparo pela TI.',
        'Encaminhe ao suporte de aplicativos se o leitor travar na abertura.',
      ),
    },
  },
  {
    id: 'teamsmsg',
    title: 'Teams não atualiza mensagens ou status',
    description: 'Chat congelado, status preso em ausente ou falha de login no Teams.',
    keywords: 'teams chat mensagem nao chega status ausente cache desconectado',
    test: 'Envie e receba uma mensagem de teste no Teams desktop confirmando sincronização imediata.',
    category: 7,
    icon: 'mail',
    risk: appRisk,
    nodes: {
      start: q(
        'As mensagens novas aparecem normalmente ao abrir o Microsoft Teams pelo navegador (teams.microsoft.com)?',
        [
          'Peça ao titular para abrir o Teams Web no navegador homologado e conferir o mesmo chat.',
          'Compare se o status e as mensagens recentes estão atualizados na versão web.',
        ],
        'Comparar Teams Web vs Desktop mostra na hora se o problema é na conta/serviço Microsoft ou no cache do aplicativo local.',
        ['Na web está tudo atualizado; só o aplicativo desktop está congelado.', 'desktop'],
        ['Na versão web também há falha ou erro de acesso.', 'servico'],
      ),
      desktop: r(
        'Dessincronização ou cache travado no Teams desktop',
        'Peça para encerrar completamente o Teams pelo ícone na bandeja do relógio (botão direito › Sair) e abrir novamente. Se não resolver, encaminhe para limpeza segura de cache/reparo do Teams.',
        'Enquanto aguarda reparo, o titular pode usar a versão web homologada sem perder mensagens.',
      ),
      servico: r(
        'Conectividade, conta ou indisponibilidade do serviço Teams',
        'Verifique se outros colegas relatam lentidão simultânea no Teams e confira rede/VPN e relógio da estação.',
        'Acione suporte de colaboração/identidades informando horário e eventual código de erro.',
      ),
    },
  },
  {
    id: 'sharepoint',
    title: 'Pasta do SharePoint não sincroniza ou não salva',
    description: 'Caminho longo (>255 caracteres), caractere inválido ou só leitura.',
    keywords: 'sharepoint biblioteca pasta sincronizada caminho longo erro salvar permissao',
    test: 'Salve um arquivo de teste simples na biblioteca autorizada e confirme sincronização no portal web.',
    category: 7,
    icon: 'cloud',
    risk: appRisk,
    nodes: {
      start: q(
        'O usuário consegue editar ou criar um arquivo diretamente no site do SharePoint (navegador)?',
        [
          'Peça ao titular para abrir a mesma biblioteca pelo navegador e testar se tem botão de editar/enviar.',
          'Observe se o arquivo tem nome muito longo, está dentro de muitas subpastas ou contém símbolos proibidos (* : < > ? / \\ |).',
        ],
        'Testar no navegador separa falta de permissão na biblioteca de limite de caminho do Windows/OneDrive.',
        ['No navegador consegue editar; falha só na pasta sincronizada do PC.', 'local'],
        ['No navegador também aparece como somente leitura ou acesso negado.', 'permissao'],
      ),
      local: r(
        'Limite de caminho longo, nome inválido ou trava de sincronização',
        'Verifique o alerta no ícone do OneDrive na bandeja. Oriente nomes de pastas mais curtos sem símbolos proibidos ou uso temporário direto pelo navegador.',
        'Se o erro persistir sem alerta de nome/espaço, acione suporte de colaboração.',
      ),
      permissao: r(
        'Permissão de somente leitura ou acesso restrito no SharePoint',
        'Anote o endereço da biblioteca/site SharePoint e o perfil do usuário.',
        'Encaminhe ao proprietário do site ou equipe de acessos para revisão de permissão (Leitura vs Colaboração).',
      ),
    },
  },
  {
    id: 'anexo',
    title: 'E-mail não envia anexo (grande ou bloqueado)',
    description: 'Limite de tamanho em MB ou tipo de arquivo barrado por segurança.',
    keywords: 'anexo email outlook tamanho limite bloqueado extensao exe zip nao envia',
    test: 'Envie o arquivo pelo método aprovado (anexo dentro do limite ou link seguro) e confirme recebimento.',
    category: 7,
    icon: 'mail',
    risk: 'Nunca renomeie extensões executáveis (.exe, .bat, .js) para burlar filtros de segurança de e-mail.',
    nodes: {
      start: q(
        'O arquivo anexado ultrapassa o limite do servidor (geralmente 20–25 MB) ou tem extensão bloqueada?',
        [
          'Clique com o botão direito no arquivo › Propriedades para ver o tamanho real em MB e a extensão (.pdf, .xlsx, .zip, .exe).',
          'Leia a mensagem de devolução (NDR) ou aviso exibido no Outlook/webmail.',
        ],
        'Servidores corporativos bloqueiam anexos grandes e arquivos potencialmente perigosos automaticamente.',
        ['Sim, excede o limite de tamanho ou tem extensão bloqueada.', 'alternativa'],
        ['É um anexo pequeno e comum (ex.: PDF de 1 MB), mas falha o envio.', 'envio'],
      ),
      alternativa: r(
        'Limite de anexo atingido — usar compartilhamento corporativo aprovado',
        'Para arquivos grandes autorizados, oriente enviar por link seguro via OneDrive/SharePoint corporativo (com permissão restrita ao destinatário). Para extensões bloqueadas, não tente burlar o filtro.',
        'Se for um tipo de arquivo legítimo de trabalho bloqueado, solicite orientação à Segurança da Informação.',
      ),
      envio: r(
        'Falha geral no envio de e-mails',
        'Anote a mensagem exata de retorno (NDR) e teste enviar sem anexo pelo webmail.',
        'Siga o roteiro E-mail e Outlook.',
      ),
    },
  },
  {
    id: 'calendario',
    title: 'Convite ou calendário do Outlook não sincroniza',
    description: 'Reuniões em horário errado, sala indisponível ou agenda compartilhada.',
    keywords: 'calendario agenda convite reuniao outlook horario fuso compartilhado delegado',
    test: 'Crie ou visualize um evento de teste autorizado no Outlook e confirme horário idêntico no webmail.',
    category: 7,
    icon: 'mail',
    risk: appRisk,
    nodes: {
      start: q(
        'Os compromissos aparecem com o horário certo no webmail, mas deslocados ou ausentes no Outlook desktop?',
        [
          'Compare o mesmo dia no calendário do webmail e no Outlook instalado.',
          'Confira o fuso horário do Windows (Get-Date) e nas Configurações do Outlook › Calendário › Fusos horários.',
        ],
        'Divergência entre webmail e Outlook desktop costuma ser fuso horário diferente ou pasta de calendário em cache local.',
        ['No webmail está certo; só o Outlook desktop diverge.', 'outlook'],
        ['O horário ou permissão de agenda está errado também no webmail.', 'web'],
      ),
      outlook: r(
        'Ajuste de fuso horário ou sincronização local no Outlook',
        'Alinhe o fuso horário do Windows e do Outlook, verifique se “Trabalhar Offline” está desligado e se o calendário correto está marcado na barra lateral.',
        'Se uma agenda compartilhada não atualizar, encaminhe para revisão de cache/perfil do Outlook.',
      ),
      web: r(
        'Permissão de agenda compartilhada ou fuso na conta em nuvem',
        'Em agendas de colegas ou salas, confira se o titular possui permissão de visualização/edição. Confira também o fuso horário nas configurações do próprio webmail.',
        'Encaminhe à equipe de mensageria/Exchange informando a caixa ou sala afetada.',
      ),
    },
  },
  {
    id: 'assinatura',
    title: 'Assinatura de e-mail ou regra do Outlook sumiu',
    description: 'Troca entre Outlook Clássico e Novo Outlook ou troca de PC.',
    keywords: 'assinatura email regra outlook novo classico sumiu desapareceu',
    test: 'Abra uma nova mensagem em branco e confirme que a assinatura oficial aparece automaticamente.',
    category: 7,
    icon: 'mail',
    risk: appRisk,
    nodes: {
      start: q(
        'O botão “Testar o Novo Outlook” foi ativado recentemente (interface mudou)?',
        [
          'Observe o canto superior direito do Outlook para ver se o aplicativo trocou do Outlook Clássico para o Novo Outlook.',
          'O Novo Outlook armazena assinaturas na nuvem e não importa automaticamente assinaturas locais antigas ou regras somente-cliente.',
        ],
        'A troca acidental para o Novo Outlook é uma das causas mais frequentes de assinaturas e pastas locais “desaparecerem”.',
        ['Sim, o Outlook mudou para o Novo Outlook (ou trocou de PC).', 'versao'],
        ['Continua no mesmo Outlook e na mesma máquina.', 'config'],
      ),
      versao: r(
        'Diferença de armazenamento entre Outlook Clássico e Novo Outlook',
        'Confirme com o padrão da TI qual versão do Outlook é homologada. Se o padrão for o Clássico, desative a chave “Novo Outlook”; se for o Novo, reconfigure a assinatura oficial em Configurações › Contas › Assinaturas.',
        'Confirme a assinatura ao abrir um novo e-mail.',
      ),
      config: r(
        'Assinatura desmarcada para novas mensagens ou respostas',
        'Confira em Configurações/Opções › E-mail › Assinaturas se a assinatura ainda existe na lista e está definida como padrão para “Novas mensagens” e “Respostas”.',
        'Se regras automáticas sumiram sem mudança de conta, verifique no webmail e acione suporte de mensageria.',
      ),
    },
  },
  {
    id: 'apptrava',
    title: 'Aplicativo específico congelou ou fecha só',
    description: 'Programa “Não está respondendo” ou encerra inesperadamente.',
    keywords: 'aplicativo travou nao respondendo fecha sozinho crash congelou programa',
    test: 'Reabra apenas o aplicativo afetado e execute a tarefa principal por alguns minutos sem travamentos.',
    category: 7,
    icon: 'appwindow',
    risk: 'Aguarde antes de finalizar um processo que esteja salvando arquivos — finalizar à força descarta alterações não salvas.',
    nodes: {
      start: q(
        'Os outros programas e o Windows continuam respondendo normalmente enquanto só este aplicativo travou?',
        [
          'Teste alternar para outra janela (Alt + Tab) e abra o Gerenciador de Tarefas (Ctrl + Shift + Esc).',
          'Observe se o aplicativo mostra “(Não está respondendo)” e se está consumindo CPU/Disco (pode estar processando um arquivo grande).',
        ],
        'Confirmar que o restante do Windows funciona evita reiniciar a máquina inteira e perder trabalhos de outros programas.',
        ['Só este aplicativo travou; o resto do Windows responde.', 'isolar'],
        ['O computador inteiro está travado ou muito lento.', 'geral'],
        'taskmgr',
      ),
      isolar: r(
        'Travamento isolado em aplicativo específico',
        'Aguarde brevemente se houver processamento em curso. Com consentimento do titular (ciente de eventual perda não salva), finalize apenas o aplicativo no Gerenciador de Tarefas e reabra.',
        'Se o aplicativo voltar a fechar sozinho, consulte o log Aplicativo em Visualizador de Eventos (eventvwr.msc) e encaminhe ao suporte de aplicativos.',
      ),
      geral: r(
        'Lentidão ou travamento generalizado na estação',
        'Não encerre processos do sistema no Gerenciador de Tarefas.',
        'Siga Computador lento ou Barra de tarefas ou Explorador travado.',
      ),
    },
  },
  {
    id: 'instalacao',
    title: 'Não consegue instalar ou atualizar programa',
    description: 'Portal da Empresa falha, instalador bloqueado ou falta espaço.',
    keywords: 'instalar programa atualizar software portal empresa central bloqueado erro',
    test: 'Abra o aplicativo recém-instalado ou atualizado e confirme a versão esperada.',
    category: 7,
    icon: 'appwindow',
    risk: 'Instale somente softwares aprovados a partir dos repositórios oficiais da organização.',
    nodes: {
      start: q(
        'A instalação está sendo feita pelo catálogo oficial da empresa (Portal da Empresa / Central de Software)?',
        [
          'Verifique se o programa solicitado existe no catálogo homologado pela TI e se há espaço livre em C: (Get-Volume).',
          'Confira também se versões antigas do mesmo aplicativo estão abertas (muitos instaladores falham se o programa estiver em uso).',
        ],
        'Fechar o programa antes de atualizar e usar o catálogo oficial resolve a maioria dos erros de instalação sem precisar de admin.',
        ['Sim, pelo catálogo oficial, mas retorna erro.', 'erro'],
        ['Está tentando executar um instalador baixado da internet.', 'catalogo'],
      ),
      erro: r(
        'Falha na entrega ou instalação pelo catálogo corporativo',
        'Feche instâncias abertas do aplicativo, confira espaço livre em C: e conectividade com a rede/VPN. Anote o nome do pacote e o código de erro exibido.',
        'Encaminhe à equipe de gestão de estações (Intune / SCCM) com patrimônio e código do erro.',
      ),
      catalogo: r(
        'Instalador externo bloqueado por segurança',
        'Verifique primeiro se o software já está no catálogo oficial da empresa. Não execute instaladores de terceiros não homologados.',
        'Para programas novos, oriente abertura de solicitação formal de aprovação/instalação pela TI.',
      ),
    },
  },
  {
    id: 'arquivoemuso',
    title: 'Aviso “Arquivo em uso por outro usuário”',
    description: 'Planilha ou documento na rede bloqueado para edição.',
    keywords: 'arquivo em uso bloqueado somente leitura outro usuario rede planilha excel',
    test: 'Abra o documento autorizado no caminho oficial e confirme que permite edição e salvamento.',
    category: 7,
    icon: 'folderopen',
    risk: 'Nunca apague arquivos temporários ocultos (~$...) na pasta de rede sem confirmar que ninguém realmente está editando o documento.',
    nodes: {
      start: q(
        'A mensagem informa o nome de outro colega que está com o arquivo aberto agora?',
        [
          'Leia o aviso completo exibido pelo Word/Excel/Windows (“Bloqueado para edição por…”).',
          'Se citar o próprio usuário atual, verifique se o arquivo não está aberto em outra janela oculta ou selecionado no Painel de Visualização do Explorador de Arquivos.',
        ],
        'O Painel de Visualização do Windows Explorer abre o arquivo em segundo plano e trava a edição mesmo sem o Excel/Word estar aberto.',
        ['Sim, indica outro colega (ou o próprio usuário em outra sessão).', 'colega'],
        ['Diz estar em uso sem ninguém editando (possível trava presa no servidor).', 'trava'],
      ),
      colega: r(
        'Arquivo realmente aberto em outra sessão ou pré-visualização',
        'Confirme com o colega indicado se ele encerrou o arquivo. Se indicar o próprio usuário, feche o Painel de Visualização do Explorador (Alt + P) e confira no Gerenciador de Tarefas se há processo Excel/Word preso em segundo plano.',
        'Para edição simultânea frequente, oriente avaliar uso de SharePoint/OneDrive corporativo.',
      ),
      trava: r(
        'Sessão SMB presa no servidor de arquivos',
        'Anote o caminho completo da pasta (\\\\servidor\\pasta\\arquivo) e o nome exato do arquivo sem excluir arquivos ocultos manualmente.',
        'Solicite ao administrador do servidor de arquivos o fechamento controlado da sessão travada (Open Files).',
      ),
    },
  },
  {
    id: 'zip',
    title: 'Arquivo compactado (ZIP / RAR) não abre',
    description: 'Pasta compactada inválida, caminho longo ou formato 7z/RAR.',
    keywords: 'zip rar 7z compactado descompactar extrair invalido corrompido erro',
    test: 'Extraia o arquivo em uma pasta local curta e confirme abertura limpa do conteúdo.',
    category: 7,
    icon: 'folderopen',
    risk: 'Nunca extraia nem execute arquivos compactados recebidos de remetentes desconhecidos ou suspeitos.',
    nodes: {
      start: q(
        'A extensão do arquivo é .zip padrão (suportada nativamente pelo Windows) ou outro formato como .rar / .7z?',
        [
          'Observe o final do nome do arquivo (em Windows + E › Exibir › Mostrar › Extensões de nomes de arquivos).',
          'Verifique também se o tamanho do arquivo é maior que 0 KB e se o download foi concluído por inteiro.',
        ],
        'O Windows 10 só abre .zip nativamente; .rar/.7z com senha ou compressão específica exigem o compactador homologado da empresa.',
        ['É um arquivo .zip comum, mas dá erro ao abrir ou extrair.', 'errozip'],
        ['É formato .rar/.7z ou protegido por senha não suportada pelo Explorador.', 'formato'],
      ),
      errozip: r(
        'Erro de caminho longo ou download corrompido no ZIP',
        'Tente extrair para uma pasta curta na raiz de Documentos (caminhos acima de 255 caracteres causam falha na extração). Se mostrar “Pasta compactada inválida”, baixe o arquivo novamente da fonte oficial.',
        'Persistindo após novo download, o arquivo foi corrompido na origem — peça reenvio ao remetente.',
      ),
      formato: r(
        'Formato exige compactador homologado',
        'Verifique se o compactador aprovado pela organização (ex.: 7-Zip homologado) está instalado ou disponível no catálogo de software.',
        'Não baixe descompactadores gratuitos desconhecidos da internet; solicite pelo canal oficial da TI.',
      ),
    },
  },
]

export const appsCloudExamples: Record<string, [string, string]> = {
  'excel.start': [
    'Pasta de trabalho em branco → Abre em 1 segundo\nPlanilha_Fechamento.xlsx (48 MB na rede) → Trava 2 minutos',
    'Marque Sim quando o problema acontece apenas com uma planilha específica.',
  ],
  'officeativ.start': [
    'Word › Arquivo › Conta\nBarra amarela/vermelha: “Produto Não Licenciado” · E-mail exibido: conta pessoal ou desconectada',
    'Marque Não se estiver desconectado ou logado com conta pessoal. Se a conta corporativa certa está logada e acusa sem licença, marque Sim.',
  ],
  'navegador.start': [
    'Chrome normal → Portal trava no carregamento\nChrome Anônimo (Ctrl+Shift+N) → Abre rápido normalmente',
    'Marque Sim quando o site funciona normalmente na janela anônima ou em outro navegador aprovado.',
  ],
  'pdf.start': [
    'Manual.pdf → Abre normal no Adobe Reader\nNota_Fiscal.pdf (0 KB) → “Erro ao abrir este documento”',
    'Marque Sim quando outros PDFs abrem normalmente e apenas um arquivo específico falha.',
  ],
  'teamsmsg.start': [
    'Teams Web (navegador) → 5 mensagens novas de hoje\nTeams Desktop → Parado em mensagens de ontem',
    'Marque Sim quando o Teams Web está atualizado e apenas o aplicativo instalado congelou.',
  ],
  'sharepoint.start': [
    'SharePoint no navegador → Edita arquivo OK\nPasta sincronizada no Windows → “O nome do arquivo é muito longo”',
    'Marque Sim quando o titular consegue editar normalmente pelo site no navegador.',
  ],
  'anexo.start': [
    'Propriedades do arquivo: 38,4 MB (limite corporativo: 25 MB)\nou arquivo .exe / .bat bloqueado',
    'Marque Sim quando o arquivo ultrapassa o limite em MB ou possui extensão barrada por política.',
  ],
  'calendario.start': [
    'Webmail: Reunião às 14:00 (correto)\nOutlook desktop: Mesma reunião aparece às 13:00',
    'Marque Sim quando o webmail mostra o horário correto e apenas o Outlook instalado diverge.',
  ],
  'assinatura.start': [
    'Canto superior direito do Outlook: chave [●] Novo Outlook ativada recentemente',
    'Marque Sim quando houve mudança entre Outlook Clássico e Novo Outlook ou troca de computador.',
  ],
  'apptrava.start': [
    'Sistema ERP (Não está respondendo) · Explorador e navegador continuam funcionando normal',
    'Marque Sim quando apenas um aplicativo travou e o restante do Windows responde.',
  ],
  'instalacao.start': [
    'Portal da Empresa › Aplicativo homologado › Status: “Falha na instalação (0x80070643)”',
    'Marque Sim quando a tentativa é pelo catálogo corporativo oficial. Para instaladores avulsos da internet, marque Não.',
  ],
  'arquivoemuso.start': [
    'Excel: “Escala.xlsx está bloqueado para edição por ‘Carlos Silva’. Deseja abrir uma cópia somente leitura?”',
    'Marque Sim quando o aviso identifica quem está com o arquivo aberto (ou o próprio usuário).',
  ],
  'zip.start': [
    'Relatorio.zip (12 MB) → “A Pasta Compactada (zipada) é inválida”\nvs. Backup.rar (exige compactador)',
    'Marque Sim se for um .zip padrão que dá erro ao abrir/extrair. Para .rar ou .7z, marque Não.',
  ],
}
