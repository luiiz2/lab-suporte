import type { OfficialGuide } from './official'
import printers from '../assets/windows11/printers.webp'
import printerDetails from '../assets/windows11/printerDetails.webp'
import microphone from '../assets/windows11/microphone.webp'
import camera from '../assets/windows11/camera.webp'
import apps from '../assets/windows11/apps.webp'
import sound from '../assets/windows11/sound.webp'
import proxy from '../assets/windows11/proxy.webp'
import touchpad from '../assets/windows11/touchpad.webp'
import clock from '../assets/windows11/clock.webp'
import language from '../assets/windows11/language.webp'
import activation from '../assets/windows11/activation.webp'
import work from '../assets/windows11/work.webp'
import clipboard from '../assets/windows11/clipboard.webp'
import contrast from '../assets/windows11/contrast.webp'
import sticky from '../assets/windows11/sticky.webp'
import magnifier from '../assets/windows11/magnifier.webp'
import signin from '../assets/windows11/signin.webp'
import credential from '../assets/windows11/credential.webp'
import taskmanager from '../assets/windows11/taskmanager.webp'
import search from '../assets/windows11/search.webp'
import installed from '../assets/windows11/installed.webp'

// Capturas do Windows 11 em português. As regras só correspondem a ações
// que a imagem ajuda a localizar. Conteúdo do equipamento foi excluído do recorte.
type WindowScreen = Pick<OfficialGuide, 'src' | 'title' | 'tabLabel' | 'alt' | 'source'> & {
  pattern: RegExp
  note?: string
}

