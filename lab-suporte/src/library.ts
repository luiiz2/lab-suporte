import { normalize } from './searchEngine'

export const commands: [string, string, string][] = [
  ['CMD', 'ipconfig', 'Mostra o endereço IP (número do PC na rede) e o gateway (roteador de saída) da conexão ativa.'],
  [
    'CMD',
    'ipconfig /all',
    'Mostra os detalhes completos da rede: servidor DHCP (quem entrega o IP), DNS (que traduz nomes em IP) e endereço físico (MAC). Evite colar a saída inteira em chamados.',
  ],
  [
    'CMD',
    'ping 192.168.1.1',
    'Testa se o PC alcança o endereço informado (troque pelo gateway ou servidor da empresa). Resposta rápida confirma conexão; sem resposta pode ser só o firewall bloqueando o ping.',
  ],
  [
    'CMD',
    'nslookup example.com',
    'Testa se o DNS (agenda de nomes da rede) consegue traduzir o nome de um site ou servidor em IP. Olhe o resultado exibido logo abaixo do bloco do servidor DNS.',
  ],
  [
    'CMD',
    'tracert -d 192.168.1.1',
    'Mostra cada roteador (salto) por onde a conexão passa até o destino. Linhas com * não provam falha: muitos roteadores só ignoram esse teste.',
  ],
  [
    'CMD',
    'route print -4',
    'Mostra por qual caminho (placa de rede ou túnel VPN) o Windows envia o tráfego para cada faixa de IPv4.',
  ],
  [
    'CMD',
    'netsh wlan show interfaces',
    'Mostra os detalhes do Wi-Fi conectado: nome da rede (SSID), canal, banda (2,4 ou 5 GHz), velocidade e força do sinal em %.',
  ],
  ['CMD', 'net use', 'Lista as pastas de rede mapeadas (como a unidade Z:) na sessão atual e mostra se estão conectadas ou com erro.'],
  ['CMD', 'hostname', 'Mostra o nome exato deste computador na rede da empresa.'],
  ['CMD', 'whoami /groups', 'Mostra qual conta está logada agora e de quais grupos de permissão ela faz parte, sem expor senhas.'],
  [
    'CMD',
    'gpresult /r',
    'Lista as políticas da empresa (GPO — Diretivas de Grupo) aplicadas ao usuário. Para ver as regras da máquina, normalmente precisa abrir como administrador.',
  ],
  [
    'CMD',
    'dsregcmd /status',
    'Confere se o PC está conectado direito à conta corporativa Microsoft (Entra ID / domínio híbrido) e se o login único (SSO) está funcionando.',
  ],
  ['CMD', 'winver', 'Abre uma janela mostrando a versão e a build (compilação) exatas do Windows (ex.: Windows 11 24H2).'],
  [
    'CMD',
    'taskmgr',
    'Abre o Gerenciador de Tarefas para acompanhar o uso de processador (CPU), memória RAM e disco sem precisar fechar nada.',
  ],
  [
    'PowerShell',
    'Get-NetIPConfiguration',
    'Versão moderna do ipconfig no PowerShell: mostra de forma limpa a placa ativa, o IP, o gateway (roteador) e os servidores DNS.',
  ],
  [
    'PowerShell',
    'Get-NetAdapter',
    'Lista todas as placas de rede (cabo e Wi-Fi), se estão ligadas e a velocidade do enlace até o switch ou roteador (não mede a velocidade da internet).',
  ],
  [
    'PowerShell',
    'Test-NetConnection -ComputerName example.com -Port 443',
    'Testa se uma porta específica do servidor responde (ex.: 443 para sites HTTPS). Muito útil quando o ping comum está bloqueado pelo firewall.',
  ],
  [
    'PowerShell',
    'Resolve-DnsName example.com',
    'Consulta o DNS pelo PowerShell e mostra em tabela qual IP responde pelo nome do site ou servidor.',
  ],
  [
    'PowerShell',
    'Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, WorkingSet64',
    'Mostra os 5 programas que mais estão puxando memória RAM agora (o valor WorkingSet64 vem em bytes — use o conversor na aba Hardware para ver em MB ou GB).',
  ],
  [
    'PowerShell',
    'Get-Volume',
    'Lista todas as unidades (C:, D:), o formato e quanto espaço livre sobra em cada uma. Serve só para conferir espaço, não a saúde física do disco.',
  ],
  [
    'PowerShell',
    'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus',
    'Mostra a saúde dos SSDs e HDs informada pelo Windows (Healthy = saudável; Warning = alerta). Em alguns PCs pede permissão de administrador.',
  ],
  [
    'PowerShell',
    'Get-CimInstance Win32_BIOS | Select-Object Manufacturer, SMBIOSBIOSVersion, SerialNumber',
    'Puxa fabricante, versão da BIOS e número de série (Service Tag) da máquina, substituindo o comando antigo wmic.',
  ],
  [
    'PowerShell',
    'Get-Printer | Select-Object Name, PrinterStatus, PortName',
    'Lista as impressoras instaladas, se estão normais ou em erro e para qual porta ou servidor cada fila aponta.',
  ],
  [
    'PowerShell',
    'Get-Service Spooler',
    'Confere se o Spooler (serviço do Windows que controla a fila de impressão) está rodando (Running) ou parado (Stopped).',
  ],
  [
    'PowerShell',
    'Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10',
    'Mostra as 10 atualizações mais recentes do Windows (códigos KB) e quando foram instaladas — ótimo para cruzar com falhas que começaram há pouco.',
  ],
  [
    'PowerShell',
    'Get-WinEvent -LogName System -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
    'Lista os 15 eventos mais recentes do log Sistema do Windows com horário, código e origem — ajuda a achar o erro na hora exata da falha.',
  ],
  [
    'PowerShell',
    'Get-Date',
    'Mostra data e hora exatas do PC. Se o relógio estiver atrasado ou adiantado, pode falhar o login no domínio (Kerberos) e dar erro de certificado em sites HTTPS.',
  ],
  [
    'CMD',
    'ipconfig /flushdns',
    'Limpa o cache local de DNS quando um site ou servidor interno mudou de endereço ou reteve uma resposta antiga.',
  ],
  [
    'CMD',
    'ipconfig /displaydns',
    'Mostra os nomes DNS atualmente guardados em cache na estação, incluindo registros negativos.',
  ],
  [
    'CMD',
    'gpupdate /force',
    'Solicita ao Controlador de Domínio a reaplicação imediata das Diretivas de Grupo (GPOs) de usuário e computador.',
  ],
  [
    'CMD',
    'w32tm /query /status',
    'Mostra qual servidor de relógio (NTP/domínio) sincroniza o PC e a data/hora da última sincronização.',
  ],
  [
    'CMD',
    'cmdkey /list',
    'Lista destinos com credenciais salvas no Gerenciador de Credenciais do Windows (sem expor senhas).',
  ],
  [
    'CMD',
    'sfc /scannow',
    'Verifica arquivos protegidos do Windows e tenta reparar corrupções (exige Prompt como Administrador).',
  ],
  [
    'CMD',
    'powercfg /batteryreport',
    'Gera relatório HTML comparando a capacidade original de fábrica da bateria com a capacidade atual.',
  ],
  [
    'CMD',
    'netsh wlan show wlanreport',
    'Gera relatório HTML com os últimos 3 dias de quedas e eventos do Wi-Fi (exige Prompt como Administrador).',
  ],
  [
    'CMD',
    'slmgr /dlv',
    'Exibe detalhes da licença e ativação do Windows (OEM, Volume ou servidor KMS) sem alterar a chave.',
  ],
  [
    'PowerShell',
    'Get-NetConnectionProfile',
    'Mostra o perfil de rede ativo (DomainAuthenticated, Private ou Public) e o estado de conectividade IPv4/IPv6.',
  ],
  [
    'PowerShell',
    'Test-ComputerSecureChannel',
    'Valida em modo somente leitura se a relação de confiança entre a estação e o domínio Active Directory está íntegra.',
  ],
  [
    'CMD',
    'klist',
    'Lista os tickets Kerberos ativos na sessão do usuário para diagnosticar falhas de autenticação no domínio e SPN.',
  ],
  [
    'CMD',
    'nltest /dsgetdc:empresa.local',
    'Localiza o Controlador de Domínio (DC) que atende a estação e o Site AD em que a sub-rede está cadastrada.',
  ],
  [
    'CMD',
    'arp -a',
    'Mostra a tabela ARP local (IPv4 → MAC na mesma VLAN) para detectar conflito de IP ou ausência de resposta do gateway.',
  ],
  [
    'CMD',
    'pathping -n 192.168.1.1',
    'Combina tracert e medição prolongada para apontar em qual salto ocorre perda real de pacotes.',
  ],
  [
    'CMD',
    'certutil -user -store my',
    'Lista os certificados pessoais do usuário (validade e emissor) para diagnosticar VPN, 802.1X e assinatura digital.',
  ],
  [
    'Bash',
    'ip -br a',
    'Mostra em formato compacto todas as interfaces de rede no Linux, estado físico (UP/DOWN) e endereços IPv4/IPv6.',
  ],
  [
    'Bash',
    'ip route',
    'Exibe a tabela de roteamento IPv4 do Linux, incluindo o Gateway Padrão (linha default) e túneis VPN.',
  ],
  [
    'Bash',
    'nmcli device status',
    'Lista o status das interfaces Ethernet, Wi-Fi e VPN gerenciadas pelo NetworkManager no Linux.',
  ],
  [
    'Bash',
    'resolvectl status',
    'Mostra servidores DNS e domínios de busca ativos por interface no systemd-resolved (Ubuntu/Fedora/RHEL).',
  ],
  [
    'Bash',
    'dig +short example.com',
    'Consulta o servidor DNS no Linux e exibe o endereço IP traduzido (ou erro NXDOMAIN/SERVFAIL).',
  ],
  [
    'Bash',
    'ss -tulpn',
    'Lista portas TCP/UDP abertas em escuta na estação ou servidor Linux e o processo associado a cada porta.',
  ],
  [
    'Bash',
    'systemctl status cups',
    'Verifica se um serviço gerenciado pelo systemd (ex.: cups, sshd, NetworkManager) está rodando ou em falha.',
  ],
  [
    'Bash',
    'journalctl -xeu NetworkManager -n 30 --no-pager',
    'Exibe as últimas 30 linhas de log detalhado de um serviço específico no systemd-journald.',
  ],
  [
    'Bash',
    'df -h',
    'Exibe o espaço total, usado e disponível em todas as partições montadas (/, /home, /var) em formato legível.',
  ],
  [
    'Bash',
    'du -sh /var/log/* 2>/dev/null | sort -h | tail -n 10',
    'Mostra as 10 maiores pastas ou arquivos de log consumindo espaço em disco antes de qualquer limpeza.',
  ],
  [
    'Bash',
    'lsblk -f',
    'Lista discos físicos, partições, sistemas de arquivos (ext4, xfs, ntfs) e pontos de montagem no Linux.',
  ],
  [
    'Bash',
    'free -h && uptime',
    'Mostra memória RAM realmente disponível (coluna available), uso de Swap e carga média (load average) da CPU.',
  ],
  [
    'Bash',
    'ls -la && id',
    'Confere permissões (rwx), dono e grupo de arquivos junto com a conta e os grupos ativos da sessão.',
  ],
  [
    'Bash',
    'apt list --upgradable',
    'Verifica pacotes pendentes no Ubuntu/Debian (use dnf check-update no Fedora/RHEL) sem alterar o sistema.',
  ],
  [
    'Bash',
    'lpstat -p -d',
    'Mostra o status das impressoras configuradas no CUPS e qual fila está definida como padrão no Linux.',
  ],
  [
    'Bash',
    'ssh -v usuario@servidor',
    'Testa acesso SSH em modo detalhado (-v) para separar bloqueio de rede/porta 22 de recusa de chave ou permissão.',
  ],
  [
    'Bash',
    'grep -i "error" /var/log/syslog | tail -n 20',
    'Filtra as últimas 20 linhas com “error” em logs de texto no Linux para correlacionar com o horário do incidente.',
  ],
]
export const ports: [string, string, string][] = [
  ['SSH', '22 · TCP', 'Acesso remoto seguro por linha de comando a servidores Linux, switches e equipamentos de rede'],
  ['DNS', '53 · UDP/TCP', 'Traduz nomes de sites e servidores (ex.: intranet.local) para o endereço IP correspondente'],
  ['DHCPv4', '67/68 · UDP', 'Entrega automaticamente IP, máscara, gateway e DNS assim que o PC conecta na rede'],
  ['HTTP', '80 · TCP', 'Acesso a páginas web sem criptografia (na prática, quase sempre redireciona para HTTPS 443)'],
  ['Kerberos', '88 · TCP/UDP', 'Valida o login e as sessões de usuários e PCs no domínio Windows (Active Directory)'],
  ['NTP', '123 · UDP', 'Mantém data e hora dos computadores sincronizadas com o servidor de relógio da rede'],
  ['SNMP', '161/162 · UDP', 'Consulta status, nível de toner e alertas de impressoras e equipamentos de rede'],
  ['LDAP', '389 · TCP/UDP', 'Busca dados de usuários, grupos e computadores no diretório da empresa (Active Directory)'],
  ['HTTPS', '443 · TCP/UDP', 'Navegação web segura com criptografia (TLS); também usada por VPNs web e HTTP/3'],
  ['SMB', '445 · TCP', 'Abre pastas compartilhadas na rede (\\\\servidor\\pasta) e filas de impressão do Windows'],
  ['Submission', '587 · TCP', 'Envio autenticado e criptografado de e-mails por programas como o Outlook'],
  ['IPP / IPPS', '631 · TCP', 'Protocolo moderno de impressão em rede usado por impressoras corporativas e AirPrint'],
  ['LDAPS', '636 · TCP', 'Mesma consulta de diretório do LDAP, mas protegida com criptografia TLS'],
  ['IMAPS', '993 · TCP', 'Recebimento e sincronização criptografada de e-mails em clientes como o Outlook'],
  ['RDP', '3389 · TCP/UDP', 'Área de Trabalho Remota do Windows — permite acessar e controlar outro computador pela tela'],
  ['RAW / JetDirect', '9100 · TCP', 'Envio direto da impressão para o IP da impressora na rede'],
]
export const httpCodes: [string, string][] = [
  [
    '401 Unauthorized',
    'Faltou autenticar ou a sessão expirou — peça para o usuário entrar de novo com usuário e senha.',
  ],
  [
    '403 Forbidden',
    'O servidor entendeu a requisição, mas recusou autorizá-la (falta de permissão da conta, política de acesso/IP, WAF ou recurso bloqueado — reenviar a mesma requisição sem alterar permissões não resolve).',
  ],
  [
    '404 Not Found',
    'O servidor não encontrou o recurso no endereço solicitado — pode ser URL digitada incorretamente, página removida ou ocultada intencionalmente por política de segurança.',
  ],
  [
    '407 Proxy Auth',
    'O servidor proxy (filtro intermediário de internet da empresa) pediu autenticação da rede antes de liberar o acesso.',
  ],
  [
    '500 Internal Error',
    'Erro interno no servidor do sistema (não é defeito do PC). Anote o horário, tire print da tela e acione o time do sistema.',
  ],
  [
    '502 Bad Gateway',
    'Um servidor no meio do caminho (gateway ou proxy) recebeu uma resposta inválida do sistema de destino.',
  ],
  [
    '503 Unavailable',
    'Serviço temporariamente fora do ar, sobrecarregado ou em manutenção.',
  ],
  [
    '504 Gateway Timeout',
    'O servidor de destino demorou demais para responder — veja se acontece com outro colega também.',
  ],
]
export const ranges: [string, string, string][] = [
  ['10.0.0.0/8', '10.0.0.0 – 10.255.255.255', 'Classe A · 16.777.216 endereços'],
  ['172.16.0.0/12', '172.16.0.0 – 172.31.255.255', '16 blocos /16 · 1.048.576 endereços'],
  ['192.168.0.0/16', '192.168.0.0 – 192.168.255.255', '256 blocos /24 · 65.536 endereços'],
]
export const specialRanges: [string, string, string][] = [
  ['127.0.0.0/8', 'Loopback IPv4', 'Aponta para o próprio PC; serve para testar se a pilha de rede interna responde'],
  ['169.254.0.0/16', 'APIPA (RFC 3927)', 'IP de emergência que o Windows cria sozinho quando falha a entrega pelo DHCP'],
  ['100.64.0.0/10', 'CGNAT (RFC 6598)', 'Faixa usada por provedores para compartilhar IP entre clientes (não é rede local privada)'],
  ['fe80::/10', 'IPv6 Link-Local', 'Endereço IPv6 automático usado só na rede local (não sai para a internet)'],
  ['::1/128', 'Loopback IPv6', 'Equivalente ao 127.0.0.1 em IPv6 (aponta para a própria máquina)'],
]
export const cableCategories: [string, string, string, string][] = [
  ['Cat5e', 'Até 1 Gbps (100 MHz)', 'Até 100 m', 'Cabeamento legado/corporativo básico para estações Gigabit.'],
  ['Cat6', '1 Gbps (100 m) / 10 Gbps (até 55 m)', '250 MHz', 'Padrão corporativo mais comum para mesas, APs e switches de acesso.'],
  ['Cat6A', 'Até 10 Gbps (100 m)', '500 MHz', 'Blindagem/desempenho superior para APs Wi-Fi 6/6E, uplinks e salas críticas.'],
  ['Fibra MM / SM', '10G / 40G / 100G', '300 m a km', 'Uplinks entre racks/andares via módulos SFP/SFP+ (não dobrar nem olhar no laser).'],
]
export const poeStandards: [string, string, string][] = [
  ['802.3af (PoE)', '15,4 W (porta) / 12,95 W (dispositivo)', 'Telefones IP básicos e sensores simples.'],
  ['802.3at (PoE+)', '30 W (porta) / 25,5 W (dispositivo)', 'Access Points corporativos Wi-Fi 5/6, telefones com vídeo e câmeras PTZ.'],
  ['802.3bt (PoE++ Tipo 3/4)', '60 W a 90 W (porta)', 'APs Wi-Fi 6E/7 de alta densidade, switches compactos e painéis de sala.'],
]
export const wifiChannels: [string, string, string][] = [
  ['2,4 GHz', 'Canais 1, 6 e 11 (20 MHz)', 'Maior alcance atravessando paredes, mas muito sujeito a interferência e saturação.'],
  ['5 GHz', '36–48, 52–64 (DFS), 100–144 (DFS), 149–165', 'Preferencial em escritórios: muito menos interferência e maior largura de banda.'],
  ['6 GHz (Wi-Fi 6E/7)', 'Espectro dedicado (WPA3 obrigatório)', 'Altíssima capacidade em ambientes densos; alcance menor por obstáculo físico.'],
]
export const osiLayers: [string, string, string][] = [
  ['1 · Física', 'Cabo, keystone, LEDs RJ-45, PoE, sinal Wi-Fi', 'Conferir encaixe, LEDs, outro patch cord e etiqueta do ponto.'],
  ['2 · Enlace', 'MAC, VLAN, 802.1X/NAC, ARP, switch', 'Get-NetAdapter, arp -a, MAC aleatório, porta em VLAN correta.'],
  ['3 · Rede', 'IPv4/IPv6, máscara, gateway, roteamento, VPN', 'ipconfig /all, ping gateway, route print -4, calculadora de sub-rede.'],
  ['4 · Transporte', 'Portas TCP/UDP, firewall, NAT, MTU', 'Test-NetConnection -Port, ss -tulpn, ping -f -l (MTU).'],
  ['7 · Aplicação', 'DNS, HTTPS/TLS, SMB, Kerberos, HTTP 4xx/5xx', 'nslookup/dig, certmgr.msc, webmail/aba anônima, logs do app.'],
]
export const pins: [string, string][] = [
  ['Branco/verde', 'Branco/laranja'],
  ['Verde', 'Laranja'],
  ['Branco/laranja', 'Branco/verde'],
  ['Azul', 'Azul'],
  ['Branco/azul', 'Branco/azul'],
  ['Laranja', 'Verde'],
  ['Branco/marrom', 'Branco/marrom'],
  ['Marrom', 'Marrom'],
]
export const parts: [string, string][] = [
  [
    'Processador (CPU)',
    'É o “cérebro” que executa programas e cálculos. No Gerenciador de Tarefas, repare se o uso fica travado perto de 100% durante a lentidão — picos rápidos são normais.',
  ],
  [
    'Memória RAM',
    'É a bancada rápida onde ficam os programas abertos. Quando lota, o Windows trava e começa a usar o disco. Veja quais apps mais consomem antes de sugerir troca ou upgrade.',
  ],
  [
    'SSD e HD (Armazenamento)',
    'Onde ficam o Windows e os arquivos salvos (SSD é eletrônico e bem mais rápido; HD tem discos mecânicos). Disco em 100% de uso, pouco espaço livre e defeito físico são coisas diferentes.',
  ],
  [
    'Placa-mãe',
    'Placa principal que liga todas as peças (CPU, RAM, portas USB e vídeo). Se o PC não ligar ou emitir bipes, anote o modelo e o padrão de luzes ou bipes para a manutenção.',
  ],
  [
    'Placa de rede (Ethernet / Wi-Fi)',
    'Faz a conexão do PC por cabo (Ethernet) ou sem fio (Wi-Fi). Antes de testar IP ou DNS, confirme qual das duas placas está ativa.',
  ],
  [
    'Fonte e bateria',
    'Levam energia elétrica ao computador. Confira apenas sinais externos (LED, carregador bem encaixado, tomada com energia). Nunca abra fonte nem mexa em bateria estufada.',
  ],
  [
    'Vídeo (GPU / Placa gráfica)',
    'Gera a imagem enviada aos monitores. Antes de culpar driver ou placa, confira cabo, entrada escolhida no monitor e projeção (Windows + P).',
  ],
  [
    'Refrigeração (Cooler / Ventoinha)',
    'Tira o calor de dentro do equipamento. Sem abrir a máquina, veja se as saídas de ar não estão tapadas por papel, poeira acumulada ou superfície macia.',
  ],
]
export const glossary: [string, string][] = [
  [
    'Administrador',
    'Conta ou nível de permissão elevado que permite instalar programas, alterar serviços e mexer em configurações protegidas do sistema.',
  ],
  [
    'Active Directory (AD)',
    'Cadastro central da empresa no Windows Server onde ficam as contas de usuários, computadores e permissões do domínio.',
  ],
  [
    'APIPA',
    'IP automático de emergência (169.254.x.x) que o Windows cria sozinho quando não consegue receber um endereço do servidor DHCP.',
  ],
  [
    'Backup',
    'Cópia de segurança de arquivos ou configurações guardada em outro local autorizado (como OneDrive ou servidor) para evitar perda de dados.',
  ],
  [
    'BIOS',
    'Programa básico gravado na placa-mãe que inicia e testa as peças físicas antes de carregar o Windows. Nunca altere opções sem orientação do N2.',
  ],
  [
    'BitLocker',
    'Criptografia do Windows que protege os arquivos do disco se o notebook for perdido ou roubado. Mudanças na BIOS, TPM ou peças podem pedir a chave de recuperação.',
  ],
  [
    'Bluetooth',
    'Conexão sem fio de curto alcance usada para parear fones, mouses, teclados e acessórios próximos ao computador.',
  ],
  [
    'CIDR',
    'Jeito curto de escrever a máscara de rede depois de uma barra (ex.: /24 equivale a 255.255.255.0). Mostra quantos aparelhos cabem na sub-rede.',
  ],
  [
    'DHCP',
    'Serviço da rede que entrega automaticamente IP, máscara, gateway e DNS assim que o computador conecta no cabo ou no Wi-Fi.',
  ],
  [
    'DNS',
    'Funciona como a agenda de contatos da rede: traduz nomes fáceis (como intranet.empresa.com) no número IP do servidor.',
  ],
  [
    'Driver',
    'Programa tradutor que faz o Windows conversar direito com uma peça ou periférico (placa de vídeo, Wi-Fi, impressora, áudio).',
  ],
  [
    'Entra ID',
    'Serviço de contas corporativas em nuvem da Microsoft (antigo Azure AD), usado para entrar no Windows, Microsoft 365, Teams e OneDrive.',
  ],
  [
    'Firewall',
    'Barreira de segurança que filtra o tráfego de rede e libera ou bloqueia portas e conexões conforme regras da empresa ou do Windows.',
  ],
  [
    'FQDN',
    'Nome completo de um servidor na rede incluindo o domínio (ex.: srv-print01.empresa.local). Evita erro de busca quando há mais de um sufixo de rede.',
  ],
  [
    'Gateway',
    'É a “porta de saída” da rede local (normalmente o roteador). Se o PC não alcança o gateway, não acessa a internet nem outros setores.',
  ],
  [
    'GPO (Diretiva de Grupo)',
    'Pacote de regras automáticas que a TI aplica nos PCs da empresa para configurar segurança, impressoras, proxy e bloqueios.',
  ],
  [
    'ICMP',
    'Protocolo usado pelos comandos ping e tracert para testar alcance. Muitos firewalls bloqueiam ICMP sem impedir sites ou sistemas de abrir.',
  ],
  [
    'IP (Endereço IP)',
    'Número único que identifica cada computador, celular ou impressora dentro da rede — funciona como o endereço de uma casa.',
  ],
  ['LAN', 'Rede local (por cabo ou Wi-Fi) de um espaço fechado, como um setor, andar ou escritório.'],
  [
    'Latência',
    'Tempo que um sinal leva para ir até o servidor e voltar (medido em ms no ping). Quando sobe demais, causa atraso em chamadas e sistemas.',
  ],
  [
    'MAC (Endereço físico)',
    'Código de fábrica gravado em cada placa de rede (ex.: AA:BB:CC:11:22:33). No Wi-Fi, Windows e celulares modernos podem gerar um MAC aleatório por privacidade.',
  ],
  [
    'Máscara de sub-rede',
    'Define qual parte do endereço IP identifica a rede e qual parte identifica cada computador (ex.: 255.255.255.0).',
  ],
  [
    'N1 / N2',
    'N1 é o atendimento inicial e seguro (triagem e correções básicas); N2 trata casos avançados ou escalonados que podem exigir permissão de administrador ou atuação em servidor/rede.',
  ],
  [
    'NAT',
    'Recurso do roteador que deixa vários PCs com IP interno (privado) compartilharem o mesmo IP público para sair à internet.',
  ],
  [
    'Ping',
    'Teste rápido que envia pacotes ICMP até um IP ou site para verificar se há resposta e medir o tempo de ida e volta (latência).',
  ],
  [
    'Proxy',
    'Servidor intermediário por onde passa a internet da empresa para filtrar sites, pedir autenticação de rede e registrar acessos.',
  ],
  [
    'RAM (Memória)',
    'Memória rápida onde ficam os programas abertos naquele momento. Quando enche, o PC trava e começa a despejar dados no disco.',
  ],
  [
    'SMART',
    'Sistema interno de autodiagnóstico de SSDs e HDs que avisa quando o disco está desgastado ou começando a falhar na leitura.',
  ],
  [
    'SMB',
    'Protocolo do Windows usado para abrir pastas compartilhadas na rede (\\\\servidor\\pasta) e enviar impressões para filas compartilhadas (porta 445).',
  ],
  [
    'Spooler',
    'Serviço do Windows que gerencia a fila de impressão. Quando trava, os documentos ficam presos até o serviço voltar ao normal.',
  ],
  [
    'SSD',
    'Disco de armazenamento eletrônico, bem mais rápido que o HD tradicional porque não tem peças mecânicas.',
  ],
  [
    'SSID',
    'Nome visível da rede Wi-Fi (ex.: Empresa-Corp), exibido ao clicar no ícone de Wi-Fi perto do relógio.',
  ],
  [
    'TPM',
    'Chip de segurança na placa-mãe usado pelo Windows 11, BitLocker e Windows Hello para guardar chaves de criptografia protegidas.',
  ],
  [
    'UEFI',
    'Interface moderna que substituiu a BIOS antiga na inicialização do computador: suporta discos maiores, inicialização rápida e Secure Boot.',
  ],
  [
    'VLAN',
    'Divisão lógica dentro da mesma rede física para separar computadores de setores, câmeras, telefones IP e Wi-Fi de visitantes.',
  ],
  [
    'VPN',
    'Túnel criptografado pela internet que liga o notebook à rede interna da empresa com segurança quando a pessoa trabalha fora do escritório.',
  ],
  [
    'WAN',
    'Rede de longa distância que conecta o escritório à internet ou interliga filiais (ex.: link de operadora ou MPLS).',
  ],
  [
    '802.1X / NAC',
    'Controle de acesso à rede que exige autenticação (certificado ou credencial) na porta do switch ou Wi-Fi antes de liberar a VLAN corporativa.',
  ],
  [
    'CUPS',
    'Serviço padrão de gerenciamento de filas e drivers de impressão em sistemas Linux e macOS (porta 631 IPP).',
  ],
  [
    'Intune',
    'Plataforma de gerenciamento de dispositivos (MDM/MAM) da Microsoft que aplica políticas, apps e verifica conformidade para acessar o Microsoft 365.',
  ],
  [
    'Kerberos',
    'Protocolo principal de autenticação do Active Directory baseado em tickets criptografados e relógio sincronizado (porta 88).',
  ],
  [
    'LDAP',
    'Protocolo usado para consultar e autenticar objetos (usuários, grupos, computadores) no Active Directory (porta 389 / LDAPS 636).',
  ],
  [
    'Minidump',
    'Arquivo pequeno (.dmp em C:\\Windows\\Minidump) gravado durante uma Tela Azul (BSOD) com a pilha do erro para análise N2/N3.',
  ],
  [
    'PoE (Power over Ethernet)',
    'Tecnologia que envia energia elétrica e dados pelo mesmo cabo de rede RJ-45 para alimentar telefones IP, Access Points e câmeras.',
  ],
  [
    'PRT (Primary Refresh Token)',
    'Token principal do Microsoft Entra ID guardado no Windows que permite logon único (SSO) transparente em Teams, OneDrive e Outlook.',
  ],
  [
    'SPF / DKIM / DMARC',
    'Registros DNS de autenticação de e-mail usados para provar que o servidor remetente está autorizado e evitar rejeição/spam (NDR 5.7.1).',
  ],
  [
    'systemd',
    'Gerenciador padrão de inicialização e serviços nas distribuições Linux modernas (controlado por systemctl e journalctl).',
  ],
]
export const checklists = [
  [
    'Manutenção preventiva',
    'Confirmar autorização, horário combinado e se os arquivos estão salvos (backup)',
    'Conferir saídas de ar, cabos e estado físico externo do equipamento',
    'Checar espaço livre em disco e alertas do Windows',
    'Conferir atualizações do Windows e status do antivírus corporativo',
    'Testar os programas principais junto com o usuário',
    'Anotar o que foi feito e qualquer pendência encontrada',
  ],
  [
    'Configuração de computador',
    'Conferir etiqueta de patrimônio e modelo da máquina',
    'Confirmar se a versão do Windows segue o padrão da empresa',
    'Conferir atualizações, drivers e antivírus com a TI',
    'Testar rede, relógio/fuso horário e vínculo com o domínio ou Entra ID',
    'Conferir aplicativos liberados, pastas de rede e impressoras do setor',
    'Pedir para o usuário testar o login e registrar a entrega',
  ],
  [
    'Troca de computador (migração)',
    'Confirmar se o OneDrive ou backup autorizado terminou de sincronizar os arquivos do usuário',
    'Anotar impressoras, pastas mapeadas e programas específicos instalados no PC antigo',
    'Testar no PC novo o login do usuário, VPN, e-mail, pastas de rede e impressoras',
    'Conferir certificados digitais, tokens USB ou periféricos específicos do usuário',
    'Confirmar com o usuário que não ficou nenhum arquivo importante só na máquina antiga',
    'Registrar patrimônio antigo e novo no chamado e encaminhar o PC recolhido para estoque ou reparo',
  ],
  [
    'Instalação de impressora',
    'Conferir modelo, local da impressora e tipo de conexão (rede ou USB)',
    'Confirmar o nome oficial da fila e se o usuário tem permissão para imprimir nela',
    'Pedir o driver aprovado à TI se o Windows não instalar automaticamente',
    'Adicionar a impressora pelo caminho autorizado e conferir a porta ou fila configurada',
    'Imprimir uma página de teste e retirar a folha da bandeja',
    'Testar a impressão direto no programa que o usuário usa e registrar no chamado',
  ],
]
export interface ErrorCode {
  code: string
  area:
    | 'Rede/DNS'
    | 'Impressão'
    | 'Sistema/BSOD'
    | 'Domínio/Acesso'
    | 'Dispositivos'
    | 'Windows Update'
    | 'AD/Entra ID'
    | 'Microsoft 365'
    | 'Linux'
  summary: string
  check: string
  flowId?: string
}
export const errorCodes: ErrorCode[] = [
  {
    code: 'Evento 4199 (Tcpip)',
    area: 'Rede/DNS',
    summary: 'O Windows detectou conflito de IPv4 — outro aparelho pode estar usando o mesmo IP na rede.',
    check:
      'Confira ipconfig /all, o horário e qual placa estava ativa no log Sistema. Não coloque IP fixo na mão; peça para a equipe de rede revisar o DHCP.',
    flowId: 'ip',
  },
  {
    code: 'Evento 1014 (DNS Client)',
    area: 'Rede/DNS',
    summary: 'O PC tentou consultar o servidor DNS (tradutor de nomes) e não recebeu resposta a tempo.',
    check:
      'Teste com nslookup usando um endereço da empresa e veja se o problema ocorre no cabo, no Wi-Fi ou só com a VPN ligada.',
    flowId: 'rede',
  },
  {
    code: '0x80070035',
    area: 'Rede/DNS',
    summary: 'Caminho de rede não encontrado ao tentar abrir uma pasta compartilhada ou servidor SMB (compartilhamento Windows).',
    check:
      'Confira se há rede, se o DNS resolve o nome do servidor e se a VPN está ligada. Veja também se outro PC do setor abre a mesma pasta.',
    flowId: 'pasta',
  },
  {
    code: '0x0000011b',
    area: 'Impressão',
    summary:
      'Bloqueio de segurança do Windows (PrintNightmare / proteção RPC) impedindo o PC de conectar numa impressora compartilhada.',
    check:
      'Veja se outros PCs também dão esse erro no mesmo servidor de impressão. Não mexa no Registro por conta própria; encaminhe para quem administra o servidor de impressão.',
    flowId: 'compartilhada',
  },
  {
    code: '0x00000709',
    area: 'Impressão',
    summary:
      'O Windows não conseguiu definir a impressora padrão ou falar com a fila compartilhada (nome incorreto, falta de permissão ou bloqueio RPC).',
    check:
      'Confirme o nome exato do servidor e da fila. Veja se o serviço Spooler (fila de impressão) está rodando antes de encaminhar.',
    flowId: 'compartilhada',
  },
  {
    code: '0x80070005',
    area: 'Domínio/Acesso',
    summary:
      'Acesso negado (E_ACCESSDENIED): a conta não tem permissão para abrir a pasta, instalar o programa ou concluir a ação.',
    check:
      'Não confunda com erro de senha: o login funcionou, mas falta permissão no perfil. Anote o recurso exato e peça liberação ao responsável.',
    flowId: 'login',
  },
  {
    code: 'Evento 4625 / 4740',
    area: 'Domínio/Acesso',
    summary: '4625 significa tentativa de login que falhou; 4740 significa conta bloqueada no domínio (Active Directory).',
    check:
      'Pare de tentar a senha para não estender o bloqueio. Veja se há sessão antiga aberta em celular ou outro PC e acione a equipe de acessos.',
    flowId: 'login',
  },
  {
    code: 'Relação de confiança (1789)',
    area: 'Domínio/Acesso',
    summary: 'O computador perdeu o vínculo de confiança com o domínio Windows (Active Directory) e não consegue validar logins da rede.',
    check:
      'Não peça a senha do usuário nem tire o PC do domínio sem autorização. Anote o nome da máquina e encaminhe para a equipe de AD.',
    flowId: 'dominio',
  },
  {
    code: 'Código 10 (Gerenc. Disp.)',
    area: 'Dispositivos',
    summary: 'O dispositivo não conseguiu iniciar no Gerenciador de Dispositivos (geralmente driver corrompido, firmware ou falha na peça).',
    check:
      'Anote exatamente qual peça deu erro e se houve atualização recente. Não baixe drivers de sites desconhecidos.',
    flowId: 'driver',
  },
  {
    code: 'Código 28 (Gerenc. Disp.)',
    area: 'Dispositivos',
    summary: 'O Windows detectou o dispositivo, mas o driver dele ainda não está instalado.',
    check:
      'Confirme se o hardware é homologado pela empresa e peça o pacote de driver aprovado à equipe responsável.',
    flowId: 'driver',
  },
  {
    code: 'Código 43 (Gerenc. Disp.)',
    area: 'Dispositivos',
    summary: 'O Windows parou o dispositivo porque ele acusou falha (muito comum em portas USB e placa de vídeo/GPU).',
    check:
      'Se for USB, teste em outra porta direto no PC (sem hub). Se for vídeo, veja se começou logo após atualizar o driver.',
    flowId: 'usb',
  },
  {
    code: 'Evento 41 (Kernel-Power)',
    area: 'Sistema/BSOD',
    summary: 'O PC reiniciou de forma brusca, sem desligar direito (queda de luz, botão segurado, superaquecimento ou falha elétrica).',
    check:
      'Pergunte se faltou energia, se a máquina esquentou demais ou se alguém forçou o desligamento no botão. Sozinho, esse código não prova fonte queimada.',
    flowId: 'energia',
  },
  {
    code: 'Evento 7 / 153 (disk)',
    area: 'Sistema/BSOD',
    summary:
      'Sinal de problema de leitura ou gravação no disco: evento 7 indica setor com defeito e 153 mostra que o Windows precisou repetir uma leitura/gravação (E/S).',
    check:
      'Priorize salvar os arquivos do usuário antes de rodar testes pesados. Anote o número do disco e acione infraestrutura ou backup.',
    flowId: 'disco',
  },
  {
    code: 'MEMORY_MANAGEMENT',
    area: 'Sistema/BSOD',
    summary:
      'Tela azul ligada ao controle de memória do Windows (pode ser driver com bug, arquivo corrompido do sistema ou pente de RAM com falha).',
    check:
      'Anote o código, o horário e o que a pessoa estava fazendo. Esse aviso sozinho não garante defeito físico na memória RAM.',
    flowId: 'azul',
  },
  {
    code: 'WHEA_UNCORRECTABLE_ERROR',
    area: 'Sistema/BSOD',
    summary:
      'Tela azul de erro grave de hardware detectado pela própria máquina (processador, placa-mãe, energia ou SSD/NVMe).',
    check:
      'Pare testes pesados, garanta que os arquivos importantes estejam salvos e encaminhe o equipamento para diagnóstico de hardware.',
    flowId: 'azul',
  },
  {
    code: 'INACCESSIBLE_BOOT_DEVICE',
    area: 'Sistema/BSOD',
    summary:
      'O Windows não conseguiu ler o disco do sistema ao ligar (pode ser driver de disco, atualização que falhou ou pendrive espetado).',
    check:
      'Tire qualquer pendrive ou HD externo e veja se houve atualização recente ou mudança na BIOS/BitLocker. Não formate o disco.',
    flowId: 'azul',
  },
  {
    code: 'CRITICAL_PROCESS_DIED',
    area: 'Sistema/BSOD',
    summary:
      'Um processo essencial do próprio Windows parou de repente e obrigou a máquina a reiniciar.',
    check:
      'Veja se o PC voltou normal depois de reiniciar e se o erro se repete em algum app específico. Confira o log Sistema e atualizações recentes.',
    flowId: 'azul',
  },
  {
    code: 'VIDEO_TDR_FAILURE',
    area: 'Sistema/BSOD',
    summary:
      'O driver da placa de vídeo (GPU) travou e o Windows não conseguiu reiniciá-lo a tempo — bem comum em vídeos, reuniões ou após atualizar o driver.',
    check:
      'Anote o arquivo exibido na tela azul, se acontece em chamadas de vídeo e se o driver gráfico foi atualizado há pouco tempo.',
    flowId: 'driver',
  },
  {
    code: '0x80240034 / 0x800f0922',
    area: 'Windows Update',
    summary: 'O Windows não conseguiu baixar ou concluir uma atualização (falta de espaço, corte de rede/VPN ou serviço pendente).',
    check:
      'Veja quanto espaço livre há em C:, se o PC alcança o servidor de atualizações (WSUS ou internet) e qual foi a última atualização tentada.',
    flowId: 'atualizacao',
  },
  {
    code: '0x80070070',
    area: 'Windows Update',
    summary: 'Faltou espaço em disco para baixar, extrair ou concluir a atualização ou cópia de arquivo.',
    check:
      'Confira o espaço livre em C: com Get-Volume ou no Explorador. Não apague arquivos do usuário sem pedir; use limpeza aprovada ou peça apoio.',
    flowId: 'disco',
  },
  {
    code: 'BitLocker Recovery',
    area: 'Sistema/BSOD',
    summary: 'O chip de segurança (TPM) percebeu mudança na inicialização (pendrive espetado, atualização de BIOS/firmware ou troca de peça) e pediu a chave de recuperação.',
    check:
      'Tire pendrives e reinicie uma vez para testar. Se a tela continuar, anote o ID da chave (8 primeiros caracteres) e peça a chave pelo fluxo oficial do AD/Entra ID.',
    flowId: 'bitlocker',
  },
  {
    code: 'NET::ERR_CERT_DATE_INVALID',
    area: 'Rede/DNS',
    summary: 'O navegador bloqueou o site HTTPS porque o certificado de segurança parece expirado ou a data/hora do PC está errada.',
    check:
      'Confira data, hora e fuso horário da estação (Get-Date). Nunca clique em “Avançar mesmo assim” para pular o alerta de segurança.',
    flowId: 'certificado',
  },
  {
    code: 'Evento 4740 (Security / AD)',
    area: 'AD/Entra ID',
    summary: 'Conta de usuário foi bloqueada no Active Directory; o campo “Caller Computer Name” aponta qual máquina originou as tentativas.',
    check:
      'Verifique credenciais antigas em cmdkey /list, celular/ActiveSync, sessões RDP abertas e tarefas agendadas antes de apenas desbloquear.',
    flowId: 'bloqueio_recorrente',
  },
  {
    code: 'Evento 4625 (Logon Failure)',
    area: 'AD/Entra ID',
    summary: 'Falha de logon registrada no Windows/AD (substatus 0xC000006A = senha incorreta; 0xC0000234 = conta bloqueada; 0xC0000072 = desabilitada).',
    check:
      'Anote o Substatus, o nome do processo e o endereço IP de origem para isolar se o erro vem do usuário ou de um serviço com senha antiga.',
    flowId: 'bloqueio_recorrente',
  },
  {
    code: 'Evento 4771 / KRB_AP_ERR_SKEW',
    area: 'AD/Entra ID',
    summary: 'Pré-autenticação Kerberos falhou (senha inválida, conta bloqueada ou diferença de relógio maior que 5 minutos com o DC).',
    check:
      'Compare Get-Date com o horário oficial e confira w32tm /query /status e klist.',
    flowId: 'kerberos_ntlm',
  },
  {
    code: 'Evento 5719 (NETLOGON)',
    area: 'AD/Entra ID',
    summary: 'A estação não conseguiu estabelecer canal seguro com nenhum Controlador de Domínio durante a inicialização.',
    check:
      'Confirme se a rede/DNS interno subiu antes do login e teste Test-ComputerSecureChannel quando conectado à LAN ou VPN.',
    flowId: 'confianca_ad',
  },
  {
    code: 'Evento 1058 / 1129 (GroupPolicy)',
    area: 'AD/Entra ID',
    summary: 'O Windows não conseguiu ler o arquivo gpt.ini no compartilhamento SYSVOL do domínio para aplicar uma GPO.',
    check:
      'Valide conectividade DNS/SMB (porta 445) até o DC e rode gpresult /r para identificar qual política falhou.',
    flowId: 'gpo_conflito',
  },
  {
    code: 'AADSTS53003',
    area: 'AD/Entra ID',
    summary: 'Acesso bloqueado por política de Acesso Condicional do Microsoft Entra ID (localização, dispositivo não conforme ou app não aprovado).',
    check:
      'Anote o Correlation ID e confira conformidade no Portal da Empresa (Intune) e estado em dsregcmd /status.',
    flowId: 'acesso_condicional',
  },
  {
    code: 'AADSTS50076 / 50074',
    area: 'AD/Entra ID',
    summary: 'Autenticação multifator (MFA) exigida para concluir o login no Microsoft 365 / Entra ID.',
    check:
      'Confirme se o Authenticator está sincronizado no horário correto ou se o usuário trocou de celular e precisa de redefinição de MFA autorizada.',
    flowId: 'acesso_condicional',
  },
  {
    code: 'NDR 550 5.1.1 / 5.4.1',
    area: 'Microsoft 365',
    summary: 'E-mail devolvido porque o endereço do destinatário não existe ou foi recusado pelo domínio de destino.',
    check:
      'Confira letra por letra o endereço digitado e limpe sugestões antigas do autocompletar do Outlook antes de reenviar.',
    flowId: 'exchange_ndr',
  },
  {
    code: 'NDR 550 5.7.1 / 5.7.515',
    area: 'Microsoft 365',
    summary: 'Mensagem recusada por política de segurança, lista de bloqueio ou falha de autenticação SPF/DKIM/DMARC.',
    check:
      'Guarde o cabeçalho completo da devolução (NDR) e acione o time de Mensageria/M365 sem repetir disparos em massa.',
    flowId: 'exchange_ndr',
  },
  {
    code: '802.1X / EAP Failed',
    area: 'Rede/DNS',
    summary: 'A porta do switch ou o Wi-Fi corporativo recusou a autenticação 802.1X (certificado ausente/expirado ou credencial inválida).',
    check:
      'Confira validade do certificado em certmgr.msc / certutil e verifique se a estação caiu em VLAN de quarentena ou sem IP.',
    flowId: 'nac8021x',
  },
  {
    code: 'EACCES / Permission denied',
    area: 'Linux',
    summary: 'A conta Linux não tem permissão de leitura, escrita ou execução (rwx) na pasta, arquivo ou socket solicitado.',
    check:
      'Inspecione dono, grupo e permissões com ls -la && id antes de pedir ajuste de grupo ou ownership. Evite chmod 777.',
    flowId: 'linux_permissoes',
  },
  {
    code: 'ENOSPC / No space left',
    area: 'Linux',
    summary: 'Partição Linux atingiu 100% de capacidade em blocos (df -h) ou esgotou a tabela de inodes (df -i).',
    check:
      'Rode df -h e df -i para diferenciar disco cheio de inodes esgotados e localize os maiores diretórios com du -sh.',
    flowId: 'linux_disco',
  },
  {
    code: 'dpkg/lock-frontend',
    area: 'Linux',
    summary: 'Outro gerenciador de pacotes (como unattended-upgrades ou apt) já está operando no sistema Ubuntu/Debian.',
    check:
      'Verifique processos ativos antes de agir; aguarde a conclusão automática para não corromper o banco de pacotes.',
    flowId: 'linux_pacotes',
  },
  {
    code: 'systemd Unit Failed',
    area: 'Linux',
    summary: 'Um serviço gerenciado pelo systemd falhou ao iniciar ou caiu inesperadamente no Linux.',
    check:
      'Execute systemctl status <serviço> e journalctl -xeu <serviço> -n 30 --no-pager para ler o motivo exato da queda.',
    flowId: 'linux_servicos',
  },
]
export { shortcuts } from './shortcuts'
export interface ChecklistItemGuide {
  where: string
  alert: string
}

