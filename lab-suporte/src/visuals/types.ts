export const visualIds = [
  // Telas do Windows 10/11 (base)
  'win-taskbar',
  'win-network',
  'win-taskmgr',
  'win-printer-queue',
  'win-devmgmt',
  'win-eventvwr',
  'win-sound',
  'win-project',
  'win-explorer',
  'win-bitlocker',
  'win-bsod',
  'win-outlook-office',
  'win-cert-proxy-profile',
  // Saídas de terminal (base)
  'cmd-ipconfig',
  'cmd-ping',
  'cmd-nslookup',
  'cmd-wlan',
  'cmd-net-dsreg',
  // Hardware, portas e físico (base)
  'hw-ports',
  'hw-monitor-back',
  'hw-laptop-keys',
  'hw-printer-body',
  'hw-safety-dock',
  // Rede & VPN (novos dedicados)
  'win-vpn',
  'win-proxy',
  'win-wifi-mac',
  'win-captive-portal',
  'cmd-netadapter',
  // Acesso, Contas & Segurança (novos dedicados)
  'win-credman',
  'win-rdp',
  'win-uac',
  'win-hello-pin',
  'win-activation',
  'win-temp-profile',
  'win-defender',
  // Impressão & Sistema Windows (novos dedicados)
  'win-services-spooler',
  'win-print-prefs',
  'win-update',
  'win-winre',
  'win-startup',
  'win-datetime',
  'win-storage-clean',
  'win-keyboard-lang',
  // Equipamentos, Áudio & Vídeo (novos dedicados)
  'win-bluetooth',
  'win-privacy-cam',
  'win-display-settings',
  'win-touchpad-power',
  // Aplicativos, Office & Nuvem (novos dedicados)
  'win-teams-devices',
  'win-onedrive-tray',
  'win-browser-cache',
] as const

export type VisualId = (typeof visualIds)[number]
