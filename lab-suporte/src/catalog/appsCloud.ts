import { q, result as r, type Flow } from '../model'

export const appsCloudFlows: Flow[] = [
  {
    id: 'excel',
    title: 'Excel travando, lento ou não abre planilha',
    description: 'Planilha em branco, Modo de Exibição Protegido, macros ou suplemento.',
    keywords:
      'excel planilha travando lento modo protegido macro suplemento safe aceleracao grafica erro abrir',
    category: 7,
    icon: 'appwindow',
    danger:
      'Nunca habilite macros nem clique em “Habilitar Edição” em planilhas recebidas de remetentes desconhecidos ou suspeitos.',
    nodes: {
      start: q(
        'O travamento acontece só em uma planilha específica ou em qualquer arquivo do Excel?',
        [
          'Abra o Excel pelo Menu Iniciar e crie uma Pasta de Trabalho em Branco para comparar com a planilha que está falhando.',
          'Observe se o arquivo com problema veio por e-mail/internet (faixa amarela no topo) ou se está salvo em uma pasta de rede.',
        ],
        'Se uma planilha em branco abre rápido e funciona normal, o Excel está saudável — o gargalo está naquele arquivo específico.',
        ['O Excel em branco abre rápido; só esta planilha trava ou dá erro.', 'protegido'],
        ['Qualquer planilha (mesmo uma nova em branco) trava ou fecha o Excel.', 'safe'],
        {
          visual: 'win-outlook-office',
          yesLabel: 'Só nesta planilha',
          noLabel: 'Em qualquer planilha',
        },
      ),
      protegido: q(
        'A planilha mostra faixa amarela de “Modo de Exibição Protegido” ou aviso de macros bloqueadas ao abrir?',
        [
          'Olhe o topo da planilha logo abaixo do menu: o Modo de Exibição Protegido (trava de segurança do Office para arquivos vindos da internet ou e-mail) exibe uma faixa amarela ou vermelha.',
          'Confirme com o usuário quem enviou o arquivo antes de liberar qualquer edição ou macro.',
        ],
        'Arquivos baixados da internet ou recebidos por e-mail ficam bloqueados pelo Windows (“Marca da Web”), impedindo edição, macros e até a exibição correta do conteúdo.',
        ['Sim, aparece faixa amarela de proteção ou aviso de macros bloqueadas.', 'desbloqueio'],
        ['Não aparece faixa amarela; o arquivo fica lento, em branco ou acusa erro.', 'planilhaPesada'],
        { visual: 'win-outlook-office' },
      ),
      safe: q(
        'Ao abrir o Excel em Modo de Segurança (excel /safe), ele funciona sem travar?',
        [
          'Feche todas as janelas do Excel, pressione Windows + R, digite excel /safe e tecle Enter.',
          'O Modo de Segurança (/safe) abre o Excel limpo, sem suplementos nem personalizações; teste criar e salvar uma planilha simples.',
        ],
        'Se o Excel destrava em /safe, a culpa é quase sempre de um suplemento de terceiros (ERP, PDF, BI) ou da aceleração gráfica.',
        ['Sim, em Modo de Segurança o Excel abre rápido e responde bem.', 'suplemento'],
        ['Não, mesmo em Modo de Segurança continua travando ou fechando.', 'reparo'],
        { command: 'excel /safe', visual: 'win-outlook-office' },
      ),
      desbloqueio: r(
        'Arquivo bloqueado pelo Modo de Exibição Protegido ou segurança de macros',
        'O Windows marca arquivos baixados da internet e de anexos como potencialmente inseguros, bloqueando edição e macros no Office.',
        [
          'Confirme com o usuário que o remetente e a origem do arquivo são legítimos e esperados.',
          'Feche o Excel, localize o arquivo no Explorador (Windows + E), clique com o botão direito › Propriedades › aba Geral e marque a caixa “Desbloquear” no rodapé (clique em Aplicar e OK).',
          'Se a planilha estiver em uma pasta de rede corporativa confiável que bloqueia macros legítimas, teste copiar para uma pasta local autorizada ou abrir pelo caminho oficial mapeado pela TI.',
          'Reabra o arquivo no Excel e clique em “Habilitar Edição” somente após validar a origem.',
        ],
        'Abra a planilha novamente e confirme que ela carrega sem a faixa de bloqueio e permite editar e salvar normalmente.',
        'Se a opção “Desbloquear” não aparecer ou as macros corporativas continuarem barradas por política (GPO), acione o N2 informando o caminho do arquivo e o sistema que o gerou.',
        {
          visual: 'win-explorer',
          danger:
            'Se houver qualquer dúvida sobre a origem da planilha ou do remetente, NÃO desbloqueie nem habilite macros — encaminhe para Segurança da Informação.',
        },
      ),
      planilhaPesada: r(
        'Planilha pesada, com vínculos externos ou corrompida',
        'Planilhas grandes em pastas de rede, com fórmulas pesadas, vínculos quebrados ou estrutura danificada congelam o Excel durante a leitura.',
        [
          'Salve uma cópia de segurança sem sobrescrever o original; se o arquivo estiver na rede, copie-o temporariamente para C:\\Temp para isolar lentidão de rede.',
          'No Excel, vá em Arquivo › Abrir › Procurar, selecione a cópia, clique na seta ao lado do botão Abrir e escolha “Abrir e Reparar”.',
          'Se abrir devagar, confira em Dados › Pastas de Trabalho / Editar Links se existem vínculos para servidores antigos ou fórmulas recalculando a cada clique (Fórmulas › Opções de Cálculo › Manual para testar).',
          'Se a planilha abrir toda cinza/em branco, confira em Exibir › Reexibir (às vezes a janela foi ocultada) e em Arquivo › Opções › Avançado › Geral se “Ignorar outros aplicativos que usam DDE” está desmarcado.',
        ],
        'Teste rolar pelas abas, digitar em uma célula de teste e salvar a cópia para confirmar fluidez sem travamento.',
        'Se o “Abrir e Reparar” acusar corrupção irrecuperável, preserve o arquivo original e acione o N2/Backup para restaurar uma versão anterior (Versões Anteriores ou histórico do SharePoint/OneDrive).',
        { visual: 'win-outlook-office' },
      ),
      suplemento: r(
        'Suplemento ou aceleração gráfica travando o Excel',
        'Suplementos externos (conectores de ERP, PDF ou BI) e conflitos de aceleração gráfica de hardware causam travamentos e fechamento inesperado do Excel.',
        [
          'Com o Excel aberto em Modo de Segurança (excel /safe), acesse Arquivo › Opções › Suplementos.',
          'No rodapé, em Gerenciar, selecione “Suplementos de COM” e clique em Ir; desmarque suplementos de terceiros suspeitos (anote antes quais estavam marcados) e clique em OK.',
          'Ainda em Arquivo › Opções › Avançado › Exibir, procure “Desabilitar aceleração gráfica de hardware” (quando disponível na versão do Office) e marque a opção para testar.',
          'Feche o Excel e abra normalmente pelo Menu Iniciar; se estabilizar, reative apenas os suplementos essenciais um por um para achar o culpado.',
        ],
        'Abra o Excel normalmente (sem /safe), trabalhe em uma planilha de teste por alguns minutos e confirme que não congela nem fecha.',
        'Se o suplemento que trava for um conector oficial do negócio (ERP/BI), anote o nome exato do suplemento e a versão do Office e encaminhe ao suporte de aplicativos para atualização.',
        { command: 'excel /safe', visual: 'win-outlook-office' },
      ),
      reparo: r(
        'Instalação do Office corrompida ou conflito de ambiente no Windows',
        'Quando o Excel falha até em Modo de Segurança, normalmente há arquivos do Office danificados, conflito com impressora padrão offline ou erro de perfil.',
        [
          'Verifique rapidamente se a impressora padrão do Windows está offline ou em rede inacessível — troque temporariamente para “Microsoft Print to PDF” e reabra o Excel (o Excel consulta a impressora ao montar a página).',
          'Confira se há atualizações pendentes em qualquer app do Office que abra (Arquivo › Conta › Opções de Atualização › Atualizar Agora).',
          'Feche todos os aplicativos do Office, abra Configurações › Aplicativos › Aplicativos instalados › Microsoft 365 › Modificar e execute o **Reparo Rápido** (se o perfil tiver permissão).',
          'Verifique também se o disco C: não está lotado (menos de 2 GB livres impede o Excel de criar arquivos temporários).',
        ],
        'Reabra o Excel em uma pasta de trabalho em branco, digite e salve um arquivo de teste para validar a recuperação.',
        'Se o reparo pedir credencial de administrador ou o erro continuar após Reparo Rápido, acione o N2 para Reparo Online/reinstalação do Microsoft 365 levando o código de erro e registros do Visualizador de Eventos.',
        { visual: 'win-outlook-office' },
      ),
    },
  },
  {
    id: 'officeativ',
    title: 'Office (Word/Excel) sem licença ou só leitura',
    description: '“Produto Não Licenciado”, barra vermelha ou edição bloqueada.',
    keywords:
      'office word excel powerpoint licenca ativacao nao licenciado somente leitura 365 conta credencial',
    category: 7,
    icon: 'keyround',
    nodes: {
      start: q(
        'Em Arquivo › Conta no Word ou Excel, o e-mail corporativo correto já aparece conectado?',
        [
          'Abra Word ou Excel, clique em Arquivo › Conta e confira o e-mail exibido em “Informações do Usuário” à esquerda.',
          'À direita, leia o status em “Informações do Produto” (ex.: Microsoft 365 Apps para Grandes Empresas, Produto Não Licenciado ou Assinatura Expirada).',
        ],
        'Troca de senha recente ou login automático com conta pessoal (Gmail/Outlook.com) derruba a ativação e deixa todo o Office em modo somente leitura.',
        [
          'Sim, o e-mail corporativo correto está conectado, mas acusa sem licença ou só leitura.',
          'aviso',
        ],
        [
          'Não, está desconectado, sem conta ou logado com conta pessoal.',
          'entrar',
        ],
        { visual: 'win-outlook-office' },
      ),
      aviso: q(
        'Aparece um alerta amarelo “Entrar para corrigir”, erro de conta ou pedido repetido de senha em Arquivo › Conta?',
        [
          'Observe se abaixo do nome do usuário aparece um triângulo amarelo pedindo para entrar de novo ou corrigir a conta.',
          'Veja também se clicar em “Atualizar Licença” abre uma janela pedindo senha que fecha sem autenticar.',
        ],
        'Diferenciar token/sessão expirada de falta real de licença evita abrir chamado de licenciamento quando basta renovar o login no Windows.',
        ['Sim, pede para entrar novamente ou mostra alerta de erro na conta.', 'sessao'],
        [
          'Não pede novo login; diz diretamente “Produto Não Licenciado” ou “Assinatura expirada”.',
          'licenca',
        ],
        { visual: 'win-outlook-office' },
      ),
      entrar: r(
        'Sessão desconectada ou conta pessoal logada no Office',
        'O Office busca a licença na conta conectada em Arquivo › Conta; sem a conta corporativa, ele entra em modo reduzido (somente leitura).',
        [
          'Em Word ou Excel › Arquivo › Conta, clique em **Sair** em qualquer conta pessoal (Hotmail, Outlook.com, Gmail) que estiver conectada.',
          'Clique em **Entrar** e peça ao próprio titular para digitar o e-mail corporativo, a senha e concluir o MFA (nunca peça nem anote a senha).',
          'Quando aparecer a tela “Continuar conectado a todos os seus aplicativos”, mantenha a conta corporativa vinculada ao trabalho/escola.',
          'Feche todas as janelas do Office (Word, Excel, PowerPoint, Outlook) e abra o aplicativo novamente.',
        ],
        'Abra Arquivo › Conta, confirme o e-mail corporativo sem barra vermelha/amarela e teste digitar e salvar um documento novo.',
        'Se voltar a desconectar sozinho ou não aceitar o login corporativo, encaminhe ao N2 de Identidades informando o e-mail e eventual código de erro (ex.: 80070520 ou CAA2000B).',
        { visual: 'win-outlook-office' },
      ),
      sessao: r(
        'Token de autenticação expirado ou credencial presa no Windows',
        'Após troca de senha corporativa ou expiração de token do Entra ID, o Office fica preso em erro de conta mesmo exibindo o e-mail certo.',
        [
          'Em Arquivo › Conta, clique em **Sair** de todas as contas exibidas e feche completamente todos os apps do Office.',
          'Abra Configurações do Windows (Windows + I) › Contas › **Acessar trabalho ou escola** e verifique se a conta corporativa exibe algum botão “Corrigir agora” ou pedido de reconexão.',
          'Abra o Painel de Controle › **Gerenciador de Credenciais** › Credenciais do Windows e remova entradas antigas começando com `MicrosoftOffice16_Data` (somente do Office, sem apagar outras senhas).',
          'Reabra o Word/Excel, entre novamente com a conta corporativa do titular e clique em Arquivo › Conta › **Atualizar Licença**.',
        ],
        'Reinicie o aplicativo do Office e confirme que a barra de aviso sumiu e a edição de um documento novo funciona normalmente.',
        'Se o erro de autenticação continuar em loop após renovar a credencial, acione o N2 com a saída do comando `dsregcmd /status` e o código exato exibido na janela de login.',
        { command: 'dsregcmd /status', visual: 'win-outlook-office' },
      ),
      licenca: r(
        'Licença Microsoft 365 sem aplicativos desktop ou expirada',
        'A conta está autenticada, mas o plano atribuído no Microsoft 365 pode ser somente Web (ex.: F1/E1) ou a licença foi removida/expirada.',
        [
          'Em Arquivo › Conta, clique em **Atualizar Licença** e aguarde cerca de 30 segundos para forçar uma nova checagem nos servidores da Microsoft.',
          'Peça ao titular para abrir o navegador em portal.office.com (ou m365.cloud.microsoft), clicar no avatar › Exibir conta › **Assinaturas** para confirmar se consta “A versão mais recente da área de trabalho do Office”.',
          'Anote o e-mail corporativo, o nome exato do produto exibido em Arquivo › Conta e um print da barra de erro.',
          'Enquanto a TI ajusta o licenciamento, oriente o titular a abrir e editar os arquivos pelo Word/Excel Web no navegador para não parar o trabalho.',
        ],
        'Após a TI confirmar a atribuição da licença, clique em Arquivo › Conta › Atualizar Licença, reinicie o app e valide a edição local.',
        'Encaminhe à equipe de Acessos/Licenciamento Microsoft 365 com o e-mail corporativo, matrícula/setor e o nome do produto exibido em Arquivo › Conta.',
        {
          visual: 'win-outlook-office',
          danger:
            'Nunca use ativadores piratas, scripts KMS não oficiais ou chaves da internet — além de violar compliance, eles instalam malware.',
        },
      ),
    },
  },
  {
    id: 'navegador',
    title: 'Navegador lento, travando ou com abas estranhas',
    description: 'Chrome/Edge pesado, extensões indesejadas, pop-ups ou erro de cache.',
    keywords:
      'chrome edge firefox navegador lento travando cache cookies extensao popup aba redirecionamento adware',
    category: 7,
    icon: 'globe',
    danger:
      'Não clique em alertas falsos de vírus nem informe senhas em abas abertas sozinhas; diante de redirecionamentos suspeitos, acione Segurança da Informação.',
    nodes: {
      start: q(
        'O site afetado funciona normalmente em uma janela anônima/InPrivate (Ctrl + Shift + N)?',
        [
          'No Chrome ou Edge, pressione Ctrl + Shift + N para abrir uma janela anônima/InPrivate (que ignora cache antigo, cookies velhos e a maioria das extensões).',
          'Digite manualmente o endereço oficial do site corporativo na barra de endereços e teste o carregamento.',
        ],
        'Testar na janela anônima separa sujeira no perfil local (cache/cookies/extensão) de um problema no computador, na rede ou no próprio site.',
        ['Sim, na janela anônima o site carrega rápido e sem erro.', 'cache'],
        [
          'Não, continua travando, lento ou abrindo abas estranhas até na janela anônima.',
          'popups',
        ],
        { visual: 'win-browser-cache' },
      ),
      popups: q(
        'O navegador abre propagandas, redireciona para sites estranhos ou exibe alertas falsos de vírus?',
        [
          'Observe se surgem notificações insistentes no canto inferior direito (“Seu PC está infectado!”), novas abas desconhecidas ou mudança no buscador padrão.',
          'Confira a lista de extensões digitando chrome://extensions (no Chrome) ou edge://extensions (no Edge).',
        ],
        'Alertas falsos e redirecionamentos indicam notificação abusiva ou extensão/adware — exigem contenção antes de qualquer ajuste de desempenho.',
        ['Sim, abre pop-ups, abas desconhecidas ou avisos suspeitos sozinho.', 'suspeito'],
        [
          'Não há anúncios suspeitos; apenas lentidão geral, travamento ou uso alto de memória.',
          'desempenho',
        ],
        { visual: 'win-taskmgr' },
      ),
      cache: r(
        'Cache/cookies antigos ou extensão interferindo no perfil',
        'Cache (arquivos temporários do site) e cookies (sessões antigas) corrompidos ou extensões de terceiros travam portais web sem afetar a janela anônima.',
        [
          'No navegador normal, pressione Ctrl + Shift + Del para abrir “Limpar dados de navegação”.',
          'Escolha o intervalo “Todo o período” e marque apenas “Cookies e outros dados do site” e “Imagens e arquivos em cache” — confira que **Senhas** e **Preenchimento automático** continuam desmarcados.',
          'Abra chrome://extensions (Chrome) ou edge://extensions (Edge), desative extensões desconhecidas ou bloqueadores interferindo no portal corporativo.',
          'Feche completamente todas as janelas do navegador e abra o site novamente.',
        ],
        'Acesse o site corporativo na janela normal do navegador e confirme carregamento limpo e rápido sem erros de sessão.',
        'Se o site continuar falhando só na janela normal mesmo após limpar cache e desativar extensões, encaminhe ao N2 para criação controlada de um novo perfil do navegador preservando favoritos.',
        { visual: 'win-browser-cache' },
      ),
      suspeito: r(
        'Notificações abusivas, extensão maliciosa ou possível adware',
        'Sites de propaganda com permissão de notificação ou extensões não homologadas injetam alertas falsos de vírus e redirecionam buscas.',
        [
          'Não clique em nenhum botão dentro dos pop-ups; se o navegador impedir o fechamento da aba, encerre-o pelo Gerenciador de Tarefas (Ctrl + Shift + Esc).',
          'Abra Configurações › Privacidade e segurança › Configurações do site › **Notificações** e remova todos os sites desconhecidos da lista de permitidos.',
          'Abra chrome://extensions ou edge://extensions e remova extensões não reconhecidas; confira também o mecanismo de pesquisa padrão e a página inicial.',
          'Execute uma verificação rápida na Segurança do Windows / antivírus corporativo e comunique Segurança da Informação caso o usuário tenha clicado ou digitado dados em alguma página suspeita.',
        ],
        'Reabra o navegador, faça uma busca comum e aguarde alguns minutos confirmando que não surgem mais pop-ups nem redirecionamentos.',
        'Se as abas suspeitas voltarem sozinhas ou houver suspeita de clique em phishing/download malicioso, acione imediatamente Segurança da Informação / SOC informando horário e equipamento.',
        {
          visual: 'win-browser-cache',
          danger:
            'Nunca ligue para telefones exibidos em telas de alerta falso, nunca instale ferramentas remotas indicadas por pop-ups e não digite credenciais corporativas até limpar o navegador.',
        },
      ),
      desempenho: r(
        'Sobrecarga de memória RAM, aceleração gráfica ou falha no navegador',
        'Dezenas de abas pesadas (dashboards, reuniões, sistemas web), falta de RAM na estação ou conflito de aceleração gráfica fazem o navegador congelar.',
        [
          'Pressione Shift + Esc dentro do navegador para abrir o Gerenciador de Tarefas do próprio navegador e ver qual aba ou extensão está consumindo mais CPU/memória.',
          'Feche abas que não estão em uso e ative o modo de economia de memória / guias suspensas em Configurações › **Desempenho** (Chrome) ou **Sistema e desempenho** (Edge).',
          'Em Configurações › Sistema, desative temporariamente “Usar aceleração gráfica quando disponível” e reinicie o navegador (resolve telas piscando ou travando em drivers de vídeo antigos).',
          'Confira o uso geral de RAM do PC em Ctrl + Shift + Esc e teste o mesmo endereço no outro navegador homologado (Edge ou Chrome) para comparar.',
        ],
        'Reabra apenas o sistema corporativo necessário e navegue entre telas confirmando resposta rápida sem congelar.',
        'Se travar em todos os navegadores homologados com memória/disco no limite no Gerenciador de Tarefas, siga o roteiro de desempenho ou acione o N2 informando o consumo observado.',
        { command: 'taskmgr', visual: 'win-taskmgr' },
      ),
    },
  },
  {
    id: 'pdf',
    title: 'PDF não abre, trava ou assinatura não valida',
    description: 'Erro no Adobe Reader, página em branco ou selo de assinatura digital.',
    keywords:
      'pdf adobe reader acrobat nao abre assinatura digital certificado icp-brasil selo corrompido',
    category: 7,
    icon: 'appwindow',
    danger:
      'Não desative o Modo Protegido do leitor nem ignore falha de assinatura digital em documentos contratuais, jurídicos ou fiscais.',
    nodes: {
      start: q(
        'Outros arquivos PDF abrem normalmente neste computador?',
        [
          'Teste abrir um segundo arquivo PDF conhecido e simples (como um manual ou comprovante antigo) no mesmo computador.',
          'Observe se o leitor de PDF trava já ao iniciar ou se apenas o arquivo específico do usuário apresenta falha.',
        ],
        'Testar outro PDF separa um problema no arquivo específico (download quebrado ou assinatura) de falha no Adobe Reader ou na associação padrão do Windows.',
        ['Sim, outros PDFs abrem bem; só este arquivo apresenta problema.', 'assinatura'],
        ['Não, nenhum PDF abre ou o leitor trava para qualquer documento.', 'leitor'],
        { visual: 'win-explorer' },
      ),
      assinatura: q(
        'O documento abre para leitura, mas o erro está na validação da assinatura digital (selo com X vermelho ou “Validade desconhecida”)?',
        [
          'Verifique se o texto e as páginas do PDF aparecem normalmente, mas o topo exibe uma barra amarela ou vermelha sobre a assinatura digital.',
          'Confira se o usuário abriu o PDF no navegador (Chrome/Edge) em vez do Adobe Acrobat Reader.',
        ],
        'Navegadores costumam mostrar o PDF sem validar cadeias ICP-Brasil; já arquivos corrompidos ou com 0 KB nem chegam a exibir o conteúdo.',
        ['Sim, o PDF abre, mas o selo da assinatura digital não valida.', 'selo'],
        [
          'Não, o arquivo não abre, exibe páginas em branco ou acusa arquivo danificado/bloqueado.',
          'arquivo',
        ],
        { visual: 'win-cert-proxy-profile' },
      ),
      selo: r(
        'Validação de assinatura digital / cadeia ICP-Brasil no PDF',
        'Navegadores não validam todas as cadeias ICP-Brasil (certificados oficiais brasileiros), e relógio errado ou falta de atualização de raiz gera “Validade desconhecida”.',
        [
          'Abra o PDF diretamente no **Adobe Acrobat Reader** (botão direito no arquivo › Abrir com › Adobe Acrobat) em vez do Chrome ou Edge.',
          'Clique no selo da assinatura ou em **Painel de Assinaturas** e leia o motivo exato: “Validade desconhecida” (cadeia de certificados) é diferente de “Documento modificado após assinatura”.',
          'Confira se data e hora do Windows estão corretas e, no Adobe Reader, acesse Menu › Preferências › Assinaturas › Verificação › **Mais** e marque a opção de integrar com o repositório de certificados do Windows.',
          'Se o certificado emissor for ICP-Brasil/Gov.br e precisar conferir rápido, valide também no portal oficial Verificador de Conformidade do ITI (validar.iti.gov.br) quando autorizado.',
        ],
        'Reabra o PDF no Adobe Reader e confirme se o selo exibe assinatura válida (ícone verde) e integridade preservada.',
        'Se o painel informar “Documento alterado após assinatura” ou certificado revogado/vencido, recuse o arquivo e peça nova via ao emissor; se for falta da cadeia raiz corporativa/ICP-Brasil na estação, acione o N2.',
        {
          visual: 'win-cert-proxy-profile',
          danger:
            'Nunca marque manualmente um certificado desconhecido como confiável apenas para “sumir o aviso” em contratos ou notas fiscais.',
        },
      ),
      arquivo: r(
        'Arquivo PDF corrompido, download incompleto ou bloqueado na origem',
        'Downloads interrompidos (0 KB), arquivos com “Marca da Web” bloqueada ou PDFs protegidos por senha/gerados com erro impedem a abertura.',
        [
          'Clique com o botão direito no arquivo › **Propriedades** e confira o tamanho: se mostrar `0 KB` ou poucos bytes, o download falhou no meio.',
          'Ainda em Propriedades › aba Geral, se houver a caixa **Desbloquear** no rodapé e o remetente for confiável, marque-a e clique em OK.',
          'Baixe o PDF novamente a partir do portal ou e-mail oficial salvando em uma pasta curta (ex.: `Downloads` ou `C:\\Temp`) e teste abrir tanto no Adobe Reader quanto no Edge.',
          'Se o arquivo pedir senha ou continuar acusando “Formato não suportado ou arquivo danificado”, solicite reenvio (ou a senha) ao remetente oficial.',
        ],
        'Abra a nova cópia do PDF e percorra todas as páginas confirmando leitura completa sem avisos de erro.',
        'Se o PDF for gerado por um sistema interno da empresa e vier corrompido mesmo após novo download, acione o suporte do sistema emissor anexando o arquivo de teste e o erro exibido.',
        { visual: 'win-explorer' },
      ),
      leitor: r(
        'Leitor de PDF travado, desatualizado ou associação padrão quebrada',
        'Um processo preso do Adobe Reader em segundo plano, atualização mal concluída ou associação quebrada do `.pdf` impede qualquer documento de abrir.',
        [
          'Para não parar o usuário, clique com o botão direito no PDF › Abrir com › **Microsoft Edge** (ou Chrome) para leitura imediata.',
          'Abra o Gerenciador de Tarefas (`Ctrl + Shift + Esc`), procure processos `Adobe Acrobat` / `AcroRd32.exe` / `Acrobat.exe` travados e finalize-os.',
          'Abra o Adobe Reader limpo pelo Menu Iniciar, vá em Menu › Ajuda › **Verificar atualizações** (ou Reparar instalação, se disponível sem admin).',
          'Confira o aplicativo padrão em Configurações › Aplicativos › Aplicativos padrão › pesquise `.pdf` e defina o leitor homologado pela TI.',
        ],
        'Dê duplo clique em dois arquivos PDF diferentes e confirme abertura rápida no leitor oficial definido.',
        'Se o Adobe Reader continuar fechando ou travando após encerrar processos e atualizar, acione o N2 para reparo/reinstalação via catálogo corporativo.',
        { command: 'taskmgr', visual: 'win-taskmgr' },
      ),
    },
  },
  {
    id: 'teamsmsg',
    title: 'Teams não atualiza mensagens ou status',
    description: 'Chat congelado, status preso em ausente ou falha de sincronização no Teams.',
    keywords: 'teams chat mensagem nao chega status ausente cache desconectado novo teams web',
    category: 7,
    icon: 'mail',
    nodes: {
      start: q(
        'As mensagens novas e o status aparecem atualizados ao abrir o Teams pelo navegador (teams.microsoft.com)?',
        [
          'Peça ao titular para abrir teams.microsoft.com no Edge ou Chrome com a conta corporativa e conferir o mesmo chat.',
          'Compare se as mensagens recentes, notificações e o indicador de presença (Disponível/Ocupado) estão em dia na versão web.',
        ],
        'Comparar Teams Web com o aplicativo instalado mostra na hora se o bloqueio está no cache local do PC ou na conta/serviço da Microsoft.',
        ['Sim, no Teams Web está tudo atualizado; só o aplicativo instalado congelou.', 'desktop'],
        ['Não, no Teams Web também não atualiza ou dá erro de acesso.', 'servico'],
        { visual: 'win-teams-devices' },
      ),
      desktop: r(
        'Cache local travado ou dessincronizado no Teams desktop',
        'Fechar o Teams pelo X apenas minimiza o app na bandeja; arquivos temporários de cache corrompidos congelam chats e status mesmo com internet normal.',
        [
          'Clique com o botão direito no ícone do Teams na bandeja do relógio (canto inferior direito, perto da hora) › **Sair** (ou finalize o `ms-teams.exe` no Gerenciador de Tarefas) e reabra o app.',
          'Se continuar congelado, abra Configurações › Aplicativos › Aplicativos instalados (execute `ms-settings:appsfeatures`), localize **Microsoft Teams** › três pontinhos › Opções avançadas › clique em **Reparar**; se não resolver, clique em **Redefinir** (limpa o cache local sem apagar conversas da nuvem).',
          'Como alternativa manual (com o Teams totalmente fechado), limpe apenas o conteúdo da pasta de cache do Novo Teams em `%localappdata%\\Packages\\MSTeams_8wekyb3d8bbwe\\LocalCache\\Microsoft\\MSTeams` (ou `%appdata%\\Microsoft\\Teams\\Cache` no Teams Clássico).',
          'Reabra o Teams, peça ao titular para entrar novamente se solicitado e mantenha o Teams Web aberto como contingência se houver reunião imediata.',
        ],
        'Envie e receba uma mensagem de teste no Teams desktop e altere o status manualmente confirmando atualização imediata.',
        'Se o aplicativo voltar a congelar mesmo após Redefinir, encaminhe ao N2 de Colaboração/Estações para reinstalação do pacote Novo Teams informando versão e patrimônio.',
        { command: 'ms-settings:appsfeatures', visual: 'win-teams-devices' },
      ),
      servico: r(
        'Falha de conta, rede/VPN ou instabilidade no serviço Microsoft Teams',
        'Quando até o Teams Web falha, a origem está na autenticação da conta (senha trocada/MFA), relógio fora de hora, bloqueio de rede/VPN ou incidente Microsoft 365.',
        [
          'Confirme rapidamente se colegas do mesmo setor também estão com atraso no Teams (impacto coletivo aponta indisponibilidade na Microsoft ou na rede da empresa).',
          'Confira a data, hora e fuso horário do Windows (clique direito no relógio › Ajustar data e hora) — desvios acima de alguns minutos invalidam tokens de login.',
          'Teste abrir teams.microsoft.com em uma janela anônima (`Ctrl + Shift + N`) para descartar sessão expirada após troca de senha ou aprovação pendente de MFA.',
          'Verifique se a VPN corporativa ou proxy está ativo conforme o padrão do setor e se outros serviços Microsoft 365 (Outlook Web/OneDrive) carregam.',
        ],
        'Valide o envio e recebimento de uma mensagem no Teams Web e depois reabra o aplicativo desktop para confirmar sincronização.',
        'Acione o N2 de Colaboração/Identidades informando se afeta apenas um usuário ou o setor inteiro, o horário exato e qualquer código de erro exibido.',
        { visual: 'win-teams-devices' },
      ),
    },
  },
  {
    id: 'sharepoint',
    title: 'Pasta do SharePoint não sincroniza ou não salva',
    description: 'Caminho longo (>255 caracteres), caractere inválido, pausa ou só leitura.',
    keywords:
      'sharepoint onedrive biblioteca pasta sincronizada caminho longo 255 erro salvar permissao reset',
    category: 7,
    icon: 'cloud',
    nodes: {
      start: q(
        'Pelo navegador, no site do SharePoint, o usuário consegue editar ou criar um arquivo nessa biblioteca?',
        [
          'Abra a mesma biblioteca do SharePoint no navegador (Edge ou Chrome) com a conta corporativa do titular.',
          'Teste se o botão de criar/carregar arquivo aparece disponível e se um documento da pasta permite edição online.',
        ],
        'Testar direto na nuvem (navegador) separa falta de permissão na biblioteca de um travamento local no sincronizador OneDrive do Windows.',
        ['Sim, no navegador edita normal; só na pasta sincronizada do PC falha.', 'icone'],
        ['Não, no navegador também aparece somente leitura, cadeado ou acesso negado.', 'permissao'],
        { visual: 'win-onedrive-tray' },
      ),
      icone: q(
        'O ícone da nuvem do OneDrive na bandeja do relógio mostra algum aviso (X vermelho, alerta amarelo ou pausa)?',
        [
          'Clique na setinha `^` perto do relógio do Windows e clique no ícone azul do OneDrive (o sincronizador que traz pastas do SharePoint para o Explorador).',
          'Leia o topo da janela do OneDrive para ver se há alerta de pausa, nome/caminho longo, espaço esgotado ou erro de login.',
        ],
        'O próprio OneDrive costuma apontar exatamente qual arquivo travou a fila (nome proibido, caminho longo ou sincronização pausada).',
        ['Sim, o OneDrive exibe alerta de erro, conflito, espaço ou pausa.', 'conflito'],
        [
          'Não mostra erro claro (ou o ícone sumiu / fica travado em “Procurando alterações”).',
          'ressinc',
        ],
        { visual: 'win-onedrive-tray' },
      ),
      conflito: r(
        'Limite de caminho longo, caractere inválido ou sincronização pausada',
        'O Windows e o OneDrive travam quando o caminho total passa de ~255 caracteres, há símbolos proibidos no nome, o disco C: encheu ou a sincronização foi pausada.',
        [
          'Clique no ícone do OneDrive na bandeja: se estiver pausado, clique em **Retomar sincronização**; se pedir login, peça ao titular para autenticar novamente.',
          'Se acusar nome inválido ou caminho muito longo, clique no item listado no aviso, remova símbolos proibidos (`* : < > ? / \\ |` ou espaço no final do nome) e encurte nomes de pastas/subpastas muito extensos.',
          'Confira o espaço livre no disco `C:` (abra Windows + E ou rode `Get-Volume`) — disco quase cheio interrompe o envio de alterações.',
          'Enquanto ajusta os nomes, oriente o usuário a salvar ou editar diretamente pelo site do SharePoint no navegador para não atrasar entregas.',
        ],
        'Salve um arquivo de teste simples na pasta sincronizada e confirme que o ícone muda para marca verde e aparece imediatamente no SharePoint Web.',
        'Se o erro indicar conflito de biblioteca muito grande (acima de 300 mil itens sincronizados) ou erro recorrente sem motivo claro, acione o N2 de Colaboração com o print do alerta do OneDrive.',
        { command: 'Get-Volume', visual: 'win-onedrive-tray' },
      ),
      ressinc: r(
        'Sincronizador OneDrive parado ou vínculo da biblioteca travado',
        'Quando o serviço do OneDrive fecha ou perde o índice local, a pasta sincronizada no Explorador para de conversar com o SharePoint mesmo sem mostrar alerta vermelho.',
        [
          'Verifique se o OneDrive está em execução: abra o Menu Iniciar, digite **OneDrive** e abra o aplicativo caso a nuvem azul tenha sumido da bandeja.',
          'Clique na nuvem do OneDrive › Engrenagem (Configurações) › aba **Conta** e confirme se a biblioteca do SharePoint aparece listada; nunca apague a pasta local manualmente sem conferir se existem arquivos ainda não enviados à nuvem.',
          'Se ficar preso em “Procurando alterações” ou “Processando alterações”, execute o comando de redefinição do sincronizador (`%localappdata%\\Microsoft\\OneDrive\\onedrive.exe /reset` — ele reindexa a fila sem apagar arquivos) e, se o ícone não voltar em 2 minutos, abra o OneDrive pelo Menu Iniciar.',
          'Caso a biblioteca não conste mais em Conta, abra o site do SharePoint no navegador e clique novamente em **Sincronizar** (ou prefira **Adicionar atalho ao OneDrive** para bibliotecas grandes).',
        ],
        'Aguarde a reindexação terminar, crie ou altere um arquivo de teste na pasta e confirme a atualização no portal web do SharePoint.',
        'Se o OneDrive não reabrir após o reset ou acusar erro de sincronização na conta corporativa, encaminhe ao N2 de Colaboração/Estações com o print de Configurações › Conta.',
        {
          command: '%localappdata%\\Microsoft\\OneDrive\\onedrive.exe /reset',
          visual: 'win-onedrive-tray',
        },
      ),
      permissao: r(
        'Permissão de somente leitura, check-out ou acesso restrito no SharePoint',
        'O bloqueio vem das permissões configuradas na biblioteca do SharePoint ou de um arquivo reservado (check-out) por outro colega.',
        [
          'No navegador, confira se o arquivo específico tem um ícone de seta verde (**Check-out** ativo por outro colega) ou se a barra superior informa “Somente leitura”.',
          'Verifique no canto superior direito do navegador se o titular está logado na conta corporativa certa e se o site não está arquivado ou com políticas de bloqueio.',
          'Anote a URL completa da biblioteca/site do SharePoint, o nome da pasta e o perfil/e-mail do usuário.',
          'Oriente o titular a solicitar ajuste de permissão (de *Leitura* para *Colaboração/Edição*) ao proprietário/gestor do site ou via chamado formal de acessos.',
        ],
        'Após a liberação pelo proprietário do site, atualize a página (F5) no navegador e confirme que o botão de edição/envio foi liberado.',
        'Encaminhe à equipe de Acessos/SharePoint ou ao gestor proprietário do site levando a URL da biblioteca, o e-mail do usuário e o nível de acesso necessário.',
        { visual: 'win-onedrive-tray' },
      ),
    },
  },
  {
    id: 'anexo',
    title: 'E-mail não envia anexo (grande ou bloqueado)',
    description: 'Limite de tamanho em MB ou tipo de arquivo barrado por segurança.',
    keywords: 'anexo email outlook tamanho limite mb bloqueado extensao exe zip bat ndr onedrive',
    category: 7,
    icon: 'mail',
    danger:
      'Nunca renomeie executáveis (.exe, .bat, .js, .vbs) nem compacte com senha para driblar filtros de segurança de e-mail.',
    nodes: {
      start: q(
        'O arquivo anexado tem extensão executável ou bloqueada por política (como .exe, .bat, .js, .vbs ou .iso)?',
        [
          'Clique com o botão direito no arquivo › Propriedades e verifique o tipo/extensão exata (ative “Extensões de nomes de arquivos” em Exibir › Mostrar no Explorador se estiver oculta).',
          'Leia o aviso do Outlook ou a mensagem de devolução (NDR — o e-mail automático que retorna explicando a recusa).',
        ],
        'Servidores corporativos bloqueiam extensões executáveis e scripts automaticamente para impedir entrada e saída de malware.',
        ['Sim, é executável, script ou extensão barrada pelo filtro de segurança.', 'bloqueado'],
        ['Não, é um arquivo comum de trabalho (PDF, planilha, documento, imagem).', 'tamanho'],
        { visual: 'win-explorer' },
      ),
      tamanho: q(
        'O tamanho total dos anexos ultrapassa 20 MB (ou o aviso informa que excedeu o limite do servidor)?',
        [
          'Selecione os arquivos no Explorador › botão direito › Propriedades para somar o tamanho real em MB.',
          'Lembre que a codificação do e-mail aumenta o tamanho em cerca de 30% — um arquivo de 19–20 MB já pode estourar um limite de servidor de 25 MB.',
        ],
        'Limites de anexo no Exchange/Outlook são fixos por servidor (tanto no remetente quanto no destinatário); insistir no envio só trava a Caixa de Saída.',
        ['Sim, o arquivo ou a soma dos anexos passa do limite permitido.', 'grande'],
        ['Não, é um anexo pequeno e comum (ex.: PDF de 1 MB), mas falha o envio.', 'envio'],
        { visual: 'win-outlook-office' },
      ),
      bloqueado: r(
        'Extensão bloqueada pela política de segurança de e-mail',
        'Filtros antimalware do servidor de e-mail rejeitam automaticamente arquivos executáveis, scripts e alguns compactados com conteúdo ativo.',
        [
          'Leia o texto exato da mensagem de devolução (NDR) ou do aviso no Outlook para confirmar qual arquivo dentro do e-mail foi recusado.',
          'Explique ao usuário que o bloqueio é uma regra de segurança automática da empresa e não defeito do Outlook.',
          'Se for um arquivo legítimo de trabalho (ex.: script interno ou pacote homologado), transfira pelo canal aprovado pela TI (SharePoint corporativo, repositório interno ou chamado) em vez de e-mail.',
          'Se houver dúvida se o tipo de arquivo pode trafegar externamente, oriente abrir consulta para Segurança da Informação.',
        ],
        'Confirme com o usuário a entrega pelo canal corporativo autorizado e que não ficaram mensagens presas na Caixa de Saída.',
        'Caso um arquivo estritamente comercial e legítimo esteja sendo barrado indevidamente, encaminhe à Segurança da Informação/Mensageria com a extensão, o motivo comercial e o texto da NDR.',
        {
          visual: 'win-explorer',
          danger:
            'Nunca mude a extensão (ex.: .exe para .txt) nem proteja um ZIP com senha para tentar enganar o antivírus do e-mail.',
        },
      ),
      grande: r(
        'Anexo acima do limite — enviar por link do OneDrive/SharePoint',
        'E-mails corporativos limitam o tamanho total da mensagem (geralmente 20–25 MB incluindo codificação); arquivos maiores devem trafegar como link seguro na nuvem.',
        [
          'Remova a mensagem travada da **Caixa de Saída** do Outlook para liberar o envio dos demais e-mails.',
          'Envie o arquivo grande para o **OneDrive** ou biblioteca do **SharePoint** corporativo (se o arquivo já estiver lá, ao anexar no Outlook escolha **Compartilhar link** em vez de anexar cópia).',
          'Clique em Compartilhar › ajuste a permissão para **Pessoas específicas** (informando o e-mail do destinatário; evite links públicos abertos para dados internos).',
          'Cole o link no corpo do e-mail e envie normalmente — se o destinatário for externo e o link exigir restrição especial, confirme com a política de compartilhamento externo da empresa.',
        ],
        'Envie o e-mail com o link e confirme com o destinatário que ele conseguiu abrir ou baixar o arquivo.',
        'Se o compartilhamento externo pelo OneDrive/SharePoint estiver bloqueado pela política da organização, acione o N2 de Colaboração/Segurança para orientar o meio homologado de transferência.',
        { visual: 'win-outlook-office' },
      ),
      envio: r(
        'Falha geral no envio de e-mails (não causada pelo anexo)',
        'Se um anexo pequeno e comum falha, o problema está na fila de envio do Outlook, cota cheia, endereço incorreto ou comunicação com o servidor.',
        [
          'Leia a mensagem de devolução (NDR) ou o aviso exibido na Caixa de Saída para identificar o código do erro (ex.: 550, 552 cota cheia, destinatário inexistente).',
          'Confira no rodapé do Outlook se não está marcado “Trabalhando Offline” ou “Desconectado”.',
          'Teste enviar a mesma mensagem (com o anexo pequeno) pelo **Webmail** no navegador para separar falha do Outlook local de bloqueio no servidor.',
          'Se o problema ocorrer mesmo sem anexo, prossiga pelo roteiro específico de **E-mail não envia ou não recebe**.',
        ],
        'Valide o envio e recebimento de um e-mail de teste com o anexo pequeno e confirme a saída da Caixa de Saída.',
        'Encaminhe à equipe de Mensageria anexando o código/texto completo da mensagem de devolução (NDR), horário e teste comparativo no Webmail.',
        { visual: 'win-outlook-office' },
      ),
    },
  },
  {
    id: 'calendario',
    title: 'Convite ou calendário do Outlook não sincroniza',
    description: 'Reuniões em horário errado, sala indisponível ou agenda compartilhada.',
    keywords:
      'calendario agenda convite reuniao outlook horario fuso compartilhado delegado sala tzutil',
    category: 7,
    icon: 'mail',
    nodes: {
      start: q(
        'No webmail (navegador), os compromissos aparecem atualizados e no horário certo?',
        [
          'Peça ao titular para abrir o calendário pelo Webmail (Outlook Web) no navegador e comparar o mesmo dia com o Outlook instalado no computador.',
          'Confira também o fuso horário atual do Windows executando tzutil /g no terminal (no Brasil, o padrão usual é E. South America Standard Time — UTC-03:00 Brasília).',
        ],
        'Se o webmail mostra tudo certo, a conta na nuvem está íntegra e o ajuste está no fuso horário, modo offline ou cache do Outlook instalado.',
        ['Sim, no webmail está certo; só o Outlook desktop diverge ou não atualiza.', 'outlook'],
        ['Não, no webmail o horário também está errado ou a agenda/sala está indisponível.', 'web'],
        { command: 'tzutil /g', visual: 'win-outlook-office' },
      ),
      outlook: r(
        'Fuso horário divergente, modo offline ou cache local no Outlook',
        'Fuso diferente entre Windows e Outlook, modo Trabalhar Offline ativado ou cache local atrasado faz reuniões aparecerem com 1 hora de diferença ou sumirem.',
        [
          'Alinhe o fuso horário do Windows em Configurações › Hora e idioma › **Data e hora** (desative ajuste automático incorreto se mudar de fuso sozinho e confirme UTC-03:00 Brasília ou o fuso local correto).',
          'No Outlook Clássico, acesse Arquivo › Opções › Calendário › **Fusos horários** e garanta que está idêntico ao Windows; no rodapé da tela, confirme que não aparece **Trabalhando Offline** (aba Enviar/Receber › Trabalhar Offline).',
          'Na coluna esquerda do Calendário, confirme que a caixinha do calendário correto (e de eventuais agendas compartilhadas) está marcada e pressione **F9** (Enviar/Receber Todas as Pastas).',
          'Se apenas uma agenda compartilhada não atualiza no Outlook Clássico, feche e reabra o Outlook; se persistir, revise em Configurações de Conta › Mais Configurações › Avançado se “Ativar aprimoramentos de calendário compartilhado” está ativo.',
        ],
        'Crie ou abra um evento de teste autorizado no Outlook desktop e confirme que o horário e o status batem exatamente com o webmail.',
        'Se o calendário continuar dessincronizado após alinhar fuso e forçar atualização, encaminhe ao N2 de Mensageria para recriação controlada do arquivo de cache (.ost) ou perfil do Outlook.',
        { command: 'tzutil /g', visual: 'win-outlook-office' },
      ),
      web: r(
        'Fuso horário na nuvem ou permissão de agenda compartilhada / sala',
        'Quando o erro já aparece no próprio Webmail, a causa está no fuso configurado na caixa em nuvem, permissão de delegação ou política de reserva da sala.',
        [
          'No Webmail (Outlook Web), clique na Engrenagem (Configurações) › Geral › **Idioma e hora** e confira se o fuso horário salvo na conta em nuvem está correto.',
          'Se o problema for visualizar ou editar a agenda de um colega, confirme se o titular ainda possui permissão de visualização/delegação concedida pelo dono da agenda.',
          'Para salas de reunião que recusam ou somem, confira se já existe conflito de reserva no mesmo horário ou se a sala exige aprovação de um responsável.',
          'Peça ao organizador do convite para confirmar se o destinatário correto foi incluído e se o evento não foi reagendado/cancelado.',
        ],
        'Recarregue o Webmail (F5) após ajustar o fuso ou permissão e valide que o horário da reunião confere tanto na web quanto no Outlook desktop.',
        'Encaminhe à equipe de Mensageria/Exchange informando a conta ou sala de reunião afetada, o horário esperado vs exibido e quem é o organizador/proprietário da agenda.',
        { visual: 'win-outlook-office' },
      ),
    },
  },
  {
    id: 'assinatura',
    title: 'Assinatura de e-mail ou regra do Outlook sumiu',
    description: 'Troca entre Outlook Clássico e Novo Outlook, assinatura desmarcada ou troca de PC.',
    keywords: 'assinatura email regra outlook novo classico sumiu desapareceu signatures',
    category: 7,
    icon: 'mail',
    nodes: {
      start: q(
        'O visual do Outlook mudou recentemente para o Novo Outlook (chave “Novo Outlook” ativada no canto superior direito)?',
        [
          'Olhe o canto superior direito da janela do Outlook: o Novo Outlook (interface web moderna) exibe uma chave azul ligada ou ícone diferente do Outlook Clássico (versão tradicional).',
          'O Novo Outlook salva assinaturas na nuvem e não importa automaticamente assinaturas locais antigas nem regras que rodavam apenas no computador.',
        ],
        'Ativar sem querer a chave “Testar o Novo Outlook” é a causa número um de assinaturas, pastas locais (.pst) e regras desaparecerem de repente.',
        ['Sim, o aplicativo trocou do Outlook Clássico para o Novo Outlook.', 'versao'],
        ['Não, continua na mesma versão do Outlook de antes.', 'config'],
        { visual: 'win-outlook-office' },
      ),
      versao: r(
        'Diferença entre Outlook Clássico e Novo Outlook',
        'Outlook Clássico guarda assinaturas localmente em `%appdata%\\Microsoft\\Signatures`; o Novo Outlook usa assinaturas na nuvem e só executa regras de servidor.',
        [
          'Confirme qual versão do Outlook é o padrão homologado pela TI da empresa (muitas áreas mantêm o Clássico por causa de suplementos, `.pst` ou assinatura padrão).',
          'Se o padrão for o **Outlook Clássico**, desligue a chave **Novo Outlook** no canto superior direito (ou abra “Outlook (classic)” pelo Menu Iniciar) — as assinaturas e regras locais voltam imediatamente.',
          'Se a empresa já migrou para o **Novo Outlook**, abra a pasta local `%appdata%\\Microsoft\\Signatures` para resgatar o texto/imagem da assinatura antiga, se existir, e cadastre em Engrenagem › Contas › **Assinaturas**.',
          'Ainda no Novo Outlook, defina a assinatura como padrão para “Novas mensagens” e “Respostas/encaminhamentos” e recrie regras necessárias em Engrenagem › E-mail › Regras.',
        ],
        'Clique em “Novo email” e confirme que a assinatura corporativa oficial aparece automaticamente no corpo da mensagem.',
        'Se o botão de voltar ao Outlook Clássico estiver bloqueado por política ou a empresa usar script corporativo de assinatura (GPO/Intune/Exclaimer), acione o N2 de Mensageria.',
        { command: 'explorer %appdata%\\Microsoft\\Signatures', visual: 'win-outlook-office' },
      ),
      config: r(
        'Assinatura desmarcada como padrão, troca de computador ou regra desativada',
        'Atualizações do Office, troca de estação ou recriação de perfil podem desmarcar a assinatura padrão ou deixar os arquivos locais apenas no computador antigo.',
        [
          'No Outlook Clássico, acesse Arquivo › Opções › E-mail › **Assinaturas** (no Novo Outlook: Engrenagem › Contas › Assinaturas) e verifique se a assinatura ainda existe na lista.',
          'Se ela estiver na lista, selecione-a à direita nos dois menus: **Novas mensagens** e **Respostas/encaminhamentos** (frequentemente ela volta para “(nenhuma)”) e clique em OK.',
          'Se o usuário trocou de PC recentemente e a lista estiver vazia, abra `%appdata%\\Microsoft\\Signatures` (ou copie do backup do PC antigo/modelo oficial da intranet) e recrie a assinatura.',
          'Para regras que sumiram, verifique no **Webmail** (Engrenagem › E-mail › Regras) se as regras de servidor continuam lá; se surgiram regras desconhecidas redirecionando e-mails, acione Segurança imediatamente.',
        ],
        'Abra uma nova mensagem em branco e uma resposta de teste para confirmar que a assinatura oficial carrega nos dois casos.',
        'Se assinaturas corporativas gerenciadas automaticamente não estiverem sendo aplicadas ou regras sumirem sem intervenção do usuário, acione o N2 de Mensageria (ou Segurança se houver regra suspeita).',
        { command: 'explorer %appdata%\\Microsoft\\Signatures', visual: 'win-outlook-office' },
      ),
    },
  },
  {
    id: 'apptrava',
    title: 'Aplicativo específico congelou ou fecha só',
    description: 'Programa “Não está respondendo” ou encerra inesperadamente.',
    keywords:
      'aplicativo travou nao respondendo fecha sozinho crash congelou programa gerenciador tarefas eventvwr',
    category: 7,
    icon: 'appwindow',
    danger:
      'Encerrar um programa à força descarta tudo o que não foi salvo. Confirme com o usuário antes de finalizar e nunca encerre processos do Windows.',
    nodes: {
      start: q(
        'O restante do Windows (outros programas e Menu Iniciar) continua respondendo enquanto só este aplicativo travou?',
        [
          'Teste alternar para outra janela com Alt + Tab ou abrir o Gerenciador de Tarefas com Ctrl + Shift + Esc.',
          'Observe se apenas o aplicativo com falha mostra “(Não está respondendo)” enquanto o mouse, a barra de tarefas e outros programas seguem normais.',
        ],
        'Confirmar que só um aplicativo congelou evita reiniciar o computador inteiro e perder trabalhos abertos em outros programas.',
        ['Sim, só este aplicativo travou ou fechou; o resto do Windows responde.', 'recorrente'],
        ['Não, o computador inteiro está congelado ou lento demais para responder.', 'geral'],
        { command: 'taskmgr', visual: 'win-taskmgr' },
      ),
      recorrente: q(
        'Esse mesmo aplicativo já travou ou fechou sozinho mais de uma vez hoje?',
        [
          'Pergunte ao usuário se é a primeira vez que congelou agora ou se o programa fecha sozinho toda vez que tenta realizar a mesma tarefa.',
          'Se fecha sozinho repetidamente, vale coletar o erro no Visualizador de Eventos (eventvwr.msc) antes de encerrar o atendimento.',
        ],
        'Um congelamento isolado costuma se resolver finalizando apenas o processo; quedas repetidas indicam bug, arquivo corrompido ou problema de instalação/driver.',
        ['Sim, está travando ou fechando sozinho repetidamente.', 'crash'],
        ['Não, foi um travamento pontual agora na tela.', 'isolar'],
        { command: 'eventvwr.msc', visual: 'win-eventvwr' },
      ),
      isolar: r(
        'Travamento isolado em um único aplicativo',
        'Um processamento pesado, espera por rede ou falha momentânea prende apenas o processo daquele programa sem afetar o Windows.',
        [
          'Abra o Gerenciador de Tarefas (`Ctrl + Shift + Esc`) e observe as colunas CPU e Disco do programa: se ainda estiverem oscilando alto, aguarde 1–2 minutos caso ele esteja salvando ou exportando um arquivo grande.',
          'Se continuar congelado sem progresso, avise o usuário que alterações não salvas podem se perder e, com o aval dele, clique com o botão direito apenas nesse aplicativo › **Finalizar tarefa**.',
          'Aguarde alguns segundos para o processo sumir da lista e abra o programa novamente (em apps do Office, confira o painel de Recuperação de Documentos se aparecer).',
          'Repita a ação que estava sendo feita para confirmar que não trava de imediato.',
        ],
        'Reabra apenas o aplicativo afetado e execute a tarefa principal por alguns minutos confirmando operação normal.',
        'Se o aplicativo voltar a travar na mesma ação logo após reabrir, registre o horário e o erro no `eventvwr.msc` e encaminhe ao suporte de aplicativos.',
        {
          command: 'taskmgr',
          visual: 'win-taskmgr',
          danger:
            'Nunca finalize processos do Windows (como System, lsass, csrss ou serviços desconhecidos) — encerre apenas o aplicativo travado.',
        },
      ),
      crash: r(
        'Falha recorrente no aplicativo (crash / erro de módulo ou perfil)',
        'Fechamentos repetidos geralmente apontam instalação danificada, complemento incompatível, driver de vídeo ou falta de componente/runtime.',
        [
          'Abra o Visualizador de Eventos (`Windows + R` › `eventvwr.msc`) › Logs do Windows › **Aplicativo**, filtre ou procure registros vermelhos de **Erro** no horário exato da queda e anote o “Nome do módulo com falha” e o código de exceção.',
          'Teste o aplicativo abrindo um arquivo/registro diferente para ver se a queda só acontece com um documento ou função específica.',
          'Confira se há atualização pendente do programa no **Portal da Empresa / Central de Software** e se o disco `C:` tem espaço livre suficiente.',
          'Feche programas pesados concorrentes e verifique se o aplicativo possui opção de reparo ou modo seguro (ex.: `/safe` no Office).',
        ],
        'Após aplicar atualização/reparo ou testar com outro arquivo, use o aplicativo por alguns minutos sem fechamentos inesperados.',
        'Encaminhe ao N2 / suporte do aplicativo enviando print do evento de Erro do `eventvwr.msc`, a versão instalada, o patrimônio e o passo exato que dispara o fechamento.',
        { command: 'eventvwr.msc', visual: 'win-eventvwr' },
      ),
      geral: r(
        'Travamento ou lentidão generalizada do Windows',
        'Quando nenhum programa responde, o gargalo está no sistema inteiro (CPU/RAM/Disco em 100%, driver de vídeo travado ou disco com falha), não em um único aplicativo.',
        [
          'Observe se o LED de atividade do disco está aceso direto e aguarde 1–2 minutos antes de forçar desligamento, evitando corromper arquivos em gravação.',
          'Tente abrir o Gerenciador de Tarefas (`Ctrl + Shift + Esc`) para identificar qual processo está travando CPU, Memória ou Disco perto de 100%.',
          'Se a imagem congelou totalmente mas o computador parece ligado, teste reiniciar só o driver de vídeo com `Win + Ctrl + Shift + B` (a tela pisca por 1 segundo sem fechar seus programas).',
          'Se conseguir recuperar controle, salve imediatamente os arquivos abertos e siga o roteiro **Computador lento** ou **Barra de tarefas / Explorador travado**.',
        ],
        'Confirme que o Menu Iniciar, o Explorador e o aplicativo original voltaram a responder sem travamentos.',
        'Se a estação congelar completamente com frequência ou só destravar no botão físico de energia, encaminhe ao N2 para diagnóstico de disco, memória, driver e logs críticos do Windows.',
        {
          visual: 'win-taskmgr',
          danger:
            'Evite desligar o computador segurando o botão de energia enquanto houver gravação ativa em disco; só use como último recurso quando o sistema não responde por vários minutos.',
        },
      ),
    },
  },
  {
    id: 'instalacao',
    title: 'Não consegue instalar ou atualizar programa',
    description: 'Portal da Empresa / Intune falha, instalador bloqueado ou falta espaço.',
    keywords:
      'instalar programa atualizar software portal empresa intune central software bloqueado erro 0x80070643',
    category: 7,
    icon: 'appwindow',
    nodes: {
      start: q(
        'A instalação ou atualização está sendo feita pelo catálogo oficial da empresa (Portal da Empresa / Intune ou Central de Software)?',
        [
          'Verifique se o usuário está tentando instalar pela loja corporativa homologada (Portal da Empresa / Intune ou Central de Software) ou por um instalador baixado manualmente de algum site.',
          'No Windows corporativo, contas padrão não têm permissão de administrador para rodar instaladores avulsos da internet.',
        ],
        'O catálogo oficial (Portal da Empresa / Intune) instala softwares aprovados com segurança e sem pedir senha de administrador; instaladores soltos são bloqueados por política.',
        ['Sim, pelo catálogo oficial da empresa, mas dá erro ou fica travado.', 'erro'],
        ['Não, está tentando executar um instalador (.exe / .msi) baixado de site externo.', 'catalogo'],
        { visual: 'win-uac' },
      ),
      erro: r(
        'Falha na instalação ou atualização pelo catálogo corporativo',
        'Processos abertos do próprio aplicativo em atualização, disco C: quase cheio, queda de rede/VPN ou cache corrompido do Intune/SCCM causam erros como 0x80070643.',
        [
          'Feche todas as janelas do programa que está sendo atualizado e confira no Gerenciador de Tarefas (`Ctrl + Shift + Esc`) se não ficou nenhum processo dele aberto em segundo plano (inclusive na bandeja do relógio).',
          'Verifique o espaço livre em `C:` executando `Get-Volume` ou abrindo Este Computador (`Windows + E`) — garanta pelo menos 5 a 10 GB livres para pacotes maiores.',
          'Confirme conexão estável com a rede corporativa/VPN; no **Portal da Empresa** (Intune), abra Configurações › clique em **Sincronizar**, aguarde concluir e tente instalar novamente.',
          'Anote o nome exato do pacote no catálogo e o código de erro exibido (ex.: `0x80070643` ou `0x87D00324`) caso a nova tentativa falhe.',
        ],
        'Abra o aplicativo recém-instalado ou atualizado pelo Menu Iniciar e confirme que abre normalmente na versão esperada.',
        'Encaminhe à equipe de Gestão de Estações (Intune / SCCM) informando o patrimônio do equipamento, o nome exato do aplicativo no catálogo e o código de erro.',
        { command: 'Get-Volume', visual: 'win-uac' },
      ),
      catalogo: r(
        'Instalador externo bloqueado por segurança ou falta de homologação',
        'Políticas corporativas (AppLocker/UAC/Intune) bloqueiam executáveis avulsos baixados da internet para impedir malware e licenciamento irregular.',
        [
          'Abra primeiro o **Portal da Empresa** (Intune) ou a **Central de Software** no Menu Iniciar e pesquise se o programa já está disponível na versão aprovada pela empresa.',
          'Se constar no catálogo oficial, faça a instalação por lá (não exige senha de administrador) e apague o instalador baixado da pasta Downloads.',
          'Se o programa não existir no catálogo, oriente o usuário a abrir solicitação formal de homologação/instalação de software junto à TI informando finalidade, fabricante e versão.',
          'Explique que técnicos de suporte também não podem instalar softwares fora da lista homologada sem aprovação prévia.',
        ],
        'Confirme que o aplicativo foi instalado via catálogo oficial (se já homologado) ou que o protocolo de solicitação formal foi aberto.',
        'Se for uma ferramenta necessária para o trabalho e ainda não homologada, encaminhe a solicitação com aprovação do gestor para a equipe de Gestão de Software/Segurança.',
        {
          visual: 'win-uac',
          danger:
            'Nunca baixe instaladores de sites de terceiros nem desative antivírus ou SmartScreen para tentar forçar uma instalação.',
        },
      ),
    },
  },
  {
    id: 'arquivoemuso',
    title: 'Aviso “Arquivo em uso por outro usuário”',
    description: 'Planilha ou documento na rede bloqueado para edição.',
    keywords:
      'arquivo em uso bloqueado somente leitura outro usuario rede planilha excel painel visualizacao smb',
    category: 7,
    icon: 'folderopen',
    nodes: {
      start: q(
        'O aviso mostra o nome de outro colega da equipe como quem está com o arquivo aberto?',
        [
          'Leia o aviso completo exibido pelo Excel, Word ou Windows (ex.: “O arquivo está bloqueado para edição por ‘Nome do Colega’”).',
          'Repare se o nome citado é realmente de outra pessoa, se é o próprio usuário atual ou se diz apenas “outro usuário” sem nome.',
        ],
        'Saber exatamente quem consta no bloqueio define se basta alinhar com um colega, destravar um processo local ou pedir desbloqueio no servidor de arquivos.',
        ['Sim, aparece o nome de outro colega da equipe no aviso.', 'colega'],
        ['Não, aparece o próprio usuário atual ou “outro usuário” sem nome.', 'proprio'],
        { visual: 'win-outlook-office' },
      ),
      proprio: q(
        'O aviso cita o nome do próprio usuário atual?',
        [
          'Confira se o nome exibido na caixa de bloqueio é o do próprio titular que está tentando abrir o arquivo agora.',
          'Observe se o arquivo está clicado/selecionado em alguma janela aberta do Explorador de Arquivos com o Painel de Visualização ligado.',
        ],
        'Quando o Windows acusa o próprio usuário, quase sempre é o Painel de Visualização do Explorador (Alt + P) ou um processo oculto do Excel/Word segurando o arquivo em segundo plano.',
        ['Sim, o aviso cita o próprio usuário atual.', 'preview'],
        ['Não, diz “outro usuário” sem nome e ninguém da equipe está editando.', 'trava'],
        { visual: 'win-explorer' },
      ),
      colega: r(
        'Arquivo realmente aberto por outro colega na rede',
        'Pastas de rede tradicionais (SMB) permitem apenas uma pessoa editando o mesmo arquivo do Office por vez para evitar sobrescrita de dados.',
        [
          'Peça ao usuário para confirmar com o colega citado no aviso se ele ainda está editando o documento ou se deixou minimizado em segundo plano.',
          'Enquanto aguarda, oriente clicar em **Somente Leitura** (ou **Notificar** no Excel) para consultar os dados — o Excel avisa automaticamente assim que o colega fechar.',
          'Se o colega afirmar que já fechou o arquivo, peça para ele fechar completamente o Excel/Word (e conferir `Alt + P` no Explorador) e aguarde 1 minuto.',
          'Para planilhas que várias pessoas precisam editar ao mesmo tempo no dia a dia, oriente migrar o arquivo para o **SharePoint / OneDrive** corporativo, que suporta edição simultânea.',
        ],
        'Após o colega encerrar o arquivo, abra o documento novamente pelo caminho oficial e confirme edição e salvamento normais.',
        'Se o colega confirmou que já fechou o arquivo e até reiniciou o computador mas o aviso com o nome dele não some, encaminhe ao administrador do servidor de arquivos para fechar a sessão SMB.',
        { visual: 'win-outlook-office' },
      ),
      preview: r(
        'Painel de Visualização do Explorador ou processo oculto travando o arquivo',
        'O Painel de Visualização do Windows Explorer abre o arquivo em segundo plano para gerar prévia e impede o Excel/Word de editar; um processo fantasma do Office causa o mesmo efeito.',
        [
          'No Explorador de Arquivos (`Windows + E`), pressione **Alt + P** para desligar o Painel de Visualização (ou clique em Exibir › Mostrar › desmarque Painel de Visualização) e clique fora do arquivo.',
          'Abra o Gerenciador de Tarefas (`Ctrl + Shift + Esc`), procure processos `Microsoft Excel` ou `Microsoft Word` presos em segundo plano e encerre-os após confirmar que não há outro trabalho sem salvar.',
          'Feche as janelas do Explorador abertas nessa pasta de rede e tente abrir o documento novamente.',
          'Se o usuário trabalha em mais de um computador ou sessão remota (VDI/TS), confirme que o arquivo não ficou aberto na outra sessão.',
        ],
        'Reabra o documento na pasta oficial e teste alterar e salvar sem aparecer o aviso de somente leitura.',
        'Se mesmo sem Painel de Visualização, sem processo local e sem outra sessão o bloqueio persistir, anote o caminho completo (`\\\\servidor\\pasta\\arquivo`) e solicite fechamento da sessão SMB no servidor.',
        { command: 'taskmgr', visual: 'win-explorer' },
      ),
      trava: r(
        'Sessão SMB presa no servidor de arquivos',
        'Quando uma estação cai da rede ou trava com o arquivo aberto, o servidor de arquivos pode manter a trava de rede (sessão SMB / Open Files) presa mesmo sem ninguém editando.',
        [
          'Confirme com os colegas do setor que realmente ninguém está com o arquivo aberto em nenhum PC ou acesso remoto.',
          'Anote o caminho UNC completo do arquivo (ex.: `\\\\servidor\\setor\\planilha.xlsx`) e o nome exato do documento.',
          'Se o usuário precisar apenas consultar informações com urgência, oriente abrir em modo **Somente Leitura** (evite salvar cópias soltas como `_novo_v2` que causam retrabalho depois).',
          'Solicite ao N2 / Infraestrutura o fechamento controlado da trava em **Arquivos Abertos (Open Files / SMB)** no servidor de arquivos.',
        ],
        'Após a equipe de infraestrutura liberar a trava no servidor, abra o arquivo no caminho oficial e confirme edição e salvamento.',
        'Encaminhe à equipe de Servidores/Infraestrutura informando o caminho completo (`\\\\servidor\\compartilhamento\\arquivo`), o horário e confirmando que ninguém está editando.',
        {
          visual: 'win-explorer',
          danger:
            'Nunca exclua manualmente arquivos ocultos temporários (`~$...`) na pasta de rede sem confirmar no servidor — apagar o arquivo errado pode corromper o documento.',
        },
      ),
    },
  },
  {
    id: 'zip',
    title: 'Arquivo compactado (ZIP / RAR) não abre',
    description: 'Pasta compactada inválida, caminho longo (>260 caracteres) ou formato 7z/RAR.',
    keywords:
      'zip rar 7z compactado descompactar extrair invalido corrompido caminho longo 260 utf-8 erro',
    category: 7,
    icon: 'folderopen',
    danger:
      'Nunca extraia nem execute arquivos compactados recebidos de remetentes desconhecidos ou inesperados — anexos .zip/.rar são um vetor comum de malware.',
    nodes: {
      start: q(
        'O arquivo compactado está no formato .zip padrão ou em outro formato (.rar / .7z)?',
        [
          'Abra o Explorador (Windows + E), ative Exibir › Mostrar › Extensões de nomes de arquivos e confira o final do nome (.zip, .rar, .7z ou dividido em .part1.rar).',
          'Verifique também em botão direito › Propriedades se o arquivo tem tamanho maior que 0 KB (0 KB indica download incompleto).',
        ],
        'O Windows extrai .zip nativamente, mas caminhos acima de 260 caracteres travam a extração; já arquivos .rar/.7z com senha ou no Windows 10 exigem compactador homologado.',
        ['Termina em .zip, mas dá erro ao abrir ou extrair o conteúdo.', 'errozip'],
        ['Termina em .rar, .7z ou está protegido por senha / dividido em partes.', 'formato'],
        {
          visual: 'win-explorer',
          yesLabel: 'Formato .zip padrão',
          noLabel: 'Formato .rar ou .7z',
        },
      ),
      errozip: r(
        'Caminho muito longo (>260 caracteres), acentuação UTF-8 ou ZIP corrompido',
        'O extrator padrão do Windows falha quando a soma do caminho de pastas passa de 260 caracteres, quando o download veio incompleto ou há diferença de codificação UTF-8 nos acentos.',
        [
          'Clique com o botão direito no `.zip` › **Propriedades**: confirme que o tamanho é maior que `0 KB` e, se houver a caixa **Desbloquear** no rodapé (arquivo vindo de fonte confiável), marque-a e clique em OK.',
          'Copie o arquivo `.zip` para uma pasta curta na raiz, como `C:\\Temp` (crie a pasta se não existir), clique com o botão direito › **Extrair Tudo** e aponte o destino para `C:\\Temp\\extraido` — isso evita o limite de 260 caracteres do Windows.',
          'Se aparecer “A Pasta Compactada (zipada) é inválida”, baixe o arquivo novamente a partir do e-mail ou portal oficial sem interromper o download.',
          'Se os nomes internos aparecerem com acentos quebrados (codificação ZIP/UTF-8) ou falhar no extrator nativo mesmo em `C:\\Temp`, teste extrair usando o **7-Zip** homologado da empresa.',
        ],
        'Abra os arquivos extraídos dentro de `C:\\Temp\\extraido` e confirme que todos abrem limpos e sem erro de nome ou corrupção.',
        'Se o arquivo continuar acusando inválido após novo download e teste em `C:\\Temp`, ele foi gerado corrompido na origem — peça reenvio ao remetente (ou acione o suporte do sistema que exportou o ZIP).',
        { visual: 'win-explorer' },
      ),
      formato: r(
        'Formato .rar / .7z ou arquivo com senha exige compactador homologado',
        'O Windows 10 não abre .rar/.7z nativamente, e mesmo no Windows 11 arquivos com senha, compressão avançada ou divididos em várias partes falham no extrator nativo.',
        [
          'Se for um arquivo dividido em várias partes (ex.: `backup.part1.rar`, `backup.part2.rar` ou `.z01/.zip`), confirme que **todas as partes** foram baixadas para a mesma pasta.',
          'Clique com o botão direito no arquivo e procure no menu o compactador homologado pela organização (ex.: **7-Zip** › Extrair aqui ou Extrair para `C:\\Temp\\...`).',
          'Se o 7-Zip (ou compactador padrão da empresa) não estiver instalado, verifique primeiro se ele está disponível no **Portal da Empresa / Central de Software**.',
          'Se o arquivo exigir senha, confirme a senha diretamente com o remetente por um canal confiável e extraia para um caminho curto como `C:\\Temp`.',
        ],
        'Extraia o conteúdo para uma pasta local curta e abra um dos arquivos resultantes para confirmar leitura normal.',
        'Não baixe descompactadores gratuitos da internet; se o 7-Zip homologado não estiver no catálogo oficial, abra chamado para a TI disponibilizar a ferramenta aprovada.',
        { visual: 'win-explorer' },
      ),
    },
  },
]

