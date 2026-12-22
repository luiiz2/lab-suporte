import { findCommandGuide, type CommandGuide, type CommandId } from './commandGuides'
import type { Finding } from './model'

export interface CommandSafetyAlert {
  severity: 'danger' | 'warn'
  title: string
  message: string
}

export function sensitiveCommandWarning(command?: string): CommandSafetyAlert | undefined {
  if (!command) return undefined
  if (/\bipconfig\s+\/renew\b/i.test(command)) {
    return {
      severity: 'warn',
      title: 'Atenção antes de executar: derruba a conexão na hora',
      message:
        'ipconfig /renew interrompe a placa de rede durante a renovação do IP — em atendimento remoto isso derruba a sessão imediatamente se não houver presença física ou canal alternativo. Antes de rodar, confirme em ipconfig /all que “DHCP Habilitado” está como “Sim” (se for IP fixo, não execute).',
    }
  }
  if (/\bnet\s+stop\s+spooler\b|\bRestart-Service\s+Spooler\b/i.test(command)) {
    return {
      severity: 'danger',
      title: 'Atenção crítica: nunca rode em servidor de impressão compartilhado',
      message:
        'Reiniciar o Spooler interrompe imediatamente todas as filas de impressão em andamento na máquina onde for executado — nunca rode em servidor compartilhado sem janela e autorização. Requer Prompt de Comando (Administrador); sem permissão retorna “Erro de sistema 5 — Acesso negado”.',
    }
  }
  if (/\bsudo\s+systemctl\s+restart\b/i.test(command)) {
    return {
      severity: 'warn',
      title: 'Atenção antes de reiniciar o serviço',
      message:
        'sudo systemctl restart interrompe imediatamente conexões e tarefas em andamento do serviço alvo. Confirme se não há erro de sintaxe na configuração e, em servidor compartilhado ou produção, execute somente em janela aprovada.',
    }
  }
  if (/\bjournalctl\b.*--vacuum-/i.test(command)) {
    return {
      severity: 'danger',
      title: 'Atenção crítica: descarte irreversível de logs',
      message:
        'journalctl --vacuum-* exclui permanentemente os logs arquivados fora da janela informada (ação irreversível). Antes de copiar ou executar, confira a política de retenção da empresa, preserve/exporte evidências do incidente e obtenha autorização prévia.',
    }
  }
  return undefined
}

