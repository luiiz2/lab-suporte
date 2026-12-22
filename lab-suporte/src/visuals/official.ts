import type { VisualId } from './types'
import { hardwareReferences } from './hardware'
import { support, type SupportId } from './support'
import { windowsReferenceByKey, type WindowsScreenKey } from './windowsScreens'

import n2AdKerberos from '../assets/official/n2-ad-kerberos.webp'
import n2IntuneCompliance from '../assets/official/n2-intune-compliance.webp'
import n2M365Ndr from '../assets/official/n2-m365-ndr.webp'
import winBitlocker from '../assets/official/win-bitlocker.webp'
import winBluetooth from '../assets/official/win-bluetooth.webp'
import winDefender from '../assets/official/win-defender.webp'
import winDevmgmt from '../assets/official/win-devmgmt.webp'
import winExplorer from '../assets/official/win-explorer.webp'
import winHelloPin from '../assets/official/win-hello-pin.webp'
import winOnedriveTray from '../assets/official/win-onedrive-tray.webp'
import winSound from '../assets/official/win-sound.webp'
import winStorageClean from '../assets/official/win-storage-clean.webp'
import winTaskbar from '../assets/official/win-taskbar.webp'
import winTaskmgr from '../assets/official/win-taskmgr.webp'
import winTeamsDevices from '../assets/official/win-teams-devices.webp'
import winUac from '../assets/official/win-uac.webp'
import cmdIpconfigDidactic from '../assets/visuals/cmd-ipconfig.webp'
import cmdIpconfigBasicDidactic from '../assets/visuals/cmd-ipconfig-basic.webp'
import cmdIpconfigRenewDidactic from '../assets/visuals/cmd-ipconfig-renew.webp'
import cmdNslookupDidactic from '../assets/visuals/cmd-nslookup.webp'
import cmdWlanDidactic from '../assets/visuals/cmd-wlan.webp'

export type OfficialGuide = {
  src: string
  title: string
  alt: string
  caption: string
  points: string[]
  source?: string
  sourceLabel?: string
  tabLabel?: string
}

const officialCaption = (publisher = 'Microsoft') =>
  `Captura oficial · ${publisher}. Telas e rótulos podem variar conforme versão e idioma.`

const item = (src: string, title: string, alt: string, source: string): OfficialGuide => ({
  src,
  title,
  alt,
  source,
  caption: officialCaption('Microsoft'),
  points: [],
})

