import winScpLogin from '../assets/support/winScpLogin.webp'
import netlogon3210 from '../assets/support/netlogon3210.webp'
import officeProtected from '../assets/support/officeProtected.png'
import explorerMenu from '../assets/support/explorerMenu.webp'
import officeAccount from '../assets/support/officeAccount.webp'
import oneDriveAccount from '../assets/support/oneDriveAccount.webp'
import sharePointShortcut from '../assets/support/sharePointShortcut.png'
import sharePointSync from '../assets/support/sharePointSync.webp'
import teamsPresent from '../assets/support/teamsPresent.webp'
import update from '../assets/support/update.webp'
import batterySaver from '../assets/support/batterySaver.webp'
import displayBrightness from '../assets/support/displayBrightness.webp'
import dnd from '../assets/support/dnd.webp'
import recoverySettings from '../assets/support/recoverySettings.webp'
import ethernet from '../assets/support/ethernet.webp'
import vpnSettings from '../assets/support/vpnSettings.webp'
import vpnProfile from '../assets/support/vpnProfile.webp'
import eapTls from '../assets/support/eapTls.webp'
import securityHome from '../assets/support/securityHome.png'
import outlookToggle from '../assets/support/outlookToggle.webp'
import outlookAccount from '../assets/support/outlookAccount.webp'
import intuneSettings from '../assets/support/intuneSettings.webp'
import intuneSync from '../assets/support/intuneSync.webp'
import outlookDisconnect from '../assets/support/outlookDisconnect.png'
import outlookOffline from '../assets/official/win-outlook-office.webp'
import onedriveShare from '../assets/official/win-onedrive-web.webp'
import stop from '../assets/support/stop.webp'
import choose from '../assets/support/choose.webp'
import troubleshoot from '../assets/support/troubleshoot.webp'
import advanced from '../assets/official/win-winre.webp'
import vpn from '../assets/support/vpn.webp'
import diskAlert from '../assets/support/diskAlert.webp'
import drive from '../assets/support/drive.webp'
import share from '../assets/support/share.webp'
import map from '../assets/support/map.webp'
import discovery from '../assets/support/discovery.webp'
import display from '../assets/support/display.webp'
import startup from '../assets/support/startup.webp'
import wifi from '../assets/official/win-network.webp'
import nps from '../assets/support/nps.webp'
import wlan from '../assets/support/wlan.webp'
import cert from '../assets/support/cert.webp'
import headers from '../assets/support/headers.webp'
import timing from '../assets/support/timing.webp'