export interface ChecklistMeta {
  procedureQuery?: string
  procedureLabel?: string
  items: ChecklistItemGuide[]
}

export const checklistMeta: ChecklistMeta[] = [
  {
    items: [
      {
        where: 'Alinhe com o usuário antes de fechar apps e confirme sincronização do OneDrive (ícone da nuvem perto do relógio).',
        alert: 'Alerta: não prossiga se houver planilhas/sistemas abertos sem salvar ou sincronização pausada com erro.',
      },
      {
        where: 'Inspecione a base e laterais do equipamento, fonte de energia e encaixes de vídeo/rede.',
        alert: 'Alerta: poeira espessa nas grades, cheiro de queimado, cabo descascado ou pino torto exigem parada imediata.',
      },
      {
        where: 'Abra Este Computador (Windows + E) para ver a barra do Disco Local (C:) e cheque a Central de Notificações.',
        alert: 'Alerta: barra do disco C: vermelha (abaixo de 15% ou ~15 GB livres) ou aviso de integridade SMART do SSD.',
      },
      {
        where: 'Windows + I › Windows Update e ícone de escudo (Segurança do Windows) perto do relógio.',
        alert: 'Alerta: atualizações falhando repetidamente, reinicialização pendente antiga ou antivírus desativado/desatualizado.',
      },
      {
        where: 'Peça para o usuário abrir o ERP/navegador, e-mail e pastas de rede habituais na sua frente.',
        alert: 'Alerta: lentidão anormal ao abrir, erro de certificado ou tela travada ao logar.',
      },
      {
        where: 'Registre no sistema de chamados o que foi verificado, atualizações pendentes ou desgaste físico observado.',
        alert: 'Alerta: nunca inclua senhas, chaves de recuperação ou dados pessoais desnecessários no chamado.',
      },
    ],
  },
  {
    items: [
      {
        where: 'Confira a etiqueta física colada no gabinete/base do notebook e confirme o serial via Get-CimInstance Win32_BIOS.',
        alert: 'Alerta: etiqueta ausente, ilegível ou patrimônio divergente do chamado precisa ser reportado à gestão de ativos.',
      },
      {
        where: 'Pressione Windows + R, digite winver e pressione Enter para conferir edição (Pro/Enterprise) e build.',
        alert: 'Alerta: Windows Home em ambiente corporativo ou compilação fora do suporte da empresa.',
      },
      {
        where: 'Verifique Windows Update, Gerenciador de Dispositivos (devmgmt.msc) e status do EDR/antivírus corporativo.',
        alert: 'Alerta: triângulo amarelo em driver crítico (rede/vídeo/chipset) ou agente de segurança ausente.',
      },
      {
        where: 'Teste cabo/Wi-Fi, confirme fuso horário (Hora e idioma) e rode dsregcmd /status ou nltest /sc_verify.',
        alert: 'Alerta: relógio fora do horário (>5 min quebra Kerberos) ou estação fora do domínio/Entra ID.',
      },
      {
        where: 'Confira apps homologados no Menu Iniciar, unidades mapeadas em Windows + E e filas em Impressoras e scanners.',
        alert: 'Alerta: atalho quebrado, unidade de rede com X vermelho ou impressora apontando para porta WSD em vez de TCP/servidor.',
      },
      {
        where: 'Deixe o próprio usuário digitar a senha, testar e-mail/Teams/sistema e assinar/confirmar o recebimento no chamado.',
        alert: 'Alerta: nunca peça a senha do usuário nem entregue a estação logada na conta de suporte.',
      },
    ],
  },
  {
    procedureQuery: 'Migração segura de estação',
    procedureLabel: 'Ver passo a passo completo em Procedimentos',
    items: [
      {
        where: 'Clique no ícone da nuvem do OneDrive perto do relógio e confira se aparece “Seus arquivos estão sincronizados”.',
        alert: 'Alerta: arquivos pendentes, ícone com X vermelho ou pastas fora do backup (ex.: pasta raiz C:\\Projetos).',
      },
      {
        where: 'No PC antigo, rode net use (pastas), Get-Printer (impressoras) e confira Aplicativos instalados (Windows + I › Aplicativos).',
        alert: 'Alerta: esquecer sistemas legados, plugins fiscais ou impressoras fiscais/etiquetadoras específicos do setor.',
      },
      {
        where: 'No PC novo, teste login do usuário, VPN, Outlook/webmail, abertura de arquivos na rede e uma página de teste.',
        alert: 'Alerta: erro de acesso condicional/Intune, perfil temporário (C:\\Users\\TEMP) ou VPN sem rota interna.',
      },
      {
        where: 'Confira Certificados (certmgr.msc), tokens A3 USB, leitores de crachá/código de barras e bases dock.',
        alert: 'Alerta: certificado A1 salvo apenas no PC antigo que ainda precisa ser migrado pelo fluxo autorizado.',
      },
      {
        where: 'Revise com o usuário Área de Trabalho, Documentos, Downloads, Favoritos do navegador e assinaturas de e-mail.',
        alert: 'Alerta: nunca formate ou devolva o PC antigo antes da confirmação expressa do usuário.',
      },
      {
        where: 'Anote patrimônio antigo e novo no chamado oficial e encaminhe a máquina recolhida pelo fluxo de estoque/TI.',
        alert: 'Alerta: confirmar status do BitLocker/inventário antes de encerrar a entrega.',
      },
    ],
  },
  {
    procedureQuery: 'impressora',
    procedureLabel: 'Ver procedimento completo de impressora',
    items: [
      {
        where: 'Veja a etiqueta frontal/traseira da impressora, anote o modelo exato e confira se usa cabo USB ou rede/servidor.',
        alert: 'Alerta: painel com alerta físico (papel, tampa, toner) ou cabo solto impedem qualquer teste no Windows.',
      },
      {
        where: 'Consulte a documentação da TI ou compare em um PC vizinho do mesmo setor o nome oficial da fila compartilhada.',
        alert: 'Alerta: instalar fila errada ou sem permissão no AD gera erro de acesso negado ao imprimir.',
      },
      {
        where: 'Windows + I › Bluetooth e dispositivos › Impressoras e scanners; se pedir driver, use apenas pacote homologado pela TI.',
        alert: 'Alerta: nunca baixe drivers de sites de terceiros nem use driver genérico que quebre frente/verso ou bandeja.',
      },
      {
        where: 'Em Propriedades da impressora › aba Portas, confirme se aponta para porta TCP/IP fixa, fila de servidor ou USB correta.',
        alert: 'Alerta: porta WSD costuma deixar a impressora “Offline” após troca de IP ou reinício.',
      },
      {
        where: 'Em Impressoras e scanners › selecione a impressora › Imprimir página de teste e retire a folha da bandeja.',
        alert: 'Alerta: folha com caracteres ilegíveis (driver errado) ou trabalho preso na fila em “Erro”.',
      },
      {
        where: 'Peça para o usuário imprimir 1 página real no app usado no dia a dia (ERP, PDF, Word) e registre fila/patrimônio no chamado.',
        alert: 'Alerta: se só o PDF travar, oriente testar “Imprimir como imagem” no Adobe Reader.',
      },
    ],
  },
]

