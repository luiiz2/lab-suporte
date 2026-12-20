import { useState } from 'react'
import VisualGuide from './VisualGuide'
import { stepImageIds, type StepImageProps } from './visuals/stepImages'
import type { VisualId } from './visuals/types'
import { illustration } from './visuals/illustrations'
import { officialVisual } from './visuals/official'
import './stepImages.css'

const labels: Record<VisualId, string> = {
  'win-taskbar': 'Menu rápido', 'win-network': 'Rede', 'win-taskmgr': 'Tarefas',
  'win-printer-queue': 'Fila', 'win-devmgmt': 'Dispositivos', 'win-eventvwr': 'Eventos',
  'win-sound': 'Som', 'win-project': 'Projetar', 'win-explorer': 'Explorador',
  'win-bitlocker': 'BitLocker', 'win-bsod': 'Tela azul', 'win-outlook-office': 'Office',
  'win-cert-proxy-profile': 'Alertas', 'cmd-ipconfig': 'IP e gateway',
  'cmd-ipconfig-renew': 'Renovação', 'cmd-netreset': 'Redefinição', 'cmd-ping': 'Ping',
  'cmd-nslookup': 'DNS', 'cmd-wlan': 'Sinal Wi-Fi', 'cmd-net-dsreg': 'Registro',
  'cmd-tnc': 'Porta TCP', 'cmd-services': 'Serviços', 'cmd-w32tm': 'Sincronia',
  'cmd-dism-sfc': 'DISM e SFC', 'cmd-gpupdate': 'Políticas', 'cmd-netuse': 'Unidades',
  'hw-ports': 'Conectores', 'hw-monitor-back': 'Monitor', 'hw-laptop-keys': 'Teclas',
  'hw-printer-body': 'Impressora', 'hw-safety-dock': 'Inspeção', 'hw-rj45-leds': 'Cabo RJ-45',
  'hw-pc-backpanel': 'Gabinete', 'hw-internal-parts': 'Componentes', 'hw-cooling-vents': 'Ventilação',
  'hw-audio-webcam': 'Fone e câmera', 'hw-printer-consumables': 'Suprimentos',
  'hw-video-connectors': 'Cabos de vídeo', 'hw-usb-power-ports': 'USB e energia',
  'hw-ram-modules': 'Memória', 'hw-storage-drives': 'HD e SSD', 'hw-motherboard-map': 'Placa-mãe',
  'hw-power-supply-cables': 'Fonte', 'hw-status-leds': 'Luzes', 'hw-network-physical': 'Conexões',
  'hw-laptop-bottom-ports': 'Notebook', 'hw-printer-sensors-rollers': 'Bandejas',
  'win-vpn': 'VPN', 'win-proxy': 'Proxy', 'win-wifi-mac': 'Perfil Wi-Fi',
  'win-captive-portal': 'Portal Wi-Fi', 'cmd-netadapter': 'Adaptador',
  'win-credman': 'Credenciais', 'win-rdp': 'Acesso remoto', 'win-uac': 'Permissões',
  'win-hello-pin': 'Windows Hello', 'win-activation': 'Ativação', 'win-temp-profile': 'Perfil',
  'win-defender': 'Proteção', 'win-services-spooler': 'Spooler', 'win-print-prefs': 'Impressão',
  'win-update': 'Atualizações', 'win-winre': 'Recuperação', 'win-startup': 'Inicialização',
  'win-datetime': 'Data e hora', 'win-storage-clean': 'Espaço livre', 'win-keyboard-lang': 'Teclado',
  'win-bluetooth': 'Bluetooth', 'win-privacy-cam': 'Privacidade', 'win-display-settings': 'Tela',
  'win-touchpad-power': 'Ajustes', 'win-teams-devices': 'Teams', 'win-onedrive-tray': 'OneDrive',
  'win-onedrive-web': 'Na web', 'win-browser-cache': 'Navegador',
  'n2-network-osi-vlan': 'Topologia', 'n2-infra-rack-switch': 'Rack', 'n2-ad-kerberos': 'Domínio',
  'n2-m365-ndr': 'Devolução', 'n2-intune-compliance': 'Intune', 'n2-vendor-bios-epsa': 'BIOS',
  'n2-macos-network': 'macOS', 'n2-resmon-minidump': 'Análise',
  'n2-linux-network': 'Rede Linux', 'n2-linux-systemd': 'Sistema Linux', 'n2-linux-cups-perm': 'CUPS e acesso',
}

export default function StepImages(props: StepImageProps) {
  const ids = stepImageIds(props)
  const diagram = illustration(props.flowId, props.nodeId)
  const [selected, select] = useState<VisualId | 'example' | 'official'>()
  const active =
    selected && selected !== 'example' && selected !== 'official' && ids.includes(selected)
      ? selected
      : ids[0]
  const official = officialVisual(props.flowId, props.nodeId, active)
  const showOfficial = !!(official && selected === 'official')
  const showExample = !!(diagram && !showOfficial && (!selected || selected === 'example'))
  if (!active) return null
  const custom = showOfficial ? official : showExample ? diagram : undefined
  return (
    <div className="step-images">
      <VisualGuide id={active} illustration={custom} compact controls={
        diagram || official || ids.length > 1 ? (
          <div role="group" aria-label="Imagens desta etapa" className="step-image-options">
            {diagram && <button type="button" aria-pressed={showExample} onClick={() => select('example')}>Exemplo</button>}
            {ids.map(id => (
              <button key={id} type="button" aria-pressed={!showExample && !showOfficial && id === active} onClick={() => select(id)}>
                {labels[id]}
              </button>
            ))}
            {official && <button type="button" aria-pressed={showOfficial} onClick={() => select('official')}>Oficial</button>}
          </div>
        ) : <span>{labels[active]}</span>
      } />
    </div>
  )
}