export const support = {
  winScpLogin: { src: winScpLogin, title: "WinSCP · Login", alt: "Tela de login do WinSCP com SFTP, nome de host e número da porta.", publisher: "WinSCP",
    source: "https://winscp.net/eng/docs/guide_connect" },
  netlogon3210: { src: netlogon3210, title: "Evento 3210 do Netlogon", alt: "Propriedades do evento 3210 no log Sistema com erro de autenticação da máquina no domínio fictício da documentação.", publisher: "Microsoft",
    source: "https://learn.microsoft.com/en-us/troubleshoot/windows-server/windows-security/broken-trust-relationship-domain-joined-device-its-domain-secure-channel-issues" },
  officeProtected: { src: officeProtected, title: "Modo de Exibição Protegido", alt: "Faixa amarela do Office que identifica o Modo de Exibição Protegido.", publisher: "Microsoft",
    source: "https://support.microsoft.com/en-us/office/collab-files/what-is-protected-view" },
  explorerMenu: { src: explorerMenu, title: "Menu de contexto do Explorador", alt: "Recortar, copiar e renomear no menu de contexto do Windows 11", publisher: 'Microsoft',
    source: "https://support.microsoft.com/en-us/windows/deployment/updates-lifecycle/inside-this-update" },
  officeAccount: { src: officeAccount, title: "Office · Conta", alt: "Informações do produto e opções de atualização do Office", publisher: 'Microsoft',
    source: "https://support.microsoft.com/pt-br/office/lifecycle/lc-account/about-office-what-version-of-office-am-i-using" },
  oneDriveAccount: { src: oneDriveAccount, title: "OneDrive · Conta", alt: "A seção Conta mostra as bibliotecas sincronizadas e a ação Escolher pastas", publisher: 'Microsoft',
    source: "https://support.microsoft.com/pt-br/sharepoint/sync/sync-sharepoint-and-teams-files-with-your-computer" },
  sharePointShortcut: { src: sharePointShortcut, title: "Adicionar atalho ao OneDrive", alt: "Comando Adicionar atalho ao OneDrive em uma biblioteca do SharePoint", publisher: 'Microsoft',
    source: "https://support.microsoft.com/pt-br/onedrive/sync/documents-and-library/view-sharepoint-files-in-file-explorer" },
  sharePointSync: { src: sharePointSync, title: "SharePoint · Sincronizar", alt: "Botão Sincronizar na barra de comandos de uma biblioteca do SharePoint", publisher: 'Microsoft',
    source: "https://support.microsoft.com/pt-br/onedrive/sync/documents-and-library/view-sharepoint-files-in-file-explorer" },
  teamsPresent: { src: teamsPresent, title: "Barra do apresentador no Teams", alt: "Controles de compartilhamento, incluindo Parar de partilhar", publisher: 'Microsoft',
    source: "https://support.microsoft.com/pt-br/teams/meetings/present-content-in-microsoft-teams-meetings" },
  update: { src: update, title: 'Configurações · Windows Update', alt: 'Configurações · Windows Update', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/en-us/windows/deployment/updates-lifecycle/inside-this-update' },
  batterySaver: { src: batterySaver, title: 'Sistema · Energia e bateria', alt: 'Sistema · Energia e bateria', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/en-us/windows/deployment/updates-lifecycle/inside-this-update' },
  displayBrightness: { src: displayBrightness, title: 'Sistema · Tela e brilho', alt: 'Sistema · Tela e brilho', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/en-us/windows/deployment/updates-lifecycle/inside-this-update' },
  dnd: { src: dnd, title: 'Central de notificações · Não incomodar', alt: 'Central de notificações · Não incomodar', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/en-us/windows/experience/notifications-and-do-not-disturb-in-windows' },
  recoverySettings: { src: recoverySettings, title: 'Sistema · Recuperação', alt: 'Sistema · Recuperação', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/experience/backup-recovery/reset-your-pc' },
  ethernet: { src: ethernet, title: 'Rede e Internet · Ethernet', alt: 'Rede e Internet · Ethernet', publisher: 'Microsoft',
    source: 'https://learn.microsoft.com/en-us/windows-server/networking/technologies/extensible-authentication-protocol/configure-eap-profiles' },
  vpnSettings: { src: vpnSettings, title: 'Rede e Internet · VPN', alt: 'Rede e Internet · VPN', publisher: 'Microsoft',
    source: 'https://learn.microsoft.com/en-us/windows-server/networking/technologies/extensible-authentication-protocol/configure-eap-profiles' },
  vpnProfile: { src: vpnProfile, title: 'Detalhes do perfil VPN', alt: 'Detalhes do perfil VPN', publisher: 'Microsoft',
    source: 'https://learn.microsoft.com/en-us/windows-server/networking/technologies/extensible-authentication-protocol/configure-eap-profiles' },
  eapTls: { src: eapTls, title: 'Propriedades de EAP-TLS', alt: 'Propriedades de EAP-TLS', publisher: 'Microsoft',
    source: 'https://learn.microsoft.com/en-us/windows-server/networking/technologies/extensible-authentication-protocol/configure-eap-profiles' },
  securityHome: { src: securityHome, title: 'Proteção contra vírus e ameaças', alt: 'Proteção contra vírus e ameaças', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/security/threat-malware-protection/virus-and-threat-protection-in-the-windows-security-app' },
  outlookToggle: { src: outlookToggle, title: 'Alternância para o novo Outlook no Outlook clássico', alt: 'Alternância para o novo Outlook no Outlook clássico', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/outlook/getstarted/getting-started-with-the-new-outlook-for-windows' },
  outlookAccount: { src: outlookAccount, title: 'Adicionar conta no novo Outlook', alt: 'Adicionar conta no novo Outlook', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/outlook/getstarted/getting-started-with-the-new-outlook-for-windows' },
  intuneSettings: { src: intuneSettings, title: 'Portal da Empresa · Configurações', alt: 'Portal da Empresa · Configurações', publisher: 'Microsoft',
    source: 'https://learn.microsoft.com/en-us/intune/user-help/device-actions/sync-device-windows' },
  intuneSync: { src: intuneSync, title: 'Portal da Empresa · Sincronizar', alt: 'Portal da Empresa · Sincronizar', publisher: 'Microsoft',
    source: 'https://learn.microsoft.com/en-us/intune/user-help/device-actions/sync-device-windows' },
  outlookDisconnect: { src: outlookDisconnect, title: 'Outlook clássico · Desconectado', alt: 'Outlook clássico · Desconectado', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/outlook/getstarted/how-to-work-offline-in-outlook-for-windows' },
  outlookOffline: { src: outlookOffline, title: 'Outlook clássico · Trabalhar Offline', alt: 'Outlook clássico · Trabalhar Offline', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/outlook/getstarted/how-to-work-offline-in-outlook-for-windows' },
  onedriveShare: { src: onedriveShare, title: 'OneDrive · Configuração do link de compartilhamento', alt: 'OneDrive · Configuração do link de compartilhamento', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/en-us/onedrive/share-files-and-folders-in-microsoft-onedrive?wt.mc_id=otc_onedrive' },
  stop: { src: stop, title: 'Erro de parada do Windows 11', alt: 'Erro de parada do Windows 11', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/experience/performance-optimization/troubleshooting-windows-unexpected-restarts-and-stop-code-errors' },
  choose: { src: choose, title: 'Recuperação · escolha de uma opção', alt: 'Recuperação · escolha de uma opção', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/deployment/updates-lifecycle/how-to-uninstall-a-windows-update' },
  troubleshoot: { src: troubleshoot, title: 'Recuperação · solução de problemas', alt: 'Recuperação · solução de problemas', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/deployment/updates-lifecycle/how-to-uninstall-a-windows-update' },
  advanced: { src: advanced, title: 'Recuperação · opções avançadas', alt: 'Recuperação · opções avançadas', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/deployment/updates-lifecycle/how-to-uninstall-a-windows-update' },
  vpn: { src: vpn, title: 'VPN nas configurações rápidas', alt: 'VPN nas configurações rápidas', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/connect-to-a-vpn-in-windows' },
  diskAlert: { src: diskAlert, title: 'Alerta crítico de armazenamento', alt: 'Alerta crítico de armazenamento', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/experience/storage-filemanagement/what-to-do-about-a-critical-warning-for-a-storage-device' },
  drive: { src: drive, title: 'Integridade da unidade', alt: 'Integridade da unidade', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/experience/storage-filemanagement/what-to-do-about-a-critical-warning-for-a-storage-device' },
  share: { src: share, title: 'Propriedades de compartilhamento da impressora', alt: 'Propriedades de compartilhamento da impressora', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/hardware/printer/share-a-printer-as-a-network-printer' },
  map: { src: map, title: 'Mapear unidade de rede no Explorador', alt: 'Mapear unidade de rede no Explorador', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/file-sharing-over-a-network-in-windows' },
  discovery: { src: discovery, title: 'Aviso de descoberta de rede', alt: 'Aviso de descoberta de rede', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/file-sharing-over-a-network-in-windows' },
  display: { src: display, title: 'Adaptadores de vídeo no Gerenciador de Dispositivos', alt: 'Adaptadores de vídeo no Gerenciador de Dispositivos', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/hardware/display-graphics/troubleshoot-external-monitor-connections-in-windows' },
  startup: { src: startup, title: 'Configurações de Inicialização', alt: 'Configurações de Inicialização', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/experience/startup-boot/windows-startup-settings' },
  wifi: { src: wifi, title: 'Lista de redes Wi-Fi nas configurações rápidas', alt: 'Lista de redes Wi-Fi nas configurações rápidas', publisher: 'Microsoft',
    source: 'https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/connect-to-a-wi-fi-network-in-windows' },
  nps: { src: nps, title: 'Evento 6273 no servidor NPS', alt: 'Evento 6273 no servidor NPS', publisher: 'Microsoft',
    source: 'https://learn.microsoft.com/ro-ro/troubleshoot/windows-client/networking/802-1x-authentication-issues-troubleshooting' },
  wlan: { src: wlan, title: 'Log de eventos de rede sem fio', alt: 'Log de eventos de rede sem fio', publisher: 'Microsoft',
    source: 'https://learn.microsoft.com/ro-ro/troubleshoot/windows-client/networking/802-1x-authentication-issues-troubleshooting' },
  cert: { src: cert, title: 'Log de diagnóstico CAPI2', alt: 'Log de diagnóstico CAPI2', publisher: 'Microsoft',
    source: 'https://learn.microsoft.com/ro-ro/troubleshoot/windows-client/networking/802-1x-authentication-issues-troubleshooting' },
  headers: { src: headers, title: 'Cabeçalhos de uma requisição no Microsoft Edge', alt: 'Cabeçalhos de uma requisição no Microsoft Edge', publisher: 'Microsoft',
    source: 'https://learn.microsoft.com/en-us/microsoft-edge/devtools-guide-chromium/network/?source=recommendations' },
  timing: { src: timing, title: 'Tempos da requisição no Microsoft Edge', alt: 'Tempos da requisição no Microsoft Edge', publisher: 'Microsoft',
    source: 'https://learn.microsoft.com/en-us/microsoft-edge/devtools-guide-chromium/network/?source=recommendations' },
} as const

export type SupportId = keyof typeof support
