import type { VisualId } from './visuals/types'

export const hardwareZones = [
  'Todos',
  'Externo e portas',
  'Memória e armazenamento',
  'Placa-mãe e energia',
  'Rede física',
  'Impressoras',
] as const

export type HardwareZone = (typeof hardwareZones)[number]

export interface HardwareCard {
  id: string
  title: string
  zone: Exclude<HardwareZone, 'Todos'>
  visual: VisualId
  summary: string
  howToSpot: string[]
  doNotConfuse: string
  symptoms: string[]
  safety: string
  relatedFlows: string[]
}

export const hardwareAtlas: HardwareCard[] = [
  {
    id: 'video-connectors',
    title: 'Conectores de vídeo (HDMI, DisplayPort, USB-C, VGA e DVI)',
    zone: 'Externo e portas',
    visual: 'hw-video-connectors',
    summary:
      'Diferencie rapidamente cada saída de monitor e projetor sem forçar cabos incompatíveis.',
    howToSpot: [
      'HDMI tem os dois cantos inferiores chanfrados de forma simétrica e não possui trava mecânica.',
      'DisplayPort (DP) tem apenas UM canto chanfrado e o plugue costuma ter um botão-trava — aperte antes de puxar.',
      'USB-C só transmite vídeo se a porta tiver ícone DP (DisplayPort Alt Mode) ou raio (Thunderbolt).',
      'VGA é azul com 15 pinos em 3 fileiras e parafusos laterais; só leva vídeo analógico (sem som).',
    ],
    doNotConfuse:
      'Não force DisplayPort em porta HDMI (parecem próximos de longe, mas o DP tem um canto reto e trava). Adaptadores passivos DP → HDMI só funcionam em um sentido.',
    symptoms: ['Monitor mostra “Sem sinal”', 'Segunda tela não detectada', 'Sem áudio via cabo de vídeo'],
    safety:
      'Sempre pressione a trava do conector DisplayPort antes de puxar; puxar à força pode arrancar o conector da placa.',
    relatedFlows: ['video', 'dock', 'som'],
  },
  {
    id: 'usb-power-ports',
    title: 'Portas USB, áudio P3 e energia de notebook',
    zone: 'Externo e portas',
    visual: 'hw-usb-power-ports',
    summary:
      'Reconheça a capacidade de cada porta USB (dados, carregamento e vídeo) e conectores de áudio e alimentação.',
    howToSpot: [
      'USB-A 3.x costuma ter lingueta azul (ou símbolo SS) e oferece mais velocidade e corrente que USB-A 2.0 (preta/branca).',
      'USB-C com ícone de raio ou bateria/PD aceita carregador e dock; USB-C com ícone simples de tridente costuma ser só dados.',
      'Conector P3 combo (3 anéis pretos / 4 segmentos metálicos) leva fone + microfone no mesmo plugue.',
      'Entrada de fonte dedicada usa pino redondo (P4) ou retangular amarelo/preto (slim-tip).',
    ],
    doNotConfuse:
      'Conectar o carregador USB-C ou dock em uma porta USB-C “só dados” faz o notebook não carregar nem enviar vídeo, sem ser defeito da dock.',
    symptoms: ['Notebook não carrega via USB-C', 'Dock não dá vídeo', 'Microfone do headset P2/P3 não capta voz'],
    safety:
      'Nunca force plugues USB-A ao contrário nem use carregadores de tensão incompatível ou com pino torto.',
    relatedFlows: ['usb', 'dock', 'bateria', 'microfone'],
  },
  {
    id: 'status-leds',
    title: 'LEDs de diagnóstico, teclado e porta de rede',
    zone: 'Externo e portas',
    visual: 'hw-status-leds',
    summary:
      'Leia sinais externos de energia, atividade de disco, bateria e enlace de rede sem precisar abrir o equipamento.',
    howToSpot: [
      'LED Power fixo indica máquina ligada; piscando devagar normalmente significa suspensão (Sleep).',
      'LED de disco (ícone de cilindro) piscando confirma leitura/gravação ativa durante o boot ou travamento.',
      'LED da bateria/carregador aceso branco/verde indica carga ok; âmbar/laranja piscando costuma apontar bateria crítica ou erro de carregador/hardware.',
      'Tecla Caps Lock que acende e apaga ao pressionar prova que a placa-mãe e o teclado respondem mesmo com a tela preta.',
    ],
    doNotConfuse:
      'A luz acesa no monitor NÃO prova que o computador ligou — observe sempre os LEDs no próprio gabinete ou notebook.',
    symptoms: ['Computador não liga ou tela preta', 'Bateria não carrega', 'Cabo de rede sem link'],
    safety:
      'Anote a sequência exata de piscadas (ex.: 2 âmbar + 4 brancas) antes de desligar: isso identifica o código de erro do fabricante.',
    relatedFlows: ['energia', 'bateria', 'video', 'rede'],
  },
  {
    id: 'laptop-bottom-ports',
    title: 'Identificação externa e inferior de notebook corporativo',
    zone: 'Externo e portas',
    visual: 'hw-laptop-bottom-ports',
    summary:
      'Localize saídas de ar, etiqueta de Serial/Service Tag, pinhole de reset de bateria, trava Kensington e dock USB-C.',
    howToSpot: [
      'Saídas de ar ficam na base e na lateral/traseira: poeira ou superfícies macias causam superaquecimento e queda de clock.',
      'Etiqueta de Serial / Service Tag na base identifica o equipamento mesmo quando ele não liga.',
      'Pinhole de reset (furo pequeno com ícone de bateria/seta) desconecta a bateria interna momentaneamente em travamentos elétricos.',
      'Leitor de SmartCard e trava Kensington ficam geralmente nas bordas laterais.',
    ],
    doNotConfuse:
      'Não confunda o microfone embutido (próximo à câmera/teclado) com o pinhole de reset de bateria (na tampa inferior).',
    symptoms: ['Notebook superaquecendo e lento', 'Notebook travado sem responder ao botão ligar', 'Inventário sem ligar a máquina'],
    safety:
      'Use apenas um clipe desdobrado no pinhole com o carregador desconectado e apenas se autorizado pelo procedimento do fabricante.',
    relatedFlows: ['calor', 'energia', 'bateria', 'dock'],
  },
  {
    id: 'ram-modules',
    title: 'Módulos de memória RAM (DIMM Desktop vs. SO-DIMM Notebook)',
    zone: 'Memória e armazenamento',
    visual: 'hw-ram-modules',
    summary:
      'Identifique o formato físico, a posição do chanfro guia entre gerações DDR e o encaixe das travas do slot.',
    howToSpot: [
      'DIMM de desktop é comprido (~13,3 cm); SO-DIMM de notebook/mini-PC é curto (~6,7 cm).',
      'O chanfro guia (recorte nos contatos dourados) muda de posição entre DDR3, DDR4 e DDR5, impedindo encaixe errado.',
      'As travas laterais do slot se fecham sozinhas com um clique firme quando o módulo encaixa até o fundo.',
    ],
    doNotConfuse:
      'DDR4 e DDR5 têm tamanho externo parecido, mas chanfro e pinagem diferentes — nunca force um módulo que não alinhou perfeitamente.',
    symptoms: ['Computador liga sem vídeo e emite bipes/LEDs', 'Tela azul MEMORY_MANAGEMENT', 'Memória reconhecida abaixo do instalado'],
    safety:
      'Desligue a máquina da tomada, descarregue eletricidade estática (ESD) e segure a RAM sempre pelas bordas laterais — nunca pelos contatos dourados.',
    relatedFlows: ['ram', 'azul', 'energia'],
  },
  {
    id: 'storage-drives',
    title: 'Armazenamento: HD, SSD 2,5" SATA, M.2 SATA e M.2 NVMe',
    zone: 'Memória e armazenamento',
    visual: 'hw-storage-drives',
    summary:
      'Diferencie rapidamente discos mecânicos, SSDs 2,5" e os dois tipos de SSD M.2 (chave B+M vs. chave M).',
    howToSpot: [
      'HD 3,5" (desktop) e 2,5" (notebook) são mais pesados, vibram levemente e usam conectores SATA em L.',
      'SSD 2,5" SATA é fino, leve, silencioso e usa os mesmos cabos SATA (dados estreito + energia largo em L).',
      'SSD M.2 SATA costuma ter DOIS cortes no conector dourado (chave B+M).',
      'SSD M.2 NVMe PCIe moderno tem UM corte no conector dourado (chave M) e é fixado por um parafuso pequeno na extremidade.',
    ],
    doNotConfuse:
      'Nem todo slot M.2 da placa-mãe aceita M.2 SATA e M.2 NVMe ao mesmo tempo — confira o manual do equipamento antes de solicitar reposição.',
    symptoms: ['“No Bootable Device”', 'Disco em 100% constante', 'Erro INACCESSIBLE_BOOT_DEVICE ou evento disk 7/153'],
    safety:
      'Em discos com suspeita de falha física ou estalos, priorize backup dos dados e encaminhe sem formatar nem rodar testes destrutivos.',
    relatedFlows: ['disco', 'lento', 'azul', 'energia'],
  },
  {
    id: 'motherboard-map',
    title: 'Mapa de componentes da placa-mãe corporativa',
    zone: 'Placa-mãe e energia',
    visual: 'hw-motherboard-map',
    summary:
      'Localize os blocos principais da placa-mãe para inspeção de bancada e comunicação técnica precisa com N2/manutenção.',
    howToSpot: [
      'Soquete da CPU fica na parte superior central, geralmente coberto pelo dissipador/cooler.',
      'Slots de RAM ficam paralelos à direita do soquete da CPU.',
      'Slot M.2 e portas SATA conectam SSDs/HDs; slots PCIe (horizontais abaixo da CPU) recebem placa de vídeo ou placas de rede.',
      'Pilha CMOS (bateria moeda CR2032 3V) mantém relógio e ajustes da BIOS quando o PC está fora da tomada.',
    ],
    doNotConfuse:
      'Não confunda a pilha CMOS (CR2032 de 3V) com a bateria principal de um notebook; pilha CMOS fraca faz data/hora zerar ao desligar da energia.',
    symptoms: ['Relógio volta para 2020 ao desligar da tomada', 'Erro de certificado HTTPS no boot', 'PC não dá POST após manutenção'],
    safety:
      'Abertura de gabinete exige autorização, máquina desconectada da tomada e cuidados contra descarga eletrostática (ESD). Remover CMOS pode exigir chave BitLocker.',
    relatedFlows: ['energia', 'relogio', 'bitlocker', 'ram'],
  },
  {
    id: 'power-supply-cables',
    title: 'Conectores de fonte ATX e etiqueta de carregador de notebook',
    zone: 'Placa-mãe e energia',
    visual: 'hw-power-supply-cables',
    summary:
      'Identifique cada chicote de fonte de desktop e leia corretamente tensão (V), corrente (A) e potência (W) em carregadores.',
    howToSpot: [
      'ATX 24 pinos é o conector principal largo da placa-mãe.',
      'EPS 4+4 pinos alimenta a CPU (canto superior da placa-mãe); PCIe 6+2 pinos alimenta placa de vídeo.',
      'Na etiqueta do carregador, multiplique Volts × Amperes = Watts (ex.: 20V × 3,25A = 65W).',
    ],
    doNotConfuse:
      'EPS 4+4 (CPU) e PCIe 6+2 (GPU) têm 8 pinos mas pinagem e polaridade diferentes — nunca troque um pelo outro. Carregador com Watts abaixo do mínimo faz o notebook rodar em clock reduzido.',
    symptoms: ['Notebook avisa “Carregador lento” ou reduz desempenho na tomada', 'Desktop não liga após transporte'],
    safety:
      'Nunca abra a carcaça de uma fonte de alimentação (capacitores retêm carga elétrica perigosa mesmo desligada da tomada).',
    relatedFlows: ['energia', 'bateria', 'calor', 'lento'],
  },
  {
    id: 'network-physical',
    title: 'Componentes físicos de rede no posto de trabalho',
    zone: 'Rede física',
    visual: 'hw-network-physical',
    summary:
      'Reconheça os elementos de Camada 1 entre o computador e o switch para isolar falhas físicas com precisão.',
    howToSpot: [
      'Patch cord RJ-45 (Cat5e/Cat6) tem trava plástica que deve fazer clique firme no PC e na tomada.',
      'Tomada/Keystone de parede costuma levar etiqueta (ex.: PT-04) essencial para o time de Infra localizar a porta no patch panel.',
      'Adaptador USB-C para Ethernet é útil em notebooks sem porta RJ-45 integrada — confira se o driver subiu no Windows.',
      'Na porta do switch, LED de link aceso confirma enlace físico; módulo SFP conecta uplinks em fibra óptica.',
    ],
    doNotConfuse:
      'Uma porta Ethernet sem LED aceso pode ser cabo partido, tomada desativada no rack ou placa desabilitada — teste com outro patch cord conhecido antes de acionar Infra.',
    symptoms: ['“Cabo de rede desconectado”', 'Link negociando a 10/100 Mbps em vez de 1 Gbps', 'Quedas intermitentes ao encostar no cabo'],
    safety:
      'Não desconecte cabos de switches ou módulos SFP em racks sem autorização da equipe de Infraestrutura/Redes.',
    relatedFlows: ['rede', 'instavel', 'ip'],
  },
  {
    id: 'printer-sensors-rollers',
    title: 'Partes internas e conexões de impressora laser corporativa',
    zone: 'Impressoras',
    visual: 'hw-printer-sensors-rollers',
    summary:
      'Localize bandejas, guias de papel, roletes, toner/cilindro, unidade fusora e portas traseiras sem causar danos.',
    howToSpot: [
      'Guias azuis/cinzas na bandeja precisam encostar suavemente na borda do papel (A4/Carta) sem entortar a pilha.',
      'Roletes de borracha puxam a folha — sujeira ou desgaste faz puxar várias folhas juntas ou atolar na entrada.',
      'Unidade fusora fica na parte traseira/interna e fixa o toner no papel por calor (sempre tem ícone de alta temperatura).',
      'Na traseira, USB-B (quadrada) liga direto em um PC; RJ-45 conecta a impressora à rede do setor.',
    ],
    doNotConfuse:
      'Nunca puxe folha atolada de forma brusca nem use objetos metálicos perto do cilindro ou fusor — puxe devagar no sentido de saída do papel.',
    symptoms: ['Atolamento recorrente de papel', 'Impressão manchada ou clara', 'Impressora de rede offline'],
    safety:
      'Desligue a impressora e aguarde esfriar antes de inspecionar perto da unidade fusora (risco de queimadura).',
    relatedFlows: ['impressora', 'atolamento', 'spooler', 'compartilhada'],
  },
  {
    id: 'pc-backpanel',
    title: 'Painel traseiro do desktop (vídeo onboard vs. placa dedicada)',
    zone: 'Externo e portas',
    visual: 'hw-pc-backpanel',
    summary:
      'Saiba onde conectar monitor, rede, áudio e periféricos na traseira do gabinete sem cair na armadilha da saída de vídeo desativada.',
    howToSpot: [
      'Saídas verticais no espelho superior pertencem à placa-mãe (vídeo integrado/onboard).',
      'Saídas horizontais mais abaixo pertencem à placa de vídeo dedicada (GPU).',
      'Quando existe placa de vídeo dedicada, o vídeo integrado na placa-mãe costuma ficar desativado.',
    ],
    doNotConfuse:
      'Ligar o monitor no HDMI de cima (placa-mãe) em um PC com placa de vídeo dedicada instalada embaixo é uma das causas mais comuns de “PC liga mas fica sem imagem”.',
    symptoms: ['Monitor sem imagem após mudança de mesa', 'Cabos ligados em portas erradas'],
    safety:
      'Confira o encaixe firme do cabo de força na fonte e evite dobrar cabos rente à parede.',
    relatedFlows: ['video', 'energia', 'som'],
  },
]