export function commandCopyWarning(
  command?: string,
  guide?: CommandGuide,
): CommandSafetyAlert | undefined {
  if (!command) return undefined
  const sensitive = sensitiveCommandWarning(command)
  if (sensitive) return sensitive
  if (/\bsfc\s+\/scannow\b/i.test(command)) {
    return {
      severity: 'warn',
      title: 'Exige Administrador · alto uso de disco e CPU',
      message:
        'Abra o Prompt de Comando como Administrador. O reparo de arquivos do Windows consome disco/CPU e pode levar vários minutos — alinhe com o usuário e mantenha notebooks ligados na tomada.',
    }
  }
  if (/^DISM(?:\.exe)?\b/i.test(command.trim())) {
    const isCleanup = /\/StartComponentCleanup\b/i.test(command)
    return {
      severity: 'warn',
      title: 'Exige Administrador · uso intenso de disco, CPU e tempo',
      message: isCleanup
        ? 'Execute no Prompt de Comando (Administrador). A limpeza do WinSxS consome disco/CPU por vários minutos e impede desinstalar atualizações já consolidadas — mantenha notebooks na tomada.'
        : 'Execute no Prompt de Comando (Administrador). A verificação/reparo DISM consome disco, CPU (e rede no /RestoreHealth) por vários minutos — alinhe com o usuário e mantenha notebooks na tomada.',
    }
  }
  if (/\bgpupdate\b/i.test(command)) {
    return {
      severity: 'warn',
      title: 'Depende da política · pode impactar a sessão do usuário',
      message:
        'Políticas de usuário rodam sem elevação, mas políticas de computador podem exigir Administrador. Conforme a GPO, o comando pode solicitar logoff ou reinício — salve arquivos abertos e responda N se não puder reiniciar agora.',
    }
  }
  if (/\bGet-WinEvent\b/i.test(command) && /LogName\s*=\s*'Security'/i.test(command)) {
    return {
      severity: 'warn',
      title: 'Exige permissão para ler o log Security',
      message:
        'A leitura do log Security depende das permissões efetivas da conta (ex.: Administrador ou grupo Event Log Readers). Sem acesso elevado, o PowerShell retorna “Acesso negado”.',
    }
  }
  if (/\bnetsh\s+wlan\s+show\s+wlanreport\b/i.test(command)) {
    return {
      severity: 'warn',
      title: 'Exige CMD como Administrador',
      message:
        'Gera um arquivo HTML com os últimos 3 dias de quedas de Wi-Fi. Execute no Prompt de Comando (Administrador); sem elevação o comando retorna “Acesso negado”.',
    }
  }
  if (/\bTest-ComputerSecureChannel\b/i.test(command)) {
    const isRepair = /-Repair\b/i.test(command)
    return {
      severity: 'warn',
      title: isRepair
        ? 'Exige PowerShell elevado e altera o canal seguro'
        : 'Exige PowerShell como Administrador',
      message: isRepair
        ? 'Tenta reparar a relação de confiança com o domínio Active Directory. Requer PowerShell como Administrador, acesso ao Controlador de Domínio (rede interna ou VPN) e credencial autorizada.'
        : 'Valida a relação de confiança com o domínio Active Directory em modo somente leitura, mas requer PowerShell elevado e acesso ao Controlador de Domínio (rede interna ou VPN).',
    }
  }
  if (guide?.privilege === 'Administrador') {
    const how =
      guide.shell === 'Bash' ? 'Bash com sudo (Administrador)' : `${guide.shell} como Administrador`
    return {
      severity: 'warn',
      title: 'Exige terminal como Administrador',
      message: `Execute em terminal elevado (${how}); sem permissão elevada o comando retorna acesso negado.`,
    }
  }
  return undefined
}

export function resolveCommandSafety(
  command?: string,
  commandId?: CommandId,
): { guide?: CommandGuide; warning?: CommandSafetyAlert } {
  const guide = findCommandGuide(command, commandId)
  const warning = commandCopyWarning(command, guide)
  return { guide, warning }
}

export interface BeginnerMicroGuide {
  id: string
  title: string
  steps: string[]
  sample?: string
  note?: string
}

export interface InlineOperationalTerm {
  term: string
  definition: string
}

