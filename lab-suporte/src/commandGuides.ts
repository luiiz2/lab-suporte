import type { VisualId } from './visuals/types'

export type CommandShell = 'CMD' | 'PowerShell' | 'Atalho' | 'Bash'
export type CommandPrivilege = 'Padrão' | 'Administrador' | 'Depende da política'

export interface CommandGuide {
  id: string
  shell: CommandShell
  command: string
  inLibrary?: boolean
  privilege: CommandPrivilege
  summary: string
  syntaxParts: [token: string, meaning: string][]
  lookFor: [field: string, meaning: string][]
  normalSample: string
  abnormalSample: string
  pitfalls: string[]
  visual?: VisualId
  relatedFlows?: string[]
  match: RegExp
}

export const commandGuides: CommandGuide[] = [
  {
    id: 'ipconfig-all',
    shell: 'CMD',
    command: 'ipconfig /all',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe configuração detalhada de cada adaptador: IPv4, máscara, gateway, DHCP habilitado, servidores DNS, concessão e MAC físico.',
    syntaxParts: [
      ['ipconfig', 'Utilitário do Windows para consultar a pilha IP local.'],
      ['/all', 'Inclui MAC, status de DHCP, servidor DHCP, sufixo DNS e servidores DNS.'],
    ],
    lookFor: [
      ['DHCP Habilitado', 'Indica se o IP é automático (Sim) ou fixo/estático (Não).'],
      ['Endereço IPv4', 'IP válido da rede interna (evite 169.254.x.x).'],
      ['Gateway Padrão', 'IP do roteador de saída da sub-rede local.'],
      ['Servidores DNS', 'Endereços usados para traduzir nomes em IP (em domínio, costumam apontar para DCs internos).'],
      ['Endereço Físico', 'MAC da interface — útil para filtro MAC/NAC ou reserva DHCP.'],
    ],
    normalSample:
      'Adaptador Ethernet Ethernet:\n   DHCP Habilitado. . . . . . . : Sim\n   Endereço IPv4. . . . . . . . : 10.20.4.85(Preferencial)\n   Gateway Padrão . . . . . . . : 10.20.4.1\n   Servidores DNS . . . . . . . : 10.20.1.10',
    abnormalSample:
      'Adaptador Ethernet Ethernet:\n   Endereço IPv4 de Configuração Automática : 169.254.18.42\n   Gateway Padrão . . . . . . . :',
    pitfalls: [
      'Ignore adaptadores virtuais (VPN, Hyper-V, WSL) ou marcados como “Mídia desconectada”.',
      'Evite colar a saída completa no chamado — registre apenas adaptador, IPv4, gateway e DNS relevantes.',
    ],
    visual: 'cmd-ipconfig',
    relatedFlows: ['rede', 'ip', 'dns'],
    match: /^ipconfig\s+\/all\b/i,
  },
  {
    id: 'ipconfig-flushdns',
    shell: 'CMD',
    command: 'ipconfig /flushdns',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Limpa o cache local de resolução de nomes (DNS) do Windows quando um site ou servidor mudou de IP ou guardou uma falha antiga.',
    syntaxParts: [
      ['ipconfig', 'Utilitário de configuração de rede do Windows.'],
      ['/flushdns', 'Descarta registros DNS em cache na estação para forçar nova consulta ao servidor DNS.'],
    ],
    lookFor: [
      ['Confirmação de liberação', 'Deve informar que o Cache do DNS Resolver foi liberado com êxito.'],
    ],
    normalSample: 'Configuração de IP do Windows\nLiberação do Cache do DNS Resolver bem-sucedida.',
    abnormalSample:
      'Não foi possível liberar o Cache do DNS Resolver: Falha de função durante a execução.\n(Serviço Cliente DNS parado ou restrição local)',
    pitfalls: [
      'Limpar o cache não derruba a conexão ativa, mas também não corrige DNS fora do ar nem falta de gateway.',
      'Após limpar, reteste com nslookup ou recarregando a página com Ctrl + F5.',
    ],
    visual: 'cmd-ipconfig-renew',
    relatedFlows: ['rede', 'dns', 'site'],
    match: /^ipconfig\s+\/flushdns\b/i,
  },
  {
    id: 'ipconfig-displaydns',
    shell: 'CMD',
    command: 'ipconfig /displaydns',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra os nomes que o Windows já tem em cache local (incluindo entradas do arquivo hosts e registros negativos em cache).',
    syntaxParts: [
      ['ipconfig', 'Utilitário de rede do Windows.'],
      ['/displaydns', 'Lista os registros DNS atualmente armazenados na memória do Cliente DNS.'],
    ],
    lookFor: [
      ['Nome do Registro / Registro A', 'Confere para qual IP o Windows está apontando o nome consultado.'],
      ['Tempo de Vida (TTL)', 'Segundos restantes até a entrada expirar.'],
      ['O nome não existe', 'Indica cache negativo retido localmente.'],
    ],
    normalSample:
      'intranet.empresa.local\n   Tipo de Registro . . . : 1 (A)\n   Tempo de Vida . . . . : 412\n   Registro A (Host) . . : 10.20.1.30',
    abnormalSample:
      'intranet.empresa.local\n   O nome não existe. (ou IP antigo que não pertence mais ao servidor)',
    pitfalls: [
      'A lista costuma ser longa; você pode filtrar com ipconfig /displaydns | findstr /i "nome".',
    ],
    visual: 'cmd-ipconfig',
    relatedFlows: ['dns', 'rede'],
    match: /^ipconfig\s+\/displaydns\b/i,
  },
  {
    id: 'ipconfig',
    shell: 'CMD',
    command: 'ipconfig',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Resumo rápido do Endereço IPv4, Máscara de Sub-rede e Gateway Padrão de cada placa de rede ativa.',
    syntaxParts: [
      ['ipconfig', 'Sem parâmetros, mostra apenas o resumo de endereçamento de cada interface.'],
    ],
    lookFor: [
      ['Adaptador ativo', 'Encontre o bloco Wi-Fi ou Ethernet que realmente está em uso.'],
      ['Endereço IPv4', 'Número da máquina na rede (10.x, 172.16-31.x ou 192.168.x em redes internas).'],
      ['Gateway Padrão', 'Precisa estar preenchido para o PC sair da sub-rede local.'],
    ],
    normalSample:
      'Adaptador de Rede sem Fio Wi-Fi:\n   Endereço IPv4. . . . . . . . : 192.168.10.45\n   Máscara de Sub-rede . . . . . : 255.255.255.0\n   Gateway Padrão . . . . . . . : 192.168.10.1',
    abnormalSample:
      'Adaptador Ethernet Ethernet:\n   Estado da mídia. . . . . . . . : mídia desconectada\nou Endereço IPv4: 169.254.x.x sem Gateway Padrão.',
    pitfalls: [
      'Um IP 169.254.x.x (APIPA) parece um número válido para iniciantes, mas significa falha de DHCP.',
      'Se precisar ver DNS, MAC ou se o IP é fixo, rode ipconfig /all.',
    ],
    visual: 'cmd-ipconfig',
    relatedFlows: ['rede', 'ip'],
    match: /^ipconfig$/i,
  },
  {
    id: 'ping',
    shell: 'CMD',
    command: 'ping 192.168.1.1',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Envia pacotes ICMP de teste para confirmar se o computador alcança o destino, medir latência (ms) e detectar perda de pacotes.',
    syntaxParts: [
      ['ping', 'Envia 4 solicitações de eco ICMP por padrão.'],
      ['192.168.1.1', 'IP ou nome do destino (troque pelo gateway, impressora ou servidor autorizado).'],
      ['-n 10', 'Opcional: envia 10 pacotes em vez de 4 para flagrar oscilações e perdas.'],
    ],
    lookFor: [
      ['IP que respondeu', 'A linha “Resposta de <IP>” deve começar com o IP do destino, nunca com o IP do próprio PC.'],
      ['tempo=...ms', 'Rede local cabeada costuma ficar abaixo de 5 ms; Wi-Fi bom abaixo de 20 ms.'],
      ['Perdidos = 0 (0%)', 'Perdas acima de 0% indicam instabilidade, cabo ruim, interferência ou saturação.'],
    ],
    normalSample:
      'Resposta de 192.168.1.1: bytes=32 tempo=2ms TTL=64\nPacotes: Enviados = 4, Recebidos = 4, Perdidos = 0 (0% de perda)',
    abnormalSample:
      'Esgotado o tempo limite do pedido.\nou Resposta de 10.20.4.85: Host de destino inacessível.\nPacotes: Enviados = 4, Recebidos = 0, Perdidos = 4 (100% de perda)',
    pitfalls: [
      'Sem resposta no ping NÃO prova que o servidor está desligado: firewalls corporativos costumam bloquear ICMP.',
      '“Resposta de <seu próprio IP>: Host de destino inacessível” é erro (não conte como resposta válida).',
    ],
    visual: 'cmd-ping',
    relatedFlows: ['rede', 'instavel', 'impressora'],
    match: /^ping\b/i,
  },
  {
    id: 'nslookup',
    shell: 'CMD',
    command: 'nslookup example.com',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Consulta o servidor DNS configurado para verificar se o nome de um site ou servidor interno é traduzido corretamente em endereço IP.',
    syntaxParts: [
      ['nslookup', 'Ferramenta de consulta direta ao servidor DNS.'],
      ['example.com', 'Nome de domínio ou FQDN interno que você quer testar.'],
    ],
    lookFor: [
      ['Bloco superior (Servidor)', 'Mostra qual servidor DNS atendeu à consulta — não é a resposta do site.'],
      ['Bloco inferior (Nome / Addresses)', 'É aqui que aparece o IP real retornado para o destino consultado.'],
    ],
    normalSample:
      'Servidor:  dns-interno.empresa.local\nAddress:   10.20.1.10\n\nNão é resposta de autorização:\nNome:      example.com\nAddresses: 93.184.216.34',
    abnormalSample:
      'DNS request timed out (timeout was 2 seconds)\nou *** dns-interno.empresa.local não encontrou example.com: Non-existent domain',
    pitfalls: [
      'A frase “Não é resposta de autorização” é normal em consultas recursivas e NÃO indica erro.',
      'Não confunda o IP do bloco de cima (seu servidor DNS) com o IP do site consultado.',
    ],
    visual: 'cmd-nslookup',
    relatedFlows: ['rede', 'dns', 'site'],
    match: /^nslookup\b/i,
  },
  {
    id: 'tracert',
    shell: 'CMD',
    command: 'tracert -d 192.168.1.1',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mapeia cada roteador (salto) entre o computador e o destino para descobrir onde o tráfego para ou onde a latência dispara.',
    syntaxParts: [
      ['tracert', 'Rastreia a rota de pacotes ICMP incrementando o TTL salto a salto.'],
      ['-d', 'Evita resolver nomes DNS de cada roteador, deixando o teste muito mais rápido.'],
      ['192.168.1.1', 'IP ou destino a rastrear.'],
    ],
    lookFor: [
      ['Salto 1', 'Costuma ser o gateway local (ou túnel VPN). Falha logo no salto 1 indica rede local.'],
      ['Salto onde o tempo dispara', 'Diferencia lentidão interna (saltos iniciais) de gargalo externo/link.'],
      ['Último salto alcançado', 'Confirma se o pacote chegou ao destino final.'],
    ],
    normalSample:
      '  1     2 ms     1 ms     1 ms  10.20.4.1\n  2     6 ms     5 ms     6 ms  10.20.0.1\n  3    14 ms    15 ms    14 ms  8.8.8.8\nRastreamento concluído.',
    abnormalSample:
      '  1     2 ms     2 ms     1 ms  10.20.4.1\n  2     *        *        *     Esgotado o tempo limite do pedido.\n  3     *        *        *     Esgotado o tempo limite do pedido.',
    pitfalls: [
      'Um salto intermediário com “* * *” seguido por saltos normais abaixo NÃO é erro: muitos roteadores/firewalls apenas não respondem TTL expirado.',
    ],
    visual: 'cmd-ping',
    relatedFlows: ['instavel', 'vpn', 'roteamento'],
    match: /^tracert\b/i,
  },
  {
    id: 'route-print',
    shell: 'CMD',
    command: 'route print -4',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe a tabela de roteamento IPv4 do Windows para identificar por qual gateway ou interface (Wi-Fi, Ethernet ou VPN) o tráfego sai.',
    syntaxParts: [
      ['route print', 'Mostra as rotas ativas e persistentes do sistema.'],
      ['-4', 'Filtra apenas rotas IPv4, deixando a leitura mais limpa.'],
    ],
    lookFor: [
      ['Destino 0.0.0.0 / Máscara 0.0.0.0', 'É a rota padrão (saída geral). Confira qual Gateway e qual Interface têm a menor Métrica.'],
      ['Rotas específicas da empresa', 'Com VPN ativa, devem apontar para o gateway do túnel.'],
    ],
    normalSample:
      'Destino de Rede    Máscara        Gateway         Interface       Métrica\n0.0.0.0            0.0.0.0        10.20.4.1       10.20.4.85      25',
    abnormalSample:
      'Duas rotas 0.0.0.0 competindo (Wi-Fi + cabo ou VPN sem rota para a sub-rede interna) ou ausência de rota 0.0.0.0.',
    pitfalls: [
      'A rota com menor número de Métrica vence quando há mais de uma interface conectada.',
      'Não altere rotas com route add/delete sem autorização de Redes.',
    ],
    visual: 'cmd-netadapter',
    relatedFlows: ['vpn', 'roteamento', 'rede'],
    match: /^route\s+print\b/i,
  },
  {
    id: 'netsh-wlan-report',
    shell: 'CMD',
    command: 'netsh wlan show wlanreport',
    inLibrary: true,
    privilege: 'Administrador',
    summary:
      'Gera um relatório HTML detalhado dos últimos 3 dias de eventos de Wi-Fi (quedas, troca de AP, motivo de desconexão e falhas de driver).',
    syntaxParts: [
      ['netsh wlan', 'Contexto de diagnóstico sem fio do Windows.'],
      ['show wlanreport', 'Compila o relatório em C:\\ProgramData\\Microsoft\\Windows\\WlanReport\\wlan-report-latest.html.'],
    ],
    lookFor: [
      ['Caminho do arquivo gerado', 'Abra o HTML gerado no navegador para ver a linha do tempo de desconexões.'],
      ['Motivos de desconexão', 'Diferencia queda por sinal fraco, erro 802.1X, suspensão do Windows ou falha do driver.'],
    ],
    normalSample:
      'Relatório gravado em: C:\\ProgramData\\Microsoft\\Windows\\WlanReport\\wlan-report-latest.html',
    abnormalSample: 'O comando exige elevação (Execute o CMD como Administrador).',
    pitfalls: [
      'Requer Prompt como Administrador; se não tiver permissão, use netsh wlan show interfaces primeiro.',
    ],
    visual: 'cmd-wlan',
    relatedFlows: ['instavel', 'wifi_lento'],
    match: /^netsh\s+wlan\s+show\s+wlanreport\b/i,
  },
  {
    id: 'netsh-wlan',
    shell: 'CMD',
    command: 'netsh wlan show interfaces',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe o estado detalhado da placa Wi-Fi: SSID conectado, banda (2,4 ou 5 GHz), canal, taxa de enlace (Mbps) e força do sinal em %.',
    syntaxParts: [
      ['netsh wlan', 'Contexto de interface sem fio do Windows.'],
      ['show interfaces', 'Lista as placas Wi-Fi instaladas e os parâmetros da conexão atual.'],
    ],
    lookFor: [
      ['Estado', 'Deve estar “conectado”.'],
      ['SSID e BSSID', 'Nome da rede e MAC do Access Point (AP) específico em que o notebook está preso.'],
      ['Sinal', 'Acima de 70% é bom; abaixo de 50% costuma gerar lentidão e quedas.'],
      ['Tipo de rádio / Canal', '802.11ac/ax em 5 GHz oferece menos interferência que 2,4 GHz.'],
    ],
    normalSample:
      '    Estado                 : conectado\n    SSID                   : Corp-WiFi\n    Tipo de rádio          : 802.11ax\n    Canal                  : 36\n    Sinal                  : 86%',
    abnormalSample:
      '    Estado                 : desconectado\nou  Sinal                  : 28% (preso em AP distante / 2,4 GHz saturado)',
    pitfalls: [
      'A taxa de recepção/transmissão em Mbps é o enlace Wi-Fi até o AP, não a velocidade real da internet.',
    ],
    visual: 'cmd-wlan',
    relatedFlows: ['rede', 'instavel', 'wifi_lento'],
    match: /^netsh\s+wlan\b/i,
  },
  {
    id: 'net-use',
    shell: 'CMD',
    command: 'net use',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista todas as unidades de rede mapeadas (ex.: Z:, S:) na sessão atual, mostrando caminho UNC e se o status está OK ou Indisponível.',
    syntaxParts: [
      ['net use', 'Sem argumentos, lista conexões SMB ativas e mapeamentos persistentes do usuário atual.'],
    ],
    lookFor: [
      ['Status', '“OK” indica sessão SMB ativa; “Indisponível” ou “Desconectado” indica quebra de rede, VPN ou credencial.'],
      ['Local e Remoto', 'Relaciona a letra (Z:) ao caminho real (\\\\srv-arq\\Setor).'],
    ],
    normalSample:
      'Status       Local     Remoto                    Rede\nOK           Z:        \\\\srv-arq\\Financeiro      Microsoft Windows Network',
    abnormalSample:
      'Indisponível Z:        \\\\srv-arq\\Financeiro      Microsoft Windows Network\nou Erro de sistema 53 / 5 / 1219 ao tentar mapear.',
    pitfalls: [
      'Rodar net use como Administrador mostra os mapeamentos da conta elevada, que podem diferir da sessão normal do usuário.',
    ],
    visual: 'cmd-netuse',
    relatedFlows: ['pasta', 'smb'],
    match: /^net\s+use\b/i,
  },
  {
    id: 'hostname',
    shell: 'CMD',
    command: 'hostname',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Retorna o nome exato do computador (NetBIOS/host) para conferir inventário, domínio, chamados e acesso remoto.',
    syntaxParts: [
      ['hostname', 'Exibe imediatamente o nome configurado na estação atual.'],
    ],
    lookFor: [
      ['Prefixo/padrão corporativo', 'Confere se o nome segue o patrimônio ou padrão da empresa (ex.: NB-FIN-0142).'],
    ],
    normalSample: 'NB-FIN-0142',
    abnormalSample: 'DESKTOP-8K2P9Q1 (nome genérico fora do padrão corporativo após instalação/reset)',
    pitfalls: [
      'Não retorna o domínio completo — para ver domínio + usuário, combine com whoami ou ipconfig /all.',
    ],
    relatedFlows: ['dominio', 'rdp'],
    match: /^hostname\b/i,
  },
  {
    id: 'whoami',
    shell: 'CMD',
    command: 'whoami /groups',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra a conta efetivamente logada (domínio\\usuário ou AzureAD\\...) e os grupos de segurança presentes no token atual.',
    syntaxParts: [
      ['whoami', 'Identifica a conta que abriu o terminal.'],
      ['/groups', 'Lista os grupos de permissão ativos na sessão (sem exibir senhas).'],
    ],
    lookFor: [
      ['DOMINIO\\usuario', 'Confirma se entrou com conta corporativa ou conta local do PC.'],
      ['Grupo esperado na lista', 'Se o usuário foi adicionado a um grupo há pouco, o token só atualiza após novo login (logoff/logon).'],
    ],
    normalSample:
      'EMPRESA\\maria.silva\nBUILTIN\\Usuários\nEMPRESA\\GRP-Financeiro-RW',
    abnormalSample:
      'NB-FIN-0142\\usuario (conta local em vez do domínio) ou grupo corporativo ausente no token.',
    pitfalls: [
      'Em permissões de pasta/sistema, adicionar o usuário no AD só aparece em whoami /groups depois que ele faz logoff e entra novamente.',
    ],
    visual: 'cmd-net-dsreg',
    relatedFlows: ['login', 'pasta', 'uac'],
    match: /^whoami\b/i,
  },
  {
    id: 'gpresult',
    shell: 'CMD',
    command: 'gpresult /r',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Lista quais Diretivas de Grupo (GPOs) do Active Directory foram aplicadas à sessão do usuário (e ao computador, se executado elevado).',
    syntaxParts: [
      ['gpresult', 'Consulta o Conjunto Resultante de Políticas (RSoP) aplicado localmente.'],
      ['/r', 'Exibe o resumo diretamente no terminal.'],
    ],
    lookFor: [
      ['Última vez aplicada e Servidor de domínio', 'Confirma se o PC está conseguindo falar com um Controlador de Domínio.'],
      ['Objetos de Diretiva de Grupo Aplicados', 'Mostra se a política esperada (mapeamento, impressora, proxy) chegou à máquina.'],
      ['Filtrados / Não aplicados', 'Indica exclusão por grupo de segurança, WMI ou escopo de OU.'],
    ],
    normalSample:
      'Configurações de Usuário\n   Última vez que a Diretiva de Grupo foi aplicada: 14/12/2026 às 08:15\n   Objetos de Diretiva de Grupo Aplicados:\n      GPO-Mapeamentos-Setor\n      GPO-Proxy-Corporativo',
    abnormalSample:
      'INFO: O usuário não tem dados de RSoP.\nou GPO esperada aparece em “Os seguintes GPOs não foram aplicados porque foram filtrados”.',
    pitfalls: [
      'Sem elevação, gpresult /r mostra apenas políticas de Usuário; políticas de Computador exigem terminal elevado.',
      'Fora da rede interna/VPN, o PC mostra apenas a última aplicação em cache.',
    ],
    visual: 'cmd-gpupdate',
    relatedFlows: ['dominio', 'gpo', 'pasta'],
    match: /^gpresult\b/i,
  },
  {
    id: 'gpupdate',
    shell: 'CMD',
    command: 'gpupdate /force',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Solicita ao Windows a reaplicação imediata das Diretivas de Grupo (GPOs) de usuário e computador junto ao Controlador de Domínio.',
    syntaxParts: [
      ['gpupdate', 'Atualiza apenas políticas alteradas desde a última sincronização.'],
      ['/force', 'Reaplica todas as GPOs vigentes, mesmo as que já estavam marcadas como atualizadas.'],
    ],
    lookFor: [
      ['Conclusão com êxito', 'Deve confirmar atualização da política de Computador e de Usuário.'],
      ['Aviso de logoff/reinício', 'Algumas políticas (como redirecionamento de pastas) só entram após logoff.'],
    ],
    normalSample:
      'Atualizando política...\nA atualização da Política de Computador foi concluída com êxito.\nA atualização da Política de Usuário foi concluída com êxito.',
    abnormalSample:
      'Não foi possível atualizar a Política de Usuário/Computador. O processamento falhou porque não foi possível ler o arquivo gpt.ini de um controlador de domínio.',
    pitfalls: [
      'Se a máquina estiver fora do escritório sem VPN conectada, o gpupdate falhará por não alcançar o Controlador de Domínio.',
      'Responda N se ele perguntar sobre logoff/reinício imediato enquanto o usuário ainda tiver arquivos abertos.',
    ],
    visual: 'cmd-gpupdate',
    relatedFlows: ['dominio', 'gpo'],
    match: /^gpupdate\b/i,
  },
  {
    id: 'dsregcmd',
    shell: 'CMD',
    command: 'dsregcmd /status',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Verifica o ingresso da estação no Microsoft Entra ID (Azure AD), domínio híbrido e se o token de logon único (SSO / PRT) está ativo.',
    syntaxParts: [
      ['dsregcmd', 'Utilitário de diagnóstico de registro de dispositivo Windows no Entra ID.'],
      ['/status', 'Exibe os blocos Device State, User State e SSO State sem alterar nada.'],
    ],
    lookFor: [
      ['AzureAdJoined / DomainJoined', 'Mostra se o PC está em nuvem (Entra), domínio local (AD) ou Híbrido (ambos YES).'],
      ['AzureAdPrt', 'YES indica que o Primary Refresh Token (SSO) está saudável para Teams, OneDrive e Outlook.'],
      ['WorkplaceJoined', 'Indica conta corporativa adicionada em “Acessar trabalho ou escola”.'],
    ],
    normalSample:
      'Device State\n   AzureAdJoined : YES\n   DomainJoined  : YES\nSSO State\n   AzureAdPrt    : YES',
    abnormalSample:
      '   AzureAdJoined : NO  (ou AzureAdPrt : NO com Error Message em Diagnostic Data)',
    pitfalls: [
      'Se executar o CMD como outro usuário administrador, o bloco SSO State (AzureAdPrt) refletirá o administrador e não o usuário afetado.',
    ],
    visual: 'cmd-net-dsreg',
    relatedFlows: ['dominio', 'onedrive', 'teams', 'mfa'],
    match: /^dsregcmd\b/i,
  },
  {
    id: 'w32tm',
    shell: 'CMD',
    command: 'w32tm /query /status',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Consulta a origem do relógio do Windows (NTP/domínio) e o desvio de horário — essencial para erros de certificado HTTPS e login Kerberos.',
    syntaxParts: [
      ['w32tm', 'Serviço de Horário do Windows (Windows Time).'],
      ['/query /status', 'Mostra fonte NTP atual, última sincronização e erro/desvio sem alterar nada.'],
      ['/resync', 'Na variante de reparo, força nova sincronização (normalmente exige elevação).'],
    ],
    lookFor: [
      ['Origem (Source)', 'Em domínio deve apontar para o DC ou NTP corporativo; “Local CMOS Clock” indica que o PC parou de sincronizar.'],
      ['Última Hora de Sincronização', 'Confirma se o relógio foi ajustado recentemente.'],
    ],
    normalSample:
      'Origem: dc01.empresa.local\nÚltima Hora de Sincronização com Êxito: 14/12/2026 09:02:11',
    abnormalSample:
      'Origem: Local CMOS Clock\nou O serviço Horário do Windows não foi iniciado (erro 0x80070426).',
    pitfalls: [
      'Diferença maior que 5 minutos entre estação e domínio já derruba login Kerberos e gera alertas de certificado.',
    ],
    visual: 'cmd-w32tm',
    relatedFlows: ['certificado', 'relogio', 'dominio'],
    match: /^w32tm\b/i,
  },
  {
    id: 'cmdkey',
    shell: 'CMD',
    command: 'cmdkey /list',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista as credenciais salvas no Gerenciador de Credenciais do Windows (sem mostrar senhas) para flagrar senhas antigas travando pastas, RDP ou Office.',
    syntaxParts: [
      ['cmdkey', 'Interface de linha de comando do Gerenciador de Credenciais do Windows.'],
      ['/list', 'Lista os alvos e usuários armazenados para a sessão atual.'],
    ],
    lookFor: [
      ['Destino (Target)', 'Procure entradas com o nome do servidor de arquivos, RDP ou MicrosoftOffice16 após troca de senha.'],
      ['Usuário', 'Confirme se há conta antiga ou incorreta guardada para aquele destino.'],
    ],
    normalSample:
      'Destino: Domain:target=srv-arq.empresa.local\n   Tipo: Senha de Domínio\n   Usuário: EMPRESA\\maria.silva',
    abnormalSample:
      'Credencial antiga para servidor ou Office após mudança de senha provocando bloqueios repetidos de conta.',
    pitfalls: [
      'Nunca apague credenciais genéricas ou de VPN sem confirmar qual destino está gerando erro.',
    ],
    visual: 'win-credman',
    relatedFlows: ['pasta', 'login', 'email'],
    match: /^cmdkey\b/i,
  },
  {
    id: 'sfc-dism',
    shell: 'CMD',
    command: 'sfc /scannow',
    inLibrary: true,
    privilege: 'Administrador',
    summary:
      'Verifica a integridade dos arquivos protegidos do Windows e tenta reparar corrupções usando o repositório local (frequentemente após DISM).',
    syntaxParts: [
      ['DISM /Online /Cleanup-Image /RestoreHealth', 'Repara a imagem de componentes do Windows (base de origem usada pelo SFC).'],
      ['sfc /scannow', 'Verifica arquivos protegidos do sistema operacional e restaura cópias íntegras.'],
    ],
    lookFor: [
      ['Resultado final', 'Três respostas possíveis: nenhuma violação, arquivos corrompidos reparados com êxito, ou falha parcial (detalhes em CBS.log).'],
    ],
    normalSample:
      'A Proteção de Recursos do Windows não encontrou nenhuma violação de integridade.\n(ou: encontrou arquivos corrompidos e os reparou com êxito.)',
    abnormalSample:
      'A Proteção de Recursos do Windows encontrou arquivos corrompidos, mas não conseguiu corrigir alguns deles.',
    pitfalls: [
      'Pode levar vários minutos e consome disco/CPU; combine com o usuário e garanta alimentação elétrica em notebooks.',
      'Sempre requer Prompt como Administrador.',
    ],
    visual: 'cmd-dism-sfc',
    relatedFlows: ['atualizacao', 'azul', 'travando', 'iniciar'],
    match: /^(?:sfc\b|dism(?:\.exe)?\b)/i,
  },
  {
    id: 'powercfg-battery',
    shell: 'CMD',
    command: 'powercfg /batteryreport',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Gera um relatório HTML comparando a capacidade original de fábrica da bateria (Design Capacity) com a capacidade atual de carga completa.',
    syntaxParts: [
      ['powercfg', 'Ferramenta de energia do Windows.'],
      ['/batteryreport', 'Cria battery-report.html na pasta atual com histórico de uso e desgaste da bateria.'],
    ],
    lookFor: [
      ['DESIGN CAPACITY vs FULL CHARGE CAPACITY', 'Se a capacidade atual caiu muito abaixo de 60% da original, a bateria está degradada.'],
      ['CYCLE COUNT', 'Quantidade de ciclos de carga acumulados (quando informado pelo fabricante).'],
    ],
    normalSample:
      'Relatório de duração da bateria salvo no caminho C:\\Users\\usuario\\battery-report.html\nDesign Capacity: 54.000 mWh | Full Charge Capacity: 48.200 mWh (89%)',
    abnormalSample:
      'Design Capacity: 54.000 mWh | Full Charge Capacity: 14.500 mWh (27%) — autonomia severamente reduzida.',
    pitfalls: [
      'Apenas em notebooks; em desktops sem nobreak USB gerenciável o relatório não mostra bateria.',
      'Se houver sinal físico de bateria estufada, não continue testes — interrompa o uso por segurança.',
    ],
    visual: 'win-touchpad-power',
    relatedFlows: ['bateria', 'energia'],
    match: /^powercfg\s+\/batteryreport\b/i,
  },
  {
    id: 'winver',
    shell: 'CMD',
    command: 'winver',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Abre a janela “Sobre o Windows” com edição (Pro/Enterprise), versão (ex.: 23H2/24H2) e número exato da build.',
    syntaxParts: [['winver', 'Atalho executável do Windows para exibir versão e compilação do SO.']],
    lookFor: [
      ['Versão e Compilação do SO', 'Fundamental para verificar compatibilidade de drivers, VPN, atualizações e fim de suporte.'],
      ['Edição', 'Windows Home não ingressa em domínio Active Directory tradicional.'],
    ],
    normalSample: 'Windows 11 Pro · Versão 24H2 (Compilação do SO 26100.xxxx)',
    abnormalSample: 'Versão antiga sem suporte de segurança ou Windows Home em ambiente que exige domínio AD.',
    pitfalls: ['Não altera nenhuma configuração; pode ser executado pelo próprio usuário com Windows + R.'],
    visual: 'win-update',
    relatedFlows: ['atualizacao', 'ativacao'],
    match: /^winver\b/i,
  },
  {
    id: 'taskmgr',
    shell: 'CMD',
    command: 'taskmgr',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Abre o Gerenciador de Tarefas para inspecionar consumo em tempo real de CPU, Memória, Disco, Rede, Inicialização e tempo de atividade.',
    syntaxParts: [['taskmgr', 'Abre o Gerenciador de Tarefas (equivalente ao atalho Ctrl + Shift + Esc).']],
    lookFor: [
      ['Aba Processos', 'Ordene pelas colunas CPU, Memória ou Disco para identificar o gargalo real.'],
      ['Aba Desempenho › CPU', 'Verifique a Velocidade em GHz (clock travado baixo indica throttling) e o Tempo de atividade.'],
    ],
    normalSample: 'CPU 12% (2,8 GHz) · Memória 55% · Disco 4% · Tempo de atividade: 0:04:15:00',
    abnormalSample: 'Disco 100% contínuo por mais de 1 minuto ou CPU travada em 0,79 GHz ou Tempo de atividade: 18 dias.',
    pitfalls: [
      'A coluna “Disco %” mede atividade de leitura/gravação no momento, NÃO espaço livre em GB.',
      'Não finalize processos do sistema (System, csrss, lsass) sem saber o impacto.',
    ],
    visual: 'win-taskmgr',
    relatedFlows: ['lento', 'travando', 'calor', 'ram'],
    match: /^taskmgr\b/i,
  },
  {
    id: 'get-netipconfiguration',
    shell: 'PowerShell',
    command: 'Get-NetIPConfiguration',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Versão estruturada do ipconfig no PowerShell: mostra apenas interfaces conectadas com nome do adaptador, IPv4, gateway e DNS.',
    syntaxParts: [
      ['Get-NetIPConfiguration', 'Cmdlet do módulo NetTCPIP que resume o endereçamento das interfaces ativas.'],
    ],
    lookFor: [
      ['InterfaceAlias', 'Nome exato do adaptador para usar em outros comandos.'],
      ['IPv4Address / IPv4DefaultGateway', 'Endereço da máquina e rota padrão.'],
      ['DNSServer', 'Lista limpa dos servidores DNS ativos nessa interface.'],
    ],
    normalSample:
      'InterfaceAlias       : Ethernet\nIPv4Address          : 10.20.4.85\nIPv4DefaultGateway   : 10.20.4.1\nDNSServer            : 10.20.1.10',
    abnormalSample: 'IPv4DefaultGateway vazio ou IPv4Address 169.254.x.x.',
    pitfalls: ['Em PCs com VPN ou Docker/WSL, observe qual InterfaceAlias corresponde à rede principal.'],
    visual: 'cmd-ipconfig',
    relatedFlows: ['rede', 'ip', 'dns'],
    match: /^Get-NetIPConfiguration\b/i,
  },
  {
    id: 'get-netadapter',
    shell: 'PowerShell',
    command: 'Get-NetAdapter',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista todas as placas de rede (físicas e virtuais), se estão Up/Disconnected/Disabled, endereço MAC e velocidade do link negociado.',
    syntaxParts: [['Get-NetAdapter', 'Consulta o estado de camada física/enlace de cada adaptador de rede.']],
    lookFor: [
      ['Status', 'Up = link ativo; Disconnected = sem cabo/sinal; Disabled = placa desativada no Windows.'],
      ['LinkSpeed', 'Cabo Gigabit normal mostra 1 Gbps; cair para 100 Mbps ou 10 Mbps sugere cabo danificado ou porta antiga.'],
    ],
    normalSample:
      'Name       InterfaceDescription            Status  MacAddress         LinkSpeed\nEthernet   Intel(R) Ethernet I219-LM       Up      00-1A-2B-3C-4D-5E  1 Gbps',
    abnormalSample:
      'Ethernet   Intel(R) Ethernet I219-LM       Disconnected                      0 bps\n(ou Status: Disabled / LinkSpeed: 10 Mbps)',
    pitfalls: [
      'LinkSpeed mostra a negociação entre o PC e o switch/roteador, não a banda contratada de internet.',
    ],
    visual: 'cmd-netadapter',
    relatedFlows: ['rede', 'instavel', 'wifi_lento'],
    match: /^Get-NetAdapter\b/i,
  },
  {
    id: 'get-netconnectionprofile',
    shell: 'PowerShell',
    command: 'Get-NetConnectionProfile',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra o perfil de firewall ativo em cada rede (DomainAuthenticated, Private ou Public) e o status de conectividade IPv4/IPv6.',
    syntaxParts: [
      ['Get-NetConnectionProfile', 'Inspeciona qual perfil de rede o Windows atribuiu à interface conectada.'],
    ],
    lookFor: [
      ['NetworkCategory', 'Em rede de domínio deve aparecer DomainAuthenticated; se cair para Public, regras de firewall ficam mais restritas.'],
      ['IPv4Connectivity', 'Internet, LocalNetwork ou NoTraffic.'],
    ],
    normalSample:
      'Name             : empresa.local\nInterfaceAlias   : Ethernet\nNetworkCategory  : DomainAuthenticated\nIPv4Connectivity : Internet',
    abnormalSample: 'NetworkCategory  : Public\nIPv4Connectivity : NoTraffic',
    pitfalls: [
      'Não mude manualmente o perfil para Private sem confirmar a política de segurança da empresa.',
    ],
    visual: 'win-network',
    relatedFlows: ['pasta', 'dominio', 'firewall_local'],
    match: /^Get-NetConnectionProfile\b/i,
  },
  {
    id: 'test-netconnection',
    shell: 'PowerShell',
    command: 'Test-NetConnection -ComputerName example.com -Port 443',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Testa abertura real de uma porta TCP específica (como 443 HTTPS, 445 SMB, 3389 RDP ou 22 SSH), funcionando mesmo quando o ping ICMP está bloqueado.',
    syntaxParts: [
      ['Test-NetConnection', 'Cmdlet de diagnóstico de rede e porta TCP do PowerShell.'],
      ['-ComputerName', 'IP ou nome do servidor de destino.'],
      ['-Port 443', 'Número da porta TCP do serviço que se deseja validar.'],
    ],
    lookFor: [
      ['RemoteAddress', 'Confirma se o nome foi resolvido pelo DNS para o IP correto.'],
      ['TcpTestSucceeded', 'True = porta acessível e aceitando conexão; False = serviço parado, rota quebrada ou firewall bloqueando.'],
    ],
    normalSample:
      'ComputerName     : intranet.empresa.local\nRemoteAddress    : 10.20.1.30\nRemotePort       : 443\nTcpTestSucceeded : True',
    abnormalSample:
      'WARNING: TCP connect to (10.20.1.30 : 443) failed\nTcpTestSucceeded : False',
    pitfalls: [
      'Testa apenas portas TCP (não serve para serviços exclusivamente UDP como DHCP ou NTP).',
      'TcpTestSucceeded: True prova que a rede chegou ao serviço; erros 403/500 continuam sendo da camada de aplicação.',
    ],
    visual: 'cmd-tnc',
    relatedFlows: ['rede', 'pasta', 'rdp', 'vpn', 'sistema'],
    match: /^Test-NetConnection\b/i,
  },
  {
    id: 'resolve-dnsname',
    shell: 'PowerShell',
    command: 'Resolve-DnsName example.com',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Consulta DNS nativa do PowerShell com saída em tabela clara mostrando nome, tipo de registro (A, AAAA, CNAME) e IP retornado.',
    syntaxParts: [
      ['Resolve-DnsName', 'Equivalente moderno do nslookup no PowerShell.'],
      ['example.com', 'Nome de domínio ou servidor interno a resolver.'],
    ],
    lookFor: [
      ['Type (A / CNAME)', 'Mostra o IPv4 (A) ou apelido (CNAME) associado ao nome.'],
      ['IPAddress', 'Confirma se o IP retornado pertence à rede interna ou externa esperada.'],
    ],
    normalSample:
      'Name          Type  TTL  Section  IPAddress\nexample.com   A     300  Answer   93.184.216.34',
    abnormalSample: 'Resolve-DnsName : example.com : O nome DNS não existe (ou Timeout).',
    pitfalls: [
      'Adicione -Server 10.20.1.10 para comparar a resposta de um DNS específico sem alterar a configuração do PC.',
    ],
    visual: 'cmd-nslookup',
    relatedFlows: ['dns', 'rede', 'site'],
    match: /^Resolve-DnsName\b/i,
  },
  {
    id: 'get-process-ram',
    shell: 'PowerShell',
    command:
      'Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, WorkingSet64',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista os 5 processos que mais consomem memória RAM na estação no momento, ordenados do maior para o menor.',
    syntaxParts: [
      ['Get-Process', 'Obtém a lista de processos em execução.'],
      ['Sort-Object WorkingSet64 -Descending', 'Ordena pela memória ativa (em bytes) do maior para o menor.'],
      ['Select-Object -First 5', 'Exibe apenas os 5 primeiros colocados.'],
    ],
    lookFor: [
      ['Name', 'Nome do executável (ex.: chrome, ms-teams, OUTLOOK).'],
      ['WorkingSet64', 'Valor em bytes (divida por 1.048.576 para ver em MiB ou use o conversor na aba Hardware).'],
    ],
    normalSample:
      'Name       WorkingSet64\nmsedge      482344960\nOUTLOOK     310218752',
    abnormalSample:
      'Um único processo consumindo vários gigabytes (ex.: > 4000000000 bytes em máquina de 8 GB) sem liberar memória.',
    pitfalls: [
      'Navegadores como Chrome e Edge abrem vários processos separados — a soma deles pode ser maior que a primeira linha isolada.',
    ],
    visual: 'win-taskmgr',
    relatedFlows: ['lento', 'ram'],
    match: /^Get-Process\b/i,
  },
  {
    id: 'get-volume',
    shell: 'PowerShell',
    command: 'Get-Volume',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra as unidades montadas (C:, D:), sistema de arquivos, saúde lógica do volume e espaço livre restante.',
    syntaxParts: [
      ['Get-Volume', 'Lista todos os volumes; adicionar C filtra apenas a unidade do sistema.'],
    ],
    lookFor: [
      ['SizeRemaining', 'Espaço livre disponível — abaixo de 10% ou < 10 GB em C: já causa lentidão e falha no Windows Update/impressão.'],
      ['HealthStatus', 'Deve estar “Healthy”.'],
    ],
    normalSample:
      'DriveLetter FriendlyName FileSystem HealthStatus SizeRemaining   Size\nC           OS           NTFS       Healthy           142.3 GB 475.8 GB',
    abnormalSample:
      'C           OS           NTFS       Healthy             1.2 GB 475.8 GB  (disco praticamente lotado)',
    pitfalls: [
      'HealthStatus do volume verifica apenas o sistema de arquivos lógico, não o desgaste físico do SSD (use Get-PhysicalDisk para saúde física).',
    ],
    visual: 'win-storage-clean',
    relatedFlows: ['disco', 'atualizacao', 'spooler'],
    match: /^Get-Volume\b/i,
  },
  {
    id: 'get-physicaldisk',
    shell: 'PowerShell',
    command:
      'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Consulta os SSDs e HDs físicos reconhecidos pelo Windows, diferenciando tipo de mídia (SSD/HDD) e status de saúde (SMART/armazenamento).',
    syntaxParts: [
      ['Get-PhysicalDisk', 'Lê o inventário e estado dos discos físicos via subsistema de armazenamento.'],
      ['Select-Object ...', 'Filtra nome, tipo (SSD/HDD), saúde e estado operacional.'],
    ],
    lookFor: [
      ['MediaType', 'Confirma se o sistema roda em SSD ou HD mecânico (HDD).'],
      ['HealthStatus', 'Healthy = normal; Warning ou Unhealthy = risco de falha física iminente.'],
    ],
    normalSample:
      'FriendlyName          MediaType HealthStatus OperationalStatus\nNVMe KXG60ZNV512G     SSD       Healthy      OK',
    abnormalSample:
      'ST500LM021            HDD       Warning      Predictive Failure',
    pitfalls: [
      'Diante de Warning/Unhealthy, priorize o backup dos arquivos do usuário antes de rodar testes pesados.',
      'Controladoras RAID específicas podem ocultar métricas individuais.',
    ],
    visual: 'win-storage-clean',
    relatedFlows: ['disco', 'lento', 'azul'],
    match: /^Get-PhysicalDisk\b/i,
  },
  {
    id: 'get-cim-bios',
    shell: 'PowerShell',
    command:
      'Get-CimInstance Win32_BIOS | Select-Object Manufacturer, SMBIOSBIOSVersion, SerialNumber',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Retorna fabricante, versão atual da BIOS/UEFI e Número de Série (Service Tag) da estação sem precisar virar o equipamento.',
    syntaxParts: [
      ['Get-CimInstance Win32_BIOS', 'Substituto moderno do antigo wmic bios no Windows 11.'],
      ['Select-Object ...', 'Mostra apenas fabricante, versão da BIOS e serial.'],
    ],
    lookFor: [
      ['SerialNumber', 'Service Tag / Serial oficial para garantia, inventário e chamado de hardware.'],
      ['SMBIOSBIOSVersion', 'Ajuda a conferir se a BIOS está desatualizada diante de falhas de dock, USB-C ou energia.'],
    ],
    normalSample:
      'Manufacturer  SMBIOSBIOSVersion SerialNumber\nDell Inc.     1.18.0            7X9K2L3',
    abnormalSample:
      'SerialNumber: To be filled by O.E.M. (comum em placas montadas/trocadas sem gravação de serial).',
    pitfalls: [
      'Não atualize BIOS sem bateria carregada, energia estável e chave BitLocker garantida/suspensa.',
    ],
    relatedFlows: ['energia', 'dock', 'driver'],
    match: /^Get-CimInstance\s+Win32_BIOS\b/i,
  },
  {
    id: 'get-printer',
    shell: 'PowerShell',
    command: 'Get-Printer | Select-Object Name, PrinterStatus, PortName',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista todas as filas de impressão instaladas no PC, seu estado atual e qual porta (IP, WSD, USB ou servidor) cada uma utiliza.',
    syntaxParts: [
      ['Get-Printer', 'Consulta o serviço Spooler para listar filas locais e mapeadas.'],
      ['Select-Object ...', 'Exibe nome da fila, status e porta configurada.'],
    ],
    lookFor: [
      ['PrinterStatus', 'Normal = pronta; Offline, Error ou PaperJam indicam parada.'],
      ['PortName', 'Portas WSD costumam perder referência quando o IP da impressora muda; IP fixo ou servidor é mais estável.'],
    ],
    normalSample:
      'Name                     PrinterStatus PortName\nHP LaserJet Financeiro   Normal        10.20.4.50',
    abnormalSample:
      'HP LaserJet Financeiro   Offline       WSD-a1b2c3d4-...',
    pitfalls: [
      'Se o serviço Spooler estiver parado, Get-Printer falhará até o serviço voltar.',
    ],
    visual: 'win-printer-queue',
    relatedFlows: ['impressora', 'compartilhada', 'spooler'],
    match: /^Get-Printer\b/i,
  },
  {
    id: 'net-spooler-restart',
    shell: 'CMD',
    command: 'net stop spooler && net start spooler',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Para e inicia novamente o serviço Spooler de Impressão local no Prompt de Comando para destravar uma fila local após cancelar trabalhos travados.',
    syntaxParts: [
      ['net stop spooler', 'Interrompe o serviço Spooler de Impressão nesta estação.'],
      ['&&', 'No Prompt de Comando (CMD), executa o segundo comando somente se o primeiro terminar com êxito.'],
      ['net start spooler', 'Inicia o serviço Spooler novamente para voltar a aceitar impressões.'],
    ],
    lookFor: [
      ['Foi finalizado com êxito / Foi iniciado com êxito', 'Confirma que o serviço parou e voltou a rodar normalmente.'],
      ['Erro de sistema 5 · Acesso negado', 'O Prompt de Comando foi aberto sem privilégio de Administrador.'],
    ],
    normalSample:
      'O serviço de Spooler de Impressão está sendo finalizado.\nO serviço de Spooler de Impressão foi finalizado com êxito.\nO serviço de Spooler de Impressão está sendo iniciado.\nO serviço de Spooler de Impressão foi iniciado com êxito.',
    abnormalSample: 'Erro de sistema 5.\nAcesso negado.',
    pitfalls: [
      'Nunca execute em um servidor de impressão compartilhado sem autorização e janela: derruba as filas de todos os usuários.',
      'Requer Prompt de Comando aberto como Administrador. Em PowerShell antigo (5.1), o operador && gera erro de sintaxe — use CMD.',
    ],
    visual: 'cmd-services',
    relatedFlows: ['impressora', 'spooler', 'compartilhada'],
    match: /^net\s+(?:stop|start)\b/i,
  },
  {
    id: 'get-service',
    shell: 'PowerShell',
    command: 'Get-Service Spooler',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Verifica rapidamente se um serviço do Windows (como o Spooler de impressão) está em execução (Running) ou parado (Stopped).',
    syntaxParts: [
      ['Get-Service', 'Consulta o estado atual de um serviço sem alterá-lo.'],
      ['Spooler', 'Nome interno do serviço de fila de impressão (troque por audiosrv, WSearch, stisvc etc.).'],
    ],
    lookFor: [
      ['Status', 'Running = ativo; Stopped = parado; StartPending/StopPending travado indica serviço preso.'],
    ],
    normalSample: 'Status   Name    DisplayName\nRunning  Spooler Spooler de Impressão',
    abnormalSample: 'Status   Name    DisplayName\nStopped  Spooler Spooler de Impressão',
    pitfalls: [
      'Reiniciar o Spooler interrompe TODAS as impressões em andamento naquela máquina ou servidor compartilhado — confirme autorização antes.',
    ],
    visual: 'cmd-services',
    relatedFlows: ['spooler', 'impressora', 'som'],
    match: /^(?:Get-Service|Restart-Service)\b/i,
  },
  {
    id: 'get-hotfix',
    shell: 'PowerShell',
    command: 'Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra as 10 atualizações mais recentes do Windows (códigos KB) e a data de instalação para correlacionar falhas recém-iniciadas.',
    syntaxParts: [
      ['Get-HotFix', 'Lista atualizações de segurança e cumulativas instaladas.'],
      ['Sort-Object InstalledOn -Descending', 'Coloca as mais novas no topo.'],
    ],
    lookFor: [
      ['HotFixID (KBxxxxxxx)', 'Código exato para pesquisar problemas conhecidos (ex.: impressão, VPN, áudio).'],
      ['InstalledOn', 'Confere se a atualização coincide com o dia em que o sintoma começou.'],
    ],
    normalSample:
      'Description      HotFixID   InstalledOn\nSecurity Update  KB5048685  11/12/2026 00:00:00',
    abnormalSample: 'Lista desatualizada há vários meses ou atualização recém-instalada na véspera do incidente.',
    pitfalls: [
      'Nem toda atualização de driver ou app da Microsoft Store aparece em Get-HotFix (confira também Histórico de Atualizações em Configurações).',
    ],
    visual: 'win-update',
    relatedFlows: ['atualizacao', 'azul', 'impressora'],
    match: /^Get-HotFix\b/i,
  },
  {
    id: 'get-winevent',
    shell: 'PowerShell',
    command:
      'Get-WinEvent -LogName System -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lê os 15 eventos mais recentes do log Sistema com horário exato, Event ID, gravidade e origem — muito mais rápido que abrir o Visualizador de Eventos.',
    syntaxParts: [
      ['-LogName System', 'Seleciona o log de eventos do Sistema (pode trocar por Application).'],
      ['-MaxEvents 15', 'Limita aos 15 registros mais recentes para leitura rápida.'],
      ['Format-Table ...', 'Organiza horário, código (Id), nível e provedor em colunas.'],
    ],
    lookFor: [
      ['LevelDisplayName', 'Foque em “Erro” ou “Crítico” no horário exato em que o problema ocorreu.'],
      ['Id e ProviderName', 'Ex.: Id 41 (Kernel-Power), Id 7/153 (disk), Id 1014 (DNS Client).'],
    ],
    normalSample:
      'TimeCreated         Id   LevelDisplayName ProviderName\n14/12/2026 09:10:02 7036 Informações      Service Control Manager',
    abnormalSample:
      '14/12/2026 09:05:11   41 Crítico          Microsoft-Windows-Kernel-Power\n14/12/2026 09:04:58  153 Aviso            storahci',
    pitfalls: [
      'Sempre cruze o horário do evento com o relato do usuário — avisos isolados no boot nem sempre têm relação com o sintoma atual.',
    ],
    visual: 'win-eventvwr',
    relatedFlows: ['azul', 'energia', 'disco'],
    match: /^Get-WinEvent\b/i,
  },
  {
    id: 'get-date',
    shell: 'PowerShell',
    command: 'Get-Date',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe data e hora exatas do relógio do sistema — útil para validar desvios que quebram HTTPS, MFA (TOTP) e autenticação no domínio.',
    syntaxParts: [['Get-Date', 'Retorna a data e hora locais configuradas no Windows.']],
    lookFor: [
      ['Comparação com horário oficial', 'Compare com seu celular: diferença acima de 5 minutos já afeta Kerberos e códigos MFA.'],
    ],
    normalSample: 'segunda-feira, 14 de dezembro de 2026 09:15:42',
    abnormalSample: 'quarta-feira, 1 de janeiro de 2020 00:03:12 (indício forte de pilha CMOS fraca ou falha NTP)',
    pitfalls: [
      'Confira também o fuso horário (tzutil /g): a hora pode parecer certa no relógio, mas o fuso errado faz o UTC ficar defasado.',
    ],
    visual: 'win-datetime',
    relatedFlows: ['relogio', 'certificado', 'mfa'],
    match: /^(?:Get-Date|tzutil)\b/i,
  },
  {
    id: 'test-securechannel',
    shell: 'PowerShell',
    command: 'Test-ComputerSecureChannel',
    inLibrary: true,
    privilege: 'Administrador',
    summary:
      'Valida se a relação de confiança (canal seguro) entre a estação Windows e o Controlador de Domínio Active Directory está íntegra.',
    syntaxParts: [
      ['Test-ComputerSecureChannel', 'Testa somente leitura o canal seguro com o domínio (não altera nada sem -Repair).'],
    ],
    lookFor: [
      ['True', 'Relação de confiança com o domínio está saudável.'],
      ['False', 'Relação quebrada ou DC inacessível no momento — exige validação de rede/DNS antes de qualquer reparo.'],
    ],
    normalSample: 'True',
    abnormalSample: 'False (ou erro informando que não foi possível contatar o controlador de domínio)',
    pitfalls: [
      'Retorna False também quando o notebook está fora da rede/VPN; confirme conectividade com o DC antes de condenar a relação de confiança.',
    ],
    visual: 'cmd-net-dsreg',
    relatedFlows: ['dominio', 'login'],
    match: /^Test-ComputerSecureChannel\b/i,
  },
  {
    id: 'slmgr',
    shell: 'CMD',
    command: 'slmgr /dlv',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe informações detalhadas de licenciamento e ativação do Windows (canal OEM/Volume/KMS, status da licença e servidor KMS).',
    syntaxParts: [
      ['slmgr', 'Script de gerenciamento de licença de software do Windows.'],
      ['/dlv', 'Mostra janela com dados completos (sem alterar chave nem ativar).'],
    ],
    lookFor: [
      ['Status da licença', '“Licenciado” confirma ativação válida.'],
      ['Descrição / Canal', 'Identifica se depende de servidor KMS interno (precisa de rede corporativa/VPN periodicamente).'],
    ],
    normalSample: 'Status da licença: Licenciado\nCanal: VOLUME_KMSCLIENT (ou OEM_DM)',
    abnormalSample: 'Status da licença: Notificação / Período de tolerância expirado (falha ao contatar KMS).',
    pitfalls: [
      'A janela pode demorar alguns segundos para abrir após digitar o comando.',
    ],
    visual: 'win-activation',
    relatedFlows: ['ativacao'],
    match: /^slmgr\b/i,
  },
  {
    id: 'windows-consoles',
    shell: 'Atalho',
    command: 'devmgmt.msc / eventvwr.msc / services.msc / certmgr.msc',
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Abre diretamente consoles nativos de diagnóstico do Windows (Gerenciador de Dispositivos, Visualizador de Eventos, Serviços, Certificados, Som, Rede ou Impressoras) sem navegar por menus.',
    syntaxParts: [
      ['.msc', 'Console de gerenciamento do Windows (ex.: devmgmt.msc, eventvwr.msc, services.msc, certmgr.msc).'],
      ['.cpl / control', 'Painel clássico de configuração (ex.: ncpa.cpl rede, mmsys.cpl som, powercfg.cpl energia).'],
    ],
    lookFor: [
      ['Alertas visuais', 'Procure triângulos amarelos (devmgmt.msc), ícones de erro vermelho (eventvwr.msc), serviços parados (services.msc) ou certificados expirados (certmgr.msc).'],
    ],
    normalSample: 'Console abre exibindo dispositivos sem alerta, eventos informativos ou adaptadores ativos.',
    abnormalSample: 'Dispositivo com Código 10/28/43, certificado raiz ausente ou serviço de áudio/impressão parado.',
    pitfalls: [
      'Contas sem privilégio administrativo conseguem abrir a maioria dos consoles em modo somente leitura, o que já basta para diagnosticar.',
    ],
    relatedFlows: ['driver', 'azul', 'certificado', 'som'],
    match:
      /^(?:devmgmt\.msc|eventvwr\.msc|services\.msc|certmgr\.msc|mmsys\.cpl|ncpa\.cpl|powercfg\.cpl|control\b|cleanmgr\b|mdsched\.exe|mstsc\b|sndvol\b|ms-settings:)/i,
  },
  {
    id: 'app-safe-mode',
    shell: 'Atalho',
    command: 'outlook /safe  |  excel /safe',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre o Outlook ou Excel em Modo de Segurança (sem suplementos/add-ins de terceiros) para testar se um complemento está causando travamentos.',
    syntaxParts: [
      ['outlook / excel', 'Executável do aplicativo Microsoft Office.'],
      ['/safe', 'Desativa temporariamente suplementos COM e personalizações de barra nesta execução.'],
    ],
    lookFor: [
      ['Barra de título', 'Deve exibir “(Modo de Segurança)” confirmando que carregou sem suplementos.'],
      ['Comportamento', 'Se funcionar estável em /safe, o culpado quase sempre é um suplemento instalado.'],
    ],
    normalSample: 'Aplicativo abre rápido exibindo “(Modo de Segurança)” no topo e responde normalmente.',
    abnormalSample: 'Continua travando mesmo em /safe (aponta para perfil/OST, licença ou reparo do Office).',
    pitfalls: [
      'Não apaga e-mails, assinaturas nem planilhas — ao fechar e abrir normalmente, tudo volta ao padrão.',
    ],
    visual: 'win-outlook-office',
    relatedFlows: ['email', 'excel'],
    match: /^(?:outlook|excel)\s+\/safe\b/i,
  },
  {
    id: 'onedrive-reset',
    shell: 'CMD',
    command: '%localappdata%\\Microsoft\\OneDrive\\onedrive.exe /reset',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Reinicializa o motor local de sincronização do OneDrive para destravar filas presas, sem remover arquivos já sincronizados na nuvem.',
    syntaxParts: [
      ['%localappdata%\\...', 'Caminho do executável do OneDrive no perfil do usuário atual.'],
      ['/reset', 'Limpa o estado interno do sincronizador e reinicia o cliente em seguida.'],
    ],
    lookFor: [
      ['Ícone da nuvem na bandeja', 'Some por 1–2 minutos e reaparece reindexando as pastas. Se não voltar, abra o OneDrive pelo Menu Iniciar.'],
    ],
    normalSample: 'Ícone da nuvem reinicia, compara pastas locais com a nuvem e volta ao estado “Atualizado”.',
    abnormalSample: 'Exibe mensagem de erro de conta ou arquivo bloqueado — verifique credenciais e caracteres inválidos.',
    pitfalls: [
      'Antes de rodar /reset, garanta que alterações locais pendentes estejam salvas em local seguro.',
      'Não apaga arquivos na nuvem, mas pode levar vários minutos para reindexar bibliotecas grandes.',
    ],
    visual: 'win-onedrive-tray',
    relatedFlows: ['onedrive', 'sharepoint'],
    match: /onedrive\.exe\s+\/reset/i,
  },
  {
    id: 'session-helpers',
    shell: 'CMD',
    command: 'echo %USERPROFILE%  |  taskkill /f /im explorer.exe & start explorer.exe',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Comandos rápidos de sessão local: verificar se o Windows carregou um perfil temporário (TEMP), reiniciar a barra de tarefas/Explorer ou destravar a área de transferência do RDP.',
    syntaxParts: [
      ['echo %USERPROFILE%', 'Mostra a pasta real do perfil carregado no login atual.'],
      ['taskkill /f /im <proc> & start <proc>', 'Encerra e reabre apenas o processo travado (explorer.exe ou rdpclip.exe) sem reiniciar o PC.'],
    ],
    lookFor: [
      ['Caminho do perfil', 'Normal: C:\\Users\\nome.usuario. Anormal: C:\\Users\\TEMP (indica perfil temporário).'],
      ['Barra de tarefas / cópia RDP', 'Após reiniciar explorer.exe ou rdpclip.exe, a interface ou o Ctrl+C/V remoto volta sem fechar apps.'],
    ],
    normalSample: 'C:\\Users\\maria.silva',
    abnormalSample: 'C:\\Users\\TEMP (arquivos criados nessa sessão serão perdidos ao fazer logoff!)',
    pitfalls: [
      'Se echo %USERPROFILE% mostrar TEMP, NÃO salve arquivos importantes na Área de Trabalho antes de corrigir o perfil.',
    ],
    visual: 'win-temp-profile',
    relatedFlows: ['perfil_temporario', 'barra_tarefas', 'rdp'],
    match: /^(?:echo\s+%USERPROFILE%|explorer\s+%appdata%|taskkill\b|cmd\s+\/c\s+"echo off \| clip")/i,
  },
  // --- v4.0: Comandos N2 Windows / AD / Infra ---
  {
    id: 'klist',
    shell: 'CMD',
    command: 'klist',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista os tickets Kerberos ativos na sessão atual (TGT e tickets de serviço) para diagnosticar falhas de autenticação no domínio e SPN.',
    syntaxParts: [
      ['klist', 'Exibe tickets Kerberos em cache para o usuário atual (somente leitura).'],
      ['klist purge', 'Limpa tickets antigos da sessão atual quando autorizado após ajuste de grupo ou senha.'],
    ],
    lookFor: [
      ['krbtgt/<DOMINIO>', 'Confirma que a estação obteve o Ticket Granting Ticket (TGT) junto ao KDC/DC.'],
      ['Renovar / Fim', 'Verifica se o ticket está dentro da validade e se o relógio bate com o domínio.'],
    ],
    normalSample:
      '#0> Cliente: maria.silva @ EMPRESA.LOCAL\n    Servidor: krbtgt/EMPRESA.LOCAL @ EMPRESA.LOCAL\n    Tipo de Criptografia KerbTicket: AES-256-CTS-HMAC-SHA1-96',
    abnormalSample: 'Tickets em cache: (0) — nenhum ticket Kerberos obtido (fallback para NTLM ou DC inacessível).',
    pitfalls: [
      'Acesso por IP (\\\\10.20.1.5\\pasta) usa NTLM, não Kerberos; para testar Kerberos, use sempre o nome FQDN.',
    ],
    visual: 'cmd-net-dsreg',
    match: /^klist\b/i,
  },
  {
    id: 'nltest',
    shell: 'CMD',
    command: 'nltest /dsgetdc:empresa.local',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Localiza qual Controlador de Domínio (DC) responde à estação e em qual Site do Active Directory a sub-rede foi enquadrada.',
    syntaxParts: [
      ['nltest', 'Utilitário de diagnóstico de canal seguro e localização de Controladores de Domínio.'],
      ['/dsgetdc:<dominio>', 'Consulta via DNS/SRV qual DC está atendendo o domínio informado.'],
    ],
    lookFor: [
      ['Nome do DC / Endereço', 'Mostra o servidor DC encontrado e seu IP.'],
      ['Nome do Site do Cliente', 'Confirma se o PC está falando com o DC da unidade correta (evitando latência entre filiais).'],
    ],
    normalSample:
      'DC: \\\\DC01.empresa.local\nEndereço: \\\\10.20.1.10\nNome do Site do Cliente: Matriz-SP\nComando concluído com êxito.',
    abnormalSample:
      'Falha ao obter DC: Status = 1355 0x54b ERROR_NO_SUCH_DOMAIN (DNS interno ausente ou VPN desconectada).',
    pitfalls: [
      'Substitua empresa.local pelo domínio real da organização; nunca use /sc_reset sem aprovação e canal alternativo.',
    ],
    visual: 'cmd-net-dsreg',
    match: /^nltest\b/i,
  },
  {
    id: 'arp-a',
    shell: 'CMD',
    command: 'arp -a',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe a tabela ARP local (mapa de IPv4 → endereço MAC na mesma VLAN) para detectar conflitos de IP ou ausência de resolução do gateway.',
    syntaxParts: [
      ['arp', 'Protocolo de resolução de endereço em Camada 2 (LAN).'],
      ['-a', 'Lista todas as entradas ARP em cache agrupadas por interface.'],
    ],
    lookFor: [
      ['IP do Gateway', 'Deve aparecer associado a um endereço físico (MAC) válido e tipo dinâmico.'],
      ['MACs inesperados', 'Se o mesmo IP alternar entre dois MACs diferentes, há forte indício de conflito de IP na sub-rede.'],
    ],
    normalSample:
      'Interface: 10.20.4.85 --- 0x7\n  Endereço IP       Endereço Físico     Tipo\n  10.20.4.1         00-1b-2c-3d-4e-5f   dinâmico',
    abnormalSample:
      'Gateway ausente na tabela após ping, ou dois dispositivos disputando o mesmo IPv4 com MACs distintos.',
    pitfalls: [
      'A tabela ARP mostra apenas dispositivos da MESMA sub-rede/VLAN — servidores em outras redes aparecem atrás do MAC do gateway.',
    ],
    visual: 'cmd-ipconfig',
    match: /^arp\b/i,
  },
  {
    id: 'pathping',
    shell: 'CMD',
    command: 'pathping -n 192.168.1.1',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Combina tracert e ping prolongado para calcular o percentual real de perda de pacotes em cada salto da rede.',
    syntaxParts: [
      ['pathping', 'Rastreia os saltos e mede perdas durante ~25 segundos por salto.'],
      ['-n', 'Não resolve nomes DNS dos roteadores intermediários.'],
    ],
    lookFor: [
      ['Perda persistente até o destino final', 'Perda que começa em um salto e continua até o último salto aponta gargalo real naquele trecho.'],
    ],
    normalSample:
      'Salto  RTT   Perdidos/Enviados = Pct  Endereço\n  0                                    10.20.4.85\n  1    1ms     0/ 100 =  0%            10.20.4.1',
    abnormalSample: 'Perda elevada (ex.: 15%–40%) mantida no enlace até o destino final.',
    pitfalls: [
      'Perda de 100% em UM salto intermediário com 0% no destino final é apenas limite de taxa ICMP do roteador, não perda de tráfego.',
    ],
    visual: 'cmd-ping',
    match: /^pathping\b/i,
  },
  {
    id: 'resmon',
    shell: 'Atalho',
    command: 'resmon',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Abre o Monitor de Recursos do Windows para análise N2 de fila de disco, arquivos abertos, conexões TCP ativas e falhas pesadas de memória.',
    syntaxParts: [['resmon', 'Abre o Monitor de Recursos (mais detalhado que o Gerenciador de Tarefas).']],
    lookFor: [
      ['Aba Disco › Comprimento da Fila', 'Fila de disco acima de 2–3 de forma contínua explica travamentos severos de I/O.'],
      ['Aba Memória › Erros Graves/seg', 'Picos altos constantes indicam falta severa de RAM e paginação excessiva.'],
      ['Aba Rede › Conexões TCP', 'Mostra exatamente para qual IP/porta cada processo está conectando e a latência.'],
    ],
    normalSample: 'Comprimento da fila de disco < 1 · Erros graves/seg perto de 0.',
    abnormalSample: 'Fila de disco > 5 contínua em processo específico ou centenas de erros graves de memória por segundo.',
    pitfalls: ['Em contas padrão, alguns contadores de sistema ficam restritos; já basta para triagem inicial de processos.'],
    visual: 'win-taskmgr',
    match: /^resmon\b/i,
  },
  {
    id: 'certutil-store',
    shell: 'CMD',
    command: 'certutil -user -store my',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista os certificados pessoais instalados no repositório do usuário (validade, emissor e chave privada) para VPN, 802.1X e assinatura.',
    syntaxParts: [
      ['certutil', 'Ferramenta nativa de diagnóstico de certificados do Windows.'],
      ['-user -store my', 'Inspeciona o repositório “Pessoal” do usuário atual em modo somente leitura.'],
    ],
    lookFor: [
      ['NotAfter (Validade)', 'Confere se o certificado corporativo ainda está vigente ou já expirou.'],
      ['Issuer (Emissor)', 'Valida se foi emitido pela CA corporativa interna (AD CS).'],
    ],
    normalSample:
      'Emissor: CN=Empresa-CA-Interna\nNotAfter: 14/12/2027\nA chave privada existe e é acessível.',
    abnormalSample: 'Certificado expirado (NotAfter no passado) ou repositório pessoal vazio (0 certificados).',
    pitfalls: ['Para certificados de máquina (802.1X de computador), omita -user (exige elevação ou console certlm.msc).'],
    visual: 'win-cert-proxy-profile',
    match: /^certutil\b/i,
  },
  // --- v4.0: Comandos Linux (Bash) ---
  {
    id: 'linux-ip-addr',
    shell: 'Bash',
    command: 'ip -br a',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Equivalente moderno do ipconfig no Linux: mostra em formato compacto cada interface de rede, estado (UP/DOWN) e endereços IPv4/IPv6.',
    syntaxParts: [
      ['ip', 'Utilitário moderno do pacote iproute2 (substitui o antigo ifconfig).'],
      ['-br a', 'Modo resumido (-brief) exibindo endereços (address) em uma linha por placa.'],
    ],
    lookFor: [
      ['UP vs DOWN', 'Confirma se o link físico da interface (eth0/enp.../wlan0/wlp...) está ativo.'],
      ['IPv4/CIDR', 'Ex.: 10.20.4.90/24; ausência de IPv4 indica falha de DHCP ou configuração pendente.'],
    ],
    normalSample: 'lo               UNKNOWN        127.0.0.1/8\nenp0s31f6        UP             10.20.4.90/24',
    abnormalSample: 'enp0s31f6        DOWN\n(ou estado UP sem nenhum endereço IPv4 atribuído)',
    pitfalls: ['A interface “lo” (127.0.0.1) é apenas loopback local; foque em enp*/eth* (cabo), wlp*/wlan* (Wi-Fi) ou tun*/wg* (VPN).'],
    match: /^ip\s+(-br\s+)?a(ddr)?\b/i,
  },
  {
    id: 'linux-ip-route',
    shell: 'Bash',
    command: 'ip route',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe a tabela de roteamento IPv4 do Linux, mostrando o Gateway Padrão (linha default) e rotas específicas de VPN.',
    syntaxParts: [
      ['ip route', 'Lista as rotas ativas no kernel Linux (somente leitura).'],
    ],
    lookFor: [
      ['default via <IP> dev <iface>', 'Identifica o roteador de saída padrão e a interface usada.'],
      ['metric', 'Quando há mais de uma rota padrão, o menor valor de métrica tem prioridade.'],
    ],
    normalSample: 'default via 10.20.4.1 dev enp0s31f6 proto dhcp metric 100\n10.20.4.0/24 dev enp0s31f6 proto kernel scope link src 10.20.4.90',
    abnormalSample: 'Nenhuma linha “default via ...” (estação isolada na sub-rede local, sem saída externa).',
    pitfalls: ['Não execute ip route del/add em sessões SSH remotas sem acesso alternativo de console.'],
    match: /^ip\s+r(oute)?\b/i,
  },
  {
    id: 'linux-nmcli',
    shell: 'Bash',
    command: 'nmcli device status',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Consulta o NetworkManager no Linux para ver o estado de Ethernet, Wi-Fi e perfis VPN conectados.',
    syntaxParts: [
      ['nmcli', 'Interface de linha de comando do NetworkManager (Ubuntu/Fedora/RHEL).'],
      ['device status', 'Lista cada placa, tipo, estado (connected/disconnected/unavailable) e perfil ativo.'],
    ],
    lookFor: [
      ['STATE', '“connected” = normal; “unavailable” = sem cabo, rádio Wi-Fi desligado ou firmware ausente.'],
      ['CONNECTION', 'Mostra qual perfil/SSID ou VPN está vinculado à interface.'],
    ],
    normalSample: 'DEVICE     TYPE      STATE         CONNECTION\nenp0s31f6  ethernet  connected     Rede-Corp\nwlp2s0     wifi      disconnected  --',
    abnormalSample: 'wlp2s0     wifi      unavailable   --  (Wi-Fi bloqueado via rfkill ou driver ausente)',
    pitfalls: ['Use nmcli connection show --active para listar rapidamente perfis e túneis VPN em uso.'],
    match: /^nmcli\b/i,
  },
  {
    id: 'linux-resolvectl',
    shell: 'Bash',
    command: 'resolvectl status',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra os servidores DNS e domínios de busca configurados por interface no systemd-resolved (incluindo DNS dividido de VPN).',
    syntaxParts: [
      ['resolvectl', 'Ferramenta de diagnóstico do resolvedor DNS do systemd.'],
      ['status', 'Exibe servidores DNS atuais e domínios roteados para cada interface.'],
    ],
    lookFor: [
      ['Current DNS Server', 'Confirma se o DNS interno da empresa está ativo na interface correta.'],
      ['DNS Domain', 'Em VPN split-DNS, deve listar o domínio corporativo (ex.: ~empresa.local).'],
    ],
    normalSample: 'Link 2 (enp0s31f6)\n  Current DNS Server: 10.20.1.10\n  DNS Domain: empresa.local',
    abnormalSample: 'Current DNS Server vazio ou apontando apenas para roteador doméstico sem resolver nomes internos.',
    pitfalls: ['Em distribuições sem systemd-resolved, consulte cat /etc/resolv.conf.'],
    match: /^(?:resolvectl|cat\s+\/etc\/resolv\.conf)\b/i,
  },
  {
    id: 'linux-dig',
    shell: 'Bash',
    command: 'dig +short example.com',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Consulta DNS no Linux para validar tradução de nomes internos ou externos e verificar qual servidor respondeu.',
    syntaxParts: [
      ['dig', 'Ferramenta padrão de diagnóstico DNS no Linux.'],
      ['+short', 'Imprime apenas o IP retornado; sem +short mostra cabeçalho completo, tempo e servidor.'],
    ],
    lookFor: [
      ['IP retornado / status: NOERROR', 'NOERROR com endereço IP confirma resolução saudável.'],
      ['NXDOMAIN / SERVFAIL / timed out', 'Aponta domínio inexistente, falha no servidor DNS ou bloqueio na porta 53.'],
    ],
    normalSample: '93.184.216.34',
    abnormalSample: ';; connection timed out; no servers could be reached',
    pitfalls: ['Para testar um DNS específico sem alterar nada no sistema, use dig @10.20.1.10 intranet.empresa.local.'],
    visual: 'cmd-nslookup',
    match: /^dig\b/i,
  },
  {
    id: 'linux-ss',
    shell: 'Bash',
    command: 'ss -tulpn',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Lista todas as portas TCP e UDP em escuta na estação/servidor Linux e qual serviço local está atendendo cada porta.',
    syntaxParts: [
      ['ss', 'Substituto moderno do netstat no Linux.'],
      ['-tulpn', 't=TCP, u=UDP, l=listening (escuta), p=processo, n=números de porta (sem DNS).'],
    ],
    lookFor: [
      ['Local Address:Port', 'Diferencia 127.0.0.1:porta (só local) de 0.0.0.0:porta ou *:porta (aceita rede).'],
      ['Porta esperada (ex.: :22, :631, :443)', 'Confirma se o serviço realmente subiu na porta certa.'],
    ],
    normalSample: 'tcp  LISTEN 0  128  0.0.0.0:22  0.0.0.0:*  users:(("sshd",pid=812,fd=3))',
    abnormalSample: 'Porta do serviço ausente na lista (serviço parado) ou escutando apenas em 127.0.0.1.',
    pitfalls: ['Sem sudo, a coluna users (nome do processo) pode aparecer em branco para serviços de sistema.'],
    match: /^ss\b/i,
  },
  {
    id: 'linux-systemctl',
    shell: 'Bash',
    command: 'systemctl status cups',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Inspeciona o estado de qualquer serviço gerenciado pelo systemd (ativo, parado, falhou) e mostra as últimas linhas de log.',
    syntaxParts: [
      ['systemctl status', 'Consulta o estado atual e eventos recentes do serviço (somente leitura).'],
      ['cups', 'Nome do serviço (troque por NetworkManager, sshd, docker, systemd-resolved etc.).'],
    ],
    lookFor: [
      ['Active: active (running)', 'Confirma serviço em operação normal.'],
      ['Active: failed / inactive (dead)', 'Indica serviço parado ou que encerrou com erro (leia as linhas abaixo).'],
    ],
    normalSample: '● cups.service - CUPS Scheduler\n     Loaded: loaded\n     Active: active (running) since Mon 08:01:12',
    abnormalSample: '× cups.service - CUPS Scheduler\n     Active: failed (Result: exit-code)',
    pitfalls: ['Use systemctl --failed para listar de uma vez todos os serviços em falha na máquina.'],
    match: /^systemctl\b/i,
  },
  {
    id: 'linux-journalctl',
    shell: 'Bash',
    command: 'journalctl -xeu NetworkManager -n 30 --no-pager',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Lê os logs detalhados do systemd para um serviço específico com horário exato e explicações dos erros registrados.',
    syntaxParts: [
      ['journalctl', 'Leitor do diário de logs (journald) do Linux.'],
      ['-xeu <serviço>', 'x=explicações extras, e=pula ao fim mais recente, u=filtra pela unidade/serviço.'],
      ['-n 30 --no-pager', 'Mostra as últimas 30 linhas diretamente no terminal.'],
    ],
    lookFor: [
      ['Horário e mensagem de erro', 'Cruze o horário da falha relatada com linhas contendo error, failed, denied ou timeout.'],
    ],
    normalSample: 'Dec 14 09:05:01 nb-linux NetworkManager[712]: <info> device (enp0s31f6): state change: ip-config -> activated',
    abnormalSample: 'Dec 14 09:05:14 nb-linux NetworkManager[712]: <warn> dhcp4 (enp0s31f6): request timed out',
    pitfalls: ['Em algumas distribuições, visualizar logs de sistema exige pertencer ao grupo systemd-journal ou usar sudo.'],
    match: /^journalctl\b/i,
  },
  {
    id: 'linux-df',
    shell: 'Bash',
    command: 'df -h',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra o espaço total, usado e livre de cada partição montada (/, /home, /var) em formato legível (GB/MB).',
    syntaxParts: [
      ['df', 'Disk Free — consulta uso de espaço dos sistemas de arquivos montados.'],
      ['-h', 'Formato humano (MiB/GiB em vez de blocos).'],
    ],
    lookFor: [
      ['Use% >= 95% em / ou /var', 'Raiz (/) ou /var em 100% trava login gráfico, logs, banco local e atualizações.'],
      ['df -i (inodes)', 'Se df -h mostrar espaço livre mas ainda der “No space left”, confira inodes com df -i.'],
    ],
    normalSample: 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p2  468G  142G  302G  32% /',
    abnormalSample: '/dev/nvme0n1p2  468G  445G     0 100% /',
    pitfalls: ['Ignore sistemas temporários virtuais (tmpfs, squashfs/snap com 100% somente leitura).'],
    match: /^df\b/i,
  },
  {
    id: 'linux-du',
    shell: 'Bash',
    command: 'du -sh /var/log/* 2>/dev/null | sort -h | tail -n 10',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Descobre quais pastas ou arquivos estão consumindo mais espaço em disco antes de qualquer limpeza autorizada.',
    syntaxParts: [
      ['du -sh', 'Soma o tamanho de cada item (-s) em formato legível (-h).'],
      ['sort -h | tail -n 10', 'Ordena por tamanho real e exibe os 10 maiores ocupantes.'],
    ],
    lookFor: [
      ['Diretórios desproporcionais', 'Ex.: logs gigantes em /var/log, cache de pacotes ou arquivos antigos em /home/usuario/Downloads.'],
    ],
    normalSample: '12M  /var/log/apt\n180M /var/log/journal',
    abnormalSample: '42G  /var/log/syslog  (log descontrolado lotando a partição raiz)',
    pitfalls: ['Nunca apague arquivos de sistema ou logs ativos com rm sem saber qual serviço os mantém abertos.'],
    match: /^du\b/i,
  },
  {
    id: 'linux-lsblk',
    shell: 'Bash',
    command: 'lsblk -f',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista em árvore todos os discos físicos (NVMe, SATA, USB), partições, sistemas de arquivos (ext4, xfs, ntfs) e pontos de montagem.',
    syntaxParts: [
      ['lsblk', 'List Block Devices — mostra discos e partições reconhecidos pelo kernel.'],
      ['-f', 'Inclui tipo de sistema de arquivos (FSTYPE), rótulo, UUID e ponto de montagem.'],
    ],
    lookFor: [
      ['Disco/pendrive aparece na árvore', 'Se o pendrive aparece em lsblk mas sem MOUNTPOINT, o hardware foi detectado e falta apenas montar.'],
    ],
    normalSample: 'nvme0n1\n├─nvme0n1p1 vfat   /boot/efi\n└─nvme0n1p2 ext4   /',
    abnormalSample: 'Pendrive/disco não aparece em lsblk (falha física/porta USB) ou aparece sem FSTYPE reconhecido.',
    pitfalls: ['Verifique sempre o nome exato do dispositivo (ex.: sdb1) — nunca execute utilitários de disco no dispositivo errado.'],
    match: /^(?:lsblk|mount|findmnt)\b/i,
  },
  {
    id: 'linux-free-uptime',
    shell: 'Bash',
    command: 'free -h && uptime',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra consumo real de memória RAM (coluna available), uso de Swap e a média de carga (load average) da CPU nos últimos 1, 5 e 15 min.',
    syntaxParts: [
      ['free -h', 'Exibe RAM total, usada, cache/buffers e realmente disponível (-h em GiB/MiB).'],
      ['uptime', 'Mostra tempo ligado e load average (1 min, 5 min, 15 min).'],
    ],
    lookFor: [
      ['available (não “free”)', 'No Linux, “available” é a memória realmente livre para novos apps; cache em buff/cache é normal.'],
      ['Swap usado + load average', 'Load muito acima do número de núcleos da CPU com Swap alto indica gargalo severo.'],
    ],
    normalSample: 'Mem:   15Gi   5.2Gi   3.1Gi  buff/cache: 7.1Gi  available: 9.8Gi\nload average: 0.45, 0.38, 0.30',
    abnormalSample: 'Mem:   7.7Gi  7.2Gi   120Mi  available: 240Mi | Swap: 2.0Gi/2.0Gi\nload average: 14.80, 12.10, 9.50',
    pitfalls: ['Iniciantes frequentemente acham que RAM está lotada olhando a coluna “free”; olhe sempre a coluna “available”.'],
    match: /^(?:free|uptime|top|htop|ps)\b/i,
  },
  {
    id: 'linux-permissions',
    shell: 'Bash',
    command: 'ls -la && id',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe permissões (rwx), dono e grupo de cada arquivo/pasta junto com o usuário e os grupos ativos na sessão Linux.',
    syntaxParts: [
      ['ls -la', 'Lista todos os arquivos (incluindo ocultos) com permissões, dono, grupo e tamanho.'],
      ['id', 'Mostra UID, GID e todos os grupos dos quais o usuário atual faz parte (ex.: sudo, lpadmin).'],
    ],
    lookFor: [
      ['Blocos rwx (dono / grupo / outros)', 'Ex.: -rw-r----- significa leitura/escrita para o dono, só leitura para o grupo e bloqueado para outros.'],
      ['Grupos em id', 'Confirma se a conta pertence ao grupo exigido pela pasta ou comando.'],
    ],
    normalSample: 'drwxr-x--- 2 ana financeiro 4096 Dez 14 09:00 relatorios\nuid=1001(ana) gid=1001(ana) groups=1001(ana),1020(financeiro)',
    abnormalSample: 'drwx------ 2 root root 4096 Dez 14 09:00 relatorios (dono root bloqueando usuário comum)',
    pitfalls: ['Nunca aplique chmod 777 como atalho: isso expõe arquivos a qualquer usuário do sistema e quebra SSH/segurança.'],
    match: /^(?:ls\s+-l|id\b|groups\b|chmod\b|chown\b)/i,
  },
  {
    id: 'linux-packages',
    shell: 'Bash',
    command: 'apt list --upgradable',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Consulta pacotes pendentes ou testa acesso aos repositórios corporativos (apt em Ubuntu/Debian; dnf em Fedora/RHEL) sem alterar o sistema.',
    syntaxParts: [
      ['apt list --upgradable', 'Lista pacotes com atualização disponível no cache local (Ubuntu/Debian).'],
      ['dnf check-update', 'Equivalente em RHEL/Fedora para checar atualizações sem instalar.'],
    ],
    lookFor: [
      ['Erro de lock (/var/lib/dpkg/lock-frontend)', 'Indica outra atualização rodando em segundo plano (unattended-upgrades) — aguarde antes de intervir.'],
      ['Erro de proxy/DNS/repositório', 'Mostra falha de rede ou URL de repositório bloqueada.'],
    ],
    normalSample: 'Listando... Pronto\nfirefox/noble-updates 133.0 amd64 [atualizável de: 132.0]',
    abnormalSample: 'E: Não foi possível obter trava /var/lib/dpkg/lock-frontend (processo unattended-upgr em execução)',
    pitfalls: ['Não apague arquivos de trava (lock) enquanto um processo apt/dpkg ainda estiver ativo; isso corrompe o banco de pacotes.'],
    match: /^(?:apt|apt-get|dpkg|dnf)\b/i,
  },
  {
    id: 'linux-lpstat',
    shell: 'Bash',
    command: 'lpstat -p -d',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Consulta o serviço de impressão CUPS no Linux, exibindo todas as impressoras cadastradas, status (idle/disabled) e fila padrão.',
    syntaxParts: [
      ['lpstat', 'Utilitário de status do CUPS (Common UNIX Printing System).'],
      ['-p -d', '-p lista o estado de cada impressora; -d mostra qual é a impressora padrão.'],
    ],
    lookFor: [
      ['idle / enabled', 'Impressora pronta para imprimir.'],
      ['disabled since ...', 'Fila pausada pelo CUPS após erro de rede ou papel.'],
    ],
    normalSample: 'printer HP-Financeiro is idle.  enabled since Seg 14 Dez 2026\nsystem default destination: HP-Financeiro',
    abnormalSample: 'lpstat: Bad file descriptor (serviço cups parado) ou printer HP-Financeiro disabled',
    pitfalls: ['Use lpstat -o para ver trabalhos pendentes na fila e lpstat -v para conferir o endereço IPP/socket da impressora.'],
    match: /^(?:lpstat|lpq|cupsenable)\b/i,
  },
  {
    id: 'linux-ssh',
    shell: 'Bash',
    command: 'ssh -v usuario@servidor',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Testa conexão SSH com saída detalhada (-v) para separar falha de rede/porta 22, chave recusada ou erro de autenticação.',
    syntaxParts: [
      ['ssh', 'Cliente de acesso remoto seguro (porta padrão TCP 22).'],
      ['-v', 'Modo verbose: imprime cada etapa da negociação TCP, chave do host e autenticação.'],
    ],
    lookFor: [
      ['Connection established', 'Prova que rede, DNS e porta 22 funcionaram.'],
      ['Connection timed out / refused', 'Porta bloqueada no firewall ou serviço sshd parado no servidor.'],
      ['Permission denied (publickey/password)', 'A rede funcionou, mas chave SSH, conta ou permissão foi recusada.'],
    ],
    normalSample: 'debug1: Connection established.\ndebug1: Authentication succeeded (publickey).',
    abnormalSample: 'ssh: connect to host servidor port 22: Connection timed out\n(ou Permission denied (publickey))',
    pitfalls: ['Nunca aceite alerta “REMOTE HOST IDENTIFICATION HAS CHANGED” sem confirmar com Infra se o servidor foi reinstalado.'],
    match: /^(?:ssh|pactl|echo\s+\$XDG_SESSION_TYPE)\b/i,
  },
  {
    id: 'linux-logs-grep',
    shell: 'Bash',
    command: 'grep -i "error" /var/log/syslog | tail -n 20',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Filtra rapidamente mensagens de erro recentes em arquivos de log de texto no Linux sem abrir arquivos gigantes no editor.',
    syntaxParts: [
      ['grep -i "error"', 'Busca a palavra “error” ignorando maiúsculas/minúsculas (-i).'],
      ['| tail -n 20', 'Exibe apenas as 20 ocorrências mais recentes no fim do arquivo.'],
    ],
    lookFor: [
      ['Timestamp + processo', 'Identifica qual serviço gerou a falha no horário exato relatado pelo usuário.'],
    ],
    normalSample: 'Nenhuma linha crítica no horário do atendimento.',
    abnormalSample: 'Dec 14 09:12:04 host kernel: blk_update_request: I/O error, dev sda, sector 482910',
    pitfalls: ['Em sistemas modernos baseados em systemd (Fedora/RHEL/Ubuntu 24+), prefira journalctl quando /var/log/syslog não existir.'],
    match: /^(?:grep|tail)\b/i,
  },
  // --- v4.0: Complementos para Runbooks / Procedimentos N2, Mac e Linux ---
  {
    id: 'ipconfig-renew-targeted',
    shell: 'CMD',
    command: 'ipconfig /renew "<Nome do Adaptador>"',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Solicita nova concessão DHCP apenas para a interface especificada (sem usar /release global que derrubaria acesso remoto).',
    syntaxParts: [
      ['ipconfig /renew', 'Renova o IP via servidor DHCP.'],
      ['"<Nome do Adaptador>"', 'Nome exato visto em ipconfig /all (ex.: "Ethernet" ou "Wi-Fi").'],
    ],
    lookFor: [
      ['Novo IPv4 e Gateway', 'Deve sair de 169.254.x.x e exibir um endereço válido da sub-rede corporativa.'],
    ],
    normalSample: 'Endereço IPv4: 10.20.4.85 · Gateway Padrão: 10.20.4.1',
    abnormalSample: 'Erro ao renovar a interface: não é possível contatar o servidor DHCP.',
    pitfalls: ['Em atendimento remoto, garanta canal alternativo antes de renovar a interface pela qual você está conectado.'],
    visual: 'cmd-ipconfig-renew',
    match: /^ipconfig\s+\/renew\b/i,
  },
  {
    id: 'netsh-winhttp',
    shell: 'CMD',
    command: 'netsh winhttp show proxy',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Mostra o proxy configurado em nível de sistema (WinHTTP) usado por serviços como Windows Update, OneDrive e Intune.',
    syntaxParts: [['netsh winhttp show proxy', 'Consulta somente leitura do proxy de sistema do Windows.']],
    lookFor: [['Servidor(es) Proxy', 'Confere se há acesso direto ou proxy corporativo configurado corretamente.']],
    normalSample: 'Acesso direto (sem servidor proxy) ou servidor proxy corporativo oficial.',
    abnormalSample: 'Proxy antigo ou desativado travando atualizações e serviços do Windows.',
    pitfalls: ['O proxy do navegador (WinINET) e o proxy de serviços do sistema (WinHTTP) são independentes.'],
    visual: 'win-proxy',
    match: /^netsh\s+winhttp\b/i,
  },
  {
    id: 'echo-logonserver',
    shell: 'CMD',
    command: 'echo %LOGONSERVER%',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Mostra qual Controlador de Domínio (DC) autenticou a sessão atual do usuário para diagnosticar atraso de replicação entre filiais.',
    syntaxParts: [['echo %LOGONSERVER%', 'Imprime a variável de ambiente com o nome do DC que validou o logon.']],
    lookFor: [['Nome do servidor', 'Se mostrar o nome do próprio PC, a sessão foi autenticada em cache (offline).']],
    normalSample: '\\\\DC01',
    abnormalSample: '\\\\NB-FIN-0142 (sessão em cache local sem contato com o DC)',
    pitfalls: ['Mudanças recentes de grupo no AD exigem novo login para atualizar o token local.'],
    visual: 'cmd-net-dsreg',
    match: /^echo\s+%LOGONSERVER%/i,
  },
  {
    id: 'manage-bde',
    shell: 'CMD',
    command: 'manage-bde -status C:',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Consulta o status da criptografia BitLocker na unidade C: (proteção ativada, suspensa, percentual criptografado e protetores TPM/chave).',
    syntaxParts: [
      ['manage-bde', 'Utilitário de gerenciamento do BitLocker no Windows.'],
      ['-status C:', 'Consulta somente leitura da unidade do sistema.'],
    ],
    lookFor: [
      ['Status da Proteção', 'Ativada ou Suspensa (importante checar antes de atualizar BIOS ou migrar hardware).'],
      ['Protetores de Chave', 'Confirma presença de TPM e Senha Numérica (chave de 48 dígitos).'],
    ],
    normalSample: 'Status de Conversão: Totalmente Criptografado · Status da Proteção: Proteção Ativada',
    abnormalSample: 'Proteção suspensa indefinidamente ou unidade bloqueada aguardando chave de recuperação.',
    pitfalls: ['Nunca desligue ou remova criptografia BitLocker sem aprovação formal de Segurança.'],
    visual: 'win-bitlocker',
    match: /^manage-bde\b/i,
  },
  {
    id: 'n2-windows-diag',
    shell: 'PowerShell',
    command: 'perfmon /rel  |  bcdedit /enum osloader  |  Get-ChildItem C:\\Windows\\Minidump',
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Comandos N2 de coleta somente leitura: Monitor de Confiabilidade (perfmon /rel), inventário de arquivos Minidump/Signatures/SrtTrail, espaço PSDrive, hardware CIM/PnP, diagnóstico MDM Intune e limpeza de área de transferência.',
    syntaxParts: [
      ['perfmon /rel', 'Abre a linha do tempo gráfica de falhas críticas e atualizações do Windows.'],
      ['Get-ChildItem / Get-PSDrive / Get-CimInstance / Get-PnpDevice', 'Coleta estruturada somente leitura de arquivos, memória física, serial e dispositivos com erro.'],
      ['bcdedit /enum osloader', 'Inspeciona entradas de boot UEFI/Windows sem modificar nada.'],
    ],
    lookFor: [
      ['Arquivos .dmp / Status != OK', 'Confirme horário exato das falhas, tamanho dos dumps e status dos dispositivos.'],
    ],
    normalSample: 'Coleta concluída sem erros críticos recentes e dispositivos com Status OK.',
    abnormalSample: 'Arquivos .dmp recentes em C:\\Windows\\Minidump, dispositivos em Error ou eventos críticos no perfmon /rel.',
    pitfalls: ['Execute apenas os parâmetros de leitura; não altere entradas do bcdedit sem backup e chave BitLocker em mãos.'],
    visual: 'win-eventvwr',
    match:
      /^(?:perfmon\b|bcdedit\b|dir\s+C:\\Windows|Get-ChildItem\b|Get-PSDrive\b|Get-CimInstance\b|Get-PnpDevice\b|mdmdiagnosticstool\.exe\b|Set-Clipboard\b|Get-FileHash\b|Get-MpThreatDetection\b)/i,
  },
  {
    id: 'unix-extra-diag',
    shell: 'Bash',
    command: 'sudo du -xh --max-depth=1 /var  |  namei -l <caminho>  |  scutil --dns',
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Utilitários de diagnóstico avançado em Linux e macOS para rastrear consumo de disco (du), cadeia completa de permissões por diretório (namei -l) e pilha DNS no macOS (scutil --dns).',
    syntaxParts: [
      ['du -xh --max-depth=1', 'Mede uso real de disco na mesma partição (-x) até 1 nível de profundidade.'],
      ['namei -l <caminho>', 'Mostra as permissões de cada pasta desde / até o arquivo alvo.'],
      ['scutil --dns', 'Exibe todos os resolvedores DNS ativos no macOS (incluindo VPN).'],
    ],
    lookFor: [
      ['Permissão faltante em pasta pai / DNS interno', 'No Linux, faltar +x em uma pasta pai bloqueia acesso mesmo com permissão no arquivo.'],
    ],
    normalSample: 'Cadeia de diretórios com permissão adequada e resolvedor DNS corporativo listado.',
    abnormalSample: 'Pasta intermediária sem bit x para o grupo ou DNS corporativo ausente no macOS.',
    pitfalls: ['Use sempre em modo somente leitura para coletar evidências antes de alterar permissões.'],
    match: /^(?:sudo\s+du\b|namei\b|scutil\b)/i,
  },
]

export function findCommandGuide(rawCommand?: string): CommandGuide | undefined {
  if (!rawCommand) return undefined
  const clean = rawCommand.trim()
  if (!clean) return undefined
  return commandGuides.find((g) => g.match.test(clean))
}
