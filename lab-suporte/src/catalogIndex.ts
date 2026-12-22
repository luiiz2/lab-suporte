// Gerado automaticamente por npm run sync:catalog — não editar manualmente.
import { normalize } from './tickets'
import type { Platform, Specialty, SupportTier } from './model'
import type { FlowIndexEntry } from './catalog/registry'

export type { FlowIndexEntry }

export type FlowSummary = {
  id: string
  title: string
  description: string
  keywords: string
  category?: number
  icon?: string
  tier?: SupportTier
  platform?: Platform
  specialty?: Specialty
}

export const flowSummaries: FlowSummary[] = [
  {
    "id": "rede",
    "title": "Sem internet",
    "description": "Wi-Fi, cabo de rede, IP, gateway e DNS.",
    "keywords": "gateway ip dhcp link ethernet navegador site roteador wifi wi-fi ping dns apipa internet rede sem acesso"
  },
  {
    "id": "impressora",
    "title": "Impressora não imprime",
    "description": "Fila travada, impressora offline, spooler ou erro no painel.",
    "keywords": "impressão papel toner spooler driver usb imprimir fila offline atolamento impressora"
  },
  {
    "id": "lento",
    "title": "Computador lento",
    "description": "Travamentos, demora para abrir programas, disco ou memória em 100%.",
    "keywords": "cpu ram hd ssd desempenho login programa windows travando lento gerenciador tarefas disco 100"
  },
  {
    "id": "login",
    "title": "Não consigo entrar",
    "description": "Senha recusada, conta bloqueada, teclado trocado ou acesso negado.",
    "keywords": "login usuário acesso senha expirada windows domínio conta bloqueio entrar autenticação mfa pin"
  },
  {
    "id": "email",
    "title": "E-mail e Outlook",
    "description": "Outlook travado, não sincroniza, caixa cheia ou erro de envio/recebimento.",
    "keywords": "email outlook anexos correio caixa sincronização e-mail receber enviar webmail ost pst"
  },
  {
    "id": "sistema",
    "title": "Sistema não abre",
    "description": "Site interno fora, erro no navegador ou aplicativo instalado travado.",
    "keywords": "software navegador programa interno site web erro tela branca aplicativo erp chrome edge"
  },
  {
    "id": "pasta",
    "title": "Pasta de rede",
    "description": "Unidade mapeada com X vermelho, caminho não encontrado ou acesso negado.",
    "keywords": "compartilhada arquivo servidor mapeamento acesso negado vpn pasta de rede smb unc unidade"
  },
  {
    "id": "video",
    "title": "Monitor sem imagem",
    "description": "Tela preta, aviso “Sem sinal”, cabo solto ou segundo monitor não aparece.",
    "keywords": "tela hdmi vga displayport projetor vídeo imagem monitor sem sinal segunda tela estender"
  },
  {
    "id": "energia",
    "title": "Computador não liga",
    "description": "Equipamento sem energia, sem luzes ou travado na tela inicial de boot.",
    "keywords": "pc boot notebook bateria desligado liga fonte carregador energia nao liga tela preta"
  },
  {
    "id": "som",
    "title": "Sem som",
    "description": "Headset, caixas de som ou áudio de reuniões sem sair som.",
    "keywords": "headset alto falante volume reunião teams áudio fone som mudo caixa"
  },
  {
    "id": "microfone",
    "title": "Microfone não funciona",
    "description": "Ninguém ouve a voz em reuniões no Teams, Meet ou Zoom.",
    "keywords": "teams meet headset áudio microfone reunião mudo voz chamada zoom entrada privacidade"
  },
  {
    "id": "usb",
    "title": "Teclado ou mouse",
    "description": "Teclas não digitam, cursor parado, falha na porta USB ou acessório sem fio.",
    "keywords": "periférico bluetooth pilha digitação cursor teclado mouse usb touchpad receptor sem fio"
  },
  {
    "id": "instavel",
    "title": "Internet lenta ou instável",
    "description": "Quedas, lentidão na rede e oscilação de sinal.",
    "keywords": "wifi wi-fi sinal intermitente lentidão conexão latência"
  },
  {
    "id": "ip",
    "title": "Conflito de IP e DHCP",
    "description": "Endereço duplicado na rede ou PC sem receber IP automático.",
    "keywords": "rede endereço ip duplicado apipa dhcp conflito gateway cabo"
  },
  {
    "id": "compartilhada",
    "title": "Impressora compartilhada",
    "description": "Fila publicada em servidor de impressão ou outro PC.",
    "keywords": "host servidor compartilhamento impressão rede spooler 0x0000011b"
  },
  {
    "id": "azul",
    "title": "Tela azul ou reinício inesperado",
    "description": "Código de parada (BSOD), driver com falha ou reinício súbito.",
    "keywords": "bsod stop code windows tela preta erro crítico reinicia"
  },
  {
    "id": "ram",
    "title": "Suspeita de falha na memória RAM",
    "description": "PC engasgando por falta de RAM ou erro de memória.",
    "keywords": "ram memória diagnóstico mdsched travamento consumo"
  },
  {
    "id": "disco",
    "title": "SSD ou HD com falhas",
    "description": "Disco quase cheio, erro de leitura ou risco de perda de dados.",
    "keywords": "ssd hd disco nvme armazenamento falha leitura gravacao smart"
  },
  {
    "id": "calor",
    "title": "Superaquecimento",
    "description": "Notebook ou gabinete muito quente, cooler no máximo ou desligando.",
    "keywords": "temperatura aquecendo quente cooler calor ventoinha"
  },
  {
    "id": "driver",
    "title": "Dispositivo ou driver com erro",
    "description": "Periférico sem funcionar, triângulo amarelo ou Código 10/28/43.",
    "keywords": "driver hardware dispositivo código desconhecido usb devmgmt"
  },
  {
    "id": "dominio",
    "title": "Conta de domínio e Active Directory",
    "description": "Erro de relação de confiança, servidor de logon ou entrada corporativa.",
    "keywords": "AD domínio corporativo relação confiança windows logon controlador credenciais"
  },
  {
    "id": "vpn",
    "title": "VPN não conecta",
    "description": "Túnel corporativo não fecha ou não abre sistemas internos.",
    "keywords": "vpn túnel acesso remoto corporativo rede forticlient globalprotect cisco"
  },
  {
    "id": "atualizacao",
    "title": "Windows Update",
    "description": "Atualização travada, código de erro ou reinício pendente.",
    "keywords": "atualização update kb atualização pendente windows 11 0x80070002"
  },
  {
    "id": "bitlocker",
    "title": "BitLocker e chave de recuperação",
    "description": "Tela azul pedindo chave de 48 dígitos ao ligar o PC.",
    "keywords": "bitlocker chave recuperação tpm bios criptografia bloqueado"
  },
  {
    "id": "onedrive",
    "title": "OneDrive ou nuvem não sincroniza",
    "description": "Arquivos com X vermelho, pausa ou conta desconectada.",
    "keywords": "onedrive sharepoint nuvem sincronização sync conflito pasta"
  },
  {
    "id": "certificado",
    "title": "Certificado digital ou aviso HTTPS",
    "description": "Alerta de conexão não particular no navegador, token A3 ou hora errada.",
    "keywords": "certificado tls ssl https token smartcard a3 relógio ntp segurança"
  },
  {
    "id": "reuniao",
    "title": "Reuniões (Teams, Zoom ou Meet)",
    "description": "Câmera preta, sem áudio na chamada, permissões ou travamentos.",
    "keywords": "teams zoom meet webcam câmera vídeo chamada reunião áudio microfone privacidade"
  },
  {
    "id": "bluetooth",
    "title": "Bluetooth e periféricos sem fio",
    "description": "Fone, teclado ou mouse Bluetooth não pareia, falha ou desconecta.",
    "keywords": "bluetooth fone headset mouse teclado sem fio pareamento emparelhar avião"
  },
  {
    "id": "dock",
    "title": "Dock Station e múltiplos monitores",
    "description": "Segunda tela não acende, USB-C sem vídeo ou telas desalinhadas.",
    "keywords": "dock station usb-c thunderbolt segundo monitor estender duplicar projeção hdmi displayport"
  },
  {
    "id": "dns",
    "title": "Sites não abrem por nome (DNS)",
    "description": "Falha ao traduzir endereços de sites ou servidores internos em número IP.",
    "keywords": "dns nslookup flushdns nome servidor dominio resolver intranet site erro 1014",
    "category": 1,
    "icon": "globe"
  },
  {
    "id": "proxy",
    "title": "Erro de proxy ou acesso web bloqueado",
    "description": "Pedido de autenticação 407, script PAC ou bloqueio corporativo no navegador.",
    "keywords": "proxy 407 wpad pac navegador bloqueio filtro internet autenticacao certificado",
    "category": 1,
    "icon": "shieldalert"
  },
  {
    "id": "wifisinal",
    "title": "Wi-Fi cai ao mudar de sala ou sinal fraco",
    "description": "Oscilação de cobertura, troca de antena (roaming) ou banda 2,4/5 GHz.",
    "keywords": "wifi wi-fi sinal fraco roaming sala cobertura queda 5ghz 2.4ghz netsh",
    "category": 1,
    "icon": "radio"
  },
  {
    "id": "cativo",
    "title": "Wi-Fi sem tela de login (portal cativo)",
    "description": "Rede de visitantes, hotel ou aeroporto conectada sem abrir a página de acesso.",
    "keywords": "portal cativo visitantes wifi login pagina redirecionamento navegador captive",
    "category": 1,
    "icon": "wifi"
  },
  {
    "id": "macnac",
    "title": "Rede recusa conexão (MAC / 802.1X)",
    "description": "MAC aleatório do Windows 11 ou bloqueio de controle de acesso na porta.",
    "keywords": "mac aleatorio randomico nac 802.1x filtro switch bloqueado autenticacao rede",
    "category": 1,
    "icon": "network"
  },
  {
    "id": "velocidade",
    "title": "Velocidade de rede muito baixa",
    "description": "Link negociado em 100 Mbps, cabo degradado ou consumo local saturando a conexão.",
    "keywords": "velocidade lenta 100mbps gigabit cabo link get-netadapter download upload banda",
    "category": 1,
    "icon": "activity"
  },
  {
    "id": "ipv6",
    "title": "Falha em rede com IPv6 ou DNS misto",
    "description": "Estação recebe apenas IPv6 ou sistema legado falha ao tentar resolver endereço misto.",
    "keywords": "ipv6 fe80 ipv4 aaaa dns misto compatibilidade rede resolve-dnsname",
    "category": 1,
    "icon": "network"
  },
  {
    "id": "roteamento",
    "title": "VPN conectada mas intranet ou pasta falha",
    "description": "Túnel ativo sem rota para servidores internos, DNS remoto ou conflito de faixa.",
    "keywords": "vpn conectada intranet pasta rota split tunnel route dns interno sub-rede",
    "category": 1,
    "icon": "globe"
  },
  {
    "id": "redepublica",
    "title": "Rede classificada como Pública no Windows",
    "description": "Perfil de firewall em modo Público bloqueando pastas locais, RDP ou impressoras.",
    "keywords": "rede publica privada dominio perfil firewall descoberta compartilhamento nlasvc",
    "category": 1,
    "icon": "shield"
  },
  {
    "id": "ponto",
    "title": "Ponto de rede na parede sem sinal",
    "description": "Tomada RJ-45 sem link, patch cord danificado ou porta desativada no rack.",
    "keywords": "ponto parede tomada rj45 cabo desconectado switch patch panel rack ethernet",
    "category": 1,
    "icon": "network"
  },
  {
    "id": "mfa",
    "title": "Código MFA / autenticador não funciona",
    "description": "Notificação push não chega, código de 6 dígitos rejeitado ou troca de celular.",
    "keywords": "mfa 2fa authenticator autenticador codigo sms dois fatores microsoft login token",
    "category": 2,
    "icon": "keyround"
  },
  {
    "id": "hello",
    "title": "PIN ou Windows Hello não funciona",
    "description": "PIN indisponível, biometria falha ou bloqueio na tela de entrada.",
    "keywords": "pin windows hello biometria digital rosto login entrada indisponivel tpm",
    "category": 2,
    "icon": "keyround"
  },
  {
    "id": "senhaexp",
    "title": "Senha expirada ou troca fora do escritório",
    "description": "Expiração no domínio, trabalho remoto sem VPN ou erro de complexidade.",
    "keywords": "senha expirada trocar alterar remoto home office vpn dominio bloqueio sspr",
    "category": 2,
    "icon": "keyround"
  },
  {
    "id": "perfiltemp",
    "title": "Perfil temporário (arquivos sumiram da tela)",
    "description": "Windows abriu sessão temporária zerada sem carregar o perfil original do usuário.",
    "keywords": "perfil temporario arquivos sumiram area de trabalho desktop usuario corrompido temp",
    "category": 2,
    "icon": "shieldalert"
  },
  {
    "id": "uac",
    "title": "Pedido de senha de administrador (UAC)",
    "description": "Bloqueio de elevação ao instalar programas ou alterar configurações do sistema.",
    "keywords": "uac administrador elevacao senha permissao instalar programa bloqueado catalogo",
    "category": 2,
    "icon": "lock"
  },
  {
    "id": "entraid",
    "title": "Conta corporativa Microsoft (Entra ID) com erro",
    "description": "Falha de login único (SSO), conta escolar/corporativa desconectada ou erro de PRT.",
    "keywords": "entra id azure ad sso conta corporativa microsoft 365 dsregcmd token prt 80090016",
    "category": 2,
    "icon": "shield"
  },
  {
    "id": "rdp",
    "title": "Área de Trabalho Remota (RDP) não conecta",
    "description": "Falha ao acessar servidor ou PC remoto pela porta TCP 3389 (mstsc).",
    "keywords": "rdp area de trabalho remota mstsc 3389 credssp acesso remoto conectar nla",
    "category": 2,
    "icon": "monitor"
  },
  {
    "id": "cofre",
    "title": "Windows pede senha repetidamente (cache)",
    "description": "Credencial antiga salva após troca de senha causando pop-ups e bloqueios.",
    "keywords": "credencial cache senha antiga cofre windows gerenciador credenciais cmdkey loop",
    "category": 2,
    "icon": "keyround"
  },
  {
    "id": "gpo",
    "title": "Políticas da empresa não aplicaram (GPO)",
    "description": "Mapeamentos de pastas, impressoras automáticas ou regras corporativas ausentes.",
    "keywords": "gpo diretiva grupo gpresult gpupdate mapeamento politica dominio ou",
    "category": 2,
    "icon": "shield"
  },
  {
    "id": "licencawin",
    "title": "Aviso “Ativar o Windows” na tela",
    "description": "Marca d’água de ativação, renovação KMS corporativa ou licença expirada.",
    "keywords": "ativar windows licenca kms marca dagua ativacao expirada slmgr",
    "category": 2,
    "icon": "shield"
  },
  {
    "id": "contaoutro",
    "title": "Computador bloqueado por outro usuário",
    "description": "Estação compartilhada presa na tela de bloqueio com sessão aberta de outro colega.",
    "keywords": "trocar usuario bloqueado sessao compartilhada outro usuario logoff switch user",
    "category": 2,
    "icon": "keyround"
  },
  {
    "id": "ftp",
    "title": "Falha em SFTP / FTPS ou portal de transferência",
    "description": "Erro de porta 22/990/21, chave SSH, modo passivo ou timeout no envio.",
    "keywords": "sftp ftp ftps filezilla winscp transferencia arquivo porta 22 990 timeout chave ssh",
    "category": 1,
    "icon": "folderopen"
  },
  {
    "id": "scanner",
    "title": "Scanner ou digitalização não funciona",
    "description": "Falha ao digitalizar pelo painel da multifuncional ou por aplicativo no PC.",
    "keywords": "scanner digitalizar digitalizacao multifuncional adf smb smtp email wia driver",
    "category": 3,
    "icon": "printer"
  },
  {
    "id": "atolamento",
    "title": "Papel atolado ou puxando várias folhas",
    "description": "Folha presa dentro da impressora, bandeja puxando múltiplas páginas ou rolete gasto.",
    "keywords": "papel atolado enroscado bandeja puxa varias folhas impressora jam fusor rolete",
    "category": 3,
    "icon": "printer"
  },
  {
    "id": "qualidade",
    "title": "Impressão manchada, clara ou com listras",
    "description": "Texto apagado, riscos verticais, pontos repetidos ou falha de toner/cilindro.",
    "keywords": "mancha listra riscada clara fraca toner cilindro tambor qualidade impressao rascunho",
    "category": 3,
    "icon": "printer"
  },
  {
    "id": "spooler",
    "title": "Serviço de impressão (Spooler) para sozinho",
    "description": "Impressoras somem da lista, fila não abre ou aparece erro “Spooler não está em execução”.",
    "keywords": "spooler servico impressao parou sumiu impressoras get-service printers fila travada erro",
    "category": 3,
    "icon": "printer"
  },
  {
    "id": "etiqueta",
    "title": "Impressora térmica ou de etiquetas desalinhada",
    "description": "Etiqueta cortada, pulando folhas em branco ou saindo sem impressão.",
    "keywords": "zebra argox elgin termica etiqueta codigo barras desalinhada ribbon calibrar gap sensor",
    "category": 3,
    "icon": "printer"
  },
  {
    "id": "liberacao",
    "title": "Impressão segura com crachá ou PIN falha",
    "description": "Fila Follow-Me (impressão puxada) não lista documentos ou não reconhece o crachá.",
    "keywords": "cracha pin liberacao follow me pull print papercut ndd segura cota bilhetagem",
    "category": 3,
    "icon": "printer"
  },
  {
    "id": "pdfprint",
    "title": "Imprimir ou salvar em PDF falha",
    "description": "Microsoft Print to PDF trava, gera arquivo de 0 KB ou dá erro ao salvar.",
    "keywords": "pdf imprimir salvar microsoft print to pdf zero kb erro gerar exportar",
    "category": 3,
    "icon": "printer"
  },
  {
    "id": "configprint",
    "title": "Impressão sai frente e verso, cor ou bandeja errada",
    "description": "Documento ignora tamanho A4, orientação, duplex (frente e verso) ou colorido.",
    "keywords": "frente verso duplex colorido preto branco bandeja tamanho a4 carta orientacao paisagem",
    "category": 3,
    "icon": "printer"
  },
  {
    "id": "bootloop",
    "title": "Windows trava em “Preparando Reparo Automático”",
    "description": "Loop de inicialização, tela azul de recuperação (WinRE) ou reparo que não conclui.",
    "keywords": "reparo automatico loop boot inicializacao winre nao inicia recuperacao bitlocker update",
    "category": 4,
    "icon": "refreshcw"
  },
  {
    "id": "iniciolento",
    "title": "Computador demora muito para ligar e entrar",
    "description": "Inicialização lenta, tela “Bem-vindo” demorada ou excesso de programas abrindo juntos.",
    "keywords": "demora ligar iniciar lento boot startup aplicativos inicializacao hd ssd logon",
    "category": 4,
    "icon": "activity"
  },
  {
    "id": "explorer",
    "title": "Barra de tarefas ou Explorador travado",
    "description": "Área de trabalho sem ícones, pastas não abrem, tela preta com cursor ou relógio congelado.",
    "keywords": "explorer barra tarefas area de trabalho desktop travou congelou pastas tela preta cursor",
    "category": 4,
    "icon": "appwindow"
  },
  {
    "id": "menupesq",
    "title": "Menu Iniciar ou busca do Windows não responde",
    "description": "Botão Iniciar não abre ao clicar ou digitar na caixa de pesquisa não mostra nada.",
    "keywords": "menu iniciar pesquisa busca windows search wsearch nao abre nao digita taskbar",
    "category": 4,
    "icon": "appwindow"
  },
  {
    "id": "defender",
    "title": "Antivírus bloqueou arquivo ou alerta de ameaça",
    "description": "Windows Defender ou EDR (antivírus corporativo) exibiu alerta de vírus ou moveu item para quarentena.",
    "keywords": "antivirus defender edr malware virus quarentena bloqueou ameaca phishing ransomware seguranca",
    "category": 4,
    "icon": "shieldalert"
  },
  {
    "id": "relogio",
    "title": "Data, hora ou fuso horário errado no Windows",
    "description": "Relógio atrasado ou adiantado quebrando sites HTTPS, certificados ou login no domínio.",
    "keywords": "data hora relogio fuso horario ntp w32tm sincronizar atrasado kerberos cmos",
    "category": 4,
    "icon": "refreshcw"
  },
  {
    "id": "c_cheio",
    "title": "Unidade C: sem espaço livre (disco vermelho)",
    "description": "Armazenamento lotado travando Windows, atualizações, Outlook ou salvamento de arquivos.",
    "keywords": "disco cheio espaco insuficiente c vermelho armazenamento limpeza cleanmgr 0x80070070",
    "category": 4,
    "icon": "harddrive"
  },
  {
    "id": "notificacao",
    "title": "Notificações do Windows ou apps não aparecem",
    "description": "Alertas visuais ou sonoros do Teams, Outlook ou sistema ficaram silenciados.",
    "keywords": "notificacao alerta som nao aparece nao perturbe assistente foco teams outlook sino",
    "category": 4,
    "icon": "activity"
  },
  {
    "id": "area_transf",
    "title": "Copiar e colar (Ctrl + C / Ctrl + V) parou",
    "description": "Área de transferência não cola no Windows, em sessões remotas (RDP) ou programas específicos.",
    "keywords": "copiar colar ctrl c ctrl v area transferencia clipboard nao cola rdp rdpclip dlp",
    "category": 4,
    "icon": "appwindow"
  },
  {
    "id": "idioma",
    "title": "Teclado desconfigurado (acentos e ç errados)",
    "description": "Teclas digitam símbolos errados por troca entre ABNT2 (PTB2), Inglês (ENG) ou NumLock.",
    "keywords": "teclado acento cedilha interrogacao barra layout idioma abnt2 ptb2 eng us numlock",
    "category": 4,
    "icon": "keyboard"
  },
  {
    "id": "acessibilidade",
    "title": "Lupa, alto contraste ou teclas presas ativados",
    "description": "Tela com zoom gigante, cores invertidas, voz narrando tudo ou bipes/atraso ao digitar.",
    "keywords": "lupa zoom narrador alto contraste teclas aderencia filtro bip acessibilidade shift",
    "category": 4,
    "icon": "monitor"
  },
  {
    "id": "apppadrao",
    "title": "Arquivos abrem no programa errado",
    "description": "PDF abre no navegador em vez do leitor, link de e-mail errado ou extensão desassociada.",
    "keywords": "programa padrao associacao abrir com pdf navegador edge chrome adobe outlook extensao",
    "category": 4,
    "icon": "appwindow"
  },
  {
    "id": "bateria",
    "title": "Notebook não carrega ou bateria acaba rápido",
    "description": "“Conectada, sem carregar”, fonte sem LED ou autonomia baixa.",
    "keywords": "bateria notebook carregador fonte nao carrega autonomia estufada tomada power delivery batteryreport",
    "category": 5,
    "icon": "power"
  },
  {
    "id": "touchpad",
    "title": "Touchpad do notebook parou de funcionar",
    "description": "Cursor não mexe no pad, bloqueio pela tecla Fn ou driver I2C/HID.",
    "keywords": "touchpad trackpad cursor notebook nao mexe bloqueado fn mouse i2c hid",
    "category": 5,
    "icon": "keyboard"
  },
  {
    "id": "tecladonote",
    "title": "Teclas do notebook falham ou digitam números",
    "description": "Letras viram números (NumLock), tecla sem resposta ou repetição contínua.",
    "keywords": "teclado notebook teclas nao funcionam numeros numlock falhando tecla presa abnt2",
    "category": 5,
    "icon": "keyboard"
  },
  {
    "id": "usbc",
    "title": "Porta USB-C não carrega ou não reconhece",
    "description": "Carregador USB-C fraco, adaptador sem vídeo ou porta só dados.",
    "keywords": "usb-c usbc thunderbolt carregador potencia adaptador hub nao reconhece power delivery displayport alt mode",
    "category": 5,
    "icon": "power"
  },
  {
    "id": "telapis",
    "title": "Tela piscando, cintilando ou brilho travado",
    "description": "Imagem tremendo, piscando intermitente ou controle de brilho inativo.",
    "keywords": "tela piscando cintilando flicker brilho travado escuro driver video hz refresh rate",
    "category": 5,
    "icon": "monitor"
  },
  {
    "id": "suspensao",
    "title": "Notebook não acorda da suspensão ou hiberna só",
    "description": "Tela preta após fechar tampa, hibernação inesperada ou travamento ao retornar.",
    "keywords": "suspensao suspender hibernar dormir tampa tela preta nao acorda energia modern standby",
    "category": 5,
    "icon": "power"
  },
  {
    "id": "biometria",
    "title": "Leitor de digital ou reconhecimento facial falha",
    "description": "Windows Hello não reconhece digital ou câmera infravermelho.",
    "keywords": "biometria digital dedo rosto facial infravermelho windows hello sensor",
    "category": 5,
    "icon": "keyround"
  },
  {
    "id": "pendrive",
    "title": "Pendrive ou HD externo não aparece",
    "description": "Mídia USB não abre, bloqueio corporativo DLP ou sem letra de unidade.",
    "keywords": "pendrive hd externo usb nao aparece unidade letra disco removivel bloqueado dlp",
    "category": 5,
    "icon": "harddrive"
  },
  {
    "id": "ruido",
    "title": "Barulho incomum (ventoinha alta ou estalo)",
    "description": "Cooler acelerado constante, vibração, risco elétrico ou clique no disco.",
    "keywords": "barulho ruido ventoinha cooler alto estalo clique hd zumbido queimado eletrico",
    "category": 5,
    "icon": "thermometer"
  },
  {
    "id": "webcam",
    "title": "Webcam não dá imagem ou fica preta",
    "description": "Câmera apagada, trava física (shutter), privacidade ou erro 0xA00F4244.",
    "keywords": "webcam camera imagem preta desligada trava shutter privacidade 0xA00F4244",
    "category": 6,
    "icon": "video"
  },
  {
    "id": "eco",
    "title": "Eco, microfonia ou chiado em chamadas",
    "description": "Voz voltando na reunião, apito agudo ou ruído de fundo.",
    "keywords": "eco microfonia apito chiado ruido chamada reuniao teams zoom audio retorno",
    "category": 6,
    "icon": "mic"
  },
  {
    "id": "headset",
    "title": "Headset só funciona fone ou só microfone",
    "description": "Conector P2 TRRS, botão mudo no cabo ou dispositivo dividido.",
    "keywords": "headset fone ouvido p2 trrs usb so sai som microfone nao pega cabo adaptador",
    "category": 6,
    "icon": "volume2"
  },
  {
    "id": "projetor",
    "title": "Projetor ou TV da sala de reunião sem imagem",
    "description": "HDMI da mesa sem sinal, resolução incompatível ou projeção Windows + P.",
    "keywords": "projetor tv sala reuniao hdmi sem sinal projecao apresentacao tela win p",
    "category": 6,
    "icon": "monitor"
  },
  {
    "id": "compartilha",
    "title": "Não consegue compartilhar tela em reunião",
    "description": "Botão desabilitado, tela preta ao apresentar ou permissão.",
    "keywords": "compartilhar tela apresentar teams zoom meet botao cinza permissao reuniao tela preta",
    "category": 6,
    "icon": "video"
  },
  {
    "id": "audiobaixo",
    "title": "Som muito baixo ou saindo só de um lado",
    "description": "Mixer por aplicativo, balanço L/R ou volume físico do fone.",
    "keywords": "som baixo volume fraco um lado so esquerdo direito mixer balanco audio",
    "category": 6,
    "icon": "volume2"
  },
  {
    "id": "video_trava",
    "title": "Vídeo congela ou áudio corta em reuniões",
    "description": "Chamada robotizada, atraso de voz ou travamento de câmera.",
    "keywords": "video congela audio corta voz robotica travando reuniao teams zoom lag wifi cpu",
    "category": 6,
    "icon": "video"
  },
  {
    "id": "excel",
    "title": "Excel travando, lento ou não abre planilha",
    "description": "Planilha em branco, Modo de Exibição Protegido, macros ou suplemento.",
    "keywords": "excel planilha travando lento modo protegido macro suplemento safe aceleracao grafica erro abrir",
    "category": 7,
    "icon": "appwindow"
  },
  {
    "id": "officeativ",
    "title": "Office (Word/Excel) sem licença ou só leitura",
    "description": "“Produto Não Licenciado”, barra vermelha ou edição bloqueada.",
    "keywords": "office word excel powerpoint licenca ativacao nao licenciado somente leitura 365 conta credencial",
    "category": 7,
    "icon": "keyround"
  },
  {
    "id": "navegador",
    "title": "Navegador lento, travando ou com abas estranhas",
    "description": "Chrome/Edge pesado, extensões indesejadas, pop-ups ou erro de cache.",
    "keywords": "chrome edge firefox navegador lento travando cache cookies extensao popup aba redirecionamento adware",
    "category": 7,
    "icon": "globe"
  },
  {
    "id": "pdf",
    "title": "PDF não abre, trava ou assinatura não valida",
    "description": "Erro no Adobe Reader, página em branco ou selo de assinatura digital.",
    "keywords": "pdf adobe reader acrobat nao abre assinatura digital certificado icp-brasil selo corrompido",
    "category": 7,
    "icon": "appwindow"
  },
  {
    "id": "teamsmsg",
    "title": "Teams não atualiza mensagens ou status",
    "description": "Chat congelado, status preso em ausente ou falha de sincronização no Teams.",
    "keywords": "teams chat mensagem nao chega status ausente cache desconectado novo teams web",
    "category": 7,
    "icon": "mail"
  },
  {
    "id": "sharepoint",
    "title": "Pasta do SharePoint não sincroniza ou não salva",
    "description": "Caminho longo (> 255 caracteres), caractere inválido, pausa ou só leitura.",
    "keywords": "sharepoint onedrive biblioteca pasta sincronizada caminho longo 255 erro salvar permissao reset",
    "category": 7,
    "icon": "cloud"
  },
  {
    "id": "anexo",
    "title": "E-mail não envia anexo (grande ou bloqueado)",
    "description": "Limite de tamanho em MB ou tipo de arquivo barrado por segurança.",
    "keywords": "anexo email outlook tamanho limite mb bloqueado extensao exe zip bat ndr onedrive",
    "category": 7,
    "icon": "mail"
  },
  {
    "id": "calendario",
    "title": "Convite ou calendário do Outlook não sincroniza",
    "description": "Reuniões em horário errado, sala indisponível ou agenda compartilhada.",
    "keywords": "calendario agenda convite reuniao outlook horario fuso compartilhado delegado sala tzutil",
    "category": 7,
    "icon": "mail"
  },
  {
    "id": "assinatura",
    "title": "Assinatura de e-mail ou regra do Outlook sumiu",
    "description": "Troca entre Outlook Clássico e Novo Outlook, assinatura desmarcada ou troca de PC.",
    "keywords": "assinatura email regra outlook novo classico sumiu desapareceu signatures",
    "category": 7,
    "icon": "mail"
  },
  {
    "id": "apptrava",
    "title": "Aplicativo específico congelou ou fecha só",
    "description": "Programa “Não está respondendo” ou encerra inesperadamente.",
    "keywords": "aplicativo travou nao respondendo fecha sozinho crash congelou programa gerenciador tarefas eventvwr",
    "category": 7,
    "icon": "appwindow"
  },
  {
    "id": "instalacao",
    "title": "Não consegue instalar ou atualizar programa",
    "description": "Portal da Empresa / Intune falha, instalador bloqueado ou falta espaço.",
    "keywords": "instalar programa atualizar software portal empresa intune central software bloqueado erro 0x80070643",
    "category": 7,
    "icon": "appwindow"
  },
  {
    "id": "arquivoemuso",
    "title": "Aviso “Arquivo em uso por outro usuário”",
    "description": "Planilha ou documento na rede bloqueado para edição.",
    "keywords": "arquivo em uso bloqueado somente leitura outro usuario rede planilha excel painel visualizacao smb",
    "category": 7,
    "icon": "folderopen"
  },
  {
    "id": "zip",
    "title": "Arquivo compactado (ZIP / RAR) não abre",
    "description": "Pasta compactada inválida, caminho longo (> 260 caracteres) ou formato 7z/RAR.",
    "keywords": "zip rar 7z compactado descompactar extrair invalido corrompido caminho longo 260 utf-8 erro",
    "category": 7,
    "icon": "folderopen"
  },
  {
    "id": "nac8021x",
    "title": "Autenticação 802.1X / NAC bloqueada",
    "description": "Falha de autenticação na porta do switch ou Wi-Fi Enterprise, VLAN de quarentena, certificado de máquina ou serviço dot3svc parado.",
    "keywords": "802.1x nac radius ise clearpass nps dot3svc wired autoconfig suplicante quarentena certificado maquina eap-tls vlan switch autenticacao bloqueada",
    "category": 1,
    "icon": "shield",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "vlan_segmento",
    "title": "VLAN incorreta ou sem acesso entre segmentos",
    "description": "Estação recebendo IP de sub-rede errada, máscara/gateway incorretos, porta de switch em VLAN trocada ou bloqueio inter-VLAN.",
    "keywords": "vlan segmento sub-rede switch porta trocada mascara gateway inter-vlan acl roteamento faixa ip errada visitantes voz",
    "category": 1,
    "icon": "network",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "dns_corporativo",
    "title": "DNS corporativo (split-horizon, sufixos e SRV)",
    "description": "Divergência entre DNS interno e externo (split-horizon), falha de sufixo DNS, registros SRV do AD (_ldap._tcp / _kerberos._tcp) ou cache negativo.",
    "keywords": "dns corporativo split-horizon split brain sufixo fqdn srv ldap kerberos active directory cache negativo resolve-dnsname nslookup displaydns doh",
    "category": 1,
    "icon": "globe",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "proxy_ssl",
    "title": "Proxy corporativo, PAC e inspeção SSL/TLS",
    "description": "Diagnóstico N2 de erro HTTP 407, script PAC corrompido, falha no bypass de intranet e certificado raiz da inspeção SSL/TLS.",
    "keywords": "proxy corporativo pac wpad 407 autenticacao bypass intranet inspecao ssl tls certificado raiz ca mitm winhttp curl python git",
    "category": 1,
    "icon": "shieldalert",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "vpn_avancada",
    "title": "VPN avançada (split-tunnel, conflito de faixa e DNS)",
    "description": "Túnel VPN conectado mas sem acesso a recursos internos por conflito 192.168.1.x, rotas split/full-tunnel ausentes ou falha de DNS do túnel.",
    "keywords": "vpn avancada split-tunnel full-tunnel conflito faixa 192.168.1.x route print rota metrica dns tunel nrpt doh forticlient globalprotect anyconnect",
    "category": 1,
    "icon": "lock",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "latencia_jitter",
    "title": "Alta latência, jitter e perda de pacotes (ERP/Voz)",
    "description": "Voz picotando, chamadas robóticas ou ERP travando por perda de pacotes, jitter alto, enlace 10/100 Mbps ou congestionamento de link.",
    "keywords": "latencia jitter perda pacotes ping -n 10 tracert voip voz teams erp travando 100mbps gigabit get-netadapter qos saturacao link",
    "category": 1,
    "icon": "activity",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "dhcp_escopo",
    "title": "Conflito de IP, escopo DHCP esgotado e Relay",
    "description": "APIPA seletivo em uma VLAN (escopo DHCP lotado ou Relay quebrado), IP fixo duplicado (Evento 4199 / arp -a) ou DHCP intruso.",
    "keywords": "dhcp escopo esgotado pool lotado relay ip helper-address apipa 169.254 conflito ip duplicado 4199 arp -a rogue dhcp vlan",
    "category": 1,
    "icon": "radio",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "mtu_fragmentacao",
    "title": "Sistemas travam só em anexos ou telas grandes (MTU)",
    "description": "Login e ping funcionam, mas upload de anexos, relatórios ou telas pesadas travam por fragmentação / MTU baixo em túnel VPN ou PPPoE.",
    "keywords": "mtu fragmentacao pmtu black hole ping -f -l 1400 anexo trava tela grande upload falha pppoe vpn ipsec mss clamping",
    "category": 1,
    "icon": "wifi",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "ponto_rack",
    "title": "Ponto de rede morto, patch panel e cabeamento",
    "description": "Tomada RJ-45 sem link, validação de patch cord, rastreamento de etiqueta no patch panel e cuidados seguros no rack.",
    "keywords": "ponto rede morto tomada parede keystone patch cord patch panel rack cabeamento estruturado rj45 cat6 sem link certificacao t568b",
    "category": 10,
    "icon": "network",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "switch_poe",
    "title": "Switch de acesso, porta err-disable e PoE",
    "description": "Porta sem link ou LED âmbar, detecção de loop de cabo e err-disable, orçamento PoE 802.3af/at e perfil Access vs Trunk.",
    "keywords": "switch acesso porta err-disable poe 802.3af 802.3at led ambar loop cabo bpduguard port security vlan access trunk orcamento energia",
    "category": 10,
    "icon": "activity",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "wifi_corporativo",
    "title": "Wi-Fi corporativo, Access Points e roaming",
    "description": "AP sem PoE ou uplink, interferência em 2,4 vs 5/6 GHz, queda no roaming entre salas, análise com netsh wlan e saturação de clientes.",
    "keywords": "wifi wi-fi corporativo access point ap roaming bssid canal 2.4 5 6 ghz interferencia saturacao clientes netsh wlan show interfaces poe sticky client",
    "category": 10,
    "icon": "wifi",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "firewall_nat",
    "title": "Bloqueio de firewall corporativo, NAT e portas",
    "description": "Isolar firewall local do Windows versus firewall de borda, validar portas TCP com Test-NetConnection e coletar dados para abertura de regra.",
    "keywords": "firewall corporativo borda windows defender nat snat dnat porta tcp udp bloqueio regra acl test-netconnection origem destino protocolo",
    "category": 10,
    "icon": "shield",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "nobreak_rack",
    "title": "Nobreak (UPS), energia de rack e contingência de link",
    "description": "Alerta sonoro ou LED de sobrecarga/bateria no UPS, failover para link secundário e inspeção visual segura sem abrir equipamentos elétricos.",
    "keywords": "nobreak ups energia rack bateria sobrecarga overload alarme bipe failover contingencia link secundario redundancia eletrica ont fibra los",
    "category": 10,
    "icon": "power",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "telefonia_voip",
    "title": "Telefone IP / VoIP sem registro ou voz picotada",
    "description": "Alimentação PoE do ramal, separação de VLAN de voz vs dados, diagnóstico de latência/jitter/QoS e teste de alcance ao PBX/SBC.",
    "keywords": "telefone ip voip ramal sip sem registro voz picotada robotizada mudo one-way jitter latencia qos vlan voz pbx sbc poe rtp",
    "category": 10,
    "icon": "radio",
    "tier": "N2",
    "platform": "Rede/Infra",
    "specialty": "rede-infra"
  },
  {
    "id": "confianca_ad",
    "title": "Relação de confiança quebrada com o domínio",
    "description": "Falha de canal seguro entre estação e controlador de domínio, validação de rede/DNS e reingresso controlado.",
    "keywords": "relacao confianca trust dominio ad Test-ComputerSecureChannel netlogon canal seguro reingresso active directory 5719 5722",
    "category": 8,
    "icon": "shieldalert",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "identidade-ad"
  },
  {
    "id": "kerberos_ntlm",
    "title": "Falha de autenticação Kerberos / NTLM",
    "description": "Diagnóstico de tickets Kerberos (klist), desvio de relógio acima de 5 minutos, SPN inválido e bloqueio de fallback NTLM.",
    "keywords": "kerberos ntlm klist w32tm spn setspn relogio clock skew krb_ap_err_skew 4771 4768 fallback autenticacao ad kdc",
    "category": 8,
    "icon": "keyround",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "identidade-ad"
  },
  {
    "id": "bloqueio_recorrente",
    "title": "Bloqueio recorrente de conta no Active Directory",
    "description": "Rastreamento da origem de bloqueios repetidos usando Event IDs 4740/4625, cmdkey, celular/ActiveSync, sessões RDP e tarefas.",
    "keywords": "bloqueio conta lockout 4740 4625 cmdkey activesync rdp tarefa agendada pdc emulator active directory senha travada",
    "category": 8,
    "icon": "lock",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "identidade-ad"
  },
  {
    "id": "gpo_conflito",
    "title": "GPO não aplicada ou conflito de políticas",
    "description": "Diagnóstico avançado de Diretivas de Grupo: alcance ao SYSVOL/DC, escopo de OU, filtros de segurança/WMI e precedência.",
    "keywords": "gpo diretiva grupo gpresult gpupdate sysvol wmi filtro seguranca ou heranca conflito rsop active directory 1058 1030",
    "category": 8,
    "icon": "shield",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "identidade-ad"
  },
  {
    "id": "entra_hibrido",
    "title": "Entra ID, Hybrid Join e Primary Refresh Token (SSO)",
    "description": "Diagnóstico técnico de dsregcmd /status, Hybrid Azure AD Join, emissão de PRT, broker WAM e armadilhas de elevação.",
    "keywords": "entra id hybrid join azureadjoined domainjoined azureadprt prt wam broker dsregcmd sso aad.brokerplugin 80090016",
    "category": 8,
    "icon": "cloud",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "identidade-ad"
  },
  {
    "id": "acesso_condicional",
    "title": "Bloqueio por Acesso Condicional ou MFA corporativo",
    "description": "Análise de códigos AADSTS53003/50076/53000, conformidade do dispositivo, rede confiável e troca de Authenticator.",
    "keywords": "acesso condicional conditional access mfa aadsts53003 aadsts50076 aadsts53000 authenticator intune conformidade entra id bloqueado",
    "category": 8,
    "icon": "shieldalert",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "identidade-ad"
  },
  {
    "id": "replicacao_dc",
    "title": "Alteração de grupo ou senha não reflete na estação",
    "description": "Atualização de token Kerberos (whoami /groups), replicação entre controladores de domínio matriz/filial e cache local.",
    "keywords": "replicacao dc grupo permissao whoami groups logonserver nltest klist purge cache credencial active directory filial repadmin",
    "category": 8,
    "icon": "refreshcw",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "identidade-ad"
  },
  {
    "id": "certificado_adcs",
    "title": "Certificado corporativo (AD CS / autoenrollment) ausente ou expirado",
    "description": "Diagnóstico de certificados de máquina e usuário (802.1X, VPN, cliente TLS), certmgr.msc/certlm.msc e renovação controlada.",
    "keywords": "certificado ad cs adcs autoenrollment certmgr.msc certlm.msc certutil 802.1x vpn expirado pki ca chave privada",
    "category": 8,
    "icon": "shield",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "identidade-ad"
  },
  {
    "id": "exchange_ndr",
    "title": "E-mail devolvido (NDR) e fluxo Exchange Online",
    "description": "Interpretação de códigos 5.1.1, 5.2.2 e 5.7.1, validação de SPF/DKIM/DMARC e retenção na Quarentena do Defender.",
    "keywords": "ndr bounce devolvido exchange online 5.1.1 5.2.2 5.7.1 550 spf dkim dmarc quarentena defender message trace correio email",
    "category": 9,
    "icon": "mail",
    "tier": "N2",
    "platform": "Nuvem/M365",
    "specialty": "microsoft-365"
  },
  {
    "id": "caixa_compartilhada",
    "title": "Caixa compartilhada ou calendário delegado não sincroniza",
    "description": "Validação prévia no Outlook Web, diferença entre automapping e adição manual e limite de OST em modo cache.",
    "keywords": "caixa compartilhada shared mailbox calendario delegado automapping full access send as ost cache outlook web owa sincronizacao",
    "category": 9,
    "icon": "mail",
    "tier": "N1",
    "platform": "Nuvem/M365",
    "specialty": "microsoft-365"
  },
  {
    "id": "outlook_novo_classico",
    "title": "Novo Outlook vs. Outlook Clássico: perfil, OST e suplementos",
    "description": "Identificação da versão instalada, teste em Modo de Segurança (/safe), limite de OST e autenticação moderna OAuth2.",
    "keywords": "novo outlook new outlook classico classic perfil ost 50gb suplemento add-in safe oauth2 autenticacao moderna travando mapi",
    "category": 9,
    "icon": "appwindow",
    "tier": "N1",
    "platform": "Nuvem/M365",
    "specialty": "microsoft-365"
  },
  {
    "id": "teams_corporativo",
    "title": "Teams corporativo: tenant, presença, políticas e chamadas",
    "description": "Comparação com Teams Web, troca de tenant/conta, portas UDP de mídia em firewall/VPN, políticas e limpeza controlada do cache.",
    "keywords": "teams corporativo tenant convidado guest presenca status chamada udp 3478 3481 firewall midia politica cache ms-teams",
    "category": 9,
    "icon": "video",
    "tier": "N2",
    "platform": "Nuvem/M365",
    "specialty": "microsoft-365"
  },
  {
    "id": "onedrive_limites",
    "title": "OneDrive/SharePoint: caminho longo, limites e conflitos",
    "description": "Limite de 400 caracteres na URL, bibliotecas acima de 300 mil itens, caracteres proibidos, conflitos e reset seguro.",
    "keywords": "onedrive sharepoint caminho longo 400 caracteres 300 mil itens sincronizacao conflito proibido reset preservando alteracoes",
    "category": 9,
    "icon": "cloud",
    "tier": "N2",
    "platform": "Nuvem/M365",
    "specialty": "microsoft-365"
  },
  {
    "id": "sharepoint_permissoes",
    "title": "Acesso negado ou compartilhamento no SharePoint Online",
    "description": "Conta correta no navegador, permissão herdada vs. exclusiva (quebra de herança), links externos do tenant e grupos M365.",
    "keywords": "sharepoint online acesso negado permissao herdada exclusiva quebra heranca link externo tenant grupo m365 convidado compartilhamento",
    "category": 9,
    "icon": "folderopen",
    "tier": "N2",
    "platform": "Nuvem/M365",
    "specialty": "microsoft-365"
  },
  {
    "id": "licenca_m365",
    "title": "Produto não licenciado e ativação Microsoft 365",
    "description": "Verificação de licença no portal, limite de 5 dispositivos, Shared Computer Activation (RDS/VDI) e diagnóstico dsregcmd.",
    "keywords": "produto nao licenciado ativacao microsoft 365 office 5 dispositivos shared computer activation sca rds vdi dsregcmd prt licenca",
    "category": 9,
    "icon": "lock",
    "tier": "N2",
    "platform": "Nuvem/M365",
    "specialty": "microsoft-365"
  },
  {
    "id": "intune_conformidade",
    "title": "Microsoft Intune / Portal da Empresa não sincroniza",
    "description": "Dispositivo não conforme bloqueando M365, checagem de BitLocker, Antivírus e Windows Update, sincronização manual e logs MDM.",
    "keywords": "intune portal da empresa company portal nao conforme compliance bitlocker defender windows update mdm acesso condicional sincronizar",
    "category": 9,
    "icon": "shield",
    "tier": "N2",
    "platform": "Nuvem/M365",
    "specialty": "microsoft-365"
  },
  {
    "id": "diagnostico_fabricante",
    "title": "Diagnóstico embarcado e códigos de LED/bipe (Dell/Lenovo/HP)",
    "description": "Anotar sequência de LEDs/bipes, rodar ePSA/Lenovo/HP Diagnostics e coletar Service Tag sem violar garantia.",
    "keywords": "dell lenovo hp epsa uefi diagnostico embarcado led bipe piscando post service tag serial number garantia warranty failure id validation code",
    "category": 5,
    "icon": "cpu",
    "tier": "N2",
    "platform": "Multiplataforma",
    "specialty": "hardware-fabricantes"
  },
  {
    "id": "dock_multifabricante",
    "title": "Dock USB-C / Thunderbolt corporativa (Dell, Lenovo, HP)",
    "description": "Conferir porta PD/Thunderbolt, potência da fonte da dock, drenagem elétrica e firmware/driver homologado.",
    "keywords": "dock station usb-c thunderbolt dell wd19 wd22 lenovo thinkpad hp g5 g4 power delivery pd firmware driver video carregador energia monitor",
    "category": 5,
    "icon": "monitorsmartphone",
    "tier": "N2",
    "platform": "Multiplataforma",
    "specialty": "hardware-fabricantes"
  },
  {
    "id": "mac_corporativo",
    "title": "Suporte básico a Mac (macOS) em rede corporativa",
    "description": "Wi-Fi e certificado corporativo, pastas SMB (smb://), impressora IPP/AirPrint e FileVault sem formatar.",
    "keywords": "mac macos macbook apple rede corporativa wifi certificado mdm smb pasta finder airprint ipp impressora filevault chave recuperacao prk keychain",
    "category": 5,
    "icon": "settings",
    "tier": "N2",
    "platform": "Multiplataforma",
    "specialty": "hardware-fabricantes"
  },
  {
    "id": "impressora_fabricante",
    "title": "Triagem avançada em impressoras (HP, Brother, Epson, Ricoh, Kyocera)",
    "description": "Página de configuração pelo painel, diferenciar WSD vs IP fixo/IPP, checar fusor/cilindro/resíduo e painel Web EWS.",
    "keywords": "impressora hp laserjet brother epson ecotank workforce ricoh kyocera ecosys ews wsd ipp tcp ip 9100 631 fusor cilindro residuo contador painel web",
    "category": 5,
    "icon": "printer",
    "tier": "N2",
    "platform": "Multiplataforma",
    "specialty": "hardware-fabricantes"
  },
  {
    "id": "linux_rede",
    "title": "Sem rede, Wi-Fi ou DNS no Linux",
    "description": "Diagnóstico de interfaces NetworkManager, IPv4, rota padrão e DNS em estações Ubuntu/Debian e RHEL/Fedora.",
    "keywords": "linux rede wifi wi-fi ethernet dns nmcli ip route resolvectl ping dhcp gateway ubuntu debian fedora rhel sem internet",
    "category": 11,
    "icon": "globe",
    "tier": "N1",
    "platform": "Linux",
    "specialty": "linux"
  },
  {
    "id": "linux_desempenho",
    "title": "Estação Linux lenta (CPU, RAM ou disco)",
    "description": "Identificação segura de gargalo de processador, memória RAM, swap ou disco em desktops e notebooks Linux.",
    "keywords": "linux lento travando desempenho cpu ram memoria swap disco top htop free uptime df processo load average iowait",
    "category": 11,
    "icon": "activity",
    "tier": "N1",
    "platform": "Linux",
    "specialty": "linux"
  },
  {
    "id": "linux_servicos",
    "title": "Serviço parado ou falha no boot (systemd)",
    "description": "Análise de unidades falhas, estado de serviços e logs detalhados no systemd sem alterações não autorizadas.",
    "keywords": "linux systemd systemctl journalctl servico daemon parado boot falha failed unit log ubuntu debian fedora rhel",
    "category": 11,
    "icon": "settings",
    "tier": "N2",
    "platform": "Linux",
    "specialty": "linux"
  },
  {
    "id": "linux_permissoes",
    "title": "Permissão negada em arquivos, pastas ou sudo no Linux",
    "description": "Leitura de permissões rwx (dono, grupo e outros), grupos do usuário e restrições de sudo com segurança.",
    "keywords": "linux permissao negada permission denied ls id groups sudo chmod chown dono grupo execucao rwx arquivo pasta",
    "category": 11,
    "icon": "lock",
    "tier": "N1",
    "platform": "Linux",
    "specialty": "linux"
  },
  {
    "id": "linux_pacotes",
    "title": "Erro ao instalar ou atualizar pacotes (apt / dnf)",
    "description": "Diagnóstico de trava dpkg/apt em uso, erro de repositório, cache, DNS ou proxy no Ubuntu/Debian e RHEL/Fedora.",
    "keywords": "linux pacotes apt dpkg dnf yum lock trava repositorio cache proxy atualizar instalar erro ubuntu debian fedora rhel",
    "category": 11,
    "icon": "settings",
    "tier": "N2",
    "platform": "Linux",
    "specialty": "linux"
  },
  {
    "id": "linux_disco",
    "title": "Disco cheio, pendrive ou pasta de rede SMB/NFS no Linux",
    "description": "Checagem de espaço livre, esgotamento de inodes, discos externos e montagem segura de compartilhamentos SMB/NFS.",
    "keywords": "linux disco cheio espaco inodes df du lsblk pendrive usb montar mount smb cifs nfs pasta rede compartilhamento",
    "category": 11,
    "icon": "harddrive",
    "tier": "N2",
    "platform": "Linux",
    "specialty": "linux"
  },
  {
    "id": "linux_impressao",
    "title": "Impressora não imprime no Linux (CUPS)",
    "description": "Verificação do serviço CUPS, filas paradas, URI IPP/socket e administração local em localhost:631.",
    "keywords": "linux impressora imprimir cups lpstat lpq fila parada pausada ipp socket localhost 631 spooler ubuntu debian fedora",
    "category": 11,
    "icon": "printer",
    "tier": "N1",
    "platform": "Linux",
    "specialty": "linux"
  },
  {
    "id": "linux_ssh_desktop",
    "title": "Acesso SSH, áudio (PipeWire) e vídeo (Wayland/X11) no Linux",
    "description": "Triagem de conexão SSH (porta 22 e verbose), servidor de áudio PipeWire/PulseAudio e compartilhamento de tela Wayland vs X11.",
    "keywords": "linux ssh porta 22 ss tulpn audio som pipewire pulseaudio pactl video tela compartilhamento wayland x11 xorg reuniao",
    "category": 11,
    "icon": "monitor",
    "tier": "N2",
    "platform": "Linux",
    "specialty": "linux"
  },
  {
    "id": "n2_eventviewer",
    "title": "Análise estruturada de causa raiz no Visualizador de Eventos",
    "description": "Correlacionar o horário exato do incidente nos logs System, Application e Security usando Get-WinEvent, Event ID e provedor antes de intervir.",
    "keywords": "visualizador de eventos eventvwr get-winevent event id system application security logs causa raiz timestamp correlacao n2",
    "category": 12,
    "icon": "activity",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "windows-sistema"
  },
  {
    "id": "n2_bsod_dump",
    "title": "Investigação N2 de Tela Azul (BSOD) e coleta de Minidump",
    "description": "Verificar arquivos em C:\\Windows\\Minidump, cruzar Get-HotFix e drivers recentes, distinguir driver de WHEA/hardware e encaminhar dump ao N3.",
    "keywords": "bsod tela azul minidump crash dump memory.dmp get-hotfix whea bugcheck kernel-power driver hardware n2 n3",
    "category": 12,
    "icon": "monitorx",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "windows-sistema"
  },
  {
    "id": "n2_migracao_perfil",
    "title": "Perfil corrompido e migração segura de estação",
    "description": "Validar arquivos locais fora do OneDrive, assinaturas do Outlook, favoritos, certificados pessoais e chave BitLocker antes de recriar perfil ou trocar o PC.",
    "keywords": "perfil corrompido migracao estacao backup onedrive outlook assinaturas favoritos certificados bitlocker temp userprofile pst n2",
    "category": 12,
    "icon": "refreshcw",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "windows-sistema"
  },
  {
    "id": "n2_edr_conflito",
    "title": "Conflito de EDR/Antivírus ou controle de aplicativos",
    "description": "Diferenciar falso positivo em ferramenta homologada de incidente real coletando caminho, hash, horário e log sem desativar o EDR sem autorização da Segurança.",
    "keywords": "edr antivirus defender bloqueio controle aplicativos applocker wdac hash sha256 quarentena seguranca soc falso positivo n2",
    "category": 12,
    "icon": "shieldalert",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "windows-sistema"
  },
  {
    "id": "n2_gargalo_io",
    "title": "Gargalo intermitente de I/O, disco e vazamento de memória",
    "description": "Diagnosticar fila de disco e latência no Monitor de Recursos (resmon) e crescimento contínuo de memória RAM por processo com Get-Process.",
    "keywords": "gargalo io disco fila latencia vazamento memoria memory leak resmon monitor de recursos get-process workingset ssd ram lentidao intermitente n2",
    "category": 12,
    "icon": "cpu",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "windows-sistema"
  },
  {
    "id": "n2_winre_boot",
    "title": "Recuperação avançada de inicialização (WinRE) sem perder dados",
    "description": "Confirmar chave BitLocker antes de entrar no WinRE e escolher com segurança entre desinstalar atualização, Restauração do Sistema ou Reparo de Inicialização.",
    "keywords": "winre boot inicializacao reparo automatico bitlocker chave recuperacao restauracao do sistema desinstalar atualizacao modo seguranca sem perder dados n2",
    "category": 12,
    "icon": "harddrive",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "windows-sistema"
  },
  {
    "id": "n2_incidente_recorrente",
    "title": "Gestão de problema: falha recorrente em múltiplos usuários",
    "description": "Mapear escopo comum — mesma VLAN, mesma OU/GPO, mesmo update KB ou mesmo servidor — para atacar a causa raiz coletiva em vez de aplicar paliativos.",
    "keywords": "gestao de problema incidente recorrente multiplos usuarios massa vlan sub-rede ou gpo kb atualizacao servidor causa raiz paliativo n2",
    "category": 12,
    "icon": "settings",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "windows-sistema"
  },
  {
    "id": "n2_handoff_n3",
    "title": "Pacote de escalonamento técnico N2 → N3 / Fornecedor",
    "description": "Validar evidências reproduzíveis, testes já executados, logs com timestamp, escopo de impacto e plano de contingência antes de escalonar.",
    "keywords": "escalonamento handoff n2 n3 fornecedor pacote evidencias logs timestamp reproducao escopo impacto contingencia sla chamado completo",
    "category": 12,
    "icon": "lock",
    "tier": "N2",
    "platform": "Windows",
    "specialty": "windows-sistema"
  }
]

