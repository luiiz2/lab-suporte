export type VendorKind = 'Computadores' | 'Impressoras'

export interface VendorProfile {
  id: string
  vendor: string
  kind: VendorKind
  lines: string
  biosKey: string
  bootMenuKey: string
  diagnostics: string
  serialInfo: string
  ledPatterns: string[]
  managementTool: string
  notes: string[]
  source?: string
}

export const vendorProfiles: VendorProfile[] = [
  {
    id: 'dell',
    source: 'https://www.dell.com/support/kbdoc/en-us/000126121/access-uefi-bios-system-setup-from-windows-on-your-dell-system',
    vendor: 'Dell',
    kind: 'Computadores',
    lines: 'Latitude, OptiPlex, Precision, Vostro, XPS',
    biosKey: 'F2 (pressionar repetidamente logo ao ligar)',
    bootMenuKey: 'F12 (Menu de Boot único + opção Diagnostics)',
    diagnostics:
      'SupportAssist On-board Diagnostics / ePSA — acesse via F12 › Diagnostics (ou segure Fn + Power ao ligar para iniciar teste rápido)',
    serialInfo:
      'Service Tag (7 caracteres alfanuméricos) e Express Service Code na etiqueta da base/gabinete, na BIOS (F2) ou via PowerShell: Get-CimInstance Win32_BIOS',
    ledPatterns: [
      '2 âmbar + 1 branco: falha de processador (CPU)',
      '2 âmbar + 3 brancos: nenhuma memória RAM detectada no POST',
      '2 âmbar + 4 brancos ou 2 âmbar + 5 brancos: falha ou incompatibilidade na memória RAM',
      '2 âmbar + 7 brancos: falha no painel LCD ou cabo de vídeo interno',
      '3 âmbar + 1 branco: falha na bateria CMOS (relógio/configuração BIOS)',
      '3 âmbar + 6 brancos ou 3 âmbar + 7 brancos: falha de imagem BIOS / Management Engine (recuperação BIOS)',
      '4 âmbar + 1 branco ou LED de carga piscando âmbar contínuo: bateria crítica ou erro no circuito de alimentação',
    ],
    managementTool: 'Dell Command | Update (DCU), Dell SupportAssist for Business PCs e Dell Command | Configure',
    notes: [
      'Docks WD19 / WD19S / WD19TB / WD22TB4 precisam de firmware atualizado via pacote oficial da Dell — nunca desconecte o cabo ou a energia durante o processo.',
      'Fn-Lock alterna com Fn + Esc (define se F1–F12 disparam funções padrão ou brilho/volume).',
      'Muitos modelos Latitude não têm pinhole externo: o reset elétrico (RTC/flea power) é feito sem a fonte segurando o botão Power por ~25–30 segundos.',
      'Fontes abaixo da potência nominal (ex.: 45W em modelo de 65W/90W) ou com pino central danificado geram aviso de “AC adapter wattage cannot be determined” e derrubam o clock da CPU.',
      'Ao finalizar o ePSA com erro, anote sempre o Error Code e o Validation Code para abrir chamado na garantia Dell ProSupport.',
    ],
  },
  {
    id: 'lenovo',
    source: 'https://support.lenovo.com/gb/en/solutions/ht516618',
    vendor: 'Lenovo',
    kind: 'Computadores',
    lines: 'ThinkPad, ThinkCentre, ThinkBook, ThinkStation',
    biosKey:
      'F1 (ThinkPad / ThinkCentre) ou F2 / Fn + F2 (ThinkBook); em vários ThinkPad, Enter no logo abre o Startup Interrupt Menu',
    bootMenuKey: 'F12 (Menu de Boot temporário ou Enter › F12 no Startup Interrupt Menu)',
    diagnostics:
      'Lenovo Diagnostics UEFI — acesse por F10 no boot (ou Enter › F10) para testar memória RAM, SSD NVMe, placa-mãe e bateria',
    serialInfo:
      'Serial Number (S/N) e Machine Type-Model (MTM, ex.: 21AH0012BR) na tampa inferior, na BIOS (F1) ou via Get-CimInstance Win32_BIOS',
    ledPatterns: [
      'ThinkPad modernos emitem bipes musicais (melodia curta): decodifique o código exato pelo app oficial Lenovo PC Diagnostics no celular',
      'Sequência clássica 1-3-3-1 bipes curtos: falha de memória RAM ou placa-mãe',
      'Sequência 3-3-1 bipes curtos: módulo DIMM/SO-DIMM mal encaixado ou defeituoso',
      'LED do botão Power piscando lentamente: equipamento em suspensão (Sleep)',
      'Ponto vermelho do logotipo ThinkPad piscando 3 vezes ao plugar a fonte: confirmação de carregador reconhecido',
    ],
    managementTool: 'Lenovo Commercial Vantage, Lenovo System Update, Lenovo Dock Manager e Think BIOS Config Tool',
    notes: [
      'Grande parte dos ThinkPad possui pinhole de reset de emergência na base inferior: desconecte a fonte e pressione por 5–10s com clipe para drenar carga estática quando não liga.',
      'Fn-Lock alterna com Fn + Esc (LED aceso na tecla Esc indica teclas multimídia ativas); na BIOS há a opção “Fn and Ctrl Key Swap”.',
      'Docks ThinkPad USB-C Gen 2 e Thunderbolt 3/4 possuem firmware dedicado e podem ser auditadas/atualizadas pelo Lenovo Dock Manager.',
      'O obturador físico ThinkShutter ou a tecla F8/F9 pode bloquear a webcam/microfone sem ser defeito de driver.',
      'O recurso “Charge Threshold” / “Conservation Mode” no Commercial Vantage limita a carga em ~80% intencionalmente para preservar a bateria.',
    ],
  },
  {
    id: 'hp',
    source: 'https://support.hp.com/us-en/document/ish_2854458-2733239-16',
    vendor: 'HP',
    kind: 'Computadores',
    lines: 'EliteBook, ProBook, ZBook, ProDesk, EliteDesk',
    biosKey: 'F10 (BIOS Setup) ou Esc (Startup Menu completo com atalhos de BIOS, Boot e Diagnóstico)',
    bootMenuKey: 'F9 (Boot Device Options) ou Esc › F9',
    diagnostics:
      'HP PC Hardware Diagnostics UEFI — acesse por F2 no boot (ou Esc › F2) para testes rápidos ou extensivos de RAM, NVMe, bateria e sensores',
    serialInfo:
      'Serial Number (S/N) e Product Number (ProdID) na etiqueta inferior, na BIOS (F10), via Fn + Esc no Windows (modelos compatíveis) ou via Get-CimInstance Win32_BIOS',
    ledPatterns: [
      'LED do Caps Lock piscando em padrão de piscadas longas + curtas indica falha de hardware no POST',
      '3 piscadas longas + 2 curtas (Caps Lock): falha potencial de memória RAM',
      '2 piscadas longas + 2 curtas (Caps Lock): falha ou corrupção de BIOS (HP Sure Start tenta autorrecuperação)',
      '3 piscadas longas + 3 curtas ou 3 longas + 4 curtas: falha de vídeo/GPU ou energia na placa-mãe',
      'LED ao lado do conector de energia branco = carga completa; âmbar = carregando; âmbar piscando = bateria crítica ou fonte incompatível',
    ],
    managementTool: 'HP Image Assistant (HPIA), HP Support Assistant e HP Client Management Script Library (CMSL)',
    notes: [
      'Docks HP USB-C Dock G5 e Thunderbolt Dock G2/G4 exigem firmware homologado (HP Firmware Installer); modelos ZBook podem exigir cabo combinado USB-C + pino de força.',
      'HP Sure Start recupera automaticamente a BIOS corrompida — aguarde o ciclo completo sem desligar o notebook durante a tela de recuperação.',
      'Fn-Lock em EliteBook/ProBook alterna geralmente por Fn + Shift esquerdo ou pela opção “Action Keys Mode” na BIOS (F10).',
      'HP Sure View (filtro de privacidade de tela, normalmente F2) escurece os ângulos laterais e pode ser confundido com defeito no display.',
      'Quando o HP Hardware Diagnostics detectar erro, anote o Failure ID (24 dígitos) obrigatório para acionar a garantia HP.',
    ],
  },
  {
    id: 'acer-asus',
    source: 'https://community.acer.com/pt-br/pt/kb/articles/86-how-to-enter-the-bios-setup',
    vendor: 'Acer / Asus corporativo',
    kind: 'Computadores',
    lines: 'Acer TravelMate / Veriton · Asus ExpertBook / ExpertCenter',
    biosKey: 'F2 (Acer TravelMate/Veriton e Asus ExpertBook; em alguns desktops Veriton/ExpertCenter use Del)',
    bootMenuKey:
      'Acer: F12 (pode exigir habilitar “F12 Boot Menu” antes na BIOS) · Asus: Esc ou F8 durante o boot',
    diagnostics:
      'Asus: MyASUS in WinRE / UEFI System Diagnostics (F2 › System Diagnostics) · Acer: Acer Care Center / TravelMate Sense + diagnósticos nativos do Windows (mdsched.exe, Get-PhysicalDisk)',
    serialInfo:
      'Acer: S/N (22 caracteres) e SNID (11 dígitos) na base/gabinete · Asus: S/N (15 caracteres) na etiqueta inferior ou BIOS (F2) · Ambos via Get-CimInstance Win32_BIOS',
    ledPatterns: [
      'Acer: LED de bateria piscando âmbar rápido sinaliza falha de carregamento ou temperatura fora de faixa',
      'Acer: pinhole de reset de bateria na base (ícone de bateria com pino) desconecta a bateria interna em travamentos elétricos',
      'Asus: LED de energia piscando devagar indica suspensão; LED de carga laranja = carregando e branco/verde = carga completa',
      'Desktops Veriton / ExpertCenter: 1 bipe longo + 2 curtos costuma apontar vídeo; bipes longos repetidos apontam RAM não detectada',
    ],
    managementTool: 'Acer Care Center / Acer Office Manager (AOM) · MyASUS Business / ASUS Control Center (ACC)',
    notes: [
      'Em muitos notebooks Acer, o menu F12 vem desabilitado de fábrica — ative “F12 Boot Menu: Enabled” na BIOS (F2) quando precisar iniciar mídia ou PXE.',
      'Siga apenas a sequência de reinicialização do manual do modelo exato. A posição e o procedimento do botão de reset variam.',
      'Controlador Intel VMD (RST) ativo na BIOS pode ocultar o SSD NVMe em mídias de instalação/recuperação sem o driver F6 correspondente.',
      'Verifique Fn-Lock (Fn + Esc na Asus; “Function Key Behavior” na BIOS da Acer) e teclas de bloqueio de touchpad/microfone antes de condenar periféricos.',
      'Antes de conectar dock USB-C, confirme na ficha técnica do modelo se a porta suporta DisplayPort Alt Mode e Power Delivery (algumas portas são somente dados).',
    ],
  },
  {
    id: 'apple-mac',
    source: 'https://support.apple.com/pt-br/102603',
    vendor: 'Apple Mac',
    kind: 'Computadores',
    lines: 'MacBook Air, MacBook Pro, iMac, Mac mini (Apple Silicon M1–M4 e Intel)',
    biosKey:
      'Apple Silicon (M1–M4): desligue e segure o botão Power até “Carregando opções de inicialização” · Mac Intel: Command (⌘) + R para macOS Recovery',
    bootMenuKey: 'Apple Silicon: segure Power ao ligar (Startup Options) · Mac Intel: segure Option (⌥) ao ligar',
    diagnostics:
      'Apple Diagnostics — Apple Silicon: segure Power até Opções de Inicialização e pressione Command (⌘) + D · Mac Intel: segure D logo após ligar',
    serialInfo:
      'Menu Apple () › Sobre Este Mac (Número de Série), gravado na tampa inferior, ou no Terminal: system_profiler SPHardwareDataType | grep Serial',
    ledPatterns: [
      'MagSafe 3: LED âmbar = carregando; LED verde = bateria cheia; piscando âmbar = erro de fonte/cabo ou necessidade de reinício elétrico',
      'Apple Diagnostics exibe códigos de referência (ADP000 = sem falhas; PPPxxx = energia/carregador; PPMxxx = memória; VFDxxx = display; PPFxxx = ventoinha)',
      'Pasta com ponto de interrogação (?) na tela: volume de inicialização macOS ausente ou corrompido',
      'Tela com cadeado (Intel): Firmware Password ativo; em Apple Silicon, exige credencial administradora ou Chave de Recuperação (FileVault/MDM)',
    ],
    managementTool: 'MDM corporativo (Jamf Pro, Microsoft Intune, Kandji), Apple Business Manager (ABM) e Perfis (.mobileconfig)',
    notes: [
      'Macs com FileVault ativo exigem a Personal Recovery Key (PRK) custodiada no MDM — NUNCA apague o volume sem confirmar backup e chave.',
      'Pastas de rede Windows são montadas via Finder › Ir › Conectar ao Servidor (Command + K) usando smb://servidor.empresa.local/pasta (sem barras invertidas \\).',
      'MacBooks M1/M2 base suportam apenas 1 monitor externo nativamente (M3/M4 com tampa fechada ou modelos Pro/Max suportam múltiplos); docks DisplayLink exigem app DisplayLink Manager.',
      'Certificados corporativos e Wi-Fi 802.1X devem ser entregues pelo perfil MDM e validados no Acesso às Chaves (Keychain Access).',
      'Impressoras corporativas funcionam melhor via AirPrint / IPP (porta 631) ou driver oficial do fabricante com teste de frente e verso e código de usuário.',
    ],
  },
  {
    id: 'hp-laserjet',
    vendor: 'HP LaserJet / PageWide',
    kind: 'Impressoras',
    lines: 'LaserJet Pro, LaserJet Enterprise, Managed MFP',
    source: "https://support.hp.com/br-pt/document/ish_12010077-12471564-16",
    biosKey: "Consulte o painel no manual do modelo. Referência do fabricante para HP LaserJet.",
    bootMenuKey: "Relatórios internos de configuração. Nos modelos compatíveis, consulte o status no servidor web da impressora (EWS).",
    diagnostics: 'Imprima o relatório interno antes de alterar o driver do computador. Se a própria impressora não imprimir, confira o painel e encaminhe eventual falha física.',
    serialInfo: 'Consulte a etiqueta de identificação ou o relatório interno do modelo.',
    ledPatterns: [
      'Anote o código, a mensagem e o estado dos LEDs conforme aparecem.',
      'Confirme o significado no manual do modelo. A mesma cor pode indicar estados distintos.',
    ],
    managementTool: 'HP Embedded Web Server (EWS), HP Web Jetadmin e HP Universal Print Driver (UPD — PCL6 / PS)',
    notes: [
      'Em impressoras de rede, compare o IPv4 do relatório com o endereço cadastrado na fila.',
      'Em caso de atolamento, siga o procedimento do fabricante e respeite a sinalização de áreas quentes.',
    ],
  },
  {
    id: 'brother',
    vendor: 'Brother',
    kind: 'Impressoras',
    lines: 'HL-L, DCP-L, MFC-L Corporativas Laser / LED',
    source: "https://support.brother.com/g/s/id/htmldoc/printer/cv_hll3220cw/bpr/html/GUID-44BEFA90-16C6-48A6-8A51-4A2D1A14D01F_1.html?c=br&lang=pt",
    biosKey: "Consulte o painel no manual do modelo. Referência do fabricante para Brother HL/DCP/MFC.",
    bootMenuKey: "Relatório de Configuração de Rede. A página mostra a sequência para os modelos listados pela Brother.",
    diagnostics: 'Imprima o relatório interno antes de alterar o driver do computador. Se a própria impressora não imprimir, confira o painel e encaminhe eventual falha física.',
    serialInfo: 'Consulte a etiqueta de identificação ou o relatório interno do modelo.',
    ledPatterns: [
      'Anote o código, a mensagem e o estado dos LEDs conforme aparecem.',
      'Confirme o significado no manual do modelo. A mesma cor pode indicar estados distintos.',
    ],
    managementTool: 'Web Based Management (navegador pelo IP), BRAdmin Professional 4 e Brother Universal Printer Driver',
    notes: [
      'Em impressoras de rede, compare o IPv4 do relatório com o endereço cadastrado na fila.',
      'Em caso de atolamento, siga o procedimento do fabricante e respeite a sinalização de áreas quentes.',
    ],
  },
  {
    id: 'epson',
    vendor: 'Epson EcoTank / WorkForce Pro',
    kind: 'Impressoras',
    lines: 'EcoTank Corporativa M/L, WorkForce Pro WF-C / WF-M',
    source: "https://epson.com.br/faq/SPT_C11CH96301~faq-0000a2b-et15000_l14150",
    biosKey: "Consulte o painel no manual do modelo. Referência do fabricante para Epson EcoTank L14150.",
    bootMenuKey: "Folha de estado de rede ou consulta pelo Epson Web Config.",
    diagnostics: 'Imprima o relatório interno antes de alterar o driver do computador. Se a própria impressora não imprimir, confira o painel e encaminhe eventual falha física.',
    serialInfo: 'Consulte a etiqueta de identificação ou o relatório interno do modelo.',
    ledPatterns: [
      'Anote o código, a mensagem e o estado dos LEDs conforme aparecem.',
      'Confirme o significado no manual do modelo. A mesma cor pode indicar estados distintos.',
    ],
    managementTool: 'Epson Web Config (navegador pelo IP), Epson Device Admin e Epson Universal Print Driver',
    notes: [
      'Em impressoras de rede, compare o IPv4 do relatório com o endereço cadastrado na fila.',
      'Em caso de atolamento, siga o procedimento do fabricante e respeite a sinalização de áreas quentes.',
    ],
  },
  {
    id: 'ricoh',
    vendor: 'Ricoh',
    kind: 'Impressoras',
    lines: 'IM C, IM, MP, SP — Multifuncionais Corporativas',
    source: "https://kb.gsd.ricoh.com/app/answers/detail/a_id/176768/kw/papersize",
    biosKey: "Consulte o painel no manual do modelo. Referência do fabricante para Ricoh.",
    bootMenuKey: "Página de Configuração de Impressora. Confira se o manual se aplica ao equipamento.",
    diagnostics: 'Imprima o relatório interno antes de alterar o driver do computador. Se a própria impressora não imprimir, confira o painel e encaminhe eventual falha física.',
    serialInfo: 'Consulte a etiqueta de identificação ou o relatório interno do modelo.',
    ledPatterns: [
      'Anote o código, a mensagem e o estado dos LEDs conforme aparecem.',
      'Confirme o significado no manual do modelo. A mesma cor pode indicar estados distintos.',
    ],
    managementTool: 'Web Image Monitor (WIM), Ricoh @Remote / Device Manager NX e Ricoh PCL6 Universal Driver',
    notes: [
      'Em impressoras de rede, compare o IPv4 do relatório com o endereço cadastrado na fila.',
      'Em caso de atolamento, siga o procedimento do fabricante e respeite a sinalização de áreas quentes.',
    ],
  },
  {
    id: 'kyocera',
    vendor: 'Kyocera',
    kind: 'Impressoras',
    lines: 'ECOSYS M / P, TASKalfa',
    source: "https://cdam.kyoceradocumentsolutions.com/content/dam/gdam_dc/dc_global/document/manual/product_014/Fax_12_6052ci_ENUS.pdf#page=178",
    biosKey: "Consulte o painel no manual do modelo. Referência do fabricante para Kyocera TASKalfa 6052ci.",
    bootMenuKey: "Página de status ou relatório de rede conforme o manual do modelo.",
    diagnostics: 'Imprima o relatório interno antes de alterar o driver do computador. Se a própria impressora não imprimir, confira o painel e encaminhe eventual falha física.',
    serialInfo: 'Consulte a etiqueta de identificação ou o relatório interno do modelo.',
    ledPatterns: [
      'Anote o código, a mensagem e o estado dos LEDs conforme aparecem.',
      'Confirme o significado no manual do modelo. A mesma cor pode indicar estados distintos.',
    ],
    managementTool: 'Kyocera Command Center RX (Web UI), Kyocera Net Viewer e Kyocera KX Universal Driver',
    notes: [
      'Em impressoras de rede, compare o IPv4 do relatório com o endereço cadastrado na fila.',
      'Em caso de atolamento, siga o procedimento do fabricante e respeite a sinalização de áreas quentes.',
    ],
  },
]
