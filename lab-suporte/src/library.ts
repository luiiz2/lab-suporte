export const commands = [
  ['CMD', 'ipconfig', 'Mostra o IP e o gateway. Localize a conexão ativa.'],
  ['CMD', 'ipconfig /all', 'Exibe detalhes de DHCP e DNS. Não publique a saída completa.'],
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
  ['CMD', 'hostname', 'Identifica a estação local. Preserve o nome interno.'],
  ['CMD', 'winver', 'Abre a versão e a compilação do Windows.'],
  [
    'CMD',
    'taskmgr',
    'Abre o Gerenciador de Tarefas. Observe CPU, memória e disco sem encerrar processos.',
  ],
  [
    'PowerShell',
    'Get-NetIPConfiguration',
    'Exibe a configuração das interfaces locais. Compare nome, IP e gateway.',
  ],
  [
    'PowerShell',
    'Get-NetAdapter',
    'Compare o nome do adaptador, estado e velocidade negociada. Essa velocidade não mede a internet.',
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
  ['PowerShell', 'Get-Date', 'Verifique o relógio local ao registrar a hora de um incidente.'],
]
export const ports = [
  ['DNS', '53 · UDP/TCP', 'Resolução de nomes'],
  ['DHCPv4', '67/68 · UDP', 'Servidor e cliente'],
  ['HTTP', '80 · TCP', 'Web'],
  ['HTTPS', '443 · TCP', 'Web com TLS. HTTP/3 também usa UDP.'],
  ['SMB', '445 · TCP', 'Arquivos e impressão em rede'],
  ['NTP', '123 · UDP', 'Sincronização de horário'],
  ['IMAPS', '993 · TCP', 'Leitura de e-mail com TLS'],
  ['Submission', '587 · TCP', 'Envio de e-mail pelo cliente'],
]
export const ranges = [
  ['10.0.0.0/8', '10.0.0.0 – 10.255.255.255'],
  ['172.16.0.0/12', '172.16.0.0 – 172.31.255.255'],
  ['192.168.0.0/16', '192.168.0.0 – 192.168.255.255'],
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
  ['Active Directory', 'Serviço de diretório usado para administrar identidades e recursos do domínio.'],
  [
    'APIPA',
    'Endereçamento automático local. Um IPv4 169.254.x.x pode indicar ausência da configuração DHCP esperada.',
  ],
  ['CIDR', 'Escreve o tamanho do prefixo de rede após uma barra. Exemplo fictício: 192.168.1.0/24.'],
  ['DHCP', 'Fornece parâmetros de rede automaticamente, como endereço IP, gateway e DNS.'],
  ['DNS', 'Sistema que associa nomes, como um domínio, a registros como endereços IP.'],
  ['Driver', 'Software que permite ao sistema operacional interagir com o dispositivo.'],
  ['Gateway', 'Próximo salto para alcançar redes externas à rede local.'],
  ['ICMP', 'Protocolo de mensagens de controle usado no teste ping.'],
  ['IP', 'Endereço lógico de uma interface em uma rede.'],
  ['LAN', 'Rede local de um ambiente, como o escritório.'],
  ['Latência', 'Tempo de resposta. No ping, representa o percurso de ida e volta.'],
  ['MAC', 'Identificador da interface de rede no enlace. Pode variar conforme a configuração.'],
  ['Máscara', 'Indica quais bits de um endereço IPv4 formam o prefixo.'],
  ['RAM', 'Memória de trabalho temporária usada pelos programas.'],
  ['Spooler', 'Serviço do Windows que organiza os trabalhos de impressão.'],
  ['SSD', 'Armazenamento de estado sólido, sem partes móveis.'],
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
    'Instalação de impressora',
    'Conferir modelo, local e tipo de conexão',
    'Validar nome oficial da fila e permissão',
    'Solicitar driver aprovado ao administrador se necessário',
    'Adicionar pelo método autorizado e confirmar o destino',
    'Imprimir uma página de teste e recolher a folha',
    'Testar no aplicativo original e documentar',
  ],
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
]
export const indexes = [
  commands.flat().join(' '),
  'calculadora ipv4 máscara',
  'patrimônio equipamento etiqueta',
  'conversor máscara prefixo',
  ports.flat().join(' '),
  ranges.flat().join(' '),
  'T568A T568B cabo RJ45',
  parts.flat().join(' '),
  checklists.flat().join(' '),
  glossary.flat().join(' '),
]
