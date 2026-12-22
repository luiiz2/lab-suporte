import { diagramReference, securePrintReaderReference } from './diagramReferences'
import { windowsReferences } from './windowsScreens'
import { referencesForStep, supportReference, visualReference, type OfficialGuide } from './official'
import { stepImageIds, type StepImageProps } from './stepImages'
import type { VisualId } from './types'
import type { SupportId } from './support'

export type StepReferenceProps = StepImageProps & { previousSource?: string }

// A fonte só ajuda quando a tela corresponde à ação descrita.
const screenTopics: Partial<Record<VisualId, RegExp>> = {
  'n2-ad-kerberos': /4740|Caller Computer Name/i,
  'n2-intune-compliance': /verificar acesso|check access|requisitos? (?:de conformidade|pendentes?)/i,
  'n2-m365-ndr': /ndr|devolução|não entrega|mensagem devolvida/i,
  'win-activation': /sistema\s*›\s*ativação|ativação do windows|slmgr|\bkms\b|licença do windows/i,
  'win-bitlocker': /id da chave|id de recuperação|tela (?:azul pedindo chave|de recuperação do bitlocker)/i,
  'win-bluetooth': /configurações rápidas|Windows\s*\+\s*A|desligue e ligue o bluetooth/i,
  'win-bsod': /código (?:de parada|de tela azul)|Tela Azul da Morte|stop code|BugCheck\s+1001/i,
  'win-credman': /gerenciador de credenciais|credenciais (?:do windows|salvas|antigas)|cmdkey|cofre/i,
  'win-datetime': /hora e idioma\s*›\s*data e hora|definir hor.rio automaticamente|w32tm|sincroniz.{0,25}(?:hora|relógio).{0,25}(?:windows|domínio|ntp)|relógio do (?:windows|sistema|computador)/i,
  'win-defender': /histórico de proteção/i,
  'win-devmgmt': /atualizar (?:o )?driver/i,
  'win-explorer': /explorador|Windows\s*\+\s*E|Este Computador|%localappdata%|C:\\Users/i,
  'win-hello-pin': /opções de entrada/i,
  'win-keyboard-lang': /idioma|teclado|abnt|layout|win\s*\+\s*espaço|alt\s*\+\s*shift|\beng\b/i,
  'win-onedrive-tray': /sincronização e backup|configurações do onedrive|backup de pastas/i,
  'win-onedrive-web': /compartilhar|configurações (?:do|de) link/i,
  'win-outlook-office': /trabalh(?:ar|ando) offline|enviar\/receber/i,
  'win-printer-queue': /fila (?:de impressão|da impressora)|preferências de impressão|página de teste(?!\s+(?:diretamente\s+)?(?:pelo|no)\s+painel)|porta (?:tcp|wsd|ip)|\bspooler\b|status.{0,20}offline/i,
  'win-privacy-cam': /câmera|webcam|microfone|privacidade/i,
  'win-proxy': /\bproxy\b|winhttp|\bpac\b/i,
  'win-sound': /mixer de volume/i,
  'win-storage-clean': /armazenamento|arquivos temporários/i,
  'win-taskbar': /configurações rápidas|Windows\s*\+\s*A|modo avião/i,
  'win-taskmgr': /desempenho|atividade do disco|uso (?:de|da) (?:CPU|RAM|memória)/i,
  'win-teams-devices': /tela (?:antes|pré)|antes (?:de entrar|da reunião)|ingressar (?:na|em) reunião/i,
  'win-uac': /uac|controle de conta|publicador/i,
  'win-vpn': /rede e internet\s*›\s*vpn|configurações\s*›\s*vpn/i,
  'win-winre': /opções avançadas|reparo de inicialização|winre/i,
  'win-update': /(?:configurações|windows\s*\+\s*i).{0,35}windows update|verificar (?:se há )?atualizações|histórico de atualizações|pausar atualizações|ms-settings:windowsupdate/i,
  'win-display-settings': /(?:sistema\s*›\s*tela\s*›\s*brilho|alterar o brilho com base no conteúdo|ajuste (?:o )?brilho|luz noturna)/i,
}

const commandTopics: Partial<Record<VisualId, RegExp>> = {
  'cmd-ipconfig': /\bipconfig\s+\/all\b/i,
  'cmd-ipconfig-basic': /\bipconfig\b(?!\s*\/)/i,
  'cmd-nslookup': /\bnslookup\b/i,
  'cmd-wlan': /\bnetsh\s+wlan\s+show\s+interfaces\b/i,
}

const hardwareTopics: Partial<Record<VisualId, RegExp>> = {
  'hw-printer-sensors-rollers': /\bfusor\b|\broletes?\b|percurso (?:do papel|da folha)|parte traseira da impressora/i,
  'hw-laptop-keys': /\bfn\b|touchpad|caps\s*lock|num\s*lock|teclado|ctrl\s*\+\s*alt\s*\+\s*del|tecla\s+windows|win\s*\+\s*r|ctrl\s*\+\s*shift\s*\+\s*esc/i,
  'hw-safety-dock': /bateria|carregador|fonte|dock|tomada|energia|elétric|cabo de força|superaquec|incha|usb-c/i,
  'hw-audio-webcam': /webcam|câmera|headset|fone|microfone|\bp2\b|\bp3\b|trrs|trs|mouse|receptor usb|dongle|pilha|mudo/i,
}