export const tools = [
  'Comandos',
  'Checklists',
  'Glossário',
  'Códigos de erro',
  'Hardware',
  'Multi-fabricante',
  'Sub-rede',
  'CIDR',
  'Portas e protocolos',
  'IPs privados',
  'Cabeamento e Infra',
]

export const toolDescriptions: string[] = [
  '60 comandos Windows e Linux comentados, com alertas de segurança e guia para abrir o terminal certo.',
  'Listas rápidas de conferência para manutenção, setup, migração e instalação de impressora.',
  'Tradução direta das principais siglas e termos usados em chamados e roteiros.',
  'Consulta rápida de Event IDs, códigos Windows, AD/Entra ID, M365 e Linux.',
  'Identificação visual de portas, cabos e peças físicas, mais conversor de armazenamento.',
  'Atalhos de BIOS/UEFI, diagnósticos embarcados e serial por fabricante (Dell, Lenovo, HP etc.).',
  'Calcula máscara, wildcard, faixa utilizável e valida se o gateway pertence à sub-rede.',
  'Converte prefixo CIDR (ex.: /24) em máscara decimal (ex.: 255.255.255.0) e vice-versa.',
  'Referência de portas TCP/UDP mais usadas e códigos de erro HTTP 4xx/5xx.',
  'Faixas privadas, APIPA, CGNAT, loopback e analisador de endereço MAC.',
  'Pinagem RJ-45 (T568A/B), categorias de cabo, PoE, canais Wi-Fi e camadas OSI.',
]

