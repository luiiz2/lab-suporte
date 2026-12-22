import type { VisualId } from './types'
import type { OfficialGuide } from './official'
import hwPorts from '../assets/visuals/hw-ports.webp'
import hwMonitorBack from '../assets/visuals/hw-monitor-back.webp'
import hwRj45Leds from '../assets/visuals/hw-rj45-leds.webp'
import hwInternalParts from '../assets/visuals/hw-internal-parts.webp'
import hwCoolingVents from '../assets/visuals/hw-cooling-vents.webp'
import hwPrinterConsumables from '../assets/visuals/hw-printer-consumables.webp'
import hwVideoConnectors from '../assets/visuals/hw-video-connectors.webp'
import hwUsbPowerPorts from '../assets/visuals/hw-usb-power-ports.webp'
import hwRamModules from '../assets/visuals/hw-ram-modules.webp'
import hwStorageDrives from '../assets/visuals/hw-storage-drives.webp'
import hwNetworkPhysical from '../assets/visuals/hw-network-physical.webp'
import hwPrinterSensorsRollers from '../assets/visuals/hw-printer-sensors-rollers.webp'
import hwPrinterBody from '../assets/visuals/hw-printer-body.webp'
import hwStatusLeds from '../assets/visuals/hw-status-leds.webp'
import hwPowerSupplyCables from '../assets/visuals/hw-power-supply-cables.webp'
import hwMotherboardMap from '../assets/visuals/hw-motherboard-map.webp'
import hwLaptopBottomPorts from '../assets/visuals/hw-laptop-bottom-ports.webp'
import hwPcBackpanel from '../assets/visuals/hw-pc-backpanel.webp'
import hwAudioWebcam from '../assets/visuals/hw-audio-webcam.webp'
import hwSafetyDock from '../assets/visuals/hw-safety-dock.webp'
import hwLaptopKeys from '../assets/visuals/hw-laptop-keys.webp'

