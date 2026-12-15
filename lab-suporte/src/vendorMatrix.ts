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
}

export const vendorProfiles: VendorProfile[] = [
  {
    id: 'dell',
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
      'No pinhole de reset de bateria da Acer, desconecte a fonte, pressione por 5 segundos com clipe e aguarde 1 minuto antes de religar.',
      'Controlador Intel VMD (RST) ativo na BIOS pode ocultar o SSD NVMe em mídias de instalação/recuperação sem o driver F6 correspondente.',
      'Verifique Fn-Lock (Fn + Esc na Asus; “Function Key Behavior” na BIOS da Acer) e teclas de bloqueio de touchpad/microfone antes de condenar periféricos.',
      'Antes de conectar dock USB-C, confirme na ficha técnica do modelo se a porta suporta DisplayPort Alt Mode e Power Delivery (algumas portas são somente dados).',
    ],
  },
  {
    id: 'apple-mac',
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
    biosKey:
      'Painel LCD/Touchscreen: Engrenagem ou Relatórios › Configuração / Rede · Modelos sem tela: segure Informações (i) ou Retomar por 3–5s',
    bootMenuKey:
      'Página de Configuração e Resumo de Rede (imprime IP, MAC, gateway, hostname e contadores) · Painel Web EWS via https://<IP>',
    diagnostics:
      'Relatórios › Página de Qualidade de Impressão, Diagnóstico de Rede e Teste de Caminho do Papel (menu Pre-boot Enterprise é restrito a N2/autorizado)',
    serialInfo:
      'Etiqueta traseira ou interna sob a tampa do toner (Serial Number e Product Number), na Página de Configuração impressa ou na aba Informações do EWS',
    ledPatterns: [
      'LED Atenção (triângulo âmbar) piscando + Pronto apagado: falta de papel, tampa aberta ou atolamento',
      'LED Suprimentos aceso/piscando: toner baixo, esgotado ou cartucho não reconhecido',
      'Códigos 13.xx: atolamento de papel (os números finais indicam a bandeja ou área do fusor)',
      'Códigos 49.xx: erro de firmware ou trabalho corrompido na fila (cancele o trabalho problemático, reinicie e avalie firmware)',
      'Códigos 50.xx: falha de aquecimento/fusor (teste em tomada direta sem estabilizador/nobreak comum; se persistir, acione manutenção)',
      'Códigos 59.xx: falha no motor principal ou conjunto de engrenagens',
    ],
    managementTool: 'HP Embedded Web Server (EWS), HP Web Jetadmin e HP Universal Print Driver (UPD — PCL6 / PS)',
    notes: [
      'Prefira porta Standard TCP/IP (IP fixo ou reserva DHCP, porta 9100/IPP 631) com HP UPD PCL6 em vez de porta WSD, que costuma travar a fila em “Offline”.',
      'Se a impressora imprime página teste pelo EWS mas fica Offline no Windows, verifique o status SNMP na configuração da porta TCP/IP com autorização.',
      'Consulte no EWS o nível de toner, tambor de imagem, kit fusor e o Log de Eventos antes de reinstalar a fila.',
      'Impressoras a laser têm alto pico de corrente no fusor — nunca ligue em nobreak de baixa potência ou régua sobrecarregada.',
    ],
  },
  {
    id: 'brother',
    vendor: 'Brother',
    kind: 'Impressoras',
    lines: 'HL-L, DCP-L, MFC-L Corporativas Laser / LED',
    biosKey:
      'Painel LCD: Menu › Informações do Aparelho / Rede · Modelos sem tela (HL): aperte o botão Go/Power 3 vezes rápidas para imprimir a página de rede',
    bootMenuKey:
      'Menu › Imprimir Relatórios › Configuração de Rede (ou 3 cliques rápidos em Go) · Painel Web Based Management via http://<IP>',
    diagnostics:
      'Relatórios internos (Configuração de Usuário, Configuração de Rede, Lista de Fontes) + consulta de vida útil das peças no Web UI (Manutenção › Informações de Peças)',
    serialInfo:
      'Etiqueta traseira (S/N de 15 caracteres), na página de Configuração impressa ou em Informações do Aparelho › Número de Série no painel/Web UI',
    ledPatterns: [
      'LED Toner fixo = toner esgotado; piscando = toner baixo; LED Drum (Cilindro) piscando = cilindro próximo do limite ou fio corona sujo',
      'LED Paper / Error piscando laranja: falta de papel, tamanho divergente na bandeja ou atolamento',
      'Aviso “Substituir Cilindro” (Drum): a unidade de cilindro (DR-xxxx) é independente do cartucho de toner (TN-xxxx)',
      'Aviso “Substituir Correia / Caixa de Resíduo / Unidade Fusora”: consumível de manutenção no limite — confirme percentual no Web UI',
      'Mensagem “Impossível Imprimir XX” / “Erro de Máquina XX”: falha mecânica, sensor ou fusor (anote o código XX para assistência)',
    ],
    managementTool: 'Web Based Management (navegador pelo IP), BRAdmin Professional 4 e Brother Universal Printer Driver',
    notes: [
      'Toner (TN) e Cilindro/Drum (DR) são peças separadas: deslizar a aba verde do fio corona algumas vezes limpa riscos verticais sem trocar o cilindro.',
      'Modelos recentes trazem a senha inicial única do painel Web (“Pwd”) na etiqueta traseira — gerencie conforme a política de TI.',
      'O modo “Sono Profundo” (Deep Sleep) pode atrasar a resposta em filas WSD; use IP fixo/reservado em porta Standard TCP/IP ou IPP.',
      'Não zere contadores de cilindro ou unidade fusora sem substituir o insumo real, sob risco de avaria mecânica e perda de qualidade.',
    ],
  },
  {
    id: 'epson',
    vendor: 'Epson EcoTank / WorkForce Pro',
    kind: 'Impressoras',
    lines: 'EcoTank Corporativa M/L, WorkForce Pro WF-C / WF-M',
    biosKey:
      'Painel LCD: Configurações › Status da Rede / Manutenção · Modelos sem tela: segure o botão Status de Rede (i) por ~5s',
    bootMenuKey:
      'Configurações › Status de Rede › Imprimir Folha de Status / Verificação de Conexão · Epson Web Config via https://<IP>',
    diagnostics:
      'Manutenção › Verificação de Jatos (Nozzle Check) e Alinhamento de Cabeçote + Relatório de Verificação de Conexão de Rede',
    serialInfo:
      'Etiqueta traseira ou sob a tampa do scanner (Serial de 10 caracteres), na Folha de Status de Rede ou no Web Config › Status do Produto',
    ledPatterns: [
      'LED Gota (Tinta) aceso ou piscando: tanque baixo ou bolsa de tinta (WorkForce Pro) no fim',
      'LEDs Papel + Tinta piscando alternadamente: caixa de manutenção (Maintenance Box / almofada de resíduos) cheia',
      'LED Wi-Fi piscando alternadamente verde/laranja: falha de associação Wi-Fi ou ausência de DHCP',
      'Listras horizontais brancas ou cor faltando: bicos entupidos na cabeça de impressão (execute Verificação de Jatos antes da limpeza)',
      'Erro 0x97 / 031006 ou todos os LEDs piscando: falha interna no carro de impressão, encoder ou placa lógica',
    ],
    managementTool: 'Epson Web Config (navegador pelo IP), Epson Device Admin e Epson Universal Print Driver',
    notes: [
      'Execute no máximo 1 a 2 limpezas de cabeçote intercaladas com Verificação de Jatos — limpezas repetidas gastam muita tinta e lotam a caixa de manutenção.',
      'Na linha WorkForce Pro, a caixa de manutenção (Maintenance Box) é consumível substituível: sempre confira o percentual restante no Web Config.',
      'Ao movimentar equipamentos tanque de tinta (EcoTank), mantenha nivelado e trave a válvula de transporte (se existir) para evitar vazamento.',
      'Em escritórios, priorize Ethernet cabeada com reserva DHCP e porta TCP/IP padrão ou IPP em vez de Wi-Fi Direct/WSD.',
    ],
  },
  {
    id: 'ricoh',
    vendor: 'Ricoh',
    kind: 'Impressoras',
    lines: 'IM C, IM, MP, SP — Multifuncionais Corporativas',
    biosKey:
      'Smart Operation Panel: Ferramentas do Usuário (ícone engrenagem) › Características do Equipamento / Definições de Interface',
    bootMenuKey:
      'Ferramentas do Usuário › Características da Impressora › Lista/Teste de Impressão › Página de Configuração · Web Image Monitor (WIM) via https://<IP>',
    diagnostics:
      'Página de Configuração e Lista de Contadores pelo painel ou Web Image Monitor (Status/Informações › Estado e Contadores); Service Mode (SP) é restrito a técnico autorizado',
    serialInfo:
      'Etiqueta traseira ou atrás da tampa frontal (Serial Number), no painel em Informações da Máquina ou no Web Image Monitor',
    ledPatterns: [
      'Códigos SC 541 / 542 / 543 / 544 (Service Call): erro térmico/termistor do fusor — não tente resetar sem orientação do contrato de outsourcing',
      'Códigos SC 3xx / 4xx: falha em unidade de cilindro, revelação ou transferência de imagem',
      'Códigos SC 670 / 672 / 819: erro de comunicação entre painel e placa controladora',
      'LED Alerta vermelho fixo ou ícone de chave inglesa: atolamento interno, garrafa de toner residual cheia ou manutenção preventiva',
      'Aviso de “Código de Usuário” / “Autenticação necessária”: trabalho retido por bilhetagem ou cota (User Code / PaperCut / NDD)',
    ],
    managementTool: 'Web Image Monitor (WIM), Ricoh @Remote / Device Manager NX e Ricoh PCL6 Universal Driver',
    notes: [
      'Em parques locados (outsourcing), trabalhos podem sumir sem erro no Windows se o Código de Usuário (User Code) não estiver preenchido nas preferências do driver.',
      'Scan to Folder (digitalização para pasta) exige SMB v2/v3 ativo na Ricoh e conta de serviço sem senha expirada ou bloqueada.',
      'NUNCA entre no Service Mode (SP) para limpar códigos SC de fusor sem autorização do fornecedor: há risco térmico e quebra contratual.',
      'Para abrir chamado ao outsourcing, anote modelo, número de série, código SC exato e contador total exibido no painel/WIM.',
    ],
  },
  {
    id: 'kyocera',
    vendor: 'Kyocera',
    kind: 'Impressoras',
    lines: 'ECOSYS M / P, TASKalfa',
    biosKey: 'Painel LCD / Touchscreen: Menu Sistema / Contador (System Menu / Counter) › Relatório ou Rede',
    bootMenuKey:
      'Menu Sistema › Relatório › Imprimir Relatório › Página de Status (IP, MAC, firmware, contadores e consumíveis) · Command Center RX via https://<IP>',
    diagnostics:
      'Página de Status e Página de Status de Rede pelo Menu Sistema + abas Estado do Dispositivo, Consumíveis e Log de Trabalhos no Command Center RX',
    serialInfo:
      'Etiqueta traseira ou interna atrás da tampa frontal, na Página de Status impressa ou no Command Center RX › Informações do Dispositivo',
    ledPatterns: [
      'LED Atenção (triângulo vermelho) piscando: falta de papel, tampa aberta, atolamento ou caixa de resíduos de toner (WT) cheia',
      'Códigos C6000 / C6020 / C6400 (Call Service): erro de fusor/aquecimento — desligue e acione assistência técnica',
      'Códigos C3100 / C3200: falha no conjunto ótico/scanner',
      'Código C7990: caixa de resíduos cheia ou sensor de resíduo travado',
      'Mensagem “Substituir Kit de Manutenção (MK-xxxx)”: vida útil do kit de longa duração atingida (cilindro cerâmico, revelador e fusor)',
    ],
    managementTool: 'Kyocera Command Center RX (Web UI), Kyocera Net Viewer e Kyocera KX Universal Driver',
    notes: [
      'Utilize o Kyocera KX Universal Driver (suporta PCL XL, KPDL/PostScript, acabamento e Job Accounting); evite Class Driver genérico do Windows.',
      'Quando a Contabilidade de Trabalhos (Job Accounting) está ativa, o documento é descartado se o Código de Conta não estiver configurado no driver.',
      'Na família ECOSYS, o cilindro cerâmico tem longa vida e é separado do toner (TK) e da caixa de resíduos (WT) — cheque o nível da caixa WT no Command Center RX.',
      'Não faça reset de fábrica pelo painel para destravar senha do Command Center RX: isso apaga configurações de rede e catálogo de endereços (Scan to Folder/Email).',
    ],
  },
]