export const officialByVisual: Partial<Record<VisualId, OfficialGuide>> = {
  'n2-ad-kerberos': item(
    n2AdKerberos,
    'Evento 4740 de bloqueio de conta no Active Directory',
    'Captura oficial Microsoft do Visualizador de Eventos exibindo o Evento 4740 com Caller Computer Name',
    'https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4740',
  ),
  'n2-intune-compliance': item(
    n2IntuneCompliance,
    'Portal da Empresa (Microsoft Intune)',
    'Captura oficial Microsoft do Portal da Empresa destacando o botão Check access e última sincronização',
    'https://learn.microsoft.com/en-us/intune/user-help/device-actions/sync-device-windows',
  ),
  'n2-m365-ndr': item(
    n2M365Ndr,
    'Relatório de não entrega (NDR) no Microsoft 365',
    'Captura oficial Microsoft de um relatório de devolução NDR com causa, solução e detalhes técnicos',
    'https://learn.microsoft.com/en-us/exchange/mail-flow/non-delivery-reports-and-bounce-messages/non-delivery-reports-and-bounce-messages',
  ),
  'win-bitlocker': item(
    winBitlocker,
    'Tela de recuperação do BitLocker',
    'Captura oficial Microsoft da tela de recuperação do BitLocker exibindo o Recovery key ID',
    'https://support.microsoft.com/pt-br/windows/security/encryption/find-your-bitlocker-recovery-key',
  ),
  'win-bluetooth': item(
    winBluetooth,
    'Bluetooth nas Configurações Rápidas do Windows 11',
    'Captura oficial Microsoft das Configurações Rápidas do Windows 11 destacando o menu de Bluetooth',
    'https://support.microsoft.com/pt-br/windows/hardware/bluetooth/turn-bluetooth-on-or-off-in-windows',
  ),
  'win-defender': item(
    winDefender,
    'Segurança do Windows · Histórico de proteção',
    'Captura oficial Microsoft do aplicativo Segurança do Windows na tela Histórico de proteção',
    'https://support.microsoft.com/pt-br/windows/security/windows-security/protection-history-in-the-windows-security-app',
  ),
  'win-devmgmt': item(
    winDevmgmt,
    'Gerenciador de Dispositivos · Atualizar driver',
    'Captura oficial Microsoft do Gerenciador de Dispositivos com o menu de contexto Atualizar driver',
    'https://support.microsoft.com/pt-br/windows/hardware/drivers/update-drivers-through-device-manager-in-windows',
  ),
  'win-explorer': item(
    winExplorer,
    'Explorador de Arquivos do Windows 11',
    'Captura oficial Microsoft do Explorador de Arquivos do Windows 11 mostrando Acesso Rápido e Disco Local C:',
    'https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/file-sharing-over-a-network-in-windows',
  ),
  'win-hello-pin': item(
    winHelloPin,
    'Contas · Opções de entrada (Windows Hello)',
    'Captura oficial Microsoft das Opções de entrada do Windows 11 destacando reconhecimento facial, digital e PIN',
    'https://support.microsoft.com/pt-br/windows/security/configure-windows-hello',
  ),
  'win-onedrive-tray': item(
    winOnedriveTray,
    'Configurações do Microsoft OneDrive',
    'Captura oficial Microsoft das configurações do OneDrive em Sync and back up e uso de armazenamento',
    'https://support.microsoft.com/en-us/onedrive/how-to-access-onedrive-settings',
  ),
  'win-sound': item(
    winSound,
    'Sistema › Som › Mixer de volume (Windows 11)',
    'Captura oficial Microsoft do Mixer de volume do Windows 11 mostrando dispositivo de saída, entrada e volume por app',
    'https://support.microsoft.com/pt-br/windows/hardware/audio/fix-low-or-quiet-sound-in-windows',
  ),
  'win-storage-clean': item(
    winStorageClean,
    'Sistema › Armazenamento (Windows 11)',
    'Captura oficial Microsoft da tela de Armazenamento do Windows 11 exibindo Disco Local C: e Arquivos temporários',
    'https://support.microsoft.com/pt-br/windows/experience/storage-filemanagement/storage-settings-in-windows',
  ),
  'win-taskbar': item(
    winTaskbar,
    'Configurações Rápidas da Barra de Tarefas',
    'Captura oficial Microsoft das Configurações Rápidas do Windows 11 com Modo avião, volume e bateria',
    'https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/connect-to-a-wi-fi-network-in-windows',
  ),
  'win-taskmgr': item(
    winTaskmgr,
    'Gerenciador de Tarefas · Desempenho (Windows 11)',
    'Captura oficial Microsoft do Gerenciador de Tarefas do Windows 11 exibindo CPU, memória, disco e Wi-Fi',
    'https://learn.microsoft.com/en-us/troubleshoot/windows-server/support-tools/support-tools-task-manager',
  ),
  'win-teams-devices': item(
    winTeamsDevices,
    'Microsoft Teams · Dispositivos de áudio e câmera',
    'Captura oficial Microsoft da tela pré-reunião do Teams destacando Áudio do computador, microfone e câmera',
    'https://support.microsoft.com/pt-br/teams/calls-devices/manage-your-call-settings-in-microsoft-teams',
  ),
  'win-uac': item(
    winUac,
    'Controle de Conta de Usuário (UAC)',
    'Captura oficial Microsoft da janela de Controle de Conta de Usuário destacando o publicador verificado',
    'https://learn.microsoft.com/en-us/windows/security/identity-protection/user-account-control/how-user-account-control-works',
  ),
}

