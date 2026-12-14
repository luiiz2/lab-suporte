export const baseExamples: Record<string, [string, string]> = {
  'rede.wifi': [
    'Corp-WiFi        Conectado, sem internet\nCorp-Visitantes  Aberto',
    'Repare no nome da rede onde está escrito “Conectado”. O aviso “sem internet” logo embaixo não significa rede errada — só indica que o Wi-Fi fechou, mas a conexão parou depois dele e precisa passar pelo teste de IP.',
  ],
  'rede.cabo': [
    'Ethernet · Rede 2 · Sem acesso à internet   (cabo detectado)\nEthernet · Cabo de rede desconectado        (sem link físico)',
    'Mesmo com o alerta “Sem acesso à internet”, o primeiro caso já comprova que o cabo e a placa deram sinal de link. Só trate como falha física quando aparecer “Cabo de rede desconectado” ou quando o adaptador Ethernet sumir da tela.',
  ],
  'rede.ip': [
    'Adaptador Ethernet Ethernet:\n   Endereço IPv4. . . . . . . . : 10.20.4.85\n   Máscara de Sub-rede . . . . . : 255.255.255.0\n   Gateway Padrão . . . . . . . : 10.20.4.1\n\nExemplo com falha de DHCP (APIPA):\n   Endereço IPv4 de Configuração Automática : 169.254.18.42\n   Gateway Padrão . . . . . . . :',
    'Ignore os blocos marcados como “Mídia desconectada” e foque só no adaptador ativo. Um IP começando com 169.254 (APIPA) com Gateway em branco é o sinal clássico de que o computador não recebeu resposta do servidor DHCP. Guarde o número do Gateway Padrão para o ping da próxima etapa.',
  ],
  'rede.gateway': [
    'Resposta de 10.20.4.1: bytes=32 tempo=2ms TTL=64\n\nPegadinha comum (isso NÃO é resposta válida):\nResposta de 10.20.4.85: Host de destino inacessível.',
    'Olhe sempre qual IP abriu a linha: resposta válida vem do próprio Gateway, acompanhada de tempo em ms e TTL. Se a linha começar com o IP do seu próprio PC avisando “Host de destino inacessível” ou mostrar “Esgotado o tempo limite”, o pacote não chegou ao roteador.',
  ],
  'rede.comparar': [
    'cmd:        ping 10.20.4.1  →  Esgotado o tempo limite do pedido.\nNavegador:  https://intranet.empresa.local  →  Página abre normal',
    'Não se assuste se o ping falhar mas a página interna carregar após Ctrl + F5: muitos roteadores corporativos bloqueiam pacotes ICMP de propósito por segurança, mantendo o tráfego web liberado.',
  ],
  'rede.externo': [
    'Disparando 8.8.8.8 com 32 bytes de dados:\nResposta de 8.8.8.8: bytes=32 tempo=14ms TTL=117\nPacotes: Enviados = 4, Recebidos = 4, Perdidos = 0 (0% de perda)',
    'Receber resposta de um IP numérico prova que a internet sai da empresa direitinho — mesmo que sites pelo nome ainda não abram. Se todos os 4 pacotes derem tempo esgotado, ainda vale testar um site no navegador caso o firewall bloqueie ping externo.',
  ],
  'rede.dns': [
    'Servidor:  dns-interno.empresa.local\nAddress:   10.20.1.10\n\nNão é resposta de autorização:\nNome:      google.com\nAddresses: 142.250.219.14',
    'O pulo do gato no nslookup é ignorar o primeiro bloco (que só mostra quem é o seu servidor DNS) e ler o bloco de baixo, em “Nome / Addresses”. O aviso “Não é resposta de autorização” é totalmente normal — o que importa é trazer um IP para o site consultado.',
  ],
  'impressora.online': [
    'Fila: HP LaserJet Financeiro - Offline\nMenu Impressora:\n  [✓] Usar impressora offline\n  [ ] Pausar impressão',
    'Na janela da fila clássica, o status aparece logo na barra de título e dentro do menu Impressora. Quando “Usar impressora offline” ou “Pausar impressão” está ticado, o Windows segura tudo na fila mesmo com o equipamento ligado na mesa.',
  ],
  'impressora.fila': [
    'Nome do Documento    Status              Enviado\nRelatorio_Mes.pdf    Erro - Imprimindo   09:12\nBoleto_04.pdf        Aguardando          09:15',
    'Olhe sempre a primeira linha do topo. Um único arquivo preso em “Erro - Imprimindo” ou travado em “Excluindo” segura todos os documentos que vierem atrás dele. Ignore arquivos grandes cuja coluna “Tamanho” ainda esteja crescendo.',
  ],
  'lento.disco': [
    'Gerenciador de Tarefas › Processos\nCPU: 14%  |  Memória: 52%  |  Disco: 100%\nTop processo: System / Windows Modules Installer Worker',
    'A coluna Disco mostra fila de leitura e gravação no momento, não espaço em GB. Um pico rápido de 100% ao abrir um app é normal; o problema é quando ela fica grudada em 95%–100% por um minuto seguido enquanto o PC congela.',
  ],
  'lento.memoria': [
    'Desempenho › Memória (8,0 GB)\nEm uso (Compactada): 7,5 GB    Disponível: 420 MB\nProcessos topo: Chrome (3,8 GB) · Teams (1,2 GB)',
    'Quando sobram menos de 500 MB livres em uma máquina de 8 GB, o Windows começa a jogar dados para o disco e alternar janelas fica lento. Vale conferir também o “Tempo de atividade” na aba CPU para ver se o PC está dias sem reiniciar.',
  ],
  'lento.cpu': [
    'Desempenho › CPU\nUtilização: 99%   |   Velocidade: 0,79 GHz (travada baixa)\nou processo preso: Microsoft Edge (78% CPU contínuo)',
    'Além de olhar qual processo está no topo da coluna CPU, dê uma espiada na linha “Velocidade” na aba Desempenho: um processador travado abaixo de 0,80 GHz geralmente aponta para superaquecimento ou carregador/modo de energia limitado.',
  ],
  'login.start': [
    '“A conta referenciada está bloqueada no momento e pode não permitir logon.”\n“Sua senha expirou e precisa ser alterada.”',
    'Essas mensagens já fecham o diagnóstico de bloqueio ou expiração sem precisar testar mais nada. Evite tentar a senha “só mais uma vez”, porque cada tentativa extra pode renovar o tempo de bloqueio.',
  ],
  'login.permissao': [
    'Barra superior: Logado como maria.silva@empresa.com\nAo abrir Financeiro › Relatórios: “403 - Você não tem permissão para acessar este módulo”',
    'Repare que a pessoa já passou da tela de senha e aparece autenticada no topo do sistema. Quando o bloqueio só acontece ao clicar em uma função específica, a senha está boa e o que falta é perfil de acesso.',
  ],
  'login.teclado': [
    'Canto da tela de login:  ENG (Inglês)  →  trocar para PTB2 (ABNT2)\nOpções de entrada:       [PIN] selecionado em vez de [Senha]',
    'No layout ENG, caracteres como @, /, ç e sinais mudam de lugar, fazendo a senha parecer errada. Confira também a luz do Caps Lock, o Num Lock e o ícone de chave (Senha) vs. teclado numérico (PIN) embaixo da caixa de digitação.',
  ],
  'email.start': [
    'Outlook no PC:    Caixa de Entrada parada desde ontem às 16h\nWebmail (Chrome): E-mails novos de hoje já estão todos lá',
    'A comparação com o webmail é o atalho mais rápido do suporte de e-mail: se as mensagens novas já chegaram no navegador, a conta e o servidor estão saudáveis e o ajuste é só no Outlook instalado.',
  ],
  'email.cliente': [
    'Rodapé do Outlook Clássico:\n“Trabalhando Offline”   ou   “Senha necessária”   ou   “Desconectado”',
    'Olhe sempre a faixinha fina no canto inferior direito do Outlook. Mesmo com as pastas visíveis na tela, se ali estiver escrito “Trabalhando Offline” ou “Senha necessária”, o Outlook não vai enviar nem baixar mensagens.',
  ],
  'email.cota': [
    'Banner no topo: “Sua caixa de correio está cheia (49,8 GB de 50 GB)”\nRetorno (NDR):  552 5.2.2 Mailbox full / Quota exceeded',
    'Confirme se o aviso de cota é da caixa do próprio usuário e não da caixa do destinatário — quando o retorno diz que a caixa de quem ia receber está lotada, a conta daqui está normal.',
  ],
  'sistema.outro': [
    'Chrome (aba normal):            Tela branca / erro ao carregar\nChrome (Ctrl+Shift+N) ou Edge:  Sistema abre normalmente',
    'Quando o sistema abre limpo na aba anônima ou em outro navegador, você já eliminou queda de servidor e bloqueio de rede: o culpado quase sempre é cookie antigo, cache corrompido ou alguma extensão instalada.',
  ],
  'pasta.start': [
    'Permissão:  “\\\\srv-arq\\Financeiro não está acessível. Acesso negado.”\nRede/Rota:  “O Windows não pode acessar \\\\srv-arq\\Financeiro (0x80070035 - Caminho de rede não encontrado)”',
    'Repare na diferença entre as duas mensagens: “Acesso negado” mostra que o PC chegou até o servidor e foi barrado por permissão; já o código 0x80070035 significa que o computador nem encontrou o servidor na rede.',
  ],
  'pasta.atalho': [
    'Unidade Z: (em Este Computador):   X vermelho / Erro ao reconectar\nWindows + R › \\\\srv-arq\\Comercial: Pasta abre na hora com os arquivos',
    'Abrir pelo caminho UNC direto (com duas barras invertidas) prova que a rede, o DNS e a permissão estão perfeitos. Aí basta remapear a letra da unidade ou corrigir o atalho quebrado.',
  ],
  'video.fonte': [
    'Traseira do monitor:  Cabo ligado na porta HDMI 1\nTela (botão Source):  Selecionado em DisplayPort → “No Signal”',
    'Muitos monitores não trocam de entrada sozinhos quando alguém muda o cabo de porta ou usa um adaptador novo. Conferir a etiqueta ao lado do conector físico evita condenar monitor e cabo bons.',
  ],
  'video.segundaTela': [
    'Atalho Windows + P:\n  [•] Somente tela do computador   ← desativa o monitor externo\n  [ ] Duplicar\n  [ ] Estender',
    'Se a tela do notebook está acesa mostrando o Windows, o PC não travou — o segundo monitor provavelmente está desativado em Windows + P ou precisa ser detectado em Sistema › Tela.',
  ],
  'energia.start': [
    'Sinal elétrico presente:  LED Power acende, ventoinha gira ou Caps Lock pisca\nSem sinal algum:          Nenhum LED (nem do carregador), nenhum som, nada aquece',
    'Não confunda a luzinha de energia do monitor com a do computador. Qualquer LED no gabinete/notebook ou som de ventoinha já conta como equipamento energizado — mesmo que a tela continue preta.',
  ],
  'energia.tela': [
    'Falha de boot:  Logo Dell/Lenovo → “No Bootable Device” ou “Preparando Reparo Automático”\nSem vídeo:      Tela completamente preta (ou só “Sem sinal” gerado pelo monitor)',
    'O aviso “Sem sinal” vem do próprio monitor e não conta como imagem do PC. Já o logotipo da fabricante ou qualquer mensagem de erro do Windows mostra que a placa de vídeo funcionou e o travamento está no boot.',
  ],
  'som.start': [
    'Configurações › Sistema › Som › Saída:\n  (•) LG IPS FULLHD (Monitor HDMI — sem alto-falante)\n  ( ) Headset USB Jabra  ← saída que deveria estar marcada',
    'Ao conectar um monitor HDMI ou uma dock station, o Windows costuma trocar a saída padrão sozinho para o monitor, mesmo quando ele nem tem alto-falante embutido.',
  ],
  'microfone.entrada': [
    'Sistema › Som › Entrada:  Headset USB\nTestar microfone:  [██████░░░░]  (barra azul oscila ao falar)',
    'Peça para a pessoa falar uma frase normal em vez de assoprar no fone. Se a barrinha azul mexer aqui no Windows, o microfone está bom e o ajuste será só na escolha de dispositivo ou permissão dentro do Teams/Meet.',
  ],
  'usb.start': [
    'Sistema ERP:     Cursor trava e teclas não digitam\nBloco de Notas:  Digitação e cliques funcionam normalmente',
    'Testar no Bloco de Notas leva 5 segundos e evita trocar mouse, teclado ou mexer em porta USB quando o único travado era o aplicativo aberto.',
  ],
  'usb.carga': [
    'Mouse sem fio (parte de baixo):\n  Chave: ON   |   LED de status: apagado ou piscando vermelho\nWindows › Bluetooth:  “Mouse — Bateria 5%”',
    'Em mouses ópticos modernos o sensor nem sempre tem luz vermelha visível, mas quase todos têm um LED de status perto da chave ON/OFF. Na dúvida com pilhas antigas, testar pilhas novas já tira a teima na hora.',
  ],
}