export const flowIndex: Record<string, FlowIndexEntry> = {
  "rede": {
    "source": "core",
    "learning": [
      0
    ]
  },
  "impressora": {
    "source": "core",
    "learning": [
      0
    ]
  },
  "lento": {
    "source": "core",
    "learning": [
      0
    ]
  },
  "login": {
    "source": "core",
    "learning": [
      0
    ]
  },
  "email": {
    "source": "core",
    "learning": [
      0
    ]
  },
  "sistema": {
    "source": "core",
    "learning": [
      0
    ]
  },
  "pasta": {
    "source": "core",
    "learning": [
      0
    ]
  },
  "video": {
    "source": "core",
    "learning": [
      0
    ]
  },
  "energia": {
    "source": "core",
    "learning": [
      0
    ]
  },
  "som": {
    "source": "core",
    "learning": [
      0
    ]
  },
  "microfone": {
    "source": "core",
    "learning": [
      0
    ]
  },
  "usb": {
    "source": "core",
    "learning": [
      0
    ]
  },
  "instavel": {
    "source": "additional",
    "learning": [
      0,
      1
    ]
  },
  "ip": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "compartilhada": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "azul": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "ram": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "disco": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "calor": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "driver": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "dominio": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "vpn": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "atualizacao": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "bitlocker": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "onedrive": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "certificado": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "reuniao": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "bluetooth": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "dock": {
    "source": "additional",
    "learning": [
      1
    ]
  },
  "dns": {
    "source": "networkAccess",
    "learning": [
      1
    ]
  },
  "proxy": {
    "source": "networkAccess",
    "learning": [
      1
    ]
  },
  "wifisinal": {
    "source": "networkAccess",
    "learning": [
      1
    ]
  },
  "cativo": {
    "source": "networkAccess",
    "learning": [
      1
    ]
  },
  "macnac": {
    "source": "networkAccess",
    "learning": [
      1
    ]
  },
  "velocidade": {
    "source": "networkAccess",
    "learning": [
      1
    ]
  },
  "ipv6": {
    "source": "networkAccess",
    "learning": [
      1
    ]
  },
  "roteamento": {
    "source": "networkAccess",
    "learning": [
      1,
      2
    ]
  },
  "redepublica": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "ponto": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "mfa": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "hello": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "senhaexp": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "perfiltemp": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "uac": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "entraid": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "rdp": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "cofre": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "gpo": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "licencawin": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "contaoutro": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "ftp": {
    "source": "networkAccess",
    "learning": [
      2
    ]
  },
  "scanner": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "atolamento": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "qualidade": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "spooler": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "etiqueta": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "liberacao": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "pdfprint": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "configprint": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "bootloop": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "iniciolento": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "explorer": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "menupesq": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "defender": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "relogio": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "c_cheio": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "notificacao": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "area_transf": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "idioma": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "acessibilidade": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "apppadrao": {
    "source": "printSystem",
    "learning": [
      2
    ]
  },
  "bateria": {
    "source": "hardwareMedia",
    "learning": [
      2
    ]
  },
  "touchpad": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "tecladonote": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "usbc": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "telapis": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "suspensao": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "biometria": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "pendrive": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "ruido": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "webcam": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "eco": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "headset": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "projetor": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "compartilha": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "audiobaixo": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "video_trava": {
    "source": "hardwareMedia",
    "learning": [
      3
    ]
  },
  "excel": {
    "source": "appsCloud",
    "learning": [
      3
    ]
  },
  "officeativ": {
    "source": "appsCloud",
    "learning": [
      3
    ]
  },
  "navegador": {
    "source": "appsCloud",
    "learning": [
      3
    ]
  },
  "pdf": {
    "source": "appsCloud",
    "learning": [
      3
    ]
  },
  "teamsmsg": {
    "source": "appsCloud",
    "learning": [
      3
    ]
  },
  "sharepoint": {
    "source": "appsCloud",
    "learning": [
      3
    ]
  },
  "anexo": {
    "source": "appsCloud",
    "learning": [
      3
    ]
  },
  "calendario": {
    "source": "appsCloud",
    "learning": [
      3
    ]
  },
  "assinatura": {
    "source": "appsCloud",
    "learning": [
      3
    ]
  },
  "apptrava": {
    "source": "appsCloud",
    "learning": [
      3
    ]
  },
  "instalacao": {
    "source": "appsCloud",
    "learning": [
      3
    ]
  },
  "arquivoemuso": {
    "source": "appsCloud",
    "learning": [
      3
    ]
  },
  "zip": {
    "source": "appsCloud",
    "learning": [
      3
    ]
  },
  "nac8021x": {
    "source": "corpNetwork"
  },
  "vlan_segmento": {
    "source": "corpNetwork"
  },
  "dns_corporativo": {
    "source": "corpNetwork"
  },
  "proxy_ssl": {
    "source": "corpNetwork"
  },
  "vpn_avancada": {
    "source": "corpNetwork"
  },
  "latencia_jitter": {
    "source": "corpNetwork"
  },
  "dhcp_escopo": {
    "source": "corpNetwork"
  },
  "mtu_fragmentacao": {
    "source": "corpNetwork"
  },
  "ponto_rack": {
    "source": "networkInfra"
  },
  "switch_poe": {
    "source": "networkInfra"
  },
  "wifi_corporativo": {
    "source": "networkInfra"
  },
  "firewall_nat": {
    "source": "networkInfra"
  },
  "nobreak_rack": {
    "source": "networkInfra"
  },
  "telefonia_voip": {
    "source": "networkInfra"
  },
  "confianca_ad": {
    "source": "identityAd"
  },
  "kerberos_ntlm": {
    "source": "identityAd"
  },
  "bloqueio_recorrente": {
    "source": "identityAd"
  },
  "gpo_conflito": {
    "source": "identityAd"
  },
  "entra_hibrido": {
    "source": "identityAd"
  },
  "acesso_condicional": {
    "source": "identityAd"
  },
  "replicacao_dc": {
    "source": "identityAd"
  },
  "certificado_adcs": {
    "source": "identityAd"
  },
  "exchange_ndr": {
    "source": "microsoft365"
  },
  "caixa_compartilhada": {
    "source": "microsoft365"
  },
  "outlook_novo_classico": {
    "source": "microsoft365"
  },
  "teams_corporativo": {
    "source": "microsoft365"
  },
  "onedrive_limites": {
    "source": "microsoft365"
  },
  "sharepoint_permissoes": {
    "source": "microsoft365"
  },
  "licenca_m365": {
    "source": "microsoft365"
  },
  "intune_conformidade": {
    "source": "microsoft365"
  },
  "diagnostico_fabricante": {
    "source": "multiVendor"
  },
  "dock_multifabricante": {
    "source": "multiVendor"
  },
  "mac_corporativo": {
    "source": "multiVendor"
  },
  "impressora_fabricante": {
    "source": "multiVendor"
  },
  "linux_rede": {
    "source": "linuxSupport"
  },
  "linux_desempenho": {
    "source": "linuxSupport"
  },
  "linux_servicos": {
    "source": "linuxSupport"
  },
  "linux_permissoes": {
    "source": "linuxSupport"
  },
  "linux_pacotes": {
    "source": "linuxSupport"
  },
  "linux_disco": {
    "source": "linuxSupport"
  },
  "linux_impressao": {
    "source": "linuxSupport"
  },
  "linux_ssh_desktop": {
    "source": "linuxSupport"
  },
  "n2_eventviewer": {
    "source": "advancedN2"
  },
  "n2_bsod_dump": {
    "source": "advancedN2"
  },
  "n2_migracao_perfil": {
    "source": "advancedN2"
  },
  "n2_edr_conflito": {
    "source": "advancedN2"
  },
  "n2_gargalo_io": {
    "source": "advancedN2"
  },
  "n2_winre_boot": {
    "source": "advancedN2"
  },
  "n2_incidente_recorrente": {
    "source": "advancedN2"
  },
  "n2_handoff_n3": {
    "source": "advancedN2"
  }
}

export const flowSummaryById = new Map<string, FlowSummary>(flowSummaries.map((f) => [f.id, f]))
export const flowSummarySearch = new Map<string, string>(
  flowSummaries.map((f) => [
    f.id,
    normalize([f.title, f.description, f.keywords, f.tier ?? 'N1', f.platform ?? 'Windows'].join(' ')),
  ]),
)
