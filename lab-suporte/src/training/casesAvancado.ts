import type { TrainingCase } from './types'

// =============================================================================
// NÍVEL 2 — AVANÇADO (25 situações complexas N2: AD, M365, Redes, Infra, Linux e Hardware)
// =============================================================================
export const casesAvancado: TrainingCase[] = [
  {
    id: 'ava-apipa-evento-4199',
    level: 2,
    category: 'Rede e VPN',
    prompt:
      'Uma estação em DHCP ficou sem rede com IP `169.254.x.x` e registrou o Event ID `4199` (`Tcpip` — conflito de endereço IP detectado) no log System, enquanto colegas do mesmo andar seguem conectados. Qual é a análise e conduta correta?',
    correct: 1,
    relatedFlowId: 'dhcp_escopo',
    answers: [
      [
        'O servidor DHCP caiu na empresa inteira, por isso o Windows gerou o evento 4199 e atribuiu APIPA automaticamente.',
        'Se colegas do mesmo andar seguem navegando, o DHCP não caiu globalmente; e o evento 4199 aponta conflito de endereço IPv4 detectado na rede (ex.: IP fixo indevido ou concessão duplicada).',
      ],
      [
        'Há indício forte de conflito de IP ou falha na concessão DHCP naquela VLAN — coletar adaptador ativo, MAC, horário, tabela `arp -a` e o evento 4199 e encaminhar a Redes para auditar escopo/dispositivo conflitante (sem chutar IP fixo).',
        'Quando o cliente detecta outro MAC respondendo pelo IP ofertado pelo DHCP (DAD/ARP), ele recusa o IP, registra 4199 e cai em APIPA; chutar IP fixo só piora conflitos.',
      ],
      [
        'Atribuir temporariamente um IP estático livre no final da faixa do setor (ex.: `.250`) até a equipe de Redes verificar o servidor amanhã.',
        'Endereços altos da sub-rede frequentemente pertencem a impressoras, switches, APs ou reservas de servidores — configurar IP manual sem reserva derruba ativos críticos.',
      ],
    ],
  },
  {
    id: 'ava-relacao-confianca-ad',
    level: 2,
    category: 'Acesso e contas',
    visual: 'n2-ad-kerberos',
    prompt:
      'Um desktop no escritório exibe “Falha na relação de confiança entre esta estação de trabalho e o domínio primário” no logon de rede. Em outro PC do lado o mesmo usuário loga normal. Você tem acesso local e nota que `Test-ComputerSecureChannel` retornou `False`. Como conduzir?',
    correct: 2,
    relatedFlowId: 'confianca_ad',
    answers: [
      [
        'Redefinir a senha do usuário no Active Directory e limpar o Gerenciador de Credenciais, pois o hash do usuário dessincronizou.',
        'A relação de confiança quebrada é entre a conta de MÁQUINA (`COMPUTER$`) e o domínio — não tem nenhuma relação com a senha do usuário.',
      ],
      [
        'Remover imediatamente a estação do domínio para um Workgroup e reingressar usando qualquer conta corporativa sem checar conta local/LAPS.',
        'Tirar do domínio sem validar primeiro uma conta local ativa (ou LAPS), alcance DNS ao DC e integridade do objeto no AD pode trancar completamente a máquina.',
      ],
      [
        'Validar conectividade/DNS com o domínio, confirmar conta local/LAPS e objeto da máquina ativo no AD e executar reparo autorizado (`Test-ComputerSecureChannel -Repair` com credencial delegada ou encaminhar ao N2/AD com nome do host e evidência).',
        'Reparar o canal seguro (`Reset-ComputerMachinePassword` / `-Repair`) restaura a senha da conta da máquina sem precisar remover do domínio nem perder o perfil do usuário.',
      ],
    ],
  },
  {
    id: 'ava-ssd-alerta-critico',
    level: 2,
    category: 'Equipamentos',
    prompt:
      'Um notebook ainda inicia o Windows, mas apresenta congelamentos de 30 segundos, eventos `Event ID 7` (`bad block` / `disk`) no log System e status `Warning / Predictive Failure` no `Get-PhysicalDisk`. O usuário pede para “passar um reparo de disco para aguentar até sexta”. Qual é a decisão correta?',
    correct: 0,
    relatedFlowId: 'disco',
    answers: [
      [
        'Interromper o uso produtivo imediatamente, priorizar cópia/backup dos dados críticos do usuário (sem estressar o disco com varreduras pesadas) e abrir substituição preventiva do SSD com as evidências coletadas.',
        'Com `bad block` + `Predictive Failure`, a falha física já está em curso; cada hora de uso ou teste pesado aumenta a chance de parada total e perda de dados.',
      ],
      [
        'Executar `chkdsk C: /f /r` durante a madrugada para isolar os blocos defeituosos e manter o equipamento operando até a janela de sexta.',
        'O parâmetro `/r` força leitura/gravação exaustiva em toda a superfície do disco, frequentemente acelerando a morte definitiva de SSDs/HDs em falha preditiva.',
      ],
      [
        'Atualizar o firmware do SSD e rodar `DISM /RestoreHealth` primeiro, pois alertas `Warning` sem tela azul costumam ser falso positivo de driver.',
        'Atualizar firmware de um disco já apresentando erros físicos de leitura/SMART coloca os dados em risco extremo antes de garantir backup.',
      ],
    ],
  },
  {
    id: 'ava-bitlocker-firmware',
    level: 2,
    category: 'Acesso e contas',
    visual: 'win-bitlocker',
    prompt:
      'Após uma atualização automática de BIOS/UEFI, um notebook corporativo parou na tela azul do BitLocker pedindo a chave de recuperação de 48 dígitos. O usuário lembra que “o antigo técnico desativava o Secure Boot na BIOS quando isso acontecia”. Como agir?',
    correct: 1,
    relatedFlowId: 'bitlocker',
    answers: [
      [
        'Entrar na BIOS, alternar Secure Boot e limpar o TPM (`Clear TPM`) para restaurar o estado anterior à atualização e subir sem a chave.',
        'Limpar o TPM (`Clear TPM`) destrói as chaves seladas no chip e garante que o BitLocker exija a chave de recuperação permanentemente (além de quebrar chaves do Windows Hello/Entra).',
      ],
      [
        'Não alterar configurações de TPM/Secure Boot por tentativa e erro; confirmar desconexão de USB/docks, validar a identidade do titular, coletar os 8 primeiros dígitos do ID da chave e solicitar a chave oficial custodiada no AD/Entra ID/Intune.',
        'Atualizações de firmware alteram as medições PCR do TPM e disparam o BitLocker por proteção legítima — inserir a chave oficial libera o disco intacto sem perda de dados.',
      ],
      [
        'Iniciar pelo pendrive de recuperação WinRE e executar `bootrec /fixboot` para remover o prompt do BitLocker do setor de inicialização.',
        'O volume inteiro está criptografado pelo BitLocker; comandos de reparo de boot não removem criptografia nem destravam o disco sem a chave de 48 dígitos.',
      ],
    ],
  },
  {
    id: 'ava-relogio-kerberos-ntp',
    level: 2,
    category: 'Sistema',
    visual: 'cmd-w32tm',
    prompt:
      'Uma estação no domínio ficou com o relógio 11 minutos atrasado após falta de energia. Agora o usuário falha ao abrir pastas SMB, SSO do M365 e sites internos HTTPS, embora a senha esteja certa. Qual é a relação técnica e a primeira correção?',
    correct: 0,
    relatedFlowId: 'kerberos_ntlm',
    answers: [
      [
        'O protocolo Kerberos rejeita tickets com desvio superior a 5 minutos (`KRB_AP_ERR_SKEW`) e validações TLS falham fora da janela — checar `w32tm /query /status`, corrigir fuso/hora com a hierarquia NTP do domínio (`NT5DS`) e investigar bateria CMOS se voltar a atrasar.',
        'Sincronizar o relógio com o controlador de domínio corrige simultaneamente Kerberos, SSO e HTTPS; se o atraso se repete após desligar da tomada, a pilha CR2032 precisa ser trocada.',
      ],
      [
        'Forçar `gpupdate /force` e limpar o cache Kerberos com `klist purge` resolve o SSO mesmo mantendo o relógio 11 minutos atrasado.',
        'Mesmo renovando tickets com `klist purge`, o KDC continuará rejeitando a autenticação enquanto a diferença de horário ultrapassar a tolerância de 5 minutos.',
      ],
      [
        'Configurar manualmente um servidor NTP público externo (`pool.ntp.org`) em vez da hierarquia do domínio (`NT5DS`) para evitar depender do PDC Emulator.',
        'Em estações no Active Directory, o padrão é sincronizar pela hierarquia do domínio (`NT5DS`) para permanecer alinhado ao PDC Emulator — fontes externas podem divergir do domínio.',
      ],
    ],
  },
  {
    id: 'ava-mac-aleatorio-win11',
    level: 2,
    category: 'Rede e VPN',
    prompt:
      'Um notebook Windows 11 recém-entregue não conecta no Wi-Fi corporativo que aplica controle de acesso por endereço MAC (NAC). Ao rodar `getmac /v`, o adaptador Wi-Fi exibe `02-1A-2B-3C-4D-5E`. Qual detalhe técnico denuncia a causa?',
    correct: 1,
    relatedFlowId: 'macnac',
    answers: [
      [
        'O prefixo `02` indica endereço Multicast de rede, provando que o driver da placa Wi-Fi corrompeu o endereço de fábrica.',
        'Endereços Multicast têm o bit menos significativo do primeiro octeto = 1 (números ímpares como `01`, `03`); `02` tem o 2º bit = 1 (Locally Administered / aleatório) e é Unicast.',
      ],
      [
        'O primeiro octeto `02` (assim como `x2`, `x6`, `xA`, `xE`) identifica um MAC localmente administrado — ou seja, “Endereços de hardware aleatórios” está ativo no Windows 11, ocultando o MAC de fábrica cadastrado no NAC.',
        'Desativar “Endereços de hardware aleatórios” para o SSID corporativo faz a placa apresentar o MAC universal (OUI de fábrica) esperado pelo filtro/NAC.',
      ],
      [
        'O adaptador Wi-Fi está operando em 2,4 GHz em vez de 5 GHz, gerando um MAC secundário bloqueado pelo controlador wireless.',
        'A banda de frequência (2,4 vs. 5 GHz) não altera o bit localmente administrado do MAC; isso é comportamento explícito da privacidade de MAC aleatório.',
      ],
    ],
  },
  {
    id: 'ava-dsregcmd-prt-ausente',
    level: 2,
    category: 'Acesso e contas',
    visual: 'cmd-net-dsreg',
    prompt:
      'Teams, OneDrive e Outlook entraram em loop de autenticação simultaneamente em um notebook corporativo. Você rodou `dsregcmd /status` na sessão do próprio usuário e obteve o trecho abaixo. Qual é o diagnóstico exato?',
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
             EnterprisePrt : NO`,
    correct: 2,
    relatedFlowId: 'entra_hibrido',
    answers: [
      [
        'O equipamento perdeu o ingresso híbrido no Entra ID (`Hybrid Join`) e precisa ser removido do domínio AD e reingressado.',
        '`AzureAdJoined : YES` e `DomainJoined : YES` confirmam que o dispositivo está ingressado de forma híbrida; o defeito não está no ingresso do dispositivo.',
      ],
      [
        'O problema é causado por rodar `dsregcmd /status` sem elevar como Administrador, o que oculta o valor real de `AzureAdPrt`.',
        'Pelo contrário: `AzureAdPrt` só aparece corretamente quando rodado na sessão padrão do próprio usuário (em prompt elevado com outra conta ele não reflete o PRT do usuário).',
      ],
      [
        'O dispositivo está em Hybrid Join válido, mas a sessão do usuário está sem Primary Refresh Token (`AzureAdPrt : NO`) — checar hora/conectividade/WAM, seção `Diagnostic Data`, “Corrigir agora” em Contas de Trabalho e escalar com o log completo se persistir.',
        'Sem PRT, nenhum app Microsoft 365 consegue renovar SSO silenciosamente; analisar `Diagnostic Data` e erros do broker WAM (ex.: 80090016/TPM) direciona o reparo certo.',
      ],
    ],
  },
  {
    id: 'ava-tnc-rdp-porta-bloqueada',
    level: 2,
    category: 'Rede e VPN',
    visual: 'cmd-tnc',
    prompt:
      'Pela VPN corporativa, o usuário não consegue abrir RDP (`mstsc`) em `srv-fin02.empresa.local`. Como o ping responde, o time do aplicativo afirma que “a rede está perfeita e o cliente RDP do Windows está quebrado”. Analise a evidência:',
    snippet: `PS C:\\> Test-NetConnection -ComputerName srv-fin02.empresa.local -Port 3389

ComputerName     : srv-fin02.empresa.local
RemoteAddress    : 10.40.2.18
RemotePort       : 3389
InterfaceAlias   : FortiSSL
PingSucceeded    : True
TcpTestSucceeded : False`,
    correct: 0,
    relatedFlowId: 'firewall_nat',
    answers: [
      [
        'DNS (`10.40.2.18`), túnel VPN (`FortiSSL`) e alcance ICMP (`PingSucceeded : True`) estão funcionando, mas o handshake TCP na porta 3389 falhou — escalar para Redes/Servidores checar regra ACL da VPN, firewall local do servidor ou serviço `TermService`.',
        'A saída prova que não é DNS, não é rota da VPN nem defeito do `mstsc`: o bloqueio ou serviço parado está exatamente na porta TCP 3389.',
      ],
      [
        'A falha em `TcpTestSucceeded : False` comprova que o DNS corporativo devolveu o IP errado para `srv-fin02.empresa.local`.',
        'Se o host respondeu ao ping em `10.40.2.18`, o DNS resolveu um endereço ativo; só restaria confirmar se o IP confere com o inventário, mas o bloqueio exibido é TCP 3389.',
      ],
      [
        'O adaptador `FortiSSL` está bloqueando pacotes ICMP e TCP ao mesmo tempo, exigindo reinstalar o cliente de VPN no notebook.',
        'Repare que `PingSucceeded` deu `True` justamente pela interface `FortiSSL` — o túnel está subindo e roteando tráfego normalmente.',
      ],
    ],
  },
  {
    id: 'ava-get-physicaldisk-predictive',
    level: 2,
    category: 'Equipamentos',
    prompt:
      'Sem nenhuma tela azul nem alerta pop-up do Windows, uma estação apresenta travamentos aleatórios de alguns segundos. Você executou `Get-PhysicalDisk` no PowerShell e encontrou este retorno. Como agir?',
    snippet: `PS C:\\> Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus

FriendlyName            MediaType HealthStatus OperationalStatus
------------            --------- ------------ -----------------
NVMe KBG40ZNS512G KIOX  SSD       Warning      Predictive Failure`,
    correct: 2,
    relatedFlowId: 'n2_gargalo_io',
    answers: [
      [
        'Executar otimização/TRIM completo e `chkdsk /f /r` no volume `C:` para remanejar os blocos defeituosos da flash NAND e limpar o aviso.',
        'Forçar `chkdsk /r` em um SSD NVMe já marcando `Predictive Failure` sobrecarrega a controladora e aumenta o risco de perda súbita de dados.',
      ],
      [
        'Apenas monitorar por mais 30 dias porque `HealthStatus` ainda está em `Warning` e não em `Unhealthy`, liberando a máquina para uso normal.',
        '`Predictive Failure` é o alerta SMART de falha física iminente — esperar virar `Unhealthy` geralmente significa perder o acesso ao disco de repente.',
      ],
      [
        'Tratar como falha física iminente: registrar modelo/serial/patrimônio e o retorno do comando, garantir backup imediato dos dados do usuário e abrir substituição preventiva do SSD.',
        'Agir preventivamente no `Predictive Failure` transforma uma potencial perda catastrófica de dados em uma troca programada sem prejuízo.',
      ],
    ],
  },
  {
    id: 'ava-get-winevent-app-crash',
    level: 2,
    category: 'Aplicativos',
    visual: 'n2-resmon-minidump',
    prompt:
      'O Excel fecha abruptamente sempre que o usuário abre planilhas financeiras. Você consultou o log `Application` com `Get-WinEvent` e encontrou o evento abaixo repetido nos horários exatos das quedas. Qual é a análise mais precisa?',
    snippet: `PS C:\\> Get-WinEvent -LogName Application -MaxEvents 1 | Format-List Id,ProviderName,Message
Id           : 1000
ProviderName : Application Error
Message      : Nome do aplicativo com falha: EXCEL.EXE, versão: 16.0.17928.20114
               Nome do módulo com falha: ERPAddin_x64.dll, código de exceção: 0xc0000005`,
    correct: 1,
    relatedFlowId: 'n2_eventviewer',
    answers: [
      [
        'O código `0xc0000005` (`Access Violation`) indica obrigatoriamente defeito físico nos pentes de memória RAM do computador.',
        'Embora RAM defeituosa possa gerar exceções aleatórias em vários processos, falhas repetidas exatamente na mesma DLL de suplemento (`ERPAddin_x64.dll`) apontam bug/incompatibilidade daquela DLL.',
      ],
      [
        'O Event ID 1000 isolou o módulo culpado (`ERPAddin_x64.dll`): validar estabilidade em `excel /safe`, desabilitar/testar o suplemento do ERP e escalar ao time de Aplicativos com o evento completo e versão do Office/DLL.',
        'Ler o “Nome do módulo com falha” no Event ID 1000 evita reinstalar o Office ou formatar o PC quando a raiz é um conector/add-in incompatível com a build atual do Excel.',
      ],
      [
        'Executar Reparo Online completo do Microsoft 365 para substituir o binário `ERPAddin_x64.dll` corrompido.',
        'O Reparo do Office restaura apenas binários oficiais da Microsoft; ele não atualiza nem substitui DLLs de suplementos de terceiros como um conector de ERP.',
      ],
    ],
  },
  {
    id: 'ava-whoami-groups-pasta-smb',
    level: 2,
    category: 'Acesso e contas',
    visual: 'n2-ad-kerberos',
    prompt:
      'A equipe de Acessos confirmou há 10 minutos que incluiu o usuário no grupo `CORP\\GG_Financeiro_Escrita`, mas ele continua recebendo “Acesso negado” ao salvar em `\\\\srv-arq\\Financeiro`. Observe a saída de `whoami /groups`:',
    snippet: `C:\\> whoami /groups | findstr /i Financeiro
CORP\\GG_Financeiro_Leitura   Alias   S-1-5-21-...-4102   Grupo habilitado`,
    correct: 0,
    relatedFlowId: 'replicacao_dc',
    answers: [
      [
        'O token Kerberos da sessão atual ainda não contém o novo grupo — orientar o usuário a salvar arquivos, fazer logoff e novo logon conectado à rede/VPN e revalidar `whoami /groups` (e se seguir ausente, checar replicação entre DCs).',
        'A lista de grupos (PAC) no token do Windows é montada no logon; adicionar um grupo no AD não atualiza sessões já abertas até novo logon ou renovação completa de ticket/sessão.',
      ],
      [
        'Desmapear a unidade `F:` com `net use F: /delete` e mapear novamente, pois isso força o Windows a recriar o token Kerberos do usuário.',
        'Remapear a letra de unidade reutiliza o mesmo token de acesso já presente na sessão do Windows; o novo grupo continua fora do token até um novo logon.',
      ],
      [
        'Executar `gpupdate /force` para baixar a nova filiação de grupo do Active Directory imediatamente.',
        '`gpupdate /force` reaplica Diretivas de Grupo (GPOs), mas não renova os SIDs de grupos de segurança dentro do token de sessão do usuário.',
      ],
    ],
  },
  {
    id: 'ava-gpresult-gpo-nao-aplicada',
    level: 2,
    category: 'Sistema',
    visual: 'cmd-gpupdate',
    prompt:
      'Uma colaboradora mudou de setor (Operações → Comercial) em regime remoto, mas os mapeamentos de pasta e políticas do Comercial não aplicaram. Analise o trecho de `gpresult /r` coletado na estação:',
    snippet: `C:\\> gpresult /r
CONFIGURAÇÕES DO USUÁRIO
    CN=Ana Souza,OU=Operacoes,OU=Usuarios,DC=empresa,DC=local
    Última hora em que a Diretiva de Grupo foi aplicada: 24/10/2026 às 09:12:04
    A Diretiva de Grupo foi aplicada de: (não disponível — controlador inacessível)
    Objetos de Diretiva de Grupo Aplicados:
        GPO_Padrao_Estacoes`,
    correct: 2,
    relatedFlowId: 'gpo_conflito',
    answers: [
      [
        'Rodar `gpupdate /force` sem VPN já corrige porque o Windows sincroniza GPOs automaticamente pelo Entra ID na internet.',
        'GPOs tradicionais do Active Directory exigem alcance ao SYSVOL (porta 445) de um Controlador de Domínio pela LAN ou VPN; além disso, a conta ainda está na OU antiga.',
      ],
      [
        'A linha `GPO_Padrao_Estacoes` comprova que a GPO do Comercial entrou em conflito de precedência e foi sobrescrita.',
        'Ela nem foi listada ou filtrada — existem dois bloqueios anteriores claros na saída: DC inacessível e conta ainda posicionada em `OU=Operacoes`.',
      ],
      [
        'A saída revela dois fatos objetivos: a estação está sem alcance ao Controlador de Domínio (precisa de VPN ativa) E a conta ainda consta em `OU=Operacoes` — encaminhar ao AD para mover a conta para `OU=Comercial` e depois rodar `gpupdate /force` com VPN.',
        'Cruzar o Distinguished Name (`OU=Operacoes`) com o status do controlador no `gpresult /r` fecha a causa raiz em uma única leitura.',
      ],
    ],
  },
  {
    id: 'ava-fila-compartilhada-followme',
    level: 2,
    category: 'Impressão',
    prompt:
      'Na fila corporativa de impressão segura com crachá (Pull Print / Follow-Me), três usuários diferentes do 4º andar autenticam no leitor da multifuncional, mas nenhum documento enviado aparece na tela para liberação. Um deles pede para você reiniciar o Spooler do servidor compartilhado. Como proceder?',
    correct: 2,
    relatedFlowId: 'liberacao',
    answers: [
      [
        'Reiniciar o serviço Spooler no servidor de impressão imediatamente para destravar a sincronização do crachá.',
        'Reiniciar o Spooler de um servidor compartilhado sem janela ou análise derruba a impressão da empresa inteira e pode cancelar trabalhos pendentes de dezenas de pessoas.',
      ],
      [
        'Configurar uma porta TCP/IP direta do PC dos três usuários para o IP da multifuncional, contornando a fila Pull Print até normalizar.',
        'Contornar a fila segura quebra confidencialidade de documentos impressos, auditoria e controle de bilhetagem corporativa.',
      ],
      [
        'Verificar se os jobs saem do spooler local das estações (sem cancelar jobs de terceiros), testar liberação em outra multifuncional de outro andar para isolar equipamento vs. serviço Pull Print e escalar ao time de Impressão com servidor, fila, patrimônio e horários.',
        'Testar outro equipamento separa falha no terminal/leitor do 4º andar de indisponibilidade do servidor Pull Print, sem impactar filas compartilhadas.',
      ],
    ],
  },
  {
    id: 'ava-reuniao-vpn-video-trava',
    level: 2,
    category: 'Áudio e vídeo',
    prompt:
      'Em reuniões do Teams em home office, áudio e vídeo congelam sempre que a VPN corporativa está ligada; ao desconectar a VPN na mesma rede doméstica, a chamada fica cristalina. O usuário quer trocar headset e webcam. Qual é a análise correta de rede/colaboração?',
    correct: 1,
    relatedFlowId: 'teams_corporativo',
    answers: [
      [
        'O antivírus local reduz a prioridade USB da webcam e do headset sempre que detecta o adaptador da VPN ativo.',
        'A VPN não altera prioridade elétrica de dispositivos USB; a degradação vem do encapsulamento e caminho de rede do tráfego de mídia.',
      ],
      [
        'O tráfego de mídia em tempo real do Teams (UDP 3478–3481) provavelmente está sendo forçado por dentro da VPN full-tunnel (ou caindo em TCP com alto RTT/perda) — coletar “Integridade da chamada” e latência com/sem VPN e escalar para Redes avaliar split-tunneling de mídia M365.',
        'A recomendação oficial para Microsoft 365 é rotear blocos de mídia do Teams (Optimize category) fora da VPN/inspeção SSL; comparar métricas com e sem VPN fornece a prova objetiva.',
      ],
      [
        'Orientar o usuário a manter a VPN desligada durante o expediente inteiro para evitar travamentos no Teams.',
        'Desligar a VPN bloqueia sistemas internos e viola políticas de acesso seguro; a solução correta é otimização de split-tunnel/QoS pela equipe de Redes.',
      ],
    ],
  },
  {
    id: 'ava-hw-placa-mae-cmos-bitlocker',
    level: 2,
    category: 'Equipamentos',
    visual: 'hw-motherboard-map',
    prompt:
      'Consulte o mapa da placa-mãe. Um desktop com BitLocker e ingresso no AD zera data e hora toda vez que falta energia, quebrando Kerberos e HTTPS. Antes de trocar a pilha CMOS (`CR2032`), qual precaução crítica o técnico precisa validar?',
    correct: 0,
    relatedFlowId: 'bitlocker',
    answers: [
      [
        'Confirmar antecipadamente que a chave de recuperação de 48 dígitos do BitLocker está custodiada no AD/Entra ID (ou suspensa de forma autorizada) e anotar ajustes críticos da BIOS (modo SATA/AHCI, Secure Boot, TPM) antes de retirar a CR2032.',
        'Remover a pilha CMOS reseta as variáveis da BIOS/UEFI para o padrão de fábrica, o que pode alterar o estado de Secure Boot/TPM e acionar a tela de recuperação do BitLocker no próximo boot.',
      ],
      [
        'Realizar a troca da pilha CR2032 com o computador conectado na tomada em modo Suspensão para que a placa-mãe não perca as chaves do TPM.',
        'Nunca abra um desktop nem toque na placa-mãe energizada — além do risco de curto-circuito fatal, a placa precisa estar totalmente desenergizada com proteção ESD.',
      ],
      [
        'Nenhuma precaução extra é necessária, pois a pilha CR2032 mantém apenas o relógio do Windows e nunca interfere em Secure Boot ou BitLocker.',
        'A CR2032 alimenta o RTC e a NVRAM/CMOS de ajustes da BIOS; perdê-los frequentemente altera parâmetros monitorados pelo BitLocker.',
      ],
    ],
  },
  {
    id: 'ava-postura-engenharia-social-mfa',
    level: 2,
    category: 'Postura e segurança',
    prompt:
      'Um chamador liga de um número de celular pessoal afirmando ser o diretor financeiro no aeroporto, cita nomes reais de colegas do setor e exige reset imediato de MFA + senha temporária por mensagem “em 2 minutos antes da reunião do conselho”. Qual é a conduta obrigatória?',
    correct: 2,
    relatedFlowId: 'acesso_condicional',
    answers: [
      [
        'Fazer o reset porque ele confirmou nomes de colegas e o cargo exato, mas enviar a senha apenas por SMS em vez de WhatsApp.',
        'Nomes de colegas e cargos são fáceis de obter publicamente (LinkedIn/OSINT), e SMS em número não cadastrado não prova identidade.',
      ],
      [
        'Redefinir somente o método de MFA sem alterar a senha, reduzindo o impacto caso a solicitação seja fraudulenta.',
        'Resetar o MFA de uma conta executiva cujo usuário/senha o atacante já obteve (phishing) é exatamente o último passo que falta para o sequestro completo da conta.',
      ],
      [
        'Não executar o reset nem enviar credenciais por canal não oficial; aplicar rigorosamente o protocolo formal de verificação de identidade (retorno em contato corporativo pré-cadastrado / validação por vídeo com gestor/RH conforme norma) e reportar a tentativa ao SOC.',
        'Senso de urgência extrema, autoridade executiva e canal externo formam o roteiro clássico de engenharia social para tomada de contas privilegiadas.',
      ],
    ],
  },
  {
    id: 'ava-kerberos-spn-ip-vs-fqdn',
    level: 2,
    category: 'Acesso e contas',
    visual: 'n2-ad-kerberos',
    prompt:
      'Uma estação no domínio abre a pasta `\\\\srv-arq01.empresa.local\\Projetos` perfeitamente sem pedir senha, mas ao tentar abrir exatamente o mesmo servidor pelo IP (`\\\\10.30.1.25\\Projetos`) o acesso é recusado com erro de autenticação. Por quê?',
    snippet: `C:\\> klist
Ticket em cache #0:
  Cliente: joao.silva @ EMPRESA.LOCAL
  Servidor: krbtgt/EMPRESA.LOCAL @ EMPRESA.LOCAL
  Ticket em cache #1:
  Servidor: cifs/srv-arq01.empresa.local @ EMPRESA.LOCAL`,
    correct: 1,
    relatedFlowId: 'kerberos_ntlm',
    answers: [
      [
        'O servidor de arquivos bloqueou a porta TCP 445 para conexões via IP, permitindo SMB apenas via porta 139 por nome.',
        'Tanto o acesso por IP quanto por FQDN usam a mesma porta TCP 445 (SMB); a diferença está no protocolo de autenticação negociado.',
      ],
      [
        'A autenticação Kerberos exige um SPN associado ao nome (FQDN `cifs/srv-arq01.empresa.local`); acessar por IP numérico obriga fallback para NTLM, que em ambientes seguros costuma estar restrito ou bloqueado por GPO.',
        'Esse é um cenário clássico N2: manter atalhos, mapeamentos e sistemas sempre apontando para o FQDN (ou corrigir SPN em caso de CNAME) preserva Kerberos e evita bloqueio de NTLM.',
      ],
      [
        'O relógio do servidor `srv-arq01` está mais de 5 minutos diferente da estação, bloqueando apenas conexões por IP.',
        'Desvio de relógio quebraria justamente o Kerberos (pelo FQDN), não o acesso por IP.',
      ],
    ],
  },
  {
    id: 'ava-intune-acesso-condicional-aadsts53000',
    level: 2,
    category: 'Acesso e contas',
    visual: 'n2-intune-compliance',
    prompt:
      'Um colaborador recebe bloqueio ao abrir Outlook e Teams com código `AADSTS53000` (“Seu dispositivo precisa estar em conformidade para acessar este recurso”). O usuário pede para colocá-lo em uma exceção de Acesso Condicional. Qual é o procedimento técnico correto?',
    correct: 0,
    relatedFlowId: 'intune_conformidade',
    answers: [
      [
        'Não abrir exceção cega de segurança: abrir o Portal da Empresa (e `dsregcmd /status`) para ver qual requisito ficou “Não conforme” (ex.: BitLocker suspenso, Defender desatualizado ou build atrasada do Windows), corrigir o requisito e forçar sincronização MDM.',
        'Tratar a causa da não conformidade restaura o acesso mantendo a proteção Zero Trust exigida pelo Acesso Condicional.',
      ],
      [
        'Limpar o cache do navegador e executar `ipconfig /flushdns`, pois `AADSTS53000` indica redirecionamento quebrado do portal do Entra ID.',
        '`AADSTS53000` é uma avaliação explícita de política de Acesso Condicional exigindo dispositivo marcado como `Compliant` no Intune.',
      ],
      [
        'Desingressar o equipamento do Entra ID (`dsregcmd /leave`) imediatamente para recomeçar o registro do zero.',
        'Executar `/leave` sem diagnóstico prévio quebra o vínculo MDM/Entra e pode exigir reativação administrativa longa quando bastava retomar o BitLocker ou aplicar um update pendente.',
      ],
    ],
  },
  {
    id: 'ava-mtu-fragmentacao-vpn',
    level: 2,
    category: 'Rede e VPN',
    prompt:
      'Usuários de uma filial em túnel VPN/PPPoE conseguem pingar o servidor ERP `10.20.0.10` e abrir a tela de login, mas toda consulta grande ou envio de anexo trava eternamente até dar timeout. Veja o teste executado na estação:',
    snippet: `C:\\> ping 10.20.0.10 -n 2
Resposta de 10.20.0.10: bytes=32 tempo=24ms TTL=125

C:\\> ping 10.20.0.10 -f -l 1400 -n 2
O pacote precisa ser fragmentado, mas a desfragmentação está ativa.
Esgotado o tempo limite do pedido.`,
    correct: 2,
    relatedFlowId: 'mtu_fragmentacao',
    answers: [
      [
        'O servidor ERP bloqueou pacotes ICMP grandes por segurança, portanto o teste `-f -l 1400` não tem relação com o travamento de anexos HTTPS.',
        'Pacotes pequenos passam enquanto payloads maiores travam justamente quando há limite reduzido de MTU no túnel VPN/PPPoE somado a Path MTU Discovery (PMTUD) bloqueado.',
      ],
      [
        'A placa Ethernet da estação negociou em 100 Mbps Half-Duplex, impedindo pacotes acima de 1000 bytes.',
        'A velocidade do enlace Ethernet (100 Mbps vs. 1 Gbps) usa o mesmo MTU padrão de 1500 bytes; o limite menor aqui vem do overhead de encapsulamento do túnel/PPPoE.',
      ],
      [
        'Há problema de MTU / fragmentação (Path MTU blackhole) no enlace VPN/PPPoE — descobrir o maior payload sem fragmentação (ex.: `-f -l 1360` até passar), comparar em outra rede e escalar a Redes para ajustar MSS clamping / MTU do túnel.',
        'Testar com `-f -l <tamanho>` comprova exatamente onde os pacotes grandes são descartados, permitindo à equipe de Redes ajustar MSS clamping/MTU sem gambiarras locais.',
      ],
    ],
  },
  {
    id: 'ava-nac-8021x-vlan-quarentena',
    level: 2,
    category: 'Rede e VPN',
    visual: 'n2-network-osi-vlan',
    prompt:
      'Um notebook corporativo recém-formatado conectado na porta Ethernet do escritório sobe link físico normal, mas recebe IP `172.30.99.45` (diferente da faixa `10.20.4.x` do setor) e não acessa o domínio nem o ERP, abrindo apenas uma página de aviso de postura. O que está acontecendo?',
    correct: 1,
    relatedFlowId: 'nac8021x',
    answers: [
      [
        'A estação caiu em IP APIPA por falta de resposta do servidor DHCP da filial.',
        'APIPA usa a faixa `169.254.0.0/16` sem gateway; `172.30.99.45` com página de postura é uma concessão ativa de VLAN de remediação/quarentena.',
      ],
      [
        'A porta do switch aplicou 802.1X / NAC e moveu a estação para uma VLAN de quarentena/remediação — verificar serviço `dot3svc`, configuração 802.1X, certificado de computador (`certlm.msc`) e agente de postura antes de acionar Redes/Segurança.',
        'Em redes com NAC/802.1X, máquinas sem certificado de máquina válido, sem agente EDR ou sem suplicante `dot3svc` ativo recebem propositalmente uma VLAN isolada.',
      ],
      [
        'O cabo de rede está crimpado fora do padrão T568B, fazendo o switch negociar uma sub-rede secundária de contingência.',
        'Cabeamento mal crimpado afeta camada física (link/velocidade/perda), nunca atribui uma VLAN de postura com endereço `172.30.99.x`.',
      ],
    ],
  },
  {
    id: 'ava-linux-inodes-100',
    level: 2,
    category: 'Sistema',
    visual: 'n2-linux-network',
    prompt:
      'Uma estação/servidor Ubuntu apresenta erro `No space left on device` ao atualizar pacotes e salvar logs, mas o técnico viu que ainda há 42% de espaço livre em `df -h`. Ao rodar `df -i`, aparece o retorno abaixo. Qual é a causa raiz?',
    snippet: `$ df -h /
Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p2  100G   55G   40G  58% /

$ df -i /
Filesystem       Inodes   IUsed IFree IUse% Mounted on
/dev/nvme0n1p2  6553600 6553600     0  100% /`,
    correct: 0,
    relatedFlowId: 'linux_disco',
    answers: [
      [
        'Os inodes da partição `/` chegaram a 100% (excesso de milhões de arquivos minúsculos, como sessões/spool/cache) — localizar os diretórios com maior contagem de arquivos antes de limpar com segurança, em vez de apagar um único arquivo grande.',
        'Em sistemas de arquivos Linux (ext4), cada arquivo consome um inode; esgotar os 6,5 milhões de inodes gera `No space left on device` mesmo com 40 GB livres — apagar um arquivo de 10 GB só libera 1 inode!',
      ],
      [
        'A partição `/` foi montada em modo somente leitura (`ro`) após falha de disco, exigindo apenas executar `mount -o remount,rw /`.',
        'A tabela `df -i` mostra explicitamente `IFree = 0` (`IUse% = 100%`), confirmando esgotamento real de inodes.',
      ],
      [
        'O espaço reservado de 5% do ext4 para o usuário `root` esgotou, bastando apagar o maior arquivo `.iso` ou `.log` em `/var` para resolver.',
        'Apagar um único arquivo grande libera gigabytes no `df -h`, mas libera apenas 1 inode no `df -i`, mantendo o sistema travado.',
      ],
    ],
  },
  {
    id: 'ava-linux-systemd-cups-diag',
    level: 2,
    category: 'Sistema',
    visual: 'n2-linux-systemd',
    prompt:
      'Em uma estação Linux corporativa, a impressão parou e `systemctl --failed` listou `cups.service` em estado `failed`. Qual sequência técnica segura diagnostica a causa raiz sem abrir brechas?',
    snippet: `$ systemctl --failed
  UNIT         LOAD   ACTIVE SUB    DESCRIPTION
● cups.service loaded failed failed CUPS Scheduler`,
    correct: 2,
    relatedFlowId: 'linux_servicos',
    answers: [
      [
        'Executar `sudo chmod -R 777 /etc/cups /var/spool/cups` e reiniciar a estação para eliminar qualquer bloqueio de permissão.',
        'Aplicar `chmod 777` em `/etc/cups` cria falha severa de segurança e costuma fazer o próprio daemon CUPS recusar iniciar por insegurança nas permissões.',
      ],
      [
        'Remover todos os arquivos de `/etc/cups` e reinstalar o pacote `cups` às cegas antes de olhar os logs.',
        'Apagar `/etc/cups` destrói filas, PPDs e políticas corporativas configuradas quando os logs podem apontar uma linha simples de erro ou porta ocupada.',
      ],
      [
        'Inspecionar `systemctl status cups --no-pager` e `journalctl -u cups -n 50 --no-pager` para ler o erro exato (configuração, permissão mínima, disco cheio ou porta 631 ocupada) antes de corrigir e validar com `lpstat -p -d`.',
        'Ler `status` + `journalctl` no systemd identifica a causa exata em segundos e evita intervenções destrutivas ou tentativas no escuro.',
      ],
    ],
  },
  {
    id: 'ava-bsod-whea-minidump',
    level: 2,
    category: 'Equipamentos',
    visual: 'n2-vendor-bios-epsa',
    prompt:
      'Uma estação apresenta telas azuis recorrentes com código `WHEA_UNCORRECTABLE_ERROR`, Event ID `1001` (`BugCheck`) no log System e 3 arquivos recentes em `C:\\Windows\\Minidump`. O usuário sugere formatar o Windows hoje mesmo. Qual é a condução N2 correta?',
    correct: 1,
    relatedFlowId: 'n2_bsod_dump',
    answers: [
      [
        'Formatar imediatamente a estação mantendo os arquivos fora do backup, pois `WHEA_UNCORRECTABLE_ERROR` quase sempre vem de corrupção de registro do Windows.',
        '`WHEA` (Windows Hardware Error Architecture) sinaliza erro fatal de hardware reportado pela CPU/barramento/SSD/memória/BIOS — formatar raramente resolve e ainda apaga os minidumps.',
      ],
      [
        'Garantir backup dos dados do usuário, preservar os arquivos de `C:\\Windows\\Minidump` e eventos `BugCheck`/`WHEA-Logger`, rodar o diagnóstico embarcado UEFI do fabricante (ePSA/Lenovo/HP), verificar temperatura/BIOS e encaminhar com o pacote completo.',
        'Preservar os minidumps + eventos WHEA + resultado do diagnóstico embarcado fora do Windows comprova se há defeito físico (SSD NVMe, RAM, placa-mãe) ou bug de firmware/BIOS.',
      ],
      [
        'Desabilitar o registro de minidumps nas Propriedades do Sistema para impedir que a tela azul trave a gravação no SSD.',
        'Desligar a gravação de minidumps não impede telas azuis e remove a principal evidência técnica que o N2/N3 usa para identificar o componente defeituoso.',
      ],
    ],
  },
  {
    id: 'ava-m365-ost-50gb-compartilhada',
    level: 2,
    category: 'Aplicativos',
    visual: 'win-outlook-office',
    prompt:
      'Uma analista recebeu acesso a duas caixas compartilhadas movimentadas. Pelo Outlook Web tudo abre rápido e atualizado, mas no Outlook Clássico ela recebe “O arquivo de dados do Outlook atingiu o tamanho máximo” e para de receber e-mails. Em `%localappdata%\\Microsoft\\Outlook`, o `.ost` está com `49,4 GB`. Qual ajuste ataca a raiz?',
    correct: 0,
    relatedFlowId: 'caixa_compartilhada',
    answers: [
      [
        'Reduzir a janela do Modo Cache (ex.: de “Todos” para 6 ou 12 meses), desmarcar “Baixar pastas compartilhadas” em Mais Configurações › Avançado (para as caixas compartilhadas não incharem o `.ost` principal) e recriar/compactar o `.ost` preservando itens locais.',
        'Por padrão, o Outlook Clássico baixa as caixas compartilhadas automapeadas para dentro do mesmo `.ost` de teto 50 GB da usuária; desligar o cache de pastas compartilhadas e reduzir a janela resolve na raiz.',
      ],
      [
        'Aumentar a cota da caixa postal dela no Exchange Admin Center de 50 GB para 100 GB com licença E3, o que elimina o erro do `.ost` automaticamente.',
        'Mesmo com caixa de 100 GB na nuvem, o teto padrão do arquivo `.ost` local no Outlook Clássico continua sendo 50 GB — sem ajustar o cache local, o erro persiste.',
      ],
      [
        'Remover e conceder novamente a permissão Full Access no Exchange Online porque o automapping corrompeu a delegação.',
        'Como as caixas abrem perfeitamente no Outlook Web, as permissões estão corretas; o gargalo é exclusivamente o tamanho local do `.ost`.',
      ],
    ],
  },
  {
    id: 'ava-infra-switch-poe-telefone',
    level: 2,
    category: 'Rede e VPN',
    visual: 'n2-infra-rack-switch',
    prompt:
      'Um telefone IP PoE na recepção está totalmente apagado (visor morto) conectado à tomada `PT-08`. Você plugou um notebook com o MESMO patch cord na mesma tomada `PT-08` e o notebook subiu link Gigabit e pegou IP normalmente. Um segundo telefone IP sabidamente bom também fica apagado em `PT-08`. O que isso isola?',
    correct: 2,
    relatedFlowId: 'switch_poe',
    answers: [
      [
        'O cabo de rede da parede (`PT-08`) está totalmente rompido nos 4 pares e exige repassagem de cabeamento estruturado.',
        'Como o notebook fechou link Gigabit (que exige os 4 pares intactos) e navegou normal na mesma tomada com o mesmo cabo, o cabeamento de dados está íntegro.',
      ],
      [
        'O servidor PBX/VoIP caiu ou bloqueou o registro SIP daquele ramal na rede.',
        'O telefone IP nem sequer ligou o visor (falta de alimentação elétrica), fase muito anterior a DHCP ou registro no servidor PBX.',
      ],
      [
        'Falta alimentação PoE (802.3af/at) entregue naquela porta do switch (porta sem suporte PoE, PoE desabilitado ou orçamento PoE do switch esgotado) — registrar a tomada `PT-08`, os testes com notebook e 2º aparelho e acionar Infra/Redes.',
        'O teste cruzado (notebook sobe 1 Gbps + 2º telefone PoE fica apagado) isola com precisão a ausência de energia PoE na porta do switch sem condenar cabo nem aparelho.',
      ],
    ],
  },
]