export const toolGroups: { label: string; indices: number[] }[] = [
  { label: 'Essenciais N1', indices: [0, 1, 2, 3, 4, 5] },
  { label: 'Redes e Avançado', indices: [6, 7, 8, 9, 10] },
]

export const commandSearchAliases: Record<string, string> = {
  ipconfig: 'internet sem rede sem internet wifi cabo ip caiu',
  'ipconfig /all': 'internet sem rede sem internet wifi cabo dhcp dns mac',
  'ipconfig /flushdns': 'internet site nao abre dns cache reiniciar rede',
  'ping 192.168.1.1': 'internet sem rede sem internet caiu latencia conectividade',
  'nslookup example.com': 'internet site nao abre dns nome dominio',
  'tracert -d 192.168.1.1': 'internet rota salto lento rede caiu',
  'netsh wlan show interfaces': 'internet wifi wi-fi sem rede sinal caiu',
  'netsh wlan show wlanreport': 'internet wifi wi-fi queda relatorio caiu',
  'Get-NetIPConfiguration': 'internet sem rede sem internet ip gateway dns',
  'Get-NetAdapter': 'internet placa cabo wifi sem rede velocidade',
  'Get-NetConnectionProfile': 'internet rede publica privada dominio sem internet',
  'Test-NetConnection -ComputerName example.com -Port 443': 'internet site porta firewall vpn sistema nao abre',
  'Resolve-DnsName example.com': 'internet dns site nao abre',
  'ip -br a': 'internet linux sem rede ip cabo wifi',
  'nmcli device status': 'internet linux wifi sem rede',
  'net use': 'pasta unidade mapeada rede servidor',
  'whoami /groups': 'senha login conta permissao acesso grupo usuario bloqueado lockout ad',
  'cmdkey /list': 'senha credencial salva login outlook pasta usuario bloqueado lockout ad',
  'gpupdate /force': 'reiniciar logoff politica gpo atualizar impressora pasta',
  'w32tm /query /status': 'relogio hora senha login kerberos certificado reiniciar',
  'klist': 'senha login kerberos ticket dominio usuario bloqueado lockout ad',
  'dsregcmd /status': 'login conta microsoft sso entra id senha usuario bloqueado lockout ad',
  'Test-ComputerSecureChannel': 'usuario bloqueado lockout conta bloqueada ad dominio confianca',
  'nltest /dsgetdc:empresa.local': 'usuario bloqueado lockout conta bloqueada ad dominio dc',
  taskmgr: 'lento travando pc travando notebook travando desempenho reiniciar cpu ram disco',
  'Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, WorkingSet64':
    'lento travando memoria ram pc travando desempenho',
  'Get-Volume': 'lento disco cheio espaco travando',
  'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus':
    'lento disco ssd hd saude travando smart',
  'sfc /scannow': 'lento travando tela azul erro sistema reparar reiniciar',
  'Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10':
    'tela azul atualizacao reiniciar erro recente',
  'Get-WinEvent -LogName System -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName':
    'tela azul erro travando log reiniciar',
  'powercfg /batteryreport': 'bateria descarregando energia notebook',
  'Get-Printer | Select-Object Name, PrinterStatus, PortName': 'impressora imprimir fila travada offline',
  'Get-Service Spooler': 'impressora imprimir fila presa travada servico reiniciar spooler',
  'lpstat -p -d': 'impressora linux imprimir fila',
  'systemctl status cups': 'impressora linux servico reiniciar cups fila',
  'df -h': 'lento linux disco cheio espaco',
  'free -h && uptime': 'lento linux memoria ram travando cpu',
  'certutil -user -store my': 'certificado vpn wifi senha login',
}

