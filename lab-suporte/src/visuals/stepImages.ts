import type { VisualId } from './types'

export type StepImageProps = {
  visual?: VisualId
  previousVisual?: VisualId
  steps: string[]
  command?: string
  flowId: string
  nodeId: string
}

// Pares de referências complementares. Evite sugerir comandos de alteração
// de estado apenas porque estão relacionados ao mesmo assunto.
const related: Partial<Record<VisualId, VisualId>> = {
  'cmd-wlan': 'win-network',
  'cmd-netadapter': 'win-network',
  'cmd-w32tm': 'win-datetime',
  'cmd-netuse': 'win-explorer',
  'cmd-netreset': 'win-network',
  'win-startup': 'win-taskmgr',
  'win-services-spooler': 'win-printer-queue',
  'win-print-prefs': 'win-printer-queue',
  'win-wifi-mac': 'win-network',
  'win-proxy': 'win-network',
  'win-captive-portal': 'win-taskbar',
  'win-vpn': 'n2-network-osi-vlan',
  'win-project': 'win-display-settings',
  'win-teams-devices': 'win-sound',
  'win-privacy-cam': 'hw-audio-webcam',
  'win-sound': 'win-taskbar',
  'win-onedrive-tray': 'win-onedrive-web',
  'win-onedrive-web': 'win-onedrive-tray',
  'win-keyboard-lang': 'hw-laptop-keys',
  'win-temp-profile': 'win-explorer',
  'win-bsod': 'n2-resmon-minidump',
  'hw-ports': 'hw-usb-power-ports',
  'hw-monitor-back': 'hw-video-connectors',
  'hw-video-connectors': 'hw-monitor-back',
  'hw-rj45-leds': 'hw-network-physical',
  'hw-network-physical': 'hw-rj45-leds',
  'hw-pc-backpanel': 'hw-ports',
  'hw-laptop-bottom-ports': 'hw-cooling-vents',
  'hw-cooling-vents': 'hw-laptop-bottom-ports',
  'hw-ram-modules': 'hw-motherboard-map',
  'hw-storage-drives': 'hw-internal-parts',
  'hw-internal-parts': 'hw-motherboard-map',
  'hw-printer-body': 'hw-printer-sensors-rollers',
  'hw-printer-consumables': 'hw-printer-body',
  'n2-resmon-minidump': 'win-eventvwr',
  'n2-infra-rack-switch': 'hw-network-physical',
  'n2-ad-kerberos': 'win-eventvwr',
}

