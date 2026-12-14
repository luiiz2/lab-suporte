import { normalize } from './tickets'

export const commands = [
  ['CMD', 'ipconfig', 'Mostra o endereço IP e o gateway (roteador padrão) da conexão ativa.'],
  [
    'CMD',
    'ipconfig /all',
    'Mostra detalhes completos da rede: servidor DHCP (quem entrega o IP), DNS (tradutor de nomes) e endereço físico (MAC). Não publique a saída completa.',
  ],
  [
    'CMD',
    'ping 192.168.1.1',
    'Envia pacotes de teste para o endereço informado (substitua pelo gateway autorizado). Tempo baixo e resposta confirmam alcance; sem resposta pode ser apenas bloqueio de firewall.',
  ],
  [
    'CMD',
    'nslookup example.com',
    'Testa se o DNS consegue traduzir o nome de um site/servidor em endereço IP. Confira a resposta exibida abaixo do bloco do servidor.',
  ],
  [
    'CMD',
    'tracert -d 192.168.1.1',
    'Mostra o caminho (roteadores/saltos) que a conexão percorre até o destino autorizado. Linhas com * podem significar apenas que aquele roteador não responde ao teste.',
  ],
  [
    'CMD',
    'route print -4',
    'Mostra para qual placa de rede ou túnel VPN o Windows envia o tráfego de cada destino IPv4.',
  ],
  [
    'CMD',
    'netsh wlan show interfaces',
    'Exibe detalhes da conexão Wi-Fi atual: nome da rede (SSID), canal, frequência (2,4 ou 5 GHz), velocidade e porcentagem de força do sinal.',
  ],
  ['CMD', 'net use', 'Lista as pastas de rede mapeadas (ex.: unidade Z:) na sessão atual e se estão conectadas.'],
  ['CMD', 'hostname', 'Mostra o nome deste computador na rede corporativa. Preserve o padrão interno.'],
  ['CMD', 'whoami /groups', 'Mostra qual usuário está logado e de quais grupos de permissão ele participa, sem exibir senhas.'],
  [
    'CMD',
    'gpresult /r',
    'Lista as regras corporativas (GPO — diretivas do domínio) aplicadas ao usuário. Para regras do computador, pode exigir permissão de administrador.',
  ],
  [
    'CMD',
    'dsregcmd /status',
    'Verifica se o PC está vinculado corretamente à conta corporativa Microsoft (Entra ID / domínio híbrido) e se o login automático (SSO) está saudável.',
  ],
  ['CMD', 'winver', 'Abre uma janela com a versão e a compilação exata do Windows (ex.: Windows 11 24H2).'],
  [
    'CMD',
    'taskmgr',
    'Abre o Gerenciador de Tarefas para observar uso de processador (CPU), memória RAM e disco sem encerrar programas.',
  ],
  [
    'PowerShell',
    'Get-NetIPConfiguration',
    'Versão moderna do ipconfig: exibe de forma organizada a placa de rede ativa, IP, gateway e servidores DNS.',
  ],
  [
    'PowerShell',
    'Get-NetAdapter',
    'Mostra todas as placas de rede (cabo e Wi-Fi), se estão ativas e a velocidade do enlace físico com o switch/roteador (não mede a velocidade da internet).',
  ],
  [
    'PowerShell',
    'Test-NetConnection -ComputerName example.com -Port 443',
    'Testa se uma porta específica de um servidor responde (ex.: 443 para HTTPS). Funciona mesmo quando o ping comum está bloqueado.',
  ],
  [
    'PowerShell',
    'Resolve-DnsName example.com',
    'Consulta o DNS pelo PowerShell e mostra em tabela clara qual IP responde pelo nome informado.',
  ],
  [
    'PowerShell',
    'Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, WorkingSet64',
    'Lista os 5 programas que mais consomem memória RAM no momento (o valor WorkingSet64 aparece em bytes — use o conversor na aba Hardware se precisar ver em MB/GB).',
  ],
  [
    'PowerShell',
    'Get-Volume',
    'Mostra todas as unidades (C:, D:), formato e espaço livre em disco. Não faz teste físico de integridade.',
  ],
  [
    'PowerShell',
    'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus',
    'Consulta o estado de saúde dos SSDs/HDs reportado pelo Windows (Healthy/Saudável ou Warning/Aviso). Pode exigir administrador em alguns PCs.',
  ],
  [
    'PowerShell',
    'Get-CimInstance Win32_BIOS | Select-Object Manufacturer, SMBIOSBIOSVersion, SerialNumber',
    'Mostra fabricante, versão da BIOS e número de série (Service Tag) do computador sem usar o comando antigo wmic.',
  ],
  [
    'PowerShell',
    'Get-Printer | Select-Object Name, PrinterStatus, PortName',
    'Lista todas as impressoras instaladas, se estão normais ou em erro e qual porta/servidor cada uma usa.',
  ],
  [
    'PowerShell',
    'Get-Service Spooler',
    'Confere se o Spooler (serviço do Windows que gerencia a fila de impressão) está em execução (Running) ou parado (Stopped).',
  ],
  [
    'PowerShell',
    'Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10',
    'Mostra as 10 atualizações (KBs) mais recentes instaladas no Windows e a data de instalação.',
  ],
  [
    'PowerShell',
    'Get-WinEvent -LogName System -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
    'Mostra os últimos 15 registros do histórico de eventos do Windows (Sistema) com horário e código — útil para achar erros no momento exato de uma falha.',
  ],
  [
    'PowerShell',
    'Get-Date',
    'Exibe data e hora exatas da estação. Um relógio errado pode quebrar login do domínio (Kerberos) e abrir avisos de certificado em sites HTTPS.',
  ],
]
export const ports = [
  ['SSH', '22 · TCP', 'Acesso remoto seguro por terminal a servidores, switches e equipamentos Linux'],
  ['DNS', '53 · UDP/TCP', 'Traduz nomes de sites e servidores (ex.: intranet.local) em endereços IP'],
  ['DHCPv4', '67/68 · UDP', 'Entrega automaticamente IP, máscara, gateway e DNS quando o PC conecta na rede'],
  ['HTTP', '80 · TCP', 'Acesso a páginas web sem criptografia (geralmente redireciona para HTTPS 443)'],
  ['Kerberos', '88 · TCP/UDP', 'Valida login e sessões de usuários/computadores no domínio Windows (Active Directory)'],
  ['NTP', '123 · UDP', 'Mantém data e hora dos computadores sincronizadas com o servidor de horário'],
  ['SNMP', '161/162 · UDP', 'Coleta status, nível de toner e alertas de impressoras e equipamentos de rede'],
  ['LDAP', '389 · TCP/UDP', 'Consulta informações de usuários, grupos e computadores no diretório da empresa (AD)'],
  ['HTTPS', '443 · TCP/UDP', 'Navegação web segura com criptografia (TLS); também usada por VPNs web e HTTP/3'],
  ['SMB', '445 · TCP', 'Acesso a pastas compartilhadas na rede (\\\\servidor\\pasta) e filas de impressão Windows'],
  ['Submission', '587 · TCP', 'Envio autenticado e criptografado de e-mails por aplicativos como o Outlook'],
  ['IPP / IPPS', '631 · TCP', 'Impressão em rede moderna usada por impressoras corporativas e AirPrint'],
  ['LDAPS', '636 · TCP', 'Mesma consulta de diretório do LDAP, porém protegida por criptografia TLS'],
  ['IMAPS', '993 · TCP', 'Recebimento e sincronização segura de e-mails em clientes de correio'],
  ['RDP', '3389 · TCP/UDP', 'Área de Trabalho Remota do Windows (acesso visual a outro computador)'],
  ['RAW / JetDirect', '9100 · TCP', 'Envio direto de impressão para o endereço IP da impressora na rede'],
]
export const httpCodes = [
  [
    '401 Unauthorized',
    'Falta entrar com usuário/senha válidos ou a sessão expirou — peça ao titular para autenticar novamente.',
  ],
  [
    '403 Forbidden',
    'O login funcionou, mas o perfil não tem permissão para abrir aquela página ou função (não é erro de senha).',
  ],
  [
    '404 Not Found',
    'O endereço/link digitado não existe mais ou foi escrito incorretamente — confirme a URL oficial.',
  ],
  [
    '407 Proxy Auth',
    'O servidor proxy da empresa exigiu autenticação da rede antes de liberar o acesso ao site.',
  ],
  [
    '500 Internal Error',
    'Falha interna no servidor do sistema (não é defeito do PC). Registre horário, tela e acione a equipe do sistema.',
  ],
  [
    '502 Bad Gateway',
    'Um servidor intermediário (gateway/proxy) recebeu resposta inválida do sistema de destino.',
  ],
  [
    '503 Unavailable',
    'Serviço temporariamente fora do ar, sobrecarregado ou em janela de manutenção.',
  ],
  [
    '504 Gateway Timeout',
    'O servidor de destino demorou demais para responder — compare se outro colega sofre o mesmo atraso.',
  ],
]
export const ranges = [
  ['10.0.0.0/8', '10.0.0.0 – 10.255.255.255', 'Classe A · 16.777.216 endereços'],
  ['172.16.0.0/12', '172.16.0.0 – 172.31.255.255', '16 blocos /16 · 1.048.576 endereços'],
  ['192.168.0.0/16', '192.168.0.0 – 192.168.255.255', '256 blocos /24 · 65.536 endereços'],
]
export const specialRanges = [
  ['127.0.0.0/8', 'Loopback IPv4', 'Testa a pilha TCP/IP local da própria estação'],
  ['169.254.0.0/16', 'APIPA (RFC 3927)', 'Atribuído automaticamente quando falha a concessão DHCP'],
  ['100.64.0.0/10', 'CGNAT (RFC 6598)', 'NAT compartilhado de provedores (não é RFC 1918)'],
  ['fe80::/10', 'IPv6 Enlace local', 'Comunicação automática no segmento local (não roteável)'],
  ['::1/128', 'Loopback IPv6', 'Equivalente ao 127.0.0.1 em IPv6'],
]
export const pins = [
  ['Branco/verde', 'Branco/laranja'],
  ['Verde', 'Laranja'],
  ['Branco/laranja', 'Branco/verde'],
  ['Azul', 'Azul'],
  ['Branco/azul', 'Branco/azul'],
  ['Laranja', 'Verde'],
  ['Branco/marrom', 'Branco/marrom'],
  ['Marrom', 'Marrom'],
]
export const parts = [
  [
    'Processador (CPU)',
    'É o “cérebro” que executa os cálculos e programas. No Gerenciador de Tarefas, observe se o uso fica perto de 100% de forma contínua durante a lentidão (picos rápidos são normais).',
  ],
  [
    'Memória RAM',
    'É a mesa de trabalho rápida onde ficam os programas abertos. Quando a memória disponível zera, o Windows trava e recorre ao disco. Confira quais aplicativos mais consomem antes de sugerir upgrade.',
  ],
  [
    'SSD e HD (Armazenamento)',
    'Onde ficam o Windows e os arquivos salvos (SSD é eletrônico e rápido; HD tem discos mecânicos). Uso em 100%, pouco espaço livre em GB e defeito físico são problemas diferentes.',
  ],
  [
    'Placa-mãe',
    'Placa principal que interliga todas as peças (CPU, RAM, portas USB e vídeo). Se o PC não ligar ou emitir bipes, anote modelo e padrão de luzes/bipes para a manutenção.',
  ],
  [
    'Placa de rede (Ethernet / Wi-Fi)',
    'Responsável por conectar a estação à rede por cabo (Ethernet) ou sem fio (Wi-Fi). Sempre confirme qual adaptador está ativo antes de testar IP ou DNS.',
  ],
  [
    'Fonte e bateria',
    'Fornecem energia elétrica ao computador. Observe apenas sinais externos (LED, carregador firme, tomada funcionando). Nunca abra a fonte nem manuseie bateria estufada.',
  ],
  [
    'Vídeo (GPU / Placa gráfica)',
    'Gera a imagem enviada aos monitores. Antes de suspeitar de driver ou placa, confira cabo, entrada selecionada no monitor e projeção (Windows + P).',
  ],
  [
    'Refrigeração (Cooler / Ventoinha)',
    'Retira o calor interno das peças. Confira sem abrir o aparelho se saídas de ar não estão tapadas por papéis, poeira visível ou superfícies macias.',
  ],
]
export const glossary = [
  [
    'Active Directory (AD)',
    'Cadastro central da empresa onde ficam contas de usuários, computadores e permissões do domínio Windows.',
  ],
  [
    'APIPA',
    'IP automático de emergência (169.254.x.x) que o Windows cria sozinho quando não consegue receber um endereço do servidor DHCP.',
  ],
  [
    'BitLocker',
    'Criptografia que protege os arquivos do disco caso o notebook seja perdido. Mudanças na BIOS ou hardware podem pedir a chave de recuperação.',
  ],
  [
    'CIDR',
    'Jeito curto de escrever a máscara de rede após uma barra (ex.: /24 equivale a 255.255.255.0). Define quantos aparelhos cabem na sub-rede.',
  ],
  [
    'DHCP',
    'Serviço da rede que entrega automaticamente IP, máscara, gateway e DNS assim que o computador se conecta.',
  ],
  [
    'DNS',
    'Funciona como uma agenda de contatos da rede: traduz nomes fáceis (como intranet.empresa.com) para o número IP do servidor.',
  ],
  [
    'Driver',
    'Programa tradutor que ensina o Windows a conversar com uma peça ou periférico (placa de vídeo, Wi-Fi, impressora, áudio).',
  ],
  [
    'Entra ID',
    'Serviço de contas corporativas em nuvem da Microsoft (antigo Azure AD), usado para login no Windows, Microsoft 365 e OneDrive.',
  ],
  [
    'FQDN',
    'Nome completo de um servidor na rede incluindo o domínio (ex.: srv-print01.empresa.local), evitando erro quando há vários sufixos.',
  ],
  [
    'Gateway',
    'É a “porta de saída” da rede local (geralmente o roteador). Sem alcançar o gateway, o PC não acessa a internet nem outros setores.',
  ],
  [
    'GPO (Diretiva de Grupo)',
    'Conjunto de regras automáticas enviadas pelo servidor da TI para configurar segurança, impressoras, proxy e bloqueios nos PCs.',
  ],
  [
    'ICMP',
    'Protocolo de aviso e diagnóstico usado pelos comandos ping e tracert. Muitos firewalls bloqueiam ICMP sem derrubar sites ou sistemas.',
  ],
  [
    'IP (Endereço IP)',
    'Número único que identifica um computador ou impressora dentro de uma rede, como o endereço de uma casa.',
  ],
  ['LAN', 'Rede local física ou Wi-Fi de um ambiente específico, como um escritório ou setor.'],
  [
    'Latência',
    'Tempo que um sinal leva para ir até o servidor e voltar (medido em ms no ping). Latência alta causa atraso em chamadas e sistemas.',
  ],
  [
    'MAC (Endereço físico)',
    'Código de fábrica gravado em cada placa de rede (ex.: AA:BB:CC:11:22:33). Sistemas modernos podem gerar um MAC aleatório no Wi-Fi por privacidade.',
  ],
  [
    'Máscara de sub-rede',
    'Define qual parte do endereço IP identifica a rede e qual parte identifica cada computador (ex.: 255.255.255.0).',
  ],
  [
    'NAT',
    'Recurso do roteador que permite vários computadores com IP privado interno compartilharem o mesmo IP público para sair à internet.',
  ],
  [
    'Proxy',
    'Servidor intermediário por onde passa o acesso à internet na empresa, usado para filtrar sites, autenticar usuários e registrar acessos.',
  ],
  [
    'RAM (Memória)',
    'Memória rápida onde ficam os programas abertos no momento. Quando lota, o computador fica muito lento e passa a usar o disco.',
  ],
  [
    'SMART',
    'Sistema interno de autoavaliação de SSDs e HDs que alerta quando o disco começa a apresentar desgaste ou falhas de leitura.',
  ],
  [
    'SMB',
    'Protocolo usado pelo Windows para abrir pastas compartilhadas na rede (\\\\servidor\\pasta) e enviar impressões compartilhadas (porta 445).',
  ],
  [
    'Spooler',
    'Serviço do Windows que organiza a fila de documentos enviados para a impressora. Quando trava, nenhum documento sai até ser normalizado.',
  ],
  [
    'SSD',
    'Armazenamento eletrônico rápido sem peças mecânicas, substituto moderno do HD tradicional.',
  ],
  [
    'TPM',
    'Chip de segurança na placa-mãe usado pelo Windows 11, BitLocker e Windows Hello para guardar chaves criptográficas com proteção física.',
  ],
  [
    'VLAN',
    'Divisão lógica da rede física que separa computadores de setores, câmeras, telefones IP e Wi-Fi de visitantes por segurança.',
  ],
  [
    'VPN',
    'Túnel criptografado pela internet que permite acessar com segurança pastas e sistemas internos da empresa estando fora do escritório.',
  ],
]
export const checklists = [
  [
    'Manutenção preventiva',
    'Confirmar autorização, janela e cópia de segurança',
    'Conferir ventilação e integridade externa',
    'Revisar espaço livre e avisos do sistema',
    'Conferir atualizações e proteção conforme a política',
    'Validar aplicativos essenciais com o usuário',
    'Registrar pendências e ações executadas',
  ],
  [
    'Configuração de computador',
    'Identificar estação e patrimônio',
    'Confirmar versão e configuração homologadas',
    'Validar atualizações, drivers e proteção com a TI',
    'Verificar rede, horário e identidade da estação',
    'Conferir aplicativos, acessos e impressoras autorizados',
    'Validar o login com o titular e registrar a entrega',
  ],
  [
    'Troca de computador (migração)',
    'Confirmar sincronização em nuvem autorizada (ex.: OneDrive) ou cópia aprovada dos arquivos do titular',
    'Anotar impressoras, pastas mapeadas e softwares específicos em uso na máquina antiga',
    'Validar no equipamento novo o login do titular, VPN, e-mail, pastas de rede e impressoras',
    'Conferir certificados digitais, tokens físicos ou periféricos exclusivos do usuário',
    'Confirmar com o titular que nenhum arquivo local essencial ficou pendente antes de recolher a máquina antiga',
    'Registrar patrimônios de saída e entrada no chamado oficial e encaminhar o equipamento antigo ao descarte/reparo',
  ],
  [
    'Instalação de impressora',
    'Conferir modelo, local e tipo de conexão',
    'Validar nome oficial da fila e permissão',
    'Solicitar driver aprovado ao administrador se necessário',
    'Adicionar pelo método autorizado e confirmar o destino',
    'Imprimir uma página de teste e recolher a folha',
    'Testar no aplicativo original e documentar',
  ],
]
export interface ErrorCode {
  code: string
  area: 'Rede/DNS' | 'Impressão' | 'Sistema/BSOD' | 'Domínio/Acesso' | 'Dispositivos' | 'Windows Update'
  summary: string
  check: string
  flowId?: string
}
export const errorCodes: ErrorCode[] = [
  {
    code: 'Evento 4199 (Tcpip)',
    area: 'Rede/DNS',
    summary: 'O Windows detectou possível conflito de endereço IPv4 na rede.',
    check:
      'Confira ipconfig /all, horário e adaptador ativo no log Sistema. Não atribua IP fixo manual; solicite revisão das concessões DHCP.',
    flowId: 'ip',
  },
  {
    code: 'Evento 1014 (DNS Client)',
    area: 'Rede/DNS',
    summary: 'Tempo limite atingido ao consultar os servidores DNS configurados para resolver um nome.',
    check:
      'Compare com nslookup em um nome autorizado e verifique se o problema ocorre na rede corporativa, Wi-Fi ou VPN.',
    flowId: 'rede',
  },
  {
    code: '0x80070035',
    area: 'Rede/DNS',
    summary: 'Caminho de rede não encontrado ao acessar pasta compartilhada ou servidor SMB.',
    check:
      'Valide conectividade básica, resolução DNS do servidor e se a VPN está ativa. Compare com outra estação no mesmo setor.',
    flowId: 'pasta',
  },
  {
    code: '0x0000011b',
    area: 'Impressão',
    summary:
      'Bloqueio de segurança do Windows (PrintNightmare/RPC) impedindo o PC de se conectar a uma impressora compartilhada na rede.',
    check:
      'Confirme se outras estações também falham no mesmo servidor de impressão. Não altere o registro sem aprovação; encaminhe ao administrador de impressão.',
    flowId: 'compartilhada',
  },
  {
    code: '0x00000709',
    area: 'Impressão',
    summary:
      'O Windows não conseguiu definir a impressora padrão ou falar com a fila compartilhada (nome errado, falta de permissão ou bloqueio de comunicação RPC).',
    check:
      'Confira o nome oficial da fila e do servidor. Verifique se o serviço Spooler (fila de impressão) está em execução antes de encaminhar.',
    flowId: 'compartilhada',
  },
  {
    code: '0x80070005',
    area: 'Domínio/Acesso',
    summary:
      'Acesso negado (E_ACCESSDENIED): a conta não tem permissão para abrir aquela pasta, instalar o programa ou concluir a atualização.',
    check:
      'Separe erro de login/senha de falta de permissão no perfil. Registre o recurso exato e solicite liberação ao responsável.',
    flowId: 'login',
  },
  {
    code: 'Evento 4625 / 4740',
    area: 'Domínio/Acesso',
    summary: '4625 indica tentativa de logon mal-sucedida; 4740 indica conta bloqueada no domínio.',
    check:
      'Interrompa novas tentativas para não prolongar o bloqueio. Confirme sessões abertas em outros aparelhos e acione a equipe de acessos.',
    flowId: 'login',
  },
  {
    code: 'Relação de confiança (1789)',
    area: 'Domínio/Acesso',
    summary: 'A relação de confiança entre a estação de trabalho e o domínio primário falhou.',
    check:
      'Não peça a senha do usuário nem remova o PC do domínio sem autorização. Documente o nome da estação e encaminhe à equipe de AD.',
    flowId: 'dominio',
  },
  {
    code: 'Código 10 (Gerenc. Disp.)',
    area: 'Dispositivos',
    summary: 'O dispositivo não pôde iniciar (falha no driver, firmware ou hardware).',
    check:
      'Registre o dispositivo exato e se houve atualização recente. Não instale drivers de fontes não homologadas.',
    flowId: 'driver',
  },
  {
    code: 'Código 28 (Gerenc. Disp.)',
    area: 'Dispositivos',
    summary: 'Drivers do dispositivo não estão instalados.',
    check:
      'Confirme se o hardware é homologado pela organização e solicite o pacote de driver aprovado à equipe responsável.',
    flowId: 'driver',
  },
  {
    code: 'Código 43 (Gerenc. Disp.)',
    area: 'Dispositivos',
    summary: 'O Windows interrompeu o dispositivo porque ele relatou problemas (comum em USB e GPU).',
    check:
      'Em periférico USB, teste outra porta nativa do equipamento. Em vídeo, verifique se ocorreu após atualização de driver.',
    flowId: 'usb',
  },
  {
    code: 'Evento 41 (Kernel-Power)',
    area: 'Sistema/BSOD',
    summary: 'O sistema reiniciou sem encerramento limpo (queda de energia, travamento forçado ou falha térmica/elétrica).',
    check:
      'Verifique se houve queda de energia, aviso térmico ou desligamento forçado no botão. Não indica sozinho defeito na fonte.',
    flowId: 'energia',
  },
  {
    code: 'Evento 7 / 153 (disk)',
    area: 'Sistema/BSOD',
    summary:
      'Avisos de falha de leitura/gravação no disco: evento 7 aponta setor defeituoso e evento 153 indica que o Windows precisou repetir uma leitura/escrita (E/S).',
    check:
      'Priorize proteção dos dados antes de testes intensivos. Anote o número do disco e acione a equipe de infraestrutura/backup.',
    flowId: 'disco',
  },
  {
    code: 'MEMORY_MANAGEMENT',
    area: 'Sistema/BSOD',
    summary:
      'Tela azul ligada ao uso de memória pelo sistema (pode ser driver com erro, arquivo de sistema corrompido ou problema na memória RAM).',
    check:
      'Anote código, horário e tarefa em curso. A mensagem sozinha não comprova defeito físico nos pentes de RAM.',
    flowId: 'azul',
  },
  {
    code: 'WHEA_UNCORRECTABLE_ERROR',
    area: 'Sistema/BSOD',
    summary:
      'Tela azul de falha física grave detectada pelo próprio hardware (processador, placa-mãe, energia ou SSD/NVMe).',
    check:
      'Interrompa testes pesados, proteja arquivos em uso e encaminhe para diagnóstico de hardware autorizado.',
    flowId: 'azul',
  },
  {
    code: 'INACCESSIBLE_BOOT_DEVICE',
    area: 'Sistema/BSOD',
    summary:
      'O Windows não conseguiu ler o disco onde o sistema está instalado durante a inicialização (driver de disco, atualização ou pendrive conectado).',
    check:
      'Verifique se há mídia USB conectada, se houve atualização recente ou alteração de BIOS/BitLocker. Não formate a unidade.',
    flowId: 'azul',
  },
  {
    code: 'CRITICAL_PROCESS_DIED',
    area: 'Sistema/BSOD',
    summary:
      'Um processo vital do próprio Windows parou de funcionar de repente, forçando a reinicialização.',
    check:
      'Registre se o sistema voltou após reiniciar e se o erro se repete em tarefa específica. Confira logs de Sistema e atualizações.',
    flowId: 'azul',
  },
  {
    code: 'VIDEO_TDR_FAILURE',
    area: 'Sistema/BSOD',
    summary:
      'O driver da placa de vídeo travou e o Windows não conseguiu reiniciá-lo a tempo (comum em vídeo, reuniões ou após atualizar driver).',
    check:
      'Anote o arquivo exibido (ex.: driver de GPU), se ocorre em vídeo/reunião e se houve atualização recente do driver gráfico.',
    flowId: 'driver',
  },
  {
    code: '0x80240034 / 0x800f0922',
    area: 'Windows Update',
    summary: 'Falha ao baixar ou concluir a instalação de atualização (rede/VPN, espaço livre ou serviço pendente).',
    check:
      'Confira espaço livre em C:, conectividade com o servidor de atualizações (WSUS/Internet) e histórico mais recente do pacote.',
    flowId: 'atualizacao',
  },
  {
    code: '0x80070070',
    area: 'Windows Update',
    summary: 'Espaço insuficiente em disco para concluir atualização, download ou operação de arquivo.',
    check:
      'Consulte Get-Volume ou Este Computador. Não apague arquivos do usuário sem autorização; avalie limpeza aprovada ou suporte.',
    flowId: 'disco',
  },
  {
    code: 'BitLocker Recovery',
    area: 'Sistema/BSOD',
    summary: 'O TPM detectou mudança no estado de inicialização (mídia USB, atualização de BIOS/firmware ou hardware) e exige chave de recuperação.',
    check:
      'Remova mídias USB removíveis e teste reiniciar. Persistindo, anote o ID da chave (8 caracteres) e acione o fluxo autorizado AD/Entra ID.',
    flowId: 'bitlocker',
  },
  {
    code: 'NET::ERR_CERT_DATE_INVALID',
    area: 'Rede/DNS',
    summary: 'Certificado TLS rejeitado por divergência de data/hora ou validade expirada.',
    check:
      'Verifique o relógio da estação (Get-Date) e o fuso horário. Nunca clique em avançar ignorando o alerta de segurança.',
    flowId: 'certificado',
  },
]
export const shortcuts = [
  ['Windows + I', 'Abre Configurações (Rede, Som, Bluetooth, Windows Update)'],
  ['Windows + R', 'Abre Executar (cmd, winver, devmgmt.msc, eventvwr.msc, certmgr.msc)'],
  ['Windows + X', 'Menu rápido de ferramentas administrativas e sistema'],
  ['Ctrl + Shift + Esc', 'Abre o Gerenciador de Tarefas diretamente'],
  ['Windows + E', 'Abre o Explorador de Arquivos (espaço em disco e pastas de rede)'],
  ['Windows + P', 'Alterna modo de projeção e segundo monitor'],
  ['Windows + Ctrl + Shift + B', 'Reinicia o driver de vídeo sem fechar aplicativos abertos'],
  ['Windows + L', 'Bloqueia a sessão imediatamente ao se afastar da estação'],
]
export const tools = [
  'Comandos',
  'Sub-rede',
  'Inventário',
  'CIDR',
  'Portas e protocolos',
  'IPs privados',
  'Cabeamento',
  'Hardware',
  'Checklists',
  'Glossário',
  'Códigos de erro',
]
export const indexes = [
  commands.flat().join(' ') + ' destino porta tcp personalizado',
  'calculadora ipv4 máscara sub-rede broadcast wildcard gateway',
  'patrimônio equipamento etiqueta inventário',
  'conversor máscara prefixo cidr',
  ports.flat().join(' ') + ' ' + httpCodes.flat().join(' ') + ' http erro web proxy',
  ranges.flat().join(' ') + ' ' + specialRanges.flat().join(' ') + ' mac oui aleatorio randomico nac',
  'T568A T568B cabo RJ45 pinagem cores',
  parts.flat().join(' ') + ' conversor bytes mb gb gib mib armazenamento memória',
  checklists.flat().join(' '),
  glossary.flat().join(' '),
  errorCodes.map((e) => [e.code, e.area, e.summary, e.check].join(' ')).join(' '),
]
export const normalizedToolIndexes = indexes.map((idx, i) => normalize(tools[i] + ' ' + idx))
export const normalizedCommands = commands.map((row) => normalize(row.join(' ')))
export const normalizedParts = parts.map((row) => normalize(row.join(' ')))
export const normalizedGlossary = glossary.map((row) => normalize(row.join(' ')))
export const normalizedErrors = errorCodes.map((e) =>
  normalize([e.code, e.area, e.summary, e.check].join(' ')),
)