const windowsScreenCatalog = {
  printerDetails: { pattern: /abra a fila (?:de impressão|da impressora)|abrir (?:a )?fila de impressão|preferências de impressão|imprimir página de teste(?!\s+(?:diretamente\s+)?(?:pelo|no)\s+painel)/i, src: printerDetails,
    title: "Impressora selecionada",
    tabLabel: "Fila e teste",
    alt: "Impressora Microsoft Print to PDF com status Ocioso e os botões Abrir fila de impressão, Imprimir página de teste e Preferências de impressão.",
    source: "https://support.microsoft.com/pt-br/windows/hardware/printer/view-a-printer-s-print-queue-in-windows",
    note: "A impressora virtual mostra onde ficam os controles. Selecione a impressora do atendimento.",
  },
  printers: { pattern: /impressoras e scanners/i, src: printers,
    title: "Impressoras e scanners",
    tabLabel: "Impressoras",
    alt: "Lista de impressoras e botão Adicionar dispositivo.",
    source: "https://support.microsoft.com/pt-br/windows/hardware/printer/add-or-install-a-printer-in-windows",
  },
  microphone: { pattern: /privacidade.{0,90}microfone|acesso (?:ao|do) microfone|permissões (?:do|de) microfone/i, src: microphone,
    title: "Permissões do microfone",
    tabLabel: "Microfone",
    alt: "Privacidade e segurança › Microfone com os controles Acesso do microfone e Permitir que os aplicativos acessem o microfone.",
    source: "https://support.microsoft.com/pt-br/windows/privacy/turn-on-app-permissions-for-your-microphone-in-windows",
  },
  camera: { pattern: /privacidade.{0,110}câmera|acesso à câmera|permissões da câmera/i, src: camera,
    title: "Permissões da câmera",
    tabLabel: "Câmera",
    alt: "Privacidade e segurança › Câmera com os controles Acesso à Câmera e Permitir que os aplicativos acessem a câmera.",
    source: "https://support.microsoft.com/pt-br/windows/privacy/manage-app-permissions-for-a-camera-in-windows",
  },
  apps: { pattern: /aplicativos padrão/i, src: apps,
    title: "Aplicativos padrão",
    tabLabel: "Apps padrão",
    alt: "Aplicativos › Aplicativos padrão. O campo de pesquisa recebe a extensão do arquivo ou o tipo de link.",
    source: "https://support.microsoft.com/pt-br/windows/apps/change-default-apps-in-windows",
  },
  sound: { pattern: /sistema\s*›\s*som/i, src: sound,
    title: "Sistema › Som",
    tabLabel: "Som",
    alt: "Configurações de Som com as seções Saída e Entrada e controles de volume.",
    source: "https://support.microsoft.com/pt-br/windows/hardware/drivers/how-to-set-up-and-test-microphones-in-windows",
  },
  proxy: { pattern: /rede e internet\s*›\s*proxy/i, src: proxy,
    title: "Rede e Internet › Proxy",
    tabLabel: "Proxy",
    alt: "Configuração automática do proxy, script de instalação e servidor proxy manual.",
    source: "https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/use-a-proxy-server-in-windows",
  },
  touchpad: { pattern: /bluetooth e dispositivos\s*›\s*touchpad/i, src: touchpad,
    title: "Bluetooth e dispositivos › Touchpad",
    tabLabel: "Touchpad",
    alt: "Botão do Touchpad e opções de gestos e interação.",
    source: "https://support.microsoft.com/pt-br/windows/hardware/input-devices/touch-gestures-for-windows",
  },
  clock: { pattern: /hora e idioma\s*›\s*data e hora/i, src: clock,
    title: "Hora e idioma › Data e hora",
    tabLabel: "Data e hora",
    alt: "Controles para definir automaticamente horário e fuso horário e escolher o fuso.",
    source: "https://support.microsoft.com/pt-br/windows/experience/personalization/set-time-date-and-time-zone-settings-in-windows",
  },
  language: { pattern: /hora e idioma\s*›\s*idioma e região/i, src: language,
    title: "Hora e idioma › Idioma e região",
    tabLabel: "Idioma e região",
    alt: "Idiomas preferidos com o menu de três pontos ao lado de Português (Brasil).",
    source: "https://support.microsoft.com/pt-br/windows/hardware/input-devices/manage-the-language-and-keyboard-input-layout-settings-in-windows",
  },
  activation: { pattern: /sistema\s*›\s*ativação/i, src: activation,
    title: "Sistema › Ativação",
    tabLabel: "Ativação",
    alt: "Edição Windows 11 Pro e linha Estado da ativação.",
    source: "https://support.microsoft.com/pt-br/windows/activation/activate-windows",
  },
  work: { pattern: /acessar trabalho ou escola/i, src: work,
    title: "Contas › Acessar trabalho ou escola",
    tabLabel: "Conta corporativa",
    alt: "Tela Acessar trabalho ou escola com o botão Conectar para uma conta de trabalho ou de estudante.",
    source: "https://learn.microsoft.com/en-us/azure/active-directory/user-help/device-management-azuread-joined-devices-setup",
    note: "A estação da captura não tem vínculo corporativo. Estações gerenciadas podem exibir ações adicionais.",
  },
  clipboard: { pattern: /sistema\s*›\s*área de transferência|limpar dados da área de transferência/i, src: clipboard,
    title: "Sistema › Área de Transferência",
    tabLabel: "Área de Transferência",
    alt: "Controles do histórico e botão Limpar em Limpar dados da área de transferência.",
    source: "https://support.microsoft.com/pt-br/windows/apps/using-the-clipboard",
  },
  contrast: { pattern: /temas de contraste/i, src: contrast,
    title: "Acessibilidade › Temas de contraste",
    tabLabel: "Contraste",
    alt: "Seletor de temas de contraste definido como Nenhum e botão Aplicar.",
    source: "https://support.microsoft.com/pt-br/accessibility/windows/change-color-contrast-in-windows",
  },
  sticky: { pattern: /teclas de aderência|acessibilidade\s*›\s*teclado/i, src: sticky,
    title: "Acessibilidade › Teclado",
    tabLabel: "Teclado",
    alt: "Controles das Teclas de aderência, de filtro e de alternância.",
    source: "https://support.microsoft.com/pt-br/accessibility/windows/windows-keyboard-shortcuts-for-accessibility",
  },
  magnifier: { pattern: /acessibilidade\s*›\s*lupa|Windows\s*\+\s*Esc.{0,50}lupa|lupa.{0,70}Windows\s*\+\s*Esc/i, src: magnifier,
    title: "Acessibilidade › Lupa",
    tabLabel: "Lupa",
    alt: "Controle Lupa e atalhos para ligar o recurso e encerrá-lo com Windows + Esc.",
    source: "https://support.microsoft.com/pt-br/accessibility/windows/windows-keyboard-shortcuts-for-accessibility",
  },
  signin: { pattern: /contas\s*›\s*opções de entrada/i, src: signin,
    title: "Contas › Opções de entrada",
    tabLabel: "Opções de entrada",
    alt: "Opções de entrada com reconhecimento facial, impressão digital, PIN, chave de segurança e senha.",
    source: "https://support.microsoft.com/pt-br/windows/security/configure-windows-hello",
  },
  search: { pattern: /privacidade e segurança.{0,70}(?:pesquisar|indexação)/i, src: search,
    title: 'Privacidade e segurança › Pesquisar', tabLabel: 'Pesquisa',
    alt: 'Página Pesquisar no Windows 11 com o status de indexação.',
    source: 'https://learn.microsoft.com/pt-br/troubleshoot/windows-client/shell-experience/fix-problems-in-windows-search',
  },
  installed: { pattern: /aplicativos instalados/i, src: installed,
    title: 'Aplicativos instalados', tabLabel: 'Apps instalados',
    alt: 'Página Aplicativos instalados com campo de pesquisa e filtros.',
    source: 'https://support.microsoft.com/pt-br/windows/apps/repair-apps-and-programs-in-windows',
  },
  credential: { pattern: /credenciais do windows|Microsoft\.CredentialManager/i, src: credential,
    title: 'Gerenciador de Credenciais', tabLabel: 'Credenciais',
    alt: 'Gerenciar suas credenciais, com as abas Credenciais da Web e Credenciais do Windows.',
    source: 'https://support.microsoft.com/pt-br/windows/security/credential-manager-in-windows',
  },
  taskmanager: { pattern: /gerenciador de tarefas.{0,65}(?:processos|ctrl\s*\+\s*shift\s*\+\s*esc)|ctrl\s*\+\s*shift\s*\+\s*esc\s+para abrir o gerenciador de tarefas|Windows Explorer.{0,90}reiniciar/i, src: taskmanager,
    title: 'Gerenciador de Tarefas › Processos', tabLabel: 'Processos',
    alt: 'Aba Processos do Gerenciador de Tarefas com Windows Explorer e as colunas CPU, Memória, Disco e Rede.',
    source: 'https://learn.microsoft.com/pt-br/troubleshoot/windows-server/support-tools/support-tools-task-manager',
  },
} satisfies Record<string, WindowScreen>

export type WindowsScreenKey = keyof typeof windowsScreenCatalog

const windowsScreens: WindowScreen[] = Object.values(windowsScreenCatalog)

function toOfficialGuide({ pattern: _pattern, note, ...guide }: WindowScreen): OfficialGuide {
  return {
    ...guide,
    caption: ['Captura do Windows 11 em português.', note].filter(Boolean).join(' '),
    sourceLabel: 'Documentação oficial',
    points: [],
  }
}

export function windowsReferenceByKey(key: WindowsScreenKey): OfficialGuide {
  return toOfficialGuide(windowsScreenCatalog[key])
}

export function windowsReferences(text: string): OfficialGuide[] {
  return windowsScreens.filter(({ pattern }) => pattern.test(text)).map(toOfficialGuide)
}