export const glossarySearchAliases: Record<string, string> = {
  'Active Directory (AD)': 'senha login conta usuario bloqueada dominio',
  Administrador: 'senha admin elevacao permissao uac instalar',
  Backup: 'copia seguranca arquivo perder dados formatar',
  BIOS: 'ligar boot tela preta iniciar firmware',
  BitLocker: 'senha chave recuperacao criptografia disco tpm',
  Bluetooth: 'fone mouse teclado sem fio parear audio',
  Driver: 'lento travando video som impressora wifi erro',
  'Entra ID': 'senha login conta microsoft 365 outlook teams',
  Firewall: 'internet bloqueio porta site nao abre seguranca',
  Kerberos: 'senha login ticket dominio relogio hora',
  Latência: 'lento internet travando atraso ping chamada',
  'N1 / N2': 'nivel suporte atendimento escalar iniciante avancado',
  Ping: 'internet sem rede teste lento latencia',
  'PRT (Primary Refresh Token)': 'senha login sso microsoft outlook teams',
  'RAM (Memória)': 'lento travando memoria pc travando desempenho',
  SMART: 'lento disco hd ssd erro falha travando',
  Spooler: 'impressora fila presa travada imprimir',
  SSD: 'lento disco hd travando rapido armazenamento',
  SSID: 'wifi wi-fi nome rede sem fio internet',
  UEFI: 'ligar boot inicializacao bios secure boot',
  VPN: 'senha acesso remoto internet fora escritorio',
  WAN: 'internet link operadora filial rede',
  '802.1X / NAC': 'senha login certificado wifi porta rede',
}

