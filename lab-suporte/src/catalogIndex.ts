import { normalize } from './tickets'

export type FlowSummary = {
  id: string
  title: string
  description: string
  keywords: string
  category?: number
  icon?: string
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
    "keywords": "atualização update kb atualização pendente windows 10 11 0x80070002"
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
    "title": "Copiar e colar (Ctrl+C / Ctrl+V) parou",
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
    "description": "HDMI da mesa sem sinal, resolução incompatível ou projeção Win + P.",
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
    "description": "Caminho longo (>255 caracteres), caractere inválido, pausa ou só leitura.",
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
    "description": "Pasta compactada inválida, caminho longo (>260 caracteres) ou formato 7z/RAR.",
    "keywords": "zip rar 7z compactado descompactar extrair invalido corrompido caminho longo 260 utf-8 erro",
    "category": 7,
    "icon": "folderopen"
  }
]

export const flowSummaryById = new Map<string, FlowSummary>(flowSummaries.map((f) => [f.id, f]))
export const flowSummarySearch = new Map<string, string>(
  flowSummaries.map((f) => [f.id, normalize([f.title, f.keywords, f.description].join(' '))]),
)
