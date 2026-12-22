import type { TrainingCase } from './types'

// =============================================================================
// NÍVEL 1 — INTERMEDIÁRIO (25 situações cotidianas exigentes com logs e evidências)
// =============================================================================
export const casesIntermediario: TrainingCase[] = [
  {
    id: 'int-ping-gateway-firewall',
    level: 1,
    category: 'Rede e VPN',
    prompt:
      'O gateway padrão `10.20.10.1` retorna `Esgotado o tempo limite do pedido` no `ping`, mas a intranet `https://erp.empresa.local` abre normalmente e o usuário reclama apenas que uma fila de impressão não responde. O que concluir?',
    correct: 2,
    relatedFlowId: 'rede',
    answers: [
      [
        'A estação perdeu a rota padrão para o gateway e está acessando a intranet apenas a partir do cache offline do navegador.',
        'Sistemas dinâmicos em HTTPS não operam em cache offline se o gateway caiu; a conexão com a rede interna continua ativa.',
      ],
      [
        'O servidor DNS interno parou de responder, fazendo o `ping` ao IP do gateway expirar antes de encontrar o caminho.',
        'Ping para um endereço IP numérico (`10.20.10.1`) não usa DNS — e o nome `erp.empresa.local` já foi resolvido normalmente.',
      ],
      [
        'O gateway provavelmente filtra ICMP (ping) por política de segurança, mas a rede está roteando — focar o teste na porta/IP específicos do serviço ou servidor de impressão afetado.',
        'ICMP bloqueado no roteador ou firewall é rotina em redes corporativas; testar o destino real (`Test-NetConnection`) evita falsos diagnósticos de “sem rede”.',
      ],
    ],
  },
  {
    id: 'int-disco-100-espaco-livre',
    level: 1,
    category: 'Sistema',
    visual: 'win-taskmgr',
    prompt:
      'O Gerenciador de Tarefas mostra `Disco 0 (C:): 100%` continuamente durante 10 minutos, travando o PC, embora `Get-Volume` indique 92 GB livres de 240 GB. Qual investigação faz sentido primeiro?',
    correct: 1,
    relatedFlowId: 'lento',
    answers: [
      [
        'Executar a Limpeza de Disco e esvaziar a Lixeira imediatamente para baixar o percentual do disco de 100% para menos de 70%.',
        'A coluna “Disco” no Gerenciador de Tarefas mede saturação de I/O (leitura/gravação ativa), não percentual de espaço ocupado — ainda há 92 GB livres.',
      ],
      [
        'Ordenar a coluna Disco (e abrir o Monitor de Recursos › Disco) para identificar o processo gerando fila de I/O, verificar se é HDD ou SSD, o tempo médio de resposta e a saúde em `Get-PhysicalDisk`.',
        'Identificar se o pico vem de Windows Update, Defender, indexação, HDD mecânico saturado ou disco com latência anômala evita palpites sem evidência.',
      ],
      [
        'Desativar o serviço Windows Search e o Windows Defender permanentemente, pois os dois são os únicos processos capazes de manter o disco em 100%.',
        'Desativar proteção corporativa ou serviços no escuro sem medir qual processo gera o I/O viola segurança e não trata falhas físicas ou updates travados.',
      ],
    ],
  },
  {
    id: 'int-outlook-vs-webmail',
    level: 1,
    category: 'Aplicativos',
    visual: 'win-outlook-office',
    prompt:
      'Os e-mails novos chegam em tempo real no Outlook Web (`outlook.office.com`), mas no Outlook Clássico do PC a Caixa de Entrada congelou ontem às 16h. O usuário tem rascunhos locais não enviados. Qual deve ser o primeiro passo?',
    correct: 0,
    relatedFlowId: 'email',
    answers: [
      [
        'Checar a barra de status inferior (se mostra “Trabalhando Offline”, “Precisa de senha” ou “Desconectado”), verificar filtros na aba Exibir e testar `outlook /safe` antes de mexer no perfil.',
        'Como o webmail recebe normalmente, a falha é local no cliente; validar modo offline, filtros, autenticação e suplementos resolve a maioria dos casos sem arriscar dados locais.',
      ],
      [
        'Excluir o arquivo `.ost` e recriar o perfil MAPI imediatamente pelo Painel de Controle para forçar uma nova sincronização limpa.',
        'Recriar o perfil de cara antes de checar “Trabalhar Offline”, status da barra inferior ou rascunhos locais pode descartar itens ainda não sincronizados.',
      ],
      [
        'Solicitar ao time de Exchange Online uma verificação de fila SMTP e registros MX do domínio da empresa.',
        'Se os e-mails chegam normalmente no Outlook Web, o fluxo SMTP, o DNS/MX e o Exchange Online estão totalmente saudáveis.',
      ],
    ],
  },
  {
    id: 'int-impressora-0x0000011b',
    level: 1,
    category: 'Impressão',
    prompt:
      'Após a janela mensal do Windows Update, cinco estações do mesmo andar passaram a falhar ao conectar na fila compartilhada `\\\\srv-print01\\HP-Contabil` com o código `0x0000011b`. Qual é a conduta correta?',
    correct: 2,
    relatedFlowId: 'compartilhada',
    answers: [
      [
        'Aplicar manualmente a chave `RpcAuthnLevelPrivacyEnabled = 0` no Registro de cada uma das cinco estações para restaurar o acesso rápido.',
        'Alterar chaves de segurança RPC no Registro sem aprovação enfraquece a mitigação contra PrintNightmare e cria desvios fora de padrão nas estações.',
      ],
      [
        'Desinstalar a última atualização cumulativa (KB) do Windows em todos os PCs afetados e pausar o Windows Update por 35 dias.',
        'Remover patches de segurança em massa expõe o parque inteiro; o erro `0x0000011b` exige tratamento centralizado no servidor/política.',
      ],
      [
        'Documentar o código `0x0000011b`, o servidor `srv-print01`, a fila afetada e o escopo coletivo (5 máquinas pós-update) e escalonar à Infraestrutura/Impressão para correção centralizada no servidor/driver.',
        'Erro `0x0000011b` em múltiplos clientes após atualização indica desalinhamento de autenticação RPC (CVE PrintNightmare) entre servidor de impressão e estações, exigindo ajuste centralizado.',
      ],
    ],
  },
  {
    id: 'int-certificado-https',
    level: 1,
    category: 'Postura e segurança',
    visual: 'win-cert-proxy-profile',
    prompt:
      'Ao acessar o sistema financeiro interno em HTTPS, o navegador exibe `NET::ERR_CERT_DATE_INVALID`. O usuário pede para clicar em “Avançar (não seguro)” porque o fechamento do dia vence em 20 minutos. O que verificar imediatamente?',
    correct: 1,
    relatedFlowId: 'certificado',
    answers: [
      [
        'Liberar a exceção temporária apenas nessa estação enquanto o usuário fecha o caixa, já que o sistema fica na rede interna.',
        'Ignorar alertas de certificado treina comportamento inseguro e pode mascarar inspeção indevida, relógio quebrado (que também quebra Kerberos) ou certificado expirado no servidor.',
      ],
      [
        'Conferir data, hora e fuso horário da estação, inspecionar os detalhes de validade/emissor do certificado no cadeado e comparar em outro PC para separar relógio local de certificado vencido no servidor.',
        '`ERR_CERT_DATE_INVALID` acontece por dois motivos claros: relógio da estação fora da data ou certificado TLS do servidor realmente expirado — checar ambos leva menos de 1 minuto sem abrir brecha.',
      ],
      [
        'Desativar temporariamente a inspeção HTTPS do antivírus/EDR local para que o navegador aceite a conexão sem erro.',
        'Jamais desative proteções do endpoint para contornar falha de certificado; além de inseguro, não corrige data errada nem certificado expirado.',
      ],
    ],
  },
  {
    id: 'int-http-407-proxy',
    level: 1,
    category: 'Rede e VPN',
    prompt:
      'Logo após trocar a senha corporativa hoje cedo, o usuário continua navegando na intranet interna sem problemas, mas todo site externo devolve `HTTP 407 Proxy Authentication Required` e o OneDrive parou de conectar. O que explica isso?',
    correct: 0,
    relatedFlowId: 'proxy',
    answers: [
      [
        'O proxy corporativo está recusando credenciais desatualizadas para tráfego externo (enquanto a intranet passa por bypass) — validar sessão/cofre de credenciais (`cmdkey`) e política de autenticação do proxy.',
        'HTTP 407 significa autenticação exigida pelo proxy; como a intranet está na lista de exceção (bypass), ela abre normal enquanto saídas externas e apps M365 batem no proxy com credencial velha.',
      ],
      [
        'O firewall externo bloqueou o endereço IP dessa estação por excesso de requisições HTTP depois da troca de senha.',
        'Bloqueio de firewall descarta pacotes (timeout) ou devolve 403/página de bloqueio, não HTTP 407 (Proxy Authentication Required).',
      ],
      [
        'O DNS externo parou de resolver nomes públicos, redirecionando todas as páginas para o código 407.',
        'Falha de DNS gera `ERR_NAME_NOT_RESOLVED` antes mesmo de estabelecer conversa HTTP com o proxy.',
      ],
    ],
  },
  {
    id: 'int-ping-perda-latencia',
    level: 1,
    category: 'Rede e VPN',
    prompt:
      'O usuário reclama que o Teams corta a voz e o ERP trava na sala de reunião via Wi-Fi; um colega no cabo trabalha normal. Analise a saída do `ping` para o gateway local:',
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
        'Há 25% de perda e jitter altíssimo (18 ms a 342 ms) já no primeiro salto local — checar sinal/banda/BSSID em `netsh wlan show interfaces`, testar no cabo e avaliar cobertura/saturação do AP da sala.',
        'Na LAN/Wi-Fi local, o gateway deveria responder abaixo de 5–15 ms com 0% de perda; picos acima de 300 ms com 25% de perda inviabilizam chamadas em tempo real.',
      ],
      [
        'A conexão local está aceitável porque 75% dos pacotes voltaram com TTL=64 — o gargalo principal está nos servidores em nuvem do Microsoft Teams.',
        '25% de perda até o próprio gateway local já prova degradação severa antes mesmo de o pacote sair para a internet ou para o Teams.',
      ],
      [
        'O valor `TTL=64` indica que o pacote atravessou 64 roteadores internos até o gateway, denunciando um loop de roteamento na WAN.',
        'TTL=64 é o valor inicial padrão de equipamentos Linux/rede a 1 salto de distância (sem decremento de 64 saltos); o sintoma real aqui é perda e variação brusca de latência no Wi-Fi.',
      ],
    ],
  },
  {
    id: 'int-nslookup-dns-externo',
    level: 1,
    category: 'Rede e VPN',
    prompt:
      'A estação acessa Google e Microsoft 365 normalmente, mas não abre `intranet.empresa.local`. Ao rodar `nslookup`, aparece a saída abaixo. Qual é a causa direta?',
    snippet: `C:\\> nslookup intranet.empresa.local
Servidor:  dns.google
Address:  8.8.8.8

*** dns.google não encontrou intranet.empresa.local: Non-existent domain`,
    correct: 1,
    relatedFlowId: 'dns',
    answers: [
      [
        'O registro A de `intranet.empresa.local` foi excluído do servidor DNS do Active Directory e precisa ser recriado.',
        'A consulta nem foi enviada ao DNS interno — repare que quem respondeu foi `dns.google (8.8.8.8)`, que nunca conhece zonas privadas `.local`.',
      ],
      [
        'A estação está consultando um DNS público (`8.8.8.8`) em vez do DNS corporativo interno — conferir DNS manual fixo na placa ativa, ordem de interfaces da VPN ou DNS over HTTPS (DoH).',
        'Olhar sempre as duas primeiras linhas do `nslookup` (`Servidor` e `Address`) revela se a estação está perguntando ao servidor DNS certo antes de culpar o domínio.',
      ],
      [
        'O firewall da empresa bloqueou a porta TCP 443 da intranet, fazendo o `nslookup` devolver `Non-existent domain`.',
        '`nslookup` consulta resolução de nomes (porta UDP/TCP 53), totalmente independente da porta HTTPS 443 do servidor web.',
      ],
    ],
  },
  {
    id: 'int-hw-ram-chanfro-esd',
    level: 1,
    category: 'Equipamentos',
    visual: 'hw-ram-modules',
    prompt:
      'Consultando o diagrama de módulos RAM, uma estação com telas azuis `MEMORY_MANAGEMENT` reconhece apenas 8 GB de 16 GB. Na bancada autorizada, o pente de reposição enviado pelo estoque tem o mesmo comprimento físico, mas o chanfro inferior não alinha com a trava do slot. Como agir?',
    correct: 2,
    relatedFlowId: 'ram',
    answers: [
      [
        'Inverter o lado do módulo (girando 180°) e pressionar até ouvir o clique das travas, pois os módulos DIMM modernos são reversíveis.',
        'Módulos DDR não são reversíveis — o chanfro é assimétrico propositalmente; forçar em qualquer orientação entorta pinos e queima a placa-mãe.',
      ],
      [
        'Encaixar primeiro apenas um dos lados e testar no slot B2 porque alguns slots DDR4 aceitam retrocompatibilidade com DDR5.',
        'Não existe retrocompatibilidade física nem elétrica entre gerações DDR3, DDR4 e DDR5.',
      ],
      [
        'Interromper o encaixe sem forçar, manter o PC desligado da tomada com proteção ESD (segurando pelas bordas), conferir a geração exata (DDR4/DDR5, DIMM/SO-DIMM) pelo modelo/Service Tag e pedir o módulo compatível.',
        'O chanfro guia impede incompatibilidade de geração e tensão; validar especificação no manual evita dano irreversível ao slot e à memória.',
      ],
    ],
  },
  {
    id: 'int-carregador-potencia-fonte',
    level: 1,
    category: 'Equipamentos',
    visual: 'hw-power-supply-cables',
    prompt:
      'Observe o cálculo de potência no diagrama. Um notebook corporativo pede fonte de `65W (20V ⎓ 3,25A)`, mas o usuário usa um carregador USB-C marcado `15V ⎓ 2A` e reclama de aviso “Carregador lento” e lentidão pesada mesmo na tomada. O que explica isso?',
    correct: 0,
    relatedFlowId: 'bateria',
    answers: [
      [
        'A potência entregue é `15V × 2A = 30W` (menos da metade dos 65W nominais), fazendo o firmware limitar o clock da CPU e reduzir a taxa de recarga por proteção elétrica.',
        'Calcular `V × A = W` na etiqueta identifica rapidamente fonte subdimensionada — causa muito comum de lentidão “misteriosa” na tomada com carregadores de celular/tablet.',
      ],
      [
        'O carregador de `15V` está enviando sobretensão para a bateria de `11,4V`, ativando o bloqueio térmico do notebook.',
        'O protocolo USB-C Power Delivery negocia tensões de 5V a 20V normalmente; o problema aqui é falta de potência (30W < 65W), não sobretensão.',
      ],
      [
        'A bateria atingiu o modo de conservação de 80% do fabricante, o que obriga o carregador a operar em 30W.',
        'O modo de conservação limita o percentual máximo de carga (ex.: 80%), mas não derruba a potência da fonte nem limita a CPU com alerta de “Carregador lento”.',
      ],
    ],
  },
  {
    id: 'int-perfil-temporario-dados',
    level: 1,
    category: 'Acesso e contas',
    prompt:
      'O usuário logou no Windows, encontrou a Área de Trabalho vazia e o alerta “Não é possível entrar na sua conta” (`C:\\Users\\TEMP`). Como precisa trabalhar agora, ele já baixou planilhas do e-mail na Área de Trabalho atual e quer apenas reiniciar depois. Qual é a orientação crítica?',
    correct: 2,
    relatedFlowId: 'perfiltemp',
    answers: [
      [
        'Orientar a reiniciar o computador imediatamente primeiro para que o Windows mova os arquivos recém-baixados de volta para o perfil original.',
        'Ao fazer logoff ou reiniciar a partir de um Perfil Temporário, o Windows APAGA automaticamente tudo o que foi salvo dentro de `C:\\Users\\TEMP`.',
      ],
      [
        'Renomear a pasta original `C:\\Users\\<usuario>` para `.old` enquanto o usuário está no perfil temporário para forçar um perfil novo limpo.',
        'Manipular pastas de perfil sem antes tirar os arquivos novos de `TEMP` e seguir procedimento autorizado no registro `ProfileList` causa perda de dados e corrupção de perfil.',
      ],
      [
        'Fazer backup imediato dos arquivos que ele acabou de baixar em `TEMP` (para OneDrive/rede), confirmar se os dados antigos seguem preservados em `C:\\Users\\<usuario>` e só então reiniciar ou seguir o reparo de perfil.',
        'Salvar o que foi criado durante a sessão temporária ANTES de reiniciar impede perda silenciosa, enquanto validar a pasta original tranquiliza o usuário.',
      ],
    ],
  },
  {
    id: 'int-hw-storage-m2-chaves',
    level: 1,
    category: 'Equipamentos',
    visual: 'hw-storage-drives',
    prompt:
      'Consultando o diagrama de armazenamento, um notebook cujo slot M.2 suporta exclusivamente barramento PCIe NVMe (chave M, um corte) recebeu do estoque um SSD M.2 com dois cortes (chave B+M, protocolo SATA). O módulo até entra fisicamente no conector. O que acontece se instalar?',
    correct: 0,
    relatedFlowId: 'disco',
    answers: [
      [
        'Apesar de encaixar fisicamente, o SSD M.2 SATA não será detectado na BIOS/UEFI em um slot exclusivo NVMe — é preciso rejeitar a peça e solicitar um M.2 NVMe (chave M) homologado.',
        'A chave B+M entra em slots de chave M, mas protocolo SATA e PCIe NVMe são eletricamente diferentes; se o slot não for combo, o disco fica invisível.',
      ],
      [
        'O SSD M.2 SATA funcionará normalmente em velocidade reduzida (600 MB/s), exigindo apenas alterar o modo de disco de AHCI para RAID na BIOS.',
        'Alterar AHCI/RAID não cria trilhas SATA em um slot M.2 ligado apenas ao barramento PCIe.',
      ],
      [
        'O Windows detecta o SSD normalmente depois de carregar o driver Intel RST durante a instalação.',
        'Se o slot físico não possui sinalização SATA, nem a UEFI nem qualquer driver do sistema operacional conseguirão enxergar o disco.',
      ],
    ],
  },
  {
    id: 'int-onedrive-caminho-longo',
    level: 1,
    category: 'Aplicativos',
    visual: 'win-onedrive-tray',
    prompt:
      'O ícone do OneDrive exibe X vermelho indicando falha de sincronização apenas em 4 arquivos salvos dentro de uma biblioteca SharePoint com 7 níveis de subpastas extensas e símbolos no nome. O usuário pede para rodar `onedrive.exe /reset`. Qual é a conduta correta?',
    correct: 1,
    relatedFlowId: 'onedrive_limites',
    answers: [
      [
        'Rodar `onedrive.exe /reset` imediatamente, pois a reindexação do cliente ajusta automaticamente os caminhos acima de 400 caracteres.',
        'O `/reset` nunca resolve nomes proibidos nem caminhos acima do limite de 400 caracteres (URL codificada) — além de exigir preservar alterações pendentes antes.',
      ],
      [
        'Abrir o detalhamento de erros no ícone do OneDrive, identificar os 4 arquivos afetados e alinhar com o usuário/dono da biblioteca para encurtar nomes/subpastas e remover caracteres inválidos (`* : < > ? / \\ |`).',
        'Corrigir cirurgicamente o comprimento do caminho e os caracteres inválidos resolve a sincronização na hora sem reindexar gigabytes nem arriscar dados pendentes.',
      ],
      [
        'Desvincular a biblioteca do SharePoint, apagar a pasta sincronizada no Explorador e sincronizar tudo novamente pelo navegador.',
        'Apagar a pasta local enquanto há 4 arquivos com erro de envio significa perder definitivamente as alterações locais que ainda não subiram para a nuvem.',
      ],
    ],
  },
  {
    id: 'int-headset-eco-microfonia',
    level: 1,
    category: 'Áudio e vídeo',
    prompt:
      'Dois colaboradores na mesma sala de reunião entraram na mesma chamada do Teams pelos seus notebooks, ambos com microfone e alto-falante abertos, causando eco intenso e microfonia aguda. Um deles diz que “já diminuiu o volume do microfone no Windows” mas o eco continua. Como resolver na hora?',
    correct: 2,
    relatedFlowId: 'eco',
    answers: [
      [
        'Ativar a supressão de ruído em nível “Alto” nos dois notebooks, mantendo alto-falante e microfone ligados em ambos.',
        'A supressão de ruído filtra barulho de fundo (ar-condicionado, digitação), mas não elimina loop acústico direto entre dois equipamentos na mesma chamada na mesma sala.',
      ],
      [
        'Apenas colocar o microfone do segundo notebook no mudo, mantendo o alto-falante dele ligado para ouvir melhor.',
        'Se o alto-falante do segundo notebook continuar tocando, o som dele ainda será captado pelo microfone do primeiro notebook, mantendo eco para quem está remoto.',
      ],
      [
        'Manter áudio ativo em apenas UM equipamento da sala (silenciando microfone E zerando/desligando alto-falante no segundo notebook, ou entrando em “Não usar áudio” no Teams) ou usar headsets individuais.',
        'Eliminar tanto a captação quanto a reprodução duplicada na sala corta completamente o ciclo acústico em segundos.',
      ],
    ],
  },
  {
    id: 'int-spooler-parou-fila',
    level: 1,
    category: 'Impressão',
    visual: 'cmd-services',
    prompt:
      'Todas as impressoras sumiram do Windows em um PC e o Excel trava ao clicar em Imprimir. Você conferiu no PowerShell e obteve o retorno abaixo. Depois de iniciar o serviço, ele voltou para `Stopped` 15 segundos depois. Qual é a próxima investigação correta?',
    snippet: `PS C:\\> Get-Service -Name Spooler

Status   Name               DisplayName
------   ----               -----------
Stopped  Spooler            Spooler de Impressão`,
    correct: 0,
    relatedFlowId: 'spooler',
    answers: [
      [
        'Consultar o Visualizador de Eventos (`Application` / `System` / `PrintService`) para identificar qual driver de impressora ou arquivo corrompido na fila local derruba o `spoolsv.exe` repetidamente e encaminhar/tratar com autorização.',
        'Se o Spooler cai segundos após subir, quase sempre há um job corrompido na fila local ou um driver v3/v4 problemático causando crash do processo `spoolsv.exe`.',
      ],
      [
        'Alterar as ações de recuperação do serviço Spooler para “Reiniciar o computador” a cada falha para estabilizar a memória.',
        'Forçar reinício automático do PC só criaria um loop de reinicializações para o usuário sem remover o trabalho ou driver que derruba o Spooler.',
      ],
      [
        'Reinstalar o pacote Microsoft Office porque o travamento apareceu quando o usuário clicou em Imprimir no Excel.',
        'O serviço `Spooler` é do Windows e afeta todos os aplicativos (por isso todas as impressoras sumiram); o Excel apenas trava aguardando resposta do Spooler parado.',
      ],
    ],
  },
  {
    id: 'int-defender-alerta-phishing',
    level: 1,
    category: 'Postura e segurança',
    prompt:
      'Um analista financeiro baixou um arquivo `.zip` de um e-mail intitulado “Boleto em atraso — protesto hoje” e o Defender/EDR bloqueou o executável interno em quarentena. Ele insiste que é um fornecedor real e pede exclusão temporária para abrir o documento. Como agir?',
    correct: 1,
    relatedFlowId: 'defender',
    answers: [
      [
        'Restaurar o arquivo apenas em uma pasta temporária sem rede e abri-lo rapidamente para conferir se realmente é um boleto.',
        'Executar um binário suspeito vindo de `.zip` em estação corporativa pode detonar infostealer ou ransomware mesmo offline (e disparar assim que reconectar).',
      ],
      [
        'Manter o arquivo em quarentena sem criar exclusões, orientar o usuário a confirmar a cobrança por canal independente cadastrado do fornecedor, coletar evidências do alerta/remetente e acionar Segurança/SOC.',
        'Boleto urgente dentro de `.zip` com executável é vetor clássico de malware financeiro; manter bloqueado e validar fora do e-mail protege toda a rede.',
      ],
      [
        'Pedir para o analista testar o arquivo em um notebook fora do domínio ou no celular pessoal para não colocar a rede interna em risco.',
        'Orientar abertura de possível malware em qualquer outro dispositivo espalha o risco e viola políticas de segurança da informação.',
      ],
    ],
  },
  {
    id: 'int-vpn-conflito-subrede-casa',
    level: 1,
    category: 'Rede e VPN',
    prompt:
      'Em home office, a VPN conecta com status “Conectado” e a internet externa funciona, mas o usuário não alcança o servidor `192.168.1.40` da empresa (que funciona perfeitamente do escritório). Observe o `ipconfig` do notebook em casa:',
    snippet: `Adaptador de Rede sem Fio Wi-Fi:
   Endereço IPv4. . . . . . . . . . . . . : 192.168.1.105
   Máscara de Sub-rede . . . . . . . . . . : 255.255.255.0
   Gateway Padrão. . . . . . . . . . . . . : 192.168.1.1

Adaptador PPP VPN-Corp:
   Endereço IPv4. . . . . . . . . . . . . : 10.90.4.22`,
    correct: 0,
    relatedFlowId: 'vpn_avancada',
    answers: [
      [
        'Há conflito de faixa IPv4 (`192.168.1.0/24`) entre o Wi-Fi doméstico do usuário e a rede do servidor `192.168.1.40` — a rota local conectada diretamente vence o túnel VPN; validar testando no 4G/5G corporativo e ajustar/escalar rota.',
        'Quando a rede doméstica usa exatamente a mesma sub-rede de destino corporativo (`192.168.1.x`), o Windows envia pacotes para a LAN de casa em vez do túnel VPN.',
      ],
      [
        'A VPN recebeu um IP inválido `10.90.4.22` diferente da máscara `/24` do Wi-Fi, impedindo comunicação entre classes A e C.',
        'O túnel VPN normalmente entrega um IP de pool próprio (`10.x.x.x`) e roteia normalmente para outras sub-redes — o bloqueio real é a sobreposição de `192.168.1.0/24`.',
      ],
      [
        'Basta executar `ipconfig /flushdns` para corrigir o roteamento até o IP `192.168.1.40`.',
        'O problema persiste mesmo acessando pelo IP numérico direto, pois é conflito de tabela de rotas (`route print -4`), não cache DNS.',
      ],
    ],
  },
  {
    id: 'int-bloqueio-recorrente-cmdkey',
    level: 1,
    category: 'Acesso e contas',
    visual: 'win-credman',
    prompt:
      'Um colaborador trocou a senha corporativa ontem e, desde então, a conta dele no Active Directory bloqueia a cada 20 minutos mesmo quando ele não está digitando nada no PC. O que investigar primeiro na estação e nos dispositivos dele?',
    snippet: `C:\\> cmdkey /list

Destino: Domain:target=TERMSRV/srv-erp02.empresa.local
    Tipo: Senha de Domínio
    Usuário: CORP\\carlos.mendes
Destino: LegacyGeneric:target=MicrosoftOffice16_Data:ADAL:...`,
    correct: 2,
    relatedFlowId: 'bloqueio_recorrente',
    answers: [
      [
        'Trocar novamente a senha do usuário no AD para uma senha mais curta sem caracteres especiais, evitando erros de sincronização.',
        'Trocar a senha de novo piora o problema se a origem do bloqueio (credencial antiga salva tentando autenticar em loop) não for limpa.',
      ],
      [
        'Desativar a política de bloqueio por tentativas inválidas no Active Directory para essa conta durante 24 horas.',
        'Desligar a proteção contra força bruta enfraquece a segurança da conta sem remover o processo/dispositivo que continua disparando a senha vencida.',
      ],
      [
        'Remover entradas antigas da conta no Gerenciador de Credenciais (`cmdkey`), checar unidades mapeadas, sessões RDP desconectadas em servidores (`srv-erp02`), tarefas agendadas e e-mail/Wi-Fi corporativo no celular.',
        'Credenciais antigas guardadas em `cmdkey`, sessões RDP abertas em servidores ou apps móveis tentando sincronizar com a senha antiga são a principal causa de bloqueio recorrente pós-troca.',
      ],
    ],
  },
  {
    id: 'int-impressora-wsd-mudou-ip',
    level: 1,
    category: 'Impressão',
    prompt:
      'Após uma queda de energia no andar, a multifuncional de rede imprimiu a Página de Configuração mostrando IP `10.20.4.68`, mas na estação de um setor a fila instalada usa uma porta `WSD-...` (ou `IP_10.20.4.51`) e fica travada em “Offline”. Qual é a correção mais duradoura?',
    correct: 1,
    relatedFlowId: 'impressora_fabricante',
    answers: [
      [
        'Reinstalar a impressora usando novamente a descoberta automática WSD do Windows para que ela acompanhe qualquer mudança futura de IP.',
        'Portas WSD são conhecidas por ficar presas em “Offline” após renovação de DHCP ou reinício; em ambiente corporativo, prefere-se porta Standard TCP/IP apontando para IP reservado.',
      ],
      [
        'Confirmar o alcance ao IP atual (`10.20.4.68`), apontar a fila para uma porta Standard TCP/IP (ou fila oficial do servidor de impressão) e acionar Redes para criar reserva DHCP / IP fixo para o MAC da impressora.',
        'Usar porta TCP/IP com IP reservado no DHCP elimina o ciclo de a impressora mudar de IP e ficar “Offline” a cada queda de energia.',
      ],
      [
        'Alterar o IP da placa de rede do computador do usuário para a mesma faixa `10.20.4.51` antiga da impressora.',
        'Nunca altere o IP da estação para imitar o IP antigo de uma impressora — isso quebra a rede do PC e pode gerar conflito de IP.',
      ],
    ],
  },
  {
    id: 'int-microfone-windows-ok-teams-mudo',
    level: 1,
    category: 'Áudio e vídeo',
    visual: 'win-teams-devices',
    prompt:
      'Durante testes em Configurações › Sistema › Som do Windows, a barra de volume do microfone do headset sobe normalmente quando o usuário fala, mas dentro do Teams ninguém o escuta (o ícone de mudo na chamada está desmarcado). Qual é a causa mais provável?',
    correct: 0,
    relatedFlowId: 'microfone',
    answers: [
      [
        'O Teams está configurado com outro dispositivo de microfone em Configurações › Dispositivos (ex.: microfone da webcam/monitor) ou sem permissão em Privacidade › Microfone › “Permitir que apps da área de trabalho acessem”.',
        'Como a barra do Windows reage, o hardware, cabo, mudo físico e driver funcionam — o desvio está na seleção de entrada dentro do Teams ou na permissão de privacidade para apps desktop.',
      ],
      [
        'O cabo P2/USB do headset está rompido no fio do microfone, funcionando apenas em baixa frequência no Windows.',
        'Se o fio do microfone estivesse rompido, a barra de teste nas Configurações do Windows também ficaria parada em zero.',
      ],
      [
        'A largura de banda da internet está baixa, fazendo o Teams silenciar automaticamente o microfone enquanto mantém o vídeo ligado.',
        'Em banda baixa o Teams degrada ou corta vídeo primeiro, não silencia permanentemente o microfone de um headset funcional.',
      ],
    ],
  },
  {
    id: 'int-excel-safe-suplemento-macro',
    level: 1,
    category: 'Aplicativos',
    prompt:
      'Qualquer planilha — até um arquivo novo em branco — congela o Excel por 20 segundos ao abrir. Porém, ao executar `excel /safe`, o programa abre instantaneamente e funciona sem engasgar. O que esse teste isola?',
    correct: 2,
    relatedFlowId: 'excel',
    answers: [
      [
        'O arquivo de dados do usuário está corrompido e precisa ser salvo novamente no formato `.xls` legado.',
        'Como até planilhas novas em branco travavam fora do modo seguro, o defeito não está em um arquivo específico.',
      ],
      [
        'A assinatura do Microsoft 365 expirou e só permite edição normal em Modo de Segurança.',
        'Modo de Segurança não contorna licença; ele apenas desativa suplementos (COM/Excel) e personalizações de inicialização.',
      ],
      [
        'Um suplemento (Add-in COM/Excel) ou arquivo da pasta `XLSTART` está travando a inicialização — revisar Suplementos COM em Arquivo › Opções e testar desabilitando itens de terceiros um a um.',
        'O funcionamento fluido em `/safe` descarta reinstalação do Office e aponta diretamente para suplementos ou macros de inicialização.',
      ],
    ],
  },
  {
    id: 'int-sharepoint-limite-300k',
    level: 1,
    category: 'Aplicativos',
    supportVisual: 'oneDriveAccount',
    prompt:
      'O OneDrive de um coordenador fica há 3 dias travado em “Processando alterações”, consumindo CPU/disco e sem baixar arquivos novos. Não há erros de nome proibido, mas você descobre que ele sincronizou 6 bibliotecas inteiras do SharePoint somando ~380.000 itens no mesmo PC. Qual é a causa raiz e solução correta?',
    correct: 1,
    relatedFlowId: 'onedrive_limites',
    answers: [
      [
        'Desinstalar e reinstalar o OneDrive mantendo todas as 6 bibliotecas sincronizadas para reconstruir o banco de dados mais rápido.',
        'Reinstalar mantendo 380.000 itens sincronizados volta imediatamente ao mesmo gargalo, pois excede o limite operacional suportado pelo cliente.',
      ],
      [
        'O cliente de sincronização ultrapassou o teto recomendado de ~300.000 itens totais — preservar alterações locais pendentes, interromper sincronização de bibliotecas inteiras desnecessárias, sincronizar apenas subpastas ativas ou acessar arquivos históricos direto no SharePoint Web.',
        'Acima de 300.000 arquivos somados (OneDrive + SharePoint), o desempenho do motor de sincronização degrada severamente mesmo com Arquivos Sob Demanda ativado.',
      ],
      [
        'Aumentar a memória RAM do notebook de 16 GB para 32 GB para que o OneDrive consiga sincronizar até 1 milhão de arquivos localmente.',
        'O limite de 300.000 itens é arquitetural do motor de sincronização do OneDrive, não resolvido apenas adicionando RAM.',
      ],
    ],
  },
  {
    id: 'int-m365-ndr-interpretar',
    level: 1,
    category: 'Aplicativos',
    visual: 'n2-m365-ndr',
    prompt:
      'Um colaborador diz que “o e-mail da empresa está fora do ar” porque uma mensagem enviada a um colega recém-migrado voltou com o trecho abaixo. Como interpretar esse NDR?',
    snippet: `Remote Server returned:
550 5.1.10 RESOLVER.ADR.RecipientNotFound; Recipient not found by SMTP address lookup
IMCEAEX-_o=ExchangeLabs_ou=Exchange+20Administrative+20Group...`,
    correct: 0,
    relatedFlowId: 'exchange_ndr',
    answers: [
      [
        'Código `5.1.10` com `IMCEAEX` aponta entrada obsoleta no cache de autocompletar do Outlook (endereço X500 legado) — apagar a sugestão clicando no `X` ao digitar o nome e selecionar o contato atualizado no Catálogo de Endereços (GAL).',
        'Esse é um dos NDRs mais comuns após migrações ou recriação de contas: o nome exibido parece certo, mas o Outlook guarda por baixo o endereço X500 antigo no autocompletar.',
      ],
      [
        'Código `5.1.10` indica que a caixa de entrada do destinatário atingiu 100% da cota de armazenamento de 50 GB.',
        'Caixa cheia retorna código `5.2.2` (`Mailbox full / Quota exceeded`), enquanto `5.1.1` / `5.1.10` significa destinatário não encontrado.',
      ],
      [
        'A devolução prova falha no registro SPF/DMARC do domínio da empresa, bloqueando todos os envios internos.',
        'Falha de autenticação de domínio (SPF/DKIM/DMARC) gera código `5.7.x` em envios externos, não `5.1.10` com `IMCEAEX`.',
      ],
    ],
  },
  {
    id: 'int-dock-usbc-carrega-sem-video',
    level: 1,
    category: 'Equipamentos',
    visual: 'hw-usb-power-ports',
    prompt:
      'Após uma atualização de sistema, a dock USB-C corporativa (Dell/Lenovo/HP) continua carregando o notebook e mantendo teclado/mouse funcionando, mas os dois monitores ligados nela ficaram sem imagem. Ao ligar um monitor direto no HDMI do notebook, a imagem aparece na hora. Qual é a sequência técnica correta?',
    correct: 2,
    relatedFlowId: 'dock_multifabricante',
    answers: [
      [
        'Substituir os dois cabos DisplayPort/HDMI dos monitores imediatamente porque ambos falharam juntos após o Windows Update.',
        'Dois cabos físicos raramente queimam juntos logo após uma atualização; o teste direto no notebook já mostrou monitor bom e isolou a dock/driver.',
      ],
      [
        'Formatar o notebook para retornar à versão anterior do Windows antes de testar a dock.',
        'Formatar antes de drenar a energia da dock e validar drivers/firmware desperdiça horas e não trata travamento do controlador PD/DisplayPort da dock.',
      ],
      [
        'Executar drenagem elétrica segura na dock (desconectar da tomada e do notebook por 30 s + reiniciar o notebook), checar autorização Thunderbolt/USB4 e atualizar driver de vídeo/DisplayLink e firmware da dock pelo utilitário oficial do fabricante.',
        'Travamento do controlador PD/DP interno da dock e descompasso de firmware/driver pós-update são as duas causas mais frequentes de dock carregando sem dar vídeo.',
      ],
    ],
  },
  {
    id: 'int-windows-update-0x80070070',
    level: 1,
    category: 'Sistema',
    prompt:
      'O Windows Update falha há três dias seguidos exibindo o código de erro `0x80070070` durante a fase de download/instalação da atualização cumulativa. O que esse código específico indica e o que fazer primeiro?',
    correct: 1,
    relatedFlowId: 'atualizacao',
    answers: [
      [
        'Indica corrupção na pilha de componentes do Windows, exigindo executar `DISM /RestoreHealth` e `sfc /scannow` antes de qualquer outra análise.',
        'Rodar DISM/SFC com o disco cheio também pode falhar ou agravar o consumo de espaço sem atacar a causa real do código `0x80070070`.',
      ],
      [
        'O código `0x80070070` (`ERROR_DISK_FULL`) indica espaço insuficiente em disco na unidade `C:` — verificar espaço livre com `Get-Volume`, liberar espaço de forma segura (com consentimento para arquivos pessoais) e só então retentar o update.',
        'Ler o código hexadecimal poupa horas: `0x80070070` traduz diretamente para falta de espaço livre necessário para descompactar e aplicar a atualização.',
      ],
      [
        'Indica bloqueio de proxy/firewall impedindo o PC de alcançar os servidores do Windows Update na internet.',
        'Erros de rede/proxy costumam retornar códigos como `0x8024402c` ou `0x80072ee7`, não `0x80070070` (espaço em disco insuficiente).',
      ],
    ],
  },
]
