import type { VisualId } from './types'
import { support, type SupportId } from './support'

import hwAudioWebcam from '../assets/official/hw-audio-webcam.webp'
import n2AdKerberos from '../assets/official/n2-ad-kerberos.webp'
import n2IntuneCompliance from '../assets/official/n2-intune-compliance.webp'
import n2M365Ndr from '../assets/official/n2-m365-ndr.webp'
import winBitlocker from '../assets/official/win-bitlocker.webp'
import winBluetooth from '../assets/official/win-bluetooth.webp'
import winBsod from '../assets/official/win-bsod.webp'
import winDefender from '../assets/official/win-defender.webp'
import winDevmgmt from '../assets/official/win-devmgmt.webp'
import winEventvwr from '../assets/official/win-eventvwr.webp'
import winExplorer from '../assets/official/win-explorer.webp'
import winHelloPin from '../assets/official/win-hello-pin.webp'
import winNetwork from '../assets/official/win-network.webp'
import winOnedriveTray from '../assets/official/win-onedrive-tray.webp'
import winOnedriveWeb from '../assets/official/win-onedrive-web.webp'
import winOutlookOffice from '../assets/official/win-outlook-office.webp'
import winPrivacyCam from '../assets/official/win-privacy-cam.webp'
import winSound from '../assets/official/win-sound.webp'
import winStorageClean from '../assets/official/win-storage-clean.webp'
import winTaskbar from '../assets/official/win-taskbar.webp'
import winTaskmgr from '../assets/official/win-taskmgr.webp'
import winTeamsDevices from '../assets/official/win-teams-devices.webp'
import winUac from '../assets/official/win-uac.webp'
import winVpn from '../assets/official/win-vpn.webp'
import winWinre from '../assets/official/win-winre.webp'

export type OfficialGuide = {
  src: string
  title: string
  alt: string
  caption: string
  points: string[]
}

const officialCaption = (publisher = 'Microsoft') =>
  `Captura oficial · ${publisher}. Telas e rótulos podem variar conforme versão e idioma.`

const item = (src: string, title: string, alt: string): OfficialGuide => ({
  src,
  title,
  alt,
  caption: officialCaption('Microsoft'),
  points: [],
})

export const officialByVisual: Partial<Record<VisualId, OfficialGuide>> = {
  'hw-audio-webcam': item(
    hwAudioWebcam,
    'Entradas de fone e microfone (Microsoft)',
    'Referência oficial Microsoft mostrando os conectores P2 de fone de ouvido e microfone',
  ),
  'n2-ad-kerberos': item(
    n2AdKerberos,
    'Evento 4740 de bloqueio de conta no Active Directory',
    'Captura oficial Microsoft do Visualizador de Eventos exibindo o Evento 4740 com Caller Computer Name',
  ),
  'n2-intune-compliance': item(
    n2IntuneCompliance,
    'Portal da Empresa (Microsoft Intune)',
    'Captura oficial Microsoft do Portal da Empresa destacando o botão Check access e última sincronização',
  ),
  'n2-m365-ndr': item(
    n2M365Ndr,
    'Relatório de não entrega (NDR) no Microsoft 365',
    'Captura oficial Microsoft de um relatório de devolução NDR com causa, solução e detalhes técnicos',
  ),
  'win-bitlocker': item(
    winBitlocker,
    'Tela de recuperação do BitLocker',
    'Captura oficial Microsoft da tela de recuperação do BitLocker exibindo o Recovery key ID',
  ),
  'win-bluetooth': item(
    winBluetooth,
    'Bluetooth nas Configurações Rápidas do Windows 11',
    'Captura oficial Microsoft das Configurações Rápidas do Windows 11 destacando o menu de Bluetooth',
  ),
  'win-bsod': item(
    winBsod,
    'Tela Azul com Código de Parada (BSOD)',
    'Captura oficial Microsoft da tela de erro com Stop code CRITICAL_PROCESS_DIED',
  ),
  'win-defender': item(
    winDefender,
    'Segurança do Windows · Histórico de proteção',
    'Captura oficial Microsoft do aplicativo Segurança do Windows na tela Histórico de proteção',
  ),
  'win-devmgmt': item(
    winDevmgmt,
    'Gerenciador de Dispositivos · Atualizar driver',
    'Captura oficial Microsoft do Gerenciador de Dispositivos com o menu de contexto Atualizar driver',
  ),
  'win-eventvwr': item(
    winEventvwr,
    'Visualizador de Eventos · Log do Sistema',
    'Captura oficial Microsoft do Visualizador de Eventos exibindo registros de erro e aviso no System Log',
  ),
  'win-explorer': item(
    winExplorer,
    'Explorador de Arquivos do Windows 11',
    'Captura oficial Microsoft do Explorador de Arquivos do Windows 11 mostrando Acesso Rápido e Disco Local C:',
  ),
  'win-hello-pin': item(
    winHelloPin,
    'Contas · Opções de entrada (Windows Hello)',
    'Captura oficial Microsoft das Opções de entrada do Windows 11 destacando reconhecimento facial, digital e PIN',
  ),
  'win-network': item(
    winNetwork,
    'Wi-Fi nas Configurações Rápidas do Windows 11',
    'Captura oficial Microsoft das Configurações Rápidas do Windows 11 destacando a lista de redes Wi-Fi',
  ),
  'win-onedrive-tray': item(
    winOnedriveTray,
    'Configurações do Microsoft OneDrive',
    'Captura oficial Microsoft das configurações do OneDrive em Sync and back up e uso de armazenamento',
  ),
  'win-onedrive-web': item(
    winOnedriveWeb,
    'Compartilhamento e permissões no Microsoft 365',
    'Captura oficial Microsoft da caixa Compartilhar exibindo destinatários e configurações de link',
  ),
  'win-outlook-office': item(
    winOutlookOffice,
    'Outlook · Botão Trabalhar Offline',
    'Captura oficial Microsoft da faixa Enviar/Receber do Outlook destacando o botão Trabalhar Offline',
  ),
  'win-privacy-cam': item(
    winPrivacyCam,
    'Privacidade · Permissões de microfone',
    'Captura oficial Microsoft das configurações de privacidade permitindo acesso de aplicativos ao microfone',
  ),
  'win-sound': item(
    winSound,
    'Sistema › Som › Mixer de volume (Windows 11)',
    'Captura oficial Microsoft do Mixer de volume do Windows 11 mostrando dispositivo de saída, entrada e volume por app',
  ),
  'win-storage-clean': item(
    winStorageClean,
    'Sistema › Armazenamento (Windows 11)',
    'Captura oficial Microsoft da tela de Armazenamento do Windows 11 exibindo Disco Local C: e Arquivos temporários',
  ),
  'win-taskbar': item(
    winTaskbar,
    'Configurações Rápidas da Barra de Tarefas',
    'Captura oficial Microsoft das Configurações Rápidas do Windows 11 com Modo avião, volume e bateria',
  ),
  'win-taskmgr': item(
    winTaskmgr,
    'Gerenciador de Tarefas · Desempenho (Windows 11)',
    'Captura oficial Microsoft do Gerenciador de Tarefas do Windows 11 exibindo CPU, memória, disco e Wi-Fi',
  ),
  'win-teams-devices': item(
    winTeamsDevices,
    'Microsoft Teams · Dispositivos de áudio e câmera',
    'Captura oficial Microsoft da tela pré-reunião do Teams destacando Áudio do computador, microfone e câmera',
  ),
  'win-uac': item(
    winUac,
    'Controle de Conta de Usuário (UAC)',
    'Captura oficial Microsoft da janela de Controle de Conta de Usuário destacando o publicador verificado',
  ),
  'win-vpn': item(
    winVpn,
    'Configurações de VPN no Windows',
    'Captura oficial Microsoft da tela de configurações de VPN com conexões configuradas e opções de roaming',
  ),
  'win-winre': item(
    winWinre,
    'WinRE · Opções avançadas de recuperação',
    'Captura oficial Microsoft da tela Opções avançadas do Ambiente de Recuperação do Windows',
  ),
}

