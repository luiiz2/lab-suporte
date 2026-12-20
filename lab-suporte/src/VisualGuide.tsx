import { useEffect, useId, useRef, useState, type ReactNode, type MouseEvent } from 'react'
import { Image as ImageIcon, Maximize2, X } from 'lucide-react'
import type { VisualId } from './visuals/types'

import winTaskbar from './assets/visuals/win-taskbar.webp'
import winNetwork from './assets/visuals/win-network.webp'
import winTaskmgr from './assets/visuals/win-taskmgr.webp'
import winPrinterQueue from './assets/visuals/win-printer-queue.webp'
import winDevmgmt from './assets/visuals/win-devmgmt.webp'
import winEventvwr from './assets/visuals/win-eventvwr.webp'
import winSound from './assets/visuals/win-sound.webp'
import winProject from './assets/visuals/win-project.webp'
import winExplorer from './assets/visuals/win-explorer.webp'
import winBitlocker from './assets/visuals/win-bitlocker.webp'
import winBsod from './assets/visuals/win-bsod.webp'
import winOutlookOffice from './assets/visuals/win-outlook-office.webp'
import winCertProxyProfile from './assets/visuals/win-cert-proxy-profile.webp'
import cmdIpconfig from './assets/visuals/cmd-ipconfig.webp'
import cmdIpconfigRenew from './assets/visuals/cmd-ipconfig-renew.webp'
import cmdNetreset from './assets/visuals/cmd-netreset.webp'
import cmdPing from './assets/visuals/cmd-ping.webp'
import cmdNslookup from './assets/visuals/cmd-nslookup.webp'
import cmdWlan from './assets/visuals/cmd-wlan.webp'
import cmdNetDsreg from './assets/visuals/cmd-net-dsreg.webp'
import cmdTnc from './assets/visuals/cmd-tnc.webp'
import cmdServices from './assets/visuals/cmd-services.webp'
import cmdW32tm from './assets/visuals/cmd-w32tm.webp'
import cmdDismSfc from './assets/visuals/cmd-dism-sfc.webp'
import cmdGpupdate from './assets/visuals/cmd-gpupdate.webp'
import cmdNetuse from './assets/visuals/cmd-netuse.webp'
import hwPorts from './assets/visuals/hw-ports.webp'
import hwMonitorBack from './assets/visuals/hw-monitor-back.webp'
import hwLaptopKeys from './assets/visuals/hw-laptop-keys.webp'
import hwPrinterBody from './assets/visuals/hw-printer-body.webp'
import hwSafetyDock from './assets/visuals/hw-safety-dock.webp'
import hwRj45Leds from './assets/visuals/hw-rj45-leds.webp'
import hwPcBackpanel from './assets/visuals/hw-pc-backpanel.webp'
import hwInternalParts from './assets/visuals/hw-internal-parts.webp'
import hwCoolingVents from './assets/visuals/hw-cooling-vents.webp'
import hwAudioWebcam from './assets/visuals/hw-audio-webcam.webp'
import hwPrinterConsumables from './assets/visuals/hw-printer-consumables.webp'
import hwVideoConnectors from './assets/visuals/hw-video-connectors.webp'
import hwUsbPowerPorts from './assets/visuals/hw-usb-power-ports.webp'
import hwRamModules from './assets/visuals/hw-ram-modules.webp'
import hwStorageDrives from './assets/visuals/hw-storage-drives.webp'
import hwMotherboardMap from './assets/visuals/hw-motherboard-map.webp'
import hwPowerSupplyCables from './assets/visuals/hw-power-supply-cables.webp'
import hwStatusLeds from './assets/visuals/hw-status-leds.webp'
import hwNetworkPhysical from './assets/visuals/hw-network-physical.webp'
import hwLaptopBottomPorts from './assets/visuals/hw-laptop-bottom-ports.webp'
import hwPrinterSensorsRollers from './assets/visuals/hw-printer-sensors-rollers.webp'
import winVpn from './assets/visuals/win-vpn.webp'
import winProxy from './assets/visuals/win-proxy.webp'
import winWifiMac from './assets/visuals/win-wifi-mac.webp'
import winCaptivePortal from './assets/visuals/win-captive-portal.webp'
import cmdNetadapter from './assets/visuals/cmd-netadapter.webp'
import winCredman from './assets/visuals/win-credman.webp'
import winRdp from './assets/visuals/win-rdp.webp'
import winUac from './assets/visuals/win-uac.webp'
import winHelloPin from './assets/visuals/win-hello-pin.webp'
import winActivation from './assets/visuals/win-activation.webp'
import winTempProfile from './assets/visuals/win-temp-profile.webp'
import winDefender from './assets/visuals/win-defender.webp'
import winServicesSpooler from './assets/visuals/win-services-spooler.webp'
import winPrintPrefs from './assets/visuals/win-print-prefs.webp'
import winUpdate from './assets/visuals/win-update.webp'
import winWinre from './assets/visuals/win-winre.webp'
import winStartup from './assets/visuals/win-startup.webp'
import winDatetime from './assets/visuals/win-datetime.webp'
import winStorageClean from './assets/visuals/win-storage-clean.webp'
import winKeyboardLang from './assets/visuals/win-keyboard-lang.webp'
import winBluetooth from './assets/visuals/win-bluetooth.webp'
import winPrivacyCam from './assets/visuals/win-privacy-cam.webp'
import winDisplaySettings from './assets/visuals/win-display-settings.webp'
import winTouchpadPower from './assets/visuals/win-touchpad-power.webp'
import winTeamsDevices from './assets/visuals/win-teams-devices.webp'
import winOnedriveTray from './assets/visuals/win-onedrive-tray.webp'
import winOnedriveWeb from './assets/visuals/win-onedrive-web.webp'
import winBrowserCache from './assets/visuals/win-browser-cache.webp'
import n2NetworkOsiVlan from './assets/visuals/n2-network-osi-vlan.webp'
import n2InfraRackSwitch from './assets/visuals/n2-infra-rack-switch.webp'
import n2AdKerberos from './assets/visuals/n2-ad-kerberos.webp'
import n2M365Ndr from './assets/visuals/n2-m365-ndr.webp'
import n2IntuneCompliance from './assets/visuals/n2-intune-compliance.webp'
import n2VendorBiosEpsa from './assets/visuals/n2-vendor-bios-epsa.webp'
import n2MacosNetwork from './assets/visuals/n2-macos-network.webp'
import n2ResmonMinidump from './assets/visuals/n2-resmon-minidump.webp'
import n2LinuxNetwork from './assets/visuals/n2-linux-network.webp'
import n2LinuxSystemd from './assets/visuals/n2-linux-systemd.webp'
import n2LinuxCupsPerm from './assets/visuals/n2-linux-cups-perm.webp'

type GuideMeta = {
  src: string
  title: string
  alt: string
  caption: string
  points: string[]
}