export const cmdIpconfigGuide: OfficialGuide = {
  src: cmdIpconfigDidactic,
  title: 'Prompt de Comando · Saída do ipconfig /all',
  alt: 'Ilustração didática do Prompt de Comando do Windows mostrando a saída do ipconfig /all com destaque para DHCP Habilitado, Endereço IPv4, Gateway Padrão e Servidores DNS.',
  caption: 'Ilustração didática · Exemplo fictício de saída do comando ipconfig no Prompt de Comando.',
  tabLabel: 'Exemplo ipconfig',
  points: [
    'DHCP Habilitado = Sim indica IP automático; Não indica IP fixo (não rode /renew sem autorização).',
    'Endereço IPv4 começando em 169.254.x.x (APIPA) indica falha ao receber IP do servidor DHCP.',
    'Gateway Padrão preenchido e Servidores DNS válidos confirmam a configuração de rede recebida.',
  ],
}

const cmdIpconfigBasicGuide: OfficialGuide = {
  src: cmdIpconfigBasicDidactic,
  title: 'Prompt de Comando · Saída do ipconfig',
  alt: 'Trecho fictício da saída de ipconfig mostrando Endereço IPv4, Máscara de Sub-rede e Gateway Padrão do adaptador Ethernet.',
  caption: 'Ilustração didática · Exemplo fictício da consulta básica de IP no Windows.',
  tabLabel: 'IPv4 e gateway',
  points: ['Leia o IPv4, a máscara e o gateway no bloco do adaptador que está em uso.'],
}

export const cmdIpconfigRenewGuide: OfficialGuide = {
  src: cmdIpconfigRenewDidactic,
  title: 'Prompt de Comando · Renovação DHCP por adaptador',
  alt: 'Exemplo fictício de ipconfig /renew "Ethernet" com as linhas Endereço IPv4 e Gateway Padrão do adaptador Ethernet.',
  caption: 'Ilustração didática · Trecho fictício da saída de ipconfig /renew para um adaptador.',
  tabLabel: 'Exemplo /renew',
  points: [
    'Use o nome exato do adaptador que tem DHCP habilitado.',
    'Compare o IPv4 e o gateway com a configuração esperada da rede. O IP pode permanecer o mesmo.',
    'Em atendimento remoto, combine antes um canal alternativo. A renovação pode interromper a sessão.',
  ],
}

export const cmdNslookupGuide: OfficialGuide = {
  src: cmdNslookupDidactic,
  title: 'Prompt de Comando · Consulta DNS com nslookup',
  alt: 'Ilustração didática do Prompt de Comando do Windows mostrando consultas nslookup com destaque para o primeiro bloco do servidor DNS, o bloco com Nome e IP resolvido e exemplo de erro Non-existent domain.',
  caption: 'Ilustração didática · Exemplo fictício de resolução de nomes com nslookup no Prompt de Comando.',
  tabLabel: 'Exemplo nslookup',
  points: [
    'O primeiro bloco (1) mostra apenas o servidor DNS consultado — não é o endereço do site ou sistema.',
    'O segundo bloco (2) exibe Nome e Address resolvidos confirmando que o DNS respondeu corretamente.',
    'Mensagens como Non-existent domain (3) indicam nome inexistente, digitação incorreta ou falha no DNS.',
  ],
}

const cmdWlanGuide: OfficialGuide = {
  src: cmdWlanDidactic,
  title: 'Prompt de Comando · Sinal e canal do Wi-Fi',
  alt: 'Trecho fictício da saída netsh wlan show interfaces, com o SSID, o canal, as taxas de recepção e transmissão e o sinal em porcentagem.',
  caption: 'Ilustração didática · Exemplo fictício de leitura da interface Wi-Fi no Windows.',
  tabLabel: 'Sinal e canal',
  points: ['Use o SSID, o canal e o percentual de sinal da interface ativa para comparar as medições.'],
}

const didacticByVisual: Partial<Record<VisualId, OfficialGuide>> = {
  'cmd-ipconfig': cmdIpconfigGuide,
  'cmd-ipconfig-basic': cmdIpconfigBasicGuide,
  'cmd-ipconfig-renew': cmdIpconfigRenewGuide,
  'cmd-nslookup': cmdNslookupGuide,
  'cmd-wlan': cmdWlanGuide,
}