export const supportByStep: Record<string, SupportId> = {
  'azul.start': 'stop',
  'n2_bsod_dump.start': 'stop',
  'bootloop.start': 'choose',
  'bootloop.winre': 'troubleshoot',
  'bootloop.reparo_seguro': 'troubleshoot',
  'n2_winre_boot.pos_update': 'advanced',
  'n2_winre_boot.desinstalar_update_winre': 'advanced',
  'bootloop.recuperacao': 'advanced',
  'n2_winre_boot.ponto_restauracao': 'startup',
  'n2_winre_boot.restauracao_ou_safemode': 'startup',
  'bootloop.ok': 'startup',
  'vpn.start': 'vpn',
  'vpn.falha': 'vpn',
  'roteamento.rota': 'vpn',
  'vpn_avancada.start': 'vpn',
  'disco.start': 'diskAlert',
  'disco.risco': 'diskAlert',
  'disco.livre': 'drive',
  'disco.uso': 'drive',
  'c_cheio.start': 'drive',
  'compartilhada.start': 'share',
  'compartilhada.todos': 'share',
  'compartilhada.local': 'share',
  'pasta.atalho': 'map',
  'pasta.mapa': 'map',
  'pasta.start': 'discovery',
  'pasta.rede': 'discovery',
  'redepublica.privada': 'discovery',
  'video.segundaTela': 'display',
  'video.projecao': 'display',
  'dock.start': 'display',
  'video_trava.app_gpu': 'display',
  'rede.start': 'wifi',
  'rede.wifi': 'wifi',
  'wifisinal.local': 'wifi',
  'rede.comparar': 'add',
  'macnac.start': 'add',
  'cativo.start': 'add',
  'nac8021x.radius_switch': 'nps',
  'macnac.seguranca': 'nps',
  'wifisinal.start': 'wlan',
  'wifisinal.cobertura': 'wlan',
  'wifi_corporativo.roaming_interferencia': 'wlan',
  'nac8021x.start': 'eap',
  'nac8021x.suplicante': 'eap',
  'macnac.nac': 'eap',
  'nac8021x.certificado': 'cert',
  'nac8021x.cert_falha': 'cert',
  'certificado_adcs.start': 'cert',
  'certificado_adcs.cadeia_aplicacao': 'cert',
  'certificado.tipo': 'cert',
  'proxy_ssl.start': 'headers',
  'proxy.start': 'headers',
  'sistema.start': 'headers',
  'sistema.outro': 'headers',
  'navegador.start': 'timing',
  'navegador.desempenho': 'timing',
  'instavel.site': 'timing',
  'latencia_jitter.servidor_app': 'timing',
}

export function officialVisual(
  flowId: string,
  nodeId: string,
  visualId?: VisualId,
): OfficialGuide | undefined {
  if (flowId.startsWith('linux_') || flowId === 'mac_corporativo') return undefined
  const supportKey = supportByStep[flowId + '.' + nodeId]
  if (supportKey) {
    const s = support[supportKey]
    return {
      src: s.src,
      title: s.title,
      alt: s.alt,
      caption: officialCaption(s.publisher),
      points: [],
    }
  }
  return visualId ? officialByVisual[visualId] : undefined
}