const applicationScreens: [RegExp, SupportId][] = [
  [/rede e internet\s*›\s*vpn/i, 'vpnProfile'],
  [/outlook clássico.{0,60}novo outlook|clássico vs\.?\s*novo/i, 'outlookToggle'],
  [/arquivo\s*›\s*conta/i, 'officeAccount'],
  [/onedrive.{0,90}(?:aba conta|configurações\s*›\s*conta)/i, 'oneDriveAccount'],
  [/adicionar atalho (?:ao|para) (?:o )?onedrive/i, 'sharePointShortcut'],
  [/botão [“"]?sincronizar[”"]? (?:na|no) (?:biblioteca|sharepoint)/i, 'sharePointSync'],
  [/barra do apresentador|parar de compartilhar/i, 'teamsPresent'],
  [/botão direito.{0,40}(?:copiar|colar)/i, 'explorerMenu'],
  [/winscp.{0,135}(?:protocolo|porta)|(?:protocolo|porta).{0,135}winscp/i, 'winScpLogin'],
  [/evento (?:id )?3210.{0,25}netlogon/i, 'netlogon3210'],
  [/modo de exibição protegido/i, 'officeProtected'],
]

export function stepReferences(props: StepReferenceProps): OfficialGuide[] {
  if (!props.nodeId) return []
  const text = props.steps.join(' ')
  const windows = !props.flowId.startsWith('linux_') && props.flowId !== 'mac_corporativo'
  const guides = windows ? [...referencesForStep(props.flowId, props.nodeId), ...windowsReferences(text)] : []
  const cable = props.flowId === 'rede' && props.nodeId === 'cabo'
  if (windows) {
    for (const [topic, id] of applicationScreens) {
      if (topic.test(text)) guides.push(supportReference(id))
    }
  }
  if (windows && /microsoft edge|devtools|ferramentas do desenvolvedor/i.test(text)) {
    if (/cabeçalhos|headers/i.test(text)) guides.push(supportReference('headers'))
    if (/ttfb|timing|tempo de resposta/i.test(text)) guides.push(supportReference('timing'))
  }
  if (windows && props.steps.some((step) => /portal da empresa|company portal/i.test(step) && /sincroniz/i.test(step))) {
    guides.unshift(supportReference('intuneSync'), supportReference('intuneSettings'))
  }
  if (windows && /outlook/i.test(text) && /desconectado/i.test(text)) {
    guides.push(supportReference('outlookDisconnect'))
  }
  if (windows && !cable && props.steps.some((step) => /rede e internet\s*›\s*ethernet/i.test(step))) {
    guides.push(supportReference('ethernet'))
  }
  if (windows && props.steps.some((step) => /configurações rápidas|Windows\s*\+\s*A\b/i.test(step) && /wi-fi/i.test(step))) {
    guides.push(supportReference('wifi'))
  }
  if (windows && /não incomodar/i.test(text)) guides.push(supportReference('dnd'))
  if (windows && props.steps.some((step) => /sistema\s*›\s*energia e bateria/i.test(step))) guides.push(supportReference('batterySaver'))
  if (windows && /sistema\s*[›>]\s*recuperação|configurações.*sistema.*recuperação/i.test(text)) guides.push(supportReference('recoverySettings'))
  if (windows && /adaptadores de v.deo/i.test(text)) guides.push(supportReference('display'))
  if (windows && /descoberta de rede/i.test(text)) guides.push(supportReference('discovery'))
  if (windows && /wlan-autoconfig/i.test(text)) guides.push(supportReference('wlan'))
  if (windows && /integridade da unidade|integridade do disco/i.test(text)) guides.push(supportReference('drive'))
  if (windows && /windows.*\+/i.test(text) && /configurações rápidas/i.test(text) && /\bvpn\b/i.test(text)) {
    guides.push(supportReference('vpn'))
  }
  if (props.flowId === 'liberacao' && /^(start|cracha|leitor)$/.test(props.nodeId)) {
    guides.push(securePrintReaderReference)
  }
  const commandText = [props.command, text].join(' ')
  for (const id of stepImageIds(props)) {
    const topic = screenTopics[id]
    if (topic && (!windows || !topic.test(text))) continue
    const commandTopic = commandTopics[id]
    if (commandTopic && (!windows || !commandTopic.test(commandText))) continue
    if (id === 'cmd-ipconfig-renew' && !/^ipconfig\s+\/renew\b/i.test(props.command?.trim() ?? '')) continue
    const hardwareTopic = hardwareTopics[id]
    if (hardwareTopic && !hardwareTopic.test(text)) continue
    if (id === 'win-hello-pin' && guides.some((current) => current.title === 'Contas › Opções de entrada')) continue
    const guide = visualReference(id)
    if (guide?.source && !windows) continue
    if (guide && !guides.some((current) => current.src === guide.src)) guides.push(guide)
  }
  if (cable) guides.push(supportReference('ethernet'))

  if (guides.length === 0) {
    const diagram = diagramReference(props.flowId, props.nodeId)
    if (diagram) guides.push(diagram)
  }

  const unique = [...new Map(guides.map((guide) => [guide.src, guide])).values()]
  // Mude para outra referência da mesma etapa quando ela existir.
  if (unique[0]?.src === props.previousSource && unique.length > 1) {
    const [first, ...others] = unique
    if (first) return [...others, first]
  }
  return unique
}