export const indexes = [
  commands.flat().join(' ') +
    ' ' +
    Object.values(commandSearchAliases).join(' ') +
    ' destino porta tcp personalizado linux bash systemd nmcli klist nltest',
  checklists.flat().join(' '),
  glossary.flat().join(' ') + ' ' + Object.values(glossarySearchAliases).join(' '),
  errorCodes.map((e) => [e.code, e.area, e.summary, e.check].join(' ')).join(' '),
  parts.flat().join(' ') +
    ' conversor bytes mb gb gib mib armazenamento memória hdmi displayport vga dvi usb-c thunderbolt dimm so-dimm ddr4 ddr5 nvme sata m.2 placa-mae cmos tpm fonte atx eps pcie led power keystone sfp fusora toner rolete kensington pinhole',
  'dell lenovo hp acer asus apple mac brother epson ricoh kyocera bios uefi boot epsa vantage service tag led bipe dock',
  'calculadora ipv4 máscara sub-rede broadcast wildcard gateway vlsm',
  'conversor máscara prefixo cidr',
  ports.flat().join(' ') + ' ' + httpCodes.flat().join(' ') + ' http erro web proxy',
  ranges.flat().join(' ') + ' ' + specialRanges.flat().join(' ') + ' mac oui aleatorio randomico nac',
  'T568A T568B cabo RJ45 pinagem cores poe 802.3af 802.3at cat6 cat6a fibra sfp wifi canais osi camada',
]
export const glossaryByTerm = new Map<string, string>(glossary.map(([term, def]) => [term, def]))
export const normalizedToolIndexes = indexes.map((idx, i) => normalize((tools[i] ?? '') + ' ' + idx))
export const normalizedCommands = commands.map((row) =>
  normalize(row.join(' ') + ' ' + (commandSearchAliases[row[1]] ?? '')),
)
export const normalizedParts = parts.map((row) => normalize(row.join(' ')))
export const normalizedGlossary = glossary.map((row) =>
  normalize(row.join(' ') + ' ' + (glossarySearchAliases[row[0]] ?? '')),
)
export const normalizedErrors = errorCodes.map((e) =>
  normalize([e.code, e.area, e.summary, e.check].join(' ')),
)