export const hardwareReferences: Partial<Record<VisualId, OfficialGuide>> = {
  'hw-ports': {
    src: hwPorts,
    title: 'Portas e conectores comuns',
    alt: 'Referência fotográfica anotada de 7 conectores de computador: RJ-45 rede, HDMI, DisplayPort, VGA azul, USB-A, USB-C vídeo/energia versus só dados e P2 áudio',
    caption: 'Identifique rapidamente o cabo certo — atenção especial ao USB-C (nem toda porta envia vídeo ou carrega).',
    points: [
      'RJ-45 (1) é cabo de rede; HDMI (2), DisplayPort (3) e VGA (4) são vídeo.',
      'USB-A (5) e USB-C (6) indicam formatos de conector. Confirme suporte a vídeo, dados e energia nas especificações da porta e do cabo.',
      'P2 (7) conecta fones/headsets analógicos (observe o ícone de fone/microfone ao lado).',
    ],
  },
  'hw-monitor-back': {
    src: hwMonitorBack,
    title: 'Conexões e botão Input/Source do monitor',
    alt: 'Guia fotográfico do monitor mostrando cabo de força, cabos HDMI e DisplayPort na traseira, menu de entrada na tela, botão Input/Source e LED de energia',
    caption: 'Antes de condenar o monitor, confira os cabos, o LED e se a entrada selecionada bate com o cabo.',
    points: [
      'Empurre firmemente o cabo de força (1) e o cabo de vídeo HDMI/DP (2).',
      'Aperte o botão Input/Source (3) para selecionar exatamente a entrada onde o cabo está ligado.',
      'Compare o LED (4) com o manual do monitor. As cores de espera e de funcionamento variam conforme o modelo.',
    ],
  },
  'hw-rj45-leds': {
    src: hwRj45Leds,
    title: 'Conector RJ-45 (T568B) e LEDs da porta Ethernet',
    tabLabel: 'Cabo RJ-45',
    alt: 'Conector de rede com contatos e trava destacados, ao lado de uma porta Ethernet com luzes de estado.',
    caption: 'Compare os fios do cabo, a trava plástica e as luzes da placa de rede antes de mexer no Windows.',
    points: [
      'Confira se todos os 8 fios encostam no topo sob as lâminas douradas no padrão T568B (1).',
      'Trava plástica quebrada (2) deixa o cabo escorregar e derruba a rede aleatoriamente.',
      'As luzes (3) podem indicar enlace e atividade. A cor varia por modelo. Confira a velocidade negociada no Windows.',
      'LEDs apagados (4) indicam cabo solto, rompido, porta desativada ou ponto de parede morto.',
    ],
  },
  'hw-internal-parts': {
    src: hwInternalParts,
    title: 'Peças internas (RAM, SSD M.2 / SATA, Bateria CMOS e Cooler)',
    alt: 'Guia físico em 4 quadros mostrando pente de memória RAM DDR4/DDR5, SSD M.2 NVMe vs SSD 2,5 SATA, bateria CMOS CR2032 na placa-mãe e cooler da CPU com conector 4 pinos',
    caption: 'Referência visual de identificação física das principais peças internas em bancada.',
    points: [
      'Memória RAM (1): observe o chanfro guia e as travas laterais (mau contato causa tela preta ou bipes).',
      'SSD M.2 NVMe vs SATA 2,5" (2): M.2 vai direto na placa com parafuso; SATA usa cabos em “L” de dados e energia.',
      'Bateria do relógio (3) com pouca carga pode causar perda da data e da hora. Confira também o fuso e a sincronização.',
      'Cooler da CPU (4): poeira nas aletas ou ventoinha parada provoca travamento e desligamento térmico.',
    ],
  },
  'hw-cooling-vents': {
    src: hwCoolingVents,
    title: 'Ventilação e entradas/saídas de ar do notebook',
    alt: 'Comparativo físico da base inferior do notebook com entradas de ar livres em mesa rígida versus obstruídas por poeira ou tecido e macro da saída lateral de ar quente',
    caption: 'Identifique rapidamente bloqueio de fluxo de ar e sinais de superaquecimento sem abrir a máquina.',
    points: [
      'Entradas inferiores (1): use sempre em mesa plana e rígida — nunca sobre tecido, colo ou papéis.',
      'Poeira visível nas grades (2) abafa o fluxo e dispara a rotação da ventoinha.',
      'Confira se a saída lateral ou traseira (3) está livre, sem tocar em superfícies quentes.',
      'Se houver aquecimento excessivo ou desligamento súbito, interrompa o uso e encaminhe à assistência.',
    ],
  },
  'hw-printer-consumables': {
    src: hwPrinterConsumables,
    title: 'Partes físicas da impressora (vidro do ADF, toner/cilindro e roletes)',
    alt: 'Guia físico de impressora multifuncional destacando faixa estreita de vidro do ADF à esquerda, cartucho de toner com cilindro verde fotossensível e lacre laranja, e roletes puxadores de papel gastos vs bons',
    caption: 'O que inspecionar diante de listra vertical no ADF, manchas repetidas ou bandeja patinando.',
    points: [
      'Vidro estreito do ADF (1): sujeira minúscula nessa faixa fina à esquerda risca TODAS as cópias/scans feitos pelo alimentador superior.',
      'Toner e cilindro verde (2): retire lacres laranjas e nunca toque no cilindro verde — riscos nele geram mancha repetida.',
      'Roletes puxadores (3): borracha lisa ou empoeirada faz a bandeja puxar várias folhas ou não puxar nenhuma.',
    ],
  },
  'hw-video-connectors': {
    src: hwVideoConnectors,
    title: 'Conectores de vídeo: HDMI, DisplayPort, Mini-DP, USB-C, VGA e DVI',
    alt: 'Quadro visual numerado de 1 a 6 comparando portas e plugues HDMI, DisplayPort, Mini DisplayPort, USB-C com vídeo e Thunderbolt, VGA azul de 15 pinos e DVI branco',
    caption: 'Compare formato, pinos e travas mecânicas para identificar o cabo de vídeo correto sem forçar conectores.',
    points: [
      'HDMI tem dois cantos chanfrados simétricos; DisplayPort tem apenas um canto chanfrado e trava mecânica no plugue.',
      'USB-C só gera vídeo quando acompanhado do ícone DP (DisplayPort Alt Mode) ou raio (Thunderbolt).',
      'VGA (azul, 15 pinos) e DVI antigos transmitem apenas vídeo (sem áudio integrado).',
    ],
  },
  'hw-usb-power-ports': {
    src: hwUsbPowerPorts,
    title: 'Portas USB-A, USB-C (dados vs. PD/vídeo), áudio P3 e energia',
    alt: 'Quadro visual numerado de 1 a 6 mostrando USB-A 2.0 preto, USB-A 3.x azul SuperSpeed, USB-C apenas dados, USB-C Power Delivery e vídeo, conector P3 combo de headset e entradas de energia P4 e Slim-Tip',
    caption: 'Identifique pela cor interna e pelos ícones gravados na carcaça o que cada porta USB e de energia suporta.',
    points: [
      'USB-A 3.x costuma usar lingueta azul e ícone SS; USB-A 2.0 usa lingueta preta ou branca.',
      'USB-C com raio ou bateria/DP aceita carregador e dock; USB-C com tridente simples costuma transferir apenas dados.',
      'Plugue P3 (3 anéis pretos) une fone e microfone em um único conector combo.',
    ],
  },
  'hw-ram-modules': {
    src: hwRamModules,
    title: 'Memória RAM: DIMM Desktop, SO-DIMM Notebook, chanfro guia e travas',
    alt: 'Fotografia técnica sobre manta antiestática comparando pente DIMM longo de desktop, módulo compacto SO-DIMM de notebook, chanfro guia nos contatos dourados e travas laterais dos slots na placa-mãe',
    caption: 'Diferencie módulos de desktop e notebook e verifique sempre o alinhamento do chanfro antes de qualquer encaixe.',
    points: [
      'DIMM é longo (desktops); SO-DIMM é compacto (notebooks e mini-PCs).',
      'A posição do chanfro nos contatos muda entre DDR3, DDR4 e DDR5 — nunca force o encaixe.',
      'Segure o módulo pelas bordas, evitando tocar nos contatos dourados, e confira se as travas laterais fecharam.',
    ],
  },
  'hw-storage-drives': {
    src: hwStorageDrives,
    title: 'Armazenamento: HD mecânico, SSD 2,5" SATA, M.2 SATA e M.2 NVMe',
    alt: 'Comparativo fotográfico sobre bancada antiestática mostrando HD mecânico, SSD 2,5 polegadas com conectores SATA em L, SSD M.2 SATA com dois cortes chave B+M e SSD M.2 NVMe PCIe com um corte chave M e parafuso',
    caption: 'Compare formato físico e quantidade de cortes no conector dourado para distinguir SATA de NVMe.',
    points: [
      'HD mecânico e SSD 2,5" compartilham conectores SATA em formato de L (dados + energia).',
      'SSD M.2 SATA costuma apresentar dois cortes (chave B+M); SSD M.2 NVMe PCIe moderno usa um corte (chave M).',
      'Antes de trocar um M.2, confirme na ficha da placa-mãe se o slot aceita NVMe, SATA ou ambos.',
    ],
  },
  'hw-network-physical': {
    src: hwNetworkPhysical,
    title: 'Cabos e portas de rede (Patch Cord, Keystone, USB-Ethernet, Switch e SFP)',
    tabLabel: 'Cabos e portas',
    alt: 'Quadro fotográfico numerado de 1 a 6 apresentando patch cord RJ-45 Cat6 azul, tomada keystone de parede etiquetada PT-04, adaptador USB-C para Ethernet, fileira de portas de switch corporativo, placa Wi-Fi M.2 com antenas e transceiver óptico SFP',
    caption: 'Reconheça os componentes físicos entre o computador e o rack para registrar o ponto certo no chamado.',
    points: [
      'Anote sempre a etiqueta da tomada de parede (ex.: PT-04) ao encaminhar ponto morto para Infraestrutura.',
      'Em notebooks sem RJ-45, teste o adaptador USB-C/Ethernet em outra porta e confira se subiu no Gerenciador de Dispositivos.',
      'Módulos SFP e portas de switch corporativo só devem ser manuseados com autorização da equipe de Redes.',
    ],
  },
  'hw-printer-sensors-rollers': {
    src: hwPrinterSensorsRollers,
    title: 'Diagrama interno da impressora laser (bandeja, roletes, toner e fusor)',
    tabLabel: 'Interno da impressora',
    alt: 'Diagrama interno de impressora laser numerado de 1 a 5 destacando bandeja principal e guias de papel, roletes tracionadores, cartucho de toner e cilindro, unidade fusora com alerta térmico de alta temperatura e portas traseiras USB-B e rede RJ-45',
    caption: 'Identifique o trajeto do papel e a área quente da unidade fusora antes de remover atolamentos.',
    points: [
      'Bandeja principal e guias (1) e roletes tracionadores (2): ajuste as guias ao tamanho A4 sem folga nem aperto excessivo.',
      'Cartucho de toner e cilindro (3): retire com cuidado sem tocar no cilindro fotossensível.',
      'Unidade fusora (4 — ATENÇÃO: quente): desligue a impressora e aguarde esfriar antes de puxar folhas presas no sentido de saída.',
      'Portas traseiras (5): diferencie cabo USB-B (direto no PC) de cabo de rede RJ-45.',
    ],
  },
  'hw-printer-body': {
    src: hwPrinterBody,
    title: 'Partes externas da impressora (visor, bandeja, tampa e área do fusor)',
    tabLabel: 'Corpo da impressora',
    alt: 'Ilustração técnica de impressora multifuncional numerada de 1 a 4 mostrando visor/painel de alertas, bandeja e guias de papel, tampa frontal de toner e área quente do fusor',
    caption: 'Confira alertas físicos no visor, bandeja e tampas antes de mexer no Windows.',
    points: [
      'Visor/painel (1): leia o código ou alerta exato (papel, tampa aberta, atolamento ou toner).',
      'Bandeja e tampa frontal (2 e 3): confirme papel alinhado e todas as tampas bem travadas.',
      'Área do fusor (4 — QUENTE): nunca toque na região quente com a impressora ligada.',
    ],
  },
  'hw-status-leds': {
    src: hwStatusLeds,
    title: 'Guia de identificação de LEDs de hardware (Power, disco, carga e rede)',
    tabLabel: 'LEDs de status',
    alt: 'Quadro didático numerado de 1 a 5 mostrando LED Power ligado versus suspenso, LED de atividade de disco com ícone de cilindro, LED de bateria/carregador branco versus âmbar, LED de Caps Lock/Fn e LEDs da porta RJ-45',
    caption: 'Observe o comportamento dos LEDs para diferenciar suspensão, travamento, falha de carga e falta de link.',
    points: [
      'LED Power pulsando devagar (1) indica modo de suspensão/espera — toque uma tecla ou aperte Power brevemente antes de forçar desligamento.',
      'LED de disco (2) aceso contínuo sem piscar sugere gargalo intenso de leitura/gravação.',
      'LED de carga (3) âmbar/piscando e Caps Lock (4) ajudam a separar falha de bateria/fonte de falha só de vídeo.',
    ],
  },
  'hw-power-supply-cables': {
    src: hwPowerSupplyCables,
    title: 'Conectores e fontes de alimentação (ATX, EPS, PCIe, SATA e etiqueta V × A = W)',
    tabLabel: 'Fontes e potência',
    alt: 'Guia visual numerado de 1 a 5 exibindo conectores ATX 24 pinos da placa-mãe, EPS 4+4 pinos da CPU, PCIe 6+2 pinos de vídeo, SATA energia em L largo e etiqueta da fonte de notebook destacando Output 20V 3.25A (65W)',
    caption: 'Confira a etiqueta da fonte (V × A = W) para garantir compatibilidade de tensão e potência.',
    points: [
      'A potência em watts resulta da multiplicação da tensão (V) pela corrente (A) na etiqueta OUTPUT da fonte (5).',
      'Usar fonte com potência menor que a exigida pelo notebook pode impedir carga, limitar CPU ou desativar portas da dock.',
      'Nunca force conectores internos (ATX, EPS, PCIe ou SATA) — cada plugue tem formato e trava exclusivos.',
    ],
  },
  'hw-motherboard-map': {
    src: hwMotherboardMap,
    title: 'Mapa da placa-mãe (CPU, RAM, M.2/SATA, PCIe, energia e pilha CMOS / TPM)',
    tabLabel: 'Mapa da placa-mãe',
    alt: 'Fotografia técnica superior de placa-mãe numerada de 1 a 6 identificando soquete da CPU, slots de memória RAM, slot SSD M.2 e portas SATA, slots PCIe, conectores de energia ATX 24 pinos e CPU 8 pinos, e pilha CMOS CR2032 com cabeçalho TPM',
    caption: 'Localize a pilha CMOS (CR2032), slots de RAM/M.2 e cabeçalho TPM antes de qualquer intervenção autorizada.',
    points: [
      'Pilha CMOS CR2032 (6): mantém data/hora e ajustes da BIOS; removê-la zera a BIOS e pode disparar pedido de chave BitLocker.',
      'Antes de mexer em BIOS, CMOS ou placa-mãe, valide que a chave de recuperação do BitLocker está acessível no inventário/AD/Entra ID.',
    ],
  },
  'hw-laptop-bottom-ports': {
    src: hwLaptopBottomPorts,
    title: 'Base do notebook (ventilação, Service Tag, pinhole de bateria e USB-C)',
    tabLabel: 'Base do notebook',
    alt: 'Ilustração técnica da base inferior de notebook numerada de 1 a 5 destacando saídas de ar inferiores e laterais, etiqueta Serial/Service Tag, orifício pinhole de reset de bateria, trava Kensington e porta lateral USB-C/SmartCard',
    caption: 'Inspecione grades de ventilação, etiqueta de serial e orifício de reset sem abrir a carcaça.',
    points: [
      'Saídas de ar (1): obstrução por tecido, colo ou poeira causa throttling térmico e lentidão progressiva.',
      'Etiqueta Serial/Service Tag (2): referência física para garantia e chamado de hardware.',
      'Pinhole de reset de bateria (3): usado apenas conforme manual do fabricante com o carregador desconectado.',
    ],
  },
  'hw-pc-backpanel': {
    src: hwPcBackpanel,
    title: 'Painel traseiro do desktop (vídeo onboard vs. placa dedicada)',
    tabLabel: 'Traseira do PC',
    alt: 'Fotografia anotada do painel traseiro de um computador desktop destacando chave da fonte (1), vídeo integrado na placa-mãe (2), portas USB 3.0 e RJ-45 (3), saídas HDMI/DisplayPort da placa de vídeo dedicada (4) e conectores de áudio P2 (5)',
    caption: 'Compare as saídas verticais da placa-mãe com as horizontais da placa de vídeo dedicada antes de condenar o monitor.',
    points: [
      'Chave da fonte (1): confirme que o cabo de força está firme e a chave liga/desliga (quando existir) está na posição I.',
      'Vídeo onboard (2) vs. placa de vídeo dedicada (4): quando há GPU instalada embaixo, o vídeo integrado superior costuma ficar desativado.',
      'Portas USB 3.0 e RJ-45 (3) e conectores P2 de áudio (5): verifique encaixe firme (verde para fone/caixa, rosa para microfone).',
    ],
  },
  'hw-audio-webcam': {
    src: hwAudioWebcam,
    title: 'Controles físicos de webcam, headset P2/TRRS e periféricos sem fio',
    tabLabel: 'Áudio e webcam',
    alt: 'Fotografia anotada em 4 quadros mostrando trava deslizante de privacidade da webcam (1), botão físico de mudo com LED no fio do headset (2), comparação de plugue P2 TRRS de 3 anéis versus TRS de 2 anéis (3) e base do mouse sem fio com chave ON/OFF, pilha e receptor USB (4)',
    caption: 'Elimine travas físicas, mudo no cabo, incompatibilidade TRRS/TRS e pilha/receptor antes de mexer em drivers.',
    points: [
      'Trava da webcam (1): confira se a tampa deslizante sobre a lente está aberta.',
      'Controle no cabo do headset (2): luz vermelha ou chave travada no fio corta o microfone mesmo com o Windows liberado.',
      'Plugue P2 TRRS vs. TRS (3): plugue único com 3 anéis exige porta combo ou adaptador divisor P2 Y (verde + rosa) em desktops.',
      'Mouse/teclado sem fio (4): confirme chave ON/OFF, pilha carregada e receptor USB (dongle) bem encaixado.',
    ],
  },
  'hw-safety-dock': {
    src: hwSafetyDock,
    title: 'Inspeção física de bateria, fonte, dock USB-C e ponto de rede',
    tabLabel: 'Bateria e dock',
    alt: 'Fotografia anotada em 4 quadros mostrando alerta de bateria inchada (1), LED e encaixe da fonte de energia (2), dock USB-C conectada à lateral do notebook (3) e tomada de rede de parede etiquetada (4)',
    caption: 'Inspecione sinais físicos de risco elétrico, alimentação e encaixe da dock antes de testar software.',
    points: [
      'Bateria inchada ou carcaça estufada (1 — PERIGO): interrompa o uso imediatamente, desligue da tomada e não perfure nem pressione.',
      'Fonte e LED de carga (2): verifique encaixe do cabo de força, do pino no notebook e a cor/piscada do LED indicador.',
      'Dock USB-C (3) e ponto de parede (4): teste o cabo direto no notebook para isolar a dock e anote a etiqueta do ponto.',
    ],
  },
  'hw-laptop-keys': {
    src: hwLaptopKeys,
    title: 'Teclas de função e atalhos físicos no teclado de notebook (ABNT2)',
    tabLabel: 'Teclado e atalhos',
    alt: 'Fotografia anotada de teclado de notebook ABNT2 destacando tecla Fn (1), atalho de trava do touchpad em F6/F7 (2), LED de Caps Lock (3), tecla NumLock (4) e atalhos Win+R e Ctrl+Shift+Esc (5)',
    caption: 'Verifique Fn, trava do touchpad, Caps Lock e NumLock antes de condenar teclado, senha ou touchpad.',
    points: [
      'Tecla Fn (1) e trava do touchpad (2): combine Fn com a tecla que exibe o ícone de touchpad para reativar o cursor.',
      'Caps Lock (3) e NumLock (4): confirme os LEDs antes de tentar a senha novamente ou quando letras virarem números.',
      'Atalhos Win + R e Ctrl + Shift + Esc (5): abrem o Executar e o Gerenciador de Tarefas para triagem rápida.',
    ],
  },
}