export const appsCloudExamples: Record<string, [string, string]> = {
  'excel.start': [
    'Pasta de trabalho em branco → abre em 1 segundo\nFechamento_Mensal.xlsx (48 MB na rede) → trava por 2 minutos',
    'Escolha “Só nesta planilha” quando uma planilha em branco funciona normal. Se o Excel travar até ao abrir vazio, escolha “Em qualquer planilha”.',
  ],
  'excel.protegido': [
    'Topo do Excel (faixa amarela):\n“MODO DE EXIBIÇÃO PROTEGIDO — Tenha cuidado, arquivos da Internet podem conter vírus. [Habilitar Edição]”',
    'Marque Sim se aparecer a faixa amarela/vermelha de proteção ou aviso de macros bloqueadas. Se abrir sem faixa mas travando ou em branco, marque Não.',
  ],
  'excel.safe': [
    'Windows + R → excel /safe\nBarra de título: “Excel (Modo de Segurança)” → abre rápido e salva sem travar',
    'Marque Sim quando o Excel funciona bem em /safe (forte indício de suplemento). Se continuar travando mesmo em /safe, marque Não.',
  ],
  'officeativ.start': [
    'Word › Arquivo › Conta\nInformações do Usuário: joao.silva@gmail.com (pessoal) ou botão “Entrar”\nBarra vermelha: “Produto Não Licenciado”',
    'Marque Não quando estiver desconectado ou com conta pessoal. Se o e-mail corporativo correto já aparece conectado e mesmo assim acusa sem licença, marque Sim.',
  ],
  'officeativ.aviso': [
    'Arquivo › Conta › Erro na conta:\n“⚠ Não conseguimos verificar sua assinatura. Entrar para corrigir”',
    'Marque Sim se aparecer alerta amarelo pedindo login de novo ou erro de conta. Se disser apenas “Produto Não Licenciado” sem pedir login, marque Não.',
  ],
  'navegador.start': [
    'Chrome normal → Portal interno fica girando sem carregar\nChrome Anônimo (Ctrl + Shift + N) → Portal abre em 2 segundos',
    'Marque Sim quando o site funciona normal na janela anônima. Se continuar travando ou abrindo abas estranhas até na anônima, marque Não.',
  ],
  'navegador.popups': [
    'Nova aba aberta sozinha + aviso no canto da tela:\n“ALERTA: 5 vírus detectados! Clique aqui para limpar agora”',
    'Marque Sim diante de propagandas invasivas, redirecionamentos ou alertas falsos de vírus. Se for só lentidão sem anúncios estranhos, marque Não.',
  ],
  'pdf.start': [
    'Manual_Interno.pdf → abre normal\nNota_Fiscal_402.pdf (0 KB) → “O Adobe Acrobat Reader não pôde abrir o arquivo”',
    'Marque Sim quando outros PDFs abrem normalmente e só este documento falha. Se nenhum PDF abrir no computador, marque Não.',
  ],
  'pdf.assinatura': [
    'Painel de Assinaturas no Adobe Reader:\n“⚠ Pelo menos uma assinatura tem problemas — Validade desconhecida” (texto do PDF legível)',
    'Marque Sim quando o PDF abre para leitura mas o selo da assinatura digital apresenta erro ou alerta. Se o documento nem abrir, marque Não.',
  ],
  'teamsmsg.start': [
    'teams.microsoft.com (navegador) → 6 mensagens novas de hoje às 10:15\nTeams Desktop → parado nas conversas de ontem e status preso em Ausente',
    'Marque Sim quando o Teams Web está atualizado e apenas o aplicativo instalado congelou. Se o Teams Web também falhar, marque Não.',
  ],
  'sharepoint.start': [
    'SharePoint no navegador → botão “+ Novo” ativo e edita documento normalmente\nPasta no Explorador (Windows) → erro ao salvar ou arquivo não sobe',
    'Marque Sim se o titular consegue editar normalmente pelo site no navegador. Se até no site aparecer somente leitura ou Acesso Negado, marque Não.',
  ],
  'sharepoint.icone': [
    'Bandeja do relógio › ícone do OneDrive com X vermelho:\n“Não é possível sincronizar — O nome do arquivo ou pasta é muito longo”',
    'Marque Sim se a nuvem do OneDrive mostrar erro claro, conflito ou pausa. Se o ícone sumiu ou ficar travado em “Procurando alterações”, marque Não.',
  ],
  'anexo.start': [
    'Mensagem de devolução (NDR) / Outlook:\n“O Outlook bloqueou o acesso aos seguintes anexos potencialmente inseguros: Instalador.exe”',
    'Marque Sim para executáveis (.exe, .bat, .js, .vbs, .iso) ou arquivos barrados pelo filtro de segurança. Para PDFs, planilhas e fotos comuns, marque Não.',
  ],
  'anexo.tamanho': [
    'Propriedades do arquivo: Apresentacao_Diretoria.pptx — 34,8 MB\nErro Outlook: “O tamanho do anexo excede o limite permitido (25 MB)”',
    'Marque Sim quando o anexo (ou a soma deles) passa de 20 MB ou acusa limite excedido. Para anexo pequeno comum que falha, marque Não.',
  ],
  'calendario.start': [
    'Webmail (navegador): Reunião de Alinhamento às 14:00 (correto)\nOutlook desktop: mesma reunião aparece às 13:00\ntzutil /g → Pacific Standard Time',
    'Marque Sim quando o webmail mostra tudo certo e só o Outlook instalado diverge. Se até no webmail o horário ou a agenda estiver errada, marque Não.',
  ],
  'assinatura.start': [
    'Canto superior direito da janela do Outlook:\nChave [●] “Novo Outlook” ativada recentemente · visual da barra superior mudou',
    'Marque Sim se o aplicativo trocou para o Novo Outlook. Se continua exatamente na mesma versão de antes, marque Não.',
  ],
  'apptrava.start': [
    'Gerenciador de Tarefas (Ctrl + Shift + Esc):\nSistema_Financeiro (Não está respondendo) · Explorador e navegador respondem normal',
    'Marque Sim quando apenas um programa congelou e o resto do Windows segue responsivo. Se o computador inteiro travou, marque Não.',
  ],
  'apptrava.recorrente': [
    'Visualizador de Eventos › Logs do Windows › Aplicativo:\n10:05 · Erro · Application Error (ERP.exe)\n10:42 · Erro · Application Error (ERP.exe)',
    'Marque Sim quando o programa já fechou sozinho ou congelou várias vezes hoje. Se foi um travamento isolado agora, marque Não.',
  ],
  'instalacao.start': [
    'Portal da Empresa (Intune) › 7-Zip corporativo\nStatus: “Falha na instalação (0x80070643)”',
    'Marque Sim quando a tentativa é pelo Portal da Empresa / Central de Software. Se o usuário baixou um .exe avulso da internet, marque Não.',
  ],
  'arquivoemuso.start': [
    'Aviso do Excel:\n“Escala_Plantao.xlsx está bloqueado para edição por ‘Carlos Pereira’. Deseja abrir uma cópia somente leitura?”',
    'Marque Sim quando o aviso mostra o nome de outro colega da equipe. Se citar o próprio usuário atual ou “outro usuário” sem nome, marque Não.',
  ],
  'arquivoemuso.proprio': [
    'Aviso do Word/Excel:\n“Relatorio.xlsx está bloqueado para edição por ‘Maria Souza’” (nome da própria usuária logada no PC)',
    'Marque Sim quando o aviso cita o próprio usuário atual (sinal clássico de Painel de Visualização ou processo preso). Se disser “outro usuário” sem nome, marque Não.',
  ],
  'zip.start': [
    'Notas_Fiscais.zip (14 MB) → “A Pasta Compactada (zipada) é inválida”\nvs.\nBackup_Setor.rar ou Arquivo.7z (com senha)',
    'Escolha “Formato .zip padrão” se o arquivo terminar em .zip. Para .rar, .7z ou arquivos divididos em partes, escolha “Formato .rar ou .7z”.',
  ],
}