const supportByVisual: Partial<Record<VisualId, SupportId>> = {
  'win-bsod': 'stop',
  'win-update': 'update',
  'win-display-settings': 'displayBrightness',
  'win-onedrive-web': 'onedriveShare',
  'win-outlook-office': 'outlookOffline',
  'win-outlook-toggle': 'outlookToggle',
  'win-vpn': 'vpnProfile',
  'win-winre': 'advanced',
}

const windowsByVisual: Partial<Record<VisualId, WindowsScreenKey>> = {
  'win-printer-queue': 'printerDetails',
  'win-credman': 'credential',
  'win-proxy': 'proxy',
  'win-datetime': 'clock',
  'win-activation': 'activation',
  'win-privacy-cam': 'camera',
  'win-keyboard-lang': 'language',
}

export const supportByStep: Partial<Record<string, SupportId | SupportId[]>> = {
  'bootloop.start': 'choose',
  'bootloop.winre': ['troubleshoot', 'advanced'],
  'n2_winre_boot.pos_update': 'advanced',
  'n2_winre_boot.desinstalar_update_winre': 'advanced',
  'n2_winre_boot.ponto_restauracao': ['advanced', 'startup'],
  'n2_winre_boot.restauracao_ou_safemode': ['startup', 'advanced'],
  'vpn.estado': 'vpnProfile',
  'senhaexp.start': 'vpnProfile',
  'pasta.mapa': 'map',
  'rede.wifi': 'wifi',
  'wifisinal.local': 'wifi',
  'disco.start': 'diskAlert',
  'disco.risco': 'diskAlert',
  'disco.uso': 'drive',
  'nac8021x.radius_switch': 'nps',
  'nac8021x.suplicante': ['ethernet', 'eapTls'],
  'nac8021x.cert_falha': ['cert', 'eapTls'],
  'n2_edr_conflito.start': 'securityHome',
  'caixa_compartilhada.adicao_manual_perfil': 'outlookSharedMailbox',
}

const tabLabels: Partial<Record<SupportId, string>> = {
  ethernet: 'Ethernet',
  wifi: 'Wi-Fi',
  nps: 'Evento NPS',
  eapTls: 'EAP-TLS',
  vpnProfile: 'Perfil VPN',
  intuneSettings: 'Configurações',
  intuneSync: 'Sincronizar',
  outlookToggle: 'Novo Outlook',
  outlookSharedMailbox: 'Caixa compartilhada',
  outlookOffline: 'Modo offline',
  startup: 'Inicialização',
  advanced: 'Opções avançadas',
  choose: 'Menu do WinRE',
  troubleshoot: 'Solução de problemas',
  headers: 'Cabeçalhos',
  timing: 'Tempos',
}

export function supportReference(id: SupportId): OfficialGuide {
  const guide = support[id]
  return { ...guide, tabLabel: tabLabels[id], caption: officialCaption(guide.publisher), points: [] }
}

export function visualReference(id: VisualId): OfficialGuide | undefined {
  const didactic = didacticByVisual[id]
  if (didactic) return didactic
  const supportId = supportByVisual[id]
  if (supportId) return supportReference(supportId)
  const windowsKey = windowsByVisual[id]
  if (windowsKey) return windowsReferenceByKey(windowsKey)
  const official = officialByVisual[id]
  if (official) return official
  const hardware = hardwareReferences[id]
  return hardware && {
    ...hardware,
    tabLabel: hardware.tabLabel ?? (id === 'hw-rj45-leds' ? 'Cabo RJ-45' : undefined),
    caption: 'Referência de hardware. Confira o manual do modelo.',
  }
}

export function referencesForStep(flowId: string, nodeId: string): OfficialGuide[] {
  const stepKey = flowId + '.' + nodeId
  if (stepKey === 'rede.start') return [supportReference('ethernet'), supportReference('wifi')]
  const ids = supportByStep[stepKey]
  if (!ids) return []
  return (Array.isArray(ids) ? ids : [ids]).map(supportReference)
}
