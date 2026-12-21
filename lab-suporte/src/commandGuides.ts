import type { VisualId } from './visuals/types'

export type CommandShell = 'CMD' | 'PowerShell' | 'Atalho' | 'Bash'
export type CommandPrivilege = 'Padrão' | 'Administrador' | 'Depende da política'

export interface CommandGuide {
  id: string
  shell: CommandShell
  command: string
  inLibrary?: boolean
  privilege: CommandPrivilege
  summary: string
  syntaxParts: [token: string, meaning: string][]
  lookFor: [field: string, meaning: string][]
  normalSample: string
  abnormalSample: string
  pitfalls: string[]
  visual?: VisualId
  relatedFlows?: string[]
  match: RegExp
}

export const commandGuides: CommandGuide[] = [
  {
    id: 'ipconfig-all',
    shell: 'CMD',
    command: 'ipconfig /all',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe configuração detalhada de cada adaptador: IPv4, máscara, gateway, DHCP habilitado, servidores DNS, concessão e MAC físico.',
    syntaxParts: [
      ['ipconfig', 'Utilitário do Windows para consultar a pilha IP local.'],
      ['/all', 'Inclui MAC, status de DHCP, servidor DHCP, sufixo DNS e servidores DNS.'],
    ],
    lookFor: [
      ['DHCP Habilitado', 'Indica se o IP é automático (Sim) ou fixo/estático (Não).'],
      ['Endereço IPv4', 'IP válido da rede interna (evite 169.254.x.x).'],
      ['Gateway Padrão', 'IP do roteador de saída da sub-rede local.'],
      ['Servidores DNS', 'Endereços usados para traduzir nomes em IP (em domínio, costumam apontar para DCs internos).'],
      ['Endereço Físico', 'MAC da interface — útil para filtro MAC/NAC ou reserva DHCP.'],
    ],
    normalSample:
      'Adaptador Ethernet Ethernet:\n   DHCP Habilitado. . . . . . . : Sim\n   Endereço IPv4. . . . . . . . : 10.20.4.85(Preferencial)\n   Gateway Padrão . . . . . . . : 10.20.4.1\n   Servidores DNS . . . . . . . : 10.20.1.10',
    abnormalSample:
      'Adaptador Ethernet Ethernet:\n   Endereço IPv4 de Configuração Automática : 169.254.18.42\n   Gateway Padrão . . . . . . . :',
    pitfalls: [
      'Ignore adaptadores virtuais (VPN, Hyper-V, WSL) ou marcados como “Mídia desconectada”.',
      'Evite colar a saída completa no chamado — registre apenas adaptador, IPv4, gateway e DNS relevantes.',
    ],
    visual: 'cmd-ipconfig',
    relatedFlows: ['rede', 'ip', 'dns'],
    match: /^ipconfig\s+\/all\b/i,
  },
  {
    id: 'ipconfig-flushdns',
    shell: 'CMD',
    command: 'ipconfig /flushdns',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Limpa o cache local de resolução de nomes (DNS) do Windows quando um site ou servidor mudou de IP ou guardou uma falha antiga.',
    syntaxParts: [
      ['ipconfig', 'Utilitário de configuração de rede do Windows.'],
      ['/flushdns', 'Descarta registros DNS em cache na estação para forçar nova consulta ao servidor DNS.'],
    ],
    lookFor: [
      ['Confirmação de liberação', 'Deve informar que o Cache do DNS Resolver foi liberado com êxito.'],
    ],
    normalSample: 'Configuração de IP do Windows\nLiberação do Cache do DNS Resolver bem-sucedida.',
    abnormalSample:
      'Não foi possível liberar o Cache do DNS Resolver: Falha de função durante a execução.\n(Serviço Cliente DNS parado ou restrição local)',
    pitfalls: [
      'Limpar o cache não derruba a conexão ativa, mas também não corrige DNS fora do ar nem falta de gateway.',
      'Após limpar, reteste com nslookup ou recarregando a página com Ctrl + F5.',
    ],
    visual: 'cmd-ipconfig-renew',
    relatedFlows: ['rede', 'dns', 'site'],
    match: /^ipconfig\s+\/flushdns\b/i,
  },
  {
    id: 'ipconfig-displaydns',
    shell: 'CMD',
    command: 'ipconfig /displaydns',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra os nomes que o Windows já tem em cache local (incluindo entradas do arquivo hosts e registros negativos em cache).',
    syntaxParts: [
      ['ipconfig', 'Utilitário de rede do Windows.'],
      ['/displaydns', 'Lista os registros DNS atualmente armazenados na memória do Cliente DNS.'],
    ],
    lookFor: [
      ['Nome do Registro / Registro A', 'Confere para qual IP o Windows está apontando o nome consultado.'],
      ['Tempo de Vida (TTL)', 'Segundos restantes até a entrada expirar.'],
      ['O nome não existe', 'Indica cache negativo retido localmente.'],
    ],
    normalSample:
      'intranet.empresa.local\n   Tipo de Registro . . . : 1 (A)\n   Tempo de Vida . . . . : 412\n   Registro A (Host) . . : 10.20.1.30',
    abnormalSample:
      'intranet.empresa.local\n   O nome não existe. (ou IP antigo que não pertence mais ao servidor)',
    pitfalls: [
      'A lista costuma ser longa; você pode filtrar com ipconfig /displaydns | findstr /i "nome".',
    ],
    visual: 'cmd-ipconfig',
    relatedFlows: ['dns', 'rede'],
    match: /^ipconfig\s+\/displaydns\b/i,
  },
  {
    id: 'ipconfig',
    shell: 'CMD',
    command: 'ipconfig',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Resumo rápido do Endereço IPv4, Máscara de Sub-rede e Gateway Padrão de cada placa de rede ativa.',
    syntaxParts: [
      ['ipconfig', 'Sem parâmetros, mostra apenas o resumo de endereçamento de cada interface.'],
    ],
    lookFor: [
      ['Adaptador ativo', 'Encontre o bloco Wi-Fi ou Ethernet que realmente está em uso.'],
      ['Endereço IPv4', 'Número da máquina na rede (10.x, 172.16-31.x ou 192.168.x em redes internas).'],
      ['Gateway Padrão', 'Precisa estar preenchido para o PC sair da sub-rede local.'],
    ],
    normalSample:
      'Adaptador de Rede sem Fio Wi-Fi:\n   Endereço IPv4. . . . . . . . : 192.168.10.45\n   Máscara de Sub-rede . . . . . : 255.255.255.0\n   Gateway Padrão . . . . . . . : 192.168.10.1',
    abnormalSample:
      'Adaptador Ethernet Ethernet:\n   Estado da mídia. . . . . . . . : mídia desconectada\nou Endereço IPv4: 169.254.x.x sem Gateway Padrão.',
    pitfalls: [
      'Um IP 169.254.x.x (APIPA) parece um número válido para iniciantes, mas significa falha de DHCP.',
      'Se precisar ver DNS, MAC ou se o IP é fixo, rode ipconfig /all.',
    ],
    visual: 'cmd-ipconfig',
    relatedFlows: ['rede', 'ip'],
    match: /^ipconfig$/i,
  },
  {
    id: 'ping-external',
    shell: 'CMD',
    command: 'ping 8.8.8.8',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Testa conectividade direta com um IP externo na internet (sem depender do DNS) para saber se o computador realmente sai da rede local.',
    syntaxParts: [
      ['ping', 'Envia 4 pacotes de teste ICMP para medir resposta, tempo (ms) e perda.'],
      ['8.8.8.8', 'Endereço IPv4 público usado como destino externo puro — não consulta servidor DNS.'],
    ],
    lookFor: [
      ['Resposta de 8.8.8.8', 'Confirma que gateway, roteamento e saída para a internet funcionam (se sites não abrem por nome, o foco passa a ser DNS).'],
      ['tempo=...ms e Perdidos = 0 (0%)', 'Na internet, 10–60 ms com 0% de perda é normal; perdas frequentes apontam link instável.'],
    ],
    normalSample:
      'Disparando 8.8.8.8 com 32 bytes de dados:\nResposta de 8.8.8.8: bytes=32 tempo=14ms TTL=117\nPacotes: Enviados = 4, Recebidos = 4, Perdidos = 0 (0% de perda)',
    abnormalSample:
      'Esgotado o tempo limite do pedido.\nPacotes: Enviados = 4, Recebidos = 0, Perdidos = 4 (100% de perda)',
    pitfalls: [
      'Algumas redes corporativas bloqueiam ICMP (ping) para fora, mas liberam navegação HTTPS — se der tempo esgotado, valide também abrindo dois sites em janela anônima.',
      'Se ping 8.8.8.8 responder e nslookup falhar, a saída de internet está OK e a falha é especificamente de DNS.',
    ],
    visual: 'cmd-ping',
    relatedFlows: ['rede', 'dns', 'instavel'],
    match: /^ping\s+(?:8\.8\.8\.8|1\.1\.1\.1|8\.8\.4\.4)\b/i,
  },
  {
    id: 'ping-mtu',
    shell: 'CMD',
    command: 'ping -f -l 1400 192.168.1.1',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Envia pacotes ICMP com tamanho fixo sem fragmentação (-f -l) para detectar bloqueio de MTU em túneis VPN, PPPoE ou links corporativos.',
    syntaxParts: [
      ['-f', 'Ativa a flag Don’t Fragment (impede roteadores de dividir o pacote).'],
      ['-l 1400', 'Define o tamanho da carga em bytes (some +28 bytes de cabeçalho IP+ICMP = 1428 bytes reais).'],
      ['192.168.1.1', 'IP do destino ou gateway através do túnel/link sendo testado.'],
    ],
    lookFor: [
      ['O pacote precisa ser fragmentado, mas a desfragmentação está ativa', 'Confirma que o tamanho excede o MTU do caminho — reduza o valor (ex.: 1300) até responder.'],
      ['Resposta normal em tamanho menor', 'Ajuda a identificar o maior MTU estável suportado pelo túnel VPN/WAN.'],
    ],
    normalSample:
      'Resposta de 192.168.1.1: bytes=1300 tempo=18ms TTL=62\nPacotes: Enviados = 4, Recebidos = 4, Perdidos = 0 (0% de perda)',
    abnormalSample:
      'O pacote precisa ser fragmentado, mas a desfragmentação está ativa.\n(ou Esgotado o tempo limite apenas em pacotes maiores que 1350 bytes)',
    pitfalls: [
      'O valor informado em -l é só o payload ICMP: some 28 bytes (20 IP + 8 ICMP) para obter o MTU efetivo.',
    ],
    visual: 'cmd-ping',
    relatedFlows: ['mtu_fragmentacao', 'vpn'],
    match: /^ping\s+-f\s+-l\s+\d+\b/i,
  },
  {
    id: 'ping-linux',
    shell: 'Bash',
    command: 'ping -c 4 192.168.1.1',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Envia exatamente 4 pacotes ICMP no Linux para testar alcance ao gateway, impressora ou servidor sem ficar rodando indefinidamente.',
    syntaxParts: [
      ['ping', 'Utilitário ICMP no terminal Linux (sem -c, roda em loop infinito até Ctrl + C).'],
      ['-c 4', 'Limita o teste a 4 pacotes (equivalente ao padrão do Windows).'],
    ],
    lookFor: [
      ['4 packets transmitted, 4 received, 0% packet loss', 'Confirma conectividade limpa na rede local.'],
      ['time=... ms', 'Latência ida e volta até o destino.'],
    ],
    normalSample:
      '64 bytes from 192.168.1.1: icmp_seq=1 ttl=64 time=1.42 ms\n4 packets transmitted, 4 received, 0% packet loss',
    abnormalSample:
      'From 10.20.4.90 icmp_seq=1 Destination Host Unreachable\n4 packets transmitted, 0 received, 100% packet loss',
    pitfalls: [
      'No Linux, nunca rode ping sem -c em scripts ou sem lembrar de parar com Ctrl + C.',
    ],
    visual: 'cmd-ping',
    relatedFlows: ['linux_rede', 'linux_impressao'],
    match: /^ping\s+-c\s+\d+\b/i,
  },
  {
    id: 'ping',
    shell: 'CMD',
    command: 'ping 192.168.1.1',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Envia pacotes ICMP de teste para confirmar se o computador alcança o gateway local, impressora ou servidor, medindo latência (ms) e perda de pacotes.',
    syntaxParts: [
      ['ping', 'Envia 4 solicitações de eco ICMP por padrão.'],
      ['192.168.1.1', 'IP ou nome do destino (troque pelo gateway, impressora ou servidor autorizado).'],
      ['-n 10', 'Opcional: envia 10 pacotes em vez de 4 para flagrar oscilações e perdas.'],
    ],
    lookFor: [
      ['IP que respondeu', 'A linha “Resposta de <IP>” deve começar com o IP do destino, nunca com o IP do próprio PC.'],
      ['tempo=...ms', 'Rede local cabeada costuma ficar abaixo de 5 ms; Wi-Fi bom abaixo de 20 ms.'],
      ['Perdidos = 0 (0%)', 'Perdas acima de 0% indicam instabilidade, cabo ruim, interferência ou saturação.'],
    ],
    normalSample:
      'Resposta de 192.168.1.1: bytes=32 tempo=2ms TTL=64\nPacotes: Enviados = 4, Recebidos = 4, Perdidos = 0 (0% de perda)',
    abnormalSample:
      'Esgotado o tempo limite do pedido.\nou Resposta de 10.20.4.85: Host de destino inacessível.\nPacotes: Enviados = 4, Recebidos = 0, Perdidos = 4 (100% de perda)',
    pitfalls: [
      'Sem resposta no ping NÃO prova que o servidor está desligado: firewalls corporativos costumam bloquear ICMP.',
      '“Resposta de <seu próprio IP>: Host de destino inacessível” é erro (não conte como resposta válida).',
    ],
    visual: 'cmd-ping',
    relatedFlows: ['rede', 'instavel', 'impressora'],
    match: /^ping\b/i,
  },
  {
    id: 'nslookup',
    shell: 'CMD',
    command: 'nslookup example.com',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Consulta o servidor DNS configurado para verificar se o nome de um site ou servidor interno é traduzido corretamente em endereço IP.',
    syntaxParts: [
      ['nslookup', 'Ferramenta de consulta direta ao servidor DNS.'],
      ['example.com', 'Nome de domínio ou FQDN interno que você quer testar.'],
    ],
    lookFor: [
      ['Bloco superior (Servidor)', 'Mostra qual servidor DNS atendeu à consulta — não é a resposta do site.'],
      ['Bloco inferior (Nome / Addresses)', 'É aqui que aparece o IP real retornado para o destino consultado.'],
    ],
    normalSample:
      'Servidor:  dns-interno.empresa.local\nAddress:   10.20.1.10\n\nNão é resposta de autorização:\nNome:      example.com\nAddresses: 93.184.216.34',
    abnormalSample:
      'DNS request timed out (timeout was 2 seconds)\nou *** dns-interno.empresa.local não encontrou example.com: Non-existent domain',
    pitfalls: [
      'A frase “Não é resposta de autorização” é normal em consultas recursivas e NÃO indica erro.',
      'Não confunda o IP do bloco de cima (seu servidor DNS) com o IP do site consultado.',
    ],
    visual: 'cmd-nslookup',
    relatedFlows: ['rede', 'dns', 'site'],
    match: /^nslookup\b/i,
  },
  {
    id: 'tracert',
    shell: 'CMD',
    command: 'tracert -d 192.168.1.1',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mapeia cada roteador (salto) entre o computador e o destino para descobrir onde o tráfego para ou onde a latência dispara.',
    syntaxParts: [
      ['tracert', 'Rastreia a rota de pacotes ICMP incrementando o TTL salto a salto.'],
      ['-d', 'Evita resolver nomes DNS de cada roteador, deixando o teste muito mais rápido.'],
      ['192.168.1.1', 'IP ou destino a rastrear.'],
    ],
    lookFor: [
      ['Salto 1', 'Costuma ser o gateway local (ou túnel VPN). Falha logo no salto 1 indica rede local.'],
      ['Salto onde o tempo dispara', 'Diferencia lentidão interna (saltos iniciais) de gargalo externo/link.'],
      ['Último salto alcançado', 'Confirma se o pacote chegou ao destino final.'],
    ],
    normalSample:
      '  1     2 ms     1 ms     1 ms  10.20.4.1\n  2     6 ms     5 ms     6 ms  10.20.0.1\n  3    14 ms    15 ms    14 ms  8.8.8.8\nRastreamento concluído.',
    abnormalSample:
      '  1     2 ms     2 ms     1 ms  10.20.4.1\n  2     *        *        *     Esgotado o tempo limite do pedido.\n  3     *        *        *     Esgotado o tempo limite do pedido.',
    pitfalls: [
      'Um salto intermediário com “* * *” seguido por saltos normais abaixo NÃO é erro: muitos roteadores/firewalls apenas não respondem TTL expirado.',
    ],
    visual: 'cmd-ping',
    relatedFlows: ['instavel', 'vpn', 'roteamento'],
    match: /^tracert\b/i,
  },
  {
    id: 'route-print',
    shell: 'CMD',
    command: 'route print -4',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe a tabela de roteamento IPv4 do Windows para identificar por qual gateway ou interface (Wi-Fi, Ethernet ou VPN) o tráfego sai.',
    syntaxParts: [
      ['route print', 'Mostra as rotas ativas e persistentes do sistema.'],
      ['-4', 'Filtra apenas rotas IPv4, deixando a leitura mais limpa.'],
    ],
    lookFor: [
      ['Destino 0.0.0.0 / Máscara 0.0.0.0', 'É a rota padrão (saída geral). Confira qual Gateway e qual Interface têm a menor Métrica.'],
      ['Rotas específicas da empresa', 'Com VPN ativa, devem apontar para o gateway do túnel.'],
    ],
    normalSample:
      'Destino de Rede    Máscara        Gateway         Interface       Métrica\n0.0.0.0            0.0.0.0        10.20.4.1       10.20.4.85      25',
    abnormalSample:
      'Duas rotas 0.0.0.0 competindo (Wi-Fi + cabo ou VPN sem rota para a sub-rede interna) ou ausência de rota 0.0.0.0.',
    pitfalls: [
      'A rota com menor número de Métrica vence quando há mais de uma interface conectada.',
      'Não altere rotas com route add/delete sem autorização de Redes.',
    ],
    visual: 'cmd-netadapter',
    relatedFlows: ['vpn', 'roteamento', 'rede'],
    match: /^route\s+print\b/i,
  },
  {
    id: 'netsh-wlan-report',
    shell: 'CMD',
    command: 'netsh wlan show wlanreport',
    inLibrary: true,
    privilege: 'Administrador',
    summary:
      'Gera um relatório HTML detalhado dos últimos 3 dias de eventos de Wi-Fi (quedas, troca de AP, motivo de desconexão e falhas de driver).',
    syntaxParts: [
      ['netsh wlan', 'Contexto de diagnóstico sem fio do Windows.'],
      ['show wlanreport', 'Compila o relatório em C:\\ProgramData\\Microsoft\\Windows\\WlanReport\\wlan-report-latest.html.'],
    ],
    lookFor: [
      ['Caminho do arquivo gerado', 'Abra o HTML gerado no navegador para ver a linha do tempo de desconexões.'],
      ['Motivos de desconexão', 'Diferencia queda por sinal fraco, erro 802.1X, suspensão do Windows ou falha do driver.'],
    ],
    normalSample:
      'Relatório gravado em: C:\\ProgramData\\Microsoft\\Windows\\WlanReport\\wlan-report-latest.html',
    abnormalSample: 'O comando exige elevação (Execute o CMD como Administrador).',
    pitfalls: [
      'Requer Prompt como Administrador; se não tiver permissão, use netsh wlan show interfaces primeiro.',
    ],
    visual: 'cmd-wlan',
    relatedFlows: ['instavel', 'wifi_lento'],
    match: /^netsh\s+wlan\s+show\s+wlanreport\b/i,
  },
  {
    id: 'netsh-wlan',
    shell: 'CMD',
    command: 'netsh wlan show interfaces',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe o estado detalhado da placa Wi-Fi: SSID conectado, banda (2,4 ou 5 GHz), canal, taxa de enlace (Mbps) e força do sinal em %.',
    syntaxParts: [
      ['netsh wlan', 'Contexto de interface sem fio do Windows.'],
      ['show interfaces', 'Lista as placas Wi-Fi instaladas e os parâmetros da conexão atual.'],
    ],
    lookFor: [
      ['Estado', 'Deve estar “conectado”.'],
      ['SSID e BSSID', 'Nome da rede e MAC do Access Point (AP) específico em que o notebook está preso.'],
      ['Sinal', 'Acima de 70% é bom; abaixo de 50% costuma gerar lentidão e quedas.'],
      ['Tipo de rádio / Canal', '802.11ac/ax em 5 GHz oferece menos interferência que 2,4 GHz.'],
    ],
    normalSample:
      '    Estado                 : conectado\n    SSID                   : Corp-WiFi\n    Tipo de rádio          : 802.11ax\n    Canal                  : 36\n    Sinal                  : 86%',
    abnormalSample:
      '    Estado                 : desconectado\nou  Sinal                  : 28% (preso em AP distante / 2,4 GHz saturado)',
    pitfalls: [
      'A taxa de recepção/transmissão em Mbps é o enlace Wi-Fi até o AP, não a velocidade real da internet.',
    ],
    visual: 'cmd-wlan',
    relatedFlows: ['rede', 'instavel', 'wifi_lento'],
    match: /^netsh\s+wlan\b/i,
  },
  {
    id: 'net-use',
    shell: 'CMD',
    command: 'net use',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista todas as unidades de rede mapeadas (ex.: Z:, S:) na sessão atual, mostrando caminho UNC e se o status está OK ou Indisponível.',
    syntaxParts: [
      ['net use', 'Sem argumentos, lista conexões SMB ativas e mapeamentos persistentes do usuário atual.'],
    ],
    lookFor: [
      ['Status', '“OK” indica sessão SMB ativa; “Indisponível” ou “Desconectado” indica quebra de rede, VPN ou credencial.'],
      ['Local e Remoto', 'Relaciona a letra (Z:) ao caminho real (\\\\srv-arq\\Setor).'],
    ],
    normalSample:
      'Status       Local     Remoto                    Rede\nOK           Z:        \\\\srv-arq\\Financeiro      Microsoft Windows Network',
    abnormalSample:
      'Indisponível Z:        \\\\srv-arq\\Financeiro      Microsoft Windows Network\nou Erro de sistema 53 / 5 / 1219 ao tentar mapear.',
    pitfalls: [
      'Rodar net use como Administrador mostra os mapeamentos da conta elevada, que podem diferir da sessão normal do usuário.',
    ],
    visual: 'cmd-netuse',
    relatedFlows: ['pasta', 'smb'],
    match: /^net\s+use\b/i,
  },
  {
    id: 'hostname',
    shell: 'CMD',
    command: 'hostname',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Retorna o nome exato do computador (NetBIOS/host) para conferir inventário, domínio, chamados e acesso remoto.',
    syntaxParts: [
      ['hostname', 'Exibe imediatamente o nome configurado na estação atual.'],
    ],
    lookFor: [
      ['Prefixo/padrão corporativo', 'Confere se o nome segue o patrimônio ou padrão da empresa (ex.: NB-FIN-0142).'],
    ],
    normalSample: 'NB-FIN-0142',
    abnormalSample: 'DESKTOP-8K2P9Q1 (nome genérico fora do padrão corporativo após instalação/reset)',
    pitfalls: [
      'Não retorna o domínio completo — para ver domínio + usuário, combine com whoami ou ipconfig /all.',
    ],
    relatedFlows: ['dominio', 'rdp'],
    match: /^hostname\b/i,
  },
  {
    id: 'whoami',
    shell: 'CMD',
    command: 'whoami /groups',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra a conta efetivamente logada (domínio\\usuário ou AzureAD\\...) e os grupos de segurança presentes no token atual.',
    syntaxParts: [
      ['whoami', 'Identifica a conta que abriu o terminal.'],
      ['/groups', 'Lista os grupos de permissão ativos na sessão (sem exibir senhas).'],
    ],
    lookFor: [
      ['DOMINIO\\usuario', 'Confirma se entrou com conta corporativa ou conta local do PC.'],
      ['Grupo esperado na lista', 'Se o usuário foi adicionado a um grupo há pouco, o token só atualiza após novo login (logoff/logon).'],
    ],
    normalSample:
      'EMPRESA\\maria.silva\nBUILTIN\\Usuários\nEMPRESA\\GRP-Financeiro-RW',
    abnormalSample:
      'NB-FIN-0142\\usuario (conta local em vez do domínio) ou grupo corporativo ausente no token.',
    pitfalls: [
      'Em permissões de pasta/sistema, adicionar o usuário no AD só aparece em whoami /groups depois que ele faz logoff e entra novamente.',
    ],
    visual: 'cmd-net-dsreg',
    relatedFlows: ['login', 'pasta', 'uac'],
    match: /^whoami\b/i,
  },
  {
    id: 'gpresult-html',
    shell: 'PowerShell',
    command: 'gpresult /h "$env:TEMP\\gpo-relatorio.html" /f',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Exporta o Conjunto Resultante de Políticas (RSoP) em um relatório HTML completo para analisar GPOs aplicadas, negadas, ordem de precedência e filtros WMI.',
    syntaxParts: [
      ['gpresult', 'Utilitário nativo de consulta às Diretivas de Grupo aplicadas.'],
      ['/h "$env:TEMP\\gpo-relatorio.html"', 'Gera o relatório em HTML no diretório temporário do PowerShell (entre aspas para caminhos com espaços).'],
      ['/f', 'Sobrescreve o arquivo anterior se já existir com o mesmo nome.'],
    ],
    lookFor: [
      ['Detalhes e Resumo de Computador/Usuário', 'Mostra erros de extensão (CSE), políticas filtradas e tempo de processamento de cada GPO.'],
      ['Filtro de segurança e WMI', 'Indica por que uma GPO esperada foi ignorada ou recusada na estação.'],
    ],
    normalSample:
      'Arquivo gpo-relatorio.html gerado sem erros em C:\\Users\\...\\AppData\\Local\\Temp\\gpo-relatorio.html, listando GPOs de Computador e Usuário aplicadas.',
    abnormalSample:
      'ACESSO NEGADO (terminal sem elevação) ou HTML exibindo falha em extensões de mapeamento, scripts ou conectividade ao SYSVOL.',
    pitfalls: [
      'No PowerShell use $env:TEMP (no CMD a variável é %TEMP%).',
      'Sem elevação, as configurações de Computador não aparecem no HTML gerado.',
      'O relatório contém nomes de servidores, OUs e grupos internos — anexe apenas no chamado interno autorizado.',
    ],
    visual: 'cmd-gpupdate',
    relatedFlows: ['dominio', 'gpo'],
    match: /^gpresult\s+\/h\b/i,
  },
  {
    id: 'gpresult',
    shell: 'CMD',
    command: 'gpresult /r',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Lista quais Diretivas de Grupo (GPOs) do Active Directory foram aplicadas à sessão do usuário (e ao computador, se executado elevado).',
    syntaxParts: [
      ['gpresult', 'Consulta o Conjunto Resultante de Políticas (RSoP) aplicado localmente.'],
      ['/r', 'Exibe o resumo diretamente no terminal.'],
    ],
    lookFor: [
      ['Última vez aplicada e Servidor de domínio', 'Confirma se o PC está conseguindo falar com um Controlador de Domínio.'],
      ['Objetos de Diretiva de Grupo Aplicados', 'Mostra se a política esperada (mapeamento, impressora, proxy) chegou à máquina.'],
      ['Filtrados / Não aplicados', 'Indica exclusão por grupo de segurança, WMI ou escopo de OU.'],
    ],
    normalSample:
      'Configurações de Usuário\n   Última vez que a Diretiva de Grupo foi aplicada: 14/12/2026 às 08:15\n   Objetos de Diretiva de Grupo Aplicados:\n      GPO-Mapeamentos-Setor\n      GPO-Proxy-Corporativo',
    abnormalSample:
      'INFO: O usuário não tem dados de RSoP.\nou GPO esperada aparece em “Os seguintes GPOs não foram aplicados porque foram filtrados”.',
    pitfalls: [
      'Sem elevação, gpresult /r mostra apenas políticas de Usuário; políticas de Computador exigem terminal elevado.',
      'Fora da rede interna/VPN, o PC mostra apenas a última aplicação em cache.',
    ],
    visual: 'cmd-gpupdate',
    relatedFlows: ['dominio', 'gpo', 'pasta'],
    match: /^gpresult\b/i,
  },
  {
    id: 'gpupdate-computer',
    shell: 'CMD',
    command: 'gpupdate /target:computer /wait:0',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Reaplica exclusivamente as Diretivas de Grupo (GPOs) de Computador sem esperar indefinidamente por prompts interativos ou alterar políticas da sessão do usuário.',
    syntaxParts: [
      ['gpupdate', 'Solicita ao cliente de Diretiva de Grupo nova leitura junto ao Controlador de Domínio.'],
      ['/target:computer', 'Limita a atualização ao escopo de Computador (evita reaplicar GPOs de Usuário).'],
      ['/wait:0', 'Não trava o terminal aguardando conclusão — retorna imediatamente enquanto o processamento segue em segundo plano.'],
    ],
    lookFor: [
      ['Confirmação ou processamento em segundo plano', 'Como usa /wait:0, confirme o resultado logo depois nos logs GroupPolicy/Operational ou em gpresult /r.'],
      ['Falha de acesso ao Controlador de Domínio', 'Erro de rede/SYSVOL indica estação fora da LAN/VPN ou DNS apontando para servidor errado.'],
    ],
    normalSample:
      'Atualizando política...\nA atualização da Política de Computador foi iniciada (confirme a conclusão no log Microsoft-Windows-GroupPolicy/Operational).',
    abnormalSample:
      'Não foi possível atualizar a Política de Computador devido à falta de conectividade de rede com um controlador de domínio.',
    pitfalls: [
      'Políticas de segurança ou instalação de software de computador podem exigir reinício posterior para entrar em vigor.',
      'Se a máquina estiver fora do escritório, conecte a VPN corporativa antes de rodar o comando.',
    ],
    visual: 'cmd-gpupdate',
    relatedFlows: ['dominio', 'gpo'],
    match: /^gpupdate\s+\/target:computer\b/i,
  },
  {
    id: 'gpupdate',
    shell: 'CMD',
    command: 'gpupdate /force',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Solicita ao Windows a reaplicação imediata das Diretivas de Grupo (GPOs) de usuário e computador junto ao Controlador de Domínio.',
    syntaxParts: [
      ['gpupdate', 'Atualiza apenas políticas alteradas desde a última sincronização.'],
      ['/force', 'Reaplica todas as GPOs vigentes, mesmo as que já estavam marcadas como atualizadas.'],
    ],
    lookFor: [
      ['Conclusão com êxito', 'Deve confirmar atualização da política de Computador e de Usuário.'],
      ['Aviso de logoff/reinício', 'Algumas políticas (como redirecionamento de pastas) só entram após logoff.'],
    ],
    normalSample:
      'Atualizando política...\nA atualização da Política de Computador foi concluída com êxito.\nA atualização da Política de Usuário foi concluída com êxito.',
    abnormalSample:
      'Não foi possível atualizar a Política de Usuário/Computador. O processamento falhou porque não foi possível ler o arquivo gpt.ini de um controlador de domínio.',
    pitfalls: [
      'Se a máquina estiver fora do escritório sem VPN conectada, o gpupdate falhará por não alcançar o Controlador de Domínio.',
      'Responda N se ele perguntar sobre logoff/reinício imediato enquanto o usuário ainda tiver arquivos abertos.',
    ],
    visual: 'cmd-gpupdate',
    relatedFlows: ['dominio', 'gpo'],
    match: /^gpupdate\b/i,
  },
  {
    id: 'dsregcmd-refreshprt',
    shell: 'CMD',
    command: 'dsregcmd /refreshprt',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Solicita ao Windows a renovação imediata do Primary Refresh Token (PRT) do Microsoft Entra ID na sessão atual para destravar SSO em Teams, Outlook, OneDrive e Edge.',
    syntaxParts: [
      ['dsregcmd', 'Utilitário de diagnóstico e manutenção de registro Entra ID no Windows.'],
      ['/refreshprt', 'Força nova solicitação do token de logon único (PRT) sem reiniciar a máquina nem sair da conta.'],
    ],
    lookFor: [
      ['Confirmação no prompt', 'Deve retornar sucesso ao solicitar a renovação; depois rode dsregcmd /status para checar AzureAdPrt e AzureAdPrtUpdateTime.'],
      ['Erros de rede, MFA ou relógio', 'Falha aponta bloqueio HTTPS para login.microsoftonline.com, MFA pendente ou desvio de horário local.'],
    ],
    normalSample:
      'PRT refresh queued. Confirm in dsregcmd /status after 1 minute that AzureAdPrt = YES and AzureAdPrtUpdateTime is recent.',
    abnormalSample:
      'Falha ao renovar PRT ou AzureAdPrt permanece NO em dsregcmd /status após aguardar e retestar.',
    pitfalls: [
      'Execute na sessão do próprio usuário afetado — rodar como outro administrador atualiza apenas o token do administrador.',
      'Se a senha mudou há pouco ou o Acesso Condicional exigir MFA, pode ser necessário bloquear e desbloquear a tela (Win + L) ou reautenticar.',
    ],
    visual: 'cmd-net-dsreg',
    relatedFlows: ['dominio', 'onedrive', 'teams', 'mfa'],
    match: /^dsregcmd\s+\/refreshprt\b/i,
  },
  {
    id: 'dsregcmd',
    shell: 'CMD',
    command: 'dsregcmd /status',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Verifica o ingresso da estação no Microsoft Entra ID (Azure AD), domínio híbrido e se o token de logon único (SSO / PRT) está ativo.',
    syntaxParts: [
      ['dsregcmd', 'Utilitário de diagnóstico de registro de dispositivo Windows no Entra ID.'],
      ['/status', 'Exibe os blocos Device State, User State e SSO State sem alterar nada.'],
    ],
    lookFor: [
      ['AzureAdJoined / DomainJoined', 'Mostra se o PC está em nuvem (Entra), domínio local (AD) ou Híbrido (ambos YES).'],
      ['AzureAdPrt', 'YES indica que o Primary Refresh Token (SSO) está saudável para Teams, OneDrive e Outlook.'],
      ['WorkplaceJoined', 'Indica conta corporativa adicionada em “Acessar trabalho ou escola”.'],
    ],
    normalSample:
      'Device State\n   AzureAdJoined : YES\n   DomainJoined  : YES\nSSO State\n   AzureAdPrt    : YES',
    abnormalSample:
      '   AzureAdJoined : NO  (ou AzureAdPrt : NO com Error Message em Diagnostic Data)',
    pitfalls: [
      'Se executar o CMD como outro usuário administrador, o bloco SSO State (AzureAdPrt) refletirá o administrador e não o usuário afetado.',
    ],
    visual: 'cmd-net-dsreg',
    relatedFlows: ['dominio', 'onedrive', 'teams', 'mfa'],
    match: /^dsregcmd\b/i,
  },
  {
    id: 'w32tm-stripchart',
    shell: 'CMD',
    command: 'w32tm /stripchart /computer:<controlador-de-dominio> /dataonly /samples:3',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Mede diretamente em segundos a diferença de horário (offset) entre o relógio local e um Controlador de Domínio ou servidor NTP sem alterar a hora do sistema.',
    syntaxParts: [
      ['w32tm /stripchart', 'Compara o relógio local com um servidor NTP remoto em modo somente leitura.'],
      ['/computer:<controlador-de-dominio>', 'FQDN ou IP do DC ou NTP corporativo a consultar.'],
      ['/dataonly /samples:3', 'Exibe apenas os valores numéricos em 3 medições rápidas.'],
    ],
    lookFor: [
      ['Desvio em segundos (+ ou -)', 'Valores próximos de 0s (ex.: +0.04s) são saudáveis; desvios próximos ou acima de 300s (5 min) derrubam login Kerberos.'],
      ['Erro 0x800705B4', 'Tempo esgotado — geralmente firewall bloqueando UDP 123 ou nome/IP incorreto.'],
    ],
    normalSample:
      'Controlando dc01.empresa.local [10.20.1.10:123].\n09:12:01, +00.0148231s\n09:12:03, +00.0151024s\n09:12:05, +00.0149812s',
    abnormalSample:
      '09:12:01, -342.8154002s (mais de 5 minutos fora — causa falha de Kerberos e alerta de certificado)\nou erro: 0x800705B4.',
    pitfalls: [
      'Substitua <controlador-de-dominio> pelo FQDN real do DC obtido em nltest /dsgetdc:<dominio>.',
      'Usa UDP porta 123; Test-NetConnection não valida NTP por ser apenas TCP.',
    ],
    visual: 'cmd-w32tm',
    relatedFlows: ['certificado', 'relogio', 'dominio'],
    match: /^w32tm\s+\/stripchart\b/i,
  },
  {
    id: 'w32tm-resync',
    shell: 'CMD',
    command: 'w32tm /resync /rediscover',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Força a redescoberta da fonte de horário NTP/Active Directory e sincroniza imediatamente o relógio do Windows quando há desvio afetando Kerberos, MFA ou HTTPS.',
    syntaxParts: [
      ['w32tm /resync', 'Dispara sincronização imediata do relógio local com a fonte configurada.'],
      ['/rediscover', 'Força nova consulta DNS/hierarquia de domínio para reeleger a fonte NTP antes de ajustar a hora.'],
    ],
    lookFor: [
      ['O comando foi concluído com êxito', 'Confirma que o ajuste foi aplicado; valide em seguida com w32tm /query /status.'],
      ['O computador não sincronizou novamente', 'Indica bloqueio UDP 123, serviço W32Time parado ou ausência de contato com o DC.'],
    ],
    normalSample:
      'Enviando comando resync para o computador local\nO comando foi concluído com êxito.',
    abnormalSample:
      'O computador não sincronizou novamente porque não havia dados de hora disponíveis.\n(ou Acesso negado se aberto sem elevação)',
    pitfalls: [
      'Em máquinas virtuais, confirme se a sincronização de hora do hypervisor não está sobrescrevendo o ajuste de domínio.',
      'Requer CMD ou PowerShell como Administrador e o serviço Horário do Windows (W32Time) em execução.',
    ],
    visual: 'cmd-w32tm',
    relatedFlows: ['certificado', 'relogio', 'dominio'],
    match: /^w32tm\s+\/resync\b/i,
  },
  {
    id: 'w32tm',
    shell: 'CMD',
    command: 'w32tm /query /status',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Consulta a origem do relógio do Windows (NTP/domínio) e o desvio de horário — essencial para erros de certificado HTTPS e login Kerberos.',
    syntaxParts: [
      ['w32tm', 'Serviço de Horário do Windows (Windows Time).'],
      ['/query /status', 'Mostra fonte NTP atual, última sincronização e erro/desvio sem alterar nada.'],
      ['/resync', 'Na variante de reparo, força nova sincronização (normalmente exige elevação).'],
    ],
    lookFor: [
      ['Origem (Source)', 'Em domínio deve apontar para o DC ou NTP corporativo; “Local CMOS Clock” indica que o PC parou de sincronizar.'],
      ['Última Hora de Sincronização', 'Confirma se o relógio foi ajustado recentemente.'],
    ],
    normalSample:
      'Origem: dc01.empresa.local\nÚltima Hora de Sincronização com Êxito: 14/12/2026 09:02:11',
    abnormalSample:
      'Origem: Local CMOS Clock\nou O serviço Horário do Windows não foi iniciado (erro 0x80070426).',
    pitfalls: [
      'Diferença maior que 5 minutos entre estação e domínio já derruba login Kerberos e gera alertas de certificado.',
    ],
    visual: 'cmd-w32tm',
    relatedFlows: ['certificado', 'relogio', 'dominio'],
    match: /^w32tm\b/i,
  },
  {
    id: 'cmdkey',
    shell: 'CMD',
    command: 'cmdkey /list',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista as credenciais salvas no Gerenciador de Credenciais do Windows (sem mostrar senhas) para flagrar senhas antigas travando pastas, RDP ou Office.',
    syntaxParts: [
      ['cmdkey', 'Interface de linha de comando do Gerenciador de Credenciais do Windows.'],
      ['/list', 'Lista os alvos e usuários armazenados para a sessão atual.'],
    ],
    lookFor: [
      ['Destino (Target)', 'Procure entradas com o nome do servidor de arquivos, RDP ou MicrosoftOffice16 após troca de senha.'],
      ['Usuário', 'Confirme se há conta antiga ou incorreta guardada para aquele destino.'],
    ],
    normalSample:
      'Destino: Domain:target=srv-arq.empresa.local\n   Tipo: Senha de Domínio\n   Usuário: EMPRESA\\maria.silva',
    abnormalSample:
      'Credencial antiga para servidor ou Office após mudança de senha provocando bloqueios repetidos de conta.',
    pitfalls: [
      'Nunca apague credenciais genéricas ou de VPN sem confirmar qual destino está gerando erro.',
    ],
    visual: 'win-credman',
    relatedFlows: ['pasta', 'login', 'email'],
    match: /^cmdkey\b/i,
  },
  {
    id: 'dism-scanhealth',
    shell: 'CMD',
    command: 'DISM /Online /Cleanup-Image /ScanHealth',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Executa varredura aprofundada em modo somente leitura no repositório de componentes do Windows (WinSxS) para detectar corrupção antes de qualquer reparo.',
    syntaxParts: [
      ['DISM', 'Deployment Image Servicing and Management — ferramenta nativa de inspeção da imagem do Windows.'],
      ['/Online /Cleanup-Image', 'Atua diretamente no Windows em execução (online) na área de manutenção da imagem.'],
      ['/ScanHealth', 'Verifica integridade do repositório WinSxS e registra anomalias sem modificar arquivos.'],
    ],
    lookFor: [
      ['Nenhuma corrupção do repositório de componentes detectada', 'Imagem WinSxS íntegra.'],
      ['O repositório de componentes é reparável', 'Indica corrupção elegível para correção com DISM /RestoreHealth.'],
    ],
    normalSample:
      'Nenhuma corrupção do repositório de componentes detectada.\nA operação foi concluída com êxito.',
    abnormalSample:
      'O repositório de componentes é reparável.\n(ou Erro: 740 — privilégios elevados necessários para executar o DISM.)',
    pitfalls: [
      'Apenas varre e diagnostica — não altera nem baixa pacotes de reparo.',
      'Pode levar de 5 a 15 minutos em discos mais lentos; mantenha o notebook na tomada.',
      'Sempre requer terminal elevado (Administrador).',
    ],
    visual: 'cmd-dism-sfc',
    relatedFlows: ['atualizacao', 'azul', 'travando', 'iniciar'],
    match: /^DISM(?:\.exe)?\b.*\/ScanHealth\b/i,
  },
  {
    id: 'dism-restorehealth',
    shell: 'CMD',
    command: 'DISM /Online /Cleanup-Image /RestoreHealth',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Repara corrupções detectadas no repositório de componentes do Windows (WinSxS) baixando arquivos íntegros via Windows Update ou WSUS corporativo.',
    syntaxParts: [
      ['DISM', 'Deployment Image Servicing and Management — utilitário de manutenção da imagem do SO.'],
      ['/Online /Cleanup-Image', 'Alveja o repositório WinSxS do sistema operacional em execução.'],
      ['/RestoreHealth', 'Executa varredura e substitui automaticamente pacotes corrompidos a partir da origem online configurada.'],
    ],
    lookFor: [
      ['Operação de restauração concluída com êxito', 'WinSxS reparado e pronto para uso por atualizações e validações posteriores.'],
      ['Erro 0x800f081f', 'Os arquivos de origem não foram encontrados (comum em redes com WSUS restrito ou sem acesso ao Windows Update).'],
      ['C:\\Windows\\Logs\\DISM\\dism.log', 'Log oficial para investigar pacotes faltantes ou falhas de download.'],
    ],
    normalSample:
      '[==========================100.0%==========================]\nA operação de restauração foi concluída com êxito.',
    abnormalSample:
      'Erro: 0x800f081f\nNão foi possível encontrar os arquivos de origem.\n(Verifique C:\\Windows\\Logs\\DISM\\dism.log e acesso ao Windows Update/WSUS)',
    pitfalls: [
      'Consome rede, disco e CPU por vários minutos; garanta ao menos 15 GB livres em C: e alimentação elétrica.',
      'Em ambientes gerenciados por WSUS/SCCM sem acesso direto ao Windows Update, o erro 0x800f081f exige origem /Source autorizada pelo N2.',
      'Consulte C:\\Windows\\Logs\\DISM\\dism.log quando o comando terminar em erro antes de escalar.',
    ],
    visual: 'cmd-dism-sfc',
    relatedFlows: ['atualizacao', 'azul', 'travando', 'iniciar'],
    match: /^DISM(?:\.exe)?\b.*\/RestoreHealth\b/i,
  },
  {
    id: 'dism-startcomponentcleanup',
    shell: 'CMD',
    command: 'Dism.exe /online /Cleanup-Image /StartComponentCleanup',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Remove versões antigas e substituídas de componentes no repositório WinSxS do Windows para liberar espaço em disco com segurança.',
    syntaxParts: [
      ['Dism.exe', 'Utilitário oficial de manutenção de imagem e componentes do Windows.'],
      ['/online /Cleanup-Image', 'Atua diretamente no sistema operacional em execução (online).'],
      ['/StartComponentCleanup', 'Limpa revisões antigas de pacotes já substituídos por atualizações mais recentes no WinSxS.'],
    ],
    lookFor: [
      ['A operação foi concluída com êxito.', 'Limpeza de componentes obsoletos finalizada sem erro.'],
      ['Erro: 740', 'Falta privilégio elevado — reabra o Prompt de Comando como Administrador.'],
    ],
    normalSample:
      '[==========================100.0%==========================]\nA operação foi concluída com êxito.',
    abnormalSample:
      'Erro: 740\nSão necessários privilégios elevados para executar o DISM.',
    pitfalls: [
      'A limpeza pode levar vários minutos com uso elevado de disco e CPU; combine com o usuário e mantenha o notebook conectado à tomada.',
      'Após limpar revisões antigas, atualizações já consolidadas deixam de ter arquivos para desinstalação futura.',
    ],
    visual: 'cmd-dism-sfc',
    relatedFlows: ['disco_cheio', 'atualizacao', 'lento'],
    match: /^DISM(?:\.exe)?\b.*\/StartComponentCleanup\b/i,
  },
  {
    id: 'sfc-dism',
    shell: 'CMD',
    command: 'sfc /scannow',
    inLibrary: true,
    privilege: 'Administrador',
    summary:
      'Verifica a integridade dos arquivos protegidos do Windows e tenta reparar corrupções usando o repositório local (frequentemente após DISM).',
    syntaxParts: [
      ['sfc /scannow', 'Verifica arquivos protegidos do sistema operacional e restaura cópias íntegras.'],
    ],
    lookFor: [
      ['Resultado final', 'Três respostas possíveis: nenhuma violação, arquivos corrompidos reparados com êxito, ou falha parcial (detalhes em CBS.log).'],
    ],
    normalSample:
      'A Proteção de Recursos do Windows não encontrou nenhuma violação de integridade.\n(ou: encontrou arquivos corrompidos e os reparou com êxito.)',
    abnormalSample:
      'A Proteção de Recursos do Windows encontrou arquivos corrompidos, mas não conseguiu corrigir alguns deles.',
    pitfalls: [
      'Pode levar vários minutos e consome disco/CPU; combine com o usuário e garanta alimentação elétrica em notebooks.',
      'Sempre requer Prompt como Administrador.',
    ],
    visual: 'cmd-dism-sfc',
    relatedFlows: ['atualizacao', 'azul', 'travando', 'iniciar'],
    match: /^sfc\b/i,
  },
  {
    id: 'powercfg-battery',
    shell: 'CMD',
    command: 'powercfg /batteryreport',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Gera um relatório HTML comparando a capacidade original de fábrica da bateria (Design Capacity) com a capacidade atual de carga completa.',
    syntaxParts: [
      ['powercfg', 'Ferramenta de energia do Windows.'],
      ['/batteryreport', 'Cria battery-report.html na pasta atual com histórico de uso e desgaste da bateria.'],
    ],
    lookFor: [
      ['DESIGN CAPACITY vs FULL CHARGE CAPACITY', 'Se a capacidade atual caiu muito abaixo de 60% da original, a bateria está degradada.'],
      ['CYCLE COUNT', 'Quantidade de ciclos de carga acumulados (quando informado pelo fabricante).'],
    ],
    normalSample:
      'Relatório de duração da bateria salvo no caminho C:\\Users\\usuario\\battery-report.html\nDesign Capacity: 54.000 mWh | Full Charge Capacity: 48.200 mWh (89%)',
    abnormalSample:
      'Design Capacity: 54.000 mWh | Full Charge Capacity: 14.500 mWh (27%) — autonomia severamente reduzida.',
    pitfalls: [
      'Apenas em notebooks; em desktops sem nobreak USB gerenciável o relatório não mostra bateria.',
      'Se houver sinal físico de bateria estufada, não continue testes — interrompa o uso por segurança.',
    ],
    visual: 'win-touchpad-power',
    relatedFlows: ['bateria', 'energia'],
    match: /^powercfg\s+\/batteryreport\b/i,
  },
  {
    id: 'winver',
    shell: 'CMD',
    command: 'winver',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Abre a janela “Sobre o Windows” com edição (Pro/Enterprise), versão (ex.: 23H2/24H2) e número exato da build.',
    syntaxParts: [['winver', 'Atalho executável do Windows para exibir versão e compilação do SO.']],
    lookFor: [
      ['Versão e Compilação do SO', 'Fundamental para verificar compatibilidade de drivers, VPN, atualizações e fim de suporte.'],
      ['Edição', 'Windows Home não ingressa em domínio Active Directory tradicional.'],
    ],
    normalSample: 'Windows 11 Pro · Versão 24H2 (Compilação do SO 26100.xxxx)',
    abnormalSample: 'Versão antiga sem suporte de segurança ou Windows Home em ambiente que exige domínio AD.',
    pitfalls: ['Não altera nenhuma configuração; pode ser executado pelo próprio usuário com Windows + R.'],
    visual: 'win-update',
    relatedFlows: ['atualizacao', 'ativacao'],
    match: /^winver\b/i,
  },
  {
    id: 'taskmgr',
    shell: 'CMD',
    command: 'taskmgr',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Abre o Gerenciador de Tarefas para inspecionar consumo em tempo real de CPU, Memória, Disco, Rede, Inicialização e tempo de atividade.',
    syntaxParts: [['taskmgr', 'Abre o Gerenciador de Tarefas (equivalente ao atalho Ctrl + Shift + Esc).']],
    lookFor: [
      ['Aba Processos', 'Ordene pelas colunas CPU, Memória ou Disco para identificar o gargalo real.'],
      ['Aba Desempenho › CPU', 'Verifique a Velocidade em GHz (clock travado baixo indica throttling) e o Tempo de atividade.'],
    ],
    normalSample: 'CPU 12% (2,8 GHz) · Memória 55% · Disco 4% · Tempo de atividade: 0:04:15:00',
    abnormalSample: 'Disco 100% contínuo por mais de 1 minuto ou CPU travada em 0,79 GHz ou Tempo de atividade: 18 dias.',
    pitfalls: [
      'A coluna “Disco %” mede atividade de leitura/gravação no momento, NÃO espaço livre em GB.',
      'Não finalize processos do sistema (System, csrss, lsass) sem saber o impacto.',
    ],
    visual: 'win-taskmgr',
    relatedFlows: ['lento', 'travando', 'calor', 'ram'],
    match: /^taskmgr\b/i,
  },
  {
    id: 'get-netipconfiguration',
    shell: 'PowerShell',
    command: 'Get-NetIPConfiguration',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Versão estruturada do ipconfig no PowerShell: mostra apenas interfaces conectadas com nome do adaptador, IPv4, gateway e DNS.',
    syntaxParts: [
      ['Get-NetIPConfiguration', 'Cmdlet do módulo NetTCPIP que resume o endereçamento das interfaces ativas.'],
    ],
    lookFor: [
      ['InterfaceAlias', 'Nome exato do adaptador para usar em outros comandos.'],
      ['IPv4Address / IPv4DefaultGateway', 'Endereço da máquina e rota padrão.'],
      ['DNSServer', 'Lista limpa dos servidores DNS ativos nessa interface.'],
    ],
    normalSample:
      'InterfaceAlias       : Ethernet\nIPv4Address          : 10.20.4.85\nIPv4DefaultGateway   : 10.20.4.1\nDNSServer            : 10.20.1.10',
    abnormalSample: 'IPv4DefaultGateway vazio ou IPv4Address 169.254.x.x.',
    pitfalls: ['Em PCs com VPN ou Docker/WSL, observe qual InterfaceAlias corresponde à rede principal.'],
    visual: 'cmd-ipconfig',
    relatedFlows: ['rede', 'ip', 'dns'],
    match: /^Get-NetIPConfiguration\b/i,
  },
  {
    id: 'get-netadapter',
    shell: 'PowerShell',
    command: 'Get-NetAdapter',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista todas as placas de rede (físicas e virtuais), se estão Up/Disconnected/Disabled, endereço MAC e velocidade do link negociado.',
    syntaxParts: [['Get-NetAdapter', 'Consulta o estado de camada física/enlace de cada adaptador de rede.']],
    lookFor: [
      ['Status', 'Up = link ativo; Disconnected = sem cabo/sinal; Disabled = placa desativada no Windows.'],
      ['LinkSpeed', 'Cabo Gigabit normal mostra 1 Gbps; cair para 100 Mbps ou 10 Mbps sugere cabo danificado ou porta antiga.'],
    ],
    normalSample:
      'Name       InterfaceDescription            Status  MacAddress         LinkSpeed\nEthernet   Intel(R) Ethernet I219-LM       Up      00-1A-2B-3C-4D-5E  1 Gbps',
    abnormalSample:
      'Ethernet   Intel(R) Ethernet I219-LM       Disconnected                      0 bps\n(ou Status: Disabled / LinkSpeed: 10 Mbps)',
    pitfalls: [
      'LinkSpeed mostra a negociação entre o PC e o switch/roteador, não a banda contratada de internet.',
    ],
    visual: 'cmd-netadapter',
    relatedFlows: ['rede', 'instavel', 'wifi_lento'],
    match: /^Get-NetAdapter\b/i,
  },
  {
    id: 'get-netconnectionprofile',
    shell: 'PowerShell',
    command: 'Get-NetConnectionProfile',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra o perfil de firewall ativo em cada rede (DomainAuthenticated, Private ou Public) e o status de conectividade IPv4/IPv6.',
    syntaxParts: [
      ['Get-NetConnectionProfile', 'Inspeciona qual perfil de rede o Windows atribuiu à interface conectada.'],
    ],
    lookFor: [
      ['NetworkCategory', 'Em rede de domínio deve aparecer DomainAuthenticated; se cair para Public, regras de firewall ficam mais restritas.'],
      ['IPv4Connectivity', 'Internet, LocalNetwork ou NoTraffic.'],
    ],
    normalSample:
      'Name             : empresa.local\nInterfaceAlias   : Ethernet\nNetworkCategory  : DomainAuthenticated\nIPv4Connectivity : Internet',
    abnormalSample: 'NetworkCategory  : Public\nIPv4Connectivity : NoTraffic',
    pitfalls: [
      'Não mude manualmente o perfil para Private sem confirmar a política de segurança da empresa.',
    ],
    visual: 'win-network',
    relatedFlows: ['pasta', 'dominio', 'firewall_local'],
    match: /^Get-NetConnectionProfile\b/i,
  },
  {
    id: 'test-netconnection-detailed',
    shell: 'PowerShell',
    command: 'Test-NetConnection -ComputerName <destino> -Port <porta> -InformationLevel Detailed',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Executa teste de porta TCP com saída expandida (-InformationLevel Detailed), exibindo IP de origem, interface escolhida pelo roteamento e diagnóstico de rota até o destino.',
    syntaxParts: [
      ['Test-NetConnection', 'Cmdlet de diagnóstico de rede e porta TCP do PowerShell.'],
      ['-ComputerName <destino> -Port <porta>', 'Host/IP alvo e porta TCP do serviço avaliado.'],
      ['-InformationLevel Detailed', 'Ativa saída completa incluindo interface, endereço de origem e detalhes de resolução/rota.'],
    ],
    lookFor: [
      ['SourceAddress e InterfaceAlias', 'Confirmam se o tráfego saiu pela interface correta (ex.: túnel VPN em vez de Wi-Fi doméstico).'],
      ['NetRouteDiagnostics', 'Indica o próximo salto (NextHop) e ajuda a identificar rota incorreta ou ausente.'],
      ['TcpTestSucceeded', 'True = porta TCP aberta; False = bloqueio de firewall, serviço parado ou rota incorreta.'],
    ],
    normalSample:
      'ComputerName     : app.empresa.local\nRemoteAddress    : 10.20.1.40\nRemotePort       : 443\nInterfaceAlias   : VPN-Corp\nSourceAddress    : 10.90.0.15\nTcpTestSucceeded : True',
    abnormalSample:
      'WARNING: TCP connect to (10.20.1.40 : 443) failed\nInterfaceAlias   : Wi-Fi\nSourceAddress    : 192.168.0.14\nTcpTestSucceeded : False  (saindo fora do túnel VPN)',
    pitfalls: [
      'A saída pode levar alguns segundos a mais quando o TCP falha porque o cmdlet também testa ICMP e detalhes de rota.',
      'Valida somente portas TCP; não se aplica a serviços exclusivamente UDP (NTP, DHCP ou DNS UDP).',
    ],
    visual: 'cmd-tnc',
    relatedFlows: ['rede', 'vpn', 'sistema'],
    match: /^Test-NetConnection\b.*-InformationLevel\s+Detailed\b/i,
  },
  {
    id: 'test-netconnection-smb-445',
    shell: 'PowerShell',
    command: 'Test-NetConnection -ComputerName <servidor-interno> -Port 445',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Testa especificamente se a porta TCP 445 (SMB / pastas compartilhadas e SYSVOL) responde no servidor informado, isolando bloqueio de firewall ou VPN.',
    syntaxParts: [
      ['Test-NetConnection', 'Cmdlet nativo de diagnóstico de rede e portas TCP no PowerShell.'],
      ['-ComputerName <servidor-interno>', 'FQDN, nome curto ou IP do servidor de arquivos ou controlador de domínio.'],
      ['-Port 445', 'Porta TCP do protocolo SMB (compartilhamento de arquivos Windows e SYSVOL).'],
    ],
    lookFor: [
      ['RemoteAddress', 'Confirma o IP resolvido pelo DNS para o servidor informado.'],
      ['TcpTestSucceeded', 'True confirma alcance TCP na porta SMB 445; False aponta bloqueio de VPN, firewall, VLAN ou serviço parado.'],
    ],
    normalSample:
      'ComputerName     : srv-arq.empresa.local\nRemoteAddress    : 10.20.2.15\nRemotePort       : 445\nTcpTestSucceeded : True',
    abnormalSample:
      'WARNING: TCP connect to (10.20.2.15 : 445) failed\nTcpTestSucceeded : False',
    pitfalls: [
      'Não combine -Port com -TraceRoute no mesmo comando Test-NetConnection (o PowerShell retorna erro AmbiguousParameterSet) — execute o rastreamento em comando separado.',
      'Algumas operadoras residenciais bloqueiam a porta 445 fora do túnel VPN — valide também o caminho de rota quando houver dúvida.',
    ],
    visual: 'cmd-tnc',
    relatedFlows: ['vpn', 'pasta', 'gpo_rsop'],
    match: /^Test-NetConnection\b(?=.*-Port\s+445\b)(?!.*-TraceRoute\b)/i,
  },
  {
    id: 'test-netconnection-traceroute',
    shell: 'PowerShell',
    command: 'Test-NetConnection -ComputerName <servidor-interno> -TraceRoute',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Traça a lista de saltos até o servidor de destino para confirmar se o tráfego realmente entra pelo túnel VPN corporativo ou escapa pelo roteador local.',
    syntaxParts: [
      ['Test-NetConnection', 'Cmdlet nativo de diagnóstico de rede do PowerShell.'],
      ['-ComputerName <servidor-interno>', 'FQDN ou IP do servidor corporativo interno.'],
      ['-TraceRoute', 'Executa rastreamento de rota salto a salto (ICMP) em modo separado do teste de porta TCP.'],
    ],
    lookFor: [
      ['InterfaceAlias e SourceAddress', 'Confirmam se o Windows escolheu a interface e o IP do túnel VPN ou a placa física local.'],
      ['TraceRoute (1º salto)', 'Em home office com VPN ativa, o primeiro salto de destino interno deve entrar pelo gateway do túnel VPN, não pelo roteador doméstico.'],
      ['PingSucceeded', 'True indica resposta ICMP do destino; False não prova bloqueio TCP se firewalls filtrarem ICMP.'],
    ],
    normalSample:
      'ComputerName           : srv-arq.empresa.local\nRemoteAddress          : 10.20.2.15\nInterfaceAlias         : VPN-Corporativa\nSourceAddress          : 10.90.0.42\nPingSucceeded          : True\nPingReplyDetails (RTT) : 28 ms\nTraceRoute             : 10.90.0.1\n                         10.20.2.15',
    abnormalSample:
      'ComputerName           : srv-arq.empresa.local\nRemoteAddress          : 10.20.2.15\nInterfaceAlias         : Wi-Fi\nSourceAddress          : 192.168.0.15\nPingSucceeded          : False\nTraceRoute             : 192.168.0.1\n                         0.0.0.0',
    pitfalls: [
      'No PowerShell, -TraceRoute não pode ser usado junto com -Port no mesmo comando — rode cada verificação separadamente.',
      'Saltos com 0.0.0.0 ou timeout em firewalls internos são comuns e não invalidam um teste TCP bem-sucedido na porta do serviço.',
    ],
    visual: 'cmd-tnc',
    relatedFlows: ['vpn', 'vpn_avancada', 'mtu_fragmentacao'],
    match: /^Test-NetConnection\b(?!.*-Port\b)(?=.*-TraceRoute\b)/i,
  },
  {
    id: 'test-netconnection-printer-9100',
    shell: 'PowerShell',
    command: 'Test-NetConnection -ComputerName <ip-impressora> -Port 9100',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Valida se a impressora de rede aceita conexões diretas na porta TCP 9100 (RAW / JetDirect), isolando bloqueio de VLAN/firewall de problemas de driver ou Spooler.',
    syntaxParts: [
      ['-ComputerName <ip-impressora>', 'Endereço IPv4 fixo ou hostname da impressora na rede.'],
      ['-Port 9100', 'Porta TCP padrão RAW/JetDirect utilizada por portas TCP/IP de impressão em rede.'],
    ],
    lookFor: [
      ['TcpTestSucceeded', 'True indica que a impressora está ligada, alcançável e ouvindo na porta 9100; False aponta IP alterado, VLAN isolada ou protocolo RAW desativado.'],
      ['RemoteAddress', 'Confirma o IP efetivamente testado.'],
    ],
    normalSample:
      'ComputerName     : 10.20.4.50\nRemoteAddress    : 10.20.4.50\nRemotePort       : 9100\nTcpTestSucceeded : True',
    abnormalSample:
      'WARNING: TCP connect to (10.20.4.50 : 9100) failed\nTcpTestSucceeded : False',
    pitfalls: [
      'Se a impressora estiver configurada exclusivamente via IPP (porta 631), a porta 9100 pode retornar False mesmo com o equipamento funcional.',
      'TcpTestSucceeded: True prova que a rede chega na fila física; se não imprimir, investigue driver, Spooler ou fila pausada.',
    ],
    visual: 'cmd-tnc',
    relatedFlows: ['impressora', 'compartilhada'],
    match: /^Test-NetConnection\b.*-Port\s+9100\b/i,
  },
  {
    id: 'test-netconnection',
    shell: 'PowerShell',
    command: 'Test-NetConnection -ComputerName example.com -Port 443',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Testa abertura real de uma porta TCP específica (como 443 HTTPS, 445 SMB, 3389 RDP ou 22 SSH), funcionando mesmo quando o ping ICMP está bloqueado.',
    syntaxParts: [
      ['Test-NetConnection', 'Cmdlet de diagnóstico de rede e porta TCP do PowerShell.'],
      ['-ComputerName', 'IP ou nome do servidor de destino.'],
      ['-Port 443', 'Número da porta TCP do serviço que se deseja validar.'],
    ],
    lookFor: [
      ['RemoteAddress', 'Confirma se o nome foi resolvido pelo DNS para o IP correto.'],
      ['TcpTestSucceeded', 'True = porta acessível e aceitando conexão; False = serviço parado, rota quebrada ou firewall bloqueando.'],
    ],
    normalSample:
      'ComputerName     : intranet.empresa.local\nRemoteAddress    : 10.20.1.30\nRemotePort       : 443\nTcpTestSucceeded : True',
    abnormalSample:
      'WARNING: TCP connect to (10.20.1.30 : 443) failed\nTcpTestSucceeded : False',
    pitfalls: [
      'Testa apenas portas TCP (não serve para serviços exclusivamente UDP como DHCP ou NTP).',
      'TcpTestSucceeded: True prova que a rede chegou ao serviço; erros 403/500 continuam sendo da camada de aplicação.',
    ],
    visual: 'cmd-tnc',
    relatedFlows: ['rede', 'pasta', 'rdp', 'vpn', 'sistema'],
    match: /^Test-NetConnection\b(?!.*-TraceRoute\b)(?!.*-Port\s+(?:445|9100)\b)/i,
  },
  {
    id: 'resolve-dnsname',
    shell: 'PowerShell',
    command: 'Resolve-DnsName example.com',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Consulta DNS nativa do PowerShell com saída em tabela clara mostrando nome, tipo de registro (A, AAAA, CNAME) e IP retornado.',
    syntaxParts: [
      ['Resolve-DnsName', 'Equivalente moderno do nslookup no PowerShell.'],
      ['example.com', 'Nome de domínio ou servidor interno a resolver.'],
    ],
    lookFor: [
      ['Type (A / CNAME)', 'Mostra o IPv4 (A) ou apelido (CNAME) associado ao nome.'],
      ['IPAddress', 'Confirma se o IP retornado pertence à rede interna ou externa esperada.'],
    ],
    normalSample:
      'Name          Type  TTL  Section  IPAddress\nexample.com   A     300  Answer   93.184.216.34',
    abnormalSample: 'Resolve-DnsName : example.com : O nome DNS não existe (ou Timeout).',
    pitfalls: [
      'Adicione -Server 10.20.1.10 para comparar a resposta de um DNS específico sem alterar a configuração do PC.',
    ],
    visual: 'cmd-nslookup',
    relatedFlows: ['dns', 'rede', 'site'],
    match: /^Resolve-DnsName\b/i,
  },
  {
    id: 'get-process-teams',
    shell: 'PowerShell',
    command: 'Get-Process ms-teams -ErrorAction SilentlyContinue | Select-Object Name, Id',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Confirma se o aplicativo Microsoft Teams (novo cliente) ainda possui processos abertos em segundo plano antes de limpar o cache local.',
    syntaxParts: [
      ['Get-Process ms-teams', 'Procura processos em execução do novo Microsoft Teams.'],
      ['-ErrorAction SilentlyContinue', 'Evita mensagem vermelha caso o Teams já esteja completamente fechado.'],
      ['Select-Object Name, Id', 'Mostra nome e PID caso ainda exista alguma instância rodando.'],
    ],
    lookFor: [
      ['Saída vazia', 'Confirma que o Teams foi encerrado completamente e o cache pode ser limpo sem erro de arquivo em uso.'],
      ['Linha com ms-teams e Id', 'Indica que o app ainda está aberto na bandeja perto do relógio — feche antes de continuar.'],
    ],
    normalSample: '(sem saída — nenhum processo ms-teams em execução)',
    abnormalSample: 'Name      Id\nms-teams  14820  (Teams ainda aberto em segundo plano)',
    pitfalls: [
      'Fechar a janela no X apenas minimiza o Teams para a bandeja; clique com o botão direito no ícone perto do relógio › Sair.',
    ],
    visual: 'win-taskmgr',
    relatedFlows: ['teamsmsg', 'teams_corporativo'],
    match: /^Get-Process\s+ms-teams\b/i,
  },
  {
    id: 'get-process-ram',
    shell: 'PowerShell',
    command:
      'Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, WorkingSet64',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista os 5 processos que mais consomem memória RAM na estação no momento, ordenados do maior para o menor.',
    syntaxParts: [
      ['Get-Process', 'Obtém a lista de processos em execução.'],
      ['Sort-Object WorkingSet64 -Descending', 'Ordena pela memória ativa (em bytes) do maior para o menor.'],
      ['Select-Object -First 5', 'Exibe apenas os 5 primeiros colocados.'],
    ],
    lookFor: [
      ['Name', 'Nome do executável (ex.: chrome, ms-teams, OUTLOOK).'],
      ['WorkingSet64', 'Valor em bytes (divida por 1.048.576 para ver em MiB ou use o conversor na aba Hardware).'],
    ],
    normalSample:
      'Name       WorkingSet64\nmsedge      482344960\nOUTLOOK     310218752',
    abnormalSample:
      'Um único processo consumindo vários gigabytes (ex.: > 4000000000 bytes em máquina de 8 GB) sem liberar memória.',
    pitfalls: [
      'Navegadores como Chrome e Edge abrem vários processos separados — a soma deles pode ser maior que a primeira linha isolada.',
    ],
    visual: 'win-taskmgr',
    relatedFlows: ['lento', 'ram'],
    match: /^Get-Process\s*\|\s*Sort-Object\b/i,
  },
  {
    id: 'get-volume',
    shell: 'PowerShell',
    command: 'Get-Volume',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra as unidades montadas (C:, D:), sistema de arquivos, saúde lógica do volume e espaço livre restante.',
    syntaxParts: [
      ['Get-Volume', 'Lista todos os volumes; adicionar C filtra apenas a unidade do sistema.'],
    ],
    lookFor: [
      ['SizeRemaining', 'Espaço livre disponível — abaixo de 10% ou < 10 GB em C: já causa lentidão e falha no Windows Update/impressão.'],
      ['HealthStatus', 'Deve estar “Healthy”.'],
    ],
    normalSample:
      'DriveLetter FriendlyName FileSystem HealthStatus SizeRemaining   Size\nC           OS           NTFS       Healthy           142.3 GB 475.8 GB',
    abnormalSample:
      'C           OS           NTFS       Healthy             1.2 GB 475.8 GB  (disco praticamente lotado)',
    pitfalls: [
      'HealthStatus do volume verifica apenas o sistema de arquivos lógico, não o desgaste físico do SSD (use Get-PhysicalDisk para saúde física).',
    ],
    visual: 'win-storage-clean',
    relatedFlows: ['disco', 'atualizacao', 'spooler'],
    match: /^Get-Volume\b/i,
  },
  {
    id: 'get-physicaldisk-reliability',
    shell: 'PowerShell',
    command:
      'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, BusType, HealthStatus, OperationalStatus; Get-PhysicalDisk | Get-StorageReliabilityCounter | Select-Object DeviceId, Temperature, ReadErrorsTotal, WriteErrorsTotal, Wear',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Combina inventário físico (SSD/HDD, barramento, saúde geral) com contadores detalhados de confiabilidade SMART/NVMe: temperatura, erros de leitura/gravação e desgaste.',
    syntaxParts: [
      ['Get-PhysicalDisk | Select-Object ...', 'Lista nome, mídia (SSD/HDD), barramento (NVMe/SATA/RAID) e saúde de cada disco físico.'],
      ['Get-StorageReliabilityCounter', 'Lê contadores internos de temperatura, ReadErrorsTotal, WriteErrorsTotal e percentual de desgaste (Wear).'],
    ],
    lookFor: [
      ['HealthStatus e OperationalStatus', 'Deve estar Healthy / OK; Warning ou Unhealthy exigem backup imediato.'],
      ['ReadErrorsTotal / WriteErrorsTotal', 'Contadores crescendo indicam degradação física ou falha de cabo/controladora.'],
      ['Temperature e Wear', 'Temperatura elevada constante ou Wear próximo de 100% apontam fim de vida útil do SSD.'],
    ],
    normalSample:
      'FriendlyName      MediaType BusType HealthStatus OperationalStatus\nNVMe KXG60ZNV512G SSD       NVMe    Healthy      OK\nDeviceId Temperature ReadErrorsTotal WriteErrorsTotal Wear\n0                 38               0                0    6',
    abnormalSample:
      'ST500LM021        HDD       SATA    Warning      Predictive Failure\nDeviceId Temperature ReadErrorsTotal WriteErrorsTotal Wear\n0                 56             148               22   --',
    pitfalls: [
      'Get-StorageReliabilityCounter exige PowerShell como Administrador; sem elevação retorna acesso negado.',
      'Controladoras RAID de hardware ou USB bridges podem omitir ou zerar temperatura e contadores de desgaste.',
      'Se detectar erros de leitura ou saúde Warning, priorize o backup dos dados antes de rodar chkdsk ou testes de estresse.',
    ],
    visual: 'win-storage-clean',
    relatedFlows: ['disco', 'lento', 'azul'],
    match: /^Get-PhysicalDisk\b.*Get-StorageReliabilityCounter\b/i,
  },
  {
    id: 'get-physicaldisk',
    shell: 'PowerShell',
    command:
      'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Consulta os SSDs e HDs físicos reconhecidos pelo Windows, diferenciando tipo de mídia (SSD/HDD) e status de saúde (SMART/armazenamento).',
    syntaxParts: [
      ['Get-PhysicalDisk', 'Lê o inventário e estado dos discos físicos via subsistema de armazenamento.'],
      ['Select-Object ...', 'Filtra nome, tipo (SSD/HDD), saúde e estado operacional.'],
    ],
    lookFor: [
      ['MediaType', 'Confirma se o sistema roda em SSD ou HD mecânico (HDD).'],
      ['HealthStatus', 'Healthy = normal; Warning ou Unhealthy = risco de falha física iminente.'],
    ],
    normalSample:
      'FriendlyName          MediaType HealthStatus OperationalStatus\nNVMe KXG60ZNV512G     SSD       Healthy      OK',
    abnormalSample:
      'ST500LM021            HDD       Warning      Predictive Failure',
    pitfalls: [
      'Diante de Warning/Unhealthy, priorize o backup dos arquivos do usuário antes de rodar testes pesados.',
      'Controladoras RAID específicas podem ocultar métricas individuais.',
    ],
    visual: 'win-storage-clean',
    relatedFlows: ['disco', 'lento', 'azul'],
    match: /^Get-PhysicalDisk\b/i,
  },
  {
    id: 'get-cim-bios',
    shell: 'PowerShell',
    command:
      'Get-CimInstance Win32_BIOS | Select-Object Manufacturer, SMBIOSBIOSVersion, SerialNumber',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Retorna fabricante, versão atual da BIOS/UEFI e Número de Série (Service Tag) da estação sem precisar virar o equipamento.',
    syntaxParts: [
      ['Get-CimInstance Win32_BIOS', 'Substituto moderno do antigo wmic bios no Windows 11.'],
      ['Select-Object ...', 'Mostra apenas fabricante, versão da BIOS e serial.'],
    ],
    lookFor: [
      ['SerialNumber', 'Service Tag / Serial oficial para garantia, inventário e chamado de hardware.'],
      ['SMBIOSBIOSVersion', 'Ajuda a conferir se a BIOS está desatualizada diante de falhas de dock, USB-C ou energia.'],
    ],
    normalSample:
      'Manufacturer  SMBIOSBIOSVersion SerialNumber\nDell Inc.     1.18.0            7X9K2L3',
    abnormalSample:
      'SerialNumber: To be filled by O.E.M. (comum em placas montadas/trocadas sem gravação de serial).',
    pitfalls: [
      'Não atualize BIOS sem bateria carregada, energia estável e chave BitLocker garantida/suspensa.',
    ],
    relatedFlows: ['energia', 'dock', 'driver'],
    match: /^Get-CimInstance\s+Win32_BIOS\b/i,
  },
  {
    id: 'get-printer',
    shell: 'PowerShell',
    command: 'Get-Printer | Select-Object Name, PrinterStatus, PortName',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista todas as filas de impressão instaladas no PC, seu estado atual e qual porta (IP, WSD, USB ou servidor) cada uma utiliza.',
    syntaxParts: [
      ['Get-Printer', 'Consulta o serviço Spooler para listar filas locais e mapeadas.'],
      ['Select-Object ...', 'Exibe nome da fila, status e porta configurada.'],
    ],
    lookFor: [
      ['PrinterStatus', 'Normal = pronta; Offline, Error ou PaperJam indicam parada.'],
      ['PortName', 'Portas WSD costumam perder referência quando o IP da impressora muda; IP fixo ou servidor é mais estável.'],
    ],
    normalSample:
      'Name                     PrinterStatus PortName\nHP LaserJet Financeiro   Normal        10.20.4.50',
    abnormalSample:
      'HP LaserJet Financeiro   Offline       WSD-a1b2c3d4-...',
    pitfalls: [
      'Se o serviço Spooler estiver parado, Get-Printer falhará até o serviço voltar.',
    ],
    visual: 'win-printer-queue',
    relatedFlows: ['impressora', 'compartilhada', 'spooler'],
    match: /^Get-Printer\b/i,
  },
  {
    id: 'net-spooler-restart',
    shell: 'CMD',
    command: 'net stop spooler && net start spooler',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Para e inicia novamente o serviço Spooler de Impressão local no Prompt de Comando para destravar uma fila local após cancelar trabalhos travados.',
    syntaxParts: [
      ['net stop spooler', 'Interrompe o serviço Spooler de Impressão nesta estação.'],
      ['&&', 'No Prompt de Comando (CMD), executa o segundo comando somente se o primeiro terminar com êxito.'],
      ['net start spooler', 'Inicia o serviço Spooler novamente para voltar a aceitar impressões.'],
    ],
    lookFor: [
      ['Foi finalizado com êxito / Foi iniciado com êxito', 'Confirma que o serviço parou e voltou a rodar normalmente.'],
      ['Erro de sistema 5 · Acesso negado', 'O Prompt de Comando foi aberto sem privilégio de Administrador.'],
    ],
    normalSample:
      'O serviço de Spooler de Impressão está sendo finalizado.\nO serviço de Spooler de Impressão foi finalizado com êxito.\nO serviço de Spooler de Impressão está sendo iniciado.\nO serviço de Spooler de Impressão foi iniciado com êxito.',
    abnormalSample: 'Erro de sistema 5.\nAcesso negado.',
    pitfalls: [
      'Nunca execute em um servidor de impressão compartilhado sem autorização e janela: derruba as filas de todos os usuários.',
      'Requer Prompt de Comando aberto como Administrador. Em PowerShell antigo (5.1), o operador && gera erro de sintaxe — use CMD.',
    ],
    visual: 'cmd-services',
    relatedFlows: ['impressora', 'spooler', 'compartilhada'],
    match: /^net\s+stop\s+spooler\s*&&\s*net\s+start\s+spooler$/i,
  },
  {
    id: 'net-audiosrv-restart',
    shell: 'CMD',
    command: 'net stop audiosrv && net start audiosrv',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Reinicia o serviço Áudio do Windows (audiosrv) pelo Prompt de Comando para destravar saída de som ou captura de microfone sem reiniciar o computador.',
    syntaxParts: [
      ['net stop audiosrv', 'Interrompe o serviço Áudio do Windows na estação atual.'],
      ['&&', 'No Prompt de Comando (CMD), executa o segundo comando apenas após o primeiro concluir com êxito.'],
      ['net start audiosrv', 'Inicia novamente o serviço Áudio do Windows.'],
    ],
    lookFor: [
      ['Foi finalizado com êxito / Foi iniciado com êxito', 'Confirma que o serviço de áudio reiniciou normalmente.'],
      ['Erro de sistema 5 · Acesso negado', 'Indica que o CMD não foi aberto como Administrador.'],
    ],
    normalSample:
      'O serviço de Áudio do Windows foi finalizado com êxito.\nO serviço de Áudio do Windows foi iniciado com êxito.',
    abnormalSample: 'Erro de sistema 5.\nAcesso negado.',
    pitfalls: [
      'Se o usuário estiver em chamada no Teams/Meet, o áudio cairá por alguns segundos — avise antes de executar.',
      'No PowerShell 5.1 o operador && gera erro de sintaxe; execute no Prompt de Comando (Administrador) ou rode um comando por linha.',
    ],
    visual: 'cmd-services',
    relatedFlows: ['som', 'microfone'],
    match: /^net\s+stop\s+audiosrv\s*&&\s*net\s+start\s+audiosrv$/i,
  },
  {
    id: 'restart-service',
    shell: 'PowerShell',
    command: 'Restart-Service WSearch',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Reinicia um serviço específico do Windows pelo PowerShell (ex.: WSearch para pesquisa do Menu Iniciar ou stisvc para scanner WIA) sem precisar reiniciar o PC.',
    syntaxParts: [
      ['Restart-Service', 'Para e inicia novamente o serviço informado no PowerShell.'],
      ['WSearch / stisvc', 'Nome interno do serviço alvo (ex.: WSearch = Windows Search; stisvc = Aquisição de Imagens WIA).'],
    ],
    lookFor: [
      ['Retorno sem mensagem de erro', 'No PowerShell, concluir sem texto vermelho confirma que o serviço reiniciou.'],
      ['Cannot open service / Access is denied', 'O PowerShell não foi aberto como Administrador.'],
    ],
    normalSample: '(conclui silenciosamente e retorna ao prompt PS C:\\>)',
    abnormalSample: 'Restart-Service : O serviço não pode ser aberto no computador "." (Acesso negado).',
    pitfalls: [
      'Sempre requer PowerShell aberto como Administrador e autorização caso o serviço afete outros recursos.',
      'Depois de reiniciar, confira o estado com Get-Service <NomeDoServico> para garantir status Running.',
    ],
    visual: 'cmd-services',
    relatedFlows: ['scanner', 'menupesq'],
    match: /^Restart-Service\b/i,
  },
  {
    id: 'get-service',
    shell: 'PowerShell',
    command: 'Get-Service Spooler',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Verifica em modo somente leitura se um serviço do Windows (como Spooler, Dhcp, dot3svc, W32Time ou IntuneManagementExtension) está em execução (Running) ou parado (Stopped).',
    syntaxParts: [
      ['Get-Service', 'Consulta o estado atual de um serviço sem alterá-lo.'],
      ['Spooler', 'Nome interno do serviço consultado (pode variar conforme a etapa: Dhcp, dot3svc, W32Time etc.).'],
    ],
    lookFor: [
      ['Status', 'Running = ativo; Stopped = parado; StartPending/StopPending travado indica serviço preso.'],
    ],
    normalSample: 'Status   Name    DisplayName\nRunning  Spooler Spooler de Impressão',
    abnormalSample: 'Status   Name    DisplayName\nStopped  Spooler Spooler de Impressão',
    pitfalls: [
      'Get-Service apenas consulta o status; reiniciar um serviço exige permissão de Administrador e atenção a impactos na máquina.',
    ],
    visual: 'cmd-services',
    relatedFlows: ['spooler', 'impressora', 'dhcp_escopo', 'nac8021x'],
    match: /^Get-Service\b/i,
  },
  {
    id: 'get-hotfix',
    shell: 'PowerShell',
    command: 'Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra as 10 atualizações mais recentes do Windows (códigos KB) e a data de instalação para correlacionar falhas recém-iniciadas.',
    syntaxParts: [
      ['Get-HotFix', 'Lista atualizações de segurança e cumulativas instaladas.'],
      ['Sort-Object InstalledOn -Descending', 'Coloca as mais novas no topo.'],
    ],
    lookFor: [
      ['HotFixID (KBxxxxxxx)', 'Código exato para pesquisar problemas conhecidos (ex.: impressão, VPN, áudio).'],
      ['InstalledOn', 'Confere se a atualização coincide com o dia em que o sintoma começou.'],
    ],
    normalSample:
      'Description      HotFixID   InstalledOn\nSecurity Update  KB5048685  11/12/2026 00:00:00',
    abnormalSample: 'Lista desatualizada há vários meses ou atualização recém-instalada na véspera do incidente.',
    pitfalls: [
      'Nem toda atualização de driver ou app da Microsoft Store aparece em Get-HotFix (confira também Histórico de Atualizações em Configurações).',
    ],
    visual: 'win-update',
    relatedFlows: ['atualizacao', 'azul', 'impressora'],
    match: /^Get-HotFix\b/i,
  },
  {
    id: 'get-winevent-lockout-4740',
    shell: 'PowerShell',
    command:
      "Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4740} -MaxEvents 15 | Select-Object TimeCreated, Message",
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Consulta diretamente no log Security do PDC Emulator os 15 eventos mais recentes de bloqueio de conta (Event ID 4740), revelando o computador de origem.',
    syntaxParts: [
      ["LogName='Security'; Id=4740", 'Filtra o log de Segurança pelo Event ID 4740 (conta de usuário bloqueada no Active Directory).'],
      ['-MaxEvents 15', 'Retorna rapidamente os últimos 15 bloqueios registrados.'],
      ['Select-Object TimeCreated, Message', 'Mostra data/hora exata e o texto completo com usuário e máquina originadora.'],
    ],
    lookFor: [
      ['Caller Computer Name', 'Nome da estação, servidor RDP ou dispositivo onde a credencial antiga provocou o bloqueio.'],
      ['Account Name e TimeCreated', 'Confirma a conta afetada e a frequência exata das tentativas.'],
    ],
    normalSample:
      'TimeCreated         Message\n14/12/2026 09:04:12 A conta de usuário foi bloqueada.\nNome da Conta: maria.silva | Caller Computer Name: NB-FIN-0142',
    abnormalSample:
      'Caller Computer Name em branco (origem provável em serviço externo, Exchange ActiveSync, VPN ou app móvel) ou múltiplos bloqueios por minuto.',
    pitfalls: [
      'Deve ser consultado no DC que detém a função FSMO PDC Emulator (localize com nltest /dsgetdc:<dominio> /pdc).',
      'Ler o log Security exige permissão de Administrador de Domínio ou membro do grupo Event Log Readers.',
    ],
    visual: 'win-eventvwr',
    relatedFlows: ['login', 'dominio'],
    match: /^Get-WinEvent\b.*LogName='Security'.*Id=4740/i,
  },
  {
    id: 'get-winevent-gpo',
    shell: 'PowerShell',
    command:
      "Get-WinEvent -LogName 'Microsoft-Windows-GroupPolicy/Operational' -MaxEvents 20 | Select-Object TimeCreated, Id, LevelDisplayName, Message",
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Lê o log operacional de Diretiva de Grupo (GroupPolicy/Operational) para diagnosticar GPOs lentas, falhas de leitura do SYSVOL ou erros em extensões.',
    syntaxParts: [
      ["-LogName 'Microsoft-Windows-GroupPolicy/Operational'", 'Canal dedicado ao processamento detalhado de GPOs no Windows.'],
      ['-MaxEvents 20', 'Lista os 20 eventos mais recentes do processamento.'],
      ['Select-Object TimeCreated, Id, LevelDisplayName, Message', 'Exibe horário, Event ID, severidade e descrição.'],
    ],
    lookFor: [
      ['Eventos 1055 / 1129 / 1130', 'Apontam falta de conectividade com o Controlador de Domínio, erro de rede ou falha de script/extensão GPO.'],
      ['Eventos 8000 / 8001 / 8004', 'Confirmam ciclo concluído com êxito e o tempo gasto no processamento.'],
    ],
    normalSample:
      'TimeCreated         Id   LevelDisplayName Message\n14/12/2026 08:15:10 8004 Informações      Processamento de política de computador concluído com êxito em 4 segundos.',
    abnormalSample:
      '14/12/2026 08:15:22 1129 Erro             O processamento da Diretiva de Grupo falhou devido à falta de conectividade de rede com um controlador de domínio.',
    pitfalls: [
      'Algumas mensagens detalhadas de política de computador aparecem com mais completude quando o terminal está elevado.',
      'Cruze o horário do erro com o momento exato de gpupdate ou do último logon.',
    ],
    visual: 'win-eventvwr',
    relatedFlows: ['dominio', 'gpo'],
    match: /^Get-WinEvent\b.*GroupPolicy\/Operational/i,
  },
  {
    id: 'get-winevent-entra-registration',
    shell: 'PowerShell',
    command:
      "Get-WinEvent -LogName 'Microsoft-Windows-User Device Registration/Admin' -MaxEvents 20 | Select-Object TimeCreated, Id, Message",
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Consulta o log de registro de dispositivo no Microsoft Entra ID (Azure AD) para identificar erros de ingresso híbrido, renovação de PRT e conformidade.',
    syntaxParts: [
      ["-LogName 'Microsoft-Windows-User Device Registration/Admin'", 'Log nativo responsável por eventos de Hybrid Azure AD Join e registro de dispositivo.'],
      ['-MaxEvents 20', 'Mostra os 20 eventos mais recentes.'],
    ],
    lookFor: [
      ['Event ID 304 / 306 / 307', 'Costumam detalhar código HRESULT ou motivo da falha no registro automático híbrido ou na obtenção do PRT.'],
      ['Event ID 305 / 335', 'Indica dispositivo registrado com sucesso no locatário Entra ID.'],
    ],
    normalSample:
      'TimeCreated         Id  Message\n14/12/2026 08:20:05 305 O registro automático foi concluído com êxito.',
    abnormalSample:
      '14/12/2026 08:20:11 304 Falha no registro automático. Código de saída: Unknown HResult Error code: 0x801c03f2.',
    pitfalls: [
      'Combine sempre com dsregcmd /status para diferenciar falha do dispositivo (AzureAdJoined) de falha do token do usuário (AzureAdPrt).',
    ],
    visual: 'win-eventvwr',
    relatedFlows: ['dominio', 'mfa'],
    match: /^Get-WinEvent\b.*User Device Registration\/Admin/i,
  },
  {
    id: 'get-winevent-window',
    shell: 'PowerShell',
    command:
      "Get-WinEvent -FilterHashtable @{LogName='System','Application'; Level=1,2,3; StartTime=(Get-Date).AddMinutes(-30)} | Select-Object TimeCreated, LogName, ProviderName, Id, LevelDisplayName, Message -First 30",
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Busca em uma única janela temporal (últimos 30 minutos) apenas eventos Críticos (1), Erros (2) e Avisos (3) nos logs System e Application.',
    syntaxParts: [
      ["LogName='System','Application'", 'Consulta simultaneamente eventos de sistema/drivers e de aplicativos.'],
      ['Level=1,2,3', 'Filtra Crítico (1), Erro (2) e Aviso (3), ignorando ruído informativo.'],
      ['StartTime=(Get-Date).AddMinutes(-30)', 'Restringe a busca à última meia hora para correlacionar diretamente com o incidente recente.'],
      ['-First 30', 'Limita a exibição aos 30 registros mais recentes encontrados.'],
    ],
    lookFor: [
      ['TimeCreated próximo ao relato', 'Foque em erros repetidos exatamente no minuto em que o sistema travou ou caiu.'],
      ['ProviderName e Id', 'Separa falhas de disco/driver (disk, storahci, nvlddmkm) de erros de aplicativo (Application Error 1000).'],
    ],
    normalSample:
      'Nenhuma falha correspondente encontrada (ou apenas um aviso isolado de rotina sem relação com o horário do problema).',
    abnormalSample:
      '14/12/2026 09:11:03 System storahci 129 Aviso Redefinir para o dispositivo \\Device\\RaidPort0 foi emitido.\n14/12/2026 09:11:18 Application Application Error 1000 Erro Falha no módulo outlook.exe.',
    pitfalls: [
      'Se não houver eventos no período, o Get-WinEvent exibe erro informando que nenhum evento correspondeu aos critérios — isso significa ausência de alertas na janela.',
      'Ignore avisos recorrentes sem impacto como DistributedCOM 10016 se não coincidirem com o sintoma.',
    ],
    visual: 'win-eventvwr',
    relatedFlows: ['azul', 'energia', 'disco', 'lento'],
    match: /^Get-WinEvent\b.*'System','Application'/i,
  },
  {
    id: 'get-winevent-bsod',
    shell: 'PowerShell',
    command:
      "Get-WinEvent -FilterHashtable @{LogName='System'; Id=1001,41} -MaxEvents 10 | Select-Object TimeCreated, Id, ProviderName, Message",
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Filtra no log System os eventos clássicos de reinicialização inesperada (Kernel-Power 41) e tela azul (BugCheck 1001) para coletar código Stop e arquivo de dump.',
    syntaxParts: [
      ["LogName='System'; Id=1001,41", 'Seleciona BugCheck (1001) e desligamento/reinício abrupto sem encerramento limpo (41).'],
      ['-MaxEvents 10', 'Retorna até 10 ocorrências mais recentes.'],
    ],
    lookFor: [
      ['Event ID 1001 (BugCheck)', 'Traz o código hexadecimal da tela azul (ex.: 0x0000009f) e o caminho do arquivo de dump salvo.'],
      ['Event ID 41 sem 1001 próximo', 'Sugere queda brusca de energia, superaquecimento ou travamento elétrico antes da gravação do dump.'],
    ],
    normalSample:
      'Nenhum evento 1001 ou 41 recente (ou apenas ocorrência isolada após falta de energia confirmada).',
    abnormalSample:
      '14/12/2026 09:41:12 1001 Microsoft-Windows-WER-SystemErrorReporting O computador foi reinicializado após uma verificação de erro: 0x0000009f. Despejo salvo em C:\\Windows\\Minidump\\121426-11234-01.dmp.',
    pitfalls: [
      'O Event ID 41 apenas registra que o PC não desligou normalmente — ele não aponta sozinho se a causa foi fonte, bateria, driver ou tela azul.',
      'Se houver caminho .dmp no evento 1001, preserve o arquivo antes de qualquer limpeza de disco.',
    ],
    visual: 'win-bsod',
    relatedFlows: ['azul', 'energia'],
    match: /^Get-WinEvent\b.*Id=1001,41/i,
  },
  {
    id: 'get-winevent',
    shell: 'PowerShell',
    command:
      'Get-WinEvent -LogName System -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lê os 15 eventos mais recentes do log Sistema com horário exato, Event ID, gravidade e origem — muito mais rápido que abrir o Visualizador de Eventos.',
    syntaxParts: [
      ['-LogName System', 'Seleciona o log de eventos do Sistema (pode trocar por Application).'],
      ['-MaxEvents 15', 'Limita aos 15 registros mais recentes para leitura rápida.'],
      ['Format-Table ...', 'Organiza horário, código (Id), nível e provedor em colunas.'],
    ],
    lookFor: [
      ['LevelDisplayName', 'Foque em “Erro” ou “Crítico” no horário exato em que o problema ocorreu.'],
      ['Id e ProviderName', 'Ex.: Id 41 (Kernel-Power), Id 7/153 (disk), Id 1014 (DNS Client).'],
    ],
    normalSample:
      'TimeCreated         Id   LevelDisplayName ProviderName\n14/12/2026 09:10:02 7036 Informações      Service Control Manager',
    abnormalSample:
      '14/12/2026 09:05:11   41 Crítico          Microsoft-Windows-Kernel-Power\n14/12/2026 09:04:58  153 Aviso            storahci',
    pitfalls: [
      'Sempre cruze o horário do evento com o relato do usuário — avisos isolados no boot nem sempre têm relação com o sintoma atual.',
    ],
    visual: 'win-eventvwr',
    relatedFlows: ['azul', 'energia', 'disco'],
    match: /^Get-WinEvent\b(?!.*LogName\s*=\s*'Security')(?!.*GroupPolicy\/Operational)(?!.*User Device Registration)/i,
  },
  {
    id: 'get-date',
    shell: 'PowerShell',
    command: 'Get-Date',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe data e hora exatas do relógio do sistema — útil para validar desvios que quebram HTTPS, MFA (TOTP) e autenticação no domínio.',
    syntaxParts: [['Get-Date', 'Retorna a data e hora locais configuradas no Windows.']],
    lookFor: [
      ['Comparação com horário oficial', 'Compare com seu celular: diferença acima de 5 minutos já afeta Kerberos e códigos MFA.'],
    ],
    normalSample: 'segunda-feira, 14 de dezembro de 2026 09:15:42',
    abnormalSample: 'quarta-feira, 1 de janeiro de 2020 00:03:12 (indício forte de pilha CMOS fraca ou falha NTP)',
    pitfalls: [
      'Confira também o fuso horário (tzutil /g): a hora pode parecer certa no relógio, mas o fuso errado faz o UTC ficar defasado.',
    ],
    visual: 'win-datetime',
    relatedFlows: ['relogio', 'certificado', 'mfa'],
    match: /^Get-Date\b/i,
  },
  {
    id: 'tzutil',
    shell: 'CMD',
    command: 'tzutil /g',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Exibe o identificador oficial do fuso horário configurado no Windows para explicar reuniões deslocadas no Outlook/Teams ou erro de UTC.',
    syntaxParts: [
      ['tzutil', 'Utilitário de fuso horário (Time Zone Utility) do Windows.'],
      ['/g', 'Get: apenas consulta e imprime o fuso horário atual sem modificar nada.'],
    ],
    lookFor: [
      ['Nome do fuso esperado', 'No horário de Brasília deve mostrar “E. South America Standard Time”.'],
    ],
    normalSample: 'E. South America Standard Time',
    abnormalSample: 'Pacific Standard Time (fuso incorreto deslocando compromissos e horário UTC)',
    pitfalls: [
      'Mesmo com o relógio ajustado manualmente para a hora certa, o fuso errado desloca convites de calendário em 1 ou mais horas.',
    ],
    visual: 'win-datetime',
    relatedFlows: ['calendario', 'relogio'],
    match: /^tzutil\b/i,
  },
  {
    id: 'test-securechannel-repair',
    shell: 'PowerShell',
    command: 'Test-ComputerSecureChannel -Repair -Credential (Get-Credential)',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Ação corretiva de escrita que redefine a senha da conta de computador no Active Directory para reparar uma relação de confiança quebrada sem remover a máquina do domínio.',
    syntaxParts: [
      ['Test-ComputerSecureChannel -Repair', 'Modo de reparo ativo: tenta reestabelecer e gravar nova senha do canal seguro no AD.'],
      ['-Credential (Get-Credential)', 'Abre janela segura solicitando credencial delegada do domínio com permissão para redefinir conta de computador (ou ingressar estação no AD).'],
    ],
    lookFor: [
      ['True', 'Relação de confiança reparada com sucesso; valide em seguida com novo logon de domínio.'],
      ['False ou Erro de acesso negado', 'Conta sem delegação necessária no AD, objeto de computador desabilitado/excluído ou DC inacessível.'],
    ],
    normalSample: 'True',
    abnormalSample:
      'Test-ComputerSecureChannel : Não é possível redefinir a senha da conta segura (Acesso negado ou servidor RPC indisponível).',
    pitfalls: [
      'Diferente da checagem simples, -Repair altera a senha da conta do computador no domínio — use apenas após confirmar conectividade com o DC (ping/nltest) e que o comando de leitura retornou False.',
      'Exige PowerShell elevado na máquina afetada e uma credencial delegada de domínio (não basta administrador local).',
      'Nunca compartilhe ou cole senhas em chamados ou scripts em texto puro.',
    ],
    visual: 'cmd-net-dsreg',
    relatedFlows: ['dominio', 'login'],
    match: /^Test-ComputerSecureChannel\b.*-Repair\b/i,
  },
  {
    id: 'test-securechannel',
    shell: 'PowerShell',
    command: 'Test-ComputerSecureChannel',
    inLibrary: true,
    privilege: 'Administrador',
    summary:
      'Valida se a relação de confiança (canal seguro) entre a estação Windows e o Controlador de Domínio Active Directory está íntegra.',
    syntaxParts: [
      ['Test-ComputerSecureChannel', 'Testa somente leitura o canal seguro com o domínio (não altera nada sem -Repair).'],
    ],
    lookFor: [
      ['True', 'Relação de confiança com o domínio está saudável.'],
      ['False', 'Relação quebrada ou DC inacessível no momento — exige validação de rede/DNS antes de qualquer reparo.'],
    ],
    normalSample: 'True',
    abnormalSample: 'False (ou erro informando que não foi possível contatar o controlador de domínio)',
    pitfalls: [
      'Retorna False também quando o notebook está fora da rede/VPN; confirme conectividade com o DC antes de condenar a relação de confiança.',
    ],
    visual: 'cmd-net-dsreg',
    relatedFlows: ['dominio', 'login'],
    match: /^Test-ComputerSecureChannel\b/i,
  },
  {
    id: 'slmgr',
    shell: 'CMD',
    command: 'slmgr /dlv',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe informações detalhadas de licenciamento e ativação do Windows (canal OEM/Volume/KMS, status da licença e servidor KMS).',
    syntaxParts: [
      ['slmgr', 'Script de gerenciamento de licença de software do Windows.'],
      ['/dlv', 'Mostra janela com dados completos (sem alterar chave nem ativar).'],
    ],
    lookFor: [
      ['Status da licença', '“Licenciado” confirma ativação válida.'],
      ['Descrição / Canal', 'Identifica se depende de servidor KMS interno (precisa de rede corporativa/VPN periodicamente).'],
    ],
    normalSample: 'Status da licença: Licenciado\nCanal: VOLUME_KMSCLIENT (ou OEM_DM)',
    abnormalSample: 'Status da licença: Notificação / Período de tolerância expirado (falha ao contatar KMS).',
    pitfalls: [
      'A janela pode demorar alguns segundos para abrir após digitar o comando.',
    ],
    visual: 'win-activation',
    relatedFlows: ['ativacao'],
    match: /^slmgr\b/i,
  },
  {
    id: 'cleanmgr',
    shell: 'Atalho',
    command: 'cleanmgr',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre a Limpeza de Disco nativa do Windows para liberar espaço na unidade C: removendo arquivos temporários e cache seguro, sem tocar em documentos pessoais.',
    syntaxParts: [
      ['cleanmgr', 'Atalho do utilitário Limpeza de Disco (Disk Cleanup) — abra via Windows + R › cleanmgr.'],
    ],
    lookFor: [
      ['Itens seguros para marcar', 'Arquivos Temporários, Arquivos de Internet Temporários, Miniaturas, Cache do DirectX e Lixeira (somente após confirmar com o usuário).'],
      ['Itens que exigem cautela', 'NUNCA marque “Downloads” sem o usuário revisar; “Instalações anteriores do Windows” (Windows.old) impede reverter uma atualização recente.'],
      ['Botão “Limpar arquivos do sistema”', 'Com privilégio de Administrador, exibe também “Limpeza do Windows Update” que costuma liberar vários GB.'],
    ],
    normalSample:
      'Limpeza de Disco para OS (C:)\nTotal de espaço em disco ganho: 4,82 GB\n(Arquivos Temporários + Cache + Lixeira confirmada)',
    abnormalSample:
      'Espaço recuperável quase zero (< 200 MB) com disco C: em vermelho — indica arquivos grandes do usuário, perfil PST/OST ou pastas fora da limpeza padrão.',
    pitfalls: [
      'Sempre pergunte ao usuário antes de marcar “Lixeira” — muitas pessoas deixam arquivos lá caso precisem recuperar.',
      'Não rode limpeza de arquivos temporários do sistema antes de copiar evidências de C:\\Windows\\Minidump em casos de tela azul.',
    ],
    visual: 'win-storage-clean',
    relatedFlows: ['lento', 'disco', 'c_cheio'],
    match: /^cleanmgr\b/i,
  },
  {
    id: 'sndvol',
    shell: 'Atalho',
    command: 'sndvol',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre o Mixer de Volume clássico do Windows para conferir e ajustar o volume individual de cada aplicativo aberto (navegador, Teams, Zoom, player).',
    syntaxParts: [
      ['sndvol', 'Atalho executável do Mixer de Volume — abra via Windows + R › sndvol.'],
    ],
    lookFor: [
      ['Coluna do aplicativo específico', 'Confirme se o controle deslizante do navegador, Teams ou Zoom não está no zero nem com o ícone de alto-falante riscado (mudo).'],
      ['Dispositivo no canto esquerdo', 'Mostra em qual saída (Alto-falantes, Headset USB, Monitor HDMI) o mixer está exibindo os controles.'],
    ],
    normalSample:
      'Dispositivo: Fone de Ouvido USB (80%)\nMicrosoft Teams: 100% · Chrome: 100% (nenhum ícone de mudo ativado)',
    abnormalSample:
      'Dispositivo principal em 80%, mas Microsoft Teams ou Chrome em 0% ou com ícone vermelho de mudo.',
    pitfalls: [
      'Um aplicativo só aparece no Mixer de Volume enquanto estiver aberto (e, em alguns apps, somente enquanto reproduz áudio).',
      'Se o dispositivo errado estiver selecionado na coluna da esquerda, mude a saída padrão em Sistema › Som ou mmsys.cpl.',
    ],
    visual: 'win-sound',
    relatedFlows: ['som'],
    match: /^sndvol\b/i,
  },
  {
    id: 'ncpa-cpl',
    shell: 'Atalho',
    command: 'ncpa.cpl',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre diretamente a janela Conexões de Rede clássica para inspecionar placas Ethernet/Wi-Fi, verificar se estão desabilitadas e conferir propriedades TCP/IPv4.',
    syntaxParts: [
      ['ncpa.cpl', 'Atalho do Painel de Controle para Conexões de Rede (Windows + R › ncpa.cpl).'],
    ],
    lookFor: [
      ['Estado do adaptador', 'Ícone cinza = Desabilitado; “Cabo de rede desconectado” = sem sinal físico; nome da rede = ativo.'],
      ['Propriedades › Protocolo IP Versão 4 (TCP/IPv4)', 'Mostra se está em DHCP automático ou com IP fixo manual.'],
    ],
    normalSample: 'Ethernet · empresa.local (ícone colorido, sem X vermelho nem texto Desabilitado)',
    abnormalSample: 'Ethernet · Desabilitado (cinza) ou “Cabo de rede desconectado” com X vermelho.',
    pitfalls: [
      'Apenas consulte TCP/IPv4; não altere IP fixo corporativo nem desative placas remotamente sem canal alternativo.',
    ],
    visual: 'win-network',
    relatedFlows: ['rede', 'vlan_segmento'],
    match: /^ncpa\.cpl\b/i,
  },
  {
    id: 'mmsys-cpl',
    shell: 'Atalho',
    command: 'mmsys.cpl',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre a janela clássica de Som do Windows com as abas Reprodução (saídas) e Gravação (microfones) para conferir dispositivo padrão, níveis e itens desabilitados.',
    syntaxParts: [
      ['mmsys.cpl', 'Atalho do Painel de Controle de Som (Windows + R › mmsys.cpl).'],
    ],
    lookFor: [
      ['Selo verde (Dispositivo Padrão)', 'Confirma qual fone/alto-falante ou microfone está recebendo o áudio principal e de comunicações.'],
      ['Barrinhas verdes ao lado do microfone', 'Na aba Gravação, devem subir ao falar; clique direito › Mostrar dispositivos desabilitados se o fone sumiu.'],
    ],
    normalSample: 'Aba Reprodução / Gravação exibindo o headset como Dispositivo Padrão e medidor verde ativo.',
    abnormalSample: 'Dispositivo correto marcado como Desabilitado/Desconectado ou saída presa no monitor HDMI sem caixa de som.',
    pitfalls: [
      'Aba Reprodução controla o que você ouve; aba Gravação controla o microfone — sempre confira a aba correta.',
    ],
    visual: 'win-sound',
    relatedFlows: ['som', 'microfone', 'eco'],
    match: /^mmsys\.cpl\b/i,
  },
  {
    id: 'powercfg-cpl',
    shell: 'Atalho',
    command: 'powercfg.cpl',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre Opções de Energia do Painel de Controle para conferir plano ativo (Equilibrado / Alto desempenho), tempo de suspensão e ação da tampa/botão ligar.',
    syntaxParts: [
      ['powercfg.cpl', 'Atalho clássico para Opções de Energia (Windows + R › powercfg.cpl).'],
    ],
    lookFor: [
      ['Plano selecionado', 'Confirme se não está em “Economia de energia” limitando CPU ou desligando tela/rede cedo demais.'],
      ['Configurações avançadas', 'Mostra suspensão seletiva USB e gerenciamento de energia do processador.'],
    ],
    normalSample: 'Plano Equilibrado ativo, com tempos adequados de tela e suspensão na tomada.',
    abnormalSample: 'Economia de energia forçada na tomada travando desempenho ou suspensão agressiva derrubando sessão.',
    pitfalls: [
      'Em máquinas corporativas, o tempo de bloqueio de tela pode ser controlado por GPO de segurança e não deve ser desativado.',
    ],
    visual: 'win-touchpad-power',
    relatedFlows: ['suspensao', 'n2_gargalo_io'],
    match: /^powercfg\.cpl\b/i,
  },
  {
    id: 'devmgmt-msc',
    shell: 'Atalho',
    command: 'devmgmt.msc',
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Abre o Gerenciador de Dispositivos para verificar drivers com erro (triângulo amarelo), dispositivos desconhecidos ou hardware desabilitado.',
    syntaxParts: [
      ['devmgmt.msc', 'Console MMC do Gerenciador de Dispositivos (Windows + R › devmgmt.msc).'],
    ],
    lookFor: [
      ['Triângulo amarelo ou seta para baixo', 'Triângulo = falha de driver (Código 10/28/43); seta para baixo = dispositivo desabilitado.'],
      ['Aba Driver nas Propriedades', 'Mostra fabricante, data e versão exata do driver instalado para anotar no chamado.'],
    ],
    normalSample: 'Árvore de dispositivos limpa, sem seção “Outros dispositivos” nem ícones de alerta.',
    abnormalSample: 'Dispositivo com triângulo amarelo (ex.: Código 43 em USB/vídeo ou Código 28 driver ausente).',
    pitfalls: [
      'Contas comuns abrem em modo somente leitura (suficiente para diagnosticar); atualizar ou reverter driver exige Administrador.',
    ],
    visual: 'win-devmgmt',
    relatedFlows: ['driver', 'usb', 'azul', 'som'],
    match: /^devmgmt\.msc\b/i,
  },
  {
    id: 'eventvwr-msc',
    shell: 'Atalho',
    command: 'eventvwr.msc',
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Abre o Visualizador de Eventos do Windows para consultar erros críticos nos logs Sistema (System) e Aplicativo (Application) no horário exato do incidente.',
    syntaxParts: [
      ['eventvwr.msc', 'Console MMC do Visualizador de Eventos (Windows + R › eventvwr.msc).'],
    ],
    lookFor: [
      ['Logs do Windows › Sistema e Aplicativo', 'Filtre por Crítico e Erro exatamente no horário (timestamp) em que o problema ocorreu.'],
      ['ID do Evento e Origem', 'Ex.: Event ID 41 (Kernel-Power), 1001 (BugCheck), 1000 (Application Error) ou 7/153 (disk).'],
    ],
    normalSample: 'Apenas eventos Informativos no horário do teste, sem sequência de erros repetidos.',
    abnormalSample: 'Erros vermelhos ou Críticos recorrentes exatamente no minuto da queda ou travamento do app.',
    pitfalls: [
      'Ignore ruído comum de fundo (como avisos isolados de DCOM 10016) que não coincidem com o horário nem com o sintoma do usuário.',
    ],
    visual: 'win-eventvwr',
    relatedFlows: ['n2_eventviewer', 'azul', 'lento', 'sistema'],
    match: /^eventvwr\.msc\b/i,
  },
  {
    id: 'services-msc',
    shell: 'Atalho',
    command: 'services.msc',
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Abre o console de Serviços do Windows para verificar o estado (Em execução / Parado) e o Tipo de Inicialização de serviços locais como Spooler, Áudio ou Windows Update.',
    syntaxParts: [
      ['services.msc', 'Console MMC de Serviços do Windows (Windows + R › services.msc).'],
    ],
    lookFor: [
      ['Status e Tipo de Inicialização', 'Confirme se o serviço esperado está “Em execução” e com inicialização “Automático” (não Desabilitado).'],
    ],
    normalSample: 'Spooler de Impressão · Status: Em execução · Inicialização: Automático',
    abnormalSample: 'Serviço essencial com Status em branco (Parado) ou Tipo de Inicialização alterado para Desabilitado.',
    pitfalls: [
      'Usuários padrão conseguem consultar o console; iniciar, parar ou reiniciar serviços exige privilégio de Administrador.',
    ],
    visual: 'cmd-services',
    relatedFlows: ['spooler', 'impressora', 'som'],
    match: /^services\.msc\b/i,
  },
  {
    id: 'certmgr-msc',
    shell: 'Atalho',
    command: 'certmgr.msc',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre o gerenciador de Certificados do Usuário Atual para conferir validade de certificados pessoais (token A3, e-mail, VPN) e autoridades raiz confiáveis.',
    syntaxParts: [
      ['certmgr.msc', 'Console MMC de Certificados do Usuário Atual (Windows + R › certmgr.msc).'],
    ],
    lookFor: [
      ['Pessoal › Certificados', 'Verifique a coluna “Data de Validade” e se o certificado emitido para o usuário aparece na lista.'],
      ['Autoridades de Certificação Raiz Confiáveis', 'Confirma presença da CA corporativa quando há erro de proxy HTTPS/SSL.'],
    ],
    normalSample: 'Certificado corporativo ou e-CPF listado em Pessoal com data de validade futura.',
    abnormalSample: 'Certificado vencido, ausente (token não lido) ou CA corporativa faltando na cadeia.',
    pitfalls: [
      'certmgr.msc mostra certificados do USUÁRIO; certificados do COMPUTADOR (ex.: 802.1X de máquina) ficam em certlm.msc.',
    ],
    visual: 'win-cert-proxy-profile',
    relatedFlows: ['certificado', 'proxy_ssl'],
    match: /^certmgr\.msc\b/i,
  },
  {
    id: 'mdsched',
    shell: 'Atalho',
    command: 'mdsched.exe',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Abre o Diagnóstico de Memória do Windows para agendar uma varredura física dos pentes de RAM na próxima reinicialização do computador.',
    syntaxParts: [
      ['mdsched.exe', 'Utilitário nativo de teste de memória RAM (Windows + R › mdsched.exe).'],
    ],
    lookFor: [
      ['Reiniciar agora vs. Verificar na próxima inicialização', 'Sempre peça para salvar todos os arquivos abertos antes de reiniciar o PC.'],
      ['Resultado no Visualizador de Eventos', 'Após reiniciar, procure por “MemoryDiagnostics-Results” no log Sistema.'],
    ],
    normalSample: 'O Diagnóstico de Memória do Windows testou a memória do computador e não detectou erros.',
    abnormalSample: 'Foram detectados problemas de hardware na memória — exige encaminhamento para troca física de módulo RAM.',
    pitfalls: [
      'O teste tira a estação do ar por vários minutos durante o boot; agende com o usuário e priorize backup se houver erro WHEA.',
    ],
    visual: 'hw-ram-modules',
    relatedFlows: ['ram', 'n2_bsod_dump'],
    match: /^mdsched\.exe\b/i,
  },
  {
    id: 'mstsc',
    shell: 'Atalho',
    command: 'mstsc',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre o cliente nativo de Conexão de Área de Trabalho Remota (RDP) para testar acesso a servidores ou estações remotas na porta TCP 3389.',
    syntaxParts: [
      ['mstsc', 'Microsoft Terminal Services Client (Windows + R › mstsc).'],
    ],
    lookFor: [
      ['Computador e Usuário (Mostrar Opções)', 'Confirme o hostname/IP exato e o formato DOMINIO\\usuario ou e-mail corporativo.'],
      ['Mensagem de erro exata', 'Diferencia falha de rede/porta 3389, erro de CredSSP/NLA, certificado ou permissão de grupo RDP.'],
    ],
    normalSample: 'Solicita credenciais corporativas e abre a sessão remota normalmente.',
    abnormalSample: '“A Área de Trabalho Remota não pode se conectar ao computador remoto” ou “O usuário não tem permissão”.',
    pitfalls: [
      'Se precisar conectar de fora do escritório, confirme primeiro se a VPN corporativa está ativa.',
    ],
    visual: 'win-network',
    relatedFlows: ['rdp'],
    match: /^mstsc\b/i,
  },
  {
    id: 'credman',
    shell: 'Atalho',
    command: 'control /name Microsoft.CredentialManager',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre diretamente o Gerenciador de Credenciais do Windows para revisar ou remover senhas antigas salvas para pastas de rede (SMB), RDP ou Office.',
    syntaxParts: [
      ['control /name Microsoft.CredentialManager', 'Atalho do Painel de Controle que vai direto para Credenciais do Windows e Credenciais da Web.'],
    ],
    lookFor: [
      ['Aba Credenciais do Windows', 'Procure entradas com o nome do servidor de arquivos, IP ou MicrosoftOffice16 após troca de senha.'],
    ],
    normalSample: 'Credencial atualizada ou removida permitindo novo login limpo no servidor/pasta.',
    abnormalSample: 'Senha antiga guardada provocando erro de acesso negado ou bloqueio repetido da conta no AD.',
    pitfalls: [
      'Nunca remova credenciais sem confirmar com o usuário qual destino está falhando (evite apagar acessos de VPN/Wi-Fi).',
    ],
    visual: 'win-credman',
    relatedFlows: ['pasta', 'login', 'email'],
    match: /^control\s+\/name\s+Microsoft\.CredentialManager\b/i,
  },
  {
    id: 'mlcfg32',
    shell: 'Atalho',
    command: 'control mlcfg32.cpl',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre a janela Configurar Email (Mail) do Painel de Controle para criar um novo perfil limpo do Outlook Clássico sem apagar o perfil anterior.',
    syntaxParts: [
      ['control mlcfg32.cpl', 'Abre diretamente o applet de perfis de e-mail do Microsoft Outlook Clássico.'],
    ],
    lookFor: [
      ['Botão Mostrar Perfis', 'Permite clicar em Adicionar para criar um perfil novo e marcar “Sempre usar este perfil” preservando o antigo como backup.'],
    ],
    normalSample: 'Janela Configurar Email exibindo os perfis existentes e opção para criar novo perfil.',
    abnormalSample: 'Applet não abre quando o PC tem apenas o Novo Outlook (web/UWP) sem o Outlook Clássico instalado.',
    pitfalls: [
      'Não exclua o perfil antigo antes de confirmar que o novo perfil sincronizou toda a caixa e que não havia arquivos PST locais.',
    ],
    visual: 'win-outlook-office',
    relatedFlows: ['email', 'outlook_novo_classico'],
    match: /^control\s+mlcfg32\.cpl\b/i,
  },
  {
    id: 'ms-settings-apps',
    shell: 'Atalho',
    command: 'ms-settings:appsfeatures',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre Configurações › Aplicativos › Aplicativos instalados no Windows para reparar, redefinir ou conferir a versão de apps como Teams e Outlook.',
    syntaxParts: [
      ['ms-settings:appsfeatures', 'URI nativa do Windows (execute via Windows + R) para a lista de aplicativos instalados.'],
    ],
    lookFor: [
      ['Menu ⋯ › Opções avançadas', 'Oferece os botões Reparar (preserva dados) e Redefinir (limpa cache local do app).'],
    ],
    normalSample: 'Lista de aplicativos instalados carrega exibindo versão e Opções avançadas do app alvo.',
    abnormalSample: 'Opções de reparo/desinstalação cinzas (bloqueadas por política da organização — exige N2/Intune).',
    pitfalls: [
      'Prefira sempre “Reparar” antes de “Redefinir”; ao redefinir, o usuário precisará entrar novamente na conta.',
    ],
    visual: 'win-outlook-office',
    relatedFlows: ['teamsmsg', 'teams_corporativo', 'outlook_novo_classico'],
    match: /^ms-settings:appsfeatures\b/i,
  },
  {
    id: 'ms-settings-workplace',
    shell: 'Atalho',
    command: 'ms-settings:workplace',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre Configurações › Contas › Acessar trabalho ou escola para conferir a conta corporativa Entra ID/Intune e acionar a sincronização manual de políticas.',
    syntaxParts: [
      ['ms-settings:workplace', 'URI nativa do Windows (Windows + R) para gerenciar conta corporativa e MDM/Intune.'],
    ],
    lookFor: [
      ['Conta corporativa › Informações › Sincronizar', 'Mostra a data/hora da última sincronização bem-sucedida com o Intune e permite forçar nova sincronização.'],
    ],
    normalSample: 'Conectado ao Entra ID / MDM com última sincronização concluída com êxito hoje.',
    abnormalSample: 'Erro de sincronização MDM ou conta desconectada impedindo conformidade no Acesso Condicional.',
    pitfalls: [
      'Nunca clique em “Desconectar” da conta corporativa sem orientação do N2 — isso pode remover políticas e acesso a recursos.',
    ],
    visual: 'cmd-net-dsreg',
    relatedFlows: ['intune_conformidade', 'entraid'],
    match: /^ms-settings:workplace\b/i,
  },
  {
    id: 'ms-settings-update',
    shell: 'Atalho',
    command: 'ms-settings:windowsupdate',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre diretamente Configurações › Windows Update para checar atualizações pendentes, reinício aguardando ou histórico de falhas de atualização.',
    syntaxParts: [
      ['ms-settings:windowsupdate', 'URI nativa do Windows (Windows + R) que abre a tela do Windows Update.'],
    ],
    lookFor: [
      ['Status e Histórico de atualizações', 'Confirma se há patch de segurança pendente bloqueando conformidade ou reinício pendente.'],
    ],
    normalSample: '“Você está atualizado” com verificação recente e sem códigos de erro.',
    abnormalSample: 'Atualização travada com erro 0x8007xxxx ou aguardando reinicialização há vários dias.',
    pitfalls: [
      'Combine o reinício com o usuário após salvar todos os arquivos — atualizações cumulativas podem levar alguns minutos.',
    ],
    visual: 'win-update',
    relatedFlows: ['intune_conformidade', 'atualizacao'],
    match: /^ms-settings:windowsupdate\b/i,
  },
  {
    id: 'app-safe-mode',
    shell: 'Atalho',
    command: 'outlook /safe  |  excel /safe',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre o Outlook ou Excel em Modo de Segurança (sem suplementos/add-ins de terceiros) para testar se um complemento está causando travamentos.',
    syntaxParts: [
      ['outlook / excel', 'Executável do aplicativo Microsoft Office.'],
      ['/safe', 'Desativa temporariamente suplementos COM e personalizações de barra nesta execução.'],
    ],
    lookFor: [
      ['Barra de título', 'Deve exibir “(Modo de Segurança)” confirmando que carregou sem suplementos.'],
      ['Comportamento', 'Se funcionar estável em /safe, o culpado quase sempre é um suplemento instalado.'],
    ],
    normalSample: 'Aplicativo abre rápido exibindo “(Modo de Segurança)” no topo e responde normalmente.',
    abnormalSample: 'Continua travando mesmo em /safe (aponta para perfil/OST, licença ou reparo do Office).',
    pitfalls: [
      'Não apaga e-mails, assinaturas nem planilhas — ao fechar e abrir normalmente, tudo volta ao padrão.',
    ],
    visual: 'win-outlook-office',
    relatedFlows: ['email', 'excel'],
    match: /^(?:outlook|excel)\s+\/safe\b/i,
  },
  {
    id: 'onedrive-reset',
    shell: 'CMD',
    command: '%localappdata%\\Microsoft\\OneDrive\\onedrive.exe /reset',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Reinicializa o motor local de sincronização do OneDrive para destravar filas presas, sem remover arquivos já sincronizados na nuvem.',
    syntaxParts: [
      ['%localappdata%\\...', 'Caminho do executável do OneDrive no perfil do usuário atual.'],
      ['/reset', 'Limpa o estado interno do sincronizador e reinicia o cliente em seguida.'],
    ],
    lookFor: [
      ['Ícone da nuvem na bandeja', 'Some por 1–2 minutos e reaparece reindexando as pastas. Se não voltar, abra o OneDrive pelo Menu Iniciar.'],
    ],
    normalSample: 'Ícone da nuvem reinicia, compara pastas locais com a nuvem e volta ao estado “Atualizado”.',
    abnormalSample: 'Exibe mensagem de erro de conta ou arquivo bloqueado — verifique credenciais e caracteres inválidos.',
    pitfalls: [
      'Antes de rodar /reset, garanta que alterações locais pendentes estejam salvas em local seguro.',
      'Não apaga arquivos na nuvem, mas pode levar vários minutos para reindexar bibliotecas grandes.',
    ],
    visual: 'win-onedrive-tray',
    relatedFlows: ['onedrive', 'sharepoint'],
    match: /onedrive\.exe\s+\/reset/i,
  },
  {
    id: 'echo-userprofile',
    shell: 'CMD',
    command: 'echo %USERPROFILE%',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Mostra qual pasta de perfil o Windows realmente montou na sessão atual — confirma na hora se o usuário entrou no perfil definitivo ou em um perfil temporário (TEMP).',
    syntaxParts: [
      ['echo', 'Imprime texto ou variável de ambiente no Prompt de Comando.'],
      ['%USERPROFILE%', 'Variável do Windows que aponta para a pasta raiz do perfil carregado no login atual.'],
    ],
    lookFor: [
      ['Caminho retornado', 'Normal: C:\\Users\\nome.usuario. Anormal: C:\\Users\\TEMP ou sufixo .TEMP/.000.'],
    ],
    normalSample: 'C:\\Users\\maria.silva',
    abnormalSample: 'C:\\Users\\TEMP (arquivos criados nessa sessão serão apagados no próximo logoff!)',
    pitfalls: [
      'Se aparecer TEMP, NÃO reinicie imediatamente se o usuário salvou arquivos durante a sessão — copie primeiro o que foi criado para um local seguro.',
    ],
    visual: 'win-temp-profile',
    relatedFlows: ['perfiltemp', 'n2_migracao_perfil'],
    match: /^echo\s+%USERPROFILE%(?:\s|$)/i,
  },
  {
    id: 'restart-explorer',
    shell: 'CMD',
    command: 'taskkill /f /im explorer.exe & start explorer.exe',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Encerra e reabre apenas o processo da interface gráfica do Windows (barra de tarefas, Menu Iniciar e pastas abertas) sem fechar os programas de trabalho nem reiniciar o PC.',
    syntaxParts: [
      ['taskkill /f /im explorer.exe', 'Encerra à força (/f) o processo travado explorer.exe pelo nome (/im).'],
      ['& start explorer.exe', 'Inicia novamente a barra de tarefas e a área de trabalho logo em seguida.'],
    ],
    lookFor: [
      ['Retorno da barra de tarefas', 'A tela pisca por 2 segundos e a barra de tarefas e ícones voltam a responder.'],
    ],
    normalSample: 'ÊXITO: o processo "explorer.exe" foi finalizado.\n(Barra de tarefas reaparece em seguida)',
    abnormalSample: 'Barra continua travada após reabrir — indica falha de perfil, aplicativo travando shell ou sistema corrompido.',
    pitfalls: [
      'Janelas do Explorador de Arquivos (pastas abertas) fecham, mas Word, Excel e navegador permanecem abertos.',
    ],
    visual: 'win-taskmgr',
    relatedFlows: ['explorer'],
    match: /^taskkill\s+\/f\s+\/im\s+explorer\.exe\b/i,
  },
  {
    id: 'restart-rdpclip',
    shell: 'CMD',
    command: 'taskkill /f /im rdpclip.exe & start rdpclip.exe',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Reinicia o monitor da área de transferência do RDP (rdpclip.exe) dentro da sessão remota para voltar a funcionar Ctrl + C / Ctrl + V entre o PC local e o servidor.',
    syntaxParts: [
      ['taskkill /f /im rdpclip.exe', 'Finaliza o processo travado de área de transferência do RDP.'],
      ['& start rdpclip.exe', 'Reabre o sincronizador de cópia/colagem da sessão remota.'],
    ],
    lookFor: [
      ['Teste de copiar e colar', 'Copie um texto simples após rodar o comando e valide se cola normalmente entre local e remoto.'],
    ],
    normalSample: 'ÊXITO: o processo "rdpclip.exe" foi finalizado.\n(Ctrl + C / Ctrl + V volta a funcionar na sessão)',
    abnormalSample: 'Continua bloqueado — geralmente indica redirecionamento de área de transferência desabilitado por GPO de segurança.',
    pitfalls: [
      'Rode este comando DENTRO da sessão remota (RDP), não apenas na máquina local.',
    ],
    visual: 'win-taskmgr',
    relatedFlows: ['area_transf', 'rdp'],
    match: /^taskkill\s+\/f\s+\/im\s+rdpclip\.exe\b/i,
  },
  {
    id: 'clear-clipboard-cmd',
    shell: 'CMD',
    command: 'cmd /c "echo off | clip"',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Limpa imediatamente o conteúdo preso na área de transferência do Windows quando o Ctrl + C / Ctrl + V trava com um objeto grande ou corrompido.',
    syntaxParts: [
      ['echo off | clip', 'Envia saída vazia para o utilitário clip, zerando a área de transferência do Windows.'],
    ],
    lookFor: [
      ['Execução limpa', 'O comando termina sem saída e libera a área de transferência para novas cópias.'],
    ],
    normalSample: '(conclui silenciosamente e a área de transferência fica limpa)',
    abnormalSample: 'Falha ao copiar/colar continua — verifique se há política de segurança ou trava no aplicativo específico.',
    pitfalls: [
      'Apaga o último item copiado na área de transferência (avise o usuário antes caso tenha texto importante apenas no Ctrl + C).',
    ],
    relatedFlows: ['area_transf'],
    match: /^cmd\s+\/c\s+"echo off \| clip"/i,
  },
  {
    id: 'open-outlook-signatures',
    shell: 'Atalho',
    command: 'explorer %appdata%\\Microsoft\\Signatures',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre diretamente no Explorador de Arquivos a pasta local onde o Outlook Clássico armazena os arquivos de assinatura (.htm, .rtf e .txt).',
    syntaxParts: [
      ['explorer', 'Abre o Explorador de Arquivos diretamente no caminho informado.'],
      ['%appdata%\\Microsoft\\Signatures', 'Pasta padrão de assinaturas do Outlook no perfil atual do usuário.'],
    ],
    lookFor: [
      ['Arquivos .htm / .rtf / .txt', 'Confirma se as assinaturas existem no perfil local (útil para conferir ou fazer backup antes de migração).'],
    ],
    normalSample: 'Pasta Signatures abre listando arquivos como “Assinatura-Corp.htm” e pasta de imagens.',
    abnormalSample: 'Pasta vazia (assinatura salva na nuvem no Novo Outlook ou perdida em perfil anterior).',
    pitfalls: [
      'No Novo Outlook / Microsoft 365 com roaming signatures, as assinaturas ficam na nuvem da caixa postal e podem não aparecer nessa pasta local.',
    ],
    visual: 'win-outlook-office',
    relatedFlows: ['assinatura'],
    match: /^explorer\s+%appdata%\\Microsoft\\Signatures\b/i,
  },
  // --- v4.0: Comandos N2 Windows / AD / Infra ---
  {
    id: 'query-user-rdp',
    shell: 'CMD',
    command: 'query user',
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Lista todas as sessões de usuários conectadas localmente ou via RDP na máquina/servidor Windows, diferenciando sessões ativas de sessões desconectadas travadas.',
    syntaxParts: [
      ['query user', 'Exibe usuários logados, nome da sessão, ID numérico, estado, tempo ocioso e horário de logon (equivalente prático ao qwinsta para listar sessões).'],
    ],
    lookFor: [
      ['ESTADO (Ativo / Disc)', 'Ativo = usuário conectado em uso; Disc = sessão desconectada que ainda mantém processos e arquivos abertos.'],
      ['ID', 'Número identificador da sessão exigido caso N2 precise encerrar ou inspecionar a sessão correta.'],
      ['TEMPO OCIOSO', 'Mostra há quanto tempo não há interação de teclado/mouse naquela sessão.'],
    ],
    normalSample:
      'NOMEDEUSUÁRIO         NOMEDASESSÃO    ID  ESTADO  TEMPO OCIOSO  HORA DE LOGON\n>maria.silva          console          1  Ativo          nenhum 14/12/2026 08:02\n joao.souza           rdp-tcp#4        2  Disc            1:45 14/12/2026 07:40',
    abnormalSample:
      'Múltiplas sessões em estado Disc consumindo RAM ou falha: Erro 5 (Acesso negado) ao consultar servidor remoto sem permissão.',
    pitfalls: [
      'Nunca derrube uma sessão em estado Ativo ou Disc sem confirmar com o usuário — pode causar perda de trabalho não salvo.',
      'No Windows em inglês o comando exibe Active/Disc e IDLE TIME; para ver também sessões de sistema/escuta use qwinsta.',
    ],
    visual: 'win-taskmgr',
    relatedFlows: ['rdp', 'login'],
    match: /^(?:query\s+user|qwinsta)\b/i,
  },
  {
    id: 'klist',
    shell: 'CMD',
    command: 'klist',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista os tickets Kerberos ativos na sessão atual (TGT e tickets de serviço) para diagnosticar falhas de autenticação no domínio e SPN.',
    syntaxParts: [
      ['klist', 'Exibe tickets Kerberos em cache para o usuário atual (somente leitura).'],
      ['klist purge', 'Limpa tickets antigos da sessão atual quando autorizado após ajuste de grupo ou senha.'],
    ],
    lookFor: [
      ['krbtgt/<DOMINIO>', 'Confirma que a estação obteve o Ticket Granting Ticket (TGT) junto ao KDC/DC.'],
      ['Renovar / Fim', 'Verifica se o ticket está dentro da validade e se o relógio bate com o domínio.'],
    ],
    normalSample:
      '#0> Cliente: maria.silva @ EMPRESA.LOCAL\n    Servidor: krbtgt/EMPRESA.LOCAL @ EMPRESA.LOCAL\n    Tipo de Criptografia KerbTicket: AES-256-CTS-HMAC-SHA1-96',
    abnormalSample: 'Tickets em cache: (0) — nenhum ticket Kerberos obtido (fallback para NTLM ou DC inacessível).',
    pitfalls: [
      'Acesso por IP (\\\\10.20.1.5\\pasta) usa NTLM, não Kerberos; para testar Kerberos, use sempre o nome FQDN.',
    ],
    visual: 'cmd-net-dsreg',
    match: /^klist\b/i,
  },
  {
    id: 'nltest-pdc',
    shell: 'CMD',
    command: 'nltest /dsgetdc:<dominio> /pdc',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Identifica qual Controlador de Domínio detém a função FSMO PDC Emulator — servidor que concentra imediatamente os bloqueios de conta (Event ID 4740) e mudanças de senha.',
    syntaxParts: [
      ['nltest', 'Utilitário de diagnóstico de domínio e localização de Controladores de Domínio.'],
      ['/dsgetdc:<dominio>', 'Consulta o domínio Active Directory informado via DNS/SRV.'],
      ['/pdc', 'Restringe a busca especificamente ao DC titular da função FSMO PDC Emulator.'],
    ],
    lookFor: [
      ['DC: \\\\<servidor> e Endereço', 'Nome FQDN e IP do PDC Emulator onde você deve pesquisar o evento 4740 de bloqueio.'],
      ['Flags: PDC ...', 'Confirma que o servidor retornado detém de fato o papel FSMO PDC Emulator.'],
    ],
    normalSample:
      'DC: \\\\DC01.empresa.local\nEndereço: \\\\10.20.1.10\nFlags: PDC GC DS LDAP KDC TIMESERV WRITABLE\nComando concluído com êxito.',
    abnormalSample:
      'Falha ao obter DC: Status = 1355 0x54b ERROR_NO_SUCH_DOMAIN (DNS interno ausente, domínio digitado errado ou VPN desconectada).',
    pitfalls: [
      'Substitua <dominio> pelo FQDN real do domínio corporativo (ex.: empresa.local).',
      'Bloqueios de conta e alterações urgentes de senha propagam primeiro para o PDC Emulator; procurar 4740 em outro DC pode não retornar o evento recente.',
    ],
    visual: 'cmd-net-dsreg',
    relatedFlows: ['dominio', 'login'],
    match: /^nltest\b.*\/pdc\b/i,
  },
  {
    id: 'nltest',
    shell: 'CMD',
    command: 'nltest /dsgetdc:empresa.local',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Localiza qual Controlador de Domínio (DC) responde à estação e em qual Site do Active Directory a sub-rede foi enquadrada.',
    syntaxParts: [
      ['nltest', 'Utilitário de diagnóstico de canal seguro e localização de Controladores de Domínio.'],
      ['/dsgetdc:<dominio>', 'Consulta via DNS/SRV qual DC está atendendo o domínio informado.'],
    ],
    lookFor: [
      ['Nome do DC / Endereço', 'Mostra o servidor DC encontrado e seu IP.'],
      ['Nome do Site do Cliente', 'Confirma se o PC está falando com o DC da unidade correta (evitando latência entre filiais).'],
    ],
    normalSample:
      'DC: \\\\DC01.empresa.local\nEndereço: \\\\10.20.1.10\nNome do Site do Cliente: Matriz-SP\nComando concluído com êxito.',
    abnormalSample:
      'Falha ao obter DC: Status = 1355 0x54b ERROR_NO_SUCH_DOMAIN (DNS interno ausente ou VPN desconectada).',
    pitfalls: [
      'Substitua empresa.local pelo domínio real da organização; nunca use /sc_reset sem aprovação e canal alternativo.',
    ],
    visual: 'cmd-net-dsreg',
    match: /^nltest\b/i,
  },
  {
    id: 'arp-a',
    shell: 'CMD',
    command: 'arp -a',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe a tabela ARP local (mapa de IPv4 → endereço MAC na mesma VLAN) para detectar conflitos de IP ou ausência de resolução do gateway.',
    syntaxParts: [
      ['arp', 'Protocolo de resolução de endereço em Camada 2 (LAN).'],
      ['-a', 'Lista todas as entradas ARP em cache agrupadas por interface.'],
    ],
    lookFor: [
      ['IP do Gateway', 'Deve aparecer associado a um endereço físico (MAC) válido e tipo dinâmico.'],
      ['MACs inesperados', 'Se o mesmo IP alternar entre dois MACs diferentes, há forte indício de conflito de IP na sub-rede.'],
    ],
    normalSample:
      'Interface: 10.20.4.85 --- 0x7\n  Endereço IP       Endereço Físico     Tipo\n  10.20.4.1         00-1b-2c-3d-4e-5f   dinâmico',
    abnormalSample:
      'Gateway ausente na tabela após ping, ou dois dispositivos disputando o mesmo IPv4 com MACs distintos.',
    pitfalls: [
      'A tabela ARP mostra apenas dispositivos da MESMA sub-rede/VLAN — servidores em outras redes aparecem atrás do MAC do gateway.',
    ],
    visual: 'cmd-ipconfig',
    match: /^arp\b/i,
  },
  {
    id: 'pathping',
    shell: 'CMD',
    command: 'pathping -n 192.168.1.1',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Combina tracert e ping prolongado para calcular o percentual real de perda de pacotes em cada salto da rede.',
    syntaxParts: [
      ['pathping', 'Rastreia os saltos e mede perdas durante ~25 segundos por salto.'],
      ['-n', 'Não resolve nomes DNS dos roteadores intermediários.'],
    ],
    lookFor: [
      ['Perda persistente até o destino final', 'Perda que começa em um salto e continua até o último salto aponta gargalo real naquele trecho.'],
    ],
    normalSample:
      'Salto  RTT   Perdidos/Enviados = Pct  Endereço\n  0                                    10.20.4.85\n  1    1ms     0/ 100 =  0%            10.20.4.1',
    abnormalSample: 'Perda elevada (ex.: 15%–40%) mantida no enlace até o destino final.',
    pitfalls: [
      'Perda de 100% em UM salto intermediário com 0% no destino final é apenas limite de taxa ICMP do roteador, não perda de tráfego.',
    ],
    visual: 'cmd-ping',
    match: /^pathping\b/i,
  },
  {
    id: 'resmon',
    shell: 'Atalho',
    command: 'resmon',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Abre o Monitor de Recursos do Windows para análise N2 de fila de disco, arquivos abertos, conexões TCP ativas e falhas pesadas de memória.',
    syntaxParts: [['resmon', 'Abre o Monitor de Recursos (mais detalhado que o Gerenciador de Tarefas).']],
    lookFor: [
      ['Aba Disco › Comprimento da Fila', 'Fila de disco acima de 2–3 de forma contínua explica travamentos severos de I/O.'],
      ['Aba Memória › Erros Graves/seg', 'Picos altos constantes indicam falta severa de RAM e paginação excessiva.'],
      ['Aba Rede › Conexões TCP', 'Mostra exatamente para qual IP/porta cada processo está conectando e a latência.'],
    ],
    normalSample: 'Comprimento da fila de disco < 1 · Erros graves/seg perto de 0.',
    abnormalSample: 'Fila de disco > 5 contínua em processo específico ou centenas de erros graves de memória por segundo.',
    pitfalls: ['Em contas padrão, alguns contadores de sistema ficam restritos; já basta para triagem inicial de processos.'],
    visual: 'win-taskmgr',
    match: /^resmon\b/i,
  },
  {
    id: 'certutil-store',
    shell: 'CMD',
    command: 'certutil -user -store my',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista os certificados pessoais instalados no repositório do usuário (validade, emissor e chave privada) para VPN, 802.1X e assinatura.',
    syntaxParts: [
      ['certutil', 'Ferramenta nativa de diagnóstico de certificados do Windows.'],
      ['-user -store my', 'Inspeciona o repositório “Pessoal” do usuário atual em modo somente leitura.'],
    ],
    lookFor: [
      ['NotAfter (Validade)', 'Confere se o certificado corporativo ainda está vigente ou já expirou.'],
      ['Issuer (Emissor)', 'Valida se foi emitido pela CA corporativa interna (AD CS).'],
    ],
    normalSample:
      'Emissor: CN=Empresa-CA-Interna\nNotAfter: 14/12/2027\nA chave privada existe e é acessível.',
    abnormalSample: 'Certificado expirado (NotAfter no passado) ou repositório pessoal vazio (0 certificados).',
    pitfalls: ['Para certificados de máquina (802.1X de computador), omita -user (exige elevação ou console certlm.msc).'],
    visual: 'win-cert-proxy-profile',
    match: /^certutil\b/i,
  },
  // --- v4.0: Comandos Linux (Bash) ---
  {
    id: 'linux-ip-addr',
    shell: 'Bash',
    command: 'ip -br a',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Equivalente moderno do ipconfig no Linux: mostra em formato compacto cada interface de rede, estado (UP/DOWN) e endereços IPv4/IPv6.',
    syntaxParts: [
      ['ip', 'Utilitário moderno do pacote iproute2 (substitui o antigo ifconfig).'],
      ['-br a', 'Modo resumido (-brief) exibindo endereços (address) em uma linha por placa.'],
    ],
    lookFor: [
      ['UP vs DOWN', 'Confirma se o link físico da interface (eth0/enp.../wlan0/wlp...) está ativo.'],
      ['IPv4/CIDR', 'Ex.: 10.20.4.90/24; ausência de IPv4 indica falha de DHCP ou configuração pendente.'],
    ],
    normalSample: 'lo               UNKNOWN        127.0.0.1/8\nenp0s31f6        UP             10.20.4.90/24',
    abnormalSample: 'enp0s31f6        DOWN\n(ou estado UP sem nenhum endereço IPv4 atribuído)',
    pitfalls: ['A interface “lo” (127.0.0.1) é apenas loopback local; foque em enp*/eth* (cabo), wlp*/wlan* (Wi-Fi) ou tun*/wg* (VPN).'],
    match: /^ip\s+(-br\s+)?a(ddr)?\b/i,
  },
  {
    id: 'linux-ip-route',
    shell: 'Bash',
    command: 'ip route',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe a tabela de roteamento IPv4 do Linux, mostrando o Gateway Padrão (linha default) e rotas específicas de VPN.',
    syntaxParts: [
      ['ip route', 'Lista as rotas ativas no kernel Linux (somente leitura).'],
    ],
    lookFor: [
      ['default via <IP> dev <iface>', 'Identifica o roteador de saída padrão e a interface usada.'],
      ['metric', 'Quando há mais de uma rota padrão, o menor valor de métrica tem prioridade.'],
    ],
    normalSample: 'default via 10.20.4.1 dev enp0s31f6 proto dhcp metric 100\n10.20.4.0/24 dev enp0s31f6 proto kernel scope link src 10.20.4.90',
    abnormalSample: 'Nenhuma linha “default via ...” (estação isolada na sub-rede local, sem saída externa).',
    pitfalls: ['Não execute ip route del/add em sessões SSH remotas sem acesso alternativo de console.'],
    match: /^ip\s+r(oute)?\b/i,
  },
  {
    id: 'linux-nmcli-ip',
    shell: 'Bash',
    command: 'nmcli device status && ip -br addr',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Visão combinada rápida no Linux: exibe o estado gerenciado pelo NetworkManager (Ethernet, Wi-Fi, VPN) junto ao endereço IPv4/IPv6 real de cada interface.',
    syntaxParts: [
      ['nmcli device status', 'Mostra qual perfil/conexão está gerenciado em cada placa pelo NetworkManager.'],
      ['&&', 'Executa o segundo comando logo após o primeiro concluir com sucesso.'],
      ['ip -br addr', 'Imprime em formato compacto (UP/DOWN) os endereços IP efetivamente atribuídos.'],
    ],
    lookFor: [
      ['STATE connected + estado UP com IPv4', 'Confirma camada física e perfil ativos com IP válido.'],
      ['unavailable ou ausência de IPv4', 'Indica cabo desconectado, Wi-Fi bloqueado ou falha de DHCP.'],
    ],
    normalSample:
      'DEVICE     TYPE      STATE      CONNECTION\nenp0s31f6  ethernet  connected  Rede-Corp\nenp0s31f6  UP        10.20.4.90/24',
    abnormalSample:
      'wlp2s0  wifi  unavailable  --\nwlp2s0  DOWN  (rádio desabilitado via rfkill ou driver ausente)',
    pitfalls: [
      'Se a máquina não usar NetworkManager (ex.: netplan/systemd-networkd), nmcli falhará; rode apenas ip -br addr.',
    ],
    match: /^nmcli\s+device\s+status\s*&&\s*ip\b/i,
  },
  {
    id: 'linux-nmcli',
    shell: 'Bash',
    command: 'nmcli device status',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Consulta o NetworkManager no Linux para ver o estado de Ethernet, Wi-Fi e perfis VPN conectados.',
    syntaxParts: [
      ['nmcli', 'Interface de linha de comando do NetworkManager (Ubuntu/Fedora/RHEL).'],
      ['device status', 'Lista cada placa, tipo, estado (connected/disconnected/unavailable) e perfil ativo.'],
    ],
    lookFor: [
      ['STATE', '“connected” = normal; “unavailable” = sem cabo, rádio Wi-Fi desligado ou firmware ausente.'],
      ['CONNECTION', 'Mostra qual perfil/SSID ou VPN está vinculado à interface.'],
    ],
    normalSample: 'DEVICE     TYPE      STATE         CONNECTION\nenp0s31f6  ethernet  connected     Rede-Corp\nwlp2s0     wifi      disconnected  --',
    abnormalSample: 'wlp2s0     wifi      unavailable   --  (Wi-Fi bloqueado via rfkill ou driver ausente)',
    pitfalls: ['Use nmcli connection show --active para listar rapidamente perfis e túneis VPN em uso.'],
    match: /^nmcli\b/i,
  },
  {
    id: 'linux-resolvectl-query',
    shell: 'Bash',
    command: 'resolvectl query <servidor.empresa.local>',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Resolve um nome específico passando exatamente pelo pipeline do systemd-resolved (incluindo regras de split-DNS da VPN e cache local).',
    syntaxParts: [
      ['resolvectl query', 'Consulta o mesmo resolvedor usado pelos aplicativos do sistema no Linux.'],
      ['<servidor.empresa.local>', 'Hostname ou FQDN interno/externo que você deseja testar.'],
    ],
    lookFor: [
      ['IP retornado e link=<interface>', 'Confirma qual interface (ex.: tun0 da VPN) respondeu à consulta.'],
      ['resolve call failed', 'Indica domínio não resolvido, servidor DNS inacessível ou split-DNS ausente na VPN.'],
    ],
    normalSample:
      'intranet.empresa.local: 10.20.1.30            -- link: tun0\n\n-- Information acquired via protocol DNS in 14.2ms.',
    abnormalSample:
      'intranet.empresa.local: resolve call failed: DNS server returned error: NXDOMAIN',
    pitfalls: [
      'Diferente do dig direto, resolvectl query respeita o /etc/hosts e o roteamento split-DNS por interface.',
      'Substitua <servidor.empresa.local> pelo FQDN real do serviço com problema.',
    ],
    visual: 'cmd-nslookup',
    match: /^resolvectl\s+query\b/i,
  },
  {
    id: 'linux-resolvectl',
    shell: 'Bash',
    command: 'resolvectl status',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra os servidores DNS e domínios de busca configurados por interface no systemd-resolved (incluindo DNS dividido de VPN).',
    syntaxParts: [
      ['resolvectl', 'Ferramenta de diagnóstico do resolvedor DNS do systemd.'],
      ['status', 'Exibe servidores DNS atuais e domínios roteados para cada interface.'],
    ],
    lookFor: [
      ['Current DNS Server', 'Confirma se o DNS interno da empresa está ativo na interface correta.'],
      ['DNS Domain', 'Em VPN split-DNS, deve listar o domínio corporativo (ex.: ~empresa.local).'],
    ],
    normalSample: 'Link 2 (enp0s31f6)\n  Current DNS Server: 10.20.1.10\n  DNS Domain: empresa.local',
    abnormalSample: 'Current DNS Server vazio ou apontando apenas para roteador doméstico sem resolver nomes internos.',
    pitfalls: ['Em distribuições sem systemd-resolved, consulte cat /etc/resolv.conf.'],
    match: /^(?:resolvectl|cat\s+\/etc\/resolv\.conf)\b/i,
  },
  {
    id: 'linux-dig',
    shell: 'Bash',
    command: 'dig +short example.com',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Consulta DNS no Linux para validar tradução de nomes internos ou externos e verificar qual servidor respondeu.',
    syntaxParts: [
      ['dig', 'Ferramenta padrão de diagnóstico DNS no Linux.'],
      ['+short', 'Imprime apenas o IP retornado; sem +short mostra cabeçalho completo, tempo e servidor.'],
    ],
    lookFor: [
      ['IP retornado / status: NOERROR', 'NOERROR com endereço IP confirma resolução saudável.'],
      ['NXDOMAIN / SERVFAIL / timed out', 'Aponta domínio inexistente, falha no servidor DNS ou bloqueio na porta 53.'],
    ],
    normalSample: '93.184.216.34',
    abnormalSample: ';; connection timed out; no servers could be reached',
    pitfalls: ['Para testar um DNS específico sem alterar nada no sistema, use dig @10.20.1.10 intranet.empresa.local.'],
    visual: 'cmd-nslookup',
    match: /^dig\b/i,
  },
  {
    id: 'linux-ss',
    shell: 'Bash',
    command: 'ss -tulpn',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Lista todas as portas TCP e UDP em escuta na estação/servidor Linux e qual serviço local está atendendo cada porta.',
    syntaxParts: [
      ['ss', 'Substituto moderno do netstat no Linux.'],
      ['-tulpn', 't=TCP, u=UDP, l=listening (escuta), p=processo, n=números de porta (sem DNS).'],
    ],
    lookFor: [
      ['Local Address:Port', 'Diferencia 127.0.0.1:porta (só local) de 0.0.0.0:porta ou *:porta (aceita rede).'],
      ['Porta esperada (ex.: :22, :631, :443)', 'Confirma se o serviço realmente subiu na porta certa.'],
    ],
    normalSample: 'tcp  LISTEN 0  128  0.0.0.0:22  0.0.0.0:*  users:(("sshd",pid=812,fd=3))',
    abnormalSample: 'Porta do serviço ausente na lista (serviço parado) ou escutando apenas em 127.0.0.1.',
    pitfalls: ['Sem sudo, a coluna users (nome do processo) pode aparecer em branco para serviços de sistema.'],
    match: /^ss\b/i,
  },
  {
    id: 'linux-systemctl-failed',
    shell: 'Bash',
    command: 'systemctl --failed',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Lista de uma só vez todas as unidades e serviços do systemd que estão atualmente em estado failed, agilizando a triagem pós-boot ou após queda.',
    syntaxParts: [
      ['systemctl --failed', 'Filtra somente unidades do systemd com status de falha (somente leitura).'],
    ],
    lookFor: [
      ['0 loaded units listed', 'Nenhum serviço do systemd em estado de erro.'],
      ['Linhas com FAILED', 'Anote o nome exato da unidade para investigar com systemctl status e journalctl -u.'],
    ],
    normalSample: '  UNIT LOAD ACTIVE SUB DESCRIPTION\n0 loaded units listed.',
    abnormalSample:
      '  UNIT             LOAD   ACTIVE SUB    DESCRIPTION\n● nginx.service    loaded failed failed A high performance web server\n1 loaded units listed.',
    pitfalls: [
      'Serviços que falharam apenas na sessão do usuário aparecem com systemctl --user --failed (sem sudo).',
    ],
    match: /^systemctl\s+--failed\b/i,
  },
  {
    id: 'linux-systemctl-status',
    shell: 'Bash',
    command: 'systemctl status <servico> --no-pager',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Consulta o estado detalhado de um serviço systemd e suas últimas linhas de log imprimindo tudo direto no terminal, sem abrir paginador interativo (less).',
    syntaxParts: [
      ['systemctl status <servico>', 'Exibe estado Loaded/Active, PID principal, uso de memória e logs recentes do serviço.'],
      ['--no-pager', 'Imprime toda a saída diretamente na tela, facilitando leitura e cópia no chamado.'],
    ],
    lookFor: [
      ['Active: active (running)', 'Serviço operacional no momento.'],
      ['Active: failed / activating (auto-restart)', 'Serviço em falha ou reiniciando em loop — leia as linhas de log logo abaixo.'],
    ],
    normalSample:
      '● sshd.service - OpenSSH server daemon\n     Loaded: loaded (/lib/systemd/system/sshd.service; enabled)\n     Active: active (running) since Mon 08:00:05; 2h ago\n   Main PID: 812 (sshd)',
    abnormalSample:
      '× nginx.service - A high performance web server\n     Active: failed (Result: exit-code)\n     nginx: [emerg] bind() to 0.0.0.0:443 failed (98: Address already in use)',
    pitfalls: [
      'Substitua <servico> pelo nome real da unidade (ex.: sshd, cups, nginx, NetworkManager).',
      'Sem sudo, as linhas finais de log podem aparecer ocultas em distribuições mais restritas.',
    ],
    match: /^systemctl\s+status\b.*--no-pager/i,
  },
  {
    id: 'linux-systemctl-restart',
    shell: 'Bash',
    command: 'sudo systemctl restart <servico> && systemctl status <servico> --no-pager',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Reinicia um serviço gerenciado pelo systemd com privilégio elevado e valida imediatamente seu estado ativo e logs iniciais em seguida.',
    syntaxParts: [
      ['sudo systemctl restart <servico>', 'Para e inicia novamente a unidade especificada (interrompe conexões ativas do serviço).'],
      ['&&', 'Só executa a checagem de status se o comando de restart retornar êxito.'],
      ['systemctl status <servico> --no-pager', 'Confirma logo após se o serviço subiu estável em active (running).'],
    ],
    lookFor: [
      ['Active: active (running) com uptime de segundos', 'Confirma reinício limpo com novo PID.'],
      ['Job for <servico> failed', 'Abortou ao subir — rode journalctl -u <servico> -n 30 para ver erro de sintaxe ou porta ocupada.'],
    ],
    normalSample:
      '● cups.service - CUPS Scheduler\n     Active: active (running) since Mon 10:22:08; 1s ago',
    abnormalSample:
      'Job for nginx.service failed because the control process exited with error code.\nSee "systemctl status nginx.service" and "journalctl -xeu nginx.service".',
    pitfalls: [
      'Interrompe conexões, requisições ou tarefas em andamento do serviço alvo — em servidor compartilhado ou produção, execute somente em janela aprovada.',
      'Valide arquivos de configuração antes de reiniciar (ex.: nginx -t ou sshd -t) para evitar tirar o serviço do ar.',
    ],
    match: /^sudo\s+systemctl\s+restart\b/i,
  },
  {
    id: 'linux-systemctl',
    shell: 'Bash',
    command: 'systemctl status cups',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Inspeciona o estado de qualquer serviço gerenciado pelo systemd (ativo, parado, falhou) e mostra as últimas linhas de log.',
    syntaxParts: [
      ['systemctl status', 'Consulta o estado atual e eventos recentes do serviço (somente leitura).'],
      ['cups', 'Nome do serviço (troque por NetworkManager, sshd, docker, systemd-resolved etc.).'],
    ],
    lookFor: [
      ['Active: active (running)', 'Confirma serviço em operação normal.'],
      ['Active: failed / inactive (dead)', 'Indica serviço parado ou que encerrou com erro (leia as linhas abaixo).'],
    ],
    normalSample: '● cups.service - CUPS Scheduler\n     Loaded: loaded\n     Active: active (running) since Mon 08:01:12',
    abnormalSample: '× cups.service - CUPS Scheduler\n     Active: failed (Result: exit-code)',
    pitfalls: ['Use systemctl --failed para listar de uma vez todos os serviços em falha na máquina.'],
    match: /^systemctl\b/i,
  },
  {
    id: 'linux-journalctl-unit-since',
    shell: 'Bash',
    command: 'journalctl -u <servico> -b --since "30 min ago" --no-pager',
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Filtra os logs do journald de um serviço específico apenas no boot atual (-b) e dentro da janela dos últimos 30 minutos para isolar o incidente.',
    syntaxParts: [
      ['-u <servico>', 'Seleciona somente mensagens da unidade systemd informada.'],
      ['-b', 'Restringe ao boot atual, ignorando ruído de inicializações antigas.'],
      ['--since "30 min ago"', 'Recorta a janela temporal para perto do momento relatado pelo usuário.'],
      ['--no-pager', 'Exibe toda a saída diretamente no terminal.'],
    ],
    lookFor: [
      ['Timestamp + mensagens error/failed/timeout', 'Correlacione o horário do log com o horário do sintoma.'],
    ],
    normalSample:
      'Dec 14 09:02:11 srv-app nginx[1042]: reloading configuration\n-- No errors logged --',
    abnormalSample:
      'Dec 14 09:11:44 srv-app app[2018]: ERROR connection refused to database 10.20.1.50:5432',
    pitfalls: [
      'Substitua <servico> pelo nome real da unidade (ex.: NetworkManager, sshd, cups).',
      'Se retornar -- No entries --, amplie a janela (ex.: "2 hours ago") ou confira se o usuário pertence ao grupo systemd-journal.',
    ],
    match: /^journalctl\s+-u\s+[^\s]+\s+-b\b.*--since\b/i,
  },
  {
    id: 'linux-journalctl-err',
    shell: 'Bash',
    command: 'journalctl -p err -b --since "1 hour ago" --no-pager',
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Mostra apenas erros críticos ou severos (prioridade err ou superior) registrados em todo o sistema desde a última hora no boot atual.',
    syntaxParts: [
      ['-p err', 'Filtra prioridades emerg, alert, crit e err, descartando avisos informativos.'],
      ['-b', 'Mantém o foco apenas no boot atual.'],
      ['--since "1 hour ago"', 'Limita a busca aos eventos ocorridos na última hora.'],
      ['--no-pager', 'Imprime o resultado inteiro sem abrir less.'],
    ],
    lookFor: [
      ['Erros de kernel, disco (I/O), OOM killer ou rede', 'Ajuda a achar falhas graves mesmo sem saber previamente qual serviço caiu.'],
    ],
    normalSample: '-- No entries -- (nenhum erro de prioridade err na última hora)',
    abnormalSample:
      'Dec 14 09:14:02 host kernel: Out of memory: Killed process 4210 (java)\nDec 14 09:14:15 host kernel: blk_update_request: I/O error, dev sda',
    pitfalls: [
      'Sem sudo ou grupo systemd-journal/adm, logs de sistema podem não ser exibidos completamente.',
    ],
    match: /^journalctl\s+-p\s+err\b/i,
  },
  {
    id: 'linux-journalctl-disk-usage',
    shell: 'Bash',
    command: 'journalctl --disk-usage',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Consulta em modo somente leitura quanto espaço total os logs ativos e arquivados do systemd journal estão ocupando em disco, sem apagar nenhum registro.',
    syntaxParts: [
      ['journalctl', 'Utilitário oficial de consulta e gerenciamento de logs do systemd.'],
      ['--disk-usage', 'Exibe apenas o espaço ocupado em disco pelos arquivos do journal (somente leitura).'],
    ],
    lookFor: [
      ['Archived and active journals take up ...', 'Volume total consumido pelo journal em /var/log/journal (ou /run/log/journal).'],
    ],
    normalSample:
      'Archived and active journals take up 320.0M in the file system.',
    abnormalSample:
      'Archived and active journals take up 12.4G in the file system.',
    pitfalls: [
      'Comando seguro e somente leitura: execute sempre antes de avaliar qualquer limpeza.',
      'Em alguns servidores restritos, pode ser necessário usar sudo para visualizar todos os journals do sistema.',
    ],
    match: /^journalctl\s+--disk-usage\s*$/i,
  },
  {
    id: 'linux-journalctl-vacuum',
    shell: 'Bash',
    command: 'sudo journalctl --vacuum-time=14d',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Descarta de forma irreversível os arquivos arquivados de log do systemd journal mais antigos que 14 dias. Só execute após verificar a política de retenção, preservar evidências e obter autorização.',
    syntaxParts: [
      ['sudo', 'Executa com privilégio elevado (obrigatório para remover journals do sistema).'],
      ['journalctl --vacuum-time=14d', 'Apaga permanentemente apenas logs rotacionados/arquivados mais antigos que 14 dias, mantendo o diário ativo.'],
    ],
    lookFor: [
      ['Vacuuming done, freed ...', 'Quantidade real de espaço liberado em MB/GB após a exclusão definitiva dos arquivos arquivados.'],
    ],
    normalSample:
      'Vacuuming done, freed 2.6G of archived journals from /var/log/journal.',
    abnormalSample:
      'Freed 0B (os logs recentes ainda ocupam espaço ou há outra pasta lotando /var — investigue com du).',
    pitfalls: [
      'Ação irreversível: logs descartados pelo --vacuum-time não podem ser recuperados.',
      'Antes de executar, confira a política de retenção de logs da empresa, exporte/preserve evidências de incidentes e obtenha autorização prévia.',
      'Nunca apague arquivos manualmente dentro de /var/log/journal com rm — use sempre o comando oficial journalctl.',
    ],
    match: /^(?:sudo\s+)?journalctl\b.*--vacuum-(?:time|size|files)=/i,
  },
  {
    id: 'linux-journalctl-cups',
    shell: 'Bash',
    command: 'journalctl -u cups -n 30 --no-pager',
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Exibe as últimas 30 entradas de log do serviço de impressão CUPS para identificar erros de conexão IPP, fila pausada, filtro PPD ou permissão.',
    syntaxParts: [
      ['journalctl -u cups', 'Filtra o journald exclusivamente para o serviço cups.service.'],
      ['-n 30 --no-pager', 'Mostra os 30 registros mais recentes diretamente no terminal.'],
    ],
    lookFor: [
      ['Unable to locate printer / Connection refused', 'Aponta problema de DNS, IP alterado ou porta 631/9100 bloqueada.'],
      ['Filter failed / Authentication required', 'Indica driver/PPD incompatível ou credencial recusada na fila de impressão.'],
    ],
    normalSample:
      'Dec 14 09:05:11 nb-linux cupsd[742]: REQUEST localhost - "POST /printers/HP-Fin HTTP/1.1" 200',
    abnormalSample:
      'Dec 14 09:05:24 nb-linux cupsd[742]: [Job 18] Unable to connect to 10.20.4.50:9100: Connection timed out',
    pitfalls: [
      'Em alguns sistemas Linux, detalhes mais profundos dos jobs ficam em /var/log/cups/error_log.',
    ],
    match: /^journalctl\s+-u\s+cups\b/i,
  },
  {
    id: 'linux-journalctl',
    shell: 'Bash',
    command: 'journalctl -xeu NetworkManager -n 30 --no-pager',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Lê os logs detalhados do systemd para um serviço específico com horário exato e explicações dos erros registrados.',
    syntaxParts: [
      ['journalctl', 'Leitor do diário de logs (journald) do Linux.'],
      ['-xeu <serviço>', 'x=explicações extras, e=pula ao fim mais recente, u=filtra pela unidade/serviço.'],
      ['-n 30 --no-pager', 'Mostra as últimas 30 linhas diretamente no terminal.'],
    ],
    lookFor: [
      ['Horário e mensagem de erro', 'Cruze o horário da falha relatada com linhas contendo error, failed, denied ou timeout.'],
    ],
    normalSample: 'Dec 14 09:05:01 nb-linux NetworkManager[712]: <info> device (enp0s31f6): state change: ip-config -> activated',
    abnormalSample: 'Dec 14 09:05:14 nb-linux NetworkManager[712]: <warn> dhcp4 (enp0s31f6): request timed out',
    pitfalls: ['Em algumas distribuições, visualizar logs de sistema exige pertencer ao grupo systemd-journal ou usar sudo.'],
    match: /^journalctl\b/i,
  },
  {
    id: 'linux-df-inodes',
    shell: 'Bash',
    command: 'df -hT && df -ih',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Mostra simultaneamente espaço ocupado com o tipo de sistema de arquivos (ext4, xfs, tmpfs) e o consumo de inodes — essencial quando acusa disco cheio mesmo com GB livres.',
    syntaxParts: [
      ['df -hT', 'Exibe uso de espaço em formato legível (-h) e coluna Type (-T) do sistema de arquivos.'],
      ['df -ih', 'Exibe quantidade e percentual de inodes usados em cada partição.'],
    ],
    lookFor: [
      ['Use% >= 95% em df -hT', 'Partição sem espaço em bytes.'],
      ['IUse% >= 95% em df -ih', 'Milhões de arquivos pequenos esgotaram a tabela de inodes mesmo havendo espaço livre em GB.'],
    ],
    normalSample:
      '/dev/nvme0n1p2 ext4  468G  142G  302G  32% /\n/dev/nvme0n1p2        30M  412K   29M   2% /',
    abnormalSample:
      '/dev/sda1 ext4  50G  18G  30G  38% /\n/dev/sda1       3.2M 3.2M  0  100% /  (inodes esgotados)',
    pitfalls: [
      'Ignore tmpfs, devtmpfs e squashfs/snap (100% em snap é esperado por ser somente leitura).',
    ],
    match: /^df\s+-hT\s*&&\s*df\s+-ih\b/i,
  },
  {
    id: 'linux-df',
    shell: 'Bash',
    command: 'df -h',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra o espaço total, usado e livre de cada partição montada (/, /home, /var) em formato legível (GB/MB).',
    syntaxParts: [
      ['df', 'Disk Free — consulta uso de espaço dos sistemas de arquivos montados.'],
      ['-h', 'Formato humano (MiB/GiB em vez de blocos).'],
    ],
    lookFor: [
      ['Use% >= 95% em / ou /var', 'Raiz (/) ou /var em 100% trava login gráfico, logs, banco local e atualizações.'],
      ['df -i (inodes)', 'Se df -h mostrar espaço livre mas ainda der “No space left”, confira inodes com df -i.'],
    ],
    normalSample: 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p2  468G  142G  302G  32% /',
    abnormalSample: '/dev/nvme0n1p2  468G  445G     0 100% /',
    pitfalls: ['Ignore sistemas temporários virtuais (tmpfs, squashfs/snap com 100% somente leitura).'],
    match: /^df\b/i,
  },
  {
    id: 'linux-du',
    shell: 'Bash',
    command: 'du -sh /var/log/* 2>/dev/null | sort -h | tail -n 10',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Descobre quais pastas ou arquivos estão consumindo mais espaço em disco antes de qualquer limpeza autorizada.',
    syntaxParts: [
      ['du -sh', 'Soma o tamanho de cada item (-s) em formato legível (-h).'],
      ['sort -h | tail -n 10', 'Ordena por tamanho real e exibe os 10 maiores ocupantes.'],
    ],
    lookFor: [
      ['Diretórios desproporcionais', 'Ex.: logs gigantes em /var/log, cache de pacotes ou arquivos antigos em /home/usuario/Downloads.'],
    ],
    normalSample: '12M  /var/log/apt\n180M /var/log/journal',
    abnormalSample: '42G  /var/log/syslog  (log descontrolado lotando a partição raiz)',
    pitfalls: ['Nunca apague arquivos de sistema ou logs ativos com rm sem saber qual serviço os mantém abertos.'],
    match: /^du\b/i,
  },
  {
    id: 'linux-lsblk',
    shell: 'Bash',
    command: 'lsblk -f',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Lista em árvore todos os discos físicos (NVMe, SATA, USB), partições, sistemas de arquivos (ext4, xfs, ntfs) e pontos de montagem.',
    syntaxParts: [
      ['lsblk', 'List Block Devices — mostra discos e partições reconhecidos pelo kernel.'],
      ['-f', 'Inclui tipo de sistema de arquivos (FSTYPE), rótulo, UUID e ponto de montagem.'],
    ],
    lookFor: [
      ['Disco/pendrive aparece na árvore', 'Se o pendrive aparece em lsblk mas sem MOUNTPOINT, o hardware foi detectado e falta apenas montar.'],
    ],
    normalSample: 'nvme0n1\n├─nvme0n1p1 vfat   /boot/efi\n└─nvme0n1p2 ext4   /',
    abnormalSample: 'Pendrive/disco não aparece em lsblk (falha física/porta USB) ou aparece sem FSTYPE reconhecido.',
    pitfalls: ['Verifique sempre o nome exato do dispositivo (ex.: sdb1) — nunca execute utilitários de disco no dispositivo errado.'],
    match: /^(?:lsblk|mount|findmnt)\b/i,
  },
  {
    id: 'linux-free-uptime-ps',
    shell: 'Bash',
    command: 'free -h && uptime && ps -eo pid,ppid,cmd,%mem,%cpu --sort=-%cpu | head -n 12',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Coleta em um único comando memória RAM realmente disponível, load average da CPU e os processos que mais consomem processador no Linux.',
    syntaxParts: [
      ['free -h && uptime', 'Mostra RAM/Swap (foco na coluna available) e carga média em 1, 5 e 15 min.'],
      ['ps -eo pid,ppid,cmd,%mem,%cpu --sort=-%cpu', 'Lista PID, processo pai, comando, %RAM e %CPU ordenados do maior consumidor de CPU para o menor.'],
      ['| head -n 12', 'Mostra o cabeçalho e os 11 processos no topo do consumo.'],
    ],
    lookFor: [
      ['available baixo + Swap cheio', 'Pressão de memória provocando lentidão e risco de OOM killer.'],
      ['Processo único com %CPU ou %MEM alto', 'Aponta o serviço ou aplicação exata travando a estação/servidor.'],
    ],
    normalSample:
      'Mem: 15Gi 5.1Gi available: 9.9Gi | load average: 0.42, 0.35, 0.30\n  PID  PPID CMD            %MEM %CPU\n 1842  1800 /usr/bin/code   3.4  4.2',
    abnormalSample:
      'load average: 16.40, 14.20, 11.80 | available: 180Mi\n 4210     1 /opt/app/worker 68.5 198.0',
    pitfalls: [
      'Em máquinas com vários núcleos, %CPU no ps pode passar de 100% (ex.: 200% = usando 2 núcleos inteiros).',
      'Não finalize processos desconhecidos com kill -9 sem identificar qual serviço/usuário os mantém.',
    ],
    match: /^free\s+-h\s*&&\s*uptime\s*&&\s*ps\b/i,
  },
  {
    id: 'linux-free-uptime',
    shell: 'Bash',
    command: 'free -h && uptime',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Mostra consumo real de memória RAM (coluna available), uso de Swap e a média de carga (load average) da CPU nos últimos 1, 5 e 15 min.',
    syntaxParts: [
      ['free -h', 'Exibe RAM total, usada, cache/buffers e realmente disponível (-h em GiB/MiB).'],
      ['uptime', 'Mostra tempo ligado e load average (1 min, 5 min, 15 min).'],
    ],
    lookFor: [
      ['available (não “free”)', 'No Linux, “available” é a memória realmente livre para novos apps; cache em buff/cache é normal.'],
      ['Swap usado + load average', 'Load muito acima do número de núcleos da CPU com Swap alto indica gargalo severo.'],
    ],
    normalSample: 'Mem:   15Gi   5.2Gi   3.1Gi  buff/cache: 7.1Gi  available: 9.8Gi\nload average: 0.45, 0.38, 0.30',
    abnormalSample: 'Mem:   7.7Gi  7.2Gi   120Mi  available: 240Mi | Swap: 2.0Gi/2.0Gi\nload average: 14.80, 12.10, 9.50',
    pitfalls: ['Iniciantes frequentemente acham que RAM está lotada olhando a coluna “free”; olhe sempre a coluna “available”.'],
    match: /^(?:free|uptime|top|htop|ps)\b/i,
  },
  {
    id: 'linux-id-user',
    shell: 'Bash',
    command: 'id <usuario>',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Consulta UID, GID e todos os grupos primários e secundários de um usuário específico no Linux para diagnosticar falhas de permissão em pastas, sudo ou serviços.',
    syntaxParts: [
      ['id <usuario>', 'Retorna identificador numérico e lista completa de grupos associados à conta informada.'],
    ],
    lookFor: [
      ['Grupos necessários', 'Confirme se o usuário pertence ao grupo exigido (ex.: sudo, wheel, docker, lpadmin ou grupo da pasta).'],
      ['No such user', 'Conta não existe localmente nem foi resolvida via SSSD/AD/LDAP.'],
    ],
    normalSample:
      'uid=1001(ana) gid=1001(ana) groups=1001(ana),27(sudo),1020(financeiro)',
    abnormalSample:
      'uid=1002(carlos) gid=1002(carlos) groups=1002(carlos) (grupo corporativo ausente)\nou id: carlos: no such user',
    pitfalls: [
      'Adicionar um usuário a um grupo só surte efeito em uma nova sessão (faça logoff/logon ou nova conexão SSH).',
    ],
    match: /^id\s+\S+/i,
  },
  {
    id: 'linux-ls-getfacl',
    shell: 'Bash',
    command: 'ls -la <caminho> && getfacl <caminho>',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Compara permissões POSIX tradicionais (rwx) com listas de controle de acesso estendidas (ACLs) quando o acesso falha mesmo aparentemente liberado no ls -la.',
    syntaxParts: [
      ['ls -la <caminho>', 'Mostra dono, grupo e permissões básicas (note o sinal + ao final das permissões indicando ACL ativa).'],
      ['getfacl <caminho>', 'Exibe entradas estendidas por usuário/grupo, ACLs default herdadas e a máscara (mask) efetiva.'],
    ],
    lookFor: [
      ['Sinal + no ls -la (ex.: drwxrwx---+)', 'Indica existência de ACLs que podem restringir ou conceder acesso além do padrão rwx.'],
      ['mask:: e effective:', 'Mesmo com user:ana:rwx, se mask::r-- estiver restrita, o acesso efetivo cai para somente leitura.'],
    ],
    normalSample:
      'drwxrwx---+ 2 root financeiro 4096 Dez 14 09:00 relatorios\nuser:ana:rwx\nmask::rwx',
    abnormalSample:
      'user:ana:rwx            #effective:r-x\nmask::r-x  (máscara ACL impedindo gravação apesar da regra)',
    pitfalls: [
      'Substitua <caminho> pelo diretório ou arquivo real. Se o comando getfacl não estiver instalado, verifique o pacote acl.',
      'Nunca use chmod 777 para contornar ACLs — ajuste apenas a permissão ou grupo mínimo necessário.',
    ],
    match: /^ls\s+-la\b.*&&\s*getfacl\b/i,
  },
  {
    id: 'linux-permissions',
    shell: 'Bash',
    command: 'ls -la && id',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Exibe permissões (rwx), dono e grupo de cada arquivo/pasta junto com o usuário e os grupos ativos na sessão Linux.',
    syntaxParts: [
      ['ls -la', 'Lista todos os arquivos (incluindo ocultos) com permissões, dono, grupo e tamanho.'],
      ['id', 'Mostra UID, GID e todos os grupos dos quais o usuário atual faz parte (ex.: sudo, lpadmin).'],
    ],
    lookFor: [
      ['Blocos rwx (dono / grupo / outros)', 'Ex.: -rw-r----- significa leitura/escrita para o dono, só leitura para o grupo e bloqueado para outros.'],
      ['Grupos em id', 'Confirma se a conta pertence ao grupo exigido pela pasta ou comando.'],
    ],
    normalSample: 'drwxr-x--- 2 ana financeiro 4096 Dez 14 09:00 relatorios\nuid=1001(ana) gid=1001(ana) groups=1001(ana),1020(financeiro)',
    abnormalSample: 'drwx------ 2 root root 4096 Dez 14 09:00 relatorios (dono root bloqueando usuário comum)',
    pitfalls: ['Nunca aplique chmod 777 como atalho: isso expõe arquivos a qualquer usuário do sistema e quebra SSH/segurança.'],
    match: /^(?:ls\s+-l|id\b|groups\b|chmod\b|chown\b)/i,
  },
  {
    id: 'linux-dnf-check-update',
    shell: 'Bash',
    command: 'dnf check-update',
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Verifica em distribuições RHEL, Fedora, Rocky e AlmaLinux quais pacotes possuem atualizações disponíveis nos repositórios configurados sem instalar nada.',
    syntaxParts: [
      ['dnf check-update', 'Consulta metadados de repositórios em modo somente leitura e lista pacotes atualizáveis.'],
    ],
    lookFor: [
      ['Lista de pacotes e código de saída', 'No dnf, saída limpa sem pacotes retorna 0; quando há atualizações disponíveis retorna código 100 (normal, não é erro).'],
      ['Erros de SSL, proxy ou Cannot download repomd.xml', 'Indica bloqueio de firewall/proxy ou repositório corporativo indisponível.'],
    ],
    normalSample:
      'openssl.x86_64   1:3.0.7-28.el9   baseos\ncurl.x86_64      7.76.1-29.el9    baseos',
    abnormalSample:
      'Error: Failed to download metadata for repo "baseos": Cannot prepare internal mirrorlist: Curl error (7)',
    pitfalls: [
      'Comando usado na família Red Hat/Fedora; em Ubuntu/Debian use apt list --upgradable.',
      'Se o cache estiver desatualizado ou exigir acesso a repositório autenticado, pode solicitar sudo.',
    ],
    match: /^dnf\s+check-update\b/i,
  },
  {
    id: 'linux-packages',
    shell: 'Bash',
    command: 'apt list --upgradable',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Consulta pacotes pendentes ou testa acesso aos repositórios corporativos (apt em Ubuntu/Debian; dnf em Fedora/RHEL) sem alterar o sistema.',
    syntaxParts: [
      ['apt list --upgradable', 'Lista pacotes com atualização disponível no cache local (Ubuntu/Debian).'],
      ['dnf check-update', 'Equivalente em RHEL/Fedora para checar atualizações sem instalar.'],
    ],
    lookFor: [
      ['Erro de lock (/var/lib/dpkg/lock-frontend)', 'Indica outra atualização rodando em segundo plano (unattended-upgrades) — aguarde antes de intervir.'],
      ['Erro de proxy/DNS/repositório', 'Mostra falha de rede ou URL de repositório bloqueada.'],
    ],
    normalSample: 'Listando... Pronto\nfirefox/noble-updates 133.0 amd64 [atualizável de: 132.0]',
    abnormalSample: 'E: Não foi possível obter trava /var/lib/dpkg/lock-frontend (processo unattended-upgr em execução)',
    pitfalls: ['Não apague arquivos de trava (lock) enquanto um processo apt/dpkg ainda estiver ativo; isso corrompe o banco de pacotes.'],
    match: /^(?:apt|apt-get|dpkg|dnf)\b/i,
  },
  {
    id: 'linux-lpstat-jobs',
    shell: 'Bash',
    command: 'lpstat -o <nome-da-fila>',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Lista os trabalhos (jobs) pendentes ou travados na fila especificada do serviço CUPS para identificar ID do job, usuário, tamanho e horário de envio.',
    syntaxParts: [
      ['lpstat -o', 'Exibe apenas trabalhos aguardando ou sendo processados no CUPS.'],
      ['<nome-da-fila>', 'Nome exato da impressora obtido em lpstat -p -d.'],
    ],
    lookFor: [
      ['ID do job (ex.: HP-Fin-42)', 'Usado para consultar ou cancelar somente um trabalho preso autorizado sem derrubar toda a fila.'],
      ['Saída vazia', 'Não há documentos travados na fila — se não imprime, cheque status da impressora e rede.'],
    ],
    normalSample:
      '(sem saída — nenhum trabalho pendente ou travado na fila HP-Financeiro)',
    abnormalSample:
      'HP-Financeiro-42  ana  245760  Seg 14 Dez 2026 09:05:12 (parado há vários minutos)',
    pitfalls: [
      'Use lpstat -o sem argumento se quiser listar jobs pendentes em todas as filas.',
      'Não cancele trabalhos de outros usuários em filas compartilhadas sem autorização.',
    ],
    match: /^lpstat\s+-o\b/i,
  },
  {
    id: 'linux-lpstat',
    shell: 'Bash',
    command: 'lpstat -p -d',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Consulta o serviço de impressão CUPS no Linux, exibindo todas as impressoras cadastradas, status (idle/disabled) e fila padrão.',
    syntaxParts: [
      ['lpstat', 'Utilitário de status do CUPS (Common UNIX Printing System).'],
      ['-p -d', '-p lista o estado de cada impressora; -d mostra qual é a impressora padrão.'],
    ],
    lookFor: [
      ['idle / enabled', 'Impressora pronta para imprimir.'],
      ['disabled since ...', 'Fila pausada pelo CUPS após erro de rede ou papel.'],
    ],
    normalSample: 'printer HP-Financeiro is idle.  enabled since Seg 14 Dez 2026\nsystem default destination: HP-Financeiro',
    abnormalSample: 'lpstat: Bad file descriptor (serviço cups parado) ou printer HP-Financeiro disabled',
    pitfalls: ['Use lpstat -o para ver trabalhos pendentes na fila e lpstat -v para conferir o endereço IPP/socket da impressora.'],
    match: /^(?:lpstat|lpq|cupsenable)\b/i,
  },
  {
    id: 'macos-lpstat',
    shell: 'Bash',
    command: 'lpstat -p -d',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Consulta no Terminal do macOS o subsistema de impressão CUPS nativo, exibindo todas as impressoras configuradas (IPP/AirPrint), o estado de cada fila e a impressora padrão.',
    syntaxParts: [
      ['lpstat', 'Utilitário nativo do CUPS no macOS para diagnóstico de filas de impressão.'],
      ['-p', 'Lista cada impressora instalada e informa se está ociosa (idle), imprimindo ou pausada (disabled).'],
      ['-d', 'Exibe qual fila está definida como destino padrão do sistema no macOS.'],
    ],
    lookFor: [
      ['is idle. enabled', 'Fila pronta para enviar trabalhos via IPP/AirPrint.'],
      ['disabled since ...', 'Fila pausada automaticamente pelo CUPS após queda de rede, falta de papel ou falha de autenticação.'],
      ['system default destination', 'Confirma se o Mac está apontando para a fila correta.'],
    ],
    normalSample:
      'printer Impressora_Andar2 is idle.  enabled since Mon Dec 14 09:01:12 2026\nsystem default destination: Impressora_Andar2',
    abnormalSample:
      'printer Impressora_Andar2 disabled since Mon Dec 14 09:12:40 2026 -\n\tUnable to locate printer "impressora-andar2.local".',
    pitfalls: [
      'No macOS, filas AirPrint usam mDNS/Bonjour (.local); se a rede bloquear descoberta ou mudar de VLAN, prefira configurar via IPP/IP fixo autorizado.',
      'Combine com lpstat -v para conferir o endereço IPP/URI real e lpstat -o para listar trabalhos travados na fila do Mac.',
    ],
    match: /^lpstat\s+-p\s+-d$/i,
  },
  {
    id: 'linux-ssh',
    shell: 'Bash',
    command: 'ssh -v usuario@servidor',
    inLibrary: true,
    privilege: 'Padrão',
    summary:
      'Testa conexão SSH com saída detalhada (-v) para separar falha de rede/porta 22, chave recusada ou erro de autenticação.',
    syntaxParts: [
      ['ssh', 'Cliente de acesso remoto seguro (porta padrão TCP 22).'],
      ['-v', 'Modo verbose: imprime cada etapa da negociação TCP, chave do host e autenticação.'],
    ],
    lookFor: [
      ['Connection established', 'Prova que rede, DNS e porta 22 funcionaram.'],
      ['Connection timed out / refused', 'Porta bloqueada no firewall ou serviço sshd parado no servidor.'],
      ['Permission denied (publickey/password)', 'A rede funcionou, mas chave SSH, conta ou permissão foi recusada.'],
    ],
    normalSample: 'debug1: Connection established.\ndebug1: Authentication succeeded (publickey).',
    abnormalSample: 'ssh: connect to host servidor port 22: Connection timed out\n(ou Permission denied (publickey))',
    pitfalls: ['Nunca aceite alerta “REMOTE HOST IDENTIFICATION HAS CHANGED” sem confirmar com Infra se o servidor foi reinstalado.'],
    match: /^ssh\b/i,
  },
  {
    id: 'linux-pactl',
    shell: 'Bash',
    command: 'pactl info',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Consulta o servidor de áudio ativo no Linux (PipeWire ou PulseAudio) e mostra qual saída (Default Sink) e microfone (Default Source) estão selecionados.',
    syntaxParts: [
      ['pactl', 'Utilitário de controle e diagnóstico de áudio compatível com PipeWire e PulseAudio.'],
      ['info', 'Exibe estado do servidor de som e dispositivos padrão sem alterar nada.'],
    ],
    lookFor: [
      ['Server Name', 'Confirma se PipeWire/PulseAudio está rodando.'],
      ['Default Sink / Default Source', 'Mostra a saída e o microfone padrão — se aparecer “auto_null” (Dummy Output), o driver de som não foi detectado.'],
    ],
    normalSample:
      'Server Name: PulseAudio (on PipeWire 1.0.5)\nDefault Sink: alsa_output.usb-Headset\nDefault Source: alsa_input.usb-Headset',
    abnormalSample:
      'Connection failure: Connection refused (serviço de áudio do usuário parado) ou Default Sink: auto_null.',
    pitfalls: [
      'Execute na sessão do próprio usuário (sem sudo), pois o PipeWire/PulseAudio roda por sessão de usuário.',
    ],
    relatedFlows: ['linux_ssh_desktop'],
    match: /^pactl\b/i,
  },
  {
    id: 'linux-logs-grep',
    shell: 'Bash',
    command: 'grep -i "error" /var/log/syslog | tail -n 20',
    inLibrary: true,
    privilege: 'Depende da política',
    summary:
      'Filtra rapidamente mensagens de erro recentes em arquivos de log de texto no Linux sem abrir arquivos gigantes no editor.',
    syntaxParts: [
      ['grep -i "error"', 'Busca a palavra “error” ignorando maiúsculas/minúsculas (-i).'],
      ['| tail -n 20', 'Exibe apenas as 20 ocorrências mais recentes no fim do arquivo.'],
    ],
    lookFor: [
      ['Timestamp + processo', 'Identifica qual serviço gerou a falha no horário exato relatado pelo usuário.'],
    ],
    normalSample: 'Nenhuma linha crítica no horário do atendimento.',
    abnormalSample: 'Dec 14 09:12:04 host kernel: blk_update_request: I/O error, dev sda, sector 482910',
    pitfalls: ['Em sistemas modernos baseados em systemd (Fedora/RHEL/Ubuntu 24+), prefira journalctl quando /var/log/syslog não existir.'],
    match: /^(?:grep|tail)\b/i,
  },
  // --- v4.0: Complementos para Runbooks / Procedimentos N2, Mac e Linux ---
  {
    id: 'ipconfig-renew-targeted',
    shell: 'CMD',
    command: 'ipconfig /renew "<Nome do Adaptador>"',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Solicita nova concessão DHCP apenas para a interface especificada (sem usar /release global que derrubaria acesso remoto).',
    syntaxParts: [
      ['ipconfig /renew', 'Renova o IP via servidor DHCP.'],
      ['"<Nome do Adaptador>"', 'Nome exato visto em ipconfig /all (ex.: "Ethernet" ou "Wi-Fi").'],
    ],
    lookFor: [
      ['Novo IPv4 e Gateway', 'Deve sair de 169.254.x.x e exibir um endereço válido da sub-rede corporativa.'],
    ],
    normalSample: 'Endereço IPv4: 10.20.4.85 · Gateway Padrão: 10.20.4.1',
    abnormalSample: 'Erro ao renovar a interface: não é possível contatar o servidor DHCP.',
    pitfalls: ['Em atendimento remoto, garanta canal alternativo antes de renovar a interface pela qual você está conectado.'],
    visual: 'cmd-ipconfig-renew',
    match: /^ipconfig\s+\/renew\b/i,
  },
  {
    id: 'netsh-winhttp',
    shell: 'CMD',
    command: 'netsh winhttp show proxy',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Mostra o proxy configurado em nível de sistema (WinHTTP) usado por serviços como Windows Update, OneDrive e Intune.',
    syntaxParts: [['netsh winhttp show proxy', 'Consulta somente leitura do proxy de sistema do Windows.']],
    lookFor: [['Servidor(es) Proxy', 'Confere se há acesso direto ou proxy corporativo configurado corretamente.']],
    normalSample: 'Acesso direto (sem servidor proxy) ou servidor proxy corporativo oficial.',
    abnormalSample: 'Proxy antigo ou desativado travando atualizações e serviços do Windows.',
    pitfalls: ['O proxy do navegador (WinINET) e o proxy de serviços do sistema (WinHTTP) são independentes.'],
    visual: 'win-proxy',
    match: /^netsh\s+winhttp\b/i,
  },
  {
    id: 'echo-logonserver',
    shell: 'CMD',
    command: 'echo %LOGONSERVER%',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Mostra qual Controlador de Domínio (DC) autenticou a sessão atual do usuário para diagnosticar atraso de replicação entre filiais.',
    syntaxParts: [['echo %LOGONSERVER%', 'Imprime a variável de ambiente com o nome do DC que validou o logon.']],
    lookFor: [['Nome do servidor', 'Se mostrar o nome do próprio PC, a sessão foi autenticada em cache (offline).']],
    normalSample: '\\\\DC01',
    abnormalSample: '\\\\NB-FIN-0142 (sessão em cache local sem contato com o DC)',
    pitfalls: ['Mudanças recentes de grupo no AD exigem novo login para atualizar o token local.'],
    visual: 'cmd-net-dsreg',
    match: /^echo\s+%LOGONSERVER%/i,
  },
  {
    id: 'manage-bde',
    shell: 'CMD',
    command: 'manage-bde -status C:',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Consulta o status da criptografia BitLocker na unidade C: (proteção ativada, suspensa, percentual criptografado e protetores TPM/chave).',
    syntaxParts: [
      ['manage-bde', 'Utilitário de gerenciamento do BitLocker no Windows.'],
      ['-status C:', 'Consulta somente leitura da unidade do sistema.'],
    ],
    lookFor: [
      ['Status da Proteção', 'Ativada ou Suspensa (importante checar antes de atualizar BIOS ou migrar hardware).'],
      ['Protetores de Chave', 'Confirma presença de TPM e Senha Numérica (chave de 48 dígitos).'],
    ],
    normalSample: 'Status de Conversão: Totalmente Criptografado · Status da Proteção: Proteção Ativada',
    abnormalSample: 'Proteção suspensa indefinidamente ou unidade bloqueada aguardando chave de recuperação.',
    pitfalls: ['Nunca desligue ou remova criptografia BitLocker sem aprovação formal de Segurança.'],
    visual: 'win-bitlocker',
    match: /^manage-bde\b/i,
  },
  {
    id: 'perfmon-rel',
    shell: 'Atalho',
    command: 'perfmon /rel',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Abre o Monitor de Confiabilidade do Windows com uma linha do tempo visual de travamentos de apps, telas azuis e atualizações instaladas nos últimos dias.',
    syntaxParts: [
      ['perfmon /rel', 'Abre diretamente o Histórico de Confiabilidade do sistema (Windows + R › perfmon /rel).'],
    ],
    lookFor: [
      ['Ícones vermelhos (X)', 'Clique no dia do incidente para ver o horário exato, o aplicativo/driver que falhou e o código de erro.'],
    ],
    normalSample: 'Índice de estabilidade estável próximo de 10, sem eventos críticos recentes.',
    abnormalSample: 'Sequência de eventos críticos (X vermelho) coincidindo com o dia de uma atualização ou driver.',
    pitfalls: ['Ótimo para cruzar visualmente data de instalação de atualização com início de falhas sem precisar filtrar XML de logs.'],
    visual: 'win-eventvwr',
    match: /^perfmon\s+\/rel\b/i,
  },
  {
    id: 'bcdedit-enum',
    shell: 'CMD',
    command: 'bcdedit /enum osloader',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Inspeciona em modo somente leitura as entradas de inicialização do Windows (BCD) para diagnosticar falhas de boot UEFI/WinRE sem alterar o carregador.',
    syntaxParts: [
      ['bcdedit /enum osloader', 'Lista as entradas de carregador do sistema operacional (device, osdevice, path) sem modificar nada.'],
    ],
    lookFor: [
      ['device / osdevice', 'Deve apontar para a partição do Windows (ex.: partition=C:) e não para “unknown”.'],
    ],
    normalSample: 'device                  partition=C:\npath                    \\WINDOWS\\system32\\winload.efi\nosdevice                partition=C:',
    abnormalSample: 'device                  unknown (indica referência de partição de boot corrompida).',
    pitfalls: ['Execute apenas leitura (/enum); não altere o BCD sem backup e chave BitLocker em mãos.'],
    visual: 'win-eventvwr',
    match: /^bcdedit\b/i,
  },
  {
    id: 'srttrail-check',
    shell: 'CMD',
    command: 'dir C:\\Windows\\System32\\Logfiles\\Srt\\SrtTrail.txt',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Verifica se o Reparo de Inicialização (WinRE) gravou o log SrtTrail.txt indicando qual arquivo ou driver impediu o Windows de iniciar.',
    syntaxParts: [
      ['dir ...\\SrtTrail.txt', 'Confere a existência e a data do log de diagnóstico de inicialização do WinRE.'],
    ],
    lookFor: [
      ['Data do arquivo e causa raiz', 'Se existir, leia o final do arquivo (type ou Bloco de Notas) procurando “Causa raiz encontrada”.'],
    ],
    normalSample: 'SrtTrail.txt encontrado com registro recente apontando o arquivo/volume diagnosticado.',
    abnormalSample: 'Arquivo ausente ou apontando falha de disco/arquivo crítico corrompido.',
    pitfalls: ['Em ambiente WinRE, a letra do disco do Windows pode mudar temporariamente (ex.: D: em vez de C:).'],
    visual: 'win-eventvwr',
    match: /^dir\s+C:\\Windows\\System32\\Logfiles\\Srt\\SrtTrail\.txt/i,
  },
  {
    id: 'get-minidump',
    shell: 'PowerShell',
    command: 'Get-ChildItem C:\\Windows\\Minidump -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object Name, Length, LastWriteTime',
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Lista os arquivos de despejo de memória (.dmp) gravados após telas azuis (BSOD), ordenados do mais recente para o mais antigo.',
    syntaxParts: [
      ['Get-ChildItem C:\\Windows\\Minidump', 'Lê o conteúdo da pasta de Minidumps do Windows.'],
      ['Sort-Object LastWriteTime -Descending', 'Coloca as quedas mais recentes no topo da lista.'],
    ],
    lookFor: [
      ['Arquivos .dmp com horário da queda', 'Confirma que há evidência pronta para anexar ao chamado N3/WinDbg.'],
    ],
    normalSample: 'Name                  Length LastWriteTime\n121426-11234-01.dmp   2458112 14/12/2026 09:41',
    abnormalSample: 'Saída vazia (despejo pequeno desativado, disco cheio ou queda abrupta de energia).',
    pitfalls: ['Preserve os arquivos .dmp antes de rodar qualquer limpeza de disco.'],
    visual: 'win-bsod',
    match: /^Get-ChildItem\s+C:\\Windows\\Minidump\b/i,
  },
  {
    id: 'get-signatures',
    shell: 'PowerShell',
    command: 'Get-ChildItem "$env:APPDATA\\Microsoft\\Signatures" -ErrorAction SilentlyContinue | Select-Object Name, LastWriteTime',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Lista os arquivos de assinatura local do Outlook Clássico para confirmar existência e backup antes de recriar perfil ou migrar estação.',
    syntaxParts: [
      ['Get-ChildItem "$env:APPDATA\\Microsoft\\Signatures"', 'Lista arquivos de assinatura do perfil atual sem modificar nada.'],
    ],
    lookFor: [
      ['Arquivos .htm/.rtf/.txt', 'Confirma quais assinaturas locais precisam ser copiadas antes da migração.'],
    ],
    normalSample: 'Name                  LastWriteTime\nAssinatura-Corp.htm   10/11/2026 14:20',
    abnormalSample: 'Saída vazia (usuário usa assinatura na nuvem do Novo Outlook ou ainda não possui assinatura local).',
    pitfalls: ['Copie também a subpasta “_arquivos” associada ao .htm para não perder imagens/logotipos.'],
    visual: 'win-outlook-office',
    match: /^Get-ChildItem\s+"\$env:APPDATA\\Microsoft\\Signatures"/i,
  },
  {
    id: 'get-psdrive',
    shell: 'PowerShell',
    command: "Get-PSDrive C | Select-Object Name, @{N='LivreGB';E={[math]::Round($_.Free/1GB,2)}}",
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Consulta rapidamente em gigabytes (GB) o espaço livre real na unidade C: antes de rodar reparos DISM/SFC ou atualizações.',
    syntaxParts: [
      ['Get-PSDrive C', 'Lê os dados de espaço usado e livre da unidade C:.'],
      ['LivreGB', 'Converte o valor de bytes livres para GB arredondado com 2 casas decimais.'],
    ],
    lookFor: [
      ['LivreGB', 'Mantenha ao menos 15 GB livres antes de rodar DISM /RestoreHealth ou atualizações grandes.'],
    ],
    normalSample: 'Name LivreGB\nC      84.52',
    abnormalSample: 'Name LivreGB\nC       2.14 (espaço crítico — limpe temporários antes de atualizar)',
    pitfalls: ['Não execute reparos pesados de imagem com menos de 15 GB livres em C:.'],
    visual: 'win-storage-clean',
    match: /^Get-PSDrive\b/i,
  },
  {
    id: 'get-cim-system',
    shell: 'PowerShell',
    command: 'Get-CimInstance Win32_ComputerSystemProduct | Select-Object Vendor, Name, IdentifyingNumber',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Consulta fabricante, modelo exato e número de série/Service Tag do computador para acionar diagnóstico oficial do fabricante ou garantia.',
    syntaxParts: [
      ['Get-CimInstance Win32_ComputerSystemProduct', 'Lê os dados de identificação de hardware gravados na placa-mãe.'],
    ],
    lookFor: [
      ['Vendor / Name / IdentifyingNumber', 'Modelo exato e serial para registrar no chamado de hardware/garantia.'],
    ],
    normalSample: 'Vendor    Name             IdentifyingNumber\nDell Inc. Latitude 5440    7X9K2L3',
    abnormalSample: 'IdentifyingNumber vazio ou genérico após troca de placa sem gravação de serial.',
    pitfalls: ['Use o serial exato no portal de suporte do fabricante para baixar apenas drivers homologados.'],
    match: /^Get-CimInstance\s+Win32_ComputerSystemProduct\b/i,
  },
  {
    id: 'get-cim-ram',
    shell: 'PowerShell',
    command: "Get-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Manufacturer, @{N='GB';E={[math]::Round($_.Capacity/1GB,0)}}, Speed",
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Lista cada módulo físico de memória RAM instalado (slot, fabricante, capacidade em GB e frequência em MHz) sem abrir o gabinete.',
    syntaxParts: [
      ['Get-CimInstance Win32_PhysicalMemory', 'Consulta os pentes de RAM reconhecidos pela placa-mãe/BIOS.'],
    ],
    lookFor: [
      ['Quantidade de linhas e GB', 'Confere se todos os pentes físicos esperados estão sendo reconhecidos pelo sistema.'],
    ],
    normalSample: 'DeviceLocator Manufacturer GB Speed\nDIMM A        Samsung       8  3200\nDIMM B        Samsung       8  3200',
    abnormalSample: 'Um pente ausente (ex.: PC de 16 GB reconhecendo só 8 GB) apontando mau encaixe ou defeito de slot/módulo.',
    pitfalls: ['Se faltar RAM reconhecida, encaminhe para inspeção física (não abra equipamento em garantia sem autorização).'],
    visual: 'hw-ram-modules',
    match: /^Get-CimInstance\s+Win32_PhysicalMemory\b/i,
  },
  {
    id: 'get-pnpdevice',
    shell: 'PowerShell',
    command: "Get-PnpDevice -Class Display,USB,Monitor | Where-Object Status -ne 'OK' | Select-Object Class, FriendlyName, Status",
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Filtra apenas dispositivos de vídeo, USB e monitor que NÃO estão com status OK — equivalente rápido a procurar triângulos amarelos no Gerenciador de Dispositivos.',
    syntaxParts: [
      ['Get-PnpDevice -Class Display,USB,Monitor', 'Inspeciona dispositivos Plug and Play de vídeo, USB e telas.'],
      ["Where-Object Status -ne 'OK'", 'Mostra somente dispositivos em erro, degradados ou desconhecidos.'],
    ],
    lookFor: [
      ['Saída vazia vs. Status Error', 'Saída vazia significa que todos os dispositivos dessas classes estão OK; linhas exibidas indicam o dispositivo com falha.'],
    ],
    normalSample: '(sem saída — todos os dispositivos Display, USB e Monitor estão com Status OK)',
    abnormalSample: 'Class   FriendlyName                    Status\nUSB     Unknown USB Device (Descriptor) Error',
    pitfalls: ['Se a dock USB-C estiver desconectada no momento, o dispositivo não aparecerá na lista ativa.'],
    visual: 'win-devmgmt',
    match: /^Get-PnpDevice\b/i,
  },
  {
    id: 'mdmdiagnosticstool',
    shell: 'PowerShell',
    command: 'mdmdiagnosticstool.exe -area "DeviceEnrollment;DeviceProvisioning;Autopilot" -zip "$env:TEMP\\mdm-diag.zip"',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Gera no PowerShell elevado um pacote .zip oficial de diagnóstico MDM/Intune/Autopilot na pasta temporária para escalonamento N2/N3 de falhas de registro ou conformidade.',
    syntaxParts: [
      ['mdmdiagnosticstool.exe', 'Ferramenta nativa do Windows para coletar logs, eventos e estados de gerenciamento MDM/Intune.'],
      ['-area "DeviceEnrollment;DeviceProvisioning;Autopilot"', 'Lista de áreas separadas por ponto e vírgula entre aspas — no PowerShell, as aspas são obrigatórias para que o ; não encerre e quebre o comando.'],
      ['-zip "$env:TEMP\\mdm-diag.zip"', 'Compacta o diagnóstico na variável de ambiente $env:TEMP do PowerShell (pasta Temp do usuário atual).'],
    ],
    lookFor: [
      ['Arquivo mdm-diag.zip criado', 'Confirme que o .zip existe em $env:TEMP e possui tamanho maior que zero antes de anexar ao chamado N2/N3.'],
      ['Erros de permissão ou sintaxe', 'Falta de aspas no parâmetro -area faz o PowerShell tentar executar DeviceProvisioning como cmdlet separado.'],
    ],
    normalSample: 'Pacote mdm-diag.zip gerado com sucesso em C:\\Users\\...\\AppData\\Local\\Temp\\mdm-diag.zip.',
    abnormalSample: 'Erro de sintaxe (DeviceProvisioning não reconhecido por falta de aspas) ou Acesso negado por falta de privilégio de Administrador.',
    pitfalls: [
      'Execute sempre no PowerShell como Administrador: as aspas em "DeviceEnrollment;DeviceProvisioning;Autopilot" impedem o PowerShell de interpretar o ; como separador de comandos.',
      'O pacote contém metadados da estação e registros de usuário — envie apenas pelo canal interno autorizado de suporte.',
    ],
    visual: 'cmd-net-dsreg',
    match: /^mdmdiagnosticstool\.exe\b/i,
  },
  {
    id: 'set-clipboard-clear',
    shell: 'PowerShell',
    command: 'Set-Clipboard -Value $null',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Limpa com segurança a área de transferência do Windows ao encerrar um atendimento presencial ou remoto para não deixar dados sensíveis copiados.',
    syntaxParts: [
      ['Set-Clipboard -Value $null', 'Substitui o conteúdo da área de transferência por vazio.'],
    ],
    lookFor: [
      ['Execução limpa', 'Retorna imediatamente ao prompt deixando o Ctrl + V vazio.'],
    ],
    normalSample: '(conclui silenciosamente e a área de transferência fica vazia)',
    abnormalSample: 'Se o usuário ativou Histórico da Área de Transferência (Win + V), limpe também itens fixados manualmente.',
    pitfalls: ['Confirme que o usuário não precisa do texto que estava copiado antes de limpar.'],
    match: /^Set-Clipboard\b/i,
  },
  {
    id: 'get-filehash-signature',
    shell: 'PowerShell',
    command: 'Get-FileHash -Path "<caminho-do-arquivo>" -Algorithm SHA256; Get-AuthenticodeSignature -FilePath "<caminho-do-arquivo>" | Select-Object Status, SignerCertificate',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Coleta o hash SHA-256 e verifica a assinatura digital de um executável bloqueado pelo antivírus/EDR para análise segura pela equipe de Segurança (SOC).',
    syntaxParts: [
      ['Get-FileHash ... -Algorithm SHA256', 'Calcula a impressão digital única do arquivo sem executá-lo.'],
      ['Get-AuthenticodeSignature', 'Mostra se o arquivo possui assinatura digital válida e quem o assinou.'],
    ],
    lookFor: [
      ['Hash (SHA256) e Status da assinatura', 'Envie o hash e o status (Valid / NotSigned) ao SOC antes de solicitar qualquer exceção.'],
    ],
    normalSample: 'Hash: A3F1...9C20\nStatus: Valid · SignerCertificate: CN=Fornecedor Oficial',
    abnormalSample: 'Status: NotSigned ou HashMismatch (nunca crie exceção local — encaminhe ao SOC).',
    pitfalls: ['Jamais desative o EDR/antivírus nem abra o arquivo suspeito para testar.'],
    match: /^Get-FileHash\b/i,
  },
  {
    id: 'get-mpthreatdetection',
    shell: 'PowerShell',
    command: 'Get-MpThreatDetection | Select-Object -First 10 InitialDetectionTime, ProcessName, Resources, ActionSuccess',
    inLibrary: false,
    privilege: 'Depende da política',
    summary:
      'Lista em modo somente leitura as últimas detecções registradas pelo Microsoft Defender para coletar horário, processo e caminho de arquivo bloqueado.',
    syntaxParts: [
      ['Get-MpThreatDetection', 'Consulta o histórico de detecções do Microsoft Defender Antivirus.'],
      ['Select-Object -First 10 ...', 'Mostra horário, processo envolvido, arquivo afetado e se a ação de proteção funcionou.'],
    ],
    lookFor: [
      ['InitialDetectionTime e Resources', 'Cruze o horário com o bloqueio relatado pelo usuário para documentar ao SOC.'],
    ],
    normalSample: 'Saída vazia (sem detecções) ou registro claro do caminho bloqueado para análise do SOC.',
    abnormalSample: 'Detecção recorrente com ActionSuccess: False — escale imediatamente para Segurança da Informação.',
    pitfalls: ['Não restaure arquivos da quarentena sem aprovação expressa da equipe de Segurança.'],
    match: /^Get-MpThreatDetection\b/i,
  },
  {
    id: 'macos-scutil-dns',
    shell: 'Bash',
    command: 'scutil --dns | head -n 40',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Exibe os servidores DNS e domínios de pesquisa ativos no macOS (incluindo DNS dividido de VPN corporativa) sem alterar configurações.',
    syntaxParts: [
      ['scutil --dns', 'Utilitário nativo do macOS para consultar a configuração atual de DNS do sistema.'],
      ['| head -n 40', 'Mostra apenas as 40 primeiras linhas (resolvedores principais).'],
    ],
    lookFor: [
      ['nameserver[0] e search domain', 'Confirma se o DNS interno corporativo foi recebido via DHCP ou VPN.'],
    ],
    normalSample: 'resolver #1\n  search domain[0] : empresa.local\n  nameserver[0] : 10.20.1.10',
    abnormalSample: 'Apenas DNS doméstico listado sem o domínio corporativo quando a VPN deveria estar ativa.',
    pitfalls: ['Comando exclusivo do macOS (no Linux use resolvectl status; no Windows use ipconfig /all).'],
    match: /^scutil\s+--dns\b/i,
  },
  {
    id: 'linux-du-var',
    shell: 'Bash',
    command: 'sudo du -xh --max-depth=1 /var | sort -hr | head -n 15',
    inLibrary: false,
    privilege: 'Administrador',
    summary:
      'Mede no Linux quais subpastas dentro de /var estão ocupando mais espaço na partição atual, ordenadas da maior para a menor.',
    syntaxParts: [
      ['du -xh --max-depth=1 /var', 'Soma o tamanho de 1 nível dentro de /var sem cruzar outros discos (-x) em formato legível (-h).'],
      ['sort -hr | head -n 15', 'Ordena da maior para a menor pasta e exibe as 15 primeiras.'],
    ],
    lookFor: [
      ['Pastas gigantes (ex.: /var/log, /var/lib/docker)', 'Aponta exatamente o diretório responsável por lotar o disco raiz.'],
    ],
    normalSample: '420M  /var/lib\n180M  /var/log\n95M   /var/cache',
    abnormalSample: '38G   /var/log  (logs crescendo sem rotação e lotando a partição)',
    pitfalls: ['Apenas mede espaço; nunca apague arquivos de /var com rm sem verificar qual serviço os mantém abertos.'],
    match: /^sudo\s+du\b/i,
  },
  {
    id: 'linux-namei',
    shell: 'Bash',
    command: 'namei -l <caminho-do-arquivo>',
    inLibrary: false,
    privilege: 'Padrão',
    summary:
      'Mostra no Linux as permissões, dono e grupo de cada diretório desde a raiz (/) até o arquivo alvo para descobrir onde o acesso está sendo barrado.',
    syntaxParts: [
      ['namei -l', 'Percorre toda a cadeia de pastas até o destino listando permissões completas (-l).'],
      ['<caminho-do-arquivo>', 'Substitua pelo caminho absoluto da pasta ou arquivo com erro de permissão.'],
    ],
    lookFor: [
      ['Permissão x em pastas intermediárias', 'No Linux, faltar o bit de travessia (x) em qualquer pasta pai impede acessar o arquivo dentro dela.'],
    ],
    normalSample: 'drwxr-xr-x root root /\ndrwxr-x--- root equipe /srv/equipe\n-rw-r----- ana  equipe relatorio.csv',
    abnormalSample: 'drwx------ root root /srv/equipe (pasta pai bloqueando o grupo antes mesmo de chegar ao arquivo)',
    pitfalls: ['Use para diagnosticar antes de pedir ajuste mínimo de permissão/grupo (nunca aplique chmod 777).'],
    match: /^namei\b/i,
  },
]

export const commandGuideById = new Map(commandGuides.map((g) => [g.id, g]))

export function findCommandGuide(
  rawCommand?: string,
  commandId?: string,
): CommandGuide | undefined {
  if (commandId !== undefined) {
    return commandGuideById.get(commandId)
  }
  if (!rawCommand) return undefined
  const clean = rawCommand.trim()
  if (!clean) return undefined
  return commandGuides.find((g) => g.match.test(clean))
}
