import type { CommandGuide } from './commandGuides'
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
  return undefined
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
]

export function solutionOperationalTerms(finding: Finding): InlineOperationalTerm[] {
  const text = [finding.cause, ...finding.steps, finding.verify, finding.escalate].join(' ')
  return operationalTermsCatalog
    .filter((entry) => entry.pattern.test(text))
    .slice(0, 6)
    .map(({ term, definition }) => ({ term, definition }))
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
    /Prompt de Comando \(Administrador\)|como administrador|\bnet\s+(?:stop|start)\b|\bsfc\b|\bDISM\b|\bmanage-bde\b/i.test(
      fullText,
    )
  const isBash = commandGuide?.shell === 'Bash'

  if (isAdminCmd && !isBash) {
    guides.push({
      id: 'cmd-admin',
      title: 'Como abrir o Prompt de Comando (Administrador) e lidar com UAC / Acesso negado',
      steps: [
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
