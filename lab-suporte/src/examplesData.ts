import { networkAccessExamples } from './catalog/networkAccess'
import { printSystemExamples } from './catalog/printSystem'
import { hardwareMediaExamples } from './catalog/hardwareMedia'
import { appsCloudExamples } from './catalog/appsCloud'

export const examples: Record<string, [string, string]> = {
  'rede.wifi': [
    'Rede-Corporativa · Conectado, sem internet\nRede-Visitantes · Disponível',
    'Se estiver conectado à rede autorizada do setor, marque Sim mesmo aparecendo “sem internet”. Se estiver em Visitantes ou desconectado, marque Não.',
  ],
  'rede.cabo': [
    'Ethernet · Conectado (ou Sem acesso à internet)\nvs.\nEthernet · Cabo de rede desconectado',
    'Marque Sim se o adaptador Ethernet detectar enlace (mesmo sem internet). Se aparecer “Cabo desconectado” ou adaptador ausente, marque Não.',
  ],
  'rede.ip': [
    'Adaptador Ethernet\nEndereço IPv4 . . . . 192.168.1.20\nGateway Padrão . . . 192.168.1.1',
    'Neste exemplo, marque Sim. Para a próxima pergunta, use o número da linha Gateway Padrão do seu PC. Se o IPv4 for 169.254.10.8 e o gateway estiver em branco, marque Não.',
  ],
  'rede.gateway': [
    'Resposta de 192.168.1.1: bytes=32 tempo=2ms TTL=64',
    'Marque Sim se a resposta vier do gateway consultado. “Host de destino inacessível” é Não, mesmo se a linha começar com “Resposta de”.',
  ],
  'rede.comparar': [
    'ping 192.168.1.1 → Esgotado o tempo limite\nPortal interno no navegador → Carregou normalmente',
    'Marque Sim se o serviço original funcionar mesmo com ping bloqueado. Muitas redes corporativas bloqueiam ICMP sem impedir o tráfego web.',
  ],
  'rede.externo': [
    'Esgotado o tempo limite do pedido.\nEnviados = 4, Recebidos = 0',
    'Marque Não. Na próxima etapa, confira se uma página abre. Pode haver conexão mesmo sem resposta ao ping.',
  ],
  'rede.dns': [
    'Servidor:  dns.exemplo\nAddress:   192.168.1.1\n\nNome:      exemplo.test\nAddress:   192.0.2.15',
    'Neste modelo fictício, marque Sim. O endereço que interessa está sob o nome consultado. Se aparecer só o servidor e depois um erro, marque Não.',
  ],
  'impressora.online': [
    'HP Setor Financeiro · Offline\n(Menu da fila: [✓] Usar impressora offline)',
    'Marque Sim se a impressora aparecer marcada como Offline no Windows. Se estiver “Pronta” ou “Ociosa”, marque Não.',
  ],
  'impressora.fila': [
    'Trabalho 1   Erro       09:10\nTrabalho 2   Aguardando 09:15',
    'Marque Sim se o primeiro item continuar em erro sem avançar. Se não houver trabalhos ou eles estiverem saindo, marque Não.',
  ],
  'lento.disco': [
    'CPU 18%    Memória 58%    Disco 100%',
    'Marque Sim se a coluna Disco permanecer assim durante a lentidão. O espaço livre em GB aparece em outro lugar, em Este Computador.',
  ],
  'lento.cpu': [
    'CPU 98%    Memória 48%    Disco 4%',
    'Marque Sim se a CPU ficar neste nível durante a lentidão. Anote o primeiro processo ao ordenar pela CPU.',
  ],
  'lento.memoria': [
    'Em uso 7,6 GB    Disponível 0,4 GB\nTotal 8 GB',
    'Se esses números persistirem durante a falha, marque Sim. Cerca de 95% da memória está em uso.',
  ],
  'login.start': [
    '“Sua conta foi bloqueada.”',
    'Marque Sim para esse aviso. Se aparecer apenas “Usuário ou senha incorretos”, marque Não e confira as próximas orientações sem insistir no acesso.',
  ],
  'login.permissao': [
    'Login no sistema → Sucesso\nMenu Relatórios → “Acesso negado / Sem permissão”',
    'Marque Sim quando a pessoa consegue autenticar mas o sistema bloqueia uma função específica. Isso indica perfil de acesso, não senha.',
  ],
  'login.teclado': [
    'Layout: PTB2 (ABNT2) · Caps Lock desligado · Num Lock ligado\nConta: usuario@empresa.local',
    'Marque Sim somente após conferir se o nome da conta, o domínio/e-mail e o layout do teclado estão corretos.',
  ],
  'email.start': [
    'Outlook desktop → Erro de envio\nWebmail (navegador) → Envia e recebe normalmente',
    'Neste cenário, marque Não (o webmail funciona, então o foco inicial é o cliente local). Se o webmail também falhar, marque Sim.',
  ],
  'email.cliente': [
    'Outlook abre · Caixa de Entrada visível\nRodapé: “Trabalhando Offline” ou “Desconectado”',
    'Se o aplicativo abrir e exibir as pastas (mesmo sem sincronizar), marque Sim. Se travar na tela inicial ou fechar sozinho, marque Não.',
  ],
  'email.cota': [
    '“Sua caixa de correio está quase cheia / cota excedida”\n99% de 50 GB utilizados',
    'Marque Sim se houver aviso explícito de cota ou limite atingido. Não exclua mensagens sem consentimento do titular.',
  ],
  'sistema.outro': [
    'Chrome → Erro HTTP 500 / tela em branco\nEdge (homologado) → Sistema abre normalmente',
    'Marque Sim se o mesmo endereço oficial abrir em outro navegador aprovado. Isso aponta para cache, perfil ou extensão do primeiro navegador.',
  ],
  'pasta.start': [
    '“Você não tem permissão para acessar este recurso.”',
    'Marque Sim. Se o aviso for “Caminho de rede não encontrado” (0x80070035), marque Não para conferir a conexão.',
  ],
  'pasta.atalho': [
    'Atalho na área de trabalho → Erro\n\\\\servidor-oficial\\pasta no Explorador → Abre normalmente',
    'Marque Sim se o caminho UNC oficial abrir diretamente no Explorador. Isso indica atalho quebrado ou letra de unidade desmapeada.',
  ],
  'video.fonte': [
    'Cabo conectado na porta HDMI 1\nMenu do monitor selecionado em DisplayPort',
    'Neste exemplo, marque Não — a entrada selecionada no monitor diverge do cabo conectado.',
  ],
  'som.start': [
    'Dispositivo de saída atual: Monitor HDMI (sem alto-falante)\nEsperado: Headset USB Corporativo',
    'Neste cenário, marque Não — selecione primeiro a saída de áudio correta antes de investigar volume ou driver.',
  ],
  'microfone.entrada': [
    'Configurações › Som › Entrada: Headset USB\nBarra de volume de teste oscila ao falar',
    'Marque Sim se a barra de nível reagir à voz no Windows. Isso indica que o microfone funciona no sistema e o ajuste está no aplicativo de chamada.',
  ],
  'usb.start': [
    'No sistema ERP → teclado não digita\nNo Bloco de Notas / menu Iniciar → teclado digita normalmente',
    'Marque Sim se o teclado ou mouse responder normalmente fora do aplicativo com falha. Isso afasta defeito físico do periférico.',
  ],
  'usb.carga': [
    'Mouse sem fio · chave inferior em ON · LED acende ao clicar\nReceptor USB conectado diretamente à porta da estação',
    'Marque Sim somente após confirmar chave ligada e pilhas/bateria com carga. Se não acender nada ou falhar ao trocar pilhas, marque Não.',
  ],
  'energia.start': [
    'Botão power pressionado → LED frontal acende e ventoinha gira\nvs.\nNenhum LED, som ou resposta elétrica',
    'Marque Sim se houver qualquer sinal elétrico (LED, ventoinha, bipe ou teclado acendendo). Ausência total de sinal conta como Não.',
  ],
  'energia.tela': [
    'Logo do fabricante aparece → trava em “Preparando Reparo Automático”\nvs.\nTela totalmente apagada mesmo com LED do gabinete aceso',
    'Marque Sim se aparecer qualquer imagem, logo ou texto na tela durante a inicialização. Tela preta total conta como Não.',
  ],
  'bitlocker.start': [
    'Portas USB da estação: 1 pendrive pessoal conectado\nTela exibida: “Recuperação do BitLocker”',
    'Marque Sim se houver qualquer pendrive, HD externo ou mídia removível conectada que possa alterar a ordem de inicialização.',
  ],
  'onedrive.start': [
    'Navegador → OneDrive Web / SharePoint → Pastas abrem normalmente\nComputador → Pasta local não recebe arquivos novos',
    'Marque Sim quando o portal web funciona com a conta do titular. Isso isola o foco no cliente local do Windows.',
  ],
  'onedrive.motivo': [
    'Disco C: 42 GB livres · Cota OneDrive: 180 GB de 1 TB usados\nAviso: “Não é possível sincronizar: nome com caractere inválido”',
    'Marque Sim quando há espaço livre local e na nuvem (o bloqueio é pausa, login ou conflito/nome de arquivo). Se algum espaço estiver esgotado, marque Não.',
  ],
  'instavel.start': [
    'Portal A · 12 segundos\nPortal B · 15 segundos\nPasta local · sem atraso',
    'Neste cenário, marque Sim. As duas consultas apresentam atraso, mas a comparação não localiza sozinha a falha.',
  ],
  'ip.start': [
    'Log Sistema · Origem: Tcpip · ID do Evento: 4199\n“O sistema detectou um conflito de endereço IP…”',
    'Marque Sim se houver alerta do Windows ou evento 4199 no horário da falha. Anote adaptador e horário sem expor dados sensíveis.',
  ],
  'ip.auto': [
    'Adaptador Ethernet\nDHCP Habilitado . . . Sim',
    'Marque Sim apenas no adaptador ativo. O campo informa a configuração, não se uma concessão foi recebida.',
  ],
  'ip.link': [
    'Endereço IPv4 de Configuração Automática . . . 169.254.42.19\nGateway Padrão . . . (vazio)',
    'Marque Sim para 169.254.x.x (APIPA) ou ausência de IPv4. Isso indica que o cliente não recebeu concessão DHCP válida.',
  ],
  'compartilhada.start': [
    'Lista no Windows: “HP_Recepcao em srv-print01”\nNome oficial informado pela TI: “HP_Recepcao em srv-print01”',
    'Marque Sim quando a fila publicada com o nome oficial aparecer na estação. Nomes antigos ou de outro servidor contam como Não.',
  ],
  'compartilhada.todos': [
    'Estação A · fila do setor offline\nEstação B · mesma fila pronta e imprimindo',
    'Aqui a resposta é Não. A fila funciona em outra estação, então priorize a configuração local.',
  ],
  'azul.start': [
    'STOP CODE · MEMORY_MANAGEMENT',
    'Marque Sim para um código observado. A palavra MEMORY não comprova falha física na RAM.',
  ],
  'azul.repete': [
    '10/12 09:15 · WHEA_UNCORRECTABLE_ERROR\n13/12 14:40 · WHEA_UNCORRECTABLE_ERROR',
    'Marque Sim quando o mesmo código ocorreu em incidentes distintos. Um único evento isolado conta como Não.',
  ],
  'ram.start': [
    'Log Sistema · Origem: MemoryDiagnostics-Results\n“O Diagnóstico de Memória do Windows detectou um erro de hardware”',
    'Marque Sim somente se houver registro explícito de erro de um diagnóstico já executado. Se não houver exame registrado, marque Não.',
  ],
  'ram.uso': [
    'Disponível antes · 4,2 GB\nDurante a falha · 180 MB',
    'Se a redução coincide com a lentidão, marque Sim. Registre a tarefa e a memória em uso.',
  ],
  'disco.start': [
    'Log Sistema · Origem: disk · ID 7 (bloco defeituoso) ou ID 153\nAviso: “Confiabilidade do dispositivo degradada”',
    'Marque Sim diante de aviso crítico, erros repetidos de leitura/E/S ou ruído mecânico anormal. Priorize a proteção dos dados.',
  ],
  'disco.livre': [
    'Espaço livre · 1,5 GB\nEspaço necessário · 4 GB',
    'Neste exemplo, marque Sim. A tarefa não cabe no disco, mas isso não comprova defeito.',
  ],
  'calor.start': [
    'Desligamento espontâneo após aviso térmico',
    'Marque Sim e interrompa a verificação. Não tente repetir a condição.',
  ],
  'driver.start': [
    'Gerenciador de Dispositivos › Adaptadores de rede\nIntel(R) Wi-Fi 6 AX201 (com triângulo amarelo)',
    'Marque Sim se o dispositivo correto aparecer listado (mesmo com ícone de alerta). Se não aparecer ou for genérico não identificável, marque Não.',
  ],
  'driver.aviso': [
    'Estado do dispositivo · Código 28\n“Os drivers para este dispositivo não estão instalados.”',
    'Marque Sim. Registre o código observado sem instalar pacotes por tentativa.',
  ],
  'dominio.start': [
    '“Falha na relação de confiança entre esta estação de trabalho e o domínio primário.”',
    'Marque Sim se a mensagem indicar o vínculo da estação. Um aviso de senha inválida pede outra análise.',
  ],
  'dominio.servico': [
    '“Não há servidores de logon disponíveis no momento para atender à solicitação de logon.”',
    'Marque Sim para avisos de domínio ou servidor de logon indisponível. Verifique se há rede corporativa ou VPN pré-logon.',
  ],
  'vpn.start': [
    'Sem VPN: site externo permitido abre normalmente\nCom VPN desconectada: sem acesso à intranet (esperado)',
    'Marque Sim se a internet base funcionar antes de conectar a VPN. Se a política exigir VPN sempre ativa, escolha “Não se aplica”.',
  ],
  'vpn.estado': [
    'Perfil corporativo · Conectando…',
    'A resposta é Não enquanto a sessão não estiver estabelecida. Não inicie conexões em paralelo.',
  ],
  'atualizacao.start': [
    'Windows Update · “Reinicialização pendente”\nBotão exibido: Reiniciar agora',
    'Marque Sim se o Windows solicitar reinício para concluir atualizações já baixadas. Combine o momento com o usuário.',
  ],
  'atualizacao.falha': [
    'Mesmo pacote KB · ontem falhou (0x80240034), hoje instalado com êxito',
    'Marque Não. Considere o registro mais recente do pacote correto.',
  ],
  'bitlocker.id': [
    'Recuperação do BitLocker\nID da chave de recuperação: A1B2C3D4-…',
    'Marque Sim se o ID aparecer na tela. Anote os 8 primeiros caracteres e o patrimônio para a equipe localizar a chave no AD/Entra ID.',
  ],
  'onedrive.app': [
    'OneDrive · Ícone com X vermelho ou pausa\n“Sincronização pausada” ou “1 arquivo não pôde ser sincronizado”',
    'Marque Sim quando o cliente exibir um aviso claro de pausa, login, espaço ou arquivo. Se o ícone sumiu da bandeja, marque Não.',
  ],
  'certificado.start': [
    'Get-Date → 13/12/2026 14:22:10\nRelógio de referência → 13/12/2026 14:22:12',
    'Marque Sim quando data, hora e fuso conferem (desvio pequeno). Diferenças de vários minutos, dia ou ano contam como Não.',
  ],
  'certificado.token': [
    'certmgr.msc › Pessoal › Certificados\nEmitido para: Titular · Válido até: 10/11/2027',
    'Marque Sim se a leitora/token estiver reconhecida e a data de validade do certificado não estiver vencida.',
  ],
  'reuniao.periferico': [
    'Privacidade › Câmera: Acesso à câmera [Ativado]\nPermitir que aplicativos da área de trabalho acessem [Ativado]',
    'Marque Sim se a trava física da lente estiver aberta e as permissões de Câmera/Microfone estiverem ativadas no Windows.',
  ],
  'bluetooth.start': [
    'Configurações › Bluetooth e dispositivos\nBluetooth [Ativado] · Modo Avião [Desativado]',
    'Marque Sim se a chave de Bluetooth aparecer normalmente. Se o botão tiver sumido das Configurações, marque Não.',
  ],
  'dock.start': [
    'Configurações › Sistema › Tela\n[ 1 ]  [ 2 ]  · Modo: Estender estes vídeos',
    'Marque Sim se o Windows mostrar mais de uma tela numerada. Se aparecer apenas a tela 1 mesmo com o monitor ligado, marque Não.',
  ],
  ...networkAccessExamples,
  ...printSystemExamples,
  ...hardwareMediaExamples,
  ...appsCloudExamples,
}