const operationalTermsCatalog: { term: string; pattern: RegExp; definition: string }[] = [
  {
    term: 'SSID',
    pattern: /\bSSID\b/i,
    definition:
      'Nome visível da rede Wi-Fi (ex.: Empresa-Corp), exibido ao clicar no ícone de Wi-Fi perto do relógio.',
  },
  {
    term: 'Ponto de parede',
    pattern: /ponto de parede|tomada de parede|etiqueta do ponto|ponto\/SSID|ponto da mesa/i,
    definition:
      'Etiqueta/código colado na tomada física de rede na parede ou mesa (ex.: PT-14). Permite que Infraestrutura localize o cabo no rack.',
  },
  {
    term: 'Endereço físico / MAC',
    pattern: /endere[çc]o f[ií]sico|\bMAC\b/i,
    definition:
      'Código único da placa de rede (ex.: 00-1A-2B-3C-4D-5E), exibido na linha “Endereço Físico” do comando ipconfig /all.',
  },
  {
    term: 'Spooler',
    pattern: /\bSpooler\b/i,
    definition:
      'Serviço do Windows que gerencia a fila de impressão. Reiniciá-lo derruba trabalhos em andamento na máquina onde for executado.',
  },
  {
    term: 'Gateway Padrão',
    pattern: /gateway/i,
    definition:
      'IP do roteador de saída da rede local (ex.: 192.168.1.1). Sem ele, o computador não conversa fora do próprio segmento.',
  },
  {
    term: 'DHCP / APIPA',
    pattern: /\bDHCP\b|\bAPIPA\b|169\.254/i,
    definition:
      'DHCP entrega IP automático na rede; quando ele não responde, o Windows cria um IP provisório 169.254.x.x (APIPA) sem acesso.',
  },
  {
    term: 'DNS',
    pattern: /\bDNS\b/i,
    definition:
      'Serviço que traduz nomes de sites e servidores (ex.: intranet.empresa.local) em endereços IP.',
  },
  {
    term: 'Proxy',
    pattern: /\bproxy\b/i,
    definition:
      'Servidor intermediário corporativo por onde passa o tráfego web para filtro e autenticação.',
  },
  {
    term: 'VPN',
    pattern: /\bVPN\b/i,
    definition:
      'Túnel criptografado pela internet usado fora do escritório para acessar sistemas e pastas internas da empresa.',
  },
  {
    term: 'UAC',
    pattern: /\bUAC\b|Controle de Conta/i,
    definition:
      'Janela de confirmação do Windows (Controle de Conta de Usuário) que pede permissão ou senha de administrador.',
  },
  {
    term: 'SSPR',
    pattern: /\bSSPR\b/i,
    definition:
      'Self-Service Password Reset — portal corporativo de autoatendimento onde o próprio usuário redefine ou desbloqueia sua senha após confirmar identidade/MFA.',
  },
  {
    term: 'BIOS / TPM',
    pattern: /\bBIOS\b|\bUEFI\b|\bTPM\b/i,
    definition:
      'BIOS/UEFI é o firmware inicial da placa-mãe ao ligar o PC; TPM é o chip de segurança usado pelo BitLocker e Windows Hello. Nunca altere sem orientação do N2.',
  },
  {
    term: 'Docks USB',
    pattern: /\bdock(?:s)?\b/i,
    definition:
      'Estação de acoplamento (dock station USB-C/Thunderbolt) que concentra monitor, rede e carregador em um só cabo — pode travar energia, boot ou saída de vídeo.',
  },
  {
    term: 'ERP',
    pattern: /\bERP\b/i,
    definition:
      'Sistema corporativo de gestão (financeiro, estoque, fiscal ou RH). Quando só o ERP fica lento, a causa costuma estar no sistema/servidor e não no Windows inteiro.',
  },
  {
    term: 'HDD',
    pattern: /\bHDD\b|HD mec[âa]nico/i,
    definition:
      'Disco rígido mecânico tradicional (com discos giratórios); é bem mais lento que SSD e costuma travar em 100% no Windows 10/11 durante atualizações ou antivírus.',
  },
  {
    term: 'SSD',
    pattern: /\bSSD\b|\bNVMe\b/i,
    definition:
      'Disco de estado sólido (sem partes móveis), muito mais rápido que um HD mecânico (HDD) para iniciar o Windows e abrir programas.',
  },
  {
    term: 'Tempo médio de resposta',
    pattern: /[Tt]empo(?:\s+m[ée]dio)?\s+de\s+resposta|tempo\s+de\s+resposta\s+m[ée]dio/i,
    definition:
      'Mostra em milissegundos (ms) quanto o disco demora para responder a cada leitura/gravação no Gerenciador de Tarefas; valores contínuos acima de 100 ms indicam gargalo severo.',
  },
  {
    term: 'Timestamp',
    pattern: /\btimestamp\b|TimeCreated/i,
    definition:
      'Carimbo exato de data e hora registrado no log — serve para cruzar o evento técnico com o minuto exato em que o usuário viu o problema.',
  },
  {
    term: 'DCOM 10016',
    pattern: /\bDCOM\s*10016\b|10016\s+Aviso\s+DistributedCOM|DistributedCOM.*\b10016\b/i,
    definition:
      'Aviso rotineiro de permissão interna do Windows no Visualizador de Eventos; quase sempre é ruído normal de fundo e NÃO a causa do incidente.',
  },
  {
    term: 'System / Application',
    pattern: /\blog\s+System\b|\blog\s+Application\b|logs\s+System\s+e\s+Application/i,
    definition:
      'No Visualizador de Eventos: o log System guarda erros do Windows, drivers, disco e energia; o log Application guarda erros de programas como Outlook, Excel e ERP.',
  },
  {
    term: 'PowerShell',
    pattern: /\bPowerShell\b/i,
    definition:
      'Terminal moderno do Windows (abra com Windows + X › Terminal ou digite PowerShell no Menu Iniciar) usado para comandos estruturados como Get-WinEvent e Test-NetConnection.',
  },
  {
    term: 'WSD vs. TCP/IP',
    pattern: /\bWSD\b/i,
    definition:
      'WSD descobre impressoras automaticamente na rede, mas costuma deixá-las “Offline” quando o IP muda; já uma porta TCP/IP padrão aponta direto para o IP fixo da impressora.',
  },
  {
    term: 'spool\\PRINTERS',
    pattern: /spool[\\/]+PRINTERS/i,
    definition:
      'Pasta interna do Windows (C:\\Windows\\System32\\spool\\PRINTERS) onde ficam os arquivos temporários da fila de impressão. Nunca apague itens manualmente sem autorização nem em servidor compartilhado.',
  },
  {
    term: 'Caminho UNC (\\\\servidor\\fila)',
    pattern: /\\\\[A-Za-z0-9._-]+\\[A-Za-z0-9._$-]+/,
    definition:
      'Endereço de rede no formato \\\\SERVIDOR\\RECURSO (ex.: \\\\SRV-PRINT01\\IMP-REC01): indica pasta ou fila de impressão compartilhada em um servidor central, e não instalada só localmente.',
  },
  {
    term: 'RJ-45',
    pattern: /\bRJ-?45\b/i,
    definition:
      'Conector plástico de 8 pinos usado em cabos de rede Ethernet (cabo LAN) para ligar o computador à tomada de parede, dock ou switch.',
  },
  {
    term: 'Patch cord',
    pattern: /\bpatch\s+cord\b/i,
    definition:
      'Cabo de rede flexível (com dois conectores RJ-45 nas pontas) que liga o computador à tomada de rede na parede ou mesa.',
  },
  {
    term: 'Patch panel',
    pattern: /\bpatch\s+panel\b/i,
    definition:
      'Painel numerado dentro do rack de rede onde chegam os cabos das tomadas de parede (ex.: PT-14) antes de serem conectados ao switch.',
  },
  {
    term: 'VLAN',
    pattern: /\bVLAN\b/i,
    definition:
      'Divisão lógica feita no switch para separar redes diferentes (ex.: Financeiro, Visitantes, Telefonia IP) no mesmo cabeamento físico.',
  },
  {
    term: 'Adware',
    pattern: /\badware\b/i,
    definition:
      'Programa indesejado ou extensão de navegador que exibe pop-ups/anúncios invasivos, altera o buscador padrão ou redireciona páginas.',
  },
  {
    term: 'Fusor',
    pattern: /\bfusor(?:a)?\b/i,
    definition:
      'Conjunto de rolos quentes (~180 °C) na saída da impressora laser que fixa o pó do toner no papel. Sempre desligue e aguarde esfriar antes de remover folha presa perto dele.',
  },
  {
    term: 'nslookup',
    pattern: /\bnslookup\b/i,
    definition:
      'Comando do CMD que consulta o servidor DNS para testar se o nome de um site ou servidor interno é traduzido corretamente em endereço IP.',
  },
  {
    term: 'ipconfig /renew',
    pattern: /\bipconfig\s+\/renew\b/i,
    definition:
      'Comando do CMD que solicita um novo endereço IP ao servidor DHCP. Derruba a placa na hora — só execute se DHCP Habilitado = Sim e com presença física ou canal alternativo.',
  },
  {
    term: '/flushdns',
    pattern: /\/flushdns\b/i,
    definition:
      'Parâmetro de ipconfig /flushdns que limpa apenas o cache local de DNS do Windows sem derrubar a conexão de rede ativa.',
  },
  {
    term: 'UEFI',
    pattern: /\bUEFI\b/i,
    definition:
      'Interface moderna que substituiu a BIOS antiga na inicialização do computador: suporta discos maiores, inicialização rápida e Secure Boot.',
  },
  {
    term: 'N1 / N2',
    pattern: /\bN1\b|\bN2\b/i,
    definition:
      'N1 é o atendimento inicial e seguro (triagem e correções básicas); N2 trata casos avançados ou escalonados que podem exigir permissão de administrador ou atuação em servidor/rede.',
  },
  {
    term: 'Firewall',
    pattern: /\bfirewall\b/i,
    definition:
      'Barreira de segurança que filtra o tráfego de rede e libera ou bloqueia portas e conexões conforme regras da empresa ou do Windows.',
  },
  {
    term: 'WAN',
    pattern: /\bWAN\b/i,
    definition:
      'Rede de longa distância que conecta o escritório à internet ou interliga filiais (ex.: link de operadora ou MPLS).',
  },
  {
    term: 'Ping',
    pattern: /\bping\b/i,
    definition:
      'Teste rápido que envia pacotes ICMP até um IP ou site para verificar se há resposta e medir o tempo de ida e volta (latência).',
  },
  {
    term: 'Bluetooth',
    pattern: /\bbluetooth\b/i,
    definition:
      'Conexão sem fio de curto alcance usada para parear fones, mouses, teclados e acessórios próximos ao computador.',
  },
  {
    term: 'Backup',
    pattern: /\bbackup\b/i,
    definition:
      'Cópia de segurança de arquivos ou configurações guardada em outro local autorizado (como OneDrive ou servidor) para evitar perda de dados.',
  },
  {
    term: 'Administrador',
    pattern: /\badministrador\b/i,
    definition:
      'Conta ou nível de permissão elevado que permite instalar programas, alterar serviços e mexer em configurações protegidas do sistema.',
  },
  {
    term: 'FQDN',
    pattern: /\bFQDN\b/i,
    definition:
      'Nome completo de domínio de um servidor ou serviço (ex.: srv-arquivos.empresa.local), usado pelo DNS para localizar o equipamento com precisão na rede.',
  },
  {
    term: 'ICMP',
    pattern: /\bICMP\b/i,
    definition:
      'Protocolo de diagnóstico usado por comandos como ping e tracert para testar alcance e latência; alguns firewalls bloqueiam ICMP mesmo com o servidor no ar.',
  },
  {
    term: 'EWS',
    pattern: /\bEWS\b/i,
    definition:
      'Embedded Web Server — painel web interno da impressora acessado digitando o IP dela no navegador para checar status, rede, suprimentos e erros.',
  },
  {
    term: 'Pull Print',
    pattern: /\bPull\s+Print\b|Follow-Me/i,
    definition:
      'Impressão sob demanda (também chamada de Follow-Me): o trabalho fica retido na fila central e só é impresso quando o usuário se autentica no equipamento com crachá ou senha.',
  },
  {
    term: 'PDC Emulator',
    pattern: /\bPDC(?:\s+Emulator)?\b/i,
    definition:
      'Controlador de domínio principal do Active Directory responsável pela validação imediata de senhas, registro autoritativo de bloqueios de conta e sincronização de relógio.',
  },
  {
    term: 'badPwdCount',
    pattern: /\bbadPwdCount\b/i,
    definition:
      'Contador do Active Directory que registra quantas tentativas consecutivas de senha incorreta ocorreram para uma conta; ajuda a saber se um dispositivo antigo segue tentando autenticar.',
  },
  {
    term: 'sAMAccountName',
    pattern: /\bsAMAccountName\b/i,
    definition:
      'Nome de logon clássico do usuário no Active Directory (ex.: joao.silva), usado em scripts, buscas e consultas de bloqueio de conta.',
  },
  {
    term: 'PST / OST',
    pattern: /\bPST\b|\bOST\b/i,
    definition:
      'Arquivos de dados do Outlook Clássico: o OST é apenas o cache local sincronizado com o servidor; já o PST armazena e-mails locais que não ficam na nuvem e exigem cuidado para não perder dados.',
  },
  {
    term: 'OWA',
    pattern: /\bOWA\b/i,
    definition:
      'Outlook na Web — versão do e-mail corporativo acessada pelo navegador, útil para confirmar se as mensagens e pastas estão íntegras no servidor antes de mexer no Outlook instalado.',
  },
]

