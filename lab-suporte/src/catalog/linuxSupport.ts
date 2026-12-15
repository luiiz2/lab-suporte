import { q, result as r, type Flow } from '../model'

export const linuxSupportFlows: Flow[] = [
  {
    id: 'linux_rede',
    title: 'Sem rede, Wi-Fi ou DNS no Linux',
    description:
      'Diagnóstico de interfaces NetworkManager, IPv4, rota padrão e DNS em estações Ubuntu/Debian e RHEL/Fedora.',
    keywords:
      'linux rede wifi wi-fi ethernet dns nmcli ip route resolvectl ping dhcp gateway ubuntu debian fedora rhel sem internet',
    category: 11,
    icon: 'globe',
    tier: 'N1',
    platform: 'Linux',
    specialty: 'linux',
    nodes: {
      start: q(
        'A interface de rede (cabo ou Wi-Fi) aparece conectada e com IPv4 válido no Linux?',
        [
          'Abra o terminal (Ctrl + Alt + T) e execute nmcli device status para ver o estado de cada placa no NetworkManager (connected, disconnected ou unavailable).',
          'Rode ip -br a para confirmar se a placa ativa (enp.../eth... ou wlp...) está em estado UP e recebeu um endereço IPv4 da rede corporativa, e não 169.254.x.x ou campo vazio.',
          'Se usar cabo, confira o encaixe do conector RJ-45 e o LED da porta; se usar Wi-Fi, confirme se o rádio está ligado e associado ao SSID corporativo.',
        ],
        'Confirmar o enlace físico no NetworkManager e o IPv4 logo na primeira etapa evita investigar DNS ou navegador enquanto a estação ainda está sem link ou sem IP.',
        ['Interface connected/UP com endereço IPv4 corporativo válido.', 'rota'],
        ['Interface disconnected/unavailable, sem IPv4 ou apenas com 169.254.x.x.', 'link_dhcp'],
        {
          command: 'nmcli device status',
          visual: 'hw-rj45-leds',
          learn: {
            purpose:
              'Valida em conjunto a camada física/enlace no NetworkManager e o recebimento de endereço IPv4 via DHCP na interface ativa.',
            eliminates:
              'Interface UP com IP válido elimina cabo solto, Wi-Fi desligado e falha de DHCP; interface sem link ou sem IP descarta problemas de DNS e aplicativo.',
            riskIfSkipped:
              'Testar resolução de nomes ou proxy sem endereço IP válido consome tempo em sintomas secundários enquanto a estação segue desconectada da LAN.',
            beginnerTip:
              'No comando ip -br a, ignore a linha "lo" (127.0.0.1 — loopback interno da própria máquina) e placas virtuais de contêineres (docker0, virbr0). Foque em enp/eth (cabo) ou wlp/wlan (Wi-Fi).',
            beginnerTerms: ['IP (Endereço IP)', 'DHCP', 'APIPA'],
          },
          example: {
            normal: {
              label: 'Interface ativa com IPv4 corporativo',
              output:
                'DEVICE   TYPE      STATE      CONNECTION\nenp0s3   ethernet  connected  Conexão cabeada 1\n\nenp0s3   UP        10.20.4.85/24',
              cue: 'Estado connected no nmcli e endereço IPv4 válido da sub-rede corporativa em ip -br a.',
            },
            abnormal: {
              label: 'Sem link físico ou sem concessão DHCP',
              output:
                'DEVICE   TYPE      STATE        CONNECTION\nenp0s3   ethernet  unavailable  --\nwlp2s0   wifi      disconnected --\n\nenp0s3   DOWN',
              cue: 'Interface marcada como unavailable/disconnected ou UP sem endereço IPv4 (ou com 169.254.x.x).',
            },
            tip: 'Em notebooks Linux, o bloqueio de rádio por tecla física ou rfkill faz o Wi-Fi aparecer como unavailable mesmo com o driver funcionando.',
          },
        },
      ),
      rota: q(
        'A estação possui rota padrão configurada e alcança o gateway pelo ping?',
        [
          'Execute ip route no terminal e localize a linha iniciada por "default via <IP_do_gateway> dev <interface>".',
          'Rode ping -c 4 <IP_do_gateway> (substituindo 192.168.1.1 pelo gateway real mostrado no ip route) e observe se os 4 pacotes retornam resposta com tempo em ms e 0% packet loss.',
          'Se o roteador corporativo bloquear ICMP, valide também se um sistema interno alcançável por IP responde antes de assumir perda total de comunicação.',
        ],
        'Validar a rota default e o alcance ao gateway separa falta de saída da rede local ou bloqueio de VLAN de uma falha restrita à tradução de nomes (DNS).',
        ['Existe rota default e o gateway responde ao ping (ou tráfego por IP funciona).', 'dns'],
        ['Não há linha default via ou o ping retorna 100% packet loss / Destination Host Unreachable.', 'gateway_falha'],
        {
          command: 'ping -c 4 192.168.1.1',
          visual: 'cmd-ping',
          learn: {
            purpose:
              'Confirma que o kernel conhece o roteador de saída da sub-rede (rota padrão) e consegue trocar pacotes com ele na LAN.',
            eliminates:
              'Resposta do gateway elimina isolamento na camada local e defeito na placa de rede, concentrando a investigação em DNS, saída externa ou proxy.',
            riskIfSkipped:
              'Culpar o servidor DNS quando não existe rota padrão ou quando o gateway está inacessível impede atuar no perfil de rede ou no ponto de switch.',
            beginnerTip:
              'Diferente do Windows, o comando ping no Linux roda indefinidamente se você não informar o limite. Use sempre -c 4 para enviar exatamente quatro pacotes e parar sozinho.',
            beginnerTerms: ['Gateway', 'ICMP', 'LAN'],
          },
          example: {
            normal: {
              label: 'Rota padrão presente e gateway respondendo',
              output:
                'default via 10.20.4.1 dev enp0s3 proto dhcp metric 100\n64 bytes from 10.20.4.1: icmp_seq=1 ttl=64 time=1.42 ms\n4 packets transmitted, 4 received, 0% packet loss',
              cue: 'Linha default via definida e 0% packet loss com latência baixa em milissegundos.',
            },
            abnormal: {
              label: 'Sem rota padrão ou perda total até o gateway',
              output:
                'From 10.20.4.85 icmp_seq=1 Destination Host Unreachable\n4 packets transmitted, 0 received, +3 errors, 100% packet loss',
              cue: 'Ausência de linha default no ip route ou 100% de perda de pacotes sem resposta do gateway.',
            },
            tip: 'Quando a máquina tem cabo e Wi-Fi ligados ao mesmo tempo (ou VPN ativa), confira a coluna metric em ip route para saber qual interface tem prioridade na saída.',
          },
        },
      ),
      dns: q(
        'O servidor DNS configurado no sistema consegue traduzir nomes para IP?',
        [
          'Execute resolvectl status (em Ubuntu/Fedora com systemd-resolved) ou consulte /etc/resolv.conf para ver quais servidores DNS e domínios de busca estão ativos na interface e na VPN.',
          'Teste a resolução de um domínio interno ou externo permitido com resolvectl query example.com (ou getent hosts example.com) e verifique se retorna o endereço IP correspondente.',
        ],
        'Quando a estação alcança o gateway mas sites e servidores não abrem por nome, o impedimento está no servidor DNS configurado, no cache do systemd-resolved ou no roteamento de DNS da VPN.',
        ['Servidores DNS corporativos ativos e nomes traduzidos corretamente para IP.', 'app_proxy'],
        ['Lista de DNS vazia, apontando para servidor incorreto ou consulta retornando erro/timeout.', 'dns_falha'],
        {
          command: 'resolvectl status',
          visual: 'n2-linux-network',
          learn: {
            purpose:
              'Inspeciona qual servidor DNS está realmente sendo usado por cada interface (incluindo túneis VPN) e valida se a resolução de nomes funciona.',
            eliminates:
              'DNS respondendo corretamente elimina falha de resolução de nomes e direciona o diagnóstico para proxy HTTP, certificado TLS ou bloqueio na porta do destino.',
            riskIfSkipped:
              'Alterar configurações de navegador ou reiniciar a interface sem checar o DNS faz o técnico ignorar conflitos comuns entre /etc/resolv.conf, NetworkManager e VPN.',
            beginnerTip:
              'No Ubuntu e no Fedora modernos, o arquivo /etc/resolv.conf costuma apontar para 127.0.0.53 (stub local do systemd-resolved). Por isso, rode resolvectl status para enxergar os servidores DNS reais.',
            beginnerTerms: ['DNS', 'FQDN', 'VPN'],
          },
          example: {
            normal: {
              label: 'DNS corporativo configurado e resolvendo nomes',
              output:
                'Link 2 (enp0s3)\n    Current Scopes: DNS\nCurrent DNS Server: 10.20.1.10\n       DNS Servers: 10.20.1.10 10.20.1.11\n        DNS Domain: empresa.local',
              cue: 'Current DNS Server preenchido com o IP do DNS corporativo e consulta devolvendo IP válido.',
            },
            abnormal: {
              label: 'DNS ausente ou apontando para rede incorreta',
              output:
                'Link 2 (wlp2s0)\n    Current Scopes: none\n       DNS Servers: (vazio)\nresolvectl query intranet.empresa.local -> Resolve call failed: Query timed out',
              cue: 'Sem servidor DNS ativo na interface ou falha de tempo limite/domínio não encontrado ao consultar nomes.',
            },
            tip: 'Ao usar VPN no Linux, confirme se o domínio interno (ex.: ~empresa.local) aparece em DNS Domain da interface do túnel; sem isso, nomes internos acabam enviados ao DNS doméstico.',
          },
        },
      ),
      link_dhcp: r(
        'Falha de enlace físico, Wi-Fi ou atribuição DHCP no Linux',
        'A placa de rede está desconectada, desativada ou não conseguiu receber configuração automática de IPv4 do servidor DHCP.',
        [
          'No cabo, verifique o encaixe do RJ-45 no PC e na tomada de parede e teste outro cabo homologado; no Wi-Fi, confirme se o rádio está habilitado (nmcli radio wifi) e associado ao SSID corporativo correto.',
          'Compare ip -br a com nmcli connection show para confirmar se o perfil ativo do NetworkManager está configurado para IP automático (DHCP) ou com IP fixo obsoleto de outra rede.',
          'Em atendimento remoto, nunca derrube nem reconecte a interface ativa sem acesso presencial ou canal alternativo, pois a sessão remota será perdida.',
          'Se o link físico estiver aceso mas a interface continuar sem IP (ou em 169.254.x.x), valide com outra estação na mesma tomada ou SSID se o servidor DHCP ou a VLAN do setor está respondendo.',
        ],
        'Execute nmcli device status e ip -br a novamente e confirme estado connected/UP com endereço IPv4 da faixa corporativa.',
        'Encaminhe para Redes/Infraestrutura informando o ponto de rede ou SSID, o endereço MAC da interface (visível em ip -br link), a saída de nmcli device status e se outro equipamento no mesmo ponto também falha.',
        { command: 'ip -br a', visual: 'hw-network-physical' },
      ),
      gateway_falha: r(
        'Rota padrão ausente ou bloqueio de comunicação até o gateway',
        'A estação tem IP local, mas não possui rota default configurada ou os pacotes não chegam ao roteador da sub-rede por conflito de métrica, VLAN errada ou falha de firewall/switch.',
        [
          'Analise toda a tabela em ip route e verifique se há duas rotas default competindo (por exemplo, cabo e Wi-Fi ativos simultaneamente ou túnel VPN antigo preso).',
          'Confira se a máscara CIDR exibida em ip -br a é compatível com o endereço do gateway informado pelo padrão do setor.',
          'Se existir uma conexão VPN desconectada incorretamente deixando rotas residuais, desconecte e reconecte o perfil de VPN pelo cliente oficial após combinar canal alternativo.',
          'Confirme em outro equipamento da mesma sub-rede se o gateway local está operacional.',
        ],
        'Rode ip route e ping -c 4 <gateway> confirmando a presença da linha default via correta e resposta sem perda de pacotes.',
        'Acione Redes/N2 enviando as saídas de ip -br a, ip route e o resultado do ping -c 4 para o gateway, indicando se o problema ocorre na LAN ou via VPN.',
        { command: 'ip route', visual: 'n2-linux-network' },
      ),
      dns_falha: r(
        'Falha de resolução de nomes (DNS) no systemd-resolved ou /etc/resolv.conf',
        'A camada IP alcança o gateway, mas o resolvedor Linux não possui servidor DNS válido, está consultando um DNS externo sem acesso a nomes internos ou o servidor DNS corporativo não responde.',
        [
          'Compare os servidores mostrados em resolvectl status com os endereços DNS oficiais da empresa e verifique se o usuário está na rede correta ou com a VPN corporativa conectada.',
          'Confira se o serviço systemd-resolved está em execução (systemctl status systemd-resolved) e se o link simbólico /etc/resolv.conf não foi sobrescrito manualmente por algum software antigo.',
          'Teste se sites externos resolvem enquanto apenas nomes internos falham — isso aponta ausência de domínio de busca corporativo ou VPN desligada.',
          'Registre os servidores DNS exibidos antes de solicitar ajuste de perfil no NetworkManager ou limpeza de cache pelo N2.',
        ],
        'Confirme com resolvectl status e abertura de um endereço interno e um externo permitido no navegador que os nomes traduzem para o IP esperado.',
        'Encaminhe para Redes/N2 com a saída de resolvectl status, o nome FQDN que falhou, o horário do teste e se a falha afeta apenas nomes internos ou toda a internet.',
        { command: 'resolvectl status', visual: 'n2-linux-network' },
      ),
      app_proxy: r(
        'Rede e DNS saudáveis; investigar proxy, firewall ou aplicativo',
        'A interface Linux tem IPv4 válido, alcança o gateway e resolve DNS normalmente — o bloqueio está nas variáveis de proxy, no certificado corporativo, no navegador ou no servidor de destino.',
        [
          'Confira se o ambiente exige proxy corporativo configurado nas Configurações de Rede do desktop e nas variáveis de ambiente do terminal (HTTP_PROXY / HTTPS_PROXY / NO_PROXY).',
          'Teste o mesmo endereço em aba anônima ou outro navegador homologado para descartar cache, extensões ou perfil corrompido.',
          'Verifique se o navegador exibe erro de proxy (407), bloqueio de filtro ou alerta de certificado (conferindo também data e hora da estação com timedatectl).',
          'Confirme se a aplicação ou servidor de destino está acessível a partir de outra estação no mesmo setor.',
        ],
        'Valide o carregamento completo do site ou sistema corporativo pelo nome oficial sem erros de conexão ou certificado.',
        'Se a falha persistir apenas neste destino com DNS e rede saudáveis, acione Redes/Aplicação com o FQDN afetado, o código exato de erro e a saída resumida de ip route e resolvectl status.',
        { command: 'ip route', visual: 'n2-linux-network' },
      ),
    },
  },
  {
    id: 'linux_desempenho',
    title: 'Estação Linux lenta (CPU, RAM ou disco)',
    description:
      'Identificação segura de gargalo de processador, memória RAM, swap ou disco em desktops e notebooks Linux.',
    keywords:
      'linux lento travando desempenho cpu ram memoria swap disco top htop free uptime df processo load average iowait',
    category: 11,
    icon: 'activity',
    tier: 'N1',
    platform: 'Linux',
    specialty: 'linux',
    danger:
      'Nunca encerre processos críticos do sistema (systemd, Xorg/wayland, NetworkManager, dbus ou agentes corporativos de segurança) sem validação prévia.',
    nodes: {
      start: q(
        'A carga do sistema (load average) ou algum processo específico está consumindo quase toda a CPU?',
        [
          'Abra o terminal e execute uptime para ler os três números de load average (média dos últimos 1, 5 e 15 minutos) e compare com a quantidade de núcleos do computador (nproc).',
          'Abra top (ou htop, se instalado) e pressione Shift + P para ordenar os processos por %CPU; observe o nome do comando, o PID e o usuário dono do processo consumidor, e tecle q para sair sem encerrar nada.',
        ],
        'Avaliar o load average junto da tabela de processos separa imediatamente um programa preso em loop de CPU de gargalos causados por falta de memória RAM ou disco lotado.',
        ['Load average muito acima dos núcleos ou processo sustentando uso próximo de 100% de CPU.', 'cpu_alto'],
        ['CPU com folga e load average baixo apesar da sensação de lentidão.', 'memoria'],
        {
          command: 'uptime',
          visual: 'n2-linux-systemd',
          learn: {
            purpose:
              'Mede a demanda média de processamento da estação e identifica se um processo específico está saturando o processador.',
            eliminates:
              'CPU ociosa com load baixo elimina sobrecarga de processador e direciona o diagnóstico para exaustão de RAM/Swap ou espera de disco.',
            riskIfSkipped:
              'Encerrar programas no chute ou reiniciar a estação sem olhar uptime e top impede descobrir o processo causador e faz o problema voltar logo após o login.',
            beginnerTip:
              'No load average (ex.: 4.20, 3.80, 2.50), compare o número com a quantidade de núcleos (nproc): load 4.0 em um processador de 8 núcleos é normal; em um processador de 2 núcleos indica fila pesada.',
            beginnerTerms: ['Latência', 'RAM (Memória)'],
          },
          example: {
            normal: {
              label: 'Carga equilibrada e CPU com folga',
              output:
                '10:15:22 up 3 days, 2:10, 1 user, load average: 0.42, 0.35, 0.28\n%Cpu(s):  6.4 us,  1.8 sy, 91.5 id,  0.3 wa',
              cue: 'Load average baixo em relação aos núcleos e alta porcentagem de CPU ociosa (id acima de 80%).',
            },
            abnormal: {
              label: 'Saturação de processador ou processo em loop',
              output:
                '10:15:22 up 3 days, 2:10, 1 user, load average: 11.40, 9.85, 8.12\nPID 4821 usuario  99.7% CPU  python3 / navegador',
              cue: 'Load average disparado acima do número de núcleos com um ou mais processos cravados em alto %CPU.',
            },
            tip: 'No top, o valor de %CPU pode passar de 100% em máquinas multinúcleo (ex.: 200% equivale a 2 núcleos cheios). Pressione q para sair sempre com segurança.',
          },
        },
      ),
      memoria: q(
        'A memória RAM disponível está quase esgotada ou há uso intenso de Swap?',
        [
          'No terminal, execute free -h para visualizar o uso de memória RAM e Swap em unidades legíveis (Mi/Gi).',
          'Leia principalmente a coluna "available" na linha Mem (memória realmente livre para aplicativos, já considerando cache liberável) e observe se o uso de Swap está elevado ou crescendo.',
        ],
        'No Linux, boa parte da RAM fica em buff/cache por desempenho; analisar a coluna available e o Swap evita confundir cache saudável com falta real de memória.',
        ['Memória available abaixo de 10% do total e/ou Swap muito utilizado com travamentos.', 'ram_alta'],
        ['Memória available com boa folga e Swap zerado ou muito baixo.', 'disco'],
        {
          command: 'free -h',
          visual: 'n2-linux-systemd',
          learn: {
            purpose:
              'Verifica se o sistema está sob pressão real de memória RAM e recorrendo à área de troca em disco (Swap), o que derruba drasticamente a responsividade.',
            eliminates:
              'Coluna available confortável elimina esgotamento de RAM e permite avançar direto para a inspeção de disco e espaço livre.',
            riskIfSkipped:
              'Olhar apenas a coluna "free" (que quase sempre parece pequena no Linux) leva a diagnósticos errados de falta de memória e pedidos desnecessários de upgrade.',
            beginnerTip:
              'Nunca julgue falta de RAM pela coluna "free" no Linux — o kernel usa memória sobrando como cache de arquivos para acelerar o sistema. A coluna certa para avaliar folga real é sempre "available".',
            beginnerTerms: ['RAM (Memória)', 'SSD'],
          },
          example: {
            normal: {
              label: 'Memória disponível saudável e sem pressão de Swap',
              output:
                '               total    used    free  shared  buff/cache  available\nMem:            15Gi   5.8Gi   1.4Gi   420Mi       8.2Gi      8.9Gi\nSwap:          4.0Gi      0B   4.0Gi',
              cue: 'Coluna available ampla (8.9Gi de 15Gi) e Swap em 0B, mesmo com a coluna free pequena.',
            },
            abnormal: {
              label: 'RAM esgotada com paginação intensa em Swap',
              output:
                '               total    used    free  shared  buff/cache  available\nMem:            15Gi  14.1Gi   190Mi   1.1Gi       920Mi      410Mi\nSwap:          4.0Gi   3.7Gi   310Mi',
              cue: 'Coluna available crítica (poucos megabytes) acompanhada de Swap quase totalmente ocupado.',
            },
            tip: 'Se o sistema ficar sem RAM e sem Swap, o kernel pode acionar o OOM Killer e fechar abas ou programas abruptamente; anote quais aplicativos estavam abertos.',
          },
        },
      ),
      disco: q(
        'Alguma partição principal (/ ou /home) está acima de 90% de uso ou o disco apresenta espera alta (iowait)?',
        [
          'Execute df -h e confira a coluna Use% nas partições principais montadas em /, /home e /var (ignore partições somente leitura como /snap ou sistemas temporários tmpfs).',
          'Observe também no topo do comando top o indicador "wa" (iowait — percentual de tempo em que a CPU fica parada aguardando resposta do disco).',
        ],
        'Disco quase cheio trava caches, banco do navegador e ambiente gráfico; já iowait alto persistente aponta saturação de escrita ou desgaste físico do SSD/HD.',
        ['Partição /, /home ou /var acima de 90% ou iowait elevado constante.', 'gargalo_disco'],
        ['Espaço livre confortável nas partições e iowait baixo.', 'rede_sessao'],
        {
          command: 'df -h',
          visual: 'hw-storage-drives',
          learn: {
            purpose:
              'Avalia se a lentidão provém de falta de espaço livre em disco ou de gargalo de leitura/gravação (I/O) no SSD/HD.',
            eliminates:
              'Espaço confortável e iowait baixo descartam armazenamento como causa da lentidão local e redirecionam a análise para rede, sessão gráfica ou aplicativo específico.',
            riskIfSkipped:
              'Ignorar uma partição raiz ou /home a 99% pode evoluir rapidamente para falha de login gráfico e perda de arquivos temporários em edição.',
            beginnerTip:
              'Em distribuições Ubuntu, volumes montados em /snap/... sempre aparecem com 100% no df -h porque são imagens compactadas somente leitura — isso é normal e não indica disco cheio.',
            beginnerTerms: ['SSD', 'SMART'],
          },
          example: {
            normal: {
              label: 'Partições com folga de espaço e disco responsivo',
              output:
                'Filesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p2  234G   98G  124G  45% /\n/dev/nvme0n1p3  200G   54G  136G  29% /home',
              cue: 'Uso abaixo de 80% nas partições principais e indicador wa (iowait) próximo de 0% no top.',
            },
            abnormal: {
              label: 'Partição crítica lotada ou disco sob forte espera',
              output:
                'Filesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p2  234G  220G  1.8G  99% /\n%Cpu(s):  5.1 us,  2.4 sy, 48.0 id, 44.5 wa',
              cue: 'Use% acima de 90% em /, /home ou /var, ou iowait (wa) sustentado alto causando congelamentos.',
            },
            tip: 'Se a máquina usa HD mecânico ou um SSD muito antigo com iowait elevado recorrente, priorize backup dos dados antes de solicitar verificação SMART.',
          },
        },
      ),
      cpu_alto: r(
        'Gargalo de CPU causado por processo consumidor ou tarefa em loop',
        'Um aplicativo do usuário, aba de navegador, indexador ou tarefa pesada está consumindo a maior parte dos núcleos disponíveis ou provocando aquecimento com redução de clock.',
        [
          'No top ou htop (ordenado por %CPU), registre o nome exato do processo, o PID, o usuário proprietário e há quanto tempo o consumo está alto.',
          'Se o processo pertencer ao próprio usuário (como navegador travado, planilha pesada ou compilação presa), peça para salvar o trabalho e encerrar primeiro pelo menu normal do programa antes de qualquer término forçado.',
          'Nunca finalize processos do usuário root ou serviços essenciais (systemd, NetworkManager, dbus, agente de segurança, servidor gráfico) — em caso de processo de sistema em 100%, colete evidência e escale ao N2.',
          'Verifique também se o notebook está com saídas de ar obstruídas ou ventoinha no máximo, pois superaquecimento reduz a frequência do processador (thermal throttling).',
        ],
        'Execute uptime e confira no top se o load average e o uso de CPU normalizaram com a estação responsiva.',
        'Se um processo de sistema/root permanecer saturando a CPU ou se a lentidão retornar assim que o programa reabre, encaminhe ao N2 com a saída de uptime, o nome/PID do processo e o contexto do uso.',
        { command: 'uptime', visual: 'n2-linux-systemd' },
      ),
      ram_alta: r(
        'Exaustão de memória RAM e paginação excessiva em Swap',
        'Os aplicativos abertos superaram a memória física disponível, obrigando o Linux a trocar páginas constantemente com o disco (Swap) e causando travamentos.',
        [
          'Abra top e pressione Shift + M (ou use htop ordenando por MEM%) para identificar exatamente quais processos estão ocupando mais memória RAM.',
          'Oriente o usuário a salvar documentos abertos e fechar abas excessivas do navegador, ambientes de desenvolvimento, contêineres ou máquinas virtuais que não estejam em uso naquele momento.',
          'Acompanhe o free -h após fechar os aplicativos excedentes para confirmar o retorno de memória na coluna available e a estabilização do Swap.',
          'Se o consumo crescer de forma anormal mesmo com poucos programas abertos, registre o processo suspeito de vazamento de memória (memory leak) para análise do N2.',
        ],
        'Execute free -h e confirme aumento consistente da coluna available e fluidez ao alternar entre janelas.',
        'Se a carga normal de trabalho do usuário exigir mais memória do que a instalada na estação, registre o perfil de uso e a leitura de free -h para avaliação de upgrade de RAM ou otimização pelo N2.',
        { command: 'free -h', visual: 'n2-linux-systemd' },
      ),
      gargalo_disco: r(
        'Disco quase cheio ou gargalo de leitura/gravação (I/O)',
        'A falta de espaço livre em partições essenciais impede gravação de cache/logs e degrada o desempenho, ou o SSD/HD está saturado ou começando a falhar fisicamente.',
        [
          'Quando o uso em df -h estiver acima de 90%, siga o roteiro de Disco cheio no Linux para localizar as pastas mais volumosas de forma somente leitura com du -sh antes de remover qualquer arquivo.',
          'Nunca exclua arquivos do sistema nem dados pessoais do usuário sem confirmação prévia e backup validado.',
          'Se houver espaço livre suficiente mas o iowait (wa) permanecer alto, verifique se há backup, sincronização ou atualização de pacotes em andamento; caso contrário, suspeite de degradação física do disco.',
          'Em suspeita de falha física de SSD/HD (travamentos longos, erros de leitura no dmesg/journal), priorize preservar os arquivos do usuário em local seguro.',
        ],
        'Reexecute df -h e observe no top se a partição voltou a ter folga segura e se o indicador wa retornou próximo de zero.',
        'Acione o N2/Infraestrutura com a saída de df -h, a medição de iowait e o patrimônio da máquina para limpeza autorizada ou verificação SMART do disco.',
        { command: 'df -h', visual: 'hw-storage-drives' },
      ),
      rede_sessao: r(
        'CPU, RAM e disco com folga — investigar rede, DNS ou sessão gráfica',
        'Os recursos locais de hardware não estão saturados; a lentidão percebida tende a vir de latência de rede/VPN, DNS lento, pasta de rede montada travando ou driver de vídeo na sessão gráfica.',
        [
          'Confirme com o usuário se a lentidão ocorre apenas em sistemas web/remotos ou também ao abrir aplicativos locais como o terminal e o gerenciador de arquivos.',
          'Se a demora estiver concentrada em sites, intranet ou sistemas na nuvem, execute a triagem de rede/DNS (roteiro Sem rede, Wi-Fi ou DNS no Linux).',
          'Se houver travamento visual ao arrastar janelas ou em reuniões por vídeo, verifique se houve atualização recente de kernel/driver gráfico ou se a sessão está em Wayland vs X11.',
          'Registre o horário exato dos engasgos para cruzar com os logs da sessão (journalctl --user ou journalctl -b -p err) caso o problema persista.',
        ],
        'Teste a abertura de um aplicativo local e de um sistema corporativo para confirmar se o tempo de resposta voltou ao normal.',
        'Encaminhe ao N2 informando que CPU, RAM e disco foram validados sem gargalo (anexando uptime, free -h e df -h), junto do aplicativo exato que apresenta lentidão.',
        { command: 'uptime', visual: 'n2-linux-systemd' },
      ),
    },
  },
  {
    id: 'linux_servicos',
    title: 'Serviço parado ou falha no boot (systemd)',
    description:
      'Análise de unidades falhas, estado de serviços e logs detalhados no systemd sem alterações não autorizadas.',
    keywords:
      'linux systemd systemctl journalctl servico daemon parado boot falha failed unit log ubuntu debian fedora rhel',
    category: 11,
    icon: 'settings',
    tier: 'N2',
    platform: 'Linux',
    specialty: 'linux',
    danger:
      'Não edite arquivos de unidade em /etc/systemd/system nem reinicie serviços críticos sem autorização e coleta prévia dos logs.',
    nodes: {
      start: q(
        'O comando systemctl --failed lista alguma unidade com falha na estação?',
        [
          'Abra o terminal (ou um console TTY com Ctrl + Alt + F3 caso o ambiente gráfico não tenha subido) e execute systemctl --failed.',
          'Observe se o resultado mostra unidades com estado "failed" (anotando o nome exato, como cups.service, sshd.service ou NetworkManager.service) ou se exibe "0 loaded units listed".',
        ],
        'Listar todas as unidades falhas revela de imediato se o incidente está concentrado em um único serviço ou se houve falha múltipla durante o boot.',
        ['Uma ou mais unidades aparecem em estado failed.', 'unidade'],
        ['Mostra 0 loaded units listed (nenhuma unidade em estado failed).', 'servico_especifico'],
        {
          command: 'systemctl --failed',
          visual: 'n2-linux-systemd',
          learn: {
            purpose:
              'Mostra um panorama imediato de todos os serviços, montagens ou temporizadores do systemd que encerraram com erro.',
            eliminates:
              'Lista vazia elimina quedas com erro registradas pelo systemd e direciona a verificação para serviços simplesmente parados, desabilitados ou falhas fora do daemon.',
            riskIfSkipped:
              'Investigar um sintoma isolado sem checar systemctl --failed pode esconder uma falha anterior de rede, montagem ou driver que derrubou vários serviços em cascata.',
            beginnerTip:
              'No Linux moderno (Ubuntu, Debian, RHEL e Fedora), o systemd é o gerenciador central de inicialização e serviços — tudo o que roda em segundo plano (rede, DNS, impressão, SSH) aparece como uma unidade .service.',
            beginnerTerms: ['Driver', 'DNS'],
          },
          example: {
            normal: {
              label: 'Nenhuma unidade com falha',
              output: '  UNIT LOAD ACTIVE SUB DESCRIPTION\n\n0 loaded units listed.',
              cue: 'Contagem zerada confirma que nenhum serviço do sistema caiu em estado failed.',
            },
            abnormal: {
              label: 'Serviço ou montagem em estado failed',
              output:
                '  UNIT          LOAD   ACTIVE SUB    DESCRIPTION\n* sshd.service  loaded failed failed OpenSSH server daemon\n\n1 loaded units listed.',
              cue: 'Linha destacada com ACTIVE=failed e SUB=failed identificando exatamente a unidade afetada.',
            },
            tip: 'Anote o nome completo da unidade (incluindo .service ou .mount) para consultar os logs exatos dela no passo seguinte.',
          },
        },
      ),
      unidade: q(
        'Os logs do journalctl indicam erro explícito de configuração, permissão, porta ocupada ou falta de recurso?',
        [
          'Execute systemctl status nome-do-servico (substituindo nome-do-servico pela unidade listada em systemctl --failed) para verificar o código de saída e o resumo recente.',
          'Execute journalctl -xeu nome-do-servico (usando sudo somente se sua conta tiver permissão e o grupo atual não puder ler o journal) e leia de baixo para cima a mensagem logo antes da falha.',
          'Procure causas explícitas como erro de sintaxe em arquivo de configuração, "Permission denied", "No space left on device" ou "Address already in use".',
        ],
        'Consultar o journalctl antes de tentar reiniciar evita esconder a evidência original e distingue erro corrigível de configuração/recurso de falha grave no boot ou no kernel.',
        ['O log exibe causa clara (sintaxe, permissão, porta em uso ou disco cheio).', 'config_recurso'],
        ['Falha crítica de boot/montagem, encerramento por falta de memória (OOM) ou sem erro claro de configuração.', 'boot_critico'],
        {
          command: 'journalctl -xeu nome-do-servico',
          visual: 'n2-linux-systemd',
          learn: {
            purpose:
              'Extrai a causa raiz registrada pelo serviço no log estruturado do systemd imediatamente antes de ele encerrar com erro.',
            eliminates:
              'Erro explícito de sintaxe, porta ocupada ou disco cheio separa falhas de configuração/recurso de instabilidades de inicialização do kernel ou falhas de hardware.',
            riskIfSkipped:
              'Reiniciar um serviço falho em loop sem ler o journalctl apenas repete o erro, gera alertas de monitoramento e pode sobrescrever mensagens úteis de diagnóstico.',
            beginnerTip:
              'As flags de journalctl -xeu significam: -x adiciona explicações de catálogo quando disponíveis, -e pula direto para o fim (mais recente) e -u filtra apenas a unidade informada. Pressione q para sair.',
            beginnerTerms: ['SSD', 'RAM (Memória)'],
          },
          example: {
            normal: {
              label: 'Causa identificável registrada no log do serviço',
              output:
                'dez 15 09:12:04 estacao sshd[1842]: /etc/ssh/sshd_config line 42: Bad configuration option\ndez 15 09:12:04 estacao systemd[1]: sshd.service: Main process exited, code=exited, status=255',
              cue: 'O log aponta arquivo, linha ou recurso específico que impediu a subida do daemon.',
            },
            abnormal: {
              label: 'Falha crítica de boot, montagem ou OOM Killer',
              output:
                'dez 15 08:01:11 estacao systemd[1]: Timed out waiting for device /dev/disk/by-uuid/...\ndez 15 08:01:11 estacao systemd[1]: Dependency failed for Local File Systems.',
              cue: 'Erros de dependência do boot, unidade de montagem crítica ou encerramento abrupto por memória (OOMKilled).',
            },
            tip: 'Copie apenas as 10 a 20 linhas relevantes ao redor da falha ao registrar no chamado, evitando expor senhas ou tokens que eventualmente apareçam em variáveis de ambiente.',
          },
        },
      ),
      servico_especifico: q(
        'O serviço esperado pelo usuário aparece como active (running) no systemctl status?',
        [
          'Execute systemctl status nome-do-servico trocando pelo daemon relacionado ao chamado (ex.: NetworkManager, cups, sshd ou o agente corporativo).',
          'Confira a linha Active (se está "active (running)" ou "inactive (dead)") e a linha Loaded (se está "enabled", "disabled" ou "masked").',
        ],
        'Um serviço parado de forma limpa ou desabilitado para o boot não aparece em systemctl --failed; validar o status individual separa serviço desligado de bloqueio em outra camada.',
        ['Serviço active (running) e operando sem quedas recentes.', 'ativo_externo'],
        ['Serviço inactive (dead), disabled ou masked.', 'inativo_desabilitado'],
        {
          command: 'systemctl status nome-do-servico',
          visual: 'n2-linux-systemd',
          learn: {
            purpose:
              'Confirma se o daemon específico necessário para a tarefa está efetivamente em execução e habilitado para subir na inicialização.',
            eliminates:
              'Serviço active (running) elimina queda do daemon local e direciona o técnico para rede, DNS, porta/firewall ou permissão do usuário.',
            riskIfSkipped:
              'Assumir que um serviço está rodando só porque systemctl --failed veio vazio faz o técnico ignorar daemons simplesmente parados ou desabilitados após manutenção.',
            beginnerTip:
              'Fique atento à diferença entre "active" (rodando agora) e "enabled" (configurado para iniciar sozinho no próximo boot). Um serviço pode estar rodando agora mas disabled, ou enabled mas parado.',
            beginnerTerms: ['LAN', 'DNS'],
          },
          example: {
            normal: {
              label: 'Serviço ativo e habilitado',
              output:
                '● cups.service - CUPS Scheduler\n     Loaded: loaded (/lib/systemd/system/cups.service; enabled)\n     Active: active (running) since Tue 2026-12-15 08:02:10 -03',
              cue: 'Loaded mostra enabled e Active mostra active (running) de forma estável.',
            },
            abnormal: {
              label: 'Serviço parado ou mascarado',
              output:
                '○ cups.service - CUPS Scheduler\n     Loaded: loaded (/lib/systemd/system/cups.service; disabled)\n     Active: inactive (dead)',
              cue: 'Active exibe inactive (dead) ou Loaded exibe masked, impedindo o serviço de responder.',
            },
            tip: 'O estado "masked" significa que o administrador bloqueou intencionalmente o início daquela unidade; nunca desmascare sem confirmar o motivo com a equipe responsável.',
          },
        },
      ),
      config_recurso: r(
        'Falha de serviço por erro de configuração, dependência ou recurso',
        'O systemd tentou iniciar a unidade, mas ela falhou por sintaxe inválida, falta de espaço em disco, porta já ocupada ou permissão incorreta em arquivo/diretório.',
        [
          'Salve no chamado o trecho exato do erro exibido por journalctl -xeu nome-do-servico, destacando o arquivo, porta ou dependência citada.',
          'Se o log mencionar falta de espaço, valide com df -h e df -i; se citar porta ocupada ("Address already in use"), confira de forma somente leitura com ss -tulpn.',
          'Não edite arquivos de unidade em /etc/systemd/system nem /lib/systemd/system e não altere configurações de produção sem janela aprovada e cópia de segurança.',
          'Encaminhe a evidência completa para o responsável do serviço ou N2 Linux realizar o ajuste validado e recarregar a unidade com segurança.',
        ],
        'Após a correção aprovada, confirme com systemctl status nome-do-servico que o estado retornou para active (running) sem novos erros no journalctl.',
        'Escale ao N2/Infraestrutura Linux enviando o nome da unidade, as linhas de erro do journalctl -xeu e qualquer mudança recente aplicada na máquina.',
        { command: 'journalctl -xeu nome-do-servico', visual: 'n2-linux-systemd' },
      ),
      boot_critico: r(
        'Falha crítica de inicialização, unidade de sistema ou OOM no boot',
        'A estação apresentou falha em unidade essencial de inicialização (montagem de disco, rede básica, ambiente gráfico) ou o processo foi encerrado por falta crítica de memória/dependência.',
        [
          'Colete a lista completa de systemctl --failed e os erros do boot atual em modo somente leitura (journalctl -b -p err --no-pager | tail -n 40).',
          'Verifique se o incidente começou logo após atualização de kernel/pacotes ou alteração em discos/montagens (/etc/fstab).',
          'Não altere arquivos de boot (GRUB, /etc/fstab ou unidades do systemd) por conta própria — um erro nessas definições pode impedir o próximo boot.',
          'Se o sistema caiu em modo de emergência (emergency mode), priorize preservar dados importantes e acione imediatamente o N2 Linux.',
        ],
        'Após a intervenção técnica autorizada, valide um ciclo de inicialização limpo e confirme 0 unidades em systemctl --failed.',
        'Acione o N2/Infraestrutura Linux com a saída de systemctl --failed, o resumo dos erros do boot atual, a versão do kernel (uname -r) e o histórico de atualizações recentes.',
        { command: 'systemctl --failed', visual: 'n2-linux-systemd' },
      ),
      inativo_desabilitado: r(
        'Serviço parado, desabilitado no boot ou mascarado (inactive/disabled)',
        'A unidade não falhou com erro, mas está desligada no momento, desabilitada para subir no boot ou bloqueada (masked) por política.',
        [
          'Confirme na documentação da imagem corporativa ou com o N2 se esse serviço deve realmente permanecer ativo nesta estação ou se foi desabilitado por segurança.',
          'Consulte o histórico recente com journalctl -xeu nome-do-servico para descobrir quando e por qual motivo o serviço foi parado.',
          'Apenas com autorização explícita e perfil administrativo adequado, inicie ou habilite o serviço seguindo o procedimento padrão (sem modificar o arquivo .service).',
          'Se a unidade estiver "masked", não remova o bloqueio manualmente — confirme antes com Segurança/Infraestrutura.',
        ],
        'Execute systemctl status nome-do-servico e confirme Active: active (running) e a normalização da funcionalidade para o usuário.',
        'Se o serviço não puder ser iniciado por política, estiver masked ou voltar a parar em seguida, encaminhe ao N2 Linux com a saída completa de systemctl status.',
        { command: 'systemctl status nome-do-servico', visual: 'n2-linux-systemd' },
      ),
      ativo_externo: r(
        'Serviço ativo no systemd; investigar rede, porta, permissão ou cliente',
        'O daemon local está rodando normalmente (active running), portanto a causa do incidente está na configuração do cliente, no firewall, na porta de escuta ou nas permissões da conta.',
        [
          'Se for um serviço de rede (como SSH ou CUPS), confira com ss -tulpn em qual endereço e porta ele está escutando (por exemplo, somente 127.0.0.1 vs 0.0.0.0).',
          'Valide se há bloqueio de firewall local (ufw/firewalld) ou se o problema acontece apenas para um usuário específico por falta de permissão/grupo.',
          'Verifique rede, DNS e VPN entre o cliente e o servidor antes de reiniciar qualquer daemon saudável.',
          'Consulte os logs recentes do serviço (journalctl -xeu nome-do-servico) procurando rejeições de autenticação ou recusas de cliente.',
        ],
        'Repita o teste a partir do aplicativo cliente e confirme acesso normal sem erros.',
        'Encaminhe ao N2/Redes informando que o serviço está active (running), anexando o teste do cliente, a porta observada e as mensagens recentes do log.',
        { command: 'systemctl status nome-do-servico', visual: 'n2-linux-systemd' },
      ),
    },
  },
  {
    id: 'linux_permissoes',
    title: 'Permissão negada em arquivos, pastas ou sudo no Linux',
    description:
      'Leitura de permissões rwx (dono, grupo e outros), grupos do usuário e restrições de sudo com segurança.',
    keywords:
      'linux permissao negada permission denied ls id groups sudo chmod chown dono grupo execucao rwx arquivo pasta',
    category: 11,
    icon: 'lock',
    tier: 'N1',
    platform: 'Linux',
    specialty: 'linux',
    danger:
      'Nunca abra permissões totais para todos os usuários nem rode chmod ou chown recursivos em pastas do sistema — isso compromete a segurança e pode inviabilizar o sistema.',
    nodes: {
      start: q(
        'O erro de permissão negada acontece ao usar sudo ou ao acessar um arquivo/pasta comum?',
        [
          'Leia a mensagem exata no terminal: avisos como "is not in the sudoers file" ou "not allowed to execute" indicam restrição de elevação com sudo; já "Permission denied" ao ler, gravar ou rodar um arquivo indica permissão de sistema de arquivos.',
          'Execute id (ou groups) no terminal para verificar o usuário logado (uid), o grupo primário (gid) e os grupos suplementares — como sudo no Ubuntu/Debian ou wheel no RHEL/Fedora.',
        ],
        'Separar falta de privilégio administrativo (sudo) de permissão em arquivo comum evita solicitar acesso privilegiado sem necessidade quando basta corrigir o grupo ou a permissão do arquivo.',
        ['A falha bloqueia o uso de sudo ou o usuário não está no grupo sudo/wheel.', 'sudo_restrito'],
        ['O erro Permission denied ocorre ao abrir, salvar ou executar um arquivo ou pasta.', 'dono_grupo'],
        {
          command: 'id',
          visual: 'n2-linux-cups-perm',
          yesLabel: 'Ao usar sudo',
          noLabel: 'Em arquivo ou pasta',
          learn: {
            purpose:
              'Identifica se o bloqueio é de elevação administrativa (sudoers) ou de controle de acesso sobre arquivos e diretórios.',
            eliminates:
              'Bloqueio explícito de sudoers descarta alteração em arquivos locais; erro em arquivo comum elimina necessidade de permissão de administrador global.',
            riskIfSkipped:
              'Tentar resolver um erro simples de arquivo rodando tudo com sudo cria arquivos pertencentes ao root dentro da pasta do usuário e agrava o problema depois.',
            beginnerTip:
              'Em ambientes corporativos integrados a domínio (como Active Directory via SSSD), os grupos do usuário e as regras de sudo costumam seguir políticas centrais de acesso semelhantes às GPOs.',
            beginnerTerms: ['Active Directory (AD)', 'GPO (Diretiva de Grupo)'],
          },
          example: {
            normal: {
              label: 'Usuário identificado com seus grupos corporativos',
              output:
                'uid=1001(ana.silva) gid=1001(ana.silva) groups=1001(ana.silva),27(sudo),1005(projetos)',
              cue: 'O comando id mostra claramente a conta ativa e todos os grupos de permissão vinculados a ela.',
            },
            abnormal: {
              label: 'Conta sem elevação no sudoers',
              output:
                'uid=1001(ana.silva) gid=1001(ana.silva) groups=1001(ana.silva),1005(projetos)\nana.silva is not in the sudoers file. This incident will be reported.',
              cue: 'A conta não pertence ao grupo sudo/wheel nem tem regra dedicada no sudoers.',
            },
            tip: 'Após incluir um usuário em um novo grupo, é necessário encerrar a sessão e entrar novamente (ou abrir novo login) para que o grupo apareça em id e groups.',
          },
        },
      ),
      dono_grupo: q(
        'O usuário atual é o dono do arquivo/pasta ou pertence ao grupo listado em ls -la?',
        [
          'No diretório afetado, execute ls -la para ler a primeira coluna de permissões (ex.: -rwxr-x--- ou drwxr-x---), a 3ª coluna (dono) e a 4ª coluna (grupo).',
          'Interprete os 9 caracteres após o primeiro símbolo (d = pasta, - = arquivo): os 3 primeiros valem para o dono, os 3 do meio para o grupo e os 3 últimos para outros (r = leitura, w = escrita, x = execução/entrada).',
          'Compare o dono e o grupo exibidos no ls -la com o resultado de id/groups da etapa anterior.',
        ],
        'Cruzar dono e grupo do arquivo com os grupos da conta determina se falta apenas um bit de permissão ao próprio dono ou se o recurso pertence a root ou a outro grupo departamental.',
        ['O usuário é o dono ou faz parte do grupo listado no arquivo/pasta.', 'bit_execucao'],
        ['O item pertence a root ou a outro dono/grupo sem acesso para esta conta.', 'dono_externo'],
        {
          command: 'ls -la',
          visual: 'n2-linux-cups-perm',
          learn: {
            purpose:
              'Mostra quem controla o arquivo ou diretório (dono e grupo) e quais permissões rwx estão atribuídas a cada faixa de acesso.',
            eliminates:
              'Item pertencente a root ou outro grupo elimina ajuste simples pelo próprio usuário; item do próprio usuário concentra a causa nos bits rwx ou em restrições extras.',
            riskIfSkipped:
              'Rodar chmod sem verificar antes quem é o dono do arquivo gera erro "Operation not permitted" ou altera permissões da faixa errada (como "outros").',
            beginnerTip:
              'Um clássico do dia a dia: se alguém rodou um instalador ou editor usando sudo dentro do /home, o arquivo acaba criado com dono "root root", bloqueando edições futuras do usuário comum. Em pastas SMB montadas, o dono também pode refletir opções da montagem.',
            beginnerTerms: ['Active Directory (AD)', 'SMB'],
          },
          example: {
            normal: {
              label: 'Usuário corresponde ao dono ou ao grupo autorizado',
              output:
                '-rw-r----- 1 ana.silva projetos 18432 dez 15 09:10 relatorio.csv\ndrwxr-x--- 2 ana.silva projetos  4096 dez 15 09:00 scripts',
              cue: 'O usuário ana.silva é o dono (3ª coluna) ou integra o grupo projetos (4ª coluna).',
            },
            abnormal: {
              label: 'Arquivo pertencente a root ou grupo restrito',
              output:
                '-rw-r----- 1 root      root     18432 dez 15 09:10 config.json\ndrwxr-x--- 2 root      finance   4096 dez 15 08:30 fechamento',
              cue: 'Dono e grupo são diferentes do usuário e dos grupos retornados pelo comando id.',
            },
            tip: 'Use ls -ld /caminho/da/pasta para inspecionar as permissões da própria pasta em si, e não dos arquivos que estão dentro dela.',
          },
        },
      ),
      bit_execucao: q(
        'Falta o bit de execução (x) para rodar o script/entrar na pasta ou o bit de escrita (w) no arquivo do próprio usuário?',
        [
          'Observe no ls -la o trio de caracteres correspondente ao usuário (os 3 primeiros bits se for o dono, ou os 3 do meio se acessar pelo grupo).',
          'Confirme se o usuário tenta rodar um script (./script.sh) ou entrar em um diretório (cd pasta) que está sem a letra "x", ou salvar alterações em um arquivo que está sem a letra "w".',
        ],
        'No Linux, ler um script (r) não basta para executá-lo sem o bit x, e acessar arquivos dentro de uma pasta exige o bit x no diretório.',
        ['Falta explicitamente o bit x (execução/entrada) ou w (escrita) para o dono/grupo.', 'ajuste_minimo'],
        ['Os bits rwx necessários já estão presentes, mas o sistema continua negando o acesso.', 'acl_selinux'],
        {
          command: 'ls -la',
          visual: 'n2-linux-cups-perm',
          learn: {
            purpose:
              'Confirma se o bloqueio decorre apenas da ausência do bit de execução (x) ou escrita (w) na camada padrão POSIX rwx.',
            eliminates:
              'Bits rwx já presentes eliminam erro básico de chmod e apontam para ACL estendida, SELinux/AppArmor ou partição/compartilhamento montado como somente leitura ou noexec.',
            riskIfSkipped:
              'Alterar permissões repetidamente quando o disco está montado como somente leitura ou sob bloqueio de SELinux/noexec não resolve e pode enfraquecer a segurança dos arquivos.',
            beginnerTip:
              'Em pastas (iniciadas por "d"), o bit "r" permite listar os nomes e o bit "x" permite entrar na pasta e acessar seus arquivos. Já em compartilhamentos SMB ou SSD/pendrive montados com noexec ou ro, o bit x/w sozinho não libera a operação.',
            beginnerTerms: ['SMB', 'SSD'],
          },
          example: {
            normal: {
              label: 'Script do próprio usuário sem bit de execução',
              output:
                '-rw-r--r-- 1 ana.silva projetos 640 dez 15 09:20 coleta.sh\nbash: ./coleta.sh: Permissão negada',
              cue: 'Falta o caractere x no trio do dono (-rw-) para executar o script diretamente.',
            },
            abnormal: {
              label: 'Permissão rwx já existe, mas acesso segue bloqueado',
              output:
                '-rwxr-x---+ 1 ana.silva projetos 640 dez 15 09:20 coleta.sh\nbash: ./coleta.sh: Permissão negada (montagem noexec, ACL ou SELinux)',
              cue: 'O bit x já aparece no trio do dono (ou há sinal + de ACL), indicando restrição em outra camada.',
            },
            tip: 'O sinal "+" no final das permissões (ex.: -rwxr-x---+) indica regras extras de ACL (getfacl), e um ponto "." no RHEL/Fedora indica contexto SELinux ativo.',
          },
        },
      ),
      sudo_restrito: r(
        'Acesso administrativo (sudo) não autorizado para esta conta',
        'A conta corporativa segue o princípio do menor privilégio e não possui permissão no arquivo sudoers (grupos sudo ou wheel) para executar comandos elevados.',
        [
          'Explique ao usuário que não ter acesso sudo na estação padrão é uma medida normal de segurança corporativa para evitar alterações acidentais no sistema.',
          'Nunca compartilhe credenciais administrativas nem adicione o usuário ao grupo sudo/wheel sem aprovação formal registrada em chamado.',
          'Confirme exatamente qual ação precisa ser executada (instalação de software homologado, ajuste de impressora ou diagnóstico de log) para avaliar se existe alternativa sem privilégio elevado.',
          'Se a elevação for realmente necessária para a atividade, direcione a solicitação pelo fluxo oficial de aprovação de acesso ou execute a tarefa autorizada via conta técnica segregada.',
        ],
        'Valide se a atividade do usuário foi concluída pelo fluxo autorizado sem conceder privilégios permanentes indevidos.',
        'Encaminhe ao N2/Segurança informando o login (saída de id), o hostname da estação e a justificativa exata da operação que exigiu elevação.',
        { command: 'id', visual: 'n2-linux-cups-perm' },
      ),
      dono_externo: r(
        'Arquivo ou pasta pertence a outro dono/grupo (ex.: root)',
        'O recurso pertence a outro proprietário (frequentemente root após um comando anterior com sudo) ou a um grupo departamental do qual o usuário ainda não faz parte.',
        [
          'Confirme se o arquivo está dentro da pasta pessoal do usuário (/home/usuario) ou em uma pasta compartilhada/departamental controlada pela TI.',
          'Se for uma pasta de equipe ou sistema, não altere dono nem permissões localmente: solicite a inclusão do usuário no grupo autorizado pelo processo oficial de gestão de acessos.',
          'Se um arquivo pessoal dentro do /home ficou com dono root por acidente, o ajuste pontual com chown deve ser feito apenas no caminho específico após conferência — nunca use chown recursivo em pastas do sistema (/, /etc, /usr, /var).',
          'Lembre o usuário de encerrar e abrir nova sessão após qualquer inclusão de grupo para que a permissão passe a valer.',
        ],
        'Rode ls -la e id após o ajuste aprovado e confirme que o usuário consegue abrir ou salvar o arquivo normalmente.',
        'Encaminhe ao N2/Gestão de Acessos com o caminho completo da pasta/arquivo, a saída de ls -la e a saída de id do usuário.',
        { command: 'ls -la', visual: 'n2-linux-cups-perm' },
      ),
      ajuste_minimo: r(
        'Falta de permissão específica (execução x ou escrita w) no arquivo do usuário',
        'O usuário já é o dono do recurso, mas falta um bit específico (como x em um script homologado ou w em um arquivo próprio somente leitura).',
        [
          'Confirme primeiro que o arquivo ou script é legítimo e aprovado pelo setor antes de torná-lo executável.',
          'Aplique sempre o menor privilégio necessário com chmod pontual: por exemplo, adicionar execução apenas para o dono (chmod u+x arquivo.sh) ou escrita apenas para o dono (chmod u+w arquivo.txt).',
          'Nunca libere leitura, escrita e execução para "outros" (todos os usuários) nem aplique chmod recursivo em pastas inteiras sem revisão criteriosa — isso cria vulnerabilidades e pode quebrar chaves SSH.',
          'Se o problema for apenas uma pasta pai bloqueada, valide também a permissão da pasta com ls -ld antes de alterar subarquivos.',
        ],
        'Execute ls -la confirmando o novo bit aplicado apenas à faixa necessária e valide a execução ou edição do arquivo pelo usuário.',
        'Se o sistema recusar o chmod ou o erro voltar após sincronização/script corporativo, acione o N2 com o caminho do arquivo e a saída de ls -la.',
        { command: 'ls -la', visual: 'n2-linux-cups-perm' },
      ),
      acl_selinux: r(
        'Restrição além de rwx: ACL estendida, SELinux/AppArmor ou montagem somente leitura',
        'As permissões tradicionais de dono/grupo/outros parecem suficientes, indicando bloqueio por ACL (+), política MAC (SELinux no RHEL/Fedora ou AppArmor no Ubuntu), atributo imutável ou montagem ro/noexec.',
        [
          'Observe se o ls -la exibe "+" ao final das permissões (consulte as regras extras em modo somente leitura com getfacl arquivo) e confira se há pasta acima no caminho sem permissão de travessia (x).',
          'Verifique com df -h e mount se a partição, pendrive ou pasta de rede onde o arquivo está salvo foi montada como somente leitura (ro) ou sem permissão de execução (noexec).',
          'Em RHEL/Fedora, suspeite de contexto SELinux (ls -Z) quando um serviço ou script falha mesmo com rwx correto — nunca desabilite o SELinux globalmente para contornar o erro.',
          'Em Ubuntu/Debian, verifique nos logs do sistema se o AppArmor registrou bloqueio para aquele aplicativo.',
        ],
        'Após a correção da ACL, opção de montagem ou contexto de segurança pelo N2, repita o acesso ao arquivo e confirme ausência de erro.',
        'Escale ao N2 Linux enviando o caminho completo, a saída de ls -la, a saída de id e, quando aplicável, a linha de montagem ou aviso de SELinux/AppArmor nos logs.',
        { command: 'ls -la', visual: 'n2-linux-cups-perm' },
      ),
    },
  },
  {
    id: 'linux_pacotes',
    title: 'Erro ao instalar ou atualizar pacotes (apt / dnf)',
    description:
      'Diagnóstico de trava dpkg/apt em uso, erro de repositório, cache, DNS ou proxy no Ubuntu/Debian e RHEL/Fedora.',
    keywords:
      'linux pacotes apt dpkg dnf yum lock trava repositorio cache proxy atualizar instalar erro ubuntu debian fedora rhel',
    category: 11,
    icon: 'settings',
    tier: 'N2',
    platform: 'Linux',
    specialty: 'linux',
    danger:
      'Nunca remova arquivos de lock do dpkg/apt manualmente enquanto um processo de atualização estiver rodando em segundo plano — isso pode corromper o banco de pacotes.',
    nodes: {
      start: q(
        'A mensagem de erro informa trava (lock) de pacote em uso por outro processo?',
        [
          'Leia o erro exibido pelo gerenciador de pacotes (apt/dpkg no Ubuntu/Debian ou dnf no RHEL/Fedora): procure frases como "Could not get lock /var/lib/dpkg/lock-frontend", "Unable to acquire the dpkg frontend lock" ou "Waiting for process with pid ...".',
          'Verifique se existe atualização automática em segundo plano (como unattended-upgrades, packagekitd ou dnf-makecache) rodando no sistema antes de tentar qualquer comando novamente.',
        ],
        'Identificar uma atualização automática segurando o lock evita interromper o processo na força e corromper a base de pacotes do sistema.',
        ['Erro cita arquivo de lock ocupado ou outro processo de atualização em andamento.', 'trava_lock'],
        ['Não há erro de lock; a falha ocorre ao baixar metadados, conectar ou resolver dependências.', 'repositorio_rede'],
        {
          command: 'apt update',
          visual: 'n2-linux-cups-perm',
          learn: {
            purpose:
              'Confirma se o gerenciador de pacotes está apenas ocupado por uma rotina automática em segundo plano ou se enfrenta erro de repositório/dependência.',
            eliminates:
              'Erro de lock em uso descarta falha de rede, proxy ou repositório corrompido — trata-se de concorrência temporária entre processos.',
            riskIfSkipped:
              'Forçar a remoção de arquivos de lock ou encerrar o dpkg no meio de uma escrita pode deixar bibliotecas pela metade e quebrar o sistema inteiro.',
            beginnerTip:
              'No Ubuntu desktop corporativo, o serviço unattended-upgrades e a loja gráfica (PackageKit) costumam checar atualizações logo após o login, segurando o lock do apt/dpkg por alguns minutos.',
            beginnerTerms: ['Proxy', 'DNS'],
          },
          example: {
            normal: {
              label: 'Sem trava de lock (consulta de índices livre)',
              output:
                'Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease\nReading package lists... Done\nAll packages are up to date.',
              cue: 'O gerenciador acessa a base de pacotes normalmente sem mensagem de arquivo bloqueado.',
            },
            abnormal: {
              label: 'Trava dpkg/apt ocupada por processo em segundo plano',
              output:
                'Waiting for cache lock: Could not get lock /var/lib/dpkg/lock-frontend. It is held by process 2140 (unattended-upgr)',
              cue: 'A saída indica explicitamente o arquivo de lock e o PID do processo que está atualizando no momento.',
            },
            tip: 'Aguarde alguns minutos enquanto o PID informado conclui; você pode acompanhar o estado da máquina sem interferir usando uptime ou ps no modo somente leitura.',
          },
        },
      ),
      repositorio_rede: q(
        'O erro acontece ao atualizar índices (apt update / dnf check-update) com falha de conexão, DNS, proxy ou certificado?',
        [
          'Em Ubuntu/Debian execute apt update (ou sudo apt update se autorizado); em RHEL/Fedora execute dnf check-update para consultar os repositórios sem instalar alterações.',
          'Observe se retornam falhas como "Temporary failure resolving", "Could not connect", HTTP 407 (Proxy), 403/404 no repositório, erro de chave GPG ou falha de certificado TLS.',
        ],
        'Testar apenas a atualização de índices separa bloqueio de rede, DNS, proxy ou espelho corporativo fora do ar de erro local de espaço ou dependência.',
        ['Falha de conexão, DNS, proxy (407), certificado ou repositório inacessível.', 'rede_proxy_repo'],
        ['Índices atualizam normalmente, mas a instalação falha por dependência, pacote interrompido ou falta de espaço.', 'dependencia_espaco'],
        {
          command: 'dnf check-update',
          visual: 'n2-linux-cups-perm',
          yesLabel: 'Erro de rede / proxy / repo',
          noLabel: 'Dependência / pacote / espaço',
          learn: {
            purpose:
              'Valida a comunicação de somente leitura com os repositórios configurados no Ubuntu/Debian (apt) ou RHEL/Fedora (dnf).',
            eliminates:
              'Índices atualizados sem erro eliminam rede, DNS e proxy como culpados e concentram a análise em espaço em disco ou conflito de pacotes.',
            riskIfSkipped:
              'Tentar corrigir dependências localmente quando o repositório corporativo está bloqueado pelo proxy ou fora da VPN gera erros confusos de pacote não encontrado.',
            beginnerTip:
              'Mesmo quando o navegador acessa a internet pelo proxy da empresa, o apt e o dnf não herdam automaticamente a configuração gráfica do navegador — eles dependem de arquivos próprios de proxy ou variáveis do ambiente.',
            beginnerTerms: ['DNS', 'Proxy', 'VPN'],
          },
          example: {
            normal: {
              label: 'Repositórios consultados com sucesso',
              output:
                'Last metadata expiration check: 0:01:45 ago on Tue 15 Dec 2026.\n(lista de pacotes disponíveis ou retorno limpo sem erros)',
              cue: 'Metadados baixados e validados sem erros de DNS, HTTP ou certificado.',
            },
            abnormal: {
              label: 'Falha de rede, DNS ou proxy ao consultar repositório',
              output:
                'Errors during downloading metadata for repository "appstream":\n- Curl error (6): Couldn\'t resolve host name / HTTP 407 Proxy Authentication Required',
              cue: 'Mensagens de resolução DNS, conexão recusada, erro 407 de proxy ou certificado inválido.',
            },
            tip: 'Em erros de certificado (Certificate verification failed) ou assinatura inválida no repositório, cheque também se a data e hora da estação estão certas.',
          },
        },
      ),
      dependencia_espaco: q(
        'As partições /, /var e /boot ainda têm espaço livre suficiente no df -h?',
        [
          'Execute df -h no terminal e verifique as colunas Avail e Use% principalmente em /, /var (onde ficam os caches de pacotes do apt e dnf) e /boot (onde ficam armazenados os kernels).',
          'Confira se o erro anterior citou "No space left on device", "dpkg was interrupted" ou conflito de versão/dependência não satisfeita.',
        ],
        'Falta de espaço em /var ou /boot interrompe atualizações de pacotes e kernels pela metade; checar antes evita tentar reparos em um disco sem espaço.',
        ['Espaço livre suficiente em /, /var e /boot; o erro é de dependência ou pacote interrompido.', 'pacote_quebrado'],
        ['Partição /, /var ou /boot está cheia (acima de 95% ou sem espaço disponível).', 'sem_espaco_pkg'],
        {
          command: 'df -h',
          visual: 'n2-linux-systemd',
          learn: {
            purpose:
              'Verifica se há espaço disponível nas partições usadas para baixar, descompactar e gravar pacotes e imagens de kernel.',
            eliminates:
              'Partições com folga descartam falta de armazenamento e confirmam conflito de dependências, PPA/repositório de terceiros ou transação interrompida.',
            riskIfSkipped:
              'Executar comandos de reparo de pacotes com /boot ou /var a 100% faz o processo falhar novamente no meio da gravação do initramfs.',
            beginnerTip:
              'Muitas estações Linux possuem uma partição /boot separada e pequena (500 MB a 1 GB). Mesmo com centenas de GB livres no SSD em /, o /boot pode lotar por acúmulo de kernels antigos.',
            beginnerTerms: ['SSD'],
          },
          example: {
            normal: {
              label: 'Partições /, /var e /boot com folga para atualização',
              output:
                'Filesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p2  220G   90G  119G  44% /\n/dev/nvme0n1p1  974M  310M  597M  35% /boot',
              cue: 'Espaço livre confortável tanto na raiz quanto em /boot e /var.',
            },
            abnormal: {
              label: 'Partição /boot ou /var sem espaço disponível',
              output:
                'Filesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p1  974M  918M     0 100% /boot',
              cue: 'Coluna Avail zerada ou Use% acima de 95% impedindo concluir o download ou a geração do kernel.',
            },
            tip: 'Nunca apague arquivos manualmente dentro de /boot — a remoção de kernels antigos deve ser feita sempre pelo gerenciador de pacotes homologado pelo N2.',
          },
        },
      ),
      trava_lock: r(
        'Gerenciador de pacotes travado por atualização em segundo plano',
        'Outro processo legítimo de atualização (como unattended-upgrades, PackageKit ou dnf-makecache) está usando a base de pacotes no momento e manteve o arquivo de lock ativo.',
        [
          'Aguarde de 3 a 5 minutos para que a atualização automática conclua de forma limpa e libere o lock sozinha.',
          'Verifique de forma somente leitura se o PID informado na mensagem ainda está ativo (ps -fp <PID>) ou se o consumo de carga está diminuindo em uptime.',
          'Não exclua arquivos de lock em /var/lib/dpkg/ nem /var/lib/apt/lists/ na força — isso pode corromper o registro de pacotes instalados.',
          'Se o mesmo PID ficar travado por tempo prolongado (por exemplo, após queda de rede no meio de uma atualização), agende com o usuário o encaminhamento ao N2 Linux.',
        ],
        'Após alguns minutos, execute novamente apt update ou dnf check-update e confirme que a mensagem de lock desapareceu.',
        'Se a trava persistir mesmo após aguardar e confirmar que não há progresso no processo, acione o N2 Linux informando o PID, o nome do processo e o horário inicial da trava.',
        { command: 'uptime', visual: 'n2-linux-systemd' },
      ),
      rede_proxy_repo: r(
        'Falha de rede, DNS, proxy ou repositório corporativo inacessível',
        'O gerenciador de pacotes não conseguiu alcançar ou autenticar nos servidores de repositório devido a DNS, falta de VPN, proxy não configurado para apt/dnf ou espelho desativado.',
        [
          'Confirme conectividade de rede, VPN corporativa e DNS da estação executando resolvectl status e validando se outros serviços de rede respondem.',
          'Se a rede usa proxy obrigatório, verifique com o N2 o padrão corporativo de configuração para /etc/apt/apt.conf.d/ (Ubuntu/Debian) ou /etc/dnf/dnf.conf (RHEL/Fedora), sem gravar senhas pessoais em texto plano fora da política.',
          'Em erros de certificado ou assinatura expirada, confira a data e a hora da máquina (timedatectl) e verifique se a URL do repositório interno/espelho ainda está ativa.',
          'Anote a URL exata do repositório que retornou erro 403/404/407 ou timeout (muitas vezes é um repositório de terceiro/PPA obsoleto).',
        ],
        'Reexecute apt update (Ubuntu/Debian) ou dnf check-update (RHEL/Fedora) e confirme atualização limpa dos metadados.',
        'Encaminhe ao N2/Redes enviando a saída de erro do apt/dnf, a URL exata do repositório afetado e a saída de resolvectl status.',
        { command: 'resolvectl status', visual: 'n2-linux-network' },
      ),
      sem_espaco_pkg: r(
        'Partição /, /var ou /boot sem espaço para baixar ou instalar pacotes',
        'A falta de espaço livre na partição de cache (/var), na raiz (/) ou na partição de inicialização (/boot) impediu o download ou a gravação da atualização.',
        [
          'Registre a saída de df -h destacando exatamente qual partição atingiu o limite (/, /var ou /boot).',
          'Inspecione de forma somente leitura o tamanho dos diretórios em /var (ex.: cache de pacotes e logs) com du -sh sem apagar arquivos de sistema manualmente.',
          'Acione o N2 Linux para executar a limpeza segura do cache do gerenciador (apt clean / dnf clean all) ou a remoção controlada de kernels antigos, preservando sempre o kernel em execução.',
          'Somente após liberar espaço com segurança, retome a atualização pendente.',
        ],
        'Execute df -h confirmando espaço livre seguro nas partições críticas e valide novamente apt update / dnf check-update.',
        'Escale ao N2 Linux com a saída de df -h, a versão do kernel em uso (uname -r) e a mensagem completa do erro de pacote.',
        { command: 'df -h', visual: 'n2-linux-systemd' },
      ),
      pacote_quebrado: r(
        'Dependências quebradas, repositório de terceiros ou instalação interrompida',
        'Uma instalação anterior foi interrompida ou existe conflito de versões entre os repositórios oficiais e pacotes/PPAs externos.',
        [
          'Anote o nome exato dos pacotes listados na mensagem de conflito (ex.: "unmet dependencies", "held broken packages" ou "conflicting requests").',
          'Verifique se há repositórios externos não homologados em /etc/apt/sources.list.d/ ou /etc/yum.repos.d/ que possam estar causando conflito de versão.',
          'Não aceite sugestões automáticas de remoção em massa de pacotes do ambiente gráfico sem revisão do N2 — leia sempre o resumo do que será removido antes de confirmar qualquer ação.',
          'Encaminhe ao N2 Linux para avaliar reparo controlado da transação (como dpkg --configure -a / apt -f install ou dnf check) em janela segura.',
        ],
        'Após o saneamento pelo N2, valide que apt update ou dnf check-update e a instalação do pacote homologado concluem sem alertas de dependência.',
        'Acione o N2 Linux anexando a mensagem integral de erro de dependência, o nome do pacote desejado e a listagem dos repositórios configurados na estação.',
        { command: 'apt update', visual: 'n2-linux-cups-perm' },
      ),
    },
  },
  {
    id: 'linux_disco',
    title: 'Disco cheio, pendrive ou pasta de rede SMB/NFS no Linux',
    description:
      'Checagem de espaço livre, esgotamento de inodes, discos externos e montagem segura de compartilhamentos SMB/NFS.',
    keywords:
      'linux disco cheio espaco inodes df du lsblk pendrive usb montar mount smb cifs nfs pasta rede compartilhamento',
    category: 11,
    icon: 'harddrive',
    tier: 'N2',
    platform: 'Linux',
    specialty: 'linux',
    danger:
      'Nunca desconecte pendrives ou HDs externos sem desmontar com segurança antes, e nunca apague arquivos de sistema ou do usuário sem backup e autorização.',
    nodes: {
      start: q(
        'O problema é falta de espaço no disco local ou acesso a pendrive/pasta de rede (SMB/NFS)?',
        [
          'Execute df -h no terminal para visualizar o espaço utilizado (Use%) e os pontos de montagem ativos de discos locais e compartilhamentos.',
          'Confirme se o sintoma é erro "No space left on device" no armazenamento interno ou dificuldade para enxergar/montar um pendrive USB ou compartilhamento de rede SMB/NFS.',
        ],
        'Separar lotação do disco local de falha de montagem externa (USB ou SMB/NFS) direciona imediatamente para os comandos e verificações adequados.',
        ['Erro de disco cheio ou partição interna quase sem espaço livre.', 'inodes'],
        ['Pendrive/HD externo não abre ou pasta de rede SMB/NFS não monta.', 'midia_ou_rede'],
        {
          command: 'df -h',
          visual: 'hw-storage-drives',
          yesLabel: 'Disco local cheio',
          noLabel: 'Pendrive ou pasta de rede',
          learn: {
            purpose:
              'Diferencia falhas de capacidade no sistema de arquivos local de problemas de detecção/montagem em mídias removíveis ou compartilhamentos de rede.',
            eliminates:
              'Foco em disco local elimina testes de USB e SMB; foco em mídia/rede descarta análise de limpeza da partição raiz.',
            riskIfSkipped:
              'Tentar limpar arquivos locais quando o erro de espaço ou gravação ocorre em um compartilhamento de rede montado (SMB/NFS) não resolve o chamado e pode remover dados úteis à toa.',
            beginnerTip:
              'No Linux não existem letras de unidade como C: ou Z:. Tudo aparece como pastas dentro da raiz (/): pendrives costumam montar em /media/usuario/... e pastas SMB/NFS em /mnt/... ou via gerenciador de arquivos.',
            beginnerTerms: ['SSD', 'SMB'],
          },
          example: {
            normal: {
              label: 'Disco local saudável e compartilhamento montado',
              output:
                'Filesystem          Size  Used Avail Use% Mounted on\n/dev/nvme0n1p2      234G   96G  127G  44% /\n//srv-arq/projetos  2.0T  1.1T  900G  55% /mnt/projetos',
              cue: 'Partição raiz com folga e compartilhamento de rede listado com seu ponto de montagem.',
            },
            abnormal: {
              label: 'Partição local em 100% ou montagem ausente',
              output:
                'Filesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p2  234G  222G     0 100% /\n(compartilhamento SMB/NFS ou pendrive não listado)',
              cue: 'Use% em 100% com Avail zerado, ou ausência do pendrive/pasta de rede esperada na tabela.',
            },
            tip: 'Use df -hT quando quiser ver também a coluna Type (ext4, xfs, cifs/smb, nfs, vfat) para identificar na hora o tipo de cada volume montado.',
          },
        },
      ),
      inodes: q(
        'O comando df -h ainda mostra espaço em GB livre, mas df -i indica 100% de inodes usados?',
        [
          'Execute df -i no terminal e leia a coluna IUse% (percentual de inodes utilizados) na mesma partição onde ocorre o erro de gravação.',
          'Compare df -h com df -i: se ainda há gigabytes livres em df -h mas IUse% está em 100% (IFree = 0), o disco esgotou os registros de arquivos por acúmulo de milhares de arquivos minúsculos.',
        ],
        'Checar inodes revela o cenário clássico em que o Linux acusa falta de espaço mesmo com muitos gigabytes livres no disco.',
        ['df -i mostra IUse% próximo ou igual a 100% com espaço em GB ainda disponível.', 'inodes_cheios'],
        ['O espaço real em GB está esgotado no df -h e os inodes estão dentro do normal.', 'espaco_cheio'],
        {
          command: 'df -i',
          visual: 'n2-linux-systemd',
          learn: {
            purpose:
              'Verifica se o esgotamento do sistema de arquivos é por volume de dados (bytes) ou por quantidade máxima de arquivos/pastas (inodes).',
            eliminates:
              'Inodes normais eliminam excesso de arquivos minúsculos e confirmam que é preciso localizar arquivos ou diretórios grandes com du -sh.',
            riskIfSkipped:
              'Procurar arquivos gigantes com du -sh quando o problema é 100% de inodes faz o técnico não encontrar o culpado, já que milhões de arquivos vazios ocupam poucos megabytes.',
            beginnerTip:
              'Pense no inode como a ficha cadastral de cada arquivo no SSD/HD: mesmo que a estante ainda tenha espaço livre (GB), se acabarem as fichas (inodes), o sistema não consegue criar nenhum arquivo novo.',
            beginnerTerms: ['SSD', 'SMART'],
          },
          example: {
            normal: {
              label: 'Uso de inodes confortável',
              output:
                'Filesystem       Inodes  IUsed    IFree IUse% Mounted on\n/dev/nvme0n1p2 15597568 412380 15185188    3% /',
              cue: 'IUse% baixo e milhões de inodes disponíveis em IFree.',
            },
            abnormal: {
              label: 'Inodes esgotados (IUse% em 100%)',
              output:
                'Filesystem       Inodes   IUsed IFree IUse% Mounted on\n/dev/nvme0n1p2 15597568 15597568     0  100% /',
              cue: 'IFree zerado e IUse% em 100%, impedindo criar novos arquivos mesmo havendo GB livres em df -h.',
            },
            tip: 'Filas de e-mail locais, caches de sessão ou scripts gravando milhares de arquivos temporários em /tmp ou /var costumam ser os principais causadores de esgotamento de inodes.',
          },
        },
      ),
      midia_ou_rede: q(
        'Para pendrive ou HD externo, o dispositivo aparece listado no comando lsblk -f?',
        [
          'Se o problema for pendrive ou HD externo, conecte-o diretamente a uma porta USB da estação (sem hub) e execute lsblk -f para ver nome do bloco (sdb1, sdc1), sistema de arquivos (FSTYPE) e ponto de montagem (MOUNTPOINTS).',
          'Se o chamado for sobre compartilhamento de rede SMB/NFS — ou se o pendrive nem sequer aparecer na saída de lsblk -f — selecione Não para seguir a trilha correspondente.',
        ],
        'O lsblk -f confirma se o kernel reconheceu o dispositivo de bloco USB e qual formato ele usa, separando montagem local de falha física ou compartilhamento de rede SMB/NFS.',
        ['Dispositivo USB aparece no lsblk -f, mas sem ponto de montagem ou como somente leitura.', 'usb_montagem'],
        ['É compartilhamento SMB/NFS com falha ou mídia USB não detectada no lsblk -f.', 'smb_nfs_ou_fisico'],
        {
          command: 'lsblk -f',
          visual: 'hw-storage-drives',
          learn: {
            purpose:
              'Lista todos os discos e partições reconhecidos pelo kernel Linux junto do formato de arquivo (ext4, vfat, exfat, ntfs) e do ponto de montagem atual.',
            eliminates:
              'Dispositivo visível no lsblk -f elimina falha elétrica da porta USB e direciona para formato/política de montagem; ausência na lista aponta porta/cabo, bloqueio USB ou foco em pasta de rede SMB/NFS.',
            riskIfSkipped:
              'Tentar montar manualmente um dispositivo sem checar o nome real e o FSTYPE no lsblk -f gera erros de montagem e risco de apontar para a partição errada.',
            beginnerTip:
              'Em ambientes mistos Windows + Linux, pendrives formatados em NTFS ou exFAT são muito comuns. Se um disco NTFS foi retirado de um Windows com Inicialização Rápida ativa, o Linux costuma montá-lo apenas para leitura para proteger os dados.',
            beginnerTerms: ['SMB', 'Driver'],
          },
          example: {
            normal: {
              label: 'Pendrive detectado e montado normalmente',
              output:
                'NAME   FSTYPE LABEL    MOUNTPOINTS\nsdb\n└─sdb1 exfat  PROJETOS /media/ana/PROJETOS',
              cue: 'Partição exibida com FSTYPE reconhecido e caminho preenchido em MOUNTPOINTS.',
            },
            abnormal: {
              label: 'Mídia sem ponto de montagem ou ausente da lista',
              output:
                'NAME   FSTYPE LABEL    MOUNTPOINTS\nsdb\n└─sdb1 ntfs   BACKUP   (vazio)',
              cue: 'Dispositivo listado sem MOUNTPOINTS (ou totalmente ausente se o hardware/porta USB não respondeu).',
            },
            tip: 'Nunca confie apenas no nome sdb1 entre uma reconexão e outra — a letra pode mudar se outro dispositivo USB for plugado antes.',
          },
        },
      ),
      espaco_cheio: r(
        'Partição local lotada por arquivos ou logs volumosos',
        'O espaço real em disco acabou devido ao acúmulo de logs, caches de aplicativos/contêineres, downloads ou arquivos grandes em diretórios do sistema ou do usuário.',
        [
          'Use du -sh /* (ou du -sh na pasta específica como /home/usuario/* ou /var/*) em modo somente leitura para descobrir exatamente quais diretórios concentram o maior consumo.',
          'Diferencie arquivos do usuário (Downloads, vídeos, máquinas virtuais) de áreas administrativas (/var/log, /var/lib/docker, caches de pacotes).',
          'Valide sempre com o usuário antes de excluir ou mover arquivos pessoais, e nunca apague arquivos de sistema manualmente — para logs do systemd ou caches do sistema, acione o N2 para limpeza controlada.',
          'Após liberar espaço, acompanhe se o consumo não volta a crescer rapidamente por algum processo gerando logs em loop.',
        ],
        'Execute df -h confirmando que o uso caiu para uma margem segura (abaixo de 80%) e que os aplicativos voltaram a gravar normalmente.',
        'Se o consumo estiver concentrado em pastas administrativas (/var, /usr, contêineres) ou crescer novamente em minutos, encaminhe ao N2 Linux com as saídas de df -h e du -sh.',
        { command: 'du -sh /*', visual: 'n2-linux-systemd' },
      ),
      inodes_cheios: r(
        'Esgotamento de inodes (milhares de arquivos pequenos)',
        'A partição ainda possui espaço em gigabytes, mas atingiu o limite máximo de arquivos e diretórios (inodes), bloqueando qualquer nova gravação.',
        [
          'Registre a saída de df -i e df -h destacando qual partição bateu 100% em IUse% com espaço livre em GB.',
          'Evite apagar pastas no escuro: solicite ao N2 Linux a contagem segura de arquivos por subdiretório (geralmente concentrados em /var/spool, /tmp, caches de navegador ou pastas de log sem rotação).',
          'Além de limpar o diretório acumulado com autorização, é fundamental corrigir a rotina ou serviço que criou milhares de arquivos pequenos para evitar reincidência.',
          'Confirme se nenhum serviço essencial falhou enquanto o sistema esteve sem inodes (checando systemctl --failed após a liberação).',
        ],
        'Rode df -i após o saneamento e confirme queda expressiva em IUse% e retorno da criação normal de arquivos.',
        'Acione o N2 Linux imediatamente com as saídas de df -i e df -h e o relato de serviços ou scripts que rodam nessa estação.',
        { command: 'df -i', visual: 'n2-linux-systemd' },
      ),
      usb_montagem: r(
        'Pendrive ou HD externo detectado, mas sem montagem ou formato restrito',
        'O hardware USB foi reconhecido pelo kernel no lsblk -f, porém bloqueado por política corporativa de mídia removível, falta de suporte ao sistema de arquivos ou volume NTFS marcado como inconsistente.',
        [
          'Confirme primeiro se a política de segurança da empresa permite o uso de pendrives/HDs externos nessa estação (controles DLP ou regras udev costumam bloquear montagem USB intencionalmente).',
          'Confira o FSTYPE exibido em lsblk -f: formatos exfat ou ntfs podem exigir pacotes de suporte homologados (exfatprogs / ntfs-3g) instalados pelo N2.',
          'Se o volume NTFS montar apenas como somente leitura, explique que o Windows provavelmente hibernou com a mídia conectada — o ideal é ejetá-la de forma limpa no Windows em vez de forçar gravação no Linux.',
          'Sempre utilize a opção "Ejetar" / "Desmontar com segurança" antes de retirar o dispositivo da porta USB para evitar corrupção de arquivos.',
        ],
        'Confirme no lsblk -f que o dispositivo aparece com MOUNTPOINTS preenchido e permite leitura/gravação conforme política.',
        'Encaminhe ao N2/Segurança informando a saída de lsblk -f, o modelo da mídia e a justificativa operacional caso haja bloqueio corporativo ou falta de pacote de suporte.',
        { command: 'lsblk -f', visual: 'hw-storage-drives' },
      ),
      smb_nfs_ou_fisico: r(
        'Falha em compartilhamento de rede SMB/NFS ou mídia USB não reconhecida',
        'A pasta de rede corporativa (SMB/CIFS ou NFS) não conseguiu conectar por rede, DNS, credenciais ou pacote cliente ausente — ou, no caso de USB, a mídia não foi detectada eletricamente pela estação.',
        [
          'Para compartilhamentos SMB/NFS: valide antes se a rede, a VPN e o DNS alcançam o servidor de arquivos e confirme o caminho oficial do compartilhamento com a TI.',
          'Verifique se os pacotes clientes necessários estão instalados (cifs-utils para SMB ou nfs-common/nfs-utils para NFS) e prefira montar pelo gerenciador de arquivos corporativo ou por montagem segura aprovada — nunca salve senhas em texto plano dentro de /etc/fstab (use arquivo de credenciais restrito ou Kerberos).',
          'Para pendrive ou HD externo que não apareceu em lsblk -f: teste em outra porta USB direta do equipamento e confirme se o dispositivo funciona em outra estação autorizada.',
          'Se a montagem SMB falhar com erro de permissão ou versão de protocolo, anote a mensagem exata (ex.: Permission denied, Host is down ou mount error) para o N2.',
        ],
        'Execute df -h (ou abra a pasta no gerenciador de arquivos) e confirme que o compartilhamento SMB/NFS ou mídia externa abre e lista arquivos normalmente.',
        'Encaminhe ao N2/Redes informando o caminho do compartilhamento SMB/NFS (ou o resultado do teste físico USB), a mensagem de erro exata e a saída de df -h.',
        { command: 'df -h', visual: 'n2-linux-systemd' },
      ),
    },
  },
  {
    id: 'linux_impressao',
    title: 'Impressora não imprime no Linux (CUPS)',
    description:
      'Verificação do serviço CUPS, filas paradas, URI IPP/socket e administração local em localhost:631.',
    keywords:
      'linux impressora imprimir cups lpstat lpq fila parada pausada ipp socket localhost 631 spooler ubuntu debian fedora',
    category: 11,
    icon: 'printer',
    tier: 'N1',
    platform: 'Linux',
    specialty: 'linux',
    nodes: {
      start: q(
        'O serviço CUPS (gerenciador de impressão do Linux) está ativo e em execução?',
        [
          'Abra o terminal e execute systemctl status cups para verificar se o serviço CUPS (equivalente ao Spooler de impressão do Windows) aparece como "active (running)".',
          'Anote se o serviço estiver "inactive (dead)", "failed" ou ausente antes de tentar imprimir novamente.',
        ],
        'Sem o daemon CUPS em execução, nenhuma fila processa documentos e a interface administrativa local http://localhost:631 fica indisponível.',
        ['CUPS está active (running) sem erros críticos.', 'fila'],
        ['CUPS está inactive (dead), failed ou não instalado.', 'cups_parado'],
        {
          command: 'systemctl status cups',
          visual: 'n2-linux-cups-perm',
          learn: {
            purpose:
              'Confirma que o serviço central de filas de impressão do Linux (CUPS) está rodando na estação.',
            eliminates:
              'CUPS ativo elimina parada do gerenciador local de impressão e direciona a análise para filas pausadas, conectividade de rede ou driver/PPD.',
            riskIfSkipped:
              'Reinstalar impressoras ou mexer em cabos enquanto o serviço CUPS está parado gera erro de conexão com o servidor de impressão local e atrasa a solução.',
            beginnerTip:
              'O CUPS (Common UNIX Printing System) faz no Linux o mesmo papel do Spooler no Windows e ainda oferece uma página web local de diagnóstico acessível em http://localhost:631 no navegador.',
            beginnerTerms: ['Spooler', 'Driver'],
          },
          example: {
            normal: {
              label: 'Serviço CUPS em execução normal',
              output:
                '● cups.service - CUPS Scheduler\n     Loaded: loaded (/lib/systemd/system/cups.service; enabled)\n     Active: active (running) since Tue 2026-12-15 08:01:22 -03',
              cue: 'Active: active (running) confirma que o motor de impressão local está operante.',
            },
            abnormal: {
              label: 'Serviço CUPS parado ou em falha',
              output:
                '× cups.service - CUPS Scheduler\n     Active: failed (Result: exit-code)\n(ou Active: inactive (dead))',
              cue: 'Estado inactive ou failed impede qualquer envio de impressão e derruba localhost:631.',
            },
            tip: 'Em algumas distribuições, o CUPS pode ser ativado sob demanda por cups.socket; ainda assim, se localhost:631 não responder ou o serviço acusar failed, siga pela trilha de serviço parado.',
          },
        },
      ),
      fila: q(
        'O comando lpstat -p -d mostra a impressora habilitada (idle/enabled) e sem fila pausada?',
        [
          'Execute lpstat -p -d no terminal para listar as impressoras cadastradas, conferir se o status está "is idle. enabled" (pronta) ou "disabled" (pausada) e checar qual é a impressora padrão.',
          'Verifique também trabalhos pendentes com lpstat -o ou abrindo http://localhost:631/jobs/ no navegador local, e olhe o painel físico da impressora para descartar falta de papel, toner ou tampa aberta.',
        ],
        'No CUPS, uma queda breve de rede ou falta de papel frequentemente deixa a fila em estado disabled (pausada), represando todas as impressões seguintes mesmo após a impressora voltar.',
        ['Impressora aparece enabled/idle e sem fila travada localmente.', 'conexao_uri'],
        ['Impressora está disabled (pausada), ausente ou com trabalhos presos na fila.', 'fila_parada'],
        {
          command: 'lpstat -p -d',
          visual: 'n2-linux-cups-perm',
          learn: {
            purpose:
              'Inspeciona o estado operacional de cada fila cadastrada no CUPS e identifica se a impressora padrão está correta e habilitada.',
            eliminates:
              'Fila enabled/idle elimina pausa local no CUPS e falta de impressora padrão, apontando a investigação para alcance de rede, URI ou filtro/PPD.',
            riskIfSkipped:
              'Reenviar o documento várias vezes com a fila em estado disabled apenas empilha dezenas de cópias que sairão todas de uma vez quando a fila for reativada.',
            beginnerTip:
              'No lpstat -p -d, a palavra "enabled" significa que a fila aceita e despacha impressões; já "disabled" (ou "Paused") indica que o CUPS pausou a fila após um erro anterior.',
            beginnerTerms: ['Spooler', 'LAN'],
          },
          example: {
            normal: {
              label: 'Fila habilitada e impressora padrão definida',
              output:
                'printer HP_Financeiro is idle.  enabled since Tue 15 Dec 2026 08:15:00 -03\nsystem default destination: HP_Financeiro',
              cue: 'Status "is idle. enabled" e destino padrão apontando para a impressora correta do setor.',
            },
            abnormal: {
              label: 'Fila pausada (disabled) ou sem impressoras cadastradas',
              output:
                'printer HP_Financeiro disabled since Tue 15 Dec 2026 09:04:12 -03 -\n\tUnable to locate printer "hp-fin.local".\nno system default destination',
              cue: 'Fila marcada como disabled com motivo de erro ou nenhuma impressora configurada.',
            },
            tip: 'Ao olhar http://localhost:631/printers/, o CUPS exibe logo abaixo do nome da impressora a última mensagem de erro detalhada do trabalho.',
          },
        },
      ),
      conexao_uri: q(
        'A estação alcança o IP da impressora pelo ping e o URI (IPP/socket) confere com o padrão?',
        [
          'Rode lpstat -v (ou acesse http://localhost:631/printers/ no navegador) para conferir o URI configurado na fila — por exemplo, ipp://10.20.8.50/ipp/print, socket://10.20.8.50:9100 ou usb://...',
          'Para impressoras de rede, execute ping -c 4 <IP_da_impressora> (trocando 192.168.1.1 pelo IP exibido no URI) e verifique se há resposta estável na rede corporativa.',
        ],
        'Conferir o URI IPP/socket junto do teste de ping separa impressora offline ou IP alterado de erro de driver/PPD ou autenticação na fila.',
        ['Impressora responde na rede e o URI IPP/socket aponta para o endereço correto.', 'driver_ppd'],
        ['Impressora não responde ao ping ou o URI aponta para IP, porta ou protocolo incorreto.', 'rede_uri'],
        {
          command: 'ping -c 4 192.168.1.1',
          visual: 'cmd-ping',
          learn: {
            purpose:
              'Valida que a fila CUPS aponta para o endereço e protocolo certos (IPP ou AppSocket 9100) e que o equipamento está acessível na rede.',
            eliminates:
              'URI correto com resposta de rede elimina troca de IP, cabo desligado e isolamento de VLAN, concentrando a causa no driver/PPD ou em autenticação da fila.',
            riskIfSkipped:
              'Trocar drivers sem conferir o URI faz o técnico perder tempo quando a impressora simplesmente mudou de IP via DHCP ou está em outra VLAN.',
            beginnerTip:
              'Os URIs mais comuns em empresas são ipp://IP/ipp/print (protocolo IPP moderno, inclusive IPP Everywhere sem driver) e socket://IP:9100 (porta direta JetDirect).',
            beginnerTerms: ['IP (Endereço IP)', 'ICMP', 'VLAN'],
          },
          example: {
            normal: {
              label: 'URI válido e impressora acessível na LAN',
              output:
                'device for HP_Financeiro: ipp://10.20.8.50/ipp/print\n64 bytes from 10.20.8.50: icmp_seq=1 ttl=64 time=2.1 ms\n4 packets transmitted, 4 received, 0% packet loss',
              cue: 'URI IPP/socket apontando para o IP oficial e 0% packet loss no ping.',
            },
            abnormal: {
              label: 'Impressora sem resposta ou URI incorreto',
              output:
                'device for HP_Financeiro: socket://10.20.8.99:9100\n4 packets transmitted, 0 received, 100% packet loss',
              cue: 'Perda total de pacotes no ping ou URI apontando para IP antigo/host inexistente.',
            },
            tip: 'Se a impressora for USB local, confirme com lsusb se o aparelho aparece listado e valide se o cabo USB está firme diretamente no PC.',
          },
        },
      ),
      cups_parado: r(
        'Serviço CUPS parado, falho ou não instalado',
        'O daemon CUPS não está rodando na estação Linux, impedindo o envio de trabalhos e o acesso à interface local localhost:631.',
        [
          'Consulte os logs do serviço com journalctl -xeu cups para identificar se houve erro em /etc/cups/cupsd.conf, falha de atualização ou falta de espaço em disco.',
          'Confirme com o N2 se o pacote cups está instalado e autorizado na imagem da estação.',
          'Somente com permissão administrativa autorizada, inicie ou reinicie o serviço cups e valide se ele permanece estável em active (running).',
          'Verifique se a página http://localhost:631 voltou a carregar no navegador local após a normalização do serviço.',
        ],
        'Execute systemctl status cups e lpstat -p -d confirmando o serviço ativo e a listagem normal das filas.',
        'Encaminhe ao N2 Linux anexando a saída de systemctl status cups e as últimas linhas de erro de journalctl -xeu cups.',
        { command: 'journalctl -xeu cups', visual: 'n2-linux-systemd' },
      ),
      fila_parada: r(
        'Fila pausada (disabled) ou trabalho preso no CUPS',
        'O CUPS pausou a fila após um erro pontual (papel, tampa aberta ou queda momentânea) ou um documento travado está bloqueando os demais na fila local.',
        [
          'Confira primeiro o estado físico da impressora: energia, papel na bandeja, toner e alertas no visor do equipamento.',
          'Acesse http://localhost:631/jobs/ ou rode lpstat -o para verificar os trabalhos pendentes; cancele apenas o trabalho do próprio usuário, preservando impressões de terceiros quando se tratar de servidor de impressão compartilhado.',
          'Se a fila estiver marcada como disabled na estação local e você tiver autorização (grupo lpadmin/sudo), reative a fila pela interface http://localhost:631/printers/ (Maintenance › Resume Printer) ou via cupsenable.',
          'Confirme no aplicativo se o usuário selecionou realmente a impressora padrão correta do setor antes de reenviar o arquivo.',
        ],
        'Execute lpstat -p -d confirmando status "is idle. enabled" e imprima uma página de teste simples.',
        'Se a fila voltar a pausar (disabled) imediatamente após o envio de um documento, encaminhe ao N2 com a mensagem de erro exibida em http://localhost:631/printers/ e a saída de lpstat -p -d.',
        { command: 'lpstat -p -d', visual: 'hw-printer-body' },
      ),
      rede_uri: r(
        'Impressora inacessível na rede ou URI (IPP/socket) desatualizado',
        'A fila no CUPS aponta para um endereço IP antigo, fila incorreta ou protocolo inadequado, ou a impressora está desligada/fora da rede.',
        [
          'Confirme se a impressora está ligada, conectada ao ponto de rede (LED ativo na porta RJ-45) e acessível a partir de outra estação do mesmo setor.',
          'Valide na documentação de Redes ou no painel da impressora o endereço IP oficial atual — se a impressora recebeu novo IP por DHCP, solicite reserva de IP à equipe de Redes.',
          'Confira se o usuário está na rede corporativa correta (e não no Wi-Fi de visitantes ou com VPN bloqueando tráfego local).',
          'Com permissão administrativa ou apoio do N2, ajuste o URI da impressora em http://localhost:631 (preferindo ipp://<IP>/ipp/print ou socket://<IP>:9100 conforme o padrão do setor).',
        ],
        'Valide resposta no ping -c 4 <IP>, confira o URI atualizado em lpstat -v e envie uma página de teste.',
        'Encaminhe para Redes/N2 enviando o modelo e patrimônio da impressora, o URI atual (lpstat -v), o IP esperado e o resultado do ping.',
        { command: 'lpstat -p -d', visual: 'n2-linux-cups-perm' },
      ),
      driver_ppd: r(
        'Falha de driver/PPD, protocolo IPP Everywhere ou permissão de fila',
        'A impressora responde normalmente na rede e o URI está correto, mas o trabalho falha durante o processamento do filtro (PPD/driver incompatível) ou é recusado por autenticação na fila.',
        [
          'Abra http://localhost:631/printers/ e leia a mensagem exata do último trabalho (ex.: "Filter failed", "Held for authentication" ou erro de formato PDF/PostScript).',
          'Para impressoras modernas compatíveis, prefira configurar com IPP Everywhere (impressão driverless nativa do CUPS), evitando drivers proprietários antigos quebrados após atualizações.',
          'Quando o modelo exigir driver/PPD específico (como multifuncionais com código de departamento ou fila SMB autenticada), utilize somente o pacote homologado pelo fabricante e pela TI.',
          'Teste imprimir um arquivo PDF simples de outro aplicativo para descartar problema apenas no programa de origem.',
        ],
        'Envie uma página de teste pelo CUPS (http://localhost:631) e depois um documento real do usuário confirmando saída limpa sem caracteres estranhos.',
        'Acione o N2 Linux enviando o modelo exato da impressora, a saída de lpstat -p -d, o URI (lpstat -v) e a mensagem de erro registrada em /var/log/cups/error_log.',
        { command: 'lpstat -p -d', visual: 'n2-linux-cups-perm' },
      ),
    },
  },
  {
    id: 'linux_ssh_desktop',
    title: 'Acesso SSH, áudio (PipeWire) e vídeo (Wayland/X11) no Linux',
    description:
      'Triagem de conexão SSH (porta 22 e verbose), servidor de áudio PipeWire/PulseAudio e compartilhamento de tela Wayland vs X11.',
    keywords:
      'linux ssh porta 22 ss tulpn audio som pipewire pulseaudio pactl video tela compartilhamento wayland x11 xorg reuniao',
    category: 11,
    icon: 'monitor',
    tier: 'N2',
    platform: 'Linux',
    specialty: 'linux',
    nodes: {
      start: q(
        'O chamado envolve falha de acesso remoto SSH ou problema de áudio/vídeo na sessão gráfica?',
        [
          'Confirme com o usuário se a falha ocorre ao conectar remotamente por terminal SSH (ssh usuario@servidor) ou se envolve som/microfone ou tela preta ao compartilhar tela em reuniões.',
          'Quando a própria estação precisa receber conexões SSH ou hospedar um serviço local, execute ss -tulpn para ver quais portas TCP/UDP estão em escuta (ex.: porta 22 para sshd).',
        ],
        'Dividir logo na primeira etapa a trilha de acesso remoto SSH (rede, porta 22 e autenticação) da trilha de desktop (PipeWire e Wayland/X11) mantém o diagnóstico objetivo.',
        ['Falha ao conectar em servidor remoto ou receber acesso via SSH.', 'ssh_diag'],
        ['Problema de som/microfone (PipeWire) ou vídeo/compartilhamento de tela (Wayland/X11).', 'audio_ou_video'],
        {
          command: 'ss -tulpn',
          visual: 'n2-linux-network',
          yesLabel: 'Acesso remoto SSH',
          noLabel: 'Áudio ou vídeo/tela',
          learn: {
            purpose:
              'Separa incidentes de conectividade/autenticação SSH de problemas multimídia e gráficos no ambiente desktop Linux.',
            eliminates:
              'Trilha SSH descarta verificações de PipeWire e Wayland; trilha de desktop evita testes desnecessários de porta 22 e chaves SSH.',
            riskIfSkipped:
              'Pular a verificação de escuta local (ss -tulpn) em servidores/estações que recebem SSH faz o técnico depurar firewall remoto quando o daemon sshd nem está ouvindo na porta.',
            beginnerTip:
              'No comando ss -tulpn: -t lista TCP, -u lista UDP, -l mostra apenas portas em escuta (LISTEN), -p tenta mostrar o processo (mais completo com permissão) e -n exibe números de IP/porta sem atrasar consultando DNS.',
            beginnerTerms: ['IP (Endereço IP)', 'VPN', 'DNS'],
          },
          example: {
            normal: {
              label: 'Serviço SSH em escuta na porta 22',
              output:
                'Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port\ntcp   LISTEN 0      128    0.0.0.0:22         0.0.0.0:*',
              cue: 'Estado LISTEN na porta 22 confirma que o daemon aceita conexões TCP na interface.',
            },
            abnormal: {
              label: 'Porta esperada ausente em ss -tulpn ou falha local de mídia',
              output:
                'Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port\n(porta 22 não listada em LISTEN — ou sintoma restrito a som/vídeo)',
              cue: 'Ausência de LISTEN na porta 22 quando o host deveria aceitar SSH, ou chamado voltado a áudio/vídeo.',
            },
            tip: 'O comando ss substitui o antigo netstat nas distribuições modernas (Ubuntu, Debian, RHEL e Fedora) e funciona em modo somente leitura para inspecionar portas abertas.',
          },
        },
      ),
      ssh_diag: q(
        'O comando ssh -v consegue abrir conexão TCP com o servidor e chega na etapa de autenticação?',
        [
          'Execute ssh -v usuario@servidor (trocando pelo usuário e hostname/IP reais do destino) e leia a sequência de linhas iniciadas por "debug1:".',
          'Observe onde o processo interrompe: se aparecer "Connection established" seguido de tentativa de chave/senha e "Permission denied", a rede e a porta 22 funcionam; se travar em "Connecting to..." (timed out) ou retornar "Connection refused", o bloqueio está na rede, firewall ou serviço sshd.',
        ],
        'O modo detalhado (-v) do cliente SSH mostra exatamente em qual fase a conexão falhou — camada de rede/porta ou camada de chave/credencial — sem adivinhação.',
        ['Conexão TCP estabelece, mas falha na chave, senha ou permissão (Permission denied).', 'ssh_auth'],
        ['Dá Connection timed out, Connection refused ou erro de resolução de nome.', 'ssh_rede_porta'],
        {
          command: 'ssh -v usuario@servidor',
          visual: 'n2-linux-network',
          learn: {
            purpose:
              'Rastreia passo a passo a negociação SSH para separar bloqueio de rede/porta 22 de recusa de chave pública, senha ou permissão de conta.',
            eliminates:
              'Mensagem "Connection established" elimina firewall, VPN e DNS como culpados; "timed out" ou "Connection refused" elimina erro de senha ou chave SSH.',
            riskIfSkipped:
              'Regerar chaves SSH ou redefinir senha quando o erro real é VPN desligada ou porta 22 filtrada desperdiça tempo e ainda pode quebrar acessos já configurados.',
            beginnerTip:
              'A saída do ssh -v é segura para diagnóstico, mas antes de colar no chamado revise se não copiou nenhuma senha digitada por engano e nunca envie o conteúdo da chave privada (id_ed25519 / id_rsa).',
            beginnerTerms: ['DNS', 'VPN', 'FQDN'],
          },
          example: {
            normal: {
              label: 'Conexão TCP aberta chegando na autenticação',
              output:
                'debug1: Connection established.\ndebug1: Offering public key: /home/ana/.ssh/id_ed25519\nusuario@servidor: Permission denied (publickey).',
              cue: 'O servidor respondeu na porta 22 e recusou apenas a credencial/chave apresentada.',
            },
            abnormal: {
              label: 'Falha de rede, DNS ou porta fechada antes da autenticação',
              output:
                'debug1: Connecting to servidor [10.20.9.15] port 22.\nssh: connect to host servidor port 22: Connection timed out',
              cue: 'Não houve estabelecimento TCP (timed out, Connection refused ou Could not resolve hostname).',
            },
            tip: 'Em ambientes corporativos, servidores podem rodar SSH em porta alternativa (ex.: ssh -v -p 2222) ou exigir acesso via VPN/bastion — confirme sempre o endereço e a porta oficiais.',
          },
        },
      ),
      audio_ou_video: q(
        'O servidor de áudio PipeWire/PulseAudio responde normalmente no comando pactl info?',
        [
          'Para problemas de som ou microfone, execute pactl info no terminal e confira Server Name (ex.: "PulseAudio (on PipeWire ...)"), Default Sink (saída de som) e Default Source (microfone padrão).',
          'Se o áudio estiver saudável e o sintoma for tela preta ao compartilhar tela em reuniões (Teams/Meet/Zoom) ou segundo monitor sem sinal, confira o tipo da sessão gráfica com echo $XDG_SESSION_TYPE (wayland ou x11) e escolha a opção de áudio OK / foco em vídeo.',
        ],
        'Consultar pactl info confirma rapidamente se o PipeWire está ativo e qual dispositivo padrão está selecionado, separando falhas de áudio de limitações de captura de tela em Wayland vs X11.',
        ['PipeWire/PulseAudio ativo; o problema é compartilhamento de tela (Wayland/X11) ou vídeo.', 'video_wayland'],
        ['pactl info falha, exibe auto_null (Dummy Output) ou áudio/microfone não funciona.', 'audio_pipewire'],
        {
          command: 'pactl info',
          visual: 'hw-audio-webcam',
          yesLabel: 'Áudio OK (foco em vídeo/tela)',
          noLabel: 'Sem áudio / PipeWire falhou',
          learn: {
            purpose:
              'Valida a saúde do servidor de áudio moderno do Linux (PipeWire com camada PulseAudio) e identifica o dispositivo de entrada/saída padrão.',
            eliminates:
              'Servidor respondendo com placa de áudio real elimina falha no PipeWire e concentra o atendimento na sessão gráfica Wayland/X11 ou conexão de vídeo.',
            riskIfSkipped:
              'Reinstalar drivers de áudio quando o PipeWire apenas selecionou o HDMI do monitor ou "Dummy Output" (auto_null) atrasa um ajuste simples de perfil de áudio.',
            beginnerTip:
              'O PipeWire é o substituto moderno do PulseAudio nas versões atuais do Ubuntu e Fedora, mas mantém compatibilidade com o comando pactl info para facilitar o diagnóstico.',
            beginnerTerms: ['Driver'],
          },
          example: {
            normal: {
              label: 'PipeWire saudável com placa real selecionada',
              output:
                'Server Name: PulseAudio (on PipeWire 1.0.5)\nDefault Sink: alsa_output.usb-Logitech_Headset.analog-stereo\nDefault Source: alsa_input.usb-Logitech_Headset.mono-fallback',
              cue: 'Server Name ativo em PipeWire e Default Sink/Source apontando para o fone ou placa real.',
            },
            abnormal: {
              label: 'PipeWire sem resposta ou saída falsa (Dummy Output)',
              output:
                'Default Sink: auto_null\n(ou Connection failure: Connection refused)',
              cue: 'Saída presa em auto_null (Saída Fictícia / Dummy Output) ou erro de conexão com o servidor de áudio.',
            },
            tip: 'Em notebooks conectados a monitor HDMI/USB-C, o Linux costuma mudar automaticamente o Default Sink para o áudio do monitor — confira sempre nas Configurações de Som se o headset está marcado.',
          },
        },
      ),
      ssh_auth: r(
        'Bloqueio de autenticação SSH (chave, permissão de ~/.ssh ou conta)',
        'A estação alcançou a porta SSH do servidor, mas o acesso foi recusado por chave pública não cadastrada, permissão aberta na chave privada, usuário incorreto ou restrição de autenticação do servidor.',
        [
          'Confira na saída de ssh -v se o usuário digitado está correto e qual método o servidor aceita (ex.: apenas publickey, sem login por senha).',
          'Verifique as permissões locais com ls -la ~/.ssh: o OpenSSH recusa automaticamente chaves se a pasta ~/.ssh não estiver restrita ao dono (700 / drwx------) ou se a chave privada não estiver apenas para leitura do dono (600 / -rw-------).',
          'Confirme se a chave pública correspondente (*.pub) está autorizada para essa conta no servidor de destino e se o agente SSH carregou a chave certa (ssh-add -l).',
          'Nunca compartilhe nem copie a chave privada do usuário em chamados ou mensagens — informe apenas o fingerprint ou a chave pública quando solicitado pelo N2.',
        ],
        'Repita ssh -v usuario@servidor confirmando autenticação concluída sem erro Permission denied.',
        'Encaminhe ao N2/Infraestrutura Linux enviando o usuário, o servidor de destino e o trecho final da saída de ssh -v (sem credenciais ou chaves privadas).',
        { command: 'ssh -v usuario@servidor', visual: 'n2-linux-network' },
      ),
      ssh_rede_porta: r(
        'Porta SSH (22) inacessível, firewall, VPN ou serviço sshd parado',
        'A conexão TCP não foi estabelecida porque o destino está fora da VPN, há bloqueio de firewall/porta ou o daemon sshd está parado no servidor.',
        [
          'Confirme primeiro se a VPN corporativa está ativa e se o nome do servidor resolve para o IP esperado (resolvectl status).',
          'Se o erro for "Connection refused" em um host administrado localmente, verifique no destino (com acesso autorizado) se o serviço sshd está rodando (systemctl status sshd ou ssh) e escutando na porta esperada (ss -tulpn).',
          'Se o erro for "Connection timed out", suspeite de firewall intermediário, regra de segurança (ufw/firewalld), porta SSH customizada ou servidor desligado.',
          'Confirme se outra estação autorizada na mesma rede/VPN consegue abrir conexão SSH para esse mesmo servidor.',
        ],
        'Teste novamente ssh -v usuario@servidor e confirme o retorno "debug1: Connection established.".',
        'Acione Redes/Infraestrutura Linux informando o IP/FQDN de destino, a porta utilizada, a saída de ssh -v e se a estação está na LAN ou via VPN.',
        { command: 'ss -tulpn', visual: 'n2-linux-network' },
      ),
      audio_pipewire: r(
        'Falha no subsistema de áudio PipeWire/PulseAudio ou dispositivo padrão incorreto',
        'O som ou microfone não funciona porque o dispositivo padrão mudou (ex.: HDMI ou Dummy Output), está mudo ou o serviço de usuário do PipeWire parou.',
        [
          'Abra as Configurações de Som do desktop (GNOME/KDE) e confirme se a saída e a entrada selecionadas correspondem ao headset ou alto-falante real, verificando também botão físico de mudo no cabo/fone.',
          'Verifique o estado dos serviços de áudio da sessão do usuário em modo somente leitura: systemctl --user status pipewire pipewire-pulse wireplumber.',
          'Se pactl info mostrar "auto_null" (Dummy Output), teste reconectar o headset em outra porta USB ou P2 e confirme se o dispositivo aparece nas opções de áudio; em fones Bluetooth, confira o perfil (A2DP para áudio vs HFP/HSP para microfone em reuniões).',
          'Se os serviços de usuário estiverem inativos ou falhos, valide com o usuário o reinício controlado da sessão ou encaminhe os logs ao N2 para checagem de firmware/driver ALSA.',
        ],
        'Execute pactl info confirmando Default Sink e Default Source reais e faça uma chamada de teste para validar áudio e microfone.',
        'Encaminhe ao N2 Linux com a saída de pactl info, o modelo do notebook/headset e o resultado de systemctl --user status pipewire wireplumber.',
        { command: 'pactl info', visual: 'hw-audio-webcam' },
      ),
      video_wayland: r(
        'Compartilhamento de tela no Wayland vs X11 ou configuração de vídeo',
        'No Linux moderno, sessões Wayland isolam janelas por segurança e exigem suporte PipeWire + xdg-desktop-portal no navegador/app de reunião; aplicativos antigos podem exibir tela preta ao compartilhar.',
        [
          'Execute echo $XDG_SESSION_TYPE no terminal para confirmar se a sessão atual está rodando em "wayland" ou "x11".',
          'Se o problema for tela preta ao compartilhar tela no Teams, Zoom, Meet ou ferramenta de acesso remoto sob Wayland, teste primeiro pelo navegador homologado atualizado (Chrome/Edge/Firefox com PipeWire habilitado) e confirme na janela do sistema a permissão de compartilhamento.',
          'Quando um aplicativo corporativo homologado ainda não suportar captura em Wayland, oriente o usuário a encerrar a sessão (logoff) após salvar os arquivos e selecionar a sessão X11/Xorg na engrenagem da tela de login, se disponível na imagem corporativa.',
          'Se o problema for segundo monitor sem imagem ou resolução incorreta, verifique cabo/adaptador HDMI/DisplayPort/USB-C, confira as Configurações de Telas e valide driver de vídeo homologado (especialmente em GPUs híbridas NVIDIA/Intel/AMD).',
        ],
        'Teste novamente o compartilhamento de tela em uma reunião de teste (ou a exibição no segundo monitor) confirmando imagem limpa e sem tela preta.',
        'Acione o N2 Linux informando o valor de XDG_SESSION_TYPE, a distribuição/ambiente gráfico (GNOME/KDE), o aplicativo de reunião afetado e o modelo da placa de vídeo/notebook.',
        { visual: 'hw-video-connectors' },
      ),
    },
  },
]