const specific: Record<string, Partial<Record<VisualId, VisualId>>> = {
  rede: { 'win-network': 'win-taskbar' },
  lento: { 'win-taskmgr': 'n2-resmon-minidump' },
  ram: { 'win-eventvwr': 'hw-ram-modules' },
  disco: { 'win-eventvwr': 'hw-storage-drives', 'win-storage-clean': 'win-explorer' },
  login: { 'hw-laptop-keys': 'win-keyboard-lang' },
  pasta: { 'win-network': 'win-vpn' },
  driver: { 'win-devmgmt': 'hw-ports' },
  atualizacao: { 'win-update': 'win-eventvwr' },
  bluetooth: { 'win-bluetooth': 'win-devmgmt' },
  dock: { 'win-display-settings': 'win-project' },
  cofre: { 'win-credman': 'n2-ad-kerberos' },
  gpo: { 'cmd-gpupdate': 'n2-ad-kerberos' },
  contaoutro: { 'hw-laptop-keys': 'win-hello-pin' },
  explorer: { 'win-taskmgr': 'win-explorer' },
  c_cheio: { 'win-storage-clean': 'win-explorer' },
  touchpad: { 'win-touchpad-power': 'hw-laptop-keys' },
  tecladonote: { 'hw-laptop-keys': 'win-keyboard-lang' },
  usbc: { 'hw-usb-power-ports': 'hw-power-supply-cables' },
  biometria: { 'win-hello-pin': 'win-devmgmt' },
  pendrive: { 'win-explorer': 'hw-usb-power-ports' },
  video_trava: { 'win-taskmgr': 'n2-resmon-minidump' },
  calendario: { 'win-outlook-office': 'win-datetime' },
  apptrava: { 'win-eventvwr': 'n2-resmon-minidump', 'win-taskmgr': 'win-eventvwr' },
  latencia_jitter: { 'cmd-ping': 'n2-network-osi-vlan' },
  mtu_fragmentacao: { 'cmd-ping': 'n2-network-osi-vlan', 'cmd-tnc': 'win-proxy' },
  nobreak_rack: { 'cmd-ping': 'hw-network-physical', 'n2-infra-rack-switch': 'hw-status-leds' },
  replicacao_dc: { 'cmd-net-dsreg': 'n2-ad-kerberos' },
  exchange_ndr: { 'n2-m365-ndr': 'win-outlook-office' },
  n2_edr_conflito: { 'win-defender': 'win-eventvwr' },
  impressora: { 'cmd-services': 'win-services-spooler' },
  etiqueta: { 'hw-printer-body': 'hw-printer-body' },
  spooler: { 'cmd-services': 'win-services-spooler' },
  scanner: { 'hw-printer-body': 'hw-printer-consumables' },
  qualidade: { 'hw-printer-body': 'hw-printer-consumables' },
  som: { 'win-sound': 'hw-audio-webcam' },
  microfone: { 'hw-audio-webcam': 'win-sound', 'win-sound': 'win-privacy-cam' },
  webcam: { 'hw-audio-webcam': 'win-privacy-cam' },
  headset: { 'hw-audio-webcam': 'win-sound' },
  eco: { 'win-sound': 'win-teams-devices' },
  video: { 'win-project': 'hw-monitor-back' },
  calor: { 'hw-safety-dock': 'hw-cooling-vents' },
  energia: { 'hw-status-leds': 'hw-safety-dock' },
  ponto_rack: { 'cmd-netadapter': 'hw-network-physical' },
  switch_poe: { 'hw-status-leds': 'n2-infra-rack-switch' },
  telefonia_voip: { 'hw-rj45-leds': 'n2-infra-rack-switch' },
  vlan_segmento: { 'cmd-ipconfig': 'n2-network-osi-vlan' },
  vpn_avancada: { 'cmd-netadapter': 'win-vpn', 'cmd-ipconfig': 'n2-network-osi-vlan' },
  proxy_ssl: { 'win-cert-proxy-profile': 'win-proxy' },
  gpo_conflito: { 'cmd-gpupdate': 'n2-ad-kerberos' },
  kerberos_ntlm: { 'cmd-w32tm': 'n2-ad-kerberos' },
  bloqueio_recorrente: { 'win-eventvwr': 'n2-ad-kerberos' },
  linux_rede: { 'hw-rj45-leds': 'n2-linux-network', 'cmd-ping': 'n2-linux-network' },
  linux_impressao: { 'cmd-ping': 'n2-linux-network', 'hw-printer-body': 'n2-linux-cups-perm' },
  linux_disco: { 'hw-storage-drives': 'n2-linux-systemd' },
  n2_eventviewer: { 'win-eventvwr': 'n2-resmon-minidump' },
  n2_bsod_dump: { 'n2-resmon-minidump': 'win-bsod' },
}

