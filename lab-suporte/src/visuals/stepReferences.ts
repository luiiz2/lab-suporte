import { diagramReference, securePrintReaderReference } from './diagramReferences'
import { windowsReferences } from './windowsScreens'
import { networkPtBrGuide, referencesForStep, supportReference, visualReference, type OfficialGuide } from './official'
import { stepImageIds, type StepImageProps } from './stepImages'
import type { VisualId } from './types'
import type { SupportId } from './support'

export type StepReferenceProps = StepImageProps & { previousSource?: string }

// A fonte só ajuda quando a tela corresponde à ação descrita.
const screenTopics: Partial<Record<VisualId, RegExp>> = {
  'n2-ad-kerberos': /4740|Caller Computer Name/i,
  'n2-intune-compliance': /portal da empresa|company portal|verificar acesso/i,
  'n2-m365-ndr': /ndr|devolução|não entrega|mensagem devolvida/i,
  'win-bitlocker': /chave de recuperação|id da chave|tela de recuperação/i,
  'win-bluetooth': /configurações rápidas|Windows\s*\+\s*A|desligue e ligue o bluetooth/i,
  'win-bsod': /código de parada|tela azul|tela preta|stop code/i,
  'win-defender': /histórico de proteção/i,
  'win-devmgmt': /atualizar (?:o )?driver/i,
  'win-explorer': /explorador|Windows\s*\+\s*E|Este Computador/i,
  'win-hello-pin': /opções de entrada/i,
  'win-network': /wi-fi|sem fio|ethernet|rede e internet/i,
  'win-onedrive-tray': /sincronização e backup|configurações do onedrive|backup de pastas/i,
  'win-onedrive-web': /compartilhar|configurações (?:do|de) link/i,
  'win-outlook-office': /trabalh(?:ar|ando) offline|enviar\/receber/i,
  'win-sound': /mixer de volume/i,
  'win-storage-clean': /armazenamento|arquivos temporários/i,
  'win-taskbar': /configurações rápidas|Windows\s*\+\s*A|modo avião/i,
  'win-taskmgr': /desempenho|atividade do disco|uso (?:de|da) (?:CPU|RAM|memória)/i,
  'win-teams-devices': /tela (?:antes|pré)|antes (?:de entrar|da reunião)|ingressar (?:na|em) reunião/i,
  'win-uac': /uac|controle de conta|publicador/i,
  'win-vpn': /rede e internet.*vpn|configurações.*vpn/i,
  'win-winre': /opções avançadas|reparo de inicialização|winre/i,
  'win-update': /windows update|verificar atualizações/i,
  'win-display-settings': /brilho|luz noturna/i,
}

const applicationScreens: [RegExp, SupportId][] = [
  [/rede e internet\s*›\s*vpn/i, 'vpnSettings'],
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
  if (windows) {
    for (const [topic, id] of applicationScreens) {
      if (topic.test(text)) guides.push(supportReference(id))
    }
  }
  if (windows && /microsoft edge|devtools|ferramentas do desenvolvedor/i.test(text)) {
    if (/cabeçalhos|headers/i.test(text)) guides.push(supportReference('headers'))
    if (/ttfb|timing|tempo de resposta/i.test(text)) guides.push(supportReference('timing'))
  }
  if (windows && /portal da empresa|company portal/i.test(text) && /sincroniz/i.test(text)) {
    guides.push(supportReference('intuneSettings'), supportReference('intuneSync'))
  }
  if (windows && /arquivo.*conta|novo outlook/i.test(text) && /adicionar.*conta/i.test(text)) {
    guides.push(supportReference('outlookAccount'))
  }
  if (windows && /outlook/i.test(text) && /desconectado/i.test(text)) {
    guides.push(supportReference('outlookDisconnect'))
  }
  if (windows && /ethernet/i.test(text) && /rede e internet/i.test(text)) {
    guides.push(/802\.1x|eap|autentica/i.test(text) ? supportReference('ethernet') : networkPtBrGuide)
  }
  if (windows && /não incomodar/i.test(text)) guides.push(supportReference('dnd'))
  if (windows && /economia de (?:energia|bateria)/i.test(text)) guides.push(supportReference('batterySaver'))
  if (windows && /sistema\s*[›>]\s*recuperação|configurações.*sistema.*recuperação/i.test(text)) guides.push(supportReference('recoverySettings'))
  if (windows && /adaptadores de v.deo/i.test(text)) guides.push(supportReference('display'))
  if (windows && /descoberta de rede/i.test(text)) guides.push(supportReference('discovery'))
  if (windows && /wlan-autoconfig/i.test(text)) guides.push(supportReference('wlan'))
  if (windows && /integridade da unidade|integridade do disco/i.test(text)) guides.push(supportReference('drive'))
  if (windows && /windows.*\+/i.test(text) && /configurações rápidas/i.test(text) && /\bvpn\b/i.test(text)) {
    guides.push(supportReference('vpn'))
  }
  for (const id of stepImageIds(props)) {
    const topic = screenTopics[id]
    if (topic && (!windows || !topic.test(text))) continue
    const guide = visualReference(id)
    if (guide && !guides.some((current) => current.src === guide.src)) guides.push(guide)
  }

  if (guides.length === 0) {
    const diagram = diagramReference(props.flowId, props.nodeId)
    if (diagram) guides.push(diagram)
    if (props.flowId === 'liberacao' && props.nodeId === 'start') guides.push(securePrintReaderReference)
  }

  const unique = [...new Map(guides.map((guide) => [guide.src, guide])).values()]
  // Mude para outra referência da mesma etapa quando ela existir.
  if (unique[0]?.src === props.previousSource && unique.length > 1) {
    const [first, ...others] = unique
    return [...others, first]
  }
  return unique
}
