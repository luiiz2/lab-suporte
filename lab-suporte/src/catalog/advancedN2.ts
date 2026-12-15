import { q, result as r, type Flow } from '../model'

export const advancedN2Flows: Flow[] = [
  {
    id: 'n2_eventviewer',
    title: 'Análise estruturada de causa raiz no Visualizador de Eventos',
    description:
      'Correlacionar o horário exato do incidente nos logs System, Application e Security usando Get-WinEvent, Event ID e provedor antes de intervir.',
    keywords:
      'visualizador de eventos eventvwr get-winevent event id system application security logs causa raiz timestamp correlacao n2',
    category: 12,
    icon: 'activity',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'windows-sistema',
    nodes: {
      start: q(
        'Você já confirmou o horário exato da falha e filtrou os logs System e Application nessa janela?',
        [
          'Anote o minuto exato em que o sintoma ocorreu (ex.: 14:32) e confira o relógio da estação antes de ler os logs.',
          'Execute o comando abaixo no PowerShell ou abra eventvwr.msc › Logs do Windows › Sistema e Aplicativo, filtrando pelos níveis Crítico e Erro na janela de ±5 minutos do incidente.',
        ],
        'Sem ancorar a análise no timestamp exato do erro, é fácil perseguir avisos antigos de inicialização que não têm relação com o chamado atual.',
        ['Janela temporal confirmada e eventos Crítico/Erro filtrados no horário da falha.', 'camada_sistema'],
        ['Ainda não há horário exato confirmado ou os logs ainda não foram filtrados.', 'definir_janela'],
        {
          command:
            'Get-WinEvent -LogName System -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
          visual: 'win-eventvwr',
          learn: {
            purpose:
              'Ancora a investigação N2 em evidência temporal verificável antes de reiniciar serviços, reinstalar programas ou alterar políticas.',
            eliminates:
              'Evita confundir alertas rotineiros do Windows (como DCOM 10016 ou avisos de boot antigo) com o evento que realmente disparou o incidente.',
            riskIfSkipped:
              'Atuar por tentativa e erro sem filtrar a janela do incidente mascara a causa raiz e faz o chamado retornar horas depois.',
            beginnerTip:
              'Sempre olhe primeiro o horário da coluna TimeCreated e leia a sequência de baixo para cima — o primeiro erro da cadeia costuma ser a causa, e os seguintes são consequências.',
            beginnerTerms: ['Driver', 'GPO (Diretiva de Grupo)'],
          },
          example: {
            normal: {
              label: 'Log filtrado no minuto do incidente com evidência clara',
              output:
                'TimeCreated         Id    LevelDisplayName ProviderName\n15/12/2026 14:32:08 153   Aviso            storahci\n15/12/2026 14:32:14 1000  Erro             Application Error',
              cue: 'Os registros coincidem exatamente com o horário relatado pelo usuário e apontam origem e Event ID objetivos.',
            },
            abnormal: {
              label: 'Leitura sem filtro misturando eventos antigos irrelevantes',
              output:
                '12/12/2026 08:01:12 10016 Aviso            DistributedCOM\n13/12/2026 19:45:00 7036  Informações      Service Control Manager',
              cue: 'Os eventos exibidos são de dias anteriores ou puramente informativos, sem relação com a janela da falha.',
            },
            tip: 'Registre sempre o trio horário + Event ID + ProviderName (origem) no chamado; isso permite correlacionar o log da estação com servidores, firewall ou EDR.',
          },
        },
      ),
      camada_sistema: q(
        'Os eventos Crítico ou Erro na janela da falha aparecem no log System ligados a disco, driver, rede ou energia?',
        [
          'Abra eventvwr.msc › Logs do Windows › Sistema e inspecione os detalhes dos eventos filtrados na aba Geral.',
          'Observe o ProviderName (origem) e o Event ID: por exemplo, Kernel-Power (41), disk/storahci/nvme (7, 51, 153), DNS Client (1014), Tcpip (4199) ou falhas de driver.',
        ],
        'Eventos no log System indicam falhas de camada baixa (kernel, driver, armazenamento, energia ou rede), exigindo tratativa diferente de erros de aplicativo em modo usuário.',
        ['Há erros de disco, driver, kernel, energia ou rede no log System no horário da falha.', 'causa_sistema'],
        ['O log System está limpo nessa janela; os registros concentram-se fora da camada de sistema.', 'camada_app'],
        {
          command: 'eventvwr.msc',
          visual: 'win-eventvwr',
          learn: {
            purpose:
              'Separa falhas de infraestrutura local do sistema operacional (kernel, disco, drivers e pilha de rede) de falhas restritas a aplicativos ou autenticação.',
            eliminates:
              'Quando o log System está limpo na janela do incidente, descarta corrupção de armazenamento, queda súbita de energia e travamento de driver de kernel.',
            riskIfSkipped:
              'Reinstalar o aplicativo afetado quando o disco está registrando Event ID 7 ou 153 desperdiça tempo e agrava o risco de perda de dados.',
            beginnerTip:
              'Não julgue só pelo ícone vermelho: clique no evento e leia a descrição completa na aba Geral — ali aparece o nome do dispositivo (ex.: \\Device\\Harddisk0) ou do driver envolvido.',
            beginnerTerms: ['Driver', 'SMART', 'SSD', 'DNS'],
          },
          example: {
            normal: {
              label: 'Log System sem erros críticos na janela do incidente',
              output:
                '15/12/2026 14:31:50 7036 Informações Service Control Manager\n(Nenhum evento Crítico ou Erro entre 14:27 e 14:37)',
              cue: 'A camada de kernel, drivers e armazenamento operou sem falhas registradas durante o sintoma.',
            },
            abnormal: {
              label: 'Erro de armazenamento ou driver registrado no log System',
              output:
                '15/12/2026 14:32:04  153 Aviso   disk  (Operação de E/S repetida em \\Device\\Harddisk0)\n15/12/2026 14:32:19   41 Crítico Microsoft-Windows-Kernel-Power',
              cue: 'Provedores de disco, driver ou kernel falharam exatamente na janela do travamento ou reinício.',
            },
            tip: 'O Event ID 41 (Kernel-Power) apenas informa que o Windows desligou sem encerramento limpo; procure sempre os eventos nos segundos anteriores a ele para achar o gatilho real.',
          },
        },
      ),
      camada_app: q(
        'O log Application registra erro de aplicativo ou serviço (como Event ID 1000 ou 1026) com módulo de falha no mesmo minuto?',
        [
          'Rode o comando abaixo no PowerShell para listar o log Application ou abra Logs do Windows › Aplicativo no Visualizador de Eventos.',
          'Em eventos 1000 (Application Error), 1002 (Application Hang) ou 1026 (.NET Runtime), anote “Nome do aplicativo com falha”, “Nome do módulo com falha” (DLL) e o código de exceção.',
        ],
        'Identificar o executável e a DLL com falha no log Application separa defeito interno do software ou suplemento de bloqueios de autenticação, segurança ou GPO.',
        ['Há erro explícito de aplicativo/serviço com módulo ou exceção registrada em Application.', 'causa_aplicacao'],
        ['Sem crash em Application — indício aponta para Security, GPO ou servidor remoto.', 'causa_politica_remota'],
        {
          command:
            'Get-WinEvent -LogName Application -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
          visual: 'win-eventvwr',
          yesLabel: 'Erro claro em Application',
          noLabel: 'Sem erro em Application (Security/GPO/remoto)',
          learn: {
            purpose:
              'Diferencia travamentos de executáveis e bibliotecas locais (DLLs, .NET, suplementos) de falhas de permissão, política de domínio ou indisponibilidade externa.',
            eliminates:
              'Quando o log Application aponta a DLL exata que travou (por exemplo, um suplemento de impressão ou PDF), elimina hipóteses genéricas de rede ou hardware.',
            riskIfSkipped:
              'Escalonar um erro de aplicativo sem o nome do módulo e o código de exceção faz o N3 ou fornecedor devolver o chamado pedindo reprodução e coleta de logs.',
            beginnerTip:
              'Em Event ID 1000, o “módulo com falha” nem sempre é o próprio programa — muitas vezes é uma DLL de driver de vídeo, impressora ou antivírus carregada dentro dele.',
            beginnerTerms: ['Driver', 'GPO (Diretiva de Grupo)', 'Active Directory (AD)'],
          },
          example: {
            normal: {
              label: 'Crash documentado em Application com módulo identificável',
              output:
                'Event ID 1000 — Application Error\nAplicativo com falha: OUTLOOK.EXE | Módulo com falha: pdfaddin.dll | Código de exceção: 0xc0000005',
              cue: 'O registro entrega exatamente qual executável, qual DLL e qual código de exceção provocaram o fechamento.',
            },
            abnormal: {
              label: 'Log Application limpo enquanto o acesso ou política falha',
              output:
                'Nenhum erro em Application na janela 14:30–14:35\nLog Security / GroupPolicy registra falha de logon (4625) ou erro de processamento de diretiva',
              cue: 'Não houve crash local de aplicativo; o bloqueio ocorreu em autenticação, permissão, GPO ou resposta do servidor.',
            },
            tip: 'Quando precisar consultar também o log Security (como Event ID 4625 de falha de logon), lembre que a leitura exige console elevado e permissão de auditoria conforme a política da empresa.',
          },
        },
      ),
      definir_janela: r(
        'Estabelecer linha do tempo e filtrar o Visualizador de Eventos antes de agir',
        'A análise de logs ainda não tem referência temporal exata ou filtro aplicado, o que impede isolar o evento causador no meio do ruído normal do Windows.',
        [
          'Reproduza o erro com o usuário (ou confirme o último horário exato em que aconteceu) e anote hora, minuto e a mensagem literal exibida na tela.',
          'Abra eventvwr.msc, clique com o botão direito em Sistema e depois em Aplicativo › “Filtrar Log Atual”, marcando Crítico, Erro e Aviso apenas na última hora ou intervalo exato.',
          'Se o problema envolver política, acesso ou atualização, verifique também Logs de Aplicativos e Serviços › Microsoft › Windows (como GroupPolicy/Operational e WindowsUpdateClient).',
          'Exporte somente o recorte relevante (em formato .evtx ou texto com horário, Event ID, origem e descrição) antes de iniciar qualquer tentativa de correção.',
        ],
        'Confirme que você possui ao menos o horário exato do incidente, o nome do log consultado e os Event IDs correspondentes antes de avançar para a correção.',
        'Se o log estiver bloqueado por política ou vazio mesmo após reproduzir o erro, encaminhe ao N3/Segurança informando o hostname, horário exato do teste e conta utilizada.',
        { command: 'eventvwr.msc', visual: 'win-eventvwr' },
      ),
      causa_sistema: r(
        'Tratar falha de driver, disco ou kernel evidenciada no log System',
        'O log System registrou erros de camada baixa no momento da falha, indicando degradação de armazenamento, instabilidade de driver, erro de rede local ou desligamento inesperado.',
        [
          'Anote o Event ID exato e o provedor (ex.: disk/storahci/nvme para armazenamento, e1dexpress/Netwtw para placa de rede, nvlddmkm/igfx para vídeo, Kernel-Power para energia).',
          'Se houver alertas de disco (Event ID 7, 51, 129 ou 153), rode o comando abaixo para checar a saúde física (SMART) e priorize backup dos dados locais antes de rodar reparos.',
          'Se o provedor apontar para um driver específico, abra devmgmt.msc, confira versão e data do driver e compare com mudanças recentes antes de atualizar ou reverter para versão homologada.',
          'Para erros de rede registrados no log System (1014 DNS ou 4199 conflito de IP), valide ipconfig /all e escale à equipe de Redes com o timestamp exato.',
        ],
        'Após aplicar a correção (driver homologado, ajuste de energia ou substituição de hardware), monitore o log System por novo ciclo de uso confirmando ausência dos Event IDs anteriores.',
        'Encaminhe ao N3 ou Hardware/Redes anexando os registros do log System (timestamp, Event ID, ProviderName, texto completo), resultado do Get-PhysicalDisk e modelo/serial da estação.',
        {
          command:
            'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus',
          visual: 'win-storage-clean',
        },
      ),
      causa_aplicacao: r(
        'Isolar falha de aplicativo ou serviço pelo Event ID e módulo de falha',
        'O log Application apontou falha direta de um aplicativo, runtime (.NET/Visual C++) ou módulo/suplemento carregado no momento do erro.',
        [
          'Copie do evento 1000/1002/1026 os quatro campos-chave: aplicativo com falha, versão, módulo com falha (DLL) e código de exceção.',
          'Se o módulo com falha for um suplemento de terceiros (ex.: plugin de PDF, ERP ou assinatura no Office), teste o aplicativo em Modo de Segurança ou desabilite apenas esse complemento.',
          'Se o erro citar serviço parado ou falha de dependência (Event ID 7000/7023/7031), valide o estado e a conta de logon do serviço sem alterar permissões globais.',
          'Compare a versão instalada do aplicativo e bibliotecas (.NET/VC++) com uma estação do mesmo setor onde o software funciona sem erro.',
        ],
        'Reproduza o fluxo exato do usuário e confirme que o aplicativo completa a operação sem gerar novo Event ID 1000/1002/1026 no log Application.',
        'Acione o suporte do aplicativo ou N3 anexando a descrição completa do evento, versão do software, DLL envolvida e evidência de que o log System não apresenta erros de hardware.',
        {
          command:
            'Get-WinEvent -LogName Application -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
          visual: 'win-eventvwr',
        },
      ),
      causa_politica_remota: r(
        'Correlacionar logs Security/GPO e escalonar falha externa com evidência temporal',
        'Com os logs System e Application limpos na janela da falha, a causa provável está em autenticação/auditoria (Security), aplicação de Diretiva de Grupo (GPO) ou erro no servidor remoto.',
        [
          'Rode gpresult /r para confirmar se todas as GPOs esperadas foram aplicadas e se não houve erro de comunicação com o Controlador de Domínio.',
          'Com permissão apropriada, verifique no log Security eventos na mesma janela (como 4625 falha de logon ou 4648 uso de credenciais explícitas) e o log GroupPolicy/Operational.',
          'Confira se o relógio da estação está sincronizado com o domínio e se a falha também ocorre em outra máquina do mesmo perfil, descartando problema exclusivo deste Windows.',
          'Consolide o recorte temporal confirmando que não houve erro local de sistema nem crash de aplicativo durante a reprodução.',
        ],
        'Repita o acesso após ajustar permissão, política ou serviço remoto e confirme conclusão sem novos eventos de recusa no horário do teste.',
        'Encaminhe ao N3/AD ou equipe do servidor informando conta afetada, hostname, timestamp exato (com fuso), saída do gpresult /r e os Event IDs de Security/GPO coletados.',
        { command: 'gpresult /r', visual: 'cmd-gpupdate' },
      ),
    },
  },

  {
    id: 'n2_bsod_dump',
    title: 'Investigação N2 de Tela Azul (BSOD) e coleta de Minidump',
    description:
      'Verificar arquivos em C:\\Windows\\Minidump, cruzar Get-HotFix e drivers recentes, distinguir driver de WHEA/hardware e encaminhar dump ao N3.',
    keywords:
      'bsod tela azul minidump crash dump memory.dmp get-hotfix whea bugcheck kernel-power driver hardware n2 n3',
    category: 12,
    icon: 'monitorx',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'windows-sistema',
    nodes: {
      start: q(
        'Há arquivos de despejo recentes em C:\\Windows\\Minidump ou evento BugCheck (Event ID 1001) no log System?',
        [
          'Verifique no Explorador de Arquivos (ou via PowerShell) se existem arquivos .dmp recentes na pasta C:\\Windows\\Minidump com data e hora compatíveis com a tela azul.',
          'Execute o comando abaixo no PowerShell para confirmar eventos BugCheck (1001), WER-SystemErrorReporting ou Kernel-Power (41) no log System.',
        ],
        'O arquivo Minidump e o Event ID 1001 trazem o código Stop (BugCheck) exato e a pilha de chamada do kernel; sem eles, primeiro precisamos garantir a coleta antes de chutar causas.',
        ['Há arquivos .dmp em C:\\Windows\\Minidump ou registro BugCheck 1001 no log System.', 'tipo_erro'],
        ['A pasta Minidump está vazia/ausente e só há reinício brusco sem código BugCheck.', 'sem_dump'],
        {
          command:
            'Get-WinEvent -LogName System -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
          visual: 'win-bsod',
          learn: {
            purpose:
              'Confirma se o Windows gravou evidência técnica do travamento de kernel (Minidump e Event ID 1001) antes de aplicar qualquer ação corretiva.',
            eliminates:
              'Separa telas azuis documentáveis com dump analisável de desligamentos elétricos abruptos (fonte, bateria ou superaquecimento) que nem chegam a gravar despejo.',
            riskIfSkipped:
              'Executar limpeza de disco ou formatar a estação sem recolher C:\\Windows\\Minidump apaga a principal prova forense de que o N3 precisa.',
            beginnerTip:
              'Mesmo quando a tela azul pisca rápido demais para fotografar, o Windows registra o código Stop no Event ID 1001 (BugCheck) e salva um arquivo pequeno em C:\\Windows\\Minidump.',
            beginnerTerms: ['Driver', 'RAM (Memória)', 'SSD'],
          },
          example: {
            normal: {
              label: 'Minidump preservado e evento BugCheck registrado',
              output:
                'C:\\Windows\\Minidump\\121526-9843-01.dmp (15/12/2026 10:18)\nLog System: Event ID 1001 (BugCheck) — 0x000000d1 (DRIVER_IRQL_NOT_LESS_OR_EQUAL)',
              cue: 'Existe arquivo .dmp recente e código Stop registrado no log System para análise direcionada.',
            },
            abnormal: {
              label: 'Pasta Minidump vazia e apenas Kernel-Power 41 sem BugCheck',
              output:
                'C:\\Windows\\Minidump: pasta inexistente ou vazia\nLog System: apenas Event ID 41 (Kernel-Power) com BugcheckCode 0',
              cue: 'O sistema caiu sem conseguir gravar despejo de memória — comum em corte de energia, disco travado ou arquivo de paginação desativado.',
            },
            tip: 'Nunca rode ferramentas de limpeza de arquivos temporários do sistema antes de copiar os arquivos de C:\\Windows\\Minidump para uma pasta de evidências do chamado.',
          },
        },
      ),
      tipo_erro: q(
        'O código da tela azul ou o log System aponta erro de hardware (como WHEA_UNCORRECTABLE_ERROR, falha de disco ou memória)?',
        [
          'Compare o código Stop do evento 1001/tela azul: códigos como WHEA_UNCORRECTABLE_ERROR (0x124), MACHINE_CHECK_EXCEPTION ou erros recorrentes de disk/nvme apontam para hardware físico.',
          'Execute o comando abaixo para checar a saúde física (SMART) do SSD/HD e procure no log System eventos WHEA-Logger (Event ID 17, 18 ou 19) antes da queda.',
        ],
        'Erros WHEA e alertas de disco/RAM indicam falha física ou térmica — insistir em reinstalar drivers ou rodar reparos pesados em hardware falhando aumenta o risco de perda de dados.',
        ['Há WHEA_UNCORRECTABLE_ERROR, eventos WHEA-Logger ou alerta físico em disco/RAM.', 'hardware_whea'],
        ['Não há indício de WHEA nem falha física de disco; erro sugere driver, update ou software.', 'mudanca_recente'],
        {
          command:
            'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus',
          visual: 'win-bsod',
          learn: {
            purpose:
              'Distingue precocemente falhas de hardware (CPU, placa-mãe, NVMe/SSD, RAM ou energia) de conflitos de driver ou atualizações de software.',
            eliminates:
              'Evita gastar horas revertendo updates ou formatando uma estação cujo SSD ou módulo de memória já está apresentando erro físico detectado pela placa-mãe.',
            riskIfSkipped:
              'Ignorar um alerta WHEA ou HealthStatus Warning e forçar reinstalação de sistema pode corromper definitivamente os arquivos locais do usuário.',
            beginnerTip:
              'WHEA significa Windows Hardware Error Architecture: quando a própria CPU ou o barramento PCIe/NVMe reporta erro não corrigível, o Windows derruba o sistema para evitar corrupção silenciosa.',
            beginnerTerms: ['SMART', 'SSD', 'RAM (Memória)', 'Driver'],
          },
          example: {
            normal: {
              label: 'Disco saudável e sem eventos WHEA-Logger',
              output:
                'FriendlyName       MediaType HealthStatus OperationalStatus\nNVMe WD PC SN740   SSD       Healthy      OK\nStop code: DRIVER_IRQL_NOT_LESS_OR_EQUAL',
              cue: 'Armazenamento está saudável e o código Stop aponta para camada de driver ou software, não para erro físico WHEA.',
            },
            abnormal: {
              label: 'Erro WHEA ou disco com alerta preditivo de falha',
              output:
                'NVMe SSD — HealthStatus: Warning (Predictive Failure)\nLog System: WHEA-Logger Event ID 18 / Stop code: WHEA_UNCORRECTABLE_ERROR (0x124)',
              cue: 'O hardware reportou erro crítico de integridade ou degradação física que exige proteção de dados e diagnóstico físico.',
            },
            tip: 'MEMORY_MANAGEMENT sozinho não prova defeito físico na RAM (pode ser driver de kernel), mas WHEA_UNCORRECTABLE_ERROR acompanhado de WHEA-Logger exige checagem imediata de hardware e temperatura.',
          },
        },
      ),
      mudanca_recente: q(
        'As telas azuis começaram logo após uma atualização do Windows (KB), driver recente ou agente de segurança/VPN?',
        [
          'Execute o comando abaixo no PowerShell para listar os últimos KBs instalados e compare as datas com o primeiro episódio de BSOD.',
          'Confira também em Configurações › Windows Update › Histórico de atualizações › Atualizações de driver e no log System se algum driver de vídeo, rede, dock USB-C ou VPN foi atualizado na mesma semana.',
        ],
        'Correlacionar a data de início das telas azuis com mudanças de driver ou KBs permite isolar rapidamente regressões de software antes de escalonar o dump para depuração profunda no N3.',
        ['Há atualização KB, driver ou agente instalado logo antes do início das telas azuis.', 'driver_ou_kb'],
        ['Nenhuma mudança recente coincide com o início das telas azuis ou o driver causador não fica claro.', 'pacote_n3_dump'],
        {
          command: 'Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10',
          visual: 'win-update',
          learn: {
            purpose:
              'Cruza a linha do tempo de mudanças no sistema (KBs, drivers de fabricante, agentes VPN/EDR) com a data de início das telas azuis.',
            eliminates:
              'Separa regressões conhecidas de driver ou patch cumulativo — tratáveis no N2 com reversão controlada — de falhas complexas de kernel que exigem análise do Minidump em depurador no N3.',
            riskIfSkipped:
              'Enviar um Minidump ao N3 sem checar se um driver de vídeo ou KB entrou na véspera atrasa uma resolução simples e aumenta o tempo de indisponibilidade do usuário.',
            beginnerTip:
              'Get-HotFix mostra atualizações do Windows, mas drivers de vídeo, Wi-Fi e dock costumam aparecer no Histórico de Atualizações de Driver ou no utilitário do fabricante (Dell/Lenovo/HP).',
            beginnerTerms: ['Driver', 'VPN'],
          },
          example: {
            normal: {
              label: 'Mudança recente alinhada com o início das telas azuis',
              output:
                'Description      HotFixID   InstalledOn\nSecurity Update  KB5048685  14/12/2026\nDriver de vídeo/dock atualizado em 14/12/2026 — primeiro BSOD em 14/12/2026 às 16:10',
              cue: 'A linha do tempo liga diretamente a instalação recente de um KB ou driver ao começo das quedas.',
            },
            abnormal: {
              label: 'Sistema estável há semanas sem mudanças coincidentes',
              output:
                'Último KB instalado há 28 dias | Nenhum driver alterado recentemente\nBSOD recorrente com códigos variados (ex.: SYSTEM_SERVICE_EXCEPTION / KMODE_EXCEPTION_NOT_HANDLED)',
              cue: 'Não há mudança óbvia correlacionada; a causa precisa ser identificada pela pilha de chamada dentro do Minidump.',
            },
            tip: 'Anote sempre o contexto da queda (ex.: só acontece ao conectar a dock USB-C, abrir câmera no Teams ou conectar a VPN) — isso acelera drasticamente a identificação do driver.',
          },
        },
      ),
      sem_dump: r(
        'Habilitar despejo pequeno e investigar queda sem gravação de Minidump',
        'O computador reiniciou ou travou sem gerar arquivo em C:\\Windows\\Minidump, geralmente por falta de espaço em C:, arquivo de paginação desativado, falha de energia ou travamento instantâneo do SSD.',
        [
          'Confira o espaço livre em C: (Get-Volume) e verifique em sysdm.cpl › Avançado › Inicialização e Recuperação › Configurações se “Gravar um evento no log do sistema” está marcado e o despejo está em “Despejo de memória pequeno (256 KB)”.',
          'Verifique em Configurações de Desempenho › Memória Virtual se existe arquivo de paginação ativo na unidade do sistema (sem paginação o Windows não consegue gravar Minidump).',
          'Inspecione no log System (eventvwr.msc) os eventos imediatamente anteriores ao Kernel-Power 41 buscando desligamento térmico, falha de bateria/fonte ou perda de comunicação com o disco.',
          'Confirme com o usuário se a tela realmente exibiu tela azul ou apagou direto (tela preta abrupta indica energia, superaquecimento ou placa-mãe).',
        ],
        'Valide que a configuração de Minidump (256 KB) está ativa, que há espaço livre em C: e oriente o usuário a registrar horário e contexto caso ocorra nova queda.',
        'Se o equipamento continuar desligando de forma abrupta sem gravar dump nem BugCheck, encaminhe para diagnóstico de hardware (fonte, bateria, refrigeração ou SSD) com os logs do período.',
        { command: 'eventvwr.msc', visual: 'n2-resmon-minidump' },
      ),
      hardware_whea: r(
        'Proteger dados e encaminhar suspeita de falha física (WHEA, disco ou RAM)',
        'Os códigos Stop (como WHEA_UNCORRECTABLE_ERROR) ou alertas de disco indicam erro físico em memória RAM, SSD/NVMe, processador, placa-mãe ou refrigeração.',
        [
          'Priorize imediatamente confirmar se os arquivos locais do usuário estão sincronizados no OneDrive ou copiados em backup seguro antes de executar qualquer teste de diagnóstico.',
          'Registre o modelo exato do equipamento, número de série (Service Tag), versão da BIOS, código Stop exato e os eventos WHEA-Logger ou alertas de Get-PhysicalDisk.',
          'Se a suspeita for memória RAM e o disco estiver saudável, agende o Diagnóstico de Memória do Windows (mdsched.exe) ou o diagnóstico embarcado do fabricante (ePSA/Lenovo Diagnostics/HP Diagnostics) fora do horário crítico.',
          'Verifique visualmente sinais de superaquecimento (ventoinha no máximo, saídas obstruídas) e evite continuar usando o equipamento em tarefas críticas até avaliação de hardware.',
        ],
        'Confirme que os dados do usuário estão protegidos e que o diagnóstico de hardware registrou o código de erro/falha para troca de peça ou garantia.',
        'Encaminhe imediatamente para Suporte de Hardware / Garantia anexando o serial, código Stop, logs WHEA-Logger, resultado do Get-PhysicalDisk e eventual código do teste de memória/fabricante.',
        {
          command: 'mdsched.exe',
          visual: 'hw-ram-modules',
          danger:
            'Não execute testes de estresse prolongados nem atualize BIOS em equipamento com erro WHEA ou disco em alerta Warning antes de concluir o backup dos dados.',
        },
      ),
      driver_ou_kb: r(
        'Isolar driver ou atualização recente correlacionada ao BSOD',
        'O início das telas azuis coincide com a instalação de um driver recente (vídeo, rede, dock USB-C, áudio, VPN) ou atualização cumulativa (KB) que introduziu instabilidade em modo kernel.',
        [
          'Preserve primeiro uma cópia dos arquivos de C:\\Windows\\Minidump em uma pasta de evidências do chamado antes de alterar qualquer driver ou atualização.',
          'Em devmgmt.msc, abra as propriedades do dispositivo suspeito › aba Driver, registre a versão atual e teste “Reverter Driver” (ou instale a versão anterior homologada pela empresa).',
          'Se a falha coincidir com um KB recém-instalado e afetar outros usuários ou o mesmo modelo, confirme com a equipe de patches antes de desinstalar a atualização específica em Histórico de Atualizações.',
          'Desconecte periféricos não essenciais (como dock USB-C ou adaptadores externos) para validar se o BSOD cessa ao isolar o dispositivo.',
        ],
        'Monitore a estação em uso real no cenário que disparava a tela azul (ex.: chamada de vídeo, VPN ou dock conectada) e confirme estabilidade sem novos eventos BugCheck 1001.',
        'Se o BSOD persistir após reverter o driver/KB ou se o driver suspeito for componente protegido (EDR/VPN), escale ao N3 anexando os arquivos .dmp, lista do Get-HotFix e versão do driver.',
        { command: 'devmgmt.msc', visual: 'win-devmgmt' },
      ),
      pacote_n3_dump: r(
        'Preservar arquivos Minidump e escalonar análise de kernel para N3',
        'A tela azul ocorre sem erro físico evidente nem mudança recente óbvia, exigindo depuração dos arquivos .dmp (WinDbg/símbolos) no N3 para apontar o driver ou módulo de kernel responsável.',
        [
          'Copie os últimos 3 a 5 arquivos de C:\\Windows\\Minidump (compactados em .zip) preservando data e hora originais — evite sobrescrever ou limpar dumps.',
          'Rode em terminal elevado a verificação de integridade do sistema (DISM /Online /Cleanup-Image /RestoreHealth e depois sfc /scannow) para descartar corrupção básica de arquivos do Windows.',
          'Anexe ao chamado: código Stop do evento 1001, saída de Get-HotFix, versão da build (winver), modelo/BIOS da estação e o padrão exato de uso no momento de cada queda.',
          'Avalie equipamento reserva ou contingência se a frequência das telas azuis impedir o usuário de trabalhar enquanto o N3 analisa o despejo.',
        ],
        'Confirme que os arquivos .dmp foram copiados íntegros para o chamado e que a verificação DISM/SFC terminou sem erros críticos pendentes.',
        'Escalone para N3 Sistemas Windows anexando o pacote .zip de Minidumps, recorte do log System (Event ID 1001), lista de KBs recentes, build do Windows e frequência das quedas.',
        { command: 'DISM /Online /Cleanup-Image /RestoreHealth', visual: 'cmd-dism-sfc' },
      ),
    },
  },

  {
    id: 'n2_migracao_perfil',
    title: 'Perfil corrompido e migração segura de estação',
    description:
      'Validar arquivos locais fora do OneDrive, assinaturas do Outlook, favoritos, certificados pessoais e chave BitLocker antes de recriar perfil ou trocar o PC.',
    keywords:
      'perfil corrompido migracao estacao backup onedrive outlook assinaturas favoritos certificados bitlocker temp userprofile pst n2',
    category: 12,
    icon: 'refreshcw',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'windows-sistema',
    danger:
      'Nunca exclua pastas em C:\\Users nem chaves de perfil no Registro antes de confirmar backup validado fora do OneDrive e disponibilidade da chave de recuperação BitLocker.',
    nodes: {
      start: q(
        'O usuário ainda entra no perfil original (sem estar preso em C:\\Users\\TEMP)?',
        [
          'Execute o comando abaixo no Prompt de Comando da sessão do usuário para confirmar qual pasta de perfil o Windows realmente montou.',
          'Verifique se aparece o nome esperado do usuário (ex.: C:\\Users\\nome.sobrenome) ou um perfil temporário (C:\\Users\\TEMP ou sufixo .TEMP / .000).',
        ],
        'Quando o Windows entra em perfil temporário, tudo o que for salvo na Área de Trabalho ou Documentos durante essa sessão é apagado no próximo logoff — conter isso vem antes de qualquer migração.',
        ['Perfil original carregado (mesmo com falhas parciais) ou pasta original acessível.', 'inventario_dados'],
        ['Sessão carregada em C:\\Users\\TEMP ou perfil temporário.', 'conter_temp'],
        {
          command: 'echo %USERPROFILE%',
          visual: 'win-temp-profile',
          yesLabel: 'Sim, perfil original acessível',
          noLabel: 'Não — carregou perfil TEMP',
          learn: {
            purpose:
              'Confirma se a sessão atual está montada na pasta definitiva do usuário ou em um perfil temporário que será descartado ao sair.',
            eliminates:
              'Impede perda acidental de arquivos recém-criados em C:\\Users\\TEMP e separa a contenção emergencial de perfil temporário do planejamento normal de migração.',
            riskIfSkipped:
              'Reiniciar o computador imediatamente quando o usuário trabalhou horas em um perfil TEMP apaga irreversivelmente os documentos salvos naquela sessão.',
            beginnerTip:
              'A mensagem “Não foi possível entrar na sua conta” às vezes passa despercebida pelo usuário; rodar echo %USERPROFILE% elimina qualquer dúvida em dois segundos.',
            beginnerTerms: ['Active Directory (AD)', 'Entra ID'],
          },
          example: {
            normal: {
              label: 'Sessão montada no perfil definitivo do usuário',
              output: 'C:\\Users\\ana.souza',
              cue: 'O caminho aponta para a pasta nominal do usuário, permitindo inventariar dados com segurança.',
            },
            abnormal: {
              label: 'Sessão montada em perfil temporário (risco imediato de perda)',
              output: 'C:\\Users\\TEMP  (ou C:\\Users\\TEMP.EMPRESA.001)',
              cue: 'O Windows não conseguiu carregar o NTUSER.DAT original e criou uma pasta provisória que some no logoff.',
            },
            tip: 'Se aparecer TEMP, os arquivos antigos geralmente continuam intactos dentro de C:\\Users\\<usuario> — o risco imediato é perder o que foi criado durante a sessão temporária.',
          },
        },
      ),
      inventario_dados: q(
        'Arquivos locais fora do OneDrive, assinaturas do Outlook, favoritos e certificados pessoais já foram inventariados e copiados?',
        [
          'Verifique pastas fora do backup automático do OneDrive: Downloads, pastas na raiz C:\\, arquivos .PST antigos do Outlook, assinaturas (%appdata%\\Microsoft\\Signatures) e favoritos/perfis de navegadores (Edge/Chrome).',
          'Abra certmgr.msc (comando abaixo) e confira em Pessoal › Certificados se há certificados digitais A1/cliente exportáveis ou token/smartcard que precisam acompanhar o usuário.',
        ],
        'O OneDrive geralmente protege apenas Área de Trabalho, Documentos e Imagens; esquecer Downloads, PSTs, assinaturas do Outlook ou certificados digitais é a maior causa de perda de dados em migrações.',
        ['Inventário completo validado e backup fora da estação antiga concluído.', 'bitlocker_pronto'],
        ['Ainda faltam checar pastas locais, Outlook, favoritos ou certificados pessoais.', 'completar_backup'],
        {
          command: 'certmgr.msc',
          visual: 'win-cert-proxy-profile',
          learn: {
            purpose:
              'Garante que nenhum dado crítico fora da sincronização em nuvem (Downloads, PSTs, assinaturas, favoritos e certificados) seja deixado para trás.',
            eliminates:
              'Elimina a falsa sensação de segurança de achar que “está tudo no OneDrive” quando arquivos essenciais moram em pastas locais não sincronizadas.',
            riskIfSkipped:
              'Recriar o perfil ou formatar a estação antiga sem checar certificados A1, arquivos PST e pastas fora do OneDrive causa perda permanente de histórico e bloqueio operacional.',
            beginnerTip:
              'Pergunte sempre ao usuário onde ele costuma salvar planilhas, comprovantes e bancos locais — muita gente cria pastas direto em C:\\Projetos ou guarda tudo em Downloads.',
            beginnerTerms: ['BitLocker', 'SMB'],
          },
          example: {
            normal: {
              label: 'Checklist de dados locais e certificados totalmente conferido',
              output:
                'OneDrive: Atualizado (0 pendências)\nDownloads / C:\\Local / Signatures / Favoritos: copiados e conferidos\ncertmgr.msc › Pessoal: nenhum A1 órfão (ou backup seguro validado)',
              cue: 'Todas as fontes de dados fora da nuvem foram revisadas em conjunto com o usuário e possuem cópia íntegra.',
            },
            abnormal: {
              label: 'Pendências locais ainda não protegidas',
              output:
                'OneDrive com 42 arquivos pendentes de envio\nPasta Downloads (8,4 GB) + arquivo ArquivoMorto.pst local + certificado pessoal em certmgr.msc sem backup',
              cue: 'Ainda existem arquivos exclusivos do disco local que seriam perdidos se o perfil fosse removido ou o PC trocado agora.',
            },
            tip: 'Certificados emitidos por autoridade interna ou token A3 normalmente são reemitidos ou acompanhados pelo token físico; já certificados A1 importados localmente exigem validação de posse do arquivo .pfx e senha com o titular.',
          },
        },
      ),
      bitlocker_pronto: q(
        'A chave de recuperação BitLocker e a lista de impressoras, VPN e unidades de rede mapeadas já foram confirmadas?',
        [
          'Confirme no portal corporativo (Entra ID / Active Directory / Intune) se a chave de recuperação BitLocker de 48 dígitos da estação atual está registrada e acessível.',
          'Execute o comando abaixo para registrar as unidades de rede mapeadas (letras e caminhos UNC) e anote também impressoras, perfis VPN e aplicativos específicos instalados.',
        ],
        'Sem registrar mapeamentos, impressoras e a chave BitLocker antes da intervenção, qualquer reparo de inicialização ou necessidade de montar o disco antigo depois pode travar o atendimento.',
        ['Chave BitLocker validada e mapeamentos/impressoras/apps documentados.', 'executar_migracao'],
        ['Ainda falta confirmar a chave BitLocker ou mapear recursos instalados na estação.', 'validar_bitlocker_mapeamentos'],
        {
          command: 'net use',
          visual: 'cmd-netuse',
          learn: {
            purpose:
              'Assegura reversibilidade (via chave BitLocker) e continuidade de trabalho (unidades SMB, impressoras e apps) antes de recriar o perfil ou entregar o novo PC.',
            eliminates:
              'Evita que o usuário receba uma estação nova ou perfil recriado sem acesso às pastas de rede do setor, filas de impressão ou softwares específicos.',
            riskIfSkipped:
              'Trocar a estação sem validar a chave BitLocker impede ler o SSD antigo posteriormente caso o usuário lembre de um arquivo local dias depois.',
            beginnerTip:
              'Além de net use (pastas SMB), salve a saída de Get-Printer e verifique quais sistemas corporativos dependem de licença local ou perfil de navegador específico.',
            beginnerTerms: ['BitLocker', 'SMB', 'VPN', 'TPM'],
          },
          example: {
            normal: {
              label: 'Chave BitLocker confirmada e recursos de rede documentados',
              output:
                'BitLocker ID: 3A9F12C4 — chave validada no Entra ID/AD\nnet use:\nOK   Z:   \\\\srv-arq\\Financeiro\nOK   S:   \\\\srv-arq\\Publico',
              cue: 'A recuperação do disco está garantida e todos os caminhos de rede do usuário foram registrados.',
            },
            abnormal: {
              label: 'Chave BitLocker ausente ou recursos não levantados',
              output:
                'Chave de recuperação BitLocker não localizada no portal corporativo\nLista de pastas SMB, impressoras do setor e licenças locais não anotada',
              cue: 'Falta salvaguarda criptográfica do disco ou inventário operacional antes de alterar o perfil/estação.',
            },
            tip: 'Mantenha o disco ou perfil antigo em quarentena controlada pelo prazo definido pela TI (ex.: 7 a 15 dias) antes de liberar o equipamento antigo para reimagem.',
          },
        },
      ),
      conter_temp: r(
        'Conter sessão em perfil temporário (TEMP) e proteger dados antes de reparar',
        'O Windows falhou ao carregar o registro/pasta do perfil original (ProfileList) e abriu um perfil temporário em C:\\Users\\TEMP, colocando em risco tudo o que for salvo nessa sessão.',
        [
          'Avise o usuário imediatamente para NÃO salvar novos documentos na Área de Trabalho ou Documentos enquanto estiver em TEMP.',
          'Copie qualquer arquivo criado durante a sessão temporária para o OneDrive web ou pasta de rede autorizada antes de fazer logoff ou reiniciar.',
          'Abra eventvwr.msc › Logs do Windows › Aplicativo e verifique eventos User Profile Service (Event ID 1500, 1502, 1511 ou 1515) para confirmar o motivo da falha (arquivo NTUSER.DAT corrompido, disco cheio ou travamento de antivírus).',
          'Confira o espaço livre em C: (Get-Volume) e reinicie com conta administrativa para inspecionar a integridade da pasta C:\\Users\\<usuario> sem apagar os dados originais.',
        ],
        'Após corrigir a causa e realizar novo logon do usuário, execute echo %USERPROFILE% e confirme retorno para C:\\Users\\<usuario> com os arquivos preservados.',
        'Se o perfil continuar caindo em TEMP ou exigir ajuste na chave ProfileList do Registro com verificação de permissões NTFS, escale ao N2 avançado/N3 informando os Event IDs do User Profile Service.',
        {
          command: 'eventvwr.msc',
          visual: 'win-temp-profile',
          danger:
            'Qualquer arquivo salvo dentro de C:\\Users\\TEMP será apagado automaticamente no logoff. Sempre salve fora do perfil temporário antes de reiniciar.',
        },
      ),
      completar_backup: r(
        'Completar inventário de arquivos fora do OneDrive, Outlook, favoritos e certificados',
        'A estação ainda possui dados locais críticos fora da sincronização automática em nuvem que precisam ser protegidos antes de recriar o perfil ou substituir o computador.',
        [
          'Verifique o ícone do OneDrive na bandeja e aguarde (ou resolva) qualquer pendência de envio em Área de Trabalho, Documentos e Imagens.',
          'Revise com o usuário pastas fora do OneDrive: Downloads, Música/Vídeos, pastas criadas direto em C:\\, arquivos .PST do Outlook e modelos do Office.',
          'Exporte favoritos do Edge/Chrome (ou valide sincronização na conta corporativa) e copie assinaturas do Outlook em %appdata%\\Microsoft\\Signatures.',
          'Abra certmgr.msc › Pessoal › Certificados para listar certificados digitais instalados e confirme se há itens que precisam ser migrados ou reemitidos junto ao responsável.',
        ],
        'Confira junto ao usuário a lista de pastas copiadas e valide no destino de backup se os arquivos abrem normalmente e têm tamanho compatível.',
        'Se houver arquivos bloqueados por permissão NTFS, corrupção de disco ou certificado A1 não exportável, acione o N3 ou responsável de Segurança antes de prosseguir com a troca.',
        { command: 'certmgr.msc', visual: 'win-cert-proxy-profile' },
      ),
      validar_bitlocker_mapeamentos: r(
        'Confirmar chave BitLocker, impressoras e unidades mapeadas antes da troca',
        'Falta validar a salvaguarda da chave de recuperação BitLocker e documentar recursos de rede/impressão para garantir migração sem regressões.',
        [
          'Localize e valide a chave de recuperação BitLocker de 48 dígitos no Entra ID, Active Directory ou portal de gerenciamento corporativo (confira os 8 primeiros dígitos do ID da chave).',
          'Se a chave ainda não estiver sincronizada no portal corporativo, execute o procedimento oficial de backup de chave da empresa antes de mexer no perfil ou no hardware.',
          'Registre todas as filas de impressão instaladas (comando abaixo), unidades de rede (net use), perfis de VPN e softwares departamentais com licença vinculada à máquina.',
          'Documente também configurações específicas do usuário (monitor principal, idioma de teclado, macros ou atalhos de ERP).',
        ],
        'Confirme no chamado que o ID da chave BitLocker está validado no portal oficial e que a lista de impressoras, pastas SMB e aplicativos está salva.',
        'Se o disco estiver criptografado com BitLocker sem chave registrada em nenhum portal corporativo, escale imediatamente ao N3/Segurança antes de qualquer manutenção no sistema.',
        { command: 'Get-Printer | Select-Object Name, PrinterStatus, PortName', visual: 'win-bitlocker' },
      ),
      executar_migracao: r(
        'Recriar perfil ou migrar estação preservando backup em quarentena e validando pós-migração',
        'Todos os dados locais, certificados, mapeamentos e a chave BitLocker estão validados, permitindo recriar o perfil corrompido ou concluir a troca de estação com segurança.',
        [
          'Em recriação de perfil local, renomeie a pasta antiga (ex.: usuario.old) somente após logoff completo do usuário e seguindo o procedimento homologado para ProfileList — nunca exclua a pasta original no mesmo dia.',
          'No novo perfil ou estação nova, valide o ingresso corporativo e o SSO com dsregcmd /status, confirme sincronização do OneDrive e restaure assinaturas, favoritos e pastas fora da nuvem.',
          'Reconfigure impressoras, unidades mapeadas, VPN, Outlook e valide o acesso aos sistemas críticos junto ao usuário antes de encerrar o atendimento.',
          'Mantenha o perfil renomeado ou a estação antiga guardada em quarentena controlada pelo prazo padrão da TI para eventual recuperação de detalhe esquecido.',
        ],
        'Valide em conjunto com o usuário login, e-mail com assinatura, pastas de rede, impressão, aplicativos críticos e abertura de arquivos migrados.',
        'Se o novo perfil voltar a corromper logo após o login (possível GPO, script de logon ou perfil móvel corrompido) ou houver falha de ingresso no Entra ID/AD, escale ao N3 com a saída do dsregcmd /status.',
        { command: 'dsregcmd /status', visual: 'cmd-net-dsreg' },
      ),
    },
  },

  {
    id: 'n2_edr_conflito',
    title: 'Conflito de EDR/Antivírus ou controle de aplicativos',
    description:
      'Diferenciar falso positivo em ferramenta homologada de incidente real coletando caminho, hash, horário e log sem desativar o EDR sem autorização da Segurança.',
    keywords:
      'edr antivirus defender bloqueio controle aplicativos applocker wdac hash sha256 quarentena seguranca soc falso positivo n2',
    category: 12,
    icon: 'shieldalert',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'windows-sistema',
    danger:
      'Nunca desative, pause ou crie exclusões amplas no EDR/Antivírus ou controle de aplicativos sem autorização formal da equipe de Segurança da Informação (SecOps/SOC).',
    nodes: {
      start: q(
        'O arquivo ou aplicativo bloqueado é uma ferramenta corporativa homologada vinda de fonte oficial da empresa?',
        [
          'Confirme com o usuário exatamente o que ele tentou abrir ou executar e de onde o arquivo veio (instalador corporativo oficial, servidor interno, portal homologado ou anexo/download externo).',
          'Verifique o caminho completo exibido no alerta do Defender/EDR (ex.: C:\\Program Files\\... vs C:\\Users\\...\\Downloads ou pasta temporária de anexo).',
        ],
        'Separar software corporativo homologado de executáveis desconhecidos ou recebidos por e-mail evita tratar um ataque real como mero falso positivo de ferramenta.',
        ['É aplicativo corporativo homologado ou script oficial da empresa.', 'evidencia_bloqueio'],
        ['Origem desconhecida, anexo de e-mail, download não autorizado ou comportamento suspeito.', 'incidente_seguranca'],
        {
          visual: 'win-defender',
          yesLabel: 'Sim, software homologado / oficial',
          noLabel: 'Não — origem desconhecida ou suspeita',
          learn: {
            purpose:
              'Classifica o risco inicial antes de coletar evidências para exceção, garantindo resposta imediata caso o bloqueio seja uma defesa legítima contra malware.',
            eliminates:
              'Evita encaminhar pedido de liberação para um binário malicioso ou ferramenta não aprovada baixada da internet.',
            riskIfSkipped:
              'Tratar um executável suspeito como “falso positivo” e tentar contornar o bloqueio pode comprometer a estação e propagar ameaças na rede corporativa.',
            beginnerTip:
              'Um aviso do EDR bloqueando arquivo recém-baixado em Downloads ou extraído de um .zip de e-mail é quase sempre proteção funcionando como deveria — nunca tente burlar.',
            beginnerTerms: ['GPO (Diretiva de Grupo)', 'LAN'],
          },
          example: {
            normal: {
              label: 'Aplicativo corporativo instalado em caminho oficial',
              output:
                'Bloqueio em: C:\\Program Files\\ERP-Corporativo\\ModuloFiscal.exe\nOrigem: pacote distribuído pela TI / fornecedor homologado',
              cue: 'O executável reside em pasta de instalação oficial e corresponde a um sistema reconhecido pela empresa.',
            },
            abnormal: {
              label: 'Executável de origem externa ou caminho suspeito',
              output:
                'Bloqueio em: C:\\Users\\joao\\Downloads\\Fatura_PDF.exe (ou script PowerShell ofuscado via anexo)\nOrigem: link externo não reconhecido',
              cue: 'O arquivo veio de fonte não confiável ou usa extensão/comportamento típico de phishing e malware.',
            },
            tip: 'Mesmo quando o usuário afirma “sempre usei esse programa”, confirme se ele baixou uma versão nova por conta própria ou se houve atualização oficial pela TI.',
          },
        },
      ),
      evidencia_bloqueio: q(
        'Há registro explícito do bloqueio no histórico do Defender/EDR ou no Visualizador de Eventos com caminho e horário exatos?',
        [
          'Abra Segurança do Windows › Proteção contra vírus e ameaças › Histórico de proteção (ou o console/notificação do EDR corporativo) e anote o caminho do arquivo, nome da regra/ameaça e horário.',
          'Consulte também os logs do Windows (Application e Logs de Aplicativos e Serviços › Microsoft › Windows › Windows Defender / AppLocker / CodeIntegrity) na janela do erro.',
        ],
        'Sem comprovar no log que o bloqueio partiu realmente do EDR ou do controle de aplicativos, pode-se abrir pedido indevido para a Segurança quando a causa era apenas permissão NTFS, UAC ou DLL ausente.',
        ['Há evento/alerta claro de bloqueio do EDR, Defender, AppLocker ou WDAC com horário e caminho.', 'escopo_politica'],
        ['Não existe registro de bloqueio de segurança na janela do erro.', 'descartar_outra_causa'],
        {
          command:
            'Get-WinEvent -LogName Application -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
          visual: 'win-eventvwr',
          learn: {
            purpose:
              'Comprova objetivamente que a interrupção foi causada por um controle de segurança (EDR, Defender, AppLocker/WDAC) e captura a regra disparada.',
            eliminates:
              'Descarta a suposição comum de culpar “o antivírus” quando o aplicativo fechou por falta de permissão de pasta, erro de UAC ou dependência ausente.',
            riskIfSkipped:
              'Acionar o SOC sem log nem evidência do bloqueio gera fila desnecessária e deixa o problema real do aplicativo sem investigação.',
            beginnerTip:
              'No Visualizador de Eventos, bloqueios de AppLocker costumam gerar Event ID 8004/8007 e controles de integridade (WDAC) aparecem em CodeIntegrity/Operational — sempre anote o ID exato.',
            beginnerTerms: ['GPO (Diretiva de Grupo)', 'Driver'],
          },
          example: {
            normal: {
              label: 'Bloqueio confirmado com caminho, regra e horário',
              output:
                '15/12/2026 11:04:22 — EDR / Windows Defender (Event ID 1116 ou AppLocker 8004)\nArquivo: C:\\Program Files\\ERP\\Integrador.exe | Ação: Bloqueado por política',
              cue: 'O log comprova o bloqueio pelo agente de segurança e informa caminho, horário e mecanismo aplicado.',
            },
            abnormal: {
              label: 'Nenhum alerta no EDR ou controle de aplicativos',
              output:
                'Histórico de proteção: 0 itens na última hora\nLog Application: Event ID 1000 / Erro 0x80070005 (Acesso negado na pasta C:\\Dados)',
              cue: 'A falha ocorreu na aplicação ou em permissão local do Windows, sem intervenção do EDR ou antivírus.',
            },
            tip: 'Fotografe ou copie o texto exato do aviso do EDR antes de fechar a notificação — muitos alertas somem rapidamente da tela.',
          },
        },
      ),
      escopo_politica: q(
        'O bloqueio atinge vários usuários ao mesmo tempo após atualização recente do sistema, assinatura de EDR ou política GPO?',
        [
          'Compare com pelo menos outro colega do mesmo setor que usa o mesmo aplicativo para saber se o bloqueio é coletivo ou isolado nesta estação.',
          'Rode gpresult /r para verificar se houve aplicação recente de política de controle de aplicativos (AppLocker/WDAC/ASR) ou mudança de escopo de grupo.',
        ],
        'Um falso positivo em lote após atualização de regra ou nova versão do ERP exige atuação prioritária do SOC na política central; já um bloqueio pontual segue fluxo padrão de validação de hash.',
        ['Bloqueio afeta vários usuários ou começou após atualização global de regra/sistema.', 'escalonar_soc_lote'],
        ['Bloqueio ocorre apenas nesta estação ou em um executável pontual.', 'solicitar_excecao_segura'],
        {
          command: 'gpresult /r',
          visual: 'cmd-gpupdate',
          yesLabel: 'Múltiplos usuários / atualização de regra',
          noLabel: 'Estação isolada / binário pontual',
          learn: {
            purpose:
              'Determina se o bloqueio exige ajuste emergencial de regra central pelo SOC (impacto coletivo) ou análise pontual de um binário/estação.',
            eliminates:
              'Evita abrir dezenas de chamados individuais desconectados quando uma única nova assinatura do EDR ou versão do software disparou bloqueio no setor inteiro.',
            riskIfSkipped:
              'Não medir o impacto coletivo faz um incidente que paralisou toda uma área ser tratado na fila comum como problema isolado de um único usuário.',
            beginnerTip:
              'Quando um software corporativo é atualizado e muda o hash do executável sem assinatura digital válida, políticas rígidas de AppLocker/WDAC passam a bloqueá-lo em todas as estações do grupo.',
            beginnerTerms: ['GPO (Diretiva de Grupo)', 'Active Directory (AD)'],
          },
          example: {
            normal: {
              label: 'Impacto coletivo correlacionado a política ou nova versão',
              output:
                '3 estações do Financeiro bloqueadas às 09:10 após atualização do Emissor Fiscal\ngpresult /r confirma GPO-Controle-Aplicativos aplicada hoje às 09:05',
              cue: 'Múltiplos usuários enfrentam o mesmo bloqueio com o mesmo binário ou política recém-aplicada.',
            },
            abnormal: {
              label: 'Bloqueio restrito a uma única máquina ou executável',
              output:
                'Demais colegas da equipe abrem o sistema normalmente\nApenas esta estação bloqueia o utilitário local instalado fora da pasta padrão',
              cue: 'O sintoma é isolado, sugerindo binário desatualizado, caminho fora do padrão ou necessidade de validação individual.',
            },
            tip: 'Em ambos os casos, a regra de ouro não muda: colete caminho, hash SHA-256, horário e log — nunca desabilite a proteção para “testar rápido”.',
          },
        },
      ),
      incidente_seguranca: r(
        'Tratar como possível incidente de segurança e acionar SOC imediatamente',
        'O EDR/antivírus bloqueou um arquivo ou script de origem não homologada ou suspeita, cumprindo seu papel de contenção contra possível malware ou phishing.',
        [
          'Interrompa imediatamente qualquer tentativa de reexecutar o arquivo, retirar o item da quarentena ou enviá-lo por e-mail/mensageiro.',
          'Registre hostname, conta logada (whoami /groups), horário exato do alerta, caminho completo do arquivo, nome da detecção e origem informada pelo usuário (remetente, site ou pendrive).',
          'Siga a política da empresa para contenção (manter o EDR ativo e aguardar orientação do SOC antes de desconectar ou reiniciar a estação, pois o EDR pode precisar da conexão para isolar o host).',
          'Oriente o usuário a não digitar senhas corporativas em links recebidos e registre se credenciais chegaram a ser informadas.',
        ],
        'Confirme protocolo aberto junto ao SOC/SecOps com todas as evidências e aguarde liberação formal antes de devolver a estação ao uso normal.',
        'Acione imediatamente o SOC / Segurança da Informação em prioridade alta informando hostname, usuário, horário, nome da ameaça no alerta e origem do arquivo.',
        {
          command: 'whoami /groups',
          visual: 'win-defender',
          danger:
            'Nunca desative o EDR, nunca restaure item suspeito da quarentena e nunca copie o arquivo suspeito para outro PC ou pendrive.',
        },
      ),
      descartar_outra_causa: r(
        'Confirmar se a falha é permissão, UAC ou dependência — não bloqueio de EDR',
        'Não há evidência de bloqueio nos logs de proteção ou controle de aplicativos; o impedimento provavelmente vem de permissão local (NTFS/UAC), arquivo corrompido ou dependência ausente.',
        [
          'Reproduza o erro observando exatamente a janela exibida (se pede elevação UAC, mostra erro 0x80070005 Acesso Negado ou erro interno do próprio aplicativo).',
          'Inspecione o Visualizador de Eventos (eventvwr.msc) nos logs Application e System no minuto exato da falha para capturar o código real do erro.',
          'Confira se o aplicativo está instalado no caminho corporativo padrão e se o usuário possui permissão de leitura/execução nas pastas exigidas pelo software.',
          'Compare o comportamento em outra estação com o mesmo perfil de grupo para isolar defeito de instalação local.',
        ],
        'Repita a execução após ajustar a dependência ou permissão aprovada e confirme abertura normal sem alertas no log Application.',
        'Encaminhe ao suporte do aplicativo ou N2/AD com o erro literal, saída do eventvwr.msc e confirmação de que o histórico do EDR não registrou bloqueios no horário.',
        { command: 'eventvwr.msc', visual: 'win-uac' },
      ),
      solicitar_excecao_segura: r(
        'Coletar hash SHA-256, caminho e log para pedido formal de exceção à Segurança',
        'Uma ferramenta homologada sofreu bloqueio pontual pelo EDR ou controle de aplicativos, exigindo pacote completo de evidências para análise e liberação segura pela Segurança.',
        [
          'Mantenha o EDR/antivírus 100% ativo e colete sem alterar o arquivo: caminho completo do executável/DLL, horário exato do bloqueio, usuário, hostname e mensagem/ID do alerta.',
          'Em PowerShell (somente leitura), gere o hash criptográfico com Get-FileHash "<caminho-do-arquivo>" -Algorithm SHA256 e confira também se o arquivo possui assinatura digital válida (Propriedades › Assinaturas Digitais).',
          'Verifique se o executável está instalado no diretório padrão aprovado (muitas políticas liberam apenas C:\\Program Files e bloqueiam execuções em C:\\Users ou Temp).',
          'Abra solicitação formal para SecOps/SOC anexando o hash SHA-256, caminho, fabricante, justificativa de negócio e o recorte do log de bloqueio.',
        ],
        'Após a aprovação e sincronização da regra específica pela Segurança, teste novamente a execução do aplicativo homologado confirmando operação normal com o EDR ativo.',
        'Encaminhe à equipe de Segurança da Informação (SecOps/SOC) com hash SHA-256, caminho completo, fabricante/assinatura, log do bloqueio com timestamp e chamado de negócio.',
        { visual: 'win-defender' },
      ),
      escalonar_soc_lote: r(
        'Escalonar falso positivo em lote para SecOps/SOC mantendo a proteção ativa',
        'Uma atualização de assinatura do EDR, regra ASR ou política de controle de aplicativos passou a bloquear um software corporativo homologado em múltiplas estações.',
        [
          'Consolide ao menos 2 a 3 exemplos de estações afetadas (hostnames, usuários e horários exatos) para comprovar impacto coletivo no chamado prioritário.',
          'Colete em uma das estações afetadas o caminho completo do binário, o hash SHA-256 (Get-FileHash "<caminho>" -Algorithm SHA256), a versão do aplicativo e o Event ID/regra que disparou o bloqueio.',
          'Anexe a saída de gpresult /r para indicar qual GPO ou política de segurança está vigente no grupo afetado.',
          'Alinhe com o gestor da área um contorno temporário seguro (como versão web do sistema ou estação homologada) enquanto o SOC ajusta a política central — jamais desative o EDR nas máquinas.',
        ],
        'Após a atualização da regra central pela Segurança e sincronização das políticas, valide a abertura do sistema em duas estações afetadas com a proteção totalmente ativa.',
        'Acione SecOps/SOC em prioridade elevada com lista de estações/setor afetado, hash SHA-256, caminho do binário, regra/Event ID do bloqueio e saída do gpresult /r.',
        { command: 'gpresult /r', visual: 'cmd-gpupdate' },
      ),
    },
  },

  {
    id: 'n2_gargalo_io',
    title: 'Gargalo intermitente de I/O, disco e vazamento de memória',
    description:
      'Diagnosticar fila de disco e latência no Monitor de Recursos (resmon) e crescimento contínuo de memória RAM por processo com Get-Process.',
    keywords:
      'gargalo io disco fila latencia vazamento memoria memory leak resmon monitor de recursos get-process workingset ssd ram lentidao intermitente n2',
    category: 12,
    icon: 'cpu',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'windows-sistema',
    nodes: {
      start: q(
        'Durante os picos de lentidão, o Monitor de Recursos (resmon) mostra fila de disco alta ou tempo de resposta elevado no armazenamento?',
        [
          'Abra o Gerenciador de Tarefas (taskmgr) › aba Desempenho › “Abrir Monitor de Recursos” (ou pressione Windows + R, digite resmon e tecle Enter) e clique na aba Disco.',
          'Observe durante um episódio de lentidão o gráfico “Tamanho da Fila de Disco” (acima de 2 de forma sustentada indica gargalo) e, em “Atividade de Disco”, a coluna “Tempo de Resposta (ms)” e o processo/arquivo no topo.',
        ],
        'O uso de disco no Gerenciador de Tarefas só mostra percentual bruto; o Monitor de Recursos revela fila de I/O, latência em milissegundos e exatamente qual processo e arquivo estão travando o disco.',
        ['Fila de disco alta ou tempo de resposta sustentado elevado durante a lentidão.', 'saude_disco'],
        ['Disco e fila de I/O permanecem baixos e responsivos mesmo durante os engasgos.', 'vazamento_ram'],
        {
          command: 'taskmgr',
          visual: 'n2-resmon-minidump',
          learn: {
            purpose:
              'Identifica se os travamentos intermitentes vêm de saturação de leitura/gravação (I/O) no armazenamento ou se a investigação deve focar memória RAM e CPU.',
            eliminates:
              'Separa gargalo real de disco (fila alta e latência em ms) de vazamentos de memória ou picos de processador.',
            riskIfSkipped:
              'Recomendar upgrade de RAM ou reinstalar aplicativo quando o SSD/HD está com tempo de resposta de centenas de milissegundos não resolve a causa real.',
            beginnerTip:
              'Em SSDs saudáveis, o Tempo de Resposta no resmon costuma ficar abaixo de 10–20 ms; picos sustentados acima de 100 ms ou fila de disco acima de 2 explicam congelamentos de janela.',
            beginnerTerms: ['SSD', 'Latência', 'RAM (Memória)'],
          },
          example: {
            normal: {
              label: 'Armazenamento responsivo durante o teste',
              output:
                'resmon › Disco: Tamanho da Fila = 0,1 | Tempo de Resposta médio = 4 ms | Atividade = 5%',
              cue: 'Não há represamento de leituras/gravações; o armazenamento atende rapidamente às requisições.',
            },
            abnormal: {
              label: 'Gargalo severo de I/O na aba Disco do resmon',
              output:
                'resmon › Disco: Tamanho da Fila = 6,5 | Tempo de Resposta = 320 ms\nProcesso líder: SearchIndexer.exe / agente de backup lendo C:\\Users\\...',
              cue: 'Múltiplas requisições ficam esperando em fila com alta latência de resposta, travando o sistema.',
            },
            tip: 'No resmon › aba Disco › Atividade de Disco, ordene pela coluna “Total (B/seg)” para descobrir em segundos qual processo e qual caminho de arquivo estão saturando o disco.',
          },
        },
      ),
      saude_disco: q(
        'O volume C: está com pouco espaço livre (< 15%) ou o disco físico apresenta alerta de saúde (Warning/Unhealthy)?',
        [
          'Rode o comando abaixo no PowerShell para checar se o disco é SSD ou HDD e se o HealthStatus está Healthy ou em alerta (Warning/Unhealthy).',
          'Confira também com Get-Volume quanto espaço livre resta em C: — SSDs quase cheios perdem desempenho de gravação abruptamente e geram alta fila de I/O.',
        ],
        'Saturação de I/O pode ser causada por falta de espaço/degradação física do disco ou por um processo específico disparando leitura excessiva em um SSD perfeitamente saudável.',
        ['C: quase cheio (< 15% livre), HDD mecânico saturado ou HealthStatus Warning/Unhealthy.', 'disco_espaco_ou_smart'],
        ['Disco é SSD saudável (Healthy) com boa folga de espaço livre em C:.', 'io_processo_sistema'],
        {
          command:
            'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus',
          visual: 'win-storage-clean',
          learn: {
            purpose:
              'Separa problemas físicos ou de capacidade do disco (SMART em alerta, SSD sem folga, HDD antigo) de processos de software abusando de I/O.',
            eliminates:
              'Quando o disco está Healthy e com bastante espaço livre, elimina defeito imediato de mídia e direciona o foco para o processo/serviço visto no resmon.',
            riskIfSkipped:
              'Ajustar serviços ou indexação em um disco com HealthStatus Warning ignora uma falha física iminente que pode levar à perda total de dados.',
            beginnerTip:
              'SSDs precisam de margem livre (idealmente acima de 15%–20%) para manter cache SLC e nivelamento de desgaste funcionando bem; abaixo disso, a latência dispara.',
            beginnerTerms: ['SSD', 'SMART', 'Latência'],
          },
          example: {
            normal: {
              label: 'SSD saudável e com espaço livre adequado',
              output:
                'FriendlyName       MediaType HealthStatus OperationalStatus\nNVMe KXG60ZNV512G  SSD       Healthy      OK\nVolume C: 148 GB livres de 475 GB (31%)',
              cue: 'O hardware de armazenamento está íntegro e com espaço de sobra; o gargalo de I/O vem de carga de processo.',
            },
            abnormal: {
              label: 'Disco em alerta físico ou unidade C: praticamente lotada',
              output:
                'ST500LM021         HDD       Warning      Predictive Failure\n(ou NVMe SSD Healthy com apenas 4,2 GB livres em C:)',
              cue: 'Falta espaço operacional para paginação/gravação ou o disco já reporta falha preditiva de hardware.',
            },
            tip: 'Combine sempre Get-PhysicalDisk (saúde física) com Get-Volume (espaço lógico): um volume Healthy ainda pode estar em um SSD com apenas 2% livres.',
          },
        },
      ),
      vazamento_ram: q(
        'Um processo específico cresce continuamente na memória RAM ao longo das horas sem liberar uso mesmo em repouso?',
        [
          'Execute o comando abaixo no PowerShell duas ou três vezes com intervalo de 15 a 30 minutos (ou acompanhe em resmon › aba Memória › Conjunto de Trabalho e Falhas Graves/seg).',
          'Compare se o mesmo executável (ex.: navegador, ERP, agente corporativo ou serviço) aumenta WorkingSet64 progressivamente até empurrar a RAM total acima de 85%–90% e disparar paginação.',
        ],
        'Diferenciar consumo pontual de vazamento contínuo de memória (memory leak) isola se o culpado é um software/extensão que nunca devolve RAM ou um gargalo de CPU, energia ou rede.',
        ['Um processo específico cresce sem parar em RAM (vazamento de memória).', 'memory_leak_app'],
        ['Consumo de RAM fica estável por processo sem crescimento contínuo.', 'cpu_energia_ou_rede'],
        {
          command:
            'Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, WorkingSet64',
          visual: 'n2-resmon-minidump',
          learn: {
            purpose:
              'Comprova com medições em momentos distintos se há memory leak em um aplicativo ou serviço específico em vez de apenas muitas janelas abertas.',
            eliminates:
              'Separa vazamento de memória em processo identificável de estrangulamento de CPU (throttling térmico/energia) ou atrasos de rede confundidos com PC lento.',
            riskIfSkipped:
              'Apenas reiniciar a máquina toda tarde mascara um memory leak em um plugin ou agente corporativo que continuará travando o usuário todos os dias.',
            beginnerTip:
              'O valor WorkingSet64 aparece em bytes (ex.: 2.147.483.648 bytes = 2 GiB). Anote duas medições com horário: se o número só sobe mesmo com o usuário sem abrir novas abas, há forte indício de leak.',
            beginnerTerms: ['RAM (Memória)', 'SSD', 'Latência'],
          },
          example: {
            normal: {
              label: 'Memória estabilizada sem crescimento anormal',
              output:
                '10:00 — OUTLOOK: 380 MB | msedge: 540 MB (RAM total: 58%)\n10:30 — OUTLOOK: 392 MB | msedge: 525 MB (RAM total: 57%)',
              cue: 'Os processos oscilam dentro de uma faixa estável e liberam memória normalmente.',
            },
            abnormal: {
              label: 'Crescimento contínuo de RAM no mesmo processo (memory leak)',
              output:
                '10:00 — ERPClient: 450 MB\n10:30 — ERPClient: 1.850 MB\n11:00 — ERPClient: 4.920 MB (RAM total: 96% + Falhas Graves/seg disparando)',
              cue: 'O mesmo executável acumula gigabytes sem devolver memória, forçando paginação pesada no disco.',
            },
            tip: 'No resmon › aba Memória, observe “Falhas Graves/seg” (Hard Faults/sec): picos altos confirmam que o Windows ficou sem RAM livre e começou a trocar páginas com o disco.',
          },
        },
      ),
      disco_espaco_ou_smart: r(
        'Tratar disco saturado por falta de espaço ou degradação física (SMART)',
        'A fila alta de I/O decorre de falta severa de espaço livre em C:, limitação de HD mecânico ou desgaste físico detectado no disco.',
        [
          'Rode Get-Volume para registrar exatamente quanto espaço livre resta em C: e confirme se o alerta do Get-PhysicalDisk foi Warning/Unhealthy.',
          'Se houver alerta físico (Warning/Unhealthy), interrompa limpezas pesadas e priorize imediatamente o backup/sincronização dos arquivos locais do usuário para a nuvem ou rede.',
          'Se o disco estiver Healthy mas com menos de 15% livres, use cleanmgr ou Configurações › Armazenamento para remover apenas arquivos temporários e cache antigo do Windows Update (nunca apague dados do usuário sem confirmação).',
          'Se a estação corporativa ainda operar em HDD mecânico com gargalo constante de I/O mesmo após limpeza, documente o impacto para solicitação de troca por SSD.',
        ],
        'Após liberar espaço (acima de 20% livres) ou substituir o disco, reabra o resmon e confirme Tempo de Resposta estável abaixo de 20 ms e fila de disco próxima de zero.',
        'Encaminhe para Hardware/N2 avançado informando MediaType (HDD/SSD), HealthStatus, espaço livre em C: e métricas de fila/latência coletadas no resmon.',
        {
          command: 'Get-Volume',
          visual: 'win-storage-clean',
          danger:
            'Diante de disco com HealthStatus Warning ou Unhealthy, priorize backup dos dados antes de executar reparos de disco ou movimentação intensa de arquivos.',
        },
      ),
      io_processo_sistema: r(
        'Isolar processo ou agente gerando alta fila de I/O em disco saudável',
        'O SSD está saudável e com espaço livre, mas um processo específico (indexação, sincronizador, varredura de antivírus, backup ou loop de aplicativo) está congestionando o I/O.',
        [
          'No resmon › aba Disco › Atividade de Disco, anote o nome do processo líder, o PID, a taxa em B/seg e os caminhos exatos de arquivos que ele está lendo/gravando repetidamente.',
          'Cruze o horário dos picos com o log System e Application (comando abaixo) buscando erros de repetição de leitura, falhas de driver de armazenamento ou serviços reiniciando em loop.',
          'Se o pico vier de um aplicativo do usuário (como PST gigante do Outlook, planilha corrompida ou sincronização presa do OneDrive), trate o arquivo/cache específico daquela ferramenta.',
          'Se o pico vier de agente corporativo (EDR, inventário ou backup), registre horários, duração e caminhos acessados sem desativar o agente, para ajuste de janela ou política pela equipe responsável.',
        ],
        'Acompanhe o resmon por alguns minutos após isolar o processo ou concluir a tarefa pendente, confirmando queda da fila de disco e fluidez normal do Windows.',
        'Escalone ao N3 ou equipe do agente/aplicativo anexando captura do resmon (processo, arquivo, B/seg e Tempo de Resposta em ms) e recorte do log System no mesmo horário.',
        {
          command:
            'Get-WinEvent -LogName System -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
          visual: 'win-eventvwr',
        },
      ),
      memory_leak_app: r(
        'Documentar vazamento de memória (memory leak) e isolar aplicativo ou extensão',
        'Um processo específico aloca memória continuamente sem liberá-la até esgotar a RAM física e empurrar o Windows para paginação intensa no disco.',
        [
          'Registre pelo menos três medições com horário (usando o comando abaixo) mostrando o crescimento contínuo de WorkingSet64 e o consumo total de RAM no Gerenciador de Tarefas.',
          'Se o processo for navegador (Edge/Chrome), use Shift + Esc dentro do navegador para identificar qual aba ou extensão específica cresce em memória e desabilite apenas a extensão suspeita para teste.',
          'Se for aplicativo desktop (Office, ERP ou cliente corporativo), teste sem suplementos/plugins (ex.: Modo de Segurança do Office) e confira se existe versão mais recente homologada com correção de memória.',
          'Como contorno temporário até a correção definitiva, combine o fechamento controlado do aplicativo quando atingir uso alto e confirme se a RAM é devolvida imediatamente após encerrar o processo.',
        ],
        'Monitore o processo por 30 minutos após isolar a extensão/versão e confirme que o valor de WorkingSet64 se mantém estável sem disparo de paginação.',
        'Encaminhe ao suporte do aplicativo ou N3 anexando a tabela de medições com timestamps, versão exata do software/extensões e RAM total da estação.',
        {
          command:
            'Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, WorkingSet64',
          visual: 'n2-resmon-minidump',
        },
      ),
      cpu_energia_ou_rede: r(
        'Correlacionar gargalo intermitente com throttling de CPU, paginação ou latência de rede',
        'Com fila de disco baixa e memória estável por processo, os engasgos intermitentes costumam vir de queda de clock da CPU (energia/temperatura), tempo de atividade excessivo ou espera por resposta de rede/servidor.',
        [
          'No Gerenciador de Tarefas › Desempenho › CPU, verifique a Velocidade em GHz durante a lentidão: clock travado abaixo de 0,80 GHz indica thermal throttling ou perfil de energia restritivo (cheque powercfg.cpl e carregador original).',
          'Confira “Tempo de atividade” na aba CPU — se o equipamento estiver há muitos dias sem reiniciar (devido à Inicialização Rápida), salve o trabalho e execute Reiniciar.',
          'No resmon › aba Rede, observe se o atraso acontece apenas quando o aplicativo aguarda resposta de um servidor remoto (latência de rede/VPN confundida com lentidão do PC).',
          'Verifique se há atualização pendente de BIOS/firmware ou driver de chipset homologado pelo fabricante para correção de gerenciamento de energia.',
        ],
        'Repita a operação do usuário acompanhando velocidade da CPU (GHz) e resposta do sistema, confirmando eliminação dos engasgos.',
        'Encaminhe para Hardware (se houver throttling térmico/clock travado mesmo frio e na tomada) ou Redes/Aplicação (se o atraso estiver em resposta remota), anexando as métricas do Gerenciador de Tarefas e resmon.',
        { command: 'powercfg.cpl', visual: 'win-touchpad-power' },
      ),
    },
  },

  {
    id: 'n2_winre_boot',
    title: 'Recuperação avançada de inicialização (WinRE) sem perder dados',
    description:
      'Confirmar chave BitLocker antes de entrar no WinRE e escolher com segurança entre desinstalar atualização, Restauração do Sistema ou Reparo de Inicialização.',
    keywords:
      'winre boot inicializacao reparo automatico bitlocker chave recuperacao restauracao do sistema desinstalar atualizacao modo seguranca sem perder dados n2',
    category: 12,
    icon: 'harddrive',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'windows-sistema',
    danger:
      'Nunca acesse opções avançadas do WinRE sem primeiro validar a chave de recuperação BitLocker de 48 dígitos no portal corporativo e jamais selecione “Remover tudo” sem backup validado.',
    nodes: {
      start: q(
        'A chave de recuperação BitLocker de 48 dígitos já foi localizada para este equipamento (ou confirmado que o disco não usa BitLocker)?',
        [
          'Antes de reiniciar para o Ambiente de Recuperação (WinRE), consulte o portal corporativo (Entra ID, Active Directory ou Intune) pelo hostname/patrimônio ou pelos 8 primeiros caracteres do ID da chave caso a tela azul do BitLocker já esteja visível.',
          'Confirme que você tem a chave de 48 dígitos em mãos (ou a confirmação oficial de que o equipamento não possui criptografia BitLocker ativa).',
        ],
        'Entrar no WinRE ou alterar o processo de boot em disco criptografado aciona o bloqueio do BitLocker; sem a chave de 48 dígitos, nenhuma ferramenta de recuperação consegue acessar o volume C:.',
        ['Chave BitLocker validada em mãos ou confirmado sem BitLocker.', 'pos_update'],
        ['Chave BitLocker ainda não foi localizada ou validada.', 'obter_bitlocker'],
        {
          visual: 'win-bitlocker',
          learn: {
            purpose:
              'Garante que o volume criptografado possa ser desbloqueado dentro do WinRE antes de acionar qualquer opção avançada de recuperação.',
            eliminates:
              'Evita transformar uma falha simples de inicialização em parada total por falta de acesso à chave BitLocker durante o atendimento.',
            riskIfSkipped:
              'Iniciar o WinRE sem a chave em mãos trava a estação na tela de recuperação BitLocker e impede até mesmo copiar arquivos locais.',
            beginnerTip:
              'Anote os 8 primeiros dígitos do “ID da chave de recuperação” mostrados na tela: um mesmo notebook pode ter chaves antigas e novas no portal, e o ID garante usar a chave exata.',
            beginnerTerms: ['BitLocker', 'TPM', 'Entra ID', 'Active Directory (AD)'],
          },
          example: {
            normal: {
              label: 'Chave de recuperação conferida pelo ID antes de entrar no WinRE',
              output:
                'ID da chave no PC: 9F4C21A8\nPortal Entra ID / AD: chave 9F4C21A8 encontrada (48 dígitos prontos)',
              cue: 'O acesso ao volume C: dentro do WinRE está garantido com segurança.',
            },
            abnormal: {
              label: 'Tentativa de entrar no WinRE sem conferir chave BitLocker',
              output:
                'Tela BitLocker Recovery solicitando 48 dígitos — sem acesso ao portal ou chave não localizada',
              cue: 'Sem a chave correspondente ao ID, o WinRE não permite desinstalar updates, restaurar o sistema nem ler dados.',
            },
            tip: 'Antes de assumir falha definitiva de boot, remova pendrives, HDs externos e docks USB-C: periféricos no boot podem disparar tanto erro de inicialização quanto alerta do TPM/BitLocker.',
          },
        },
      ),
      pos_update: q(
        'A falha de inicialização começou logo após uma atualização do Windows Update ou instalação de driver?',
        [
          'Pergunte ao usuário se o computador exibiu “Trabalhando nas atualizações” / “Atualizando e reiniciando” antes de parar de subir, ou se houve instalação recente de driver/BIOS.',
          'No WinRE (Solução de Problemas › Opções Avançadas), verifique se está disponível a opção “Desinstalar Atualizações” (qualidade mais recente ou recursos mais recentes).',
        ],
        'Quando o boot quebra logo após um patch cumulativo ou atualização de recurso, reverter a atualização específica pelo WinRE costuma restaurar o Windows em minutos sem tocar nos arquivos do usuário.',
        ['Falha começou imediatamente após atualização do Windows ou driver recente.', 'desinstalar_update_winre'],
        ['Não houve atualização recente associada ao travamento na inicialização.', 'ponto_restauracao'],
        {
          visual: 'win-winre',
          learn: {
            purpose:
              'Prioriza a recuperação menos invasiva e mais rápida quando o gatilho da falha de boot foi uma atualização recente.',
            eliminates:
              'Evita rodar restaurações amplas ou reimagem completa quando reverter apenas o último pacote de qualidade devolve o sistema íntegro.',
            riskIfSkipped:
              'Pular a reversão de atualização e ir direto para reparos genéricos ou reset do PC desperdiça tempo e aumenta o risco de perder aplicativos e configurações.',
            beginnerTip:
              'No WinRE existem duas opções: “Desinstalar atualização de qualidade mais recente” (patches mensais KB — tente esta primeiro) e “Desinstalar atualização de recursos” (troca de versão, ex.: 23H2 para 24H2).',
            beginnerTerms: ['BitLocker', 'Driver'],
          },
          example: {
            normal: {
              label: 'Falha imediatamente pós-update com opção de reversão no WinRE',
              output:
                'Usuário relata reinício após Windows Update ontem à noite\nWinRE › Opções Avançadas › Desinstalar Atualizações disponível',
              cue: 'Há correlação direta com atualização recente e caminho seguro de reversão preservando dados.',
            },
            abnormal: {
              label: 'Boot falhando sem atualização recente na janela',
              output:
                'Última atualização há semanas; falha ocorreu após queda de energia ou travamento súbito\nMensagem: Reparo Automático não pôde reparar seu computador / INACCESSIBLE_BOOT_DEVICE',
              cue: 'A causa provável é corrupção de arquivo de boot/sistema, driver ou disco, exigindo avaliação de ponto de restauração ou reparo.',
            },
            tip: 'Desinstalar uma atualização pelo WinRE não apaga documentos pessoais, mas anote qual KB causou o problema assim que o Windows subir para evitar reinstalação imediata.',
          },
        },
      ),
      ponto_restauracao: q(
        'O WinRE oferece um ponto de Restauração do Sistema recente ou permite subir em Modo de Segurança?',
        [
          'Em WinRE › Solução de Problemas › Opções Avançadas, clique em “Restauração do Sistema” para conferir se há um ponto salvo anterior ao início da falha.',
          'Caso não haja ponto de restauração, verifique em “Configurações de Inicialização › Reiniciar” se o Windows consegue subir em Modo de Segurança (opção 4 ou 5 com rede) para diagnóstico e backup.',
        ],
        'A Restauração do Sistema reverte registros e drivers para um estado saudável sem apagar documentos pessoais, e o Modo de Segurança permite isolar drivers/serviços e salvar arquivos críticos.',
        ['Há ponto de restauração válido ou o Windows inicia em Modo de Segurança.', 'restauracao_ou_safemode'],
        ['Não há ponto de restauração e o sistema também falha ao tentar Modo de Segurança.', 'reparo_boot_e_backup'],
        {
          visual: 'win-winre',
          learn: {
            purpose:
              'Verifica se é possível recuperar o estado operacional ou ao menos carregar o Windows com drivers mínimos para salvar dados e corrigir o defeito.',
            eliminates:
              'Separa falhas recuperáveis via estado anterior/driver mínimo de corrupção grave de boot ou falha de armazenamento que impede até o Modo de Segurança.',
            riskIfSkipped:
              'Partir para reimagem sem checar Restauração do Sistema ou Modo de Segurança pode descartar uma recuperação limpa de 15 minutos.',
            beginnerTip:
              'Restauração do Sistema não apaga documentos pessoais do usuário, mas pode remover programas ou drivers instalados depois da data do ponto escolhido — sempre confira a data do ponto antes de avançar.',
            beginnerTerms: ['Driver', 'BitLocker', 'SSD'],
          },
          example: {
            normal: {
              label: 'Ponto de restauração recente ou entrada em Modo de Segurança',
              output:
                'WinRE › Restauração do Sistema: Ponto automático de 13/12/2026 disponível\n(ou Modo de Segurança carrega a área de trabalho sem tela azul)',
              cue: 'Existe caminho não destrutivo para reverter a alteração ou diagnosticar o sistema carregado.',
            },
            abnormal: {
              label: 'Sem pontos salvos e falha também no Modo de Segurança',
              output:
                'Restauração do Sistema: “Nenhum ponto de restauração foi criado”\nModo de Segurança retorna imediatamente para tela azul ou loop de Reparo Automático',
              cue: 'A corrupção atingiu arquivos críticos de boot/sistema ou há defeito físico no armazenamento.',
            },
            tip: 'Se o Modo de Segurança subir, aproveite imediatamente para checar se há arquivos locais fora do OneDrive que precisam ser copiados antes de testar novos reparos.',
          },
        },
      ),
      obter_bitlocker: r(
        'Localizar chave BitLocker antes de qualquer ação no WinRE',
        'A recuperação no WinRE está bloqueada até que a chave de recuperação BitLocker de 48 dígitos seja obtida e validada no repositório oficial da empresa.',
        [
          'Anote o hostname, patrimônio/serial da estação e, se a tela de recuperação já estiver aberta, os 8 primeiros caracteres do “ID da chave de recuperação”.',
          'Solicite ou consulte a chave pelo fluxo oficial de TI (Entra ID, Active Directory ou cofre de chaves Intune/MBAM) confirmando a identidade do solicitante.',
          'Antes de digitar a chave, remova pendrives, HDs externos e docks USB-C e reinicie uma vez para confirmar se o alerta do TPM não era apenas dispositivo externo no boot.',
          'Somente com a chave em mãos retome o fluxo do WinRE (desinstalar atualização, Restauração do Sistema ou Reparo de Inicialização).',
        ],
        'Confirme que a chave de 48 dígitos desbloqueia o volume C: no WinRE (ou permite o boot normal após remover periféricos externos).',
        'Se a chave não existir em nenhum portal corporativo (Entra ID/AD/Intune) nem na conta vinculada, acione imediatamente o N3/Segurança informando o ID da chave e o patrimônio — não formate sem autorização.',
        {
          visual: 'win-bitlocker',
          danger:
            'Nunca tente desativar TPM, alterar modo UEFI/Legacy ou limpar chaves na BIOS sem posse da chave BitLocker — isso torna o disco permanentemente ilegível.',
        },
      ),
      desinstalar_update_winre: r(
        'Reverter atualização problemática pelo WinRE preservando arquivos do usuário',
        'Uma atualização recente do Windows (qualidade ou recursos) corrompeu ou entrou em conflito com drivers da inicialização, impedindo o carregamento normal.',
        [
          'No WinRE › Solução de Problemas › Opções Avançadas › Desinstalar Atualizações, tente primeiro “Desinstalar a atualização de qualidade mais recente” (informando a chave BitLocker se solicitada).',
          'Aguarde a conclusão sem desligar o equipamento (garanta carregador conectado em notebooks) e deixe o Windows reiniciar normalmente.',
          'Assim que entrar no Windows, execute o comando abaixo para registrar quais KBs permanecem instalados e verifique no Histórico de Atualizações qual atualização falhou.',
          'Se apenas desinstalar a atualização de qualidade não resolver e houve upgrade recente de versão, avalie “Desinstalar a atualização de recursos mais recente” antes de outras ações.',
        ],
        'Confirme login normal do usuário, integridade dos arquivos locais e ausência de novo loop de inicialização após um reinício controlado.',
        'Se o mesmo KB voltar a quebrar o boot após reinstalação automática ou afetar outras estações do mesmo modelo, escale ao N3/Gestão de Patches com o código KB e o modelo/BIOS do equipamento.',
        {
          command: 'Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10',
          visual: 'win-winre',
        },
      ),
      restauracao_ou_safemode: r(
        'Recuperar o Windows via Restauração do Sistema ou diagnóstico em Modo de Segurança',
        'A falha de inicialização é recuperável revertendo o estado do sistema para um ponto anterior saudável ou isolando o driver/serviço problemático em Modo de Segurança.',
        [
          'Se houver ponto de Restauração do Sistema anterior ao problema, execute a restauração e aguarde o reinício mantendo o equipamento na energia elétrica.',
          'Caso tenha subido em Modo de Segurança, confirme primeiro o backup de arquivos locais críticos fora do OneDrive antes de alterar drivers ou serviços.',
          'Em Modo de Segurança, consulte eventvwr.msc e devmgmt.msc para reverter drivers instalados recentemente e execute o comando abaixo (e DISM se aplicável) em Prompt elevado para checar arquivos protegidos do Windows.',
          'Reinicie em modo normal após o reparo e valide estabilidade do sistema.',
        ],
        'Confirme inicialização normal sem alertas, verificação do sfc /scannow limpa e abertura normal dos aplicativos e arquivos do usuário.',
        'Se o sistema só funcionar em Modo de Segurança mesmo após reverter drivers e rodar sfc /scannow, escale ao N3 informando qual serviço/driver impede o boot normal e anexando o log System.',
        { command: 'sfc /scannow', visual: 'cmd-dism-sfc' },
      ),
      reparo_boot_e_backup: r(
        'Executar Reparo de Inicialização e proteger dados antes de reimagem',
        'Sem ponto de restauração e com falha até no Modo de Segurança, há corrupção relevante nos arquivos de inicialização/sistema ou falha física de armazenamento.',
        [
          'No WinRE › Opções Avançadas, execute primeiro “Reparo de Inicialização” e anote o caminho do arquivo de log gerado (SrtTrail.txt) caso o reparo automático não consiga corrigir.',
          'Se o reparo falhar, abra o Prompt de Comando do WinRE com a chave BitLocker desbloqueada para consultar SrtTrail.txt (identificando o arquivo ou causa raiz) e confirmar se os arquivos do usuário ainda estão acessíveis no volume.',
          'Verifique também na BIOS/UEFI se o SSD está sendo detectado corretamente e execute o diagnóstico de armazenamento do fabricante para descartar defeito físico no disco.',
          'Somente após extrair e validar backup completo dos dados do usuário (com aprovação formal) avalie reimagem corporativa da estação — e se o Windows voltar a subir parcialmente, valide integridade com DISM/SFC.',
        ],
        'Confirme recuperação do boot com dados íntegros ou, em caso de reimagem aprovada, valide que o backup integral do usuário foi conferido antes de zerar o disco.',
        'Encaminhe ao N3/Hardware levando o conteúdo do SrtTrail.txt, resultado do teste de disco do fabricante, status do BitLocker e confirmação de backup dos arquivos do usuário.',
        {
          command: 'DISM /Online /Cleanup-Image /RestoreHealth',
          visual: 'cmd-dism-sfc',
          danger:
            'Nunca use “Restaurar o PC › Remover tudo” nem comandos de formatação sem confirmação expressa de backup externo validado e aprovação do atendimento.',
        },
      ),
    },
  },

  {
    id: 'n2_incidente_recorrente',
    title: 'Gestão de problema: falha recorrente em múltiplos usuários',
    description:
      'Mapear escopo comum — mesma VLAN, mesma OU/GPO, mesmo update KB ou mesmo servidor — para atacar a causa raiz coletiva em vez de aplicar paliativos.',
    keywords:
      'gestao de problema incidente recorrente multiplos usuarios massa vlan sub-rede ou gpo kb atualizacao servidor causa raiz paliativo n2',
    category: 12,
    icon: 'settings',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'windows-sistema',
    nodes: {
      start: q(
        'Os usuários afetados compartilham a mesma localidade física, sub-rede/VLAN ou conexão VPN?',
        [
          'Compare pelo menos 3 chamados recorrentes ou usuários afetados rodando o comando abaixo em dois deles: confira IPv4, máscara/sub-rede, gateway padrão, servidores DNS e se estão na mesma sala/andar ou na mesma VPN.',
          'Verifique se usuários em outro andar, outra VLAN ou outra conexão (ex.: cabo vs Wi-Fi ou fora da VPN) passam ilesos pelo mesmo sintoma.',
        ],
        'Mapear o padrão de rede logo no início evita aplicar paliativos individuais em dezenas de PCs quando a causa raiz está em um switch, AP, escopo DHCP, VLAN ou concentrador VPN.',
        ['Todos os afetados estão na mesma sub-rede/VLAN, localidade ou túnel VPN.', 'escopo_rede'],
        ['A falha ocorre em locais e redes diferentes (não depende da mesma VLAN/VPN).', 'escopo_gpo_ou_kb'],
        {
          command: 'Get-NetIPConfiguration',
          visual: 'cmd-ipconfig',
          learn: {
            purpose:
              'Usa comparação entre estações afetadas e saudáveis para descobrir rapidamente se o denominador comum do incidente coletivo está na camada de rede.',
            eliminates:
              'Quando usuários de andares, VLANs e conexões distintas sofrem a mesma falha, descarta defeito de switch local ou AP do setor e direciona para GPO, update ou servidor.',
            riskIfSkipped:
              'Ficar limpando cache ou reiniciando computadores um por um enquanto uma VLAN ou gateway está perdendo pacotes gera retrabalho infinito e mascara um incidente massivo.',
            beginnerTip:
              'Compare sempre duas coisas em paralelo: o que todos os PCs com defeito têm em comum e o que os diferencia de um PC que está funcionando bem.',
            beginnerTerms: ['VLAN', 'VPN', 'Gateway', 'DNS', 'IP (Endereço IP)'],
          },
          example: {
            normal: {
              label: 'Padrão concentrado na mesma sub-rede/VLAN ou VPN',
              output:
                'PC-01 (2º andar): 10.20.14.32 / GW 10.20.14.1 — Falhando\nPC-02 (2º andar): 10.20.14.88 / GW 10.20.14.1 — Falhando\nPC-03 (3º andar): 10.20.15.40 / GW 10.20.15.1 — Normal',
              cue: 'Apenas a sub-rede 10.20.14.x apresenta o sintoma, apontando claramente para a infraestrutura daquela VLAN/localidade.',
            },
            abnormal: {
              label: 'Falha distribuída entre redes diferentes',
              output:
                'PC-01 (Matriz cabo): 10.20.14.32 — Falhando\nPC-02 (Filial): 10.40.8.19 — Falhando\nPC-03 (Home Office VPN): 172.16.5.22 — Falhando',
              cue: 'Usuários em redes completamente distintas sofrem o mesmo sintoma, descartando causa restrita a uma única VLAN.',
            },
            tip: 'Anote o endereço IP, gateway, DNS e se a VPN estava ligada em cada estação comparada — uma tabela simples de 3 linhas já prova o escopo para Redes ou N3.',
          },
        },
      ),
      escopo_gpo_ou_kb: q(
        'As estações afetadas pertencem à mesma OU/GPO, modelo de imagem ou receberam o mesmo update (KB) recentemente?',
        [
          'Execute gpresult /r em duas estações afetadas e compare com uma estação saudável para checar se o grupo de afetados recebeu uma nova GPO, script de logon ou política de proxy/segurança.',
          'Cruze também com Get-HotFix (últimos KBs instalados) e versão do software corporativo para ver se todas as máquinas afetadas compartilham o mesmo patch recente.',
        ],
        'Quando uma mesma OU, GPO ou pacote KB aparece em 100% das estações afetadas e está ausente nas saudáveis, você encontrou um gatilho administrativo reproduzível para correção definitiva.',
        ['Todas as estações afetadas compartilham a mesma GPO/OU ou mesmo KB/pacote recente.', 'problema_gpo_ou_kb'],
        ['Estações com GPOs e KBs diferentes também falham — padrão não está na configuração local.', 'escopo_servidor'],
        {
          command: 'gpresult /r',
          visual: 'cmd-gpupdate',
          learn: {
            purpose:
              'Correlaciona incidentes recorrentes com alterações administrativas recentes (GPOs, scripts, patches cumulativos ou implantação de pacotes).',
            eliminates:
              'Separa regressões causadas por mudança em lote na gestão de endpoints de falhas originadas no servidor central de aplicação.',
            riskIfSkipped:
              'Corrigir manualmente a configuração em cada estação sem revisar a GPO faz a política sobrescrever seu ajuste no próximo ciclo de atualização (a cada 90 minutos).',
            beginnerTip:
              'Se você consertou um problema hoje cedo e ele voltou sozinho no meio da tarde em vários PCs, desconfie imediatamente de GPO reaplicando configuração antiga ou conflituosa.',
            beginnerTerms: ['GPO (Diretiva de Grupo)', 'Active Directory (AD)', 'Proxy'],
          },
          example: {
            normal: {
              label: 'GPO ou KB específico presente em todas as estações afetadas',
              output:
                'PCs afetados: GPO-Seguranca-Web v4 aplicada hoje + KB5048685 instalado ontem\nPC saudável: ainda sem GPO-Seguranca-Web v4 nem KB5048685',
              cue: 'A interseção exata entre a mudança aplicada e o grupo afetado aponta a causa raiz administrativa.',
            },
            abnormal: {
              label: 'Estações de OUs e níveis de patch diferentes falham igual',
              output:
                'PC-01 (Windows 10, OU Compras) e PC-02 (Windows 11, OU RH) falham no mesmo sistema no mesmo minuto',
              cue: 'A falha independe de GPO, sistema operacional ou KB local, apontando para serviço compartilhado ou servidor central.',
            },
            tip: 'Pergunte sempre na equipe de TI se houve janela de mudança (GMUD), atualização de WSUS/Intune ou edição de GPO nas últimas 48 horas.',
          },
        },
      ),
      escopo_servidor: q(
        'A falha recorrente acontece somente ao acessar um mesmo servidor, fila compartilhada ou aplicação centralizada?',
        [
          'Verifique se os usuários conseguem trabalhar normalmente nos demais recursos enquanto apenas um sistema web, servidor de arquivos SMB, fila de impressão ou banco de dados apresenta erro.',
          'Execute o comando abaixo (trocando host e porta pelo serviço afetado, como 443 HTTPS ou 445 SMB) a partir de duas estações para testar se a porta TCP do servidor responde de forma estável.',
        ],
        'Identificar que o denominador comum é um único servidor ou aplicação central permite unificar chamados em um incidente principal e acionar diretamente a equipe responsável pelo serviço.',
        ['Todos os relatos apontam para o mesmo servidor, fila compartilhada ou sistema central.', 'problema_servico_central'],
        ['Afeta múltiplos sistemas/serviços sem padrão único óbvio de rede, GPO ou servidor.', 'abrir_problema_estruturado'],
        {
          command: 'Test-NetConnection -ComputerName example.com -Port 443',
          visual: 'cmd-tnc',
          learn: {
            purpose:
              'Confirma se o ponto comum do incidente coletivo está em um recurso centralizado (servidor de aplicação, arquivos, impressão ou autenticação).',
            eliminates:
              'Evita desperdiçar esforço ajustando estações de usuários quando o gargalo ou erro acontece no servidor de destino.',
            riskIfSkipped:
              'Tratar queda intermitente de servidor como vários chamados separados de “PC lento” ou “navegador travado” atrasa o acionamento da equipe de infraestrutura/aplicação.',
            beginnerTip:
              'Mesmo se TcpTestSucceeded voltar True, o erro pode estar na camada da aplicação (ex.: HTTP 502/503 ou fila de impressão travada no servidor) — registre tanto o teste de porta quanto o erro retornado.',
            beginnerTerms: ['FQDN', 'SMB', 'Spooler', 'DNS'],
          },
          example: {
            normal: {
              label: 'Mesmo servidor/sistema falhando para vários perfis',
              output:
                'Test-NetConnection -ComputerName erp.empresa.local -Port 443 -> TcpTestSucceeded : False (ou HTTP 503 em todos os PCs)\nDemais sistemas internos: operando normalmente',
              cue: 'O sintoma concentra-se exclusivamente na comunicação ou disponibilidade de um único serviço central.',
            },
            abnormal: {
              label: 'Sintomas variados sem servidor único identificado',
              output:
                'Falhas alternam entre aplicativos diferentes, horários distintos e locais variados, sem denominador único ainda confirmado',
              cue: 'Exige abertura de Registro de Problema com matriz de correlação e coleta coordenada de logs.',
            },
            tip: 'Sempre consulte o painel de status/monitoramento interno ou o grupo de operações para ver se já existe um incidente mestre aberto para aquele servidor.',
          },
        },
      ),
      escopo_rede: r(
        'Correlacionar incidente coletivo na mesma VLAN, switch, AP ou concentrador VPN',
        'Os usuários afetados concentram-se na mesma sub-rede, andar ou túnel VPN, caracterizando falha de infraestrutura de rede (switch, AP, DHCP, DNS local, rota ou link).',
        [
          'Monte uma tabela curta com pelo menos 3 estações afetadas (hostname, IPv4, gateway, DNS, SSID/ponto de rede e horário exato das quedas) e 1 estação saudável em outra VLAN para contraste.',
          'Execute o comando abaixo (substituindo pelo gateway ou destino corporativo autorizado) para registrar em qual salto a latência dispara ou o tráfego interrompe.',
          'Evite aplicar paliativos locais repetitivos (como reiniciar PCs ou resetar placas em massa) que apenas ocultam o problema por alguns minutos.',
          'Vincule os chamados individuais a um incidente coletivo único e alinhe contorno temporário (ex.: migrar para cabo ou outra rede autorizada) se aplicável.',
        ],
        'Após atuação de Redes na VLAN/switch/AP ou VPN, valide conectividade e latência estável em pelo menos duas estações da faixa anteriormente afetada.',
        'Acione imediatamente Redes/Infraestrutura com a tabela comparativa (sub-rede/VLAN afetada vs saudável, gateway, DNS, saída de tracert/ping e volume de usuários impactados).',
        { command: 'tracert -d 192.168.1.1', visual: 'cmd-ping' },
      ),
      problema_gpo_ou_kb: r(
        'Isolar GPO, script ou atualização KB como causa raiz do lote afetado',
        'A falha recorrente acompanha exatamente as estações que receberam uma Diretiva de Grupo (GPO), script de logon ou atualização cumulativa (KB) específica.',
        [
          'Documente lado a lado o resultado de gpresult /r e Get-HotFix (comando abaixo) de uma estação afetada versus uma estação saudável do mesmo departamento.',
          'Identifique o objeto exato suspeito (nome da GPO, política Intune ou código KBxxxxxxx) e o horário em que começou a ser aplicado na frota.',
          'Interrompa correções manuais paliativas que serão sobrescritas na próxima sincronização de política e solicite pausa/revisão do rollout à equipe de Infraestrutura/AD/Patches.',
          'Valide a correção primeiro em uma estação piloto antes de liberar para o restante dos usuários impactados.',
        ],
        'Após ajuste da GPO ou reversão/correção do KB no piloto, execute gpupdate /force (quando aplicável) e confirme que o sintoma não retorna após novo ciclo de logon.',
        'Escalone para N3 Sistemas / Active Directory / Gestão de Patches com o comparativo afetado vs saudável, nome da GPO ou código KB, OU afetada e número de chamados vinculados.',
        {
          command: 'Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10',
          visual: 'win-update',
        },
      ),
      problema_servico_central: r(
        'Consolidar chamados em incidente único de servidor ou aplicação central',
        'A recorrência afeta usuários de redes e perfis distintos apenas ao consumir um mesmo servidor, aplicação, DNS ou fila compartilhada, indicando causa no backend.',
        [
          'Confirme resolução de nome do servidor (FQDN) com Resolve-DnsName (comando abaixo) e anote o IP retornado, a porta testada e o código exato de erro da aplicação (ex.: HTTP 500/503, erro SMB ou RPC).',
          'Reúna em um único chamado mestre os horários exatos de pico da falha, contas de exemplo e quantidade de usuários afetados para evidenciar o padrão de recorrência.',
          'Pare de executar limpezas repetitivas de cache no cliente quando o erro já foi reproduzido em múltiplas estações e navegadores diferentes.',
          'Comunique aos usuários afetados um contorno aprovado (se existir) e previsões oficiais alinhadas com a equipe responsável pelo serviço.',
        ],
        'Após a correção no servidor ou serviço central, valide a operação completa em pelo menos duas estações de setores diferentes e acompanhe a estabilização.',
        'Acione a equipe do servidor/aplicação ou N3 anexando FQDN, IP resolvido, teste de porta TCP, códigos de erro literais, timestamps e lista de chamados filhos vinculados.',
        { command: 'Resolve-DnsName example.com', visual: 'cmd-nslookup' },
      ),
      abrir_problema_estruturado: r(
        'Registrar Registro de Problema com matriz de comparação e contorno temporário',
        'O incidente recorrente não se resume a uma única VLAN, GPO, KB ou servidor óbvio, exigindo investigação coordenada de Gestão de Problema (Problem Management) para achar o fator oculto.',
        [
          'Construa uma matriz de comparação com 3 a 5 casos reais contendo: horário exato, hostname, modelo/BIOS, build do Windows, rede/VPN, conta/OU, software envolvido e Event IDs coletados (comando abaixo).',
          'Identifique padrões menos óbvios (como mesmo modelo de notebook/dock, mesmo lote de certificado expirando, mesma faixa de horário de backup ou mesmo suplemento instalado).',
          'Documente um contorno operacional padronizado para o N1 reduzir o tempo de atendimento enquanto a causa raiz é investigada pelo N2/N3.',
          'Abra um Registro de Problema formal vinculando todos os incidentes recorrentes para priorização de correção definitiva em vez de encerramentos paliativos.',
        ],
        'Confirme que todos os chamados reincidentes estão vinculados ao Registro de Problema, que a matriz contém evidências comparáveis e que a hipótese principal tem dono definido.',
        'Escalone ao N3 e Gestão de Problemas entregando a matriz comparativa, recortes de logs com timestamp, volume de reincidências no período e contorno documentado para o N1.',
        {
          command:
            'Get-WinEvent -LogName System -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
          visual: 'win-eventvwr',
        },
      ),
    },
  },

  {
    id: 'n2_handoff_n3',
    title: 'Pacote de escalonamento técnico N2 → N3 / Fornecedor',
    description:
      'Validar evidências reproduzíveis, testes já executados, logs com timestamp, escopo de impacto e plano de contingência antes de escalonar.',
    keywords:
      'escalonamento handoff n2 n3 fornecedor pacote evidencias logs timestamp reproducao escopo impacto contingencia sla chamado completo',
    category: 12,
    icon: 'lock',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'windows-sistema',
    nodes: {
      start: q(
        'O chamado já contém passo a passo reproduzível, mensagem de erro literal, versão do ambiente e escopo de impacto?',
        [
          'Revise se o relato descreve exatamente o que o usuário fez (passo 1, 2, 3), o resultado esperado, o erro literal exibido e se afeta 1 usuário, um setor ou a empresa inteira.',
          'Confirme também os dados mínimos do ambiente: hostname, usuário afetado, build do Windows (comando abaixo) e versão exata do aplicativo ou firmware envolvido.',
        ],
        'Um escalonamento vago (“sistema dando erro”, “PC travando”) faz o N3 ou fornecedor devolver o chamado pedindo esclarecimentos básicos, desperdiçando horas de SLA.',
        ['Reprodução, mensagem literal, build/versão e escopo de impacto estão documentados.', 'evidencias_tecnicas'],
        ['Ainda faltam passos de reprodução, erro exato, versão do ambiente ou escopo.', 'completar_escopo'],
        {
          command: 'winver',
          visual: 'win-update',
          learn: {
            purpose:
              'Assegura que quem receber o chamado no N3 ou fornecedor consiga entender e reproduzir o defeito sem precisar ligar de volta fazendo perguntas básicas.',
            eliminates:
              'Elimina devoluções por falta de contexto (“bola ping-pong” entre filas) e acelera a triagem de severidade correta.',
            riskIfSkipped:
              'Transferir um chamado genérico sem erro exato nem escopo faz o N3 repetir a entrevista com o usuário, gerando frustração e estourando o prazo de atendimento.',
            beginnerTip:
              'Nunca resuma um código de erro como “deu erro de rede” — copie o texto completo ou código hexadecimal (ex.: 0x80070035, HTTP 503, Event ID 1000) e diga exatamente quantas pessoas estão paradas.',
            beginnerTerms: ['FQDN', 'IP (Endereço IP)'],
          },
          example: {
            normal: {
              label: 'Escopo e reprodução objetivos prontos para N3',
              output:
                'Escopo: 4 usuários do Fiscal | PC exemplo: NB-FIS-042 | Windows 11 Pro 24H2 (26100.xxxx)\nReprodução: ao assinar NF no módulo X retorna “Erro 0x80090016 — conjunto de chaves não existe”',
              cue: 'Qualquer especialista entende em 30 segundos o impacto, o ambiente e o gatilho exato do erro.',
            },
            abnormal: {
              label: 'Relato genérico sem evidência reproduzível',
              output:
                '“Usuário relata que o sistema não funciona direito às vezes. Favor verificar.” (sem hostname, sem versão, sem erro literal)',
              cue: 'Faltam dados elementares de ambiente, impacto e erro para que o N3 consiga investigar.',
            },
            tip: 'Se o erro for intermitente e não reproduzir sob demanda, informe a frequência aproximada (ex.: 3 vezes por dia) e os últimos 3 horários exatos em que ocorreu.',
          },
        },
      ),
      evidencias_tecnicas: q(
        'Os logs com timestamp exato, o estado da rede/serviço e a lista objetiva de testes já executados foram anexados?',
        [
          'Verifique se você anexou evidências datadas (como saída do comando abaixo, Event IDs, Minidump, captura de erro ou teste de porta TCP) com hora e fuso corretos.',
          'Confirme que o histórico lista claramente cada teste já feito e seu resultado objetivo (ex.: “testado em outro perfil: falha persiste; testado em outra rede: falha persiste”), evitando que o N3 repita o que já foi descartado.',
        ],
        'Provar o que já foi testado e anexar logs ancorados no horário exato permite ao N3 começar na camada onde o N2 parou, em vez de recomeçar do zero.',
        ['Logs com timestamp, saídas técnicas e lista de testes descartados estão anexados.', 'contingencia_ativa'],
        ['Ainda faltam logs datados, saídas objetivas ou registro claro dos testes feitos.', 'coletar_evidencias'],
        {
          command:
            'Get-WinEvent -LogName System -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
          visual: 'win-eventvwr',
          learn: {
            purpose:
              'Entrega evidências técnicas verificáveis e uma trilha clara de hipóteses já eliminadas pelo N2.',
            eliminates:
              'Evita que o N3 ou fornecedor peça novamente testes básicos já realizados (como trocar cabo, testar aba anônima ou limpar cache).',
            riskIfSkipped:
              'Sem timestamps precisos, o N3 não consegue cruzar o sintoma da estação com logs de servidores, firewall, proxy ou controladores de domínio.',
            beginnerTip:
              'Escreva os testes em formato “Teste realizado → Resultado observado” (ex.: “nslookup srv01 → retornou 10.20.1.30; Test-NetConnection 443 → False”). Isso vale ouro para o N3.',
            beginnerTerms: ['DNS', 'Proxy', 'Latência', 'GPO (Diretiva de Grupo)'],
          },
          example: {
            normal: {
              label: 'Pacote técnico com logs datados e hipóteses eliminadas',
              output:
                'Horário do teste: 15/12/2026 14:12 BRT (Get-Date conferido)\nTestes: 1) Outro perfil: mesmo erro | 2) DNS resolveu 10.20.1.30 | 3) Porta 443 TCP: True | 4) Event ID 1000 anexado (.evtx)',
              cue: 'Os dados comprovam a camada da falha e poupam o N3 de refazer verificações de N1/N2.',
            },
            abnormal: {
              label: 'Anotação sem resultados nem horário de log',
              output:
                '“Já reiniciei o PC e olhei a rede, mas continua com erro. Encaminho para análise.”',
              cue: 'Não há saídas de comando, logs nem timestamps que permitam correlação técnica no próximo nível.',
            },
            tip: 'Limpe dados sensíveis desnecessários (como senhas, tokens ou dumps completos de tela com dados sigilosos) antes de anexar evidências — especialmente ao acionar fornecedor externo.',
          },
        },
      ),
      contingencia_ativa: q(
        'O usuário ou setor já tem plano de contingência combinado e dados de contato/janela de manutenção definidos para o N3?',
        [
          'Confirme se o usuário consegue seguir trabalhando por um contorno temporário (ex.: versão web, estação reserva, outra impressora ou processo alternativo) enquanto aguarda o N3 ou fornecedor.',
          'Registre o contato direto do usuário/responsável, melhor horário para acesso remoto ou intervenção e, em chamados de hardware/fornecedor, o serial e versão de BIOS (comando abaixo).',
        ],
        'Um bom handoff protege a operação do negócio enquanto a correção definitiva acontece e evita que o N3 tente contato fora de hora ou sem os dados de garantia exigidos pelo fornecedor.',
        ['Contingência alinhada, contato/janela registrados e dados de ativo completos.', 'handoff_pronto'],
        ['Usuário segue parado sem contorno alinhado ou faltam dados de contato/garantia.', 'definir_contingencia'],
        {
          command:
            'Get-CimInstance Win32_BIOS | Select-Object Manufacturer, SMBIOSBIOSVersion, SerialNumber',
          visual: 'hw-laptop-bottom-ports',
          learn: {
            purpose:
              'Garante continuidade operacional para o usuário durante a espera e entrega ao N3/fornecedor os dados logísticos para agir sem atrito.',
            eliminates:
              'Evita atrasos por falta de Service Tag/Serial em garantia de fabricante ou tentativas frustradas de contato com usuário ausente.',
            riskIfSkipped:
              'Deixar um usuário crítico totalmente parado sem avisar o impacto nem oferecer contorno transforma um chamado técnico comum em escalada gerencial.',
            beginnerTip:
              'Mesmo quando não existe contorno possível, registrar explicitamente “Sem contingência — operação parada (prioridade alta)” ajuda o N3 a priorizar o atendimento corretamente.',
            beginnerTerms: ['BitLocker', 'VPN'],
          },
          example: {
            normal: {
              label: 'Contingência definida e dados de ativo/contato prontos',
              output:
                'Contingência: usuário operando via portal web / estação reserva NB-RES-09\nAtivo: Dell Latitude 5440 | Serial: 7X9K2L3 | BIOS 1.18.0 | Janela remota: 14h–17h',
              cue: 'A operação segue protegida e o N3 ou fabricante tem tudo pronto para atuar de primeira.',
            },
            abnormal: {
              label: 'Escalonamento sem contorno nem informações de contato/ativo',
              output:
                'Sem registro se usuário está parado ou usando contorno | Sem número de série/Service Tag nem telefone/horário disponível',
              cue: 'Faltam dados básicos de continuidade e logística que vão atrasar a retomada pelo próximo nível.',
            },
            tip: 'Em chamados de hardware para garantia (Dell, Lenovo, HP), incluir o SerialNumber, versão da BIOS e código do diagnóstico embarcado geralmente dispensa a primeira bateria de testes do fabricante.',
          },
        },
      ),
      completar_escopo: r(
        'Fechar escopo, versão do ambiente e reprodução antes de encaminhar ao N3',
        'O pacote de escalonamento ainda não tem descrição reproduzível, erro literal ou definição clara do ambiente e quantidade de usuários impactados.',
        [
          'Colete o nome da máquina (hostname), conta do usuário, versão/build do Windows (winver) e versão exata do aplicativo ou driver envolvido.',
          'Escreva o roteiro mínimo de reprodução em 3 a 5 passos objetivos, incluindo a mensagem ou código de erro literal (sem parafrasear).',
          'Valide se o problema acontece apenas neste usuário/estação ou também em colegas do mesmo setor, registrando o escopo exato de impacto.',
          'Confirme quando foi a última vez que funcionou normalmente e se houve qualquer mudança recente (update, troca de senha, migração ou novo periférico).',
        ],
        'Releia o resumo do chamado e confirme que um técnico que nunca viu o caso conseguiria entender o erro e o impacto sem ligar para o usuário.',
        'Após preencher reprodução, erro literal, ambiente e escopo, avance para a validação de logs técnicos antes de transferir a fila ao N3/Fornecedor.',
        { command: 'hostname', visual: 'win-update' },
      ),
      coletar_evidencias: r(
        'Anexar logs com timestamp, saídas objetivas e histórico de testes executados',
        'Faltam evidências datadas e registro estruturado dos testes já conduzidos pelo N2 para permitir correlação no servidor ou análise avançada.',
        [
          'Confira o horário exato do relógio local com Get-Date (comando abaixo) e registre o timestamp com fuso horário do último erro reproduzido.',
          'Exporte ou copie apenas o trecho relevante de evidências: Event IDs de System/Application, saída de rede/DNS/porta TCP, Minidump (se BSOD) ou hash/log (se bloqueio EDR).',
          'Escreva a lista “O que já foi testado e descartado” em tópicos objetivos com o resultado de cada verificação.',
          'Revise os anexos para remover qualquer dado confidencial irrelevante ou credencial antes de enviar a fornecedores externos.',
        ],
        'Confirme que cada anexo está legível, nomeado de forma clara e associado ao horário exato em que o erro foi reproduzido.',
        'Com os logs datados e testes documentados anexados, valide a contingência do usuário e finalize o handoff para o N3 ou fornecedor.',
        { command: 'Get-Date', visual: 'win-datetime' },
      ),
      definir_contingencia: r(
        'Alinhar contorno operacional e expectativa de SLA antes de transferir o chamado',
        'A análise técnica está pronta, mas falta garantir continuidade de trabalho para o usuário e registrar dados de contato, janela de acesso e ativo físico.',
        [
          'Combine com o usuário um contorno temporário viável (versão web, estação reserva, fila alternativa ou fluxo paralelo) ou documente claramente se não há contingência e a operação está parada.',
          'Colete fabricante, versão de BIOS e número de série/Service Tag (comando abaixo) caso o chamado possa envolver hardware, firmware ou suporte de fabricante.',
          'Anote contato principal, disponibilidade de horário para acesso remoto/presencial e confirme com o usuário qual será o próximo retorno esperado.',
          'Ajuste a prioridade/urgência do chamado conforme o impacto real ao negócio antes de mudar a fila.',
        ],
        'Confirme com o usuário se o contorno temporário está funcionando e valide que contato, janela de atendimento e serial do equipamento estão no chamado.',
        'Após alinhar a contingência e registrar os dados de contato/ativo, execute a transferência formal para o N3 ou abertura do ticket no fornecedor.',
        {
          command:
            'Get-CimInstance Win32_BIOS | Select-Object Manufacturer, SMBIOSBIOSVersion, SerialNumber',
          visual: 'hw-laptop-bottom-ports',
        },
      ),
      handoff_pronto: r(
        'Realizar handoff estruturado N2 → N3 ou fornecedor com pacote completo',
        'Todas as pré-condições de escalonamento qualificado foram cumpridas: escopo claro, erro reproduzível, logs com timestamp, testes descartados e plano de contingência.',
        [
          'Estruture a nota final de transferência em cinco blocos curtos: 1) Resumo e impacto; 2) Ambiente (hostname, IP/rede via ipconfig /all, build/versão e serial); 3) Passos e erro literal; 4) Testes executados e evidências/logs com timestamp; 5) Contingência ativa e contato.',
          'Indique explicitamente qual hipótese principal ou ação esperada você solicita ao N3/Fornecedor (ex.: análise de Minidump, ajuste de regra de firewall/EDR, revisão no servidor ou troca em garantia).',
          'Vincule eventuais chamados relacionados se houver impacto em mais de um usuário e valide se os anexos subiram corretamente na ferramenta de tickets.',
          'Acompanhe a aceitação da fila de destino e mantenha o usuário informado sobre o protocolo e próximos passos até o encerramento definitivo.',
        ],
        'Confirme que a equipe de destino recebeu todos os anexos sem pendências de informação básica e que o usuário conhece o número do protocolo e o contorno vigente.',
        'Transfira formalmente para a fila N3 ou portal do fornecedor referenciando o pacote completo no chamado e sinalizando a prioridade conforme o impacto documentado.',
        { command: 'ipconfig /all', visual: 'cmd-ipconfig' },
      ),
    },
  },
]