const visualCatalog: Record<VisualId, GuideMeta> = {
  'win-taskbar': {
    src: winTaskbar,
    title: 'Barra de tarefas e Menu Rápido (Win + A)',
    alt: 'Guia visual da barra de tarefas do Windows 11 com Menu Rápido aberto destacando Wi-Fi, som, bateria e relógio',
    caption: 'Onde conferir Wi-Fi, Modo Avião, saída de som, bateria e relógio em segundos.',
    points: [
      'Menu Rápido (Win + A): confira se Wi-Fi está ligado e Modo Avião desligado.',
      'Controle de volume e seta lateral para escolher o fone ou caixa de som.',
      'Ícone de bateria mostra se o carregador está conectado e carregando.',
      'Relógio e data no canto direito: hora errada derruba sites HTTPS e login.',
    ],
  },
  'win-network': {
    src: winNetwork,
    title: 'Configurações › Rede e internet',
    alt: 'Tela de Rede e internet do Windows 11 destacando estado Wi-Fi e Ethernet, perfil público ou privado, proxy e propriedades IP/DNS',
    caption: 'Principais pontos para conferir conexão, perfil de rede, proxy e IP/DNS.',
    points: [
      'Estado no topo: diferencia Wi-Fi conectado sem internet de cabo desconectado.',
      'O perfil de rede influencia as regras de compartilhamento. Confirme com a TI qual perfil a rede exige.',
      'Proxy: confira se há proxy manual ou script automático corporativo.',
      'Propriedades: mostra rapidamente se o IP é DHCP e qual DNS está em uso.',
    ],
  },
  'win-taskmgr': {
    src: winTaskmgr,
    title: 'Gerenciador de Tarefas (Ctrl + Shift + Esc)',
    alt: 'Gerenciador de Tarefas do Windows 11 na aba Processos destacando colunas CPU, Memória e Disco em 100% e a aba Desempenho',
    caption: 'Use para descobrir qual programa está travando CPU, memória ou disco.',
    points: [
      'Use Processos para ver qual app consome mais e Desempenho para gráficos gerais.',
      'Clique no título da coluna (CPU, Memória ou Disco) para ordenar do maior para o menor.',
      'Observe o primeiro item durante 1 minuto de lentidão, ignorando picos rápidos.',
    ],
  },
  'win-printer-queue': {
    src: winPrinterQueue,
    title: 'Impressoras e Fila de impressão',
    alt: 'Telas do Windows 11 mostrando impressora Offline, menu com opção Usar impressora offline marcada e documento travado em erro na fila',
    caption: 'Veja o estado da impressora e identifique o trabalho afetado. Confirme com o responsável antes de cancelar qualquer impressão.',
    points: [
      'Status Offline ou Erro indica perda de comunicação ou opção offline ligada.',
      'Verifique se a fila está pausada ou em modo offline. Consulte o responsável antes de retomar uma fila compartilhada.',
      'Um documento travado em Erro segura toda a fila atrás dele.',
    ],
  },
  'win-devmgmt': {
    src: winDevmgmt,
    title: 'Gerenciador de Dispositivos (devmgmt.msc)',
    alt: 'Gerenciador de Dispositivos do Windows destacando ícone de triângulo amarelo de erro de driver, seta para baixo de dispositivo desabilitado e janela Propriedades com Código 28',
    caption: 'Os ícones mostram na hora se falta driver, há erro ou o dispositivo foi desativado.',
    points: [
      'Triângulo amarelo indica erro de driver ou hardware (ex.: Código 10, 28 ou 43).',
      'Seta para baixo indica dispositivo desabilitado — clique com o botão direito e escolha Habilitar.',
      'Abra Propriedades › Geral para ler o Código de erro exato.',
    ],
  },
  'win-eventvwr': {
    src: winEventvwr,
    title: 'Visualizador de Eventos (eventvwr.msc)',
    alt: 'Visualizador de Eventos do Windows em Logs do Windows > Sistema destacando colunas Origem e ID do Evento (4199, 7, 1014) e horário do registro',
    caption: 'Onde consultar erros registrados pelo Windows no horário exato da falha.',
    points: [
      'No menu esquerdo, abra Logs do Windows › Sistema.',
      'Leia as colunas Origem (ex.: Tcpip, disk, PrintService) e ID do Evento.',
      'Compare a data/hora do evento com o momento em que o problema aconteceu.',
    ],
  },
  'win-sound': {
    src: winSound,
    title: 'Configurações › Sistema › Som',
    alt: 'Tela de Configurações de Som do Windows 11 destacando seleção de Saída (Headset USB vs Monitor HDMI), Entrada de microfone e barra de teste de voz',
    caption: 'Confira saída, microfone selecionado e se a barra de voz reage ao falar.',
    points: [
      'Em Saída, escolha o fone ou caixa correta — monitores HDMI costumam roubar o áudio.',
      'Em Entrada, selecione o microfone do headset ou notebook.',
      'Fale normalmente e veja se a barra de teste de microfone se move.',
    ],
  },
  'win-project': {
    src: winProject,
    title: 'Menu Projetar (Win + P)',
    alt: 'Menu lateral Projetar do Windows 11 (Win + P) destacando Somente tela do computador, Duplicar, Estender e Somente segunda tela',
    caption: 'Atalho rápido para ativar segundo monitor, projetor ou TV da sala.',
    points: [
      'Pressione as teclas Windows + P juntas para abrir este painel.',
      'Escolha Duplicar para mostrar a mesma tela no projetor ou TV.',
      'Escolha Estender para usar dois monitores lado a lado.',
    ],
  },
  'win-explorer': {
    src: winExplorer,
    title: 'Explorador de Arquivos (Win + E)',
    alt: 'Explorador de Arquivos do Windows 11 mostrando barra de endereço com caminho de rede \\servidor\\pasta e barra vermelha de Disco Local C: quase cheio',
    caption: 'Onde conferir espaço no Disco C: e abrir pastas de rede direto pelo endereço.',
    points: [
      'Clique na barra de endereço no topo e digite \\\\servidor\\pasta para testar sem depender de atalho.',
      'Barra vermelha no Disco Local (C:) mostra espaço crítico — pode travar apps, Windows Update e impressão.',
    ],
  },
  'win-bitlocker': {
    src: winBitlocker,
    title: 'Tela de Recuperação do BitLocker',
    alt: 'Tela azul de Recuperação do BitLocker no Windows destacando os 8 primeiros dígitos do ID da chave de recuperação e o campo da chave de 48 dígitos',
    caption: 'O que ler na tela azul do BitLocker para pedir a chave à TI sem risco aos dados.',
    points: [
      'Anote os 8 primeiros caracteres do ID da chave de recuperação (ex.: A1B2C3D4).',
      'Encaminhe o ID pelo canal autorizado. A TI pode localizar a chave conforme a política da organização. Nunca a registre no chamado.',
    ],
  },
  'win-bsod': {
    src: winBsod,
    title: 'Tela Azul do Windows (BSOD)',
    alt: 'Tela Azul de erro do Windows destacando o Código de parada (Stop Code) e o nome do arquivo .sys que falhou',
    caption: 'Fotografe ou anote as duas linhas que identificam a causa da tela azul.',
    points: [
      'Anote o Código de parada (Stop Code), como MEMORY_MANAGEMENT ou CRITICAL_PROCESS_DIED.',
      'Anote o nome do arquivo .sys em “O que falhou”, quando aparecer (indica o driver envolvido).',
    ],
  },
  'win-outlook-office': {
    src: winOutlookOffice,
    title: 'Outlook e Office (Modo Protegido, Conta e Offline)',
    alt: 'Tela do Microsoft Office e Outlook destacando faixa amarela de Modo de Exibição Protegido, menu Arquivo > Conta e rodapé Trabalhando Offline',
    caption: 'Os 3 pontos que mais travam edição de arquivos, ativação e envio de e-mails.',
    points: [
      'A faixa amarela indica exibição protegida. Verifique a origem do arquivo e siga a política da empresa antes de editar.',
      'Em Arquivo › Conta, confira se a conta corporativa está conectada e o Office ativado.',
      'No rodapé do Outlook, “Trabalhando Offline” pausa envio e recebimento até ser desmarcado na aba Enviar/Receber.',
    ],
  },
  'win-cert-proxy-profile': {
    src: winCertProxyProfile,
    title: 'Alertas: Certificado HTTPS, Proxy 407 e Perfil Temporário',
    alt: 'Três painéis de alertas: aviso vermelho de certificado HTTPS inválido, erro HTTP 407 de autenticação de proxy e notificação do Windows de Perfil Temporário',
    caption: 'Reconheça rapidamente os avisos que exigem atenção especial antes de mexer no sistema.',
    points: [
      'Certificado HTTPS inválido: nunca clique em “Avançar mesmo assim”; confira hora do PC e URL.',
      'Erro HTTP 407: o proxy da empresa pediu login de rede, não é falha do site.',
      'Perfil temporário pode perder alterações ao sair. Antes de reiniciar, preserve o trabalho em um destino autorizado.',
    ],
  },
  'cmd-ipconfig': {
    src: cmdIpconfig,
    title: 'Saída do comando ipconfig /all',
    alt: 'Terminal escuro do Windows exibindo ipconfig /all com destaque em Endereço IPv4 válido versus 169.254.x.x (APIPA), Gateway Padrão, DHCP Habilitado e Servidores DNS',
    caption: 'O que procurar no adaptador ativo (ignore adaptadores “Mídia desconectada”).',
    points: [
      'Endereço IPv4 normal (ex.: 192.168.x.x ou 10.x.x.x) indica IP válido; 169.254.x.x (APIPA) significa que o DHCP não entregou IP.',
      'Gateway Padrão é o roteador da rede — se estiver vazio, o PC não sai para outros setores ou internet.',
      'DHCP Habilitado: Sim mostra que o IP é automático; Não indica IP fixo manual.',
      'Servidores DNS traduzem nomes de sites em IP.',
    ],
  },
  'cmd-ipconfig-renew': {
    src: cmdIpconfigRenew,
    title: 'Renovar IP e limpar cache DNS (ipconfig /release, /renew e /flushdns)',
    alt: 'Prompt de Comando mostrando ipconfig /release deixando Gateway vazio, ipconfig /renew recebendo IPv4 e Gateway válidos e ipconfig /flushdns liberando cache DNS com êxito',
    caption: 'Use a imagem para interpretar o resultado. O comando /release interrompe a conexão DHCP e pode derrubar o acesso remoto.',
    points: [
      'No /release, o Gateway ficar vazio é normal porque o PC devolveu o endereço antigo.',
      'No /renew, confira se voltou um IPv4 da rede (fora de 169.254.x.x) e o Gateway Padrão preenchido.',
      'No /flushdns, “Cache do DNS Resolver liberado com êxito” confirma limpeza sem apagar nada do usuário.',
    ],
  },
  'cmd-netreset': {
    src: cmdNetreset,
    title: 'Redefinir pilha de rede (netsh winsock reset e netsh int ip reset)',
    alt: 'Prompt de Comando mostrando erro de elevação sem administrador, execução como administrador de netsh winsock reset e netsh int ip reset com êxito e aviso para reiniciar',
    caption: 'A redefinição pode interromper o acesso. Confirme autorização, registre a configuração anterior e combine uma janela de manutenção local.',
    points: [
      'Se o Windows exigir elevação, encaminhe a quem tem permissão administrativa.',
      '“Catálogo do Winsock redefinido com êxito” confirma a limpeza da pilha de rede do Windows.',
      'Antes de reiniciar, salve o trabalho e confirme com a TI como restaurar os ajustes de rede.',
    ],
  },
  'cmd-ping': {
    src: cmdPing,
    title: 'Como ler o comando ping',
    alt: 'Terminal escuro comparando 3 respostas de ping: resposta válida com tempo e TTL, esgotado o tempo limite e host de destino inacessível',
    caption: 'Cuidado: “Host de destino inacessível” também é falha, mesmo começando com “Resposta de”.',
    points: [
      'Verde: “tempo=2ms TTL=64” confirma comunicação real com o destino.',
      'O tempo limite indica que não houve resposta dentro do prazo. Isso pode acontecer mesmo com o serviço disponível.',
      'Vermelho: “Host de destino inacessível” indica falha na rede local ou rota ausente.',
    ],
  },
  'cmd-nslookup': {
    src: cmdNslookup,
    title: 'Como ler o comando nslookup',
    alt: 'Terminal escuro exibindo nslookup destacando que o primeiro bloco é apenas o servidor DNS consultado e o segundo bloco traz o Nome e Address do site',
    caption: 'Não confunda o IP do servidor DNS no topo com o IP do site no final.',
    points: [
      'O 1º bloco (Servidor / Address) mostra qual servidor DNS respondeu à consulta.',
      'O que importa é o bloco final (Nome / Address): se aparecer um IP ali, o DNS traduziu o nome.',
    ],
  },
  'cmd-wlan': {
    src: cmdWlan,
    title: 'Saída de netsh wlan show interfaces',
    alt: 'Terminal escuro exibindo netsh wlan show interfaces destacando SSID, banda 2,4 ou 5 GHz e porcentagem de Sinal',
    caption: 'Permite medir qualidade real do sinal Wi-Fi e conferir se o notebook está em 2,4 ou 5 GHz.',
    points: [
      'SSID: confirme se está na rede oficial da empresa.',
      'Tipo de rádio / Banda: 5 GHz é mais rápida; 2,4 GHz alcança mais longe porém sofre mais interferência.',
      'Sinal abaixo de 50% costuma gerar lentidão, travamentos em reuniões e quedas.',
    ],
  },
  'cmd-net-dsreg': {
    src: cmdNetDsreg,
    title: 'Test-NetConnection e dsregcmd /status (PowerShell)',
    alt: 'Terminal azul do PowerShell mostrando Test-NetConnection com TcpTestSucceeded True e dsregcmd /status com AzureAdJoined e AzureAdPrt',
    caption: 'Dois comandos essenciais de PowerShell para testar portas TCP e login corporativo Entra ID.',
    points: [
      'TcpTestSucceeded informa se o teste conseguiu estabelecer a conexão TCP com aquela porta.',
      'AzureAdJoined e AzureAdPrt indicam o estado do dispositivo e do token do usuário. Teste o acesso ao aplicativo separadamente.',
    ],
  },
  'cmd-tnc': {
    src: cmdTnc,
    title: 'Testar porta TCP no PowerShell (Test-NetConnection)',
    alt: 'PowerShell azul comparando Test-NetConnection com TcpTestSucceeded True na porta 445 e False na porta 3389 com aviso de falha',
    caption: 'Funciona mesmo quando o ping comum está bloqueado pelo firewall — foque na linha TcpTestSucceeded.',
    points: [
      'TcpTestSucceeded : True confirma que a porta responde (445 pasta, 3389 RDP, 443 HTTPS, 22 SFTP).',
      'TcpTestSucceeded : False aponta bloqueio de firewall, serviço parado, VPN desligada ou host/porta errados.',
      'Ignore “PingSucceeded : False” se o TcpTestSucceeded deu True — o ping pode estar bloqueado e o serviço ativo.',
    ],
  },
  'cmd-services': {
    src: cmdServices,
    title: 'Consultar e reiniciar serviços (Get-Service, Restart-Service e net stop/start)',
    alt: 'PowerShell como Administrador mostrando Get-Service com Spooler Stopped, Restart-Service voltando para Running e net stop spooler no CMD',
    caption: 'Verifique o estado do serviço. Combine a interrupção com as pessoas afetadas antes de um reinício autorizado.',
    points: [
      'Stopped indica serviço parado. Confira se ele deveria estar ativo ou se inicia sob demanda.',
      'Após Restart-Service (ou net stop / net start como administrador), confirme se voltou para Running.',
      'Se voltar a parar em segundos, anote o erro no Visualizador de Eventos.',
    ],
  },
  'cmd-w32tm': {
    src: cmdW32tm,
    title: 'Sincronizar relógio do Windows (w32tm /resync e /query /status)',
    alt: 'Prompt de Comando mostrando w32tm /resync concluído com êxito, w32tm /query /status com Fonte DC01.empresa.local e exemplo de erro sem dados de tempo disponíveis',
    caption: 'Confirme se o relógio está sincronizando com o servidor da empresa (e não com o relógio local CMOS).',
    points: [
      '“O comando foi concluído com êxito” confirma que o horário foi ressincronizado.',
      'Em w32tm /query /status, a Fonte deve ser o servidor da empresa (se mostrar “Local CMOS Clock”, não sincronizou).',
      'Se der erro sem dados de tempo disponíveis, conecte a rede/VPN corporativa, confira o fuso e tente de novo.',
    ],
  },
  'cmd-dism-sfc': {
    src: cmdDismSfc,
    title: 'Reparar arquivos do Windows (DISM e sfc /scannow)',
    alt: 'Prompt de Comando como Administrador mostrando DISM /Online /Cleanup-Image /RestoreHealth em 100% com êxito seguido por sfc /scannow reparando arquivos corrompidos',
    caption: 'Rode sempre o DISM antes do SFC em Prompt como Administrador para reparar componentes corrompidos.',
    points: [
      'É normal o DISM pausar alguns minutos em 20% ou 62% — aguarde chegar a 100% sem fechar a janela.',
      'Em seguida, rode sfc /scannow (leva de 5 a 15 minutos) para verificar e substituir arquivos do sistema.',
      '“Reparou com êxito” ou “não encontrou violações” indica sucesso; se “não pôde corrigir”, acione o N2.',
    ],
  },
  'cmd-gpupdate': {
    src: cmdGpupdate,
    title: 'Atualizar e conferir políticas da empresa (gpupdate /force e gpresult /r)',
    alt: 'Prompt de Comando mostrando gpupdate /force concluído com êxito para computador e usuário e gpresult /r listando Objetos de Política de Grupo aplicados',
    caption: 'Confirme se o PC recebeu as políticas (GPO) do Active Directory sem erro de comunicação.',
    points: [
      'A mensagem de êxito indica que o Windows concluiu o processamento. Confira se aplicou a política esperada.',
      'No gpresult /r, verifique em “Objetos de Política de Grupo aplicados” se a regra esperada aparece.',
      'Se der erro de controlador de domínio, conecte à rede interna ou VPN e execute novamente.',
    ],
  },
  'cmd-netuse': {
    src: cmdNetuse,
    title: 'Pastas de rede mapeadas (net use)',
    alt: 'Prompt de Comando exibindo net use com unidade Z: OK, unidades S: Indisponível e P: Desconectado, seguido por net use /delete e remapeamento',
    caption: 'Veja em segundos quais letras de rede estão OK, indisponíveis ou presas em servidor antigo.',
    points: [
      'Status OK indica mapeamento ativo. Abra a pasta para confirmar o acesso do usuário.',
      'Indisponível ou Desconectado aponta servidor fora, caminho antigo, VPN desligada ou senha vencida.',
      'Antes de um remapeamento autorizado, feche os arquivos, registre o caminho correto e confirme a letra da unidade.',
    ],
  },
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
  'hw-laptop-keys': {
    src: hwLaptopKeys,
    title: 'Teclas de atalho no teclado de notebook (ABNT2)',
    alt: 'Foto anotada de teclado de notebook ABNT2 destacando tecla Fn, atalho de bloqueio do Touchpad em F6/F7, Caps Lock, NumLock e combinações Win + R e Ctrl + Shift + Esc',
    caption: 'Atalhos que mais causam sustos no dia a dia (touchpad travado, números no lugar de letras e comandos rápidos).',
    points: [
      'Fn + tecla com desenho de touchpad (2) desbloqueia o touchpad travado.',
      'Caps Lock (3) ativa letras maiúsculas (erro comum em senhas); NumLock (4) altera teclas numéricas.',
      'Win + R abre o Executar; Ctrl + Shift + Esc abre o Gerenciador de Tarefas.',
    ],
  },
  'hw-printer-body': {
    src: hwPrinterBody,
    title: 'Pontos de verificação da impressora multifuncional',
    alt: 'Foto anotada de impressora multifuncional destacando visor de alertas, bandeja e guias de papel, tampa frontal de toner e área quente do fusor em vermelho',
    caption: 'Onde checar papel atolado, alertas no visor e a zona quente do fusor.',
    points: [
      'Leia primeiro o visor/painel (1) — ele costuma dizer exatamente onde está o problema.',
      'Confira se as guias azuis da bandeja (2) encostam no papel sem dobrá-lo.',
      'O fusor (4) pode estar quente. Não toque nessa área. Se o papel estiver preso ali, siga o manual do modelo e acione a assistência.',
    ],
  },
  'hw-safety-dock': {
    src: hwSafetyDock,
    title: 'Sinais físicos de risco, fonte, dock e ponto de rede',
    alt: 'Guia fotográfico em 4 quadros mostrando notebook com bateria estufada em risco, LED da fonte de alimentação, dock station USB-C e ponto de rede RJ-45 na parede',
    caption: 'Sinais visuais críticos em atendimento presencial.',
    points: [
      'Bateria estufada ou touchpad levantado (1): risco físico — pare o uso imediatamente e isole o notebook.',
      'Confira o LED da fonte e da entrada de carga (2) para separar defeito do carregador ou da tomada.',
      'Na dock USB-C (3), teste tirar o cabo de força por 30s ou ligar o monitor/rede direto no notebook.',
      'No ponto de parede (4), teste outro patch cord ou outro ponto próximo.',
    ],
  },
  'hw-rj45-leds': {
    src: hwRj45Leds,
    title: 'Conector RJ-45 (T568B) e LEDs da porta Ethernet',
    alt: 'Conector de rede com contatos e trava destacados, ao lado de uma porta Ethernet com luzes de estado.',
    caption: 'Compare os fios do cabo, a trava plástica e as luzes da placa de rede antes de mexer no Windows.',
    points: [
      'Confira se todos os 8 fios encostam no topo sob as lâminas douradas no padrão T568B (1).',
      'Trava plástica quebrada (2) deixa o cabo escorregar e derruba a rede aleatoriamente.',
      'As luzes (3) podem indicar enlace e atividade. A cor varia por modelo. Confira a velocidade negociada no Windows.',
      'LEDs apagados (4) indicam cabo solto, rompido, porta desativada ou ponto de parede morto.',
    ],
  },
  'hw-pc-backpanel': {
    src: hwPcBackpanel,
    title: 'Traseira do gabinete desktop (Fonte, Placa-mãe vs Placa de vídeo)',
    alt: 'Mapa físico da traseira de gabinete desktop destacando chave da fonte I/O, vídeo onboard da placa-mãe, portas USB 3.0/RJ-45/P2 e saídas horizontais da placa de vídeo dedicada',
    caption: 'Localize a chave física da fonte e evite ligar o monitor na porta onboard quando há placa dedicada.',
    points: [
      'Chave I / O na fonte (1): precisa estar em I (ligado) com o cabo de força firme nos 3 pinos.',
      'Vídeo onboard (2): em desktops com placa de vídeo dedicada, essas portas verticais costumam ficar desativadas.',
      'Portas USB 3.0 azuis, RJ-45 e P2 (3): verde = fone/caixa de som, rosa = microfone.',
      'Placa de vídeo dedicada (4): saídas horizontais inferiores — ligue o monitor aqui quando houver GPU.',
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
  'hw-audio-webcam': {
    src: hwAudioWebcam,
    title: 'Tampa da webcam, botão mute do headset, P2 e dongle USB',
    alt: 'Guia físico em 4 quadros mostrando trava física fechada/aberta da webcam, botão mute com LED vermelho no cabo do headset, diferença entre plugue P2 TRRS 3 anéis e TRS 2 anéis e receptor USB/chave ON-OFF de mouse sem fio',
    caption: 'Os 4 detalhes físicos que mais causam câmera preta, microfone mudo e mouse sem fio parado.',
    points: [
      'Tampa física da webcam (1): confira a trava deslizante no topo da tela antes de mexer em drivers.',
      'Botão mute no cabo (2): LED vermelho aceso ou haste do microfone levantada cortam a voz fisicamente.',
      'Plugue P2 (3): 3 anéis pretos (TRRS) = fone + microfone; 2 anéis (TRS) = apenas fone (ou precisa divisor Y no desktop).',
      'Periféricos sem fio (4): confira o receptor USB (dongle), a chave ON/OFF na base e as pilhas.',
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
  'win-vpn': {
    src: winVpn,
    title: 'VPN Corporativa e Split Tunnel',
    alt: 'Tela de VPN do Windows com a conexão da empresa ativa e opções para redes limitadas e roaming.',
    caption: 'Como diferenciar VPN desconectada de falha de rota/DNS com o túnel já ativo.',
    points: [
      'Confirme se a VPN mostra “Conectado” e recebeu IP interno do túnel.',
      'A tela não informa quais rotas passam pelo túnel. Confira com a TI quais recursos devem estar acessíveis.',
      'Se a VPN não conectar, anote a mensagem e compare com outra rede autorizada pela organização.',
    ],
  },
  'win-proxy': {
    src: winProxy,
    title: 'Configurações › Rede e internet › Proxy',
    alt: 'Configurações de proxy com detecção automática, script de configuração e endereço manual.',
    caption: 'Confira se um proxy manual antigo está travando a navegação ou se o erro é HTTP 407.',
    points: [
      'Detectar automaticamente / Script PAC costuma ser o padrão dentro da rede corporativa.',
      'Compare a configuração com a indicada pela empresa. Preserve o proxy e o script gerenciados pela TI.',
      'Erro HTTP 407 significa que o proxy pediu autenticação de rede, não que o site caiu.',
    ],
  },
  'win-wifi-mac': {
    src: winWifiMac,
    title: 'Propriedades do Wi-Fi (MAC aleatório e Perfil de rede)',
    alt: 'Propriedades da rede Wi-Fi com o perfil de rede, endereços de hardware aleatórios e atribuição automática de IP.',
    caption: 'Consulte a configuração prevista pela TI antes de alterar o perfil da rede ou o uso de MAC aleatório.',
    points: [
      'Confira se o cadastro da empresa depende de um endereço MAC específico.',
      'Mantenha o perfil definido pela política da organização. Não transforme uma rede de visitantes em rede privada.',
      'Antes de esquecer a rede, confirme com a TI como recuperar o acesso e os certificados.',
    ],
  },
  'win-captive-portal': {
    src: winCaptivePortal,
    title: 'Portal cativo em Wi-Fi de visitantes / hotel',
    alt: 'Guia visual mostrando aviso Ação necessária no Wi-Fi, uso de http://neverssl.com para forçar a página de login e pausa da VPN',
    caption: 'Confirme o nome da rede com o estabelecimento. Preserve as políticas de VPN e DNS da empresa.',
    points: [
      'O Wi-Fi aparece conectado com aviso “Ação necessária” ou “Sem internet”.',
      'Abra o aviso de conexão do Windows e confira se a página pertence ao provedor esperado.',
      'Se o portal exigir que você desative uma proteção corporativa, interrompa a tentativa e consulte a TI.',
    ],
  },
  'cmd-netadapter': {
    src: cmdNetadapter,
    title: 'Velocidade do link de rede (Get-NetAdapter)',
    alt: 'Terminal escuro do PowerShell exibindo Get-NetAdapter comparando link Gigabit 1 Gbps, link degradado a 100 Mbps e adaptador desabilitado',
    caption: 'Confira a velocidade negociada pelo adaptador. A taxa exibida não mede a velocidade de acesso à internet.',
    points: [
      '1 Gbps com Status Up confirma negociação Gigabit normal.',
      'Preso em 100 Mbps ou 10 Mbps costuma apontar cabo danificado, mal crimpado ou porta Fast Ethernet.',
      'Disabled indica adaptador desativado. Confirme se a desativação faz parte da política da estação.',
    ],
  },
  'win-credman': {
    src: winCredman,
    title: 'Gerenciador de Credenciais do Windows',
    alt: 'Painel do Gerenciador de Credenciais destacando Credenciais do Windows para remover senhas em cache de pastas de rede e Microsoft Office',
    caption: 'Confira qual serviço pede login. A remoção de uma credencial pode interromper outros acessos.',
    points: [
      'Abra Credenciais do Windows (Win + R → control /name Microsoft.CredentialManager).',
      'Remova somente a entrada identificada, com autorização e após confirmar como o usuário voltará a entrar.',
      'Feche e reabra o aplicativo para autenticar uma única vez com a senha atual.',
    ],
  },
  'win-rdp': {
    src: winRdp,
    title: 'Conexão de Área de Trabalho Remota (RDP / mstsc)',
    alt: 'Guia visual da janela Conexão de Área de Trabalho Remota destacando nome do host, chave de serviço RDP no destino e teste da porta TCP 3389',
    caption: 'Os 3 pontos para checar antes de mexer em permissões de acesso remoto.',
    points: [
      'Confirme o nome ou IP exato do computador destino (e a VPN ligada, se estiver fora da empresa).',
      'O PC destino precisa estar ligado, fora da suspensão e com RDP habilitado.',
      'Teste a porta 3389 no PowerShell com Test-NetConnection -ComputerName host -Port 3389.',
    ],
  },
  'win-uac': {
    src: winUac,
    title: 'Controle de Conta de Usuário (UAC)',
    alt: 'Janela de Controle de Conta de Usuário destacando fornecedor verificado versus desconhecido, pedido de credencial de administrador e alternativa do Portal da Empresa',
    caption: 'Como avaliar pedidos de elevação de privilégio com segurança.',
    points: [
      'Confira sempre o Fornecedor verificado — nunca aprove “Editor desconhecido” de origem duvidosa.',
      'Pedir usuário e senha de admin é comportamento normal de conta padrão corporativa.',
      'Prefira instalar softwares homologados pelo Portal da Empresa / Software Center.',
    ],
  },
  'win-hello-pin': {
    src: winHelloPin,
    title: 'Opções de entrada (PIN, Biometria e Windows Hello)',
    alt: 'Tela de Opções de entrada do Windows 11 destacando PIN do Windows Hello, biometria facial/digital e troca para senha na tela de login',
    caption: 'Como contornar PIN travado ou biometria falhando sem trancar o usuário.',
    points: [
      'Na tela de login, clique em “Opções de entrada” e troque o ícone de PIN pelo ícone de chave (Senha).',
      'Dentro do Windows, use “Esqueci meu PIN” ou recadastre a digital/rosto.',
      'Se a senha também recusar, interrompa tentativas para não bloquear a conta.',
    ],
  },
  'win-activation': {
    src: winActivation,
    title: 'Ativação do Windows (KMS e slmgr)',
    alt: 'Tela de Ativação do Windows 11 destacando erro KMS 0xC004F074, comando slmgr /dli e renovação via slmgr /ato conectado na VPN',
    caption: 'Como identificar licença KMS expirada fora da rede da empresa.',
    points: [
      'O erro 0xC004F074 indica dificuldade de contato com o serviço de ativação. Confira a rede da empresa, a data e a hora.',
      'Execute slmgr /dli para confirmar se a licença é VOLUME_KMSCLIENT, OEM ou Retail.',
      'Se a TI autorizar uma nova tentativa, use a rede corporativa e o procedimento oficial de ativação.',
    ],
  },
  'win-temp-profile': {
    src: winTempProfile,
    title: 'Alerta de Perfil Temporário do Windows',
    alt: 'Exemplo de perfil temporário com uma pasta TEMP e aviso do Windows sobre a possibilidade de perda de alterações.',
    caption: 'A pasta temporária pode ser descartada ao sair. Preserve o trabalho atual em local autorizado e verifique o perfil original com a TI.',
    points: [
      'Confira o aviso de perfil temporário e use echo %USERPROFILE% para verificar qual pasta está em uso.',
      'Com o usuário, verifique a pasta do perfil original e a sincronização antes de concluir que os arquivos estão disponíveis.',
      'Depois de salvar as alterações em local autorizado, encerre a sessão do Windows e teste o login novamente.',
    ],
  },
  'win-defender': {
    src: winDefender,
    title: 'Segurança do Windows › Histórico de proteção',
    alt: 'Tela da Segurança do Windows destacando alerta de quarentena, botão Histórico de proteção e distinção entre falso positivo e ameaça real',
    caption: 'Nunca desative o antivírus — verifique primeiro o Histórico de proteção.',
    points: [
      'Mantenha a proteção em tempo real ativada o tempo todo.',
      'Abra “Histórico de proteção” para ver exatamente qual arquivo foi bloqueado e o motivo.',
      'Se for executável oficial da empresa bloqueado por engano, acione Segurança com o caminho exato.',
    ],
  },
  'win-services-spooler': {
    src: winServicesSpooler,
    title: 'Serviço Spooler de Impressão (services.msc)',
    alt: 'Painel Serviços com o Spooler de Impressão em execução e a opção de reiniciar o serviço.',
    caption: 'O spooler atende várias filas. Excluir o conteúdo da pasta de impressão pode descartar documentos de outras pessoas.',
    points: [
      'Em services.msc, confirme se “Spooler de Impressão” está Em execução e Automático.',
      'Só reinicie com autorização, depois de verificar os trabalhos pendentes e combinar a interrupção.',
      'Se o serviço parar de novo, registre o erro e encaminhe à TI. Preserve os arquivos da fila.',
    ],
  },
  'win-print-prefs': {
    src: winPrintPrefs,
    title: 'Preferências de Impressão (Duplex, Cor, A4 e PDF)',
    alt: 'Tela de Preferências de Impressão destacando frente e verso borda longa/curta, modo de cor, tamanho A4 versus Carta e Microsoft Print to PDF',
    caption: 'Ajustes rápidos quando a folha sai invertida, em preto e branco ou travada pedindo papel.',
    points: [
      'Em Frente e verso (Duplex), use “Borda longa” para retrato e “Borda curta” para paisagem.',
      'Confira se o modo “Preto e branco / Escala de cinza” não está forçado no driver.',
      'Ajuste o tamanho do papel para A4 (enviar Carta para bandeja A4 pausa a impressora).',
    ],
  },
  'win-update': {
    src: winUpdate,
    title: 'Windows Update e Histórico de atualizações',
    alt: 'Tela do Windows Update destacando reinicialização pendente, falha de pacote KB com código 0x e comando DISM/SFC',
    caption: 'Separe reinício pendente de erro real de instalação de pacote KB.',
    points: [
      'Se houver “Reinicialização pendente”, salve os arquivos e reinicie normalmente.',
      'Anote o número KB e o código 0x... da tentativa mais recente no Histórico.',
      'Garanta pelo menos 15 GB livres em C: e use DISM + sfc /scannow se a falha repetir.',
    ],
  },
  'win-winre': {
    src: winWinre,
    title: 'Ambiente de Recuperação do Windows (WinRE)',
    alt: 'Tela azul de Opções avançadas do WinRE destacando Desinstalar atualizações, Configurações de Inicialização (Modo de Segurança), Restauração do Sistema e alerta para não apagar tudo',
    caption: 'Caminhos seguros para destravar loop de “Preparando Reparo Automático” sem perder arquivos.',
    points: [
      'Se começou após atualização, tente primeiro “Desinstalar atualizações” (qualidade mais recente).',
      'Use “Configurações de Inicialização” (F4) para entrar em Modo de Segurança e salvar dados.',
      'NUNCA clique em “Restaurar o PC › Remover tudo” sem backup e sem a chave BitLocker.',
    ],
  },
  'win-startup': {
    src: winStartup,
    title: 'Aplicativos de inicialização (Gerenciador de Tarefas)',
    alt: 'Aba Aplicativos de inicialização do Gerenciador de Tarefas destacando apps com Impacto Alto e botão Desabilitar',
    caption: 'Desabilite programas pesados dispensáveis que travam o computador logo ao ligar.',
    points: [
      'Ordene pela coluna “Impacto na inicialização” para achar os maiores vilões (Alto).',
      'Desabilite apenas apps dispensáveis — mantenha antivírus, drivers e OneDrive corporativo ativos.',
      'Reinicie normalmente (Iniciar › Reiniciar) para medir a melhora real.',
    ],
  },
  'win-datetime': {
    src: winDatetime,
    title: 'Data, hora e fuso horário (NTP)',
    alt: 'Tela de Data e hora do Windows 11 destacando Definir horário automaticamente, Fuso horário UTC-03:00 Brasília e botão Sincronizar agora',
    caption: 'Ajuste rápido quando o relógio atrasa e derruba sites HTTPS, MFA ou login no domínio.',
    points: [
      'Deixe “Definir horário automaticamente” ativado.',
      'Confirme o Fuso horário correto (ex.: UTC-03:00 Brasília).',
      'Clique em “Sincronizar agora” ou execute w32tm /resync no Prompt.',
    ],
  },
  'win-storage-clean': {
    src: winStorageClean,
    title: 'Armazenamento e Limpeza de Disco (cleanmgr)',
    alt: 'Tela de Armazenamento do Windows 11 destacando Disco C: em vermelho, Limpeza de Disco cleanmgr e Sensor de Armazenamento com OneDrive Sob Demanda',
    caption: 'Como recuperar espaço livre em C: com segurança sem apagar documentos do usuário.',
    points: [
      'Busque tirar o Disco C: da faixa vermelha (ideal acima de 15% ou 20 GB livres).',
      'Revise as categorias de arquivos temporários com o usuário e preserve Downloads e arquivos de recuperação.',
      'Confirme a sincronização e a necessidade de acesso offline antes de liberar espaço no OneDrive.',
    ],
  },
  'win-keyboard-lang': {
    src: winKeyboardLang,
    title: 'Teclado ABNT2, Acessibilidade e Apps padrão',
    alt: 'Guia visual destacando troca de idioma Win + Espaço para POR PTB2 ABNT2, atalhos para desativar Lupa e Alto Contraste e definição de Aplicativos padrão',
    caption: 'Resolve em segundos ç/acentos trocados, Lupa/Teclas de Filtro presas e PDF abrindo no app errado.',
    points: [
      'Pressione Win + Espaço para voltar o teclado de ENG para POR PTB2 (ABNT2).',
      'Pergunte ao usuário quais recursos de acessibilidade ele utiliza antes de alterar os ajustes de teclado.',
      'Use Botão direito no arquivo › Abrir com › Escolher outro app › Sempre para corrigir extensões.',
    ],
  },
  'win-bluetooth': {
    src: winBluetooth,
    title: 'Bluetooth e dispositivos (Conectado vs Emparelhado)',
    alt: 'Tela de Bluetooth do Windows 11 destacando chave geral do Bluetooth, dispositivo Conectado versus apenas Emparelhado e botão Remover',
    caption: 'Diferencie adaptador ausente, dispositivo desconectado e fone puxado pelo celular.',
    points: [
      'Se o botão Bluetooth não aparecer, confira o modo avião e o estado do adaptador no Gerenciador de Dispositivos.',
      'Emparelhado indica um vínculo salvo. Veja se o acessório também está conectado e selecionado no aplicativo.',
      'Verifique se o acessório se conectou a outro aparelho. Combine a desconexão com o responsável antes de repetir o teste.',
    ],
  },
  'win-privacy-cam': {
    src: winPrivacyCam,
    title: 'Privacidade › Câmera e Microfone',
    alt: 'Tela de Privacidade e segurança do Windows 11 destacando Acesso à câmera, Permitir que aplicativos da área de trabalho acessem e permissão no navegador',
    caption: 'Sem essas duas chaves ativadas, a câmera fica preta mesmo com driver normal.',
    points: [
      'Confira com o usuário se o aplicativo precisa de câmera ou microfone e se a política permite esse acesso.',
      'Confira as permissões de aplicativos da área de trabalho. Se a opção estiver bloqueada pela empresa, acione a TI.',
      'Confira o domínio e as permissões do site. Autorize somente o recurso necessário com o consentimento do usuário.',
    ],
  },
  'win-display-settings': {
    src: winDisplaySettings,
    title: 'Configurações › Sistema › Tela (Resolução e Hz)',
    alt: 'Tela de Configurações de Tela do Windows 11 destacando quadros de monitores 1 e 2, botão Identificar, Resolução Recomendada e Taxa de atualização 60 Hz',
    caption: 'Alinhe monitores, corrija imagem borrada e elimine tela piscando.',
    points: [
      'Clique em Identificar e arraste os quadros 1 e 2 conforme o lado físico na mesa.',
      'Escolha a Resolução marcada como “(Recomendado)” e ajuste Escala (100% ou 125%).',
      'Em Tela avançada, teste 60 Hz e pressione Win + Ctrl + Shift + B se a tela piscar.',
    ],
  },
  'win-touchpad-power': {
    src: winTouchpadPower,
    title: 'Touchpad, Suspensão e Relatório de Bateria',
    alt: 'Configurações do Windows com a opção de manter o touchpad ativo ao conectar um mouse e as opções de energia.',
    caption: 'Confira as preferências de touchpad e suspensão. Os controles variam conforme o modelo do notebook.',
    points: [
      'Ative o Touchpad e marque “Deixar touchpad ativado quando mouse conectado”.',
      'Ajuste tempos de Tela e suspensão (e ação ao fechar a tampa quando usar dock station).',
      'Use powercfg /batteryreport para comparar capacidade de fábrica vs atual.',
    ],
  },
  'win-teams-devices': {
    src: winTeamsDevices,
    title: 'Microsoft Teams › Configurações › Dispositivos',
    alt: 'Configurações do Teams com seletores de alto-falante, microfone e câmera e a opção de chamada de teste.',
    caption: 'Confirme fone, microfone e câmera dentro do próprio Teams antes da reunião.',
    points: [
      'Selecione o mesmo headset em Alto-falante e Microfone para evitar eco e som mudo.',
      'Use “Fazer uma chamada de teste” para ouvir o retorno da sua voz e testar a câmera.',
      'Se o Teams não atualizar chat ou dispositivos, feche totalmente perto do relógio (Sair) e reabra.',
    ],
  },
  'win-onedrive-tray': {
    src: winOnedriveTray,
    title: 'Painel do OneDrive na bandeja do sistema',
    alt: 'Painel do OneDrive destacando sincronização pausada, aviso de arquivo com caractere inválido bloqueando a fila e comando onedrive.exe /reset',
    caption: 'Identifique pausa, sessão expirada ou arquivo travando toda a sincronização.',
    points: [
      'Clique na nuvem perto do relógio e clique em “Retomar” ou “Entrar” se aparecer no topo.',
      'Clique no X vermelho para ver qual arquivo está aberto ou com caractere inválido (* : ? < > |).',
      'Se a sincronização continuar parada, anote o erro. Verifique os arquivos locais pendentes antes de qualquer redefinição autorizada.',
    ],
  },
  'win-browser-cache': {
    src: winBrowserCache,
    title: 'Limpar cache do navegador sem apagar senhas (Ctrl + Shift + Del)',
    alt: 'Janela Limpar dados de navegação do navegador destacando teste em janela anônima Ctrl+Shift+N, marcar apenas Imagens e arquivos em cache e manter Senhas desmarcado',
    caption: 'Teste o comportamento do site antes de limpar dados. Erros HTTP 500 também podem exigir intervenção no servidor.',
    points: [
      'Se o site abrir em janela anônima, investigue diferenças de sessão, extensões e cache.',
      'Selecione apenas imagens e arquivos em cache. Remover cookies pode desconectar o usuário de vários sites.',
      'Confira que “Senhas” e “Preenchimento automático” estão DESMARCADOS antes de limpar.',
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
  'hw-motherboard-map': {
    src: hwMotherboardMap,
    title: 'Mapa de identificação da placa-mãe corporativa',
    alt: 'Vista superior fotográfica anotada de placa-mãe ATX corporativa identificando de 1 a 6 o soquete CPU, slots de RAM, slot M.2 e portas SATA, slots PCIe, conectores ATX 24 pinos e CPU 8 pinos, pilha CMOS CR2032 e cabeçalho TPM',
    caption: 'Localize soquete, memória, armazenamento, energia, pilha CMOS e cabeçalho TPM durante inspeções autorizadas.',
    points: [
      'Soquete CPU ao centro, slots de memória RAM à direita e slots PCIe horizontais logo abaixo.',
      'Conectores de força ATX 24 pinos (borda direita) e CPU 8 pinos (topo esquerdo) alimentam placa e processador.',
      'Pilha CMOS (CR2032 3V) mantém data, hora e configurações de BIOS sem energia elétrica.',
    ],
  },
  'hw-power-supply-cables': {
    src: hwPowerSupplyCables,
    title: 'Conectores de fonte ATX e leitura de etiqueta de carregador',
    alt: 'Quadro visual numerado de 1 a 5 exibindo conectores ATX 24 pinos, EPS 4+4 pinos de CPU, PCIe 6+2 pinos de vídeo, SATA energia em L largo e detalhe de etiqueta de carregador destacando saída 20V 3.25A 65W',
    caption: 'Identifique cada chicote de fonte de desktop e confira tensão, corrente e potência (W) na etiqueta do carregador.',
    points: [
      'ATX 24 pinos alimenta a placa-mãe; EPS 4+4 pinos alimenta a CPU; PCIe 6+2 pinos alimenta a GPU (não troque EPS por PCIe).',
      'Conector SATA de energia é largo e em formato de L; alimenta SSDs e HDs 2,5"/3,5".',
      'Na etiqueta do carregador de notebook, multiplique Volts × Amperes para confirmar a potência em Watts (W).',
    ],
  },
  'hw-status-leds': {
    src: hwStatusLeds,
    title: 'LEDs de diagnóstico: Power, Disco, Bateria, Teclado e RJ-45',
    alt: 'Painel fotográfico com 5 quadros numerados mostrando LED Power branco, LED de atividade de disco com ícone de cilindro, LED âmbar e branco de carregador USB-C, indicador de Caps Lock e Fn no teclado e LEDs verde e âmbar na porta RJ-45',
    caption: 'Use os LEDs externos do equipamento para obter evidências imediatas mesmo quando não há imagem na tela.',
    points: [
      'LED Power e LED de disco (cilindro) diferenciam máquina apagada de equipamento ligado sem vídeo.',
      'LED da bateria/carregador âmbar piscando costuma sinalizar bateria crítica ou código de diagnóstico do fabricante.',
      'Caps Lock respondendo prova que o sistema reagiu ao teclado; LEDs da RJ-45 indicam link físico e tráfego.',
    ],
  },
  'hw-network-physical': {
    src: hwNetworkPhysical,
    title: 'Componentes físicos de rede: Patch Cord, Keystone, USB-Ethernet, Switch e SFP',
    alt: 'Quadro fotográfico numerado de 1 a 6 apresentando patch cord RJ-45 Cat6 azul, tomada keystone de parede etiquetada PT-04, adaptador USB-C para Ethernet, fileira de portas de switch corporativo, placa Wi-Fi M.2 com antenas e transceiver óptico SFP',
    caption: 'Reconheça os componentes físicos entre o computador e o rack para registrar o ponto certo no chamado.',
    points: [
      'Anote sempre a etiqueta da tomada de parede (ex.: PT-04) ao encaminhar ponto morto para Infraestrutura.',
      'Em notebooks sem RJ-45, teste o adaptador USB-C/Ethernet em outra porta e confira se subiu no Gerenciador de Dispositivos.',
      'Módulos SFP e portas de switch corporativo só devem ser manuseados com autorização da equipe de Redes.',
    ],
  },
  'hw-laptop-bottom-ports': {
    src: hwLaptopBottomPorts,
    title: 'Notebook corporativo: saídas de ar, Serial, pinhole de reset e dock',
    alt: 'Fotografia da base e lateral de notebook corporativo preto com 5 marcações indicando saídas de ventilação, etiqueta S/N ABC1234, furo de reset de bateria pinhole, trava Kensington e porta USB-C de dock com leitor SmartCard',
    caption: 'Localize ventilação, identificação patrimonial de fábrica, trava física e orifício de reset de bateria.',
    points: [
      'Verifique obstrução nas grades de ventilação inferior e lateral em casos de lentidão e aquecimento.',
      'A etiqueta inferior traz Serial/Service Tag quando o equipamento não liga para consulta no Windows.',
      'O pinhole de reset de bateria (com carregador desconectado) deve ser usado apenas conforme procedimento do fabricante.',
    ],
  },
  'hw-printer-sensors-rollers': {
    src: hwPrinterSensorsRollers,
    title: 'Impressora laser corporativa: bandejas, roletes, toner, fusor e portas',
    alt: 'Ilustração técnica fotográfica de impressora laser aberta com 5 marcações indicando bandeja principal e bypass, roletes tracionadores de papel, cartucho de toner e cilindro, unidade fusora com alerta de calor e detalhe traseiro de portas USB-B e RJ-45',
    caption: 'Identifique as áreas de atolamento, suprimentos, alerta térmico do fusor e portas traseiras antes de intervir.',
    points: [
      'Ajuste as guias da bandeja ao tamanho do papel e verifique sujeira ou desgaste nos roletes tracionadores.',
      'Retire o toner/cilindro seguindo as alças indicadas para liberar papel preso sem rasgar a folha.',
      'Atenção à unidade fusora (superfície quente): desligue e aguarde esfriar. Na traseira, diferencie USB-B de rede RJ-45.',
    ],
  },
  'win-onedrive-web': {
    src: winOnedriveWeb,
    title: 'OneDrive / SharePoint Web vs. limites de sincronização local',
    alt: 'Comparativo visual do Microsoft 365 mostrando validação de arquivos no OneDrive Web à esquerda e alertas locais de caminho acima de 400 caracteres, caracteres inválidos e aviso para preservar alterações antes de /reset à direita',
    caption: 'Compare primeiro o acesso pelo navegador (Web) e identifique caminho longo ou caractere inválido travando a fila local.',
    points: [
      'Se os arquivos abrem normalmente no navegador, a nuvem e a permissão estão saudáveis — o ajuste é no sincronizador local.',
      'Caminhos acima de 400 caracteres e símbolos proibidos (* : ? < > |) impedem a sincronização da pasta afetada.',
      'Sempre preserve alterações locais pendentes em local seguro antes de redefinir o OneDrive.',
    ],
  },
  'n2-network-osi-vlan': {
    src: n2NetworkOsiVlan,
    title: 'Redes corporativas: 802.1X/NAC, VLANs, DNS interno e VPN Split-Tunnel',
    alt: 'Diagrama técnico corporativo numerado de 1 a 4 conectando autenticação 802.1X/NAC com certificado, separação de VLANs Dados Voz e Visitantes, Gateway DNS interno e Proxy/PAC, e divisão de tráfego VPN Split-Tunnel',
    caption: 'Visualize em qual camada ou segmento o tráfego corporativo foi bloqueado antes de escalar para Redes.',
    points: [
      '802.1X/NAC valida certificado de máquina ou usuário antes de liberar a porta para a VLAN corporativa.',
      'VLANs separam Dados, Voz e Visitantes — IP fixo manual não atravessa uma porta configurada na VLAN errada.',
      'Em VPN Split-Tunnel, apenas faixas e nomes internos devem passar pelo túnel; conflitos de faixa 192.168.1.x quebram rotas.',
    ],
  },
  'n2-infra-rack-switch': {
    src: n2InfraRackSwitch,
    title: 'Infraestrutura de rede: Patch Panel, Switch PoE, Access Point, VoIP e UPS',
    alt: 'Diagrama fotorrealista numerado de 1 a 5 exibindo Patch Panel etiquetado PT-01 a PT-24, Switch de Acesso PoE com LEDs, Access Point corporativo, Telefone IP PoE e Nobreak UPS de rack',
    caption: 'Relacione a etiqueta da tomada de parede ao patch panel, porta PoE do switch, AP Wi-Fi e nobreak do rack.',
    points: [
      'Anote sempre a etiqueta do ponto (ex.: PT-04) para localizar rapidamente a porta correspondente no patch panel.',
      'Switch PoE alimenta Access Points e Telefones IP pelo cabo; porta em err-disable ou sem orçamento PoE desliga o dispositivo.',
      'Nunca desconecte cabos de produção nem abra nobreak/UPS energizado sem autorização de Infraestrutura.',
    ],
  },
  'n2-ad-kerberos': {
    src: n2AdKerberos,
    title: 'Diagnóstico N2 de Active Directory: Canal Seguro, DC, Kerberos e Event IDs',
    alt: 'Terminal escuro do Windows exibindo saídas anotadas de Test-ComputerSecureChannel, nltest /dsgetdc, klist com ticket krbtgt e referência aos Event IDs 4740 e 4625 do log Security',
    caption: 'Confirme canal seguro, Controlador de Domínio, tickets Kerberos e eventos de bloqueio antes de qualquer intervenção no AD.',
    points: [
      'Test-ComputerSecureChannel retorna True (saudável) ou False (relação de confiança quebrada ou DC inacessível).',
      'nltest /dsgetdc confirma qual DC e qual Site do AD estão atendendo a estação via DNS interno.',
      'klist exibe o TGT Kerberos (krbtgt); Event IDs 4740 e 4625 no Security apontam a origem de bloqueios recorrentes.',
    ],
  },
  'n2-m365-ndr': {
    src: n2M365Ndr,
    title: 'Exchange Online: interpretação de devoluções (NDR) e comparação com OWA',
    alt: 'Interface ilustrativa de devolução de e-mail NDR destacando os códigos 550 5.1.1 destinatário inexistente, 550 5.7.1 política SPF DKIM DMARC, 552 5.2.2 caixa lotada e botão de teste no Outlook Web OWA',
    caption: 'Leia o código numérico exato da NDR e compare sempre com o envio pelo Outlook Web (OWA).',
    points: [
      '550 5.1.1 indica endereço digitado errado ou caixa inexistente no destino (limpe o autocompletar).',
      '550 5.7.1 indica bloqueio por política, reputação ou falha SPF/DKIM/DMARC — não se corrige recriando perfil do Outlook.',
      '552 5.2.2 aponta caixa cheia (verifique se é a caixa do remetente ou do destinatário).',
    ],
  },
  'n2-intune-compliance': {
    src: n2IntuneCompliance,
    title: 'Microsoft Intune (Portal da Empresa) e Acesso Condicional Entra ID',
    alt: 'Tela ilustrativa do Portal da Empresa do Windows 11 mostrando status Não conforme, botão Sincronizar, requisitos BitLocker Antivírus e Windows Update ao lado de erro Entra ID AADSTS53003 com Correlation ID',
    caption: 'Verifique conformidade no Portal da Empresa e colete o código AADSTS e Correlation ID diante de bloqueio no Microsoft 365.',
    points: [
      'Dispositivo “Não conforme” no Intune pode ser bloqueado pelo Acesso Condicional (AADSTS53003) ao abrir M365.',
      'Confira os 3 requisitos mais frequentes: BitLocker ativo, Antivírus/EDR atualizado e Windows Update em dia.',
      'Clique em Sincronizar no Portal da Empresa e anote sempre o Correlation ID e o horário UTC ao escalar.',
    ],
  },
  'n2-vendor-bios-epsa': {
    src: n2VendorBiosEpsa,
    title: 'Guia multi-fabricante: teclas de BIOS, Boot e Diagnóstico Embarcado',
    alt: 'Cartão de referência técnica em 3 colunas comparando Dell F2 F12 ePSA, Lenovo F1 F12 F10 Lenovo Diagnostics e HP F10 F9 F2 HP PC Diagnostics com faixa inferior para anotar código de validação, Service Tag e LEDs',
    caption: 'Acesse BIOS/UEFI, Menu de Boot e o diagnóstico de hardware oficial de cada fabricante sem abrir a máquina.',
    points: [
      'Dell: BIOS F2 · Boot F12 · Diagnóstico embarcado ePSA/SupportAssist.',
      'Lenovo: BIOS F1 · Boot F12 · Diagnóstico F10 (ou botão Novo/pinhole em alguns modelos).',
      'HP: BIOS F10 · Boot F9 · Diagnóstico F2 (ou ESC para abrir o menu de inicialização). Anote sempre o código de validação e Service Tag.',
    ],
  },
  'n2-macos-network': {
    src: n2MacosNetwork,
    title: 'Suporte corporativo a macOS: Rede, SMB, Impressão IPP e FileVault',
    alt: 'Quadro visual estilo Ajustes do macOS numerado de 1 a 4 destacando Wi-Fi e Certificados, conexão de pasta SMB via Cmd+K, impressoras IPP/AirPrint e alerta de chave de recuperação FileVault',
    caption: 'Quatro pontos-chave para atender Macs corporativos com segurança em redes Windows/M365.',
    points: [
      'Confira Wi-Fi, proxy e certificados confiáveis em Ajustes do Sistema › Rede e Acesso às Chaves.',
      'Para pastas de rede Windows, use Finder › Cmd + K e informe smb://servidor/compartilhamento.',
      'Prefira filas IPP/AirPrint; diante de bloqueio FileVault, nunca formate — use a chave de recuperação corporativa.',
    ],
  },
  'n2-resmon-minidump': {
    src: n2ResmonMinidump,
    title: 'Windows N2: Monitor de Recursos (resmon), Minidump e Event Viewer',
    alt: 'Tela ilustrativa N2 exibindo Monitor de Recursos com Comprimento da Fila de Disco e Erros Graves de Memória acima do Explorador em C:\\Windows\\Minidump e Visualizador de Eventos com ID 41 e 1001',
    caption: 'Correlacione fila de disco, erros graves de memória, dumps .dmp e timestamps do Event Viewer para causa raiz N2.',
    points: [
      'No resmon, Comprimento da Fila de Disco continuamente alto (> 2–3) denuncia gargalo real de I/O.',
      'Erros Graves/seg elevados na aba Memória indicam paginação intensa por falta de RAM ou vazamento.',
      'Preserve os arquivos .dmp em C:\\Windows\\Minidump e cruze o horário com os Event IDs 41 e 1001 ao escalar para N3.',
    ],
  },
  'n2-linux-network': {
    src: n2LinuxNetwork,
    title: 'Terminal Linux (Bash): diagnóstico de rede com ip, nmcli e resolvectl',
    alt: 'Terminal escuro Linux anotado de 1 a 4 mostrando saídas de ip -br a com interface UP e IPv4, ip route com default via gateway, nmcli device status connected e resolvectl status com DNS corporativo',
    caption: 'Valide interface física, IPv4, rota padrão, NetworkManager e servidor DNS no Linux em quatro comandos seguros.',
    points: [
      'ip -br a confirma se a placa física está UP e recebeu endereço IPv4/CIDR.',
      'ip route deve exibir a linha “default via <gateway>” apontando para a interface correta.',
      'nmcli device status e resolvectl status validam o perfil de rede/VPN e o servidor DNS corporativo.',
    ],
  },
  'n2-linux-systemd': {
    src: n2LinuxSystemd,
    title: 'Terminal Linux (Bash): serviços systemd, logs journalctl, disco e RAM',
    alt: 'Terminal escuro Linux anotado de 1 a 4 exibindo systemctl status cups active ou failed, journalctl -xeu com erro de disco, df -h por partição e free -h destacando a coluna available',
    caption: 'Identifique serviços em falha, leia o motivo exato no journalctl e confira espaço em disco e RAM realmente disponível.',
    points: [
      'systemctl status mostra se a unidade está active (running) ou failed; journalctl -xeu revela a linha do erro.',
      'df -h verifica se / ou /var chegou a 100% (confira também df -i para esgotamento de inodes).',
      'Em free -h, olhe sempre a coluna “available” (não “free”) para avaliar a RAM livre real no Linux.',
    ],
  },
  'n2-linux-cups-perm': {
    src: n2LinuxCupsPerm,
    title: 'Terminal Linux (Bash): permissões (ls -la / id), impressão CUPS e apt',
    alt: 'Terminal escuro Linux anotado de 1 a 4 exibindo ls -la com permissões drwxr-x---, id com grupos do usuário, lpstat -p -d com impressora idle enabled e apt list com aviso de trava lock-frontend',
    caption: 'Confira dono, grupo e bits rwx, valide filas CUPS e reconheça trava temporária de atualização de pacotes.',
    points: [
      'ls -la e id mostram dono, grupo e permissões rwx — nunca use chmod 777 como atalho.',
      'lpstat -p -d confirma se a impressora está idle/enabled ou paused/disabled no CUPS.',
      'Diante de trava lock-frontend no apt/dpkg, aguarde o processo em segundo plano concluir antes de agir.',
    ],
  },
}

export default function VisualGuide({
  id,
  compact = false,
  controls,
  illustration,
}: {
  id?: VisualId
  compact?: boolean
  controls?: ReactNode
  illustration?: GuideMeta
}) {
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const thumbnailId = useId()
  const captionId = useId()

  useEffect(() => {
    if (!open || !dialog.current || dialog.current.open) return
    dialog.current.showModal()
    close.current?.focus()
  }, [open])

  function showZoom(event: MouseEvent<HTMLButtonElement>) {
    trigger.current = event.currentTarget
    setOpen(true)
  }

  if (!id) return null
  const guide = illustration ?? visualCatalog[id]
  if (!guide) return null

  return (
    <>
      <figure className={'visual-card' + (compact ? ' visual-compact' : '')}>
        <div className="visual-head">
          {controls ?? (
            <span>
              <ImageIcon aria-hidden="true" />
              <span className="visual-title">
                <b>Guia ilustrativo</b> · {guide.title}
              </span>
            </span>
          )}
          <button
            type="button"
            className="visual-zoom-btn"
            aria-label={'Ampliar imagem: ' + guide.title}
            aria-haspopup="dialog"
            onClick={showZoom}
          >
            <Maximize2 aria-hidden="true" />
            Ampliar
          </button>
        </div>
        <button
          type="button"
          className="visual-frame"
          aria-label={'Abrir visual em tamanho maior: ' + guide.title}
          aria-describedby={thumbnailId + ' ' + captionId}
          aria-haspopup="dialog"
          onClick={showZoom}
        >
          <img id={thumbnailId} src={guide.src} alt={guide.alt} loading="lazy" />
        </button>
        <figcaption className="visual-caption">
          <p id={captionId}>{guide.caption}</p>
          {!compact && guide.points.length > 0 && (
            <ol className="visual-points" role="list">
              {guide.points.map((pt, idx) => (
                <li key={pt}>
                  <span className="visual-badge" aria-hidden="true">
                    {idx + 1}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ol>
          )}
        </figcaption>
      </figure>
      {open && (
        <dialog
          ref={dialog}
          className="lightbox"
          aria-labelledby={titleId}
          onClose={() => {
            setOpen(false)
            trigger.current?.focus()
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) e.currentTarget.close()
          }}
        >
          <div className="lightbox-inner">
            <div className="lightbox-bar">
              <b id={titleId}>{guide.title}</b>
              <button
                ref={close}
                type="button"
                className="secondary"
                aria-label="Fechar imagem ampliada"
                onClick={() => dialog.current?.close()}
              >
                <X aria-hidden="true" />
                Fechar
              </button>
            </div>
            <p className="small">{guide.caption}</p>
            <img src={guide.src} alt={guide.alt} className="lightbox-img" />
            {guide.points.length > 0 && (
              <ol className="visual-points" role="list">
                {guide.points.map((pt, idx) => (
                  <li key={pt}>
                    <span className="visual-badge" aria-hidden="true">
                      {idx + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </dialog>
      )}
    </>
  )
}