export function extractOperationalTerms(text: string, limit = 8): InlineOperationalTerm[] {
  return operationalTermsCatalog
    .filter((entry) => entry.pattern.test(text))
    .slice(0, limit)
    .map(({ term, definition }) => ({ term, definition }))
}

export function solutionOperationalTerms(finding: Finding): InlineOperationalTerm[] {
  const text = [finding.title, finding.cause, ...finding.steps, finding.verify, finding.escalate].join(' ')
  return extractOperationalTerms(text, 8)
}

export function solutionBeginnerGuides(
  finding: Finding,
  commandGuide?: CommandGuide,
): BeginnerMicroGuide[] {
  const guides: BeginnerMicroGuide[] = []
  const cmd = finding.command ?? ''
  const fullText = [cmd, finding.title, finding.cause, ...finding.steps, finding.verify, finding.escalate].join(' ')
  const isAdminCmd =
    commandGuide?.privilege === 'Administrador' ||
    /Prompt de Comando \(Administrador\)|como administrador|console elevado|terminal elevado|\bnet\s+(?:stop|start)\b|\bsfc\b|\bDISM\b|\bmanage-bde\b|\bRestart-Service\b/i.test(
      fullText,
    )
  const isPowerShell = commandGuide?.shell === 'PowerShell' || /\bPowerShell\b|\bGet-WinEvent\b|\bRestart-Service\b/i.test(cmd)
  const isBash = commandGuide?.shell === 'Bash'

  if (isAdminCmd && !isBash) {
    guides.push({
      id: 'cmd-admin',
      title: isPowerShell
        ? 'Como abrir o PowerShell / Terminal (Administrador) e lidar com UAC / Acesso negado'
        : 'Como abrir o Prompt de Comando (Administrador) e lidar com UAC / Acesso negado',
      steps: isPowerShell
        ? [
            'No Windows 10 ou 11, pressione Windows + X e clique em “Terminal (Administrador)” ou “Windows PowerShell (Admin)”.',
            'Se abrir a janela do UAC pedindo usuário e senha de administrador que você não possui, não tente contornar: registre a etapa e acione o N2.',
            'Se o comando retornar “Acesso negado” ou “Cannot open service”, a janela foi aberta em modo comum (sem elevação).',
          ]
        : [
            'No Windows 10 ou 11, pressione a tecla Windows e digite cmd.',
            'Em “Prompt de Comando”, clique em Executar como administrador (ou clique com o botão direito › Executar como administrador).',
            'Se abrir a janela azul/amarela do UAC pedindo usuário e senha de administrador que você não possui, não tente contornar: anote a etapa e acione o N2 ou responsável autorizado.',
            'Se o terminal responder “Erro de sistema 5 — Acesso negado”, você abriu o CMD comum em vez do modo Administrador.',
          ],
    })
  }

  if (cmd.includes('&&')) {
    guides.push({
      id: 'cmd-and-operator',
      title: 'Como colar e executar comandos com && (CMD vs. PowerShell)',
      steps: [
        'O operador && manda o Windows rodar o primeiro comando e só executar o segundo se o primeiro der certo.',
        'No Prompt de Comando (CMD), você pode copiar e colar a linha inteira de uma só vez e apertar Enter.',
        'Atenção no Windows 11: o aplicativo “Terminal” costuma abrir em PowerShell por padrão. No PowerShell 5.1 o && gera erro de sintaxe — troque a aba para Prompt de Comando (ou rode uma linha de cada vez).',
      ],
      sample: 'net stop spooler\nnet start spooler',
      note: 'Se precisar executar separado no PowerShell (Admin), rode primeiro net stop spooler, aguarde finalizar e depois rode net start spooler.',
    })
  }

  if (/ipconfig\s+\/renew|DHCP Habilitado|IP fixo/i.test(fullText)) {
    guides.push({
      id: 'preserve-static-ip',
      title: 'Regra obrigatória: quando PARAR por causa de IP fixo',
      steps: [
        'Antes de renovar qualquer IP, rode ipconfig /all e procure a linha “DHCP Habilitado” dentro do adaptador ativo.',
        'Se estiver “DHCP Habilitado . . . : Não”, essa estação usa IP fixo manual — PARE aqui e NÃO execute ipconfig /renew.',
        'Anote Endereço IPv4, Máscara de Sub-rede, Gateway Padrão e Servidores DNS e encaminhe a divergência para a equipe de Redes.',
      ],
    })
  }

  if (/ipconfig\s+\/renew|nome exato do adaptador/i.test(fullText)) {
    guides.push({
      id: 'adapter-name',
      title: 'Como achar o nome exato do adaptador no ipconfig /all',
      steps: [
        'Rode ipconfig /all e procure o bloco que NÃO diz “Mídia desconectada”.',
        'Leia o cabeçalho do bloco logo após “Adaptador Ethernet” ou “Adaptador de Rede sem Fio” (antes dos dois-pontos).',
        'Coloque esse nome exato entre aspas após ipconfig /renew.',
      ],
      sample:
        'Adaptador Ethernet Ethernet:          → ipconfig /renew "Ethernet"\nAdaptador Ethernet Ethernet 2:        → ipconfig /renew "Ethernet 2"\nAdaptador de Rede sem Fio Wi-Fi:      → ipconfig /renew "Wi-Fi"',
    })
  }

  if (/TCP\/IPv4|\bncpa\.cpl\b|ipconfig\s+\/renew/i.test(fullText)) {
    guides.push({
      id: 'tcp-ipv4-path',
      title: 'Caminho exato para conferir o TCP/IPv4 (ncpa.cpl)',
      steps: [
        'Pressione Windows + R, digite ncpa.cpl e aperte Enter (abre Conexões de Rede).',
        'Clique com o botão direito no adaptador em uso (Ethernet ou Wi-Fi) › Propriedades.',
        'Na lista de itens, selecione “Protocolo IP Versão 4 (TCP/IPv4)” e clique no botão Propriedades.',
        'Apenas confira se está em “Obter um endereço IP automaticamente” ou com IP fixo preenchido — não altere IP fixo sem autorização de Redes.',
      ],
    })
  }

  if (/imprimir como imagem|leitor de pdf|adobe reader/i.test(fullText)) {
    guides.push({
      id: 'pdf-print-image',
      title: 'Onde fica “Imprimir como imagem” (Acrobat, Chrome, Edge e Word)',
      steps: [
        'No Adobe Acrobat / Reader: abra o PDF › Arquivo › Imprimir (Ctrl + P) › botão Avançado › marque “Imprimir como imagem” › OK › Imprimir.',
        'Se o usuário estiver imprimindo direto do Chrome ou Edge: clique no ícone de download para salvar o PDF, abra no Adobe Reader e use a opção acima (ou teste Ctrl + Shift + P para abrir o diálogo nativo do Windows).',
        'Se o documento estiver no Microsoft Word: vá em Arquivo › Salvar como (ou Exportar) › PDF, abra o PDF gerado no Adobe Reader e marque “Imprimir como imagem”.',
      ],
    })
  }

  if (cmd && !isAdminCmd && !isBash && guides.length === 0) {
    const shell = commandGuide?.shell === 'PowerShell' ? 'PowerShell' : 'Prompt de Comando (CMD)'
    guides.push({
      id: 'open-standard-terminal',
      title: `Como abrir o ${shell} para rodar este comando`,
      steps:
        commandGuide?.shell === 'PowerShell'
          ? [
              'Pressione Windows + X e clique em Terminal (ou abra o Menu Iniciar e digite PowerShell).',
              'Clique no botão Copiar acima, clique dentro da janela do PowerShell com o botão direito (ou Ctrl + V) e aperte Enter.',
            ]
          : [
              'Pressione Windows + R, digite cmd e aperte Enter.',
              'Clique no botão Copiar acima, cole na janela preta com Ctrl + V (ou botão direito) e aperte Enter.',
            ],
    })
  }

  return guides
}
