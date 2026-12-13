export const commands = [
  ['CMD', 'ipconfig', 'Mostra o IP e o gateway. Localize a conexão ativa.'],
  ['CMD', 'ipconfig /all', 'Exibe detalhes de DHCP, DNS e adaptadores. Não publique a saída completa.'],
  [
    'CMD',
    'ping 192.168.1.1',
    'Substitua o exemplo pelo gateway autorizado. Tempo e TTL indicam retorno. A ausência pode ser bloqueio.',
  ],
  [
    'CMD',
    'nslookup example.com',
    'Substitua pelo nome autorizado. Confira a resposta após o bloco do servidor.',
  ],
  [
    'CMD',
    'tracert -d 192.168.1.1',
    'Substitua pelo destino autorizado. Mostra em qual salto o pacote para. Saltos com * podem apenas bloquear ICMP.',
  ],
  [
    'CMD',
    'route print -4',
    'Lista a tabela de rotas IPv4. Útil para conferir rota padrão e túneis de VPN ativos.',
  ],
  [
    'CMD',
    'netsh wlan show interfaces',
    'Exibe SSID, canal, banda (2,4 ou 5 GHz), velocidade e porcentagem de sinal do Wi-Fi.',
  ],
  ['CMD', 'net use', 'Lista unidades de rede mapeadas na sessão atual e seus estados.'],
  ['CMD', 'hostname', 'Identifica o nome da estação na rede. Preserve a nomenclatura interna.'],
  ['CMD', 'whoami /groups', 'Mostra usuário logado e grupos de acesso sem exibir credenciais.'],
  [
    'CMD',
    'gpresult /r',
    'Resume as diretivas de grupo (GPO) aplicadas ao usuário. Para políticas do computador, pode exigir elevação.',
  ],
  [
    'CMD',
    'dsregcmd /status',
    'Mostra estado de ingresso no Microsoft Entra ID / híbrido e saúde do token SSO (PRT).',
  ],
  ['CMD', 'winver', 'Abre a versão e a compilação exata do Windows.'],
  [
    'CMD',
    'taskmgr',
    'Abre o Gerenciador de Tarefas. Observe CPU, memória e disco sem encerrar processos.',
  ],
  [
    'PowerShell',
    'Get-NetIPConfiguration',
    'Exibe a configuração das interfaces locais. Compare nome, IP, gateway e DNS.',
  ],
  [
    'PowerShell',
    'Get-NetAdapter',
    'Compare o nome do adaptador, estado e velocidade negociada. Essa velocidade não mede a internet.',
  ],
  [
    'PowerShell',
    'Test-NetConnection -ComputerName example.com -Port 443',
    'Substitua destino e porta autorizados. Valida conectividade TCP real mesmo quando ICMP (ping) está bloqueado.',
  ],
  [
    'PowerShell',
    'Resolve-DnsName example.com',
    'Substitua pelo nome autorizado. Exibe registros DNS retornados com clareza.',
  ],
  [
    'PowerShell',
    'Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, WorkingSet64',
    'Lista cinco processos por memória residente em bytes. Esse retrato isolado não comprova vazamento.',
  ],
  [
    'PowerShell',
    'Get-Volume',
    'Consulte letra, sistema de arquivos e espaço livre. Não é teste físico de disco.',
  ],
  [
    'PowerShell',
    'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus',
    'Consulta estado operacional dos discos reportado pelo Windows. Pode exigir elevação em alguns ambientes.',
  ],
  [
    'PowerShell',
    'Get-CimInstance Win32_BIOS | Select-Object Manufacturer, SMBIOSBIOSVersion, SerialNumber',
    'Consulta fabricante, versão da BIOS e número de série sem usar o comando obsoleto wmic.',
  ],
  [
    'PowerShell',
    'Get-Printer | Select-Object Name, PrinterStatus, PortName',
    'Lista impressoras instaladas, estado e porta/servidor configurado.',
  ],
  [
    'PowerShell',
    'Get-Service Spooler',
    'Verifica se o serviço de spooler de impressão está em execução.',
  ],
  [
    'PowerShell',
    'Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10',
    'Lista as dez atualizações mais recentes instaladas no Windows.',
  ],
  [
    'PowerShell',
    'Get-WinEvent -LogName System -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
    'Mostra os 15 eventos mais recentes do log Sistema. Útil para correlacionar horário de falhas.',
  ],
  ['PowerShell', 'Get-Date', 'Verifique o relógio local ao registrar a hora de um incidente (importante para Kerberos e TLS).'],
]
export const ports = [
  ['SSH', '22 · TCP', 'Acesso remoto seguro a servidores e ativos de rede'],
  ['DNS', '53 · UDP/TCP', 'Resolução de nomes'],
  ['DHCPv4', '67/68 · UDP', 'Atribuição automática de IP (servidor e cliente)'],
  ['HTTP', '80 · TCP', 'Web sem criptografia'],
  ['Kerberos', '88 · TCP/UDP', 'Autenticação no Active Directory'],
  ['NTP', '123 · UDP', 'Sincronização de horário'],
  ['SNMP', '161/162 · UDP', 'Monitoramento de rede e impressoras'],
  ['LDAP', '389 · TCP/UDP', 'Consultas de diretório (AD)'],
  ['HTTPS', '443 · TCP/UDP', 'Web com TLS (HTTP/3 também usa UDP)'],
  ['SMB', '445 · TCP', 'Pastas compartilhadas e impressão em rede'],
  ['Submission', '587 · TCP', 'Envio autenticado de e-mail (SMTP com STARTTLS)'],
  ['IPP / IPPS', '631 · TCP', 'Impressão em rede moderna (Internet Printing Protocol)'],
  ['LDAPS', '636 · TCP', 'Consultas de diretório com TLS'],
  ['IMAPS', '993 · TCP', 'Leitura de e-mail com TLS'],
  ['RDP', '3389 · TCP/UDP', 'Área de Trabalho Remota do Windows'],
  ['RAW / JetDirect', '9100 · TCP', 'Envio direto de impressão para porta TCP/IP'],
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
    'Executa instruções. Compare uso persistente com a tarefa em andamento no Gerenciador de Tarefas.',
  ],
  [
    'Memória RAM',
    'Mantém os dados em uso. Confira memória disponível e processos antes de sugerir expansão.',
  ],
  [
    'SSD e HD',
    'Armazenam dados. Uso de disco, capacidade livre e integridade física são medidas diferentes.',
  ],
  [
    'Placa-mãe',
    'Interliga componentes. Em falha de inicialização registre o modelo e o padrão de avisos para a manutenção.',
  ],
  ['Rede', 'O adaptador conecta a estação à rede. Confira se a interface ativa é Ethernet ou Wi-Fi.'],
  [
    'Fonte e bateria',
    'Fornecem energia. Observe apenas sinais externos. Não abra a fonte nem manipule uma bateria deformada.',
  ],
  [
    'Vídeo (GPU)',
    'Gera a saída de imagem. Compare entrada do monitor e porta em uso antes de investigar o driver.',
  ],
  [
    'Refrigeração',
    'Afasta calor dos componentes. Verifique se as saídas de ar estão livres sem abrir o equipamento.',
  ],
]
export const glossary = [
  ['Active Directory', 'Serviço de diretório usado para administrar identidades, estações e políticas do domínio.'],
  [
    'APIPA',
    'Endereçamento automático local. Um IPv4 169.254.x.x pode indicar ausência da configuração DHCP esperada.',
  ],
  ['BitLocker', 'Criptografia de unidade do Windows. Alterações de BIOS/hardware podem exigir a chave de recuperação.'],
  ['CIDR', 'Escreve o tamanho do prefixo de rede após uma barra. Exemplo fictício: 192.168.1.0/24.'],
  ['DHCP', 'Fornece parâmetros de rede automaticamente, como endereço IP, gateway e DNS.'],
  ['DNS', 'Sistema que associa nomes, como um domínio, a registros como endereços IP.'],
  ['Driver', 'Software que permite ao sistema operacional interagir com o dispositivo.'],
  ['Entra ID', 'Serviço de identidade em nuvem da Microsoft (antigo Azure AD), usado em login corporativo e híbrido.'],
  ['FQDN', 'Nome de domínio totalmente qualificado (ex.: servidor.empresa.local), evitando ambiguidade de sufixo DNS.'],
  ['Gateway', 'Próximo salto para alcançar redes externas à rede local.'],
  ['GPO', 'Diretiva de Grupo que aplica regras de segurança, rede e configuração às estações do domínio.'],
  ['ICMP', 'Protocolo de mensagens de controle usado no teste ping e no tracert.'],
  ['IP', 'Endereço lógico de uma interface em uma rede.'],
  ['LAN', 'Rede local de um ambiente, como o escritório.'],
  ['Latência', 'Tempo de resposta. No ping, representa o percurso de ida e volta.'],
  ['MAC', 'Identificador da interface de rede no enlace. Pode variar conforme a configuração.'],
  ['Máscara', 'Indica quais bits de um endereço IPv4 formam o prefixo.'],
  ['NAT', 'Tradução de endereços entre rede privada interna e endereço público externo.'],
  ['Proxy', 'Servidor intermediário que filtra, registra ou encaminha tráfego web corporativo.'],
  ['RAM', 'Memória de trabalho temporária usada pelos programas.'],
  ['SMART', 'Telemetria interna de discos e SSDs que sinaliza desgaste ou falhas de leitura/gravação.'],
  ['SMB', 'Protocolo de compartilhamento de arquivos e impressoras em redes Windows (porta TCP 445).'],
  ['Spooler', 'Serviço do Windows que organiza e envia os trabalhos na fila de impressão.'],
  ['SSD', 'Armazenamento de estado sólido, sem partes móveis.'],
  ['TPM', 'Módulo de segurança de hardware usado por BitLocker, Windows Hello e integridade de inicialização.'],
  ['VLAN', 'Segmentação lógica de rede que separa tráfego de setores, telefonia ou convidados na mesma infraestrutura física.'],
  ['VPN', 'Conexão privada através de outra rede, usada para acesso remoto autorizado.'],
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
    summary: 'Falha ao conectar em impressora compartilhada após endurecimento de RPC/PrintNightmare no Windows.',
    check:
      'Confirme se outras estações também falham no mesmo host. Não altere o registro sem aprovação; encaminhe ao administrador de impressão.',
    flowId: 'compartilhada',
  },
  {
    code: '0x00000709',
    area: 'Impressão',
    summary: 'Falha ao definir impressora padrão ou conectar em fila compartilhada (nome inválido, permissão ou RPC sobre pipes nomeados).',
    check:
      'Confira o nome oficial da fila e do servidor. Verifique se o serviço Spooler está em execução antes de encaminhar.',
    flowId: 'compartilhada',
  },
  {
    code: '0x80070005',
    area: 'Domínio/Acesso',
    summary: 'Acesso negado (E_ACCESSDENIED) em pasta, recurso, instalação ou atualização.',
    check:
      'Separe erro de autenticação (senha) de autorização (perfil/permissão). Registre o recurso exato e solicite revisão ao responsável.',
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
    summary: 'Evento 7 aponta bloco defeituoso; evento 153 indica nova tentativa de operação de E/S no disco.',
    check:
      'Priorize proteção dos dados antes de testes intensivos. Anote o número do disco e acione a equipe de infraestrutura/backup.',
    flowId: 'disco',
  },
  {
    code: 'MEMORY_MANAGEMENT',
    area: 'Sistema/BSOD',
    summary: 'Parada crítica ligada ao gerenciamento de memória (pode envolver driver, sistema de arquivos ou RAM).',
    check:
      'Anote código, horário e tarefa em curso. A mensagem sozinha não comprova defeito físico nos módulos de RAM.',
    flowId: 'azul',
  },
  {
    code: 'WHEA_UNCORRECTABLE_ERROR',
    area: 'Sistema/BSOD',
    summary: 'Erro grave de hardware reportado pela arquitetura de erros do Windows (CPU, barramento, energia ou armazenamento).',
    check:
      'Interrompa testes pesados, proteja arquivos em uso e encaminhe para diagnóstico de hardware autorizado.',
    flowId: 'azul',
  },
  {
    code: 'INACCESSIBLE_BOOT_DEVICE',
    area: 'Sistema/BSOD',
    summary: 'O Windows perdeu acesso ao volume de inicialização (armazenamento, driver controlador ou atualização).',
    check:
      'Verifique se há mídia USB conectada, se houve atualização recente ou alteração de BIOS/BitLocker. Não formate a unidade.',
    flowId: 'azul',
  },
  {
    code: 'CRITICAL_PROCESS_DIED',
    area: 'Sistema/BSOD',
    summary: 'Um processo essencial do sistema operacional encerrou inesperadamente.',
    check:
      'Registre se o sistema voltou após reiniciar e se o erro se repete em tarefa específica. Confira logs de Sistema e atualizações.',
    flowId: 'azul',
  },
  {
    code: 'VIDEO_TDR_FAILURE',
    area: 'Sistema/BSOD',
    summary: 'O driver de vídeo deixou de responder e não se recuperou no tempo limite.',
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
  ports.flat().join(' '),
  ranges.flat().join(' ') + ' ' + specialRanges.flat().join(' '),
  'T568A T568B cabo RJ45 pinagem cores',
  parts.flat().join(' ') + ' conversor bytes mb gb gib mib armazenamento memória',
  checklists.flat().join(' '),
  glossary.flat().join(' '),
  errorCodes.map((e) => [e.code, e.area, e.summary, e.check].join(' ')).join(' '),
]