const byNode: Record<string, VisualId> = {
  'rede.start': 'hw-rj45-leds',
  'rede.fisico': 'hw-network-physical',
  'impressora.teste': 'win-print-prefs',
  'impressora.programa': 'win-print-prefs',
  'bitlocker.usb': 'hw-usb-power-ports',
  'bitlocker.disco': 'hw-storage-drives',
  'onedrive.espaco': 'win-storage-clean',
  'certificado.token': 'win-devmgmt',
  'uac.catalogo': 'n2-intune-compliance',
  'uac.loja': 'n2-intune-compliance',
  'licencawin.kms': 'win-vpn',
  'relogio.fuso': 'win-taskbar',
  'bateria.desgaste': 'win-taskmgr',
  'webcam.conflito': 'win-privacy-cam',
  'webcam.driver': 'hw-audio-webcam',
  'excel.planilhaPesada': 'win-taskmgr',
  'anexo.grande': 'win-onedrive-web',
  'arquivoemuso.colega': 'win-explorer',
  'arquivoemuso.trava': 'cmd-netuse',
  'dns_corporativo.srv_ad': 'n2-ad-kerberos',
  'bloqueio_recorrente.limpar_cofre': 'n2-ad-kerberos',
  'caixa_compartilhada.ost_cache_compartilhada': 'win-explorer',
  'outlook_novo_classico.ost_perfil': 'win-explorer',
  'sharepoint_permissoes.sessao_conta_errada': 'win-onedrive-web',
  'linux_rede.dns_falha': 'n2-linux-systemd',
  'linux_servicos.ativo_externo': 'n2-linux-network',
  'linux_pacotes.repositorio_rede': 'n2-linux-network',
  'linux_disco.smb_nfs_ou_fisico': 'n2-linux-network',
  'linux_ssh_desktop.ssh_auth': 'n2-linux-cups-perm',
  'linux_ssh_desktop.audio_pipewire': 'n2-linux-systemd',
  'n2_migracao_perfil.completar_backup': 'win-onedrive-tray',
  'n2_edr_conflito.escalonar_soc_lote': 'win-defender',
}

const references: [RegExp, VisualId][] = [
  [/\bipconfig\s+\/all\b/i, 'cmd-ipconfig'],
  [/\bipconfig\b(?!\s*\/)/i, 'cmd-ipconfig-basic'],
  [/\bnslookup\b/i, 'cmd-nslookup'],
  [/\btest-netconnection\b/i, 'cmd-tnc'],
  [/\bget-netadapter\b/i, 'cmd-netadapter'],
  [/\bnetsh wlan show interfaces\b/i, 'cmd-wlan'],
  [/\bdevmgmt\.msc|gerenciador de dispositivos/i, 'win-devmgmt'],
  [/\beventvwr|visualizador de eventos/i, 'win-eventvwr'],
  [/\bresmon\b|minidump|monitor de recursos/i, 'n2-resmon-minidump'],
  [/gerenciador de tarefas|taskmgr/i, 'win-taskmgr'],
  [/\bspooler\b/i, 'win-services-spooler'],
  [/\bRJ-?45\b/i, 'hw-rj45-leds'],
  [/\bHDMI\b|DisplayPort|\bVGA\b/i, 'hw-video-connectors'],
  [/(?:porta|conector|cabo|carregador)\s+USB-[AC]|USB-[AC]\s+(?:com\s+s[ií]mbolo|s[oó]\s+dados|PD|v[ií]deo)/i, 'hw-usb-power-ports'],
  [/\bBluetooth\b/i, 'win-bluetooth'],
  [/\bBitLocker\b/i, 'win-bitlocker'],
  [/(?:configurações|windows\s*\+\s*i).{0,35}Windows Update|verificar (?:se há )?atualizações|histórico de atualizações/i, 'win-update'],
  [/\bWinRE\b/i, 'win-winre'],
  [/\bVLAN|802\.1X/i, 'n2-network-osi-vlan'],
  [/\bPoE\b|patch panel/i, 'n2-infra-rack-switch'],
  [/\bIntune\b/i, 'n2-intune-compliance'],
  [/\bKerberos\b/i, 'n2-ad-kerberos'],
  [/\bNDR\b/i, 'n2-m365-ndr'],
]

function candidates({ visual, flowId, nodeId, steps, command }: StepImageProps): VisualId[] {
  if (!visual) return []
  if (visual === 'cmd-ipconfig-renew') return [visual]
  const extra = byNode[flowId + '.' + nodeId] ?? specific[flowId]?.[visual]
  if (extra) return extra === visual ? [visual] : [visual, extra]
  // Não ilustrar comandos Unix com telas do Windows.
  if (!flowId.startsWith('linux_') && flowId !== 'mac_corporativo') {
    const text = [command, ...steps].join(' ')
    const match = references.find(([pattern, id]) => id !== visual && pattern.test(text))
    if (match) return [visual, match[1]]
  }
  const other = related[visual]
  return other ? [visual, other] : [visual]
}

export function stepImageIds(props: StepImageProps): VisualId[] {
  const ids = candidates(props)
  return ids.length > 1 && ids[0] === props.previousVisual ? ids.reverse() : ids
}
