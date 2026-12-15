import { q, result as r, type Flow } from '../model'

export const corpNetworkFlows: Flow[] = [
  {
    id: 'nac8021x',
    title: 'Autenticação 802.1X / NAC bloqueada',
    description:
      'Falha de autenticação na porta do switch ou Wi-Fi Enterprise, VLAN de quarentena, certificado de máquina ou serviço dot3svc parado.',
    keywords:
      '802.1x nac radius ise clearpass nps dot3svc wired autoconfig suplicante quarentena certificado maquina eap-tls vlan switch autenticacao bloqueada',
    category: 1,
    icon: 'shield',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    danger:
      'Não altere manualmente perfis 802.1X gerenciados por GPO nem remova certificados de máquina sem confirmar a política de Segurança/NAC. Em atendimento remoto, garanta um canal alternativo antes de reiniciar o serviço dot3svc ou reconectar a interface.',
    nodes: {
      start: q(
        'O serviço Configuração Automática de Rede com Fio (dot3svc) e a autenticação 802.1X estão ativos na estação?',
        [
          'Abra o PowerShell e execute Get-Service dot3svc para confirmar se o serviço Wired AutoConfig (suplicante 802.1X para cabo) está em execução (Running). Em Wi-Fi Enterprise, confirme se o serviço WlanSvc está ativo.',
          'Em ncpa.cpl (Windows + R), abra Propriedades do adaptador Ethernet e confira se a aba “Autenticação” aparece com “Habilitar autenticação IEEE 802.1X” marcada conforme o padrão da empresa.',
        ],
        'Sem o serviço dot3svc rodando (ou com a aba 802.1X desabilitada), o Windows nunca responde aos desafios EAPOL do switch e a porta permanece bloqueada ou cai em VLAN restrita.',
        ['Serviço dot3svc (ou perfil Wi-Fi Enterprise) ativo e autenticação 802.1X habilitada.', 'quarentena'],
        ['Serviço dot3svc parado/desativado ou aba de autenticação 802.1X ausente/desmarcada.', 'suplicante'],
        {
          command: 'Get-Service dot3svc',
          visual: 'cmd-services',
          learn: {
            purpose:
              'Valida se o suplicante nativo 802.1X do Windows (Wired AutoConfig / dot3svc) está operando antes de investigar certificados, RADIUS ou switch.',
            eliminates:
              'Quando dot3svc está em execução e a aba 802.1X está ativa, descarta desativação do serviço após imagem limpa, falha de GPO ou intervenção manual na placa.',
            riskIfSkipped:
              'Acionar a equipe de Redes para revisar porta de switch ou servidor RADIUS quando o próprio Windows nem está enviando quadros EAPOL gera retrabalho imediato.',
            beginnerTip:
              'A aba “Autenticação” nas propriedades da placa Ethernet só existe quando o serviço dot3svc está iniciado. Se a aba sumiu, o serviço quase sempre está parado ou em inicialização manual.',
            beginnerTerms: ['LAN', 'GPO (Diretiva de Grupo)', 'VLAN'],
          },
          example: {
            normal: {
              label: 'Suplicante 802.1X em execução',
              output:
                'Status   Name     DisplayName\nRunning  dot3svc  Configuração Automática de Rede com Fio',
              cue: 'O serviço dot3svc aparece como Running e a aba Autenticação exibe IEEE 802.1X configurado (ex.: EAP-TLS / Cartão Inteligente ou outro Certificado).',
            },
            abnormal: {
              label: 'Suplicante parado ou desabilitado',
              output:
                'Status   Name     DisplayName\nStopped  dot3svc  Configuração Automática de Rede com Fio',
              cue: 'O serviço está parado (Stopped) ou desabilitado, ocultando a aba Autenticação e impedindo qualquer resposta 802.1X ao switch.',
            },
            tip: 'Em estações com Windows recém-instalado fora do padrão de imagem, o serviço dot3svc vem em modo Manual por padrão até que a GPO corporativa de rede cabeada o configure como Automático.',
          },
        },
      ),
      quarentena: q(
        'O computador recebeu IP de uma VLAN de quarentena/remediação ou ficou sem IP válido (APIPA / falha de autenticação)?',
        [
          'No Prompt de Comando, execute ipconfig /all e observe o bloco da placa ativa: anote Endereço IPv4, Máscara de Sub-rede, Gateway Padrão e Sufixo DNS específico de conexão.',
          'Compare a faixa IPv4 com a VLAN padrão do setor: em ambientes NAC, uma faixa diferente (ex.: 10.250.x.x ou 172.31.x.x) com acesso restrito só ao portal de conformidade indica VLAN de quarentena; já 169.254.x.x ou “Falha na autenticação” indica recusa total no 802.1X.',
        ],
        'Diferenciar quarentena de falha dura no 802.1X separa um problema de postura (antivírus, patch, agente NAC) de uma rejeição na autenticação EAP/certificado.',
        ['Recebeu IP de VLAN de quarentena/remediação ou rede restrita aplicada pelo NAC.', 'postura'],
        ['Ficou em 169.254.x.x (APIPA), sem IP ou exibindo “Falha na autenticação”.', 'certificado'],
        {
          command: 'ipconfig /all',
          visual: 'cmd-ipconfig',
          yesLabel: 'VLAN de quarentena / restrita',
          noLabel: 'APIPA ou falha na autenticação',
          learn: {
            purpose:
              'Identifica em qual estado o NAC (Controle de Acesso à Rede) colocou a estação: autenticada porém em quarentena de postura, ou rejeitada antes mesmo de obter IP.',
            eliminates:
              'Ao confirmar IP da VLAN de quarentena, elimina falha básica de certificado/suplicante e foca na conformidade (EDR, agente NAC, atualizações); ao ver APIPA, direciona para certificado e RADIUS.',
            riskIfSkipped:
              'Trocar certificado de máquina quando o PC já autenticou e apenas foi movido para VLAN de quarentena por agente antivírus desatualizado não libera o acesso à rede produtiva.',
            beginnerTip:
              'Nem sempre a VLAN de quarentena bloqueia tudo: muitas vezes o usuário consegue abrir apenas a página de status do NAC ou o servidor de antivírus, mas não alcança ERP nem internet.',
            beginnerTerms: ['VLAN', 'APIPA', 'DHCP', 'IP (Endereço IP)'],
          },
          example: {
            normal: {
              label: 'Estação direcionada à VLAN de quarentena',
              output:
                'Sufixo DNS específico de conexão : quarentena.empresa.local\nEndereço IPv4 . . . . . . . . .  : 10.250.20.84\nGateway Padrão . . . . . . . . . : 10.250.20.1',
              cue: 'A interface recebeu IP válido de uma sub-rede de remediação/quarentena diferente da faixa produtiva do setor.',
            },
            abnormal: {
              label: 'Rejeição 802.1X sem concessão de VLAN',
              output:
                'Endereço IPv4 de Configuração Automática : 169.254.63.112\nGateway Padrão . . . . . . . . . . . . . :\nStatus Ethernet: Falha na autenticação',
              cue: 'A estação não recebeu IP da rede nem VLAN de quarentena, permanecendo em APIPA (169.254.x.x) ou travada em tentativa de autenticação.',
            },
            tip: 'Compare sempre o terceiro octeto do IPv4 e o Sufixo DNS com uma máquina saudável do mesmo setor para reconhecer rapidamente VLANs de quarentena, Guest ou pré-autenticação.',
          },
        },
      ),
      certificado: q(
        'O certificado de computador exigido pelo 802.1X está válido na máquina e sem erro de cadeia nos logs de autenticação?',
        [
          'Pressione Windows + R, abra certlm.msc › Pessoal › Certificados e confirme se existe certificado emitido pela CA interna da empresa com data válida, chave privada presente e finalidade “Autenticação de Cliente”.',
          'Abra eventvwr.msc › Logs de Aplicativos e Serviços › Microsoft › Windows › Wired-AutoConfig › Operational (ou WLAN-AutoConfig › Operational) e procure eventos de falha EAP recentes (ex.: IDs 15505, 15514 ou erro de certificado/credencial).',
        ],
        'Na maioria das redes corporativas com EAP-TLS, certificado de máquina vencido, revogado, sem chave privada ou fora do domínio impede o RADIUS de validar a estação.',
        ['Certificado da CA corporativa válido em certlm.msc e sem erro local de certificado nos logs.', 'radius_switch'],
        ['Certificado ausente, expirado, sem chave privada ou log acusando rejeição de certificado/EAP.', 'cert_falha'],
        {
          command: 'eventvwr.msc',
          visual: 'win-eventvwr',
          learn: {
            purpose:
              'Verifica se a credencial criptográfica da estação (certificado de máquina/usuário) está íntegra e correlaciona o motivo exato da recusa no log Wired/WLAN-AutoConfig.',
            eliminates:
              'Quando o certificado está válido, dentro do prazo e com CA confiável, afasta falha de inscrição automática (autoenrollment) e aponta para política no RADIUS/NAC ou configuração da porta do switch.',
            riskIfSkipped:
              'Escalonar para Redes sem checar certlm.msc e o log Wired-AutoConfig frequentemente faz o chamado voltar pedindo renovação de certificado expirado ou ajuste de relógio da estação.',
            beginnerTip:
              'Use certlm.msc (Computador Local) para certificados de máquina usados no 802.1X antes do login — abrir apenas certmgr.msc mostra o repositório do usuário e pode dar a falsa impressão de que o certificado não existe.',
            beginnerTerms: ['Active Directory (AD)', 'GPO (Diretiva de Grupo)', 'MAC (Endereço físico)'],
          },
          example: {
            normal: {
              label: 'Certificado de máquina válido no repositório local',
              output:
                'certlm.msc › Pessoal › Certificados:\nEmitido para: NB-FIN-0142.empresa.local | Emitido por: Corp-Issuing-CA\nValidade: 10/01/2026 a 10/01/2027 | Finalidade: Autenticação de Cliente',
              cue: 'O certificado de máquina está dentro da validade, vinculado à CA interna e acompanhado do ícone de chave privada, enquanto o log mostra timeout ou recusa vinda do servidor RADIUS.',
            },
            abnormal: {
              label: 'Certificado ausente, expirado ou erro EAP-TLS no log',
              output:
                'Wired-AutoConfig/Operational · Event ID 15514 / 15505\nFalha na autenticação 802.1X · Motivo: Nenhum certificado válido encontrado / Erro 0x80092013',
              cue: 'O repositório Pessoal do computador está vazio, o certificado venceu ou o log registra falha explícita ao validar o certificado ou a cadeia da CA.',
            },
            tip: 'Confira também data e hora do Windows: relógio atrasado ou adiantado fora da janela do certificado faz o cliente e o servidor RADIUS rejeitarem a negociação TLS.',
          },
        },
      ),
      suplicante: r(
        'Ativar suplicante 802.1X (dot3svc) e reaplicar política de rede',
        'O serviço Configuração Automática de Rede com Fio (dot3svc) está parado ou a configuração 802.1X da placa foi perdida/desativada, impedindo a estação de responder ao switch.',
        [
          'Abra Serviços (services.msc) como administrador, localize “Configuração Automática de Rede com Fio” (dot3svc), defina o Tipo de Inicialização como Automático e inicie o serviço (combine canal alternativo se estiver em atendimento remoto).',
          'Verifique se a política corporativa de rede cabeada/sem fio foi aplicada rodando gpupdate /force assim que a estação tiver conectividade temporária ou via rede autorizada de provisionamento.',
          'Em ncpa.cpl › Propriedades da Ethernet › aba Autenticação, confirme que IEEE 802.1X e o método EAP homologado pela empresa (ex.: EAP-TLS ou PEAP) voltaram a aparecer.',
          'Desconecte e reconecte o cabo de rede (ou aguarde a renegociação da porta) para disparar uma nova sessão EAPOL junto ao switch.',
        ],
        'Execute Get-Service dot3svc confirmando Status Running, rode ipconfig /all e valide o recebimento de IPv4 da VLAN produtiva do setor.',
        'Se o serviço dot3svc não iniciar, voltar a parar sozinho ou a GPO não aplicar o perfil 802.1X, acione N2/AD com o erro do Visualizador de Eventos (System e Wired-AutoConfig) e a saída de gpresult /r.',
        { command: 'gpupdate /force', visual: 'cmd-gpupdate' },
      ),
      postura: r(
        'Corrigir postura ou conformidade que enviou a estação à VLAN de quarentena',
        'A autenticação 802.1X foi aceita, mas o NAC moveu a estação para uma VLAN de quarentena/remediação por não atender critérios de conformidade (antivírus/EDR parado, patch crítico pendente, agente NAC offline ou objeto fora do grupo autorizado).',
        [
          'Anote o IPv4, o sufixo DNS e a VLAN exibidos em ipconfig /all e verifique se o navegador exibe uma página de remediação do NAC explicando exatamente qual regra falhou.',
          'Confirme se o antivírus/EDR corporativo, o agente NAC (ex.: Cisco ISE Posture, ClearPass OnGuard, Forescout) e o serviço de Firewall do Windows estão em execução e atualizados.',
          'Verifique se o computador está com data/hora corretas e se há atualizações críticas pendentes que o agente de postura exige para liberar a VLAN produtiva.',
          'Após regularizar o agente de segurança ou atualizar a postura, aguarde a reavaliação automática (CoA — Change of Authorization) ou reconecte o cabo com canal alternativo combinado.',
        ],
        'Rode ipconfig /all e confirme que o IPv4 migrou da faixa de quarentena para a VLAN produtiva do setor e que os sistemas internos voltaram a abrir.',
        'Se todos os agentes de segurança estiverem saudáveis mas o NAC mantiver a estação em quarentena, acione Segurança/Redes informando IP atual, MAC físico (de ipconfig /all), hostname, usuário logado e print do agente de postura.',
        { command: 'ipconfig /all', visual: 'cmd-ipconfig' },
      ),
      cert_falha: r(
        'Renovar certificado de máquina/usuário e sincronizar relação de domínio para 802.1X',
        'O certificado exigido pelo método EAP-TLS está ausente, expirado, revogado ou sem cadeia de confiança válida da CA corporativa — comum em notebooks que passaram semanas fora do escritório sem renovar via autoenrollment.',
        [
          'Confira data, hora e fuso horário do Windows (Get-Date): desvios grandes invalidam a janela de validade do certificado imediatamente.',
          'Em certlm.msc › Autoridades de Certificação Raiz Confiáveis, confirme se a CA raiz e a CA emissora corporativas estão instaladas (exigidas para validar o certificado do servidor RADIUS).',
          'Conecte o equipamento em uma rede autorizada de provisionamento (ou via VPN/rede de suporte aprovada pela TI) para alcançar o Controlador de Domínio e a CA interna, validando as políticas com gpresult /r e reaplicando com gpupdate /force.',
          'Com permissão administrativa, solicite a renovação do certificado de máquina (certutil -pulse ou fluxo oficial de reemissão/Intune SCEP) e confira em certlm.msc se o novo certificado aparece com chave privada.',
        ],
        'Confirme o certificado válido em certlm.msc, reconecte na porta 802.1X/Wi-Fi Enterprise e valide IP produtivo em ipconfig /all sem erros no log Wired-AutoConfig.',
        'Se o autoenrollment falhar, o canal seguro do AD estiver quebrado ou o certificado aparecer revogado, acione AD/PKI/Segurança enviando hostname, data de expiração do certificado, resultado de gpresult /r e o Event ID do log Wired-AutoConfig.',
        { command: 'gpresult /r', visual: 'cmd-gpupdate' },
      ),
      radius_switch: r(
        'Escalonar bloqueio NAC / RADIUS / porta do switch para Redes e Segurança',
        'O suplicante dot3svc e o certificado local da máquina estão corretos, mas o switch ou o servidor RADIUS/NAC continua rejeitando a sessão — por porta sem 802.1X sincronizado, MAC aleatório/dock não autorizada, conta de máquina desabilitada no AD ou regra de política no NAC.',
        [
          'Execute Get-NetAdapter e ipconfig /all para registrar o MAC físico exato da interface (se usar dock USB-C ou adaptador USB-Ethernet, registre se o MAC é da dock ou passthrough do notebook).',
          'Em Wi-Fi no Windows 11, confirme em Configurações › Rede e Internet › Wi-Fi que “Endereços de hardware aleatórios” está desativado para o SSID corporativo quando houver validação de MAC/NAC.',
          'Teste a estação em uma porta vizinha sabidamente funcional (ou outro notebook homologado nesta mesma tomada) para separar defeito na porta específica do switch de bloqueio do objeto desta máquina no NAC/RADIUS.',
          'Anote o horário exato de uma tentativa de conexão e os últimos Event IDs do log Wired-AutoConfig/WLAN-AutoConfig para correlação no log do RADIUS.',
        ],
        'Após ajuste da porta do switch ou da política NAC pela equipe de Redes/Segurança, reconecte a interface e confirme IP produtivo e acesso normal aos sistemas.',
        'Acione Redes/Segurança (NAC) enviando hostname, MAC físico da placa/dock, etiqueta do ponto de rede (ou SSID/AP), horário exato da tentativa, print do certificado válido e os Event IDs coletados no log 802.1X.',
        { command: 'Get-NetAdapter', visual: 'cmd-netadapter' },
      ),
    },
  },
  {
    id: 'vlan_segmento',
    title: 'VLAN incorreta ou sem acesso entre segmentos',
    description:
      'Estação recebendo IP de sub-rede errada, máscara/gateway incorretos, porta de switch em VLAN trocada ou bloqueio inter-VLAN.',
    keywords:
      'vlan segmento sub-rede switch porta trocada mascara gateway inter-vlan acl roteamento faixa ip errada visitantes voz',
    category: 1,
    icon: 'network',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    danger:
      'Nunca configure IP estático de outra sub-rede na placa para tentar “mudar de VLAN”: o isolamento de camada 2 é aplicado na porta do switch ou no SSID/NAC, e um IP fora da VLAN interrompe a comunicação e pode provocar conflito de IP.',
    nodes: {
      start: q(
        'O endereço IPv4, a máscara de sub-rede e o gateway em ipconfig /all pertencem à VLAN esperada para este setor?',
        [
          'Abra o Prompt de Comando e execute ipconfig /all na estação afetada, anotando Endereço IPv4, Máscara de Sub-rede e Gateway Padrão do adaptador ativo.',
          'Compare o prefixo de rede (ex.: 10.20.12.x / 255.255.255.0 / 10.20.12.1) com uma estação funcional do mesmo setor ou com a documentação de VLANs da localidade.',
        ],
        'Validar se o IP pertence à sub-rede certa logo no início separa uma estação jogada na VLAN errada (ex.: Visitantes, Voz, Impressoras) de um bloqueio de roteamento ou firewall entre segmentos.',
        ['IPv4, máscara de sub-rede e gateway conferem exatamente com a VLAN do setor.', 'gateway_local'],
        ['O IPv4 pertence a outra faixa/VLAN ou a máscara/gateway está divergente.', 'ip_manual'],
        {
          command: 'ipconfig /all',
          visual: 'cmd-ipconfig',
          learn: {
            purpose:
              'Confere se o endereçamento IPv4 atribuído à estação corresponde à sub-rede (VLAN) planejada para o setor, departamento ou tipo de equipamento.',
            eliminates:
              'Quando IP, máscara e gateway coincidem com uma estação funcional do mesmo setor, descarta porta de switch em VLAN errada e direciona a investigação para roteamento inter-VLAN e ACLs.',
            riskIfSkipped:
              'Abrir chamado de firewall ou servidor fora do ar sem notar que o PC pegou IP da VLAN de Visitantes ou de Telefonia IP atrasa a resolução de uma simples correção de porta no switch.',
            beginnerTip:
              'Olhe os três campos juntos: IP, Máscara e Gateway. Um PC com IP 10.20.12.50 e máscara 255.255.255.128 (/25) não conversa direito com um gateway em 10.20.12.129 porque pertencem a metades diferentes da sub-rede.',
            beginnerTerms: ['VLAN', 'IP (Endereço IP)', 'Máscara de sub-rede', 'CIDR', 'Gateway'],
          },
          example: {
            normal: {
              label: 'Endereçamento compatível com a VLAN do setor',
              output:
                'Endereço IPv4 . . . . . . : 10.20.12.48\nMáscara de Sub-rede . . . : 255.255.255.0\nGateway Padrão . . . . .  : 10.20.12.1',
              cue: 'O prefixo 10.20.12.0/24 e o gateway 10.20.12.1 batem exatamente com a faixa produtiva das demais estações da área.',
            },
            abnormal: {
              label: 'Estação em faixa de outra VLAN ou máscara errada',
              output:
                'Endereço IPv4 . . . . . . : 10.20.99.24 (VLAN Visitantes/Voz)\nMáscara de Sub-rede . . . : 255.255.255.0\nGateway Padrão . . . . .  : 10.20.99.1',
              cue: 'O computador recebeu um bloco de outra VLAN (ou possui máscara/gateway incompatíveis com a rede do setor), perdendo acesso aos servidores corporativos.',
            },
            tip: 'Use a aba Sub-rede do aplicativo para conferir rapidamente se o IPv4 e o Gateway Padrão realmente pertencem ao mesmo bloco CIDR quando a máscara não for /24 (255.255.255.0).',
          },
        },
      ),
      ip_manual: q(
        'Na placa ativa, a obtenção de IP está em modo automático (DHCP Habilitado: Sim)?',
        [
          'No bloco da placa ativa em ipconfig /all, verifique a linha “DHCP Habilitado” (ou rode Get-NetIPConfiguration no PowerShell e confira as propriedades de TCP/IPv4 em ncpa.cpl).',
          'Diferencie se o IP errado veio automaticamente da rede (DHCP Habilitado: Sim) ou se ficou salvo manualmente na configuração local do Windows (DHCP Habilitado: Não).',
        ],
        'Com DHCP habilitado, quem determinou a faixa errada foi a VLAN da porta do switch, do SSID ou do NAC; com DHCP desabilitado, a origem é um IP fixo residual na própria máquina.',
        ['DHCP Habilitado: Sim — a própria rede/porta entregou a faixa de outra VLAN.', 'porta_vlan'],
        ['DHCP Habilitado: Não — há IP, máscara ou gateway fixo configurado manualmente no PC.', 'estatico_errado'],
        {
          command: 'Get-NetIPConfiguration',
          visual: 'cmd-ipconfig',
          yesLabel: 'Sim (DHCP automático)',
          noLabel: 'Não (IP fixo manual)',
          learn: {
            purpose:
              'Descobre se o endereçamento incorreto foi entregue dinamicamente pela infraestrutura de rede (switch/DHCP) ou configurado estaticamente no sistema operacional.',
            eliminates:
              'Separar DHCP automático de IP fixo evita acionar Redes para trocar VLAN de switch quando havia apenas um IP estático esquecido após manutenção ou mudança de mesa.',
            riskIfSkipped:
              'Trocar o ponto de parede ou escalonar para Redes com IP fixo configurado na placa mantém a máquina fora da sub-rede em qualquer tomada onde for conectada.',
            beginnerTip:
              'Verifique também se não existe uma “Configuração Alternativa” preenchida nas propriedades de TCP/IPv4 (em ncpa.cpl) ou se o cabo está ligado na porta PC de um telefone IP mal configurado.',
            beginnerTerms: ['DHCP', 'VLAN', 'Máscara de sub-rede', 'Gateway'],
          },
          example: {
            normal: {
              label: 'DHCP ativo recebendo VLAN divergente',
              output:
                'DHCP Habilitado . . . . . : Sim\nServidor DHCP . . . . . . : 10.20.99.1\nEndereço IPv4 . . . . . . : 10.20.99.24',
              cue: 'O Windows pediu IP automaticamente e recebeu concessão de uma VLAN diferente, apontando para porta do switch, SSID ou regra NAC trocada.',
            },
            abnormal: {
              label: 'IP fixo manual legado configurado na placa',
              output:
                'DHCP Habilitado . . . . . : Não\nEndereço IPv4 . . . . . . : 192.168.50.14\nMáscara de Sub-rede . . . : 255.255.0.0',
              cue: 'O DHCP está desligado na placa de rede e a estação insiste em um IP, máscara ou gateway manual de outro ambiente.',
            },
            tip: 'Antes de alterar qualquer IP fixo para DHCP, confirme no inventário se o equipamento não é um terminal homologado que exige endereço estático documentado.',
          },
        },
      ),
      gateway_local: q(
        'A estação alcança o próprio Gateway Padrão, mas falha ao acessar recursos em outra VLAN ou segmento?',
        [
          'Confirme se a estação comunica dentro da própria VLAN (testando ping ao Gateway Padrão ou acesso a outro recurso da mesma sub-rede).',
          'No PowerShell, rode Test-NetConnection -ComputerName example.com -Port 443 (trocando example.com pelo IP/nome do servidor de outra VLAN e 443 pela porta real do serviço, como 445, 3389 ou 9100) e observe se o tráfego falha apenas ao cruzar para o outro segmento.',
        ],
        'Alcançar o gateway e hosts da própria VLAN prova que a camada 2 local está íntegra; falhar só ao alcançar outra sub-rede isola o defeito em roteamento inter-VLAN, ACL ou firewall.',
        ['Comunica na própria VLAN/gateway, mas falha ao alcançar o servidor em outro segmento.', 'intervlan_acl'],
        ['Não alcança nem o gateway nem outros dispositivos na mesma VLAN.', 'isolamento_local'],
        {
          command: 'Test-NetConnection -ComputerName example.com -Port 443',
          visual: 'cmd-tnc',
          learn: {
            purpose:
              'Separa falha de comunicação dentro da própria VLAN (camada 2 / firewall local) de bloqueio no roteamento entre segmentos distintos (camada 3 / ACL / firewall de borda).',
            eliminates:
              'Quando o gateway e colegas da mesma VLAN respondem normalmente, descarta cabo, porta do switch e máscara local, concentrando o diagnóstico nas regras inter-VLAN.',
            riskIfSkipped:
              'Reinstalar driver de rede ou trocar patch cord quando a estação já conversa perfeitamente com o gateway desperdiça tempo diante de uma ACL de firewall entre VLANs.',
            beginnerTip:
              'Muitos servidores bloqueiam ping (ICMP), mas liberam a porta real do serviço (ex.: 443 HTTPS, 445 SMB, 3389 RDP). Por isso o Test-NetConnection na porta exata é o teste definitivo no N2.',
            beginnerTerms: ['VLAN', 'Gateway', 'ICMP', 'LAN'],
          },
          example: {
            normal: {
              label: 'Gateway responde, mas porta em outra VLAN falha',
              output:
                'ping 10.20.12.1 -> Resposta em 1ms (0% perda)\nTest-NetConnection -ComputerName 10.20.30.25 -Port 445\nWARNING: TCP connect to (10.20.30.25 : 445) failed\nTcpTestSucceeded : False',
              cue: 'A estação conversa normalmente com sua própria sub-rede, porém a conexão TCP para a porta do serviço em outra VLAN é bloqueada ou não tem rota de retorno.',
            },
            abnormal: {
              label: 'Sem resposta nem dentro da própria sub-rede',
              output:
                'ping 10.20.12.1 -> Host de destino inacessível / Esgotado o tempo limite\nTest-NetConnection para outro host da mesma VLAN -> TcpTestSucceeded : False',
              cue: 'A estação está isolada até dentro da própria VLAN, indicando bloqueio de porta (Port Security/Private VLAN), firewall local restritivo ou erro de máscara.',
            },
            tip: 'Sempre teste o mesmo comando Test-NetConnection a partir de outra estação na mesma VLAN para descobrir se a regra de firewall bloqueia a VLAN inteira ou só o IP desta máquina.',
          },
        },
      ),
      estatico_errado: r(
        'Corrigir IP estático, máscara de sub-rede ou gateway incorreto na estação',
        'A placa de rede está com endereçamento manual antigo ou divergente (IP de outra filial, máscara CIDR errada ou gateway desativado), impedindo a comunicação correta na VLAN atual.',
        [
          'Anote integralmente o IPv4, a máscara, o gateway e os DNS atualmente configurados antes de alterar qualquer campo, confirmando se o equipamento não possui reserva ou IP fixo documentado.',
          'Em atendimento remoto, combine antes um canal alternativo com o usuário para não perder acesso durante a troca do endereçamento.',
          'Pressione Windows + R, digite ncpa.cpl, abra Propriedades da interface ativa › Protocolo IP Versão 4 (TCP/IPv4) e restaure para “Obter um endereço IP automaticamente” e DNS automático (ou ajuste exatamente ao padrão documentado da VLAN).',
          'Execute ipconfig /all após salvar para confirmar que a placa recebeu IP, máscara, gateway e DNS coerentes com o setor.',
        ],
        'Confirme IPv4/gateway da VLAN correta em ipconfig /all e valide o acesso aos sistemas internos e impressoras do setor.',
        'Se o equipamento precisar de IP fixo oficial na nova VLAN ou se após voltar para DHCP cair em 169.254.x.x, acione Redes informando MAC físico, patrimônio, setor e etiqueta do ponto de rede.',
        { command: 'ncpa.cpl', visual: 'n2-network-osi-vlan' },
      ),
      porta_vlan: r(
        'Escalonar porta de switch em VLAN trocada (ou perfil Wi-Fi/NAC incorreto) para Redes',
        'Com DHCP ativo, a estação recebeu automaticamente um IP de outra sub-rede — sinal clássico de tomada conectada em porta de switch configurada na VLAN errada (ex.: Voz, Visitantes, Impressoras ou outro setor), cabo plugado na porta errada do telefone IP ou perfil NAC/SSID divergente.',
        [
          'Anote de ipconfig /all: Endereço IPv4 recebido, Máscara, Gateway, Servidor DHCP, Sufixo DNS e Endereço Físico (MAC) da interface.',
          'Confira fisicamente se o cabo sai direto da tomada de parede correta (anote a etiqueta do ponto/patch panel) ou se passa por um telefone IP (verifique se está na porta PC e não na porta LAN invertida).',
          'Se estiver no Wi-Fi, confirme se o notebook não se associou ao SSID de visitantes ou a uma rede secundária de outro andar.',
          'Se disponível e autorizado, teste outra tomada vizinha apenas para confirmar que a máquina recebe a VLAN produtiva correta em outro ponto.',
        ],
        'Após a equipe de Redes reconfigurar a VLAN da porta no switch, reconecte o cabo (ou renove apenas essa interface com canal alternativo) e valide IPv4 da VLAN produtiva em ipconfig /all.',
        'Acione Redes/Infra informando etiqueta exata do ponto de parede, sala/andar, MAC físico da estação, IP/VLAN recebidos atualmente e a VLAN esperada (com IP de uma estação vizinha como referência).',
        { command: 'ipconfig /all', visual: 'cmd-ipconfig' },
      ),
      intervlan_acl: r(
        'Escalonar bloqueio de roteamento inter-VLAN ou regra de firewall/ACL',
        'A estação está na VLAN correta e alcança seu gateway local, mas o tráfego até o servidor ou impressora em outro segmento é barrado por ACL no switch L3/firewall, rota de retorno ausente ou política de segmentação.',
        [
          'Execute tracert -d 192.168.1.1 (trocando pelo IP real do servidor em outra VLAN) para registrar em qual salto L3/firewall o pacote para de avançar.',
          'Repita o Test-NetConnection na porta TCP exata do serviço (ex.: 443, 445, 3389, 1433, 9100) tanto nesta máquina quanto em outra estação da mesma VLAN e de uma VLAN que funciona.',
          'Confirme se a porta de destino realmente está escutando no servidor (ou se o bloqueio só ocorre a partir desta sub-rede específica).',
          'Não tente contornar a segmentação conectando o PC em VLAN de servidores ou rede sem filtro.',
        ],
        'Após liberação da rota ou regra de firewall pela equipe de Redes/Segurança, repita Test-NetConnection confirmando TcpTestSucceeded : True e valide o uso real do sistema.',
        'Acione Redes/Segurança enviando IP de origem e VLAN da estação, IP e porta TCP/UDP de destino, saída completa do tracert -d e do Test-NetConnection, além da comparação com outra estação que acessa normalmente.',
        { command: 'tracert -d 192.168.1.1', visual: 'cmd-ping' },
      ),
      isolamento_local: r(
        'Isolar bloqueio intra-VLAN, perfil de firewall local ou erro de máscara/porta',
        'Mesmo com IP aparente da faixa correta, a estação não comunica nem com o gateway nem com vizinhos da mesma VLAN — comum em perfil de Firewall do Windows caído para Public, bloqueio de Port Security/Private VLAN, erro sutil de máscara ou antivírus bloqueando tráfego LAN.',
        [
          'Execute Get-NetConnectionProfile no PowerShell para confirmar se a interface está em DomainAuthenticated (ou Private em workgroup) e não presa em Public bloqueando o tráfego local.',
          'Confronte Endereço IPv4, Máscara de Sub-rede e Gateway Padrão na calculadora CIDR/Sub-rede para ter certeza de que o gateway pertence à mesma sub-rede lógica.',
          'Verifique se o firewall do antivírus/EDR corporativo não ativou modo de contenção/isolamento de rede na estação.',
          'Compare com outra máquina conectada no mesmo switch do andar; se outra máquina na mesma VLAN também perdeu o gateway, o incidente é coletivo no switch/L3.',
        ],
        'Confirme resposta ao gateway ou acesso a um serviço interno da própria VLAN e verifique NetworkCategory saudável em Get-NetConnectionProfile.',
        'Se o perfil local estiver normal e a estação continuar isolada dentro da própria VLAN, acione Redes/Segurança informando hostname, IP/máscara/gateway, MAC físico, etiqueta da tomada e resultado de Get-NetConnectionProfile.',
        { command: 'Get-NetConnectionProfile', visual: 'n2-network-osi-vlan' },
      ),
    },
  },
  {
    id: 'dns_corporativo',
    title: 'DNS corporativo (split-horizon, sufixos e SRV)',
    description:
      'Divergência entre DNS interno e externo (split-horizon), falha de sufixo DNS, registros SRV do AD (_ldap._tcp / _kerberos._tcp) ou cache negativo.',
    keywords:
      'dns corporativo split-horizon split brain sufixo fqdn srv ldap kerberos active directory cache negativo resolve-dnsname nslookup displaydns doh',
    category: 1,
    icon: 'globe',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    nodes: {
      start: q(
        'O nome completo (FQDN) resolve para o IP interno esperado quando consultado diretamente no DNS corporativo?',
        [
          'Rode ipconfig /all para anotar o IP do servidor DNS corporativo configurado na interface ativa (ou VPN).',
          'No PowerShell, execute Resolve-DnsName example.com (trocando example.com pelo FQDN completo do sistema, ex.: erp.empresa.com.br ou intranet.empresa.local) e confira se o campo IPAddress retorna o IP interno esperado — em ambientes split-horizon, receber um IP público para um sistema interno indica que a consulta saiu pela visão externa.',
        ],
        'Testar o FQDN completo primeiro separa um problema na resolução autoritativa/split-horizon de uma falha simples de sufixo DNS (nome curto) ou cache negativo local.',
        ['O FQDN retorna o IP interno correto da rede corporativa.', 'sufixo_cache'],
        ['O FQDN retorna IP público (visão externa), NXDOMAIN, SERVFAIL ou timeout.', 'srv_ad'],
        {
          command: 'Resolve-DnsName example.com',
          visual: 'cmd-nslookup',
          learn: {
            purpose:
              'Valida se a estação está recebendo a resposta da zona interna (split-horizon) ao consultar o nome completo (FQDN) do sistema corporativo.',
            eliminates:
              'Quando o FQDN já resolve para o IP interno certo, descarta queda do DNS corporativo e erro de split-horizon, isolando o caso em sufixos DNS, cache local ou desvio do navegador (DoH).',
            riskIfSkipped:
              'Assumir que o DNS “está funcionando” só porque retornou algum IP faz passar despercebido o clássico split-horizon quebrado, em que o PC recebe o IP público do firewall em vez do IP interno do servidor.',
            beginnerTip:
              'Em empresas com DNS split-horizon, o mesmo domínio (ex.: portal.empresa.com.br) devolve um IP privado (10.x.x.x) dentro da rede/VPN e um IP público fora dela. Sempre confirme se o IP retornado é o interno.',
            beginnerTerms: ['DNS', 'FQDN', 'IP (Endereço IP)', 'VPN'],
          },
          example: {
            normal: {
              label: 'FQDN resolvido pela visão interna (split-horizon correto)',
              output:
                'Name                  Type  TTL   Section  IPAddress\nerp.empresa.com.br    A     300   Answer   10.20.1.40',
              cue: 'O nome completo retornou o registro A com o endereço IPv4 privado do servidor interno da empresa.',
            },
            abnormal: {
              label: 'Retorno de IP público ou domínio inexistente',
              output:
                'Name                  Type  TTL   Section  IPAddress\nerp.empresa.com.br    A     60    Answer   200.147.82.15\n(ou Resolve-DnsName : O nome DNS não existe)',
              cue: 'O FQDN resolveu para um IP público externo em vez do IP privado interno, ou falhou com NXDOMAIN/timeout.',
            },
            tip: 'Você pode adicionar -Server <IP_DNS_interno> ao Resolve-DnsName para testar o servidor DNS corporativo diretamente sem modificar nenhuma configuração da estação.',
          },
        },
      ),
      sufixo_cache: q(
        'O acesso falha apenas ao digitar o nome curto (sem domínio) ou o cache local (displaydns) retém resposta negativa/antiga?',
        [
          'No Prompt de Comando, execute ipconfig /all e verifique “Sufixo DNS específico de conexão” e “Lista de Pesquisa de Sufixo DNS” (ex.: empresa.local, corp.empresa.com.br).',
          'Rode ipconfig /displaydns (você pode filtrar com | findstr /i "nome" no CMD) para checar se existe cache negativo (“O nome não existe”) ou um registro A com IP antigo diferente do retornado pelo servidor DNS.',
        ],
        'Quando o FQDN funciona mas o nome curto falha (ex.: \\\\srv-arq ou http://intranet), o culpado costuma ser lista de sufixos DNS incompleta (DHCP Opção 15/119 ou GPO) ou entrada vencida no cache local.',
        ['Falta sufixo DNS na lista de pesquisa ou há entrada antiga/negativa presa no cache local.', 'ajustar_sufixo_cache'],
        ['Sufixos e cache local estão limpos com o IP interno certo, mas o navegador/app ainda acessa o IP errado.', 'cliente_doh_app'],
        {
          command: 'ipconfig /displaydns',
          visual: 'cmd-ipconfig',
          yesLabel: 'Sufixo ausente ou cache negativo/antigo',
          noLabel: 'Sufixo e cache OK; só o app/navegador falha',
          learn: {
            purpose:
              'Diferencia erro de preenchimento automático de sufixos DNS e cache negativo do Windows de desvios específicos do navegador (como DNS sobre HTTPS) ou arquivo hosts.',
            eliminates:
              'Se o cache local contém o IP certo e os sufixos estão completos, elimina o resolvedor do Windows e foca em DoH do navegador, proxy ou cache interno da aplicação.',
            riskIfSkipped:
              'Limpar apenas o cache DNS quando falta o sufixo corporativo na Lista de Pesquisa faz os nomes curtos voltarem a falhar imediatamente no próximo acesso.',
            beginnerTip:
              'O Windows guarda em cache tanto respostas positivas quanto negativas (“O nome não existe”) por alguns minutos. Por isso, um servidor que acabou de voltar ou uma VPN recém-conectada pode parecer offline até limpar o cache.',
            beginnerTerms: ['DNS', 'FQDN', 'DHCP', 'GPO (Diretiva de Grupo)'],
          },
          example: {
            normal: {
              label: 'Cache negativo ou sufixo DNS ausente detectado',
              output:
                'intranet.empresa.local\n   ----------------------------------------\n   O nome não existe.\n(ou Lista de Pesquisa de Sufixo DNS sem o domínio interno)',
              cue: 'O cache local retém uma falha negativa antiga, um IP desatualizado ou a interface não recebeu o sufixo DNS da empresa.',
            },
            abnormal: {
              label: 'Cache limpo com IP interno, mas aplicativo ignora o DNS do Windows',
              output:
                'intranet.empresa.local\n   Tipo de Registro . . . : 1 (A)\n   Registro A (Host) . . : 10.20.1.30',
              cue: 'O cache do sistema já aponta para o IP interno correto, indicando que o navegador (DoH/cache interno) ou proxy está resolvendo por outro caminho.',
            },
            tip: 'Confira também se o arquivo C:\\Windows\\System32\\drivers\\etc\\hosts não possui uma entrada manual antiga fixando o nome para um IP desativado.',
          },
        },
      ),
      srv_ad: q(
        'Os registros SRV do Active Directory (_ldap._tcp e _kerberos._tcp) respondem ao consultar o domínio interno?',
        [
          'No Prompt de Comando, rode nslookup -type=srv _ldap._tcp.dc._msdcs.example.com (trocando example.com pelo domínio AD interno da empresa) e repita para _kerberos._tcp.example.com.',
          'Observe primeiro o bloco superior (“Servidor:” e “Address:”) para confirmar se a resposta veio de um DNS interno do AD — e não de um DNS público (8.8.8.8, 1.1.1.1 ou roteador doméstico) — e depois verifique se há linhas “svr hostname = dc...” abaixo.',
        ],
        'Registros SRV são a espinha dorsal do domínio: se eles respondem, o PC alcança o DNS interno do AD e a falha é isolada na zona split-horizon/encaminhador; se falham, a estação está apontando para o servidor DNS errado ou a zona do AD está inacessível.',
        ['Os registros SRV (_ldap._tcp / _kerberos._tcp) resolvem no DNS interno, mas a zona específica falha.', 'split_horizon'],
        ['Os registros SRV falham ou a consulta está indo para um DNS externo/doméstico.', 'dns_ad_quebrado'],
        {
          command: 'nslookup -type=srv _ldap._tcp.dc._msdcs.example.com',
          visual: 'cmd-nslookup',
          learn: {
            purpose:
              'Testa a saúde da resolução de serviços críticos do Active Directory (registros SRV de LDAP e Kerberos) e comprova qual servidor DNS está realmente respondendo à estação.',
            eliminates:
              'Se os registros SRV resolvem corretamente pelo DNS interno, descarta desconfiguração geral de DNS na estação e isola a falha em uma zona split-horizon específica ou encaminhador condicional.',
            riskIfSkipped:
              'Tratar uma falta de acesso ao domínio ou a uma intranet como problema do servidor web quando a máquina está apontando para DNS público 8.8.8.8 quebra GPO, Kerberos e logins subsequentes.',
            beginnerTip:
              'Registros SRV indicam em qual servidor e porta rodam serviços do Active Directory (LDAP na 389 e Kerberos na 88). Um computador em domínio nunca deve usar DNS público como primário ou secundário na mesma placa.',
            beginnerTerms: ['DNS', 'Active Directory (AD)', 'FQDN', 'VPN'],
          },
          example: {
            normal: {
              label: 'Registros SRV do AD respondendo via DNS interno',
              output:
                'Servidor:  dc01.empresa.local\nAddress:   10.20.1.10\n\n_ldap._tcp.dc._msdcs.empresa.local  SRV service location:\n   port = 389  svr hostname = dc01.empresa.local',
              cue: 'O DNS interno do domínio responde normalmente aos registros SRV de LDAP/Kerberos, provando que o erro está restrito à zona ou registro do sistema reclamado.',
            },
            abnormal: {
              label: 'Consulta desviada para DNS externo ou falha de zona SRV',
              output:
                'Servidor:  dns.google\nAddress:   8.8.8.8\n*** dns.google não encontrou _ldap._tcp.dc._msdcs.empresa.local: Non-existent domain',
              cue: 'A estação está consultando um DNS público/doméstico ou o DNS interno não devolve os registros SRV do domínio.',
            },
            tip: 'Em notebooks com VPN ativa, uma placa local configurada com DNS público (8.8.8.8) ou métrica menor pode vencer o DNS do túnel e quebrar apenas registros internos.',
          },
        },
      ),
      ajustar_sufixo_cache: r(
        'Limpar cache negativo de DNS e corrigir sufixos DNS da conexão',
        'O DNS corporativo responde corretamente ao FQDN, mas o cliente Windows reteve resposta negativa/antiga em cache ou não recebeu a lista de sufixos DNS necessária para completar nomes curtos.',
        [
          'Execute ipconfig /flushdns no Prompt de Comando para descartar imediatamente entradas negativas e IPs vencidos da memória do Cliente DNS.',
          'Em ipconfig /all, compare “Sufixo DNS específico de conexão” e “Lista de Pesquisa de Sufixo DNS” com uma estação funcional do setor (ou confirme a GPO com gpresult /r).',
          'Se a lista de sufixos estiver desatualizada por política do domínio, rode gpupdate /force e teste novamente o nome curto e o FQDN.',
          'Verifique se a Opção 15 (Domain Name) ou Opção 119 (Domain Search List) do DHCP está chegando corretamente na VLAN ou no perfil da VPN.',
        ],
        'Execute Resolve-DnsName usando o nome curto e o FQDN e confirme abertura do sistema sem precisar digitar o domínio completo.',
        'Se o sufixo continuar ausente após gpupdate /force (afetando várias máquinas na VLAN ou VPN), acione Redes/AD informando a VLAN/perfil VPN, o ipconfig /all e o sufixo ausente.',
        { command: 'ipconfig /flushdns', visual: 'cmd-ipconfig-renew' },
      ),
      cliente_doh_app: r(
        'Desativar desvio de DNS (DoH no navegador) e validar arquivo hosts / proxy',
        'O resolvedor do Windows já conhece o IP interno correto, mas o navegador está contornando o DNS corporativo via DNS sobre HTTPS (DoH) para um provedor público, usando cache interno próprio ou seguindo uma entrada antiga no arquivo hosts.',
        [
          'No Edge (edge://settings/privacy) ou Chrome (chrome://settings/security), verifique a opção “Usar DNS seguro”: confirme se está configurada para usar o provedor do sistema (ou gerenciada pela empresa) em vez de Cloudflare/Google fixos.',
          'Confira o cache interno do navegador (edge://net-internals/#dns ou chrome://net-internals/#dns) e teste abrir o sistema em aba anônima após limpar o cache DNS do navegador.',
          'Inspecione C:\\Windows\\System32\\drivers\\etc\\hosts (somente leitura primeiro) para garantir que não existe um mapeamento manual obsoleto sobrepondo o IP atual.',
          'Se o acesso passa por proxy corporativo, lembre-se de que em conexões via proxy quem resolve o nome é o próprio servidor proxy (confira se o domínio interno está na lista de bypass).',
        ],
        'Recarregue o sistema pelo FQDN no navegador padrão e confirme no DevTools (F12 › Rede › Cabeçalhos › Endereço Remoto) que o IP acessado é o interno.',
        'Se o navegador estiver bloqueado por política com DoH ou o proxy corporativo estiver resolvendo o IP externo errado, acione Segurança/Redes informando a URL, o IP retornado pelo Windows e o IP exibido no navegador.',
        { command: 'ipconfig /displaydns', visual: 'cmd-ipconfig' },
      ),
      split_horizon: r(
        'Escalonar divergência de zona Split-Horizon ou encaminhador condicional para Infra/DNS',
        'A estação consulta corretamente o DNS interno do Active Directory (registros SRV respondem), mas o domínio específico está retornando IP externo, IP obsoleto ou NXDOMAIN por falha na zona interna (split-horizon), registro faltante ou encaminhador condicional quebrado.',
        [
          'Compare a resposta de Resolve-DnsName <fqdn> consultando cada servidor DNS interno listado no ipconfig /all (usando -Server <IP_DNS1> e -Server <IP_DNS2>) para detectar falha de replicação entre controladores de domínio.',
          'Registre o tipo de registro retornado (A, AAAA ou CNAME), o TTL e o IP exato entregue por cada DNS interno.',
          'Confirme em outra estação da mesma rede se o mesmo FQDN devolve o mesmo IP incorreto ou erro (comprovando falha central na zona DNS, e não no cliente).',
          'Evite criar contorno permanente no arquivo hosts das estações — isso mascara a falha e quebra novamente quando o IP do servidor mudar.',
        ],
        'Após correção da zona interna ou encaminhador condicional pela equipe de Infra/DNS, execute ipconfig /flushdns e confirme o IP interno esperado em Resolve-DnsName.',
        'Acione Infraestrutura/AD-DNS enviando o FQDN exato, a saída comparativa de Resolve-DnsName em cada servidor DNS interno, o IP retornado atualmente e o IP interno esperado do serviço.',
        { command: 'Resolve-DnsName example.com', visual: 'cmd-nslookup' },
      ),
      dns_ad_quebrado: r(
        'Corrigir servidor DNS incorreto na estação ou escalonar falha de zona/SRV do AD',
        'A estação não está alcançando os registros SRV do Active Directory porque a interface aponta para um DNS público/doméstico, porque há mistura de DNS interno e externo na mesma placa ou porque o serviço DNS do Controlador de Domínio está indisponível.',
        [
          'Revise todos os servidores DNS listados em ipconfig /all (incluindo DNS secundário e interface VPN): estações em domínio não devem misturar DNS interno com DNS público (8.8.8.8/1.1.1.1) na mesma placa.',
          'Se houver DNS manual incorreto configurado fora do padrão da empresa (e com canal alternativo em suporte remoto), restaure o DNS automático do DHCP/VPN ou os IPs oficiais documentados pela TI.',
          'Teste a porta TCP/UDP 53 até o servidor DNS interno (ex.: Test-NetConnection -ComputerName <IP_DNS> -Port 53) e compare com outra máquina na mesma VLAN.',
          'Execute ipconfig /flushdns e repita a consulta dos registros SRV (_ldap._tcp.dc._msdcs.<domínio> e _kerberos._tcp.<domínio>).',
        ],
        'Confirme resposta dos registros SRV pelo DNS interno da empresa e valide a resolução do FQDN do sistema afetado.',
        'Se o DNS interno oficial configurado der timeout ou não responder registros SRV em múltiplas estações, acione imediatamente AD/Infraestrutura enviando o IP do DNS consultado, a saída do nslookup -type=srv e o setor/VLAN.',
        { command: 'ipconfig /all', visual: 'cmd-ipconfig' },
      ),
    },
  },
  {
    id: 'proxy_ssl',
    title: 'Proxy corporativo, PAC e inspeção SSL/TLS',
    description:
      'Diagnóstico N2 de erro HTTP 407, script PAC corrompido, falha no bypass de intranet e certificado raiz da inspeção SSL/TLS.',
    keywords:
      'proxy corporativo pac wpad 407 autenticacao bypass intranet inspecao ssl tls certificado raiz ca mitm winhttp curl python git',
    category: 1,
    icon: 'shieldalert',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    danger:
      'Nunca oriente o usuário a ignorar alertas SSL/TLS (“Avançar mesmo assim”) nem instale certificados raiz obtidos fora do repositório oficial da TI. Diante de erro 407, pare após 2 tentativas de senha para evitar bloqueio da conta no domínio.',
    nodes: {
      start: q(
        'O navegador ou aplicativo exibe alerta de certificado (emissor do proxy / CA não confiável) em sites HTTPS?',
        [
          'Clique no cadeado ou nos detalhes do erro HTTPS no navegador (ex.: NET::ERR_CERT_AUTHORITY_INVALID) e verifique o campo “Emitido por”: em redes com inspeção SSL/TLS corporativa, o certificado do site é reemitido pela CA interna do proxy/firewall.',
          'Pressione Windows + R, abra certmgr.msc › Autoridades de Certificação Raiz Confiáveis › Certificados e confira se o certificado raiz da inspeção SSL corporativa aparece instalado e dentro da validade (confira também se a falha ocorre só em ferramentas como Python, Git, Node ou Java, que usam cofre próprio de certificados).',
        ],
        'Identificar falha na cadeia de inspeção SSL/TLS logo no início evita perder tempo ajustando PAC ou credenciais 407 quando o bloqueio é criptográfico (CA ausente ou certificate pinning).',
        ['Há erro de certificado SSL/TLS (CA não confiável, emissor do proxy ou falha em CLI/app específico).', 'ca_ssl'],
        ['Os certificados HTTPS validam normalmente; o problema é erro 407, PAC ou intranet bloqueada.', 'erro_407'],
        {
          command: 'certmgr.msc',
          visual: 'win-cert-proxy-profile',
          learn: {
            purpose:
              'Verifica se a falha de navegação ou de API é causada pela inspeção HTTPS (SSL/TLS) do proxy corporativo — por CA raiz ausente no Windows ou por aplicativo que não confia no cofre do sistema.',
            eliminates:
              'Quando os sites HTTPS validam a cadeia normalmente sem erro de autoridade certificadora, descarta problema na CA de inspeção SSL e direciona para autenticação (407) e roteamento PAC.',
            riskIfSkipped:
              'Tentar corrigir um erro CERTIFICATE_VERIFY_FAILED ou ERR_CERT_AUTHORITY_INVALID limpando cache ou trocando o script PAC nunca resolve a falta de confiança na CA raiz do proxy.',
            beginnerTip:
              'Edge e Chrome confiam nos certificados raiz do Windows, mas Firefox, Git, Python, Node.js e Java frequentemente usam listas próprias de CAs — por isso um site pode abrir no Edge e falhar no terminal ou aplicativo corporativo.',
            beginnerTerms: ['Proxy', 'GPO (Diretiva de Grupo)', 'Active Directory (AD)'],
          },
          example: {
            normal: {
              label: 'Cadeia HTTPS confiável com CA corporativa instalada',
              output:
                'certmgr.msc › Autoridades de Certificação Raiz Confiáveis:\nCorp-SSL-Inspection-Root-CA | Válido até: 2032\nNavegador: Cadeado íntegro sem alertas TLS',
              cue: 'A CA raiz de inspeção SSL da empresa está instalada e válida, descartando erro de certificado como causa do incidente.',
            },
            abnormal: {
              label: 'Erro de CA não confiável sob inspeção SSL/TLS',
              output:
                'NET::ERR_CERT_AUTHORITY_INVALID\nEmitido por: Corp-Proxy-Inspection-CA (não confiável)\n(ou CLI/App: SSL: CERTIFICATE_VERIFY_FAILED)',
              cue: 'O proxy está inspecionando a conexão TLS, mas o Windows ou o aplicativo não reconhece a CA raiz corporativa (ou o aplicativo usa certificate pinning).',
            },
            tip: 'Confira sempre data e hora do sistema (Get-Date): um relógio desajustado também dispara alertas de certificado mesmo com a CA raiz corporativa instalada corretamente.',
          },
        },
      ),
      erro_407: q(
        'O erro exibido é HTTP 407 (Proxy Authentication Required) ou há pedido repetido de usuário e senha do proxy?',
        [
          'Abra as Ferramentas do Desenvolvedor do navegador (F12 › aba Rede) ou leia a mensagem do aplicativo para confirmar se o retorno do proxy é “HTTP 407 Proxy Authentication Required”.',
          'No Prompt de Comando, rode cmdkey /list para verificar se há credenciais antigas salvas para o endereço do proxy após troca recente de senha e observe se o loop ocorre em navegadores (Kerberos/NTLM SSO) ou apenas em apps que não suportam autenticação integrada.',
        ],
        'O código HTTP 407 confirma que o cliente encontrou o proxy corretamente, isolando o incidente na etapa de autenticação (credencial em cache, ticket Kerberos/relógio ou app incompatível com SSO).',
        ['Retorna HTTP 407 ou exibe pop-up contínuo de autenticação do proxy.', 'auth_407'],
        ['Não há pedido 407; o erro envolve carregamento do script PAC, timeout ou intranet quebrada.', 'pac_bypass'],
        {
          command: 'cmdkey /list',
          visual: 'win-credman',
          yesLabel: 'Erro 407 / pede senha',
          noLabel: 'PAC / Intranet / Timeout',
          learn: {
            purpose:
              'Isola falhas de autenticação no servidor proxy (HTTP 407) de problemas de distribuição de configuração (script PAC/WPAD) e regras de bypass.',
            eliminates:
              'Ao descartar HTTP 407, elimina credencial em cache, senha expirada e falha de Kerberos/SSO, focando na leitura do arquivo PAC e nas exceções de intranet.',
            riskIfSkipped:
              'Reaplicar GPO de proxy ou trocar o endereço PAC quando a causa é uma senha antiga presa no Gerenciador de Credenciais pode manter o loop 407 e bloquear a conta do usuário no Active Directory.',
            beginnerTip:
              'O erro 407 é parecido com o 401, mas vem do servidor proxy no meio do caminho — não do site final. Em estações de domínio, o navegador costuma autenticar sozinho via Kerberos; quando pede senha em loop, verifique credencial salva e horário do PC.',
            beginnerTerms: ['Proxy', 'Active Directory (AD)', 'FQDN'],
          },
          example: {
            normal: {
              label: 'Credenciais limpas e SSO sem erro 407',
              output:
                'cmdkey /list -> Nenhuma credencial obsoleta vinculada ao host do proxy\nF12 Rede -> Sem retorno HTTP 407 (tráfego autenticado ou travado em PAC/timeout)',
              cue: 'Não existe solicitação 407 do proxy; a falha está no roteamento do tráfego (PAC/bypass) ou na disponibilidade do destino.',
            },
            abnormal: {
              label: 'Loop de HTTP 407 ou credencial antiga em cache',
              output:
                'HTTP/1.1 407 Proxy Authentication Required\ncmdkey /list -> Destino: LegacyGeneric:target=proxy.empresa.local (senha anterior)',
              cue: 'O proxy recusa a sessão com 407 por credencial desatualizada em cache, desvio de relógio quebrando Kerberos ou aplicativo sem suporte a autenticação NTLM/Kerberos.',
            },
            tip: 'Nunca insista digitando a senha repetidas vezes no pop-up 407: duas tentativas falhas já bastam para confirmar o sintoma e evitar o bloqueio da conta (Evento 4740 no AD).',
          },
        },
      ),
      pac_bypass: q(
        'O script PAC está acessível e os endereços internos constam na lista de exceção (bypass) do proxy?',
        [
          'Abra Windows + I › Rede e Internet › Proxy (e inetcpl.cpl › Conexões › Configurações da LAN) para conferir a URL do script PAC, a opção WPAD (“Detectar configurações automaticamente”) e a lista de exceções de intranet (ex.: *.empresa.local;10.*;<local>).',
          'Cole a URL do arquivo .pac na barra do navegador para testar se baixa com sucesso (HTTP 200) e verifique se os domínios internos retornam DIRECT — confira também se serviços do sistema usam proxy divergente em “netsh winhttp show proxy” no CMD.',
        ],
        'Se o servidor PAC está fora, devolve sintaxe inválida ou esquece de colocar a intranet em DIRECT/bypass, o navegador envia servidores internos para o proxy externo e falha ao carregar sistemas da empresa.',
        ['O script PAC carrega corretamente e os domínios internos estão no bypass/DIRECT.', 'pac_politica'],
        ['A URL do PAC falha/divergiu, falta bypass de intranet ou há proxy divergente no Windows/WinHTTP.', 'pac_quebrado'],
        {
          visual: 'win-proxy',
          learn: {
            purpose:
              'Valida se a estação consegue baixar e interpretar o arquivo PAC corporativo e se endereços internos estão devidamente excluídos (bypass / DIRECT) do proxy.',
            eliminates:
              'Quando o PAC baixa com HTTP 200 e encaminha corretamente cada destino (DIRECT para intranet, PROXY para internet), descarta erro de configuração local e isola bloqueio ou timeout no servidor proxy.',
            riskIfSkipped:
              'Escalonar lentidão ou erro na intranet para a equipe do sistema sem checar o PAC e o bypass esconde casos onde o tráfego interno está dando a volta pelo proxy de internet.',
            beginnerTip:
              'O arquivo .pac é um pequeno script JavaScript com a função FindProxyForURL que diz ao navegador quais endereços vão direto (DIRECT) e quais passam pelo proxy. Se o link .pac não abre no navegador, o proxy automático parou de funcionar.',
            beginnerTerms: ['Proxy', 'DNS', 'GPO (Diretiva de Grupo)', 'FQDN'],
          },
          example: {
            normal: {
              label: 'Script PAC acessível com bypass de intranet válido',
              output:
                'URL PAC: http://wpad.empresa.local/proxy.pac -> HTTP 200 OK\nRegra interna: if (dnsDomainIs(host, ".empresa.local")) return "DIRECT";',
              cue: 'O arquivo .pac carrega normalmente e direciona nomes internos para acesso direto, enviando apenas a navegação externa para o proxy.',
            },
            abnormal: {
              label: 'PAC inacessível, bypass ausente ou proxy manual preso',
              output:
                'URL PAC: http://proxy-antigo/proxy.pac -> ERR_CONNECTION_TIMED_OUT\n(ou lista de exceções vazia enviando 10.20.x.x para o proxy de internet)',
              cue: 'A estação aponta para um PAC fora do ar, está sem bypass de intranet ou ficou com um servidor proxy manual residual (ex.: 127.0.0.1).',
            },
            tip: 'Aplicativos Windows modernos, Windows Update e agentes em segundo plano muitas vezes consultam o WinHTTP (netsh winhttp show proxy), e não apenas as configurações do navegador.',
          },
        },
      ),
      ca_ssl: r(
        'Corrigir cadeia da CA raiz de inspeção SSL/TLS ou solicitar bypass SSL para aplicativo',
        'A inspeção HTTPS do proxy corporativo está reemitindo o certificado do site, mas o Windows ainda não recebeu a CA raiz corporativa por GPO/Intune, ou um aplicativo específico (Java/Python/Git/cliente com certificate pinning) não lê o repositório de certificados do Windows.',
        [
          'Verifique data e hora da estação (Get-Date) e abra certmgr.msc › Autoridades de Certificação Raiz Confiáveis para confirmar se a CA raiz de inspeção SSL da empresa está presente e válida.',
          'Se a CA corporativa estiver ausente no Windows de uma estação do domínio, rode gpupdate /force (na rede interna/VPN) para puxar a distribuição oficial de certificados por GPO — nunca baixe certificados de fontes não oficiais.',
          'Se o site abre normalmente no Edge/Chrome mas falha em Firefox, Git, Python, Node ou cliente bancário/fiscal, identifique se o aplicativo usa repositório próprio de CAs ou proteção de certificate pinning.',
          'Para aplicativos corporativos homologados com certificate pinning (que rejeitam qualquer inspeção SSL por design), não desative a verificação TLS no código; solicite exceção de descriptografia SSL (SSL Bypass) à equipe de Segurança.',
        ],
        'Reabra o site ou aplicativo afetado e confirme conexão HTTPS limpa sem avisos de autoridade certificadora inválida.',
        'Acione Segurança/Proxy enviando a URL ou host exato, print dos detalhes do certificado (“Emitido por” e erro), nome do aplicativo afetado e confirmação se a CA raiz corporativa consta em certmgr.msc.',
        { command: 'certmgr.msc', visual: 'win-cert-proxy-profile' },
      ),
      auth_407: r(
        'Resolver loop HTTP 407 (credenciais em cache, relógio/Kerberos ou bypass para app sem SSO)',
        'O servidor proxy exigiu autenticação e rejeitou a credencial enviada — normalmente por senha antiga salva no cofre do Windows após troca de senha, desvio de relógio quebrando o ticket Kerberos ou aplicativo/CLI incapaz de negociar SSO com o proxy.',
        [
          'Feche todos os navegadores, execute cmdkey /list e remova no Gerenciador de Credenciais apenas a entrada antiga vinculada ao host do proxy (peça ao titular para autenticar no máximo uma vez após reabrir).',
          'Confira se o relógio do computador está sincronizado com o domínio (w32tm /query /status) e se o usuário não está com a conta bloqueada no AD.',
          'No navegador, valide se o FQDN do proxy está na zona Intranet Local (inetcpl.cpl › Segurança › Intranet Local) quando a política exigir login automático integrado (SSO).',
          'Se o erro 407 acontecer apenas em um aplicativo de sistema, agente de atualização ou CLI sem suporte a autenticação Kerberos/NTLM, não salve senhas em texto claro em variáveis de ambiente; solicite regra de bypass autenticado/por host à equipe de Proxy.',
        ],
        'Abra um site externo permitido no navegador homologado e confirme carregamento direto sem pop-up de credenciais nem código HTTP 407.',
        'Se o loop 407 persistir com conta ativa e relógio sincronizado, acione Segurança/Proxy informando login do usuário, hostname, URL acessada, host do proxy e se o erro ocorre no navegador ou apenas em um aplicativo específico.',
        { command: 'cmdkey /list', visual: 'win-credman' },
      ),
      pac_quebrado: r(
        'Reaplicar GPO do script PAC, corrigir lista de bypass de intranet e alinhar WinHTTP',
        'A estação está com URL de script PAC obsoleta, WPAD sem resposta, lista de exceções de intranet incompleta ou divergência entre o proxy do navegador (WinINET) e o proxy de serviços do sistema (WinHTTP).',
        [
          'Anote todas as configurações atuais de Windows + I › Rede e Internet › Proxy e a saída de “netsh winhttp show proxy” antes de qualquer ajuste.',
          'Execute gpupdate /force na rede corporativa/VPN para reaplicar a política oficial de proxy, URL do script PAC e exceções de intranet.',
          'Se o campo não estiver travado por GPO e houver proxy manual residual (ex.: 127.0.0.1 de ferramenta local ou IP de proxy antigo), remova o resíduo e restaure o endereço .pac oficial.',
          'Encerre todas as instâncias do navegador (incluindo processos em segundo plano no Gerenciador de Tarefas) para forçar o recarregamento do arquivo PAC e teste um endereço interno e um externo.',
        ],
        'Confirme o download HTTP 200 da URL do PAC e valide que tanto a intranet (bypass/DIRECT) quanto sites externos autorizados carregam normalmente.',
        'Se o servidor que hospeda o arquivo .pac estiver fora do ar, o PAC tiver regra incorreta para o novo sistema ou a GPO não aplicar, acione Redes/Segurança enviando a URL do PAC, o retorno HTTP obtido e a saída de gpresult /r.',
        { command: 'gpupdate /force', visual: 'cmd-gpupdate' },
      ),
      pac_politica: r(
        'Escalonar bloqueio de categoria, regra de inspeção ou timeout no servidor Proxy',
        'A cadeia SSL, a autenticação e o arquivo PAC estão coerentes na estação, apontando para bloqueio de categoria/URL no filtro web, falha de conectividade entre o cliente e a porta do proxy ou indisponibilidade do proxy para aquele destino.',
        [
          'Teste a porta TCP do servidor proxy (ou do destino interno em bypass) com Test-NetConnection -ComputerName example.com -Port 443 (trocando host e porta pelos valores oficiais do proxy, ex.: 8080 ou 3128).',
          'Compare o acesso à mesma URL em outra estação do mesmo setor e com outro perfil de usuário para separar bloqueio por grupo de acesso de queda geral do proxy.',
          'Anote o código HTTP exato (403, 502, 503, 504), a categoria exibida na página de bloqueio e o horário preciso da tentativa.',
          'Nunca tente contornar o proxy usando VPN pessoal, roteador 4G não autorizado ou desativando a política corporativa.',
        ],
        'Após ajuste da política ou recuperação do nó de proxy pela equipe responsável, recarregue a URL em aba anônima e confirme o funcionamento completo.',
        'Acione Segurança/Redes enviando URL completa, usuário logado, IP da estação, endereço/porta do proxy, código HTTP ou categoria exibida e saída do Test-NetConnection.',
        { command: 'Test-NetConnection -ComputerName example.com -Port 443', visual: 'cmd-tnc' },
      ),
    },
  },
  {
    id: 'vpn_avancada',
    title: 'VPN avançada (split-tunnel, conflito de faixa e DNS)',
    description:
      'Túnel VPN conectado mas sem acesso a recursos internos por conflito 192.168.1.x, rotas split/full-tunnel ausentes ou falha de DNS do túnel.',
    keywords:
      'vpn avancada split-tunnel full-tunnel conflito faixa 192.168.1.x route print rota metrica dns tunel nrpt doh forticlient globalprotect anyconnect',
    category: 1,
    icon: 'lock',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    danger:
      'Em atendimento remoto sobre a própria VPN, combine um canal alternativo (telefone ou Teams no celular) antes de desconectar o túnel, trocar o perfil de VPN ou alternar a rede do usuário para não perder o controle da sessão.',
    nodes: {
      start: q(
        'A rede local do usuário (ex.: 192.168.0.x ou 192.168.1.x) entra em conflito com alguma faixa interna anunciada pela VPN?',
        [
          'Com a VPN conectada, abra o Prompt de Comando e execute ipconfig /all seguido de route print -4.',
          'Compare a sub-rede da placa local (Wi-Fi/Ethernet de casa, ex.: 192.168.1.0/24) com as sub-redes corporativas alcançadas pelo túnel VPN: se coincidirem (ou se o destino corporativo cair dentro da faixa doméstica), o Windows enviará os pacotes para o roteador de casa em vez do túnel.',
        ],
        'O conflito de faixa privada (especialmente 192.168.0.x e 192.168.1.x) faz o Windows preferir a rota diretamente conectada na LAN doméstica pela menor métrica, bloqueando servidores internos mesmo com a VPN conectada.',
        ['Há sobreposição entre a sub-rede da rede local/doméstica e a faixa corporativa da VPN.', 'conflito_faixa'],
        ['As faixas de IP local e corporativa são totalmente distintas.', 'rota_split'],
        {
          command: 'route print -4',
          visual: 'cmd-netadapter',
          learn: {
            purpose:
              'Detecta sobreposição de sub-redes IPv4 entre o roteador doméstico/hotel e a rede interna da empresa antes de investigar rotas split-tunnel ou firewall da VPN.',
            eliminates:
              'Quando o IP local (ex.: 192.168.15.x) não colide com nenhuma sub-rede corporativa (ex.: 10.20.x.x), elimina conflito de endereçamento e direciona para a tabela de rotas da VPN.',
            riskIfSkipped:
              'Reinstalar o cliente VPN ou abrir chamado de firewall quando o Wi-Fi de casa usa 192.168.1.0/24 igual à matriz nunca resolve, pois o Windows sempre prioriza a rede localmente conectada.',
            beginnerTip:
              'Em route print -4, observe a coluna “Interface” ao lado da sub-rede desejada: se aparecer o IP do Wi-Fi de casa em vez do IP virtual da VPN, os pacotes estão escapando para o roteador doméstico.',
            beginnerTerms: ['VPN', 'IP (Endereço IP)', 'Máscara de sub-rede', 'CIDR', 'NAT'],
          },
          example: {
            normal: {
              label: 'Sub-redes local e corporativa sem sobreposição',
              output:
                'Wi-Fi local : 192.168.15.22/24\nVPN túnel   : 10.254.10.45 -> rota 10.20.0.0/16 via interface VPN',
              cue: 'A rede doméstica (192.168.15.x) e as sub-redes internas da empresa (10.20.x.x) não se sobrepõem.',
            },
            abnormal: {
              label: 'Conflito direto entre LAN doméstica e faixa corporativa',
              output:
                'Wi-Fi local : 192.168.1.18/24 (Métrica 25, No-vínculo)\nDestino ERP : 192.168.1.50 -> rota local vence a rota da VPN',
              cue: 'O roteador doméstico usa exatamente a mesma sub-rede 192.168.1.0/24 de um segmento corporativo, sequestrando o tráfego fora da VPN.',
            },
            tip: 'Um teste de 1 minuto no roteamento 4G/5G de um celular corporativo (que normalmente entrega 172.20.10.x ou 192.168.43.x) comprova imediatamente o conflito de sub-rede doméstica.',
          },
        },
      ),
      rota_split: q(
        'Na tabela route print -4, existe rota explícita enviando a sub-rede do servidor corporativo pelo túnel da VPN?',
        [
          'Ainda em route print -4, procure na tabela de Rotas Ativas se existe uma rota padrão 0.0.0.0/0 com menor métrica apontando para o adaptador VPN (Full-Tunnel) ou uma rota específica cobrindo o prefixo do servidor (Split-Tunnel, ex.: 10.20.0.0 máscara 255.255.0.0).',
          'Se souber o IP do servidor interno, rode tracert -d <IP> para confirmar se o primeiro salto entra no gateway do túnel VPN ou sai direto pelo roteador doméstico.',
        ],
        'Em VPNs com Split-Tunnel, somente as sub-redes explicitamente empurradas pelo gateway VPN entram no túnel; qualquer sub-rede nova ou esquecida no perfil sai pela internet de casa e nunca alcança a empresa.',
        ['A sub-rede do servidor aparece roteada corretamente pelo gateway/interface da VPN.', 'dns_tunel'],
        ['Não há rota para o destino na interface VPN (ou o Full-Tunnel perdeu prioridade na métrica).', 'split_ausente'],
        {
          command: 'route print -4',
          visual: 'cmd-netadapter',
          learn: {
            purpose:
              'Confirma se o perfil VPN (Split-Tunnel ou Full-Tunnel) realmente injetou no Windows a rota IPv4 necessária para alcançar o segmento do servidor corporativo.',
            eliminates:
              'Quando a rota específica da sub-rede corporativa está presente e com menor métrica pela interface do túnel, descarta falta de rota e foca em DNS do túnel e firewall/ACL.',
            riskIfSkipped:
              'Investigar DNS ou permissões de usuário quando a sub-rede 10.30.0.0/16 nem foi incluída no grupo Split-Tunnel da VPN faz o atendimento rodar em círculos sem enxergar o desvio de rota.',
            beginnerTip:
              'No Split-Tunnel, a internet comum sai pelo roteador de casa (0.0.0.0) e só as faixas da empresa vão pelo túnel; no Full-Tunnel, a própria rota 0.0.0.0 ganha métrica menor pela VPN.',
            beginnerTerms: ['VPN', 'Gateway', 'CIDR', 'LAN'],
          },
          example: {
            normal: {
              label: 'Rota da sub-rede corporativa ativa pelo túnel VPN',
              output:
                'Destino de Rede   Máscara         Gateway       Interface     Métrica\n10.20.0.0         255.255.0.0     10.254.0.1    10.254.0.42   20',
              cue: 'A faixa do servidor corporativo aponta explicitamente para a interface virtual da VPN com métrica prioritária.',
            },
            abnormal: {
              label: 'Sub-rede interna ausente da tabela Split-Tunnel',
              output:
                'Destino de Rede   Máscara         Gateway       Interface     Métrica\n0.0.0.0           0.0.0.0         192.168.15.1  192.168.15.22 35\n(nenhuma rota cobrindo 10.30.5.0/24 via VPN)',
              cue: 'Como não existe rota específica para o destino na VPN, o tráfego cai na rota padrão doméstica e morre no provedor residencial.',
            },
            tip: 'Nunca adicione rotas permanentes com route add na estação como solução definitiva — se o perfil VPN esqueceu uma sub-rede, a correção precisa ocorrer no gateway VPN para todos os usuários.',
          },
        },
      ),
      dns_tunel: q(
        'Com a rota ativa pelo túnel, o DNS corporativo da VPN traduz corretamente os nomes internos?',
        [
          'Rode ipconfig /all para conferir se o adaptador virtual da VPN recebeu os servidores DNS corporativos e o sufixo DNS interno.',
          'Execute nslookup example.com (trocando example.com pelo FQDN interno corporativo) e confira se a linha “Servidor:” mostra o DNS interno da empresa e se o IP retornado é o IP privado esperado — verifique também se o acesso funciona pelo IP mas falha pelo nome no navegador (típico de DoH ou ordem de interface DNS).',
        ],
        'Mesmo com o túnel e as rotas funcionando, consultas enviadas ao DNS do provedor doméstico, cache negativo antigo ou DNS over HTTPS (DoH) no navegador impedem a abertura de intranets e pastas por nome.',
        ['O DNS corporativo da VPN resolve o nome para o IP interno esperado.', 'acl_vpn'],
        ['O nome falha (NXDOMAIN/timeout) ou a consulta cai no DNS doméstico/público.', 'dns_vpn_falha'],
        {
          command: 'nslookup example.com',
          visual: 'cmd-nslookup',
          learn: {
            purpose:
              'Verifica se a resolução de nomes internos está efetivamente usando o DNS corporativo entregue pela VPN, em vez de vazar para o roteador doméstico ou provedor externo.',
            eliminates:
              'Se o nslookup responde pelo DNS interno com o IP correto, descarta problema de DNS do túnel e isola o bloqueio em porta TCP, ACL de VPN ou grupo de acesso.',
            riskIfSkipped:
              'Culpar firewall ou queda do servidor quando apenas o DNS da VPN não assumiu prioridade faz parecer que a intranet inteira está inacessível, mesmo quando o tráfego por IP passa normalmente.',
            beginnerTip:
              'O Windows consulta primeiro a interface com menor métrica (ou regras NRPT em VPNs modernas). Se o adaptador Wi-Fi tem IPv6 ativo do provedor de casa, o DNS IPv6 doméstico às vezes responde antes do DNS IPv4 da VPN.',
            beginnerTerms: ['VPN', 'DNS', 'FQDN', 'IP (Endereço IP)'],
          },
          example: {
            normal: {
              label: 'DNS interno da VPN respondendo normalmente',
              output:
                'Servidor:  dns-interno.empresa.local\nAddress:   10.20.1.10\n\nNome:      intranet.empresa.local\nAddress:   10.20.1.30',
              cue: 'A consulta foi atendida pelo servidor DNS da empresa através do túnel e retornou o IP interno correto.',
            },
            abnormal: {
              label: 'Consulta vazando para o DNS do roteador/provedor doméstico',
              output:
                'Servidor:  modem.provedor.local\nAddress:   192.168.15.1\n*** modem.provedor.local não encontrou intranet.empresa.local: Non-existent domain',
              cue: 'A estação continua perguntando nomes internos ao roteador doméstico ou DNS IPv6 do provedor em vez de consultar o DNS da VPN.',
            },
            tip: 'Em browsers modernos (Edge/Chrome), o recurso “DNS seguro (DoH)” configurado para um provedor externo ignora o DNS da VPN e quebra intranets mesmo quando o nslookup no CMD funciona.',
          },
        },
      ),
      conflito_faixa: r(
        'Contornar conflito de sub-rede doméstica (192.168.1.x) com a rede corporativa da VPN',
        'A rede local do usuário usa o mesmo bloco IPv4 de servidores internos da empresa (muito comum em roteadores padrão 192.168.0.0/24 ou 192.168.1.0/24), impedindo o roteamento pelo túnel.',
        [
          'Para comprovar de forma rápida e segura, conecte o notebook em um roteamento 4G/5G corporativo (ou outra rede Wi-Fi com faixa diferente) e teste a mesma VPN e o mesmo sistema interno.',
          'Registre no chamado a sub-rede local do usuário (ipconfig /all), a sub-rede corporativa em conflito e a tabela de route print -4.',
          'Se o usuário trabalha regularmente nesse local, oriente a alteração da faixa LAN do roteador doméstico para uma sub-rede pouco usada (ex.: 192.168.55.0/24) ou solicite à equipe de Redes um perfil VPN com tradução de endereços (NAT / faixa alternativa).',
          'Evite criar rotas manuais fixas por host que podem se quebrar na próxima reconexão do túnel ou impedir o acesso ao próprio roteador local.',
        ],
        'Na rede sem sobreposição de faixa, conecte a VPN e confirme que route print -4 envia a sub-rede corporativa pelo túnel e o sistema abre normalmente.',
        'Caso a empresa utilize NAT na VPN ou precise mapear uma faixa alternativa de acesso, acione Redes/VPN enviando a sub-rede doméstica em conflito, o IP do destino interno e o perfil VPN utilizado.',
        { command: 'ipconfig /all', visual: 'cmd-ipconfig' },
      ),
      split_ausente: r(
        'Escalonar rota ausente no perfil Split-Tunnel / Full-Tunnel da VPN',
        'O túnel fechou sem conflito de faixa, mas a tabela de roteamento do Windows não recebeu a rota da sub-rede de destino — por omissão na lista de Split-Tunnel do grupo, seleção de perfil VPN errado ou falha na atualização de rotas do cliente VPN.',
        [
          'Confirme no cliente VPN se o usuário selecionou o perfil/portal/grupo correto para o setor (alguns perfis de acesso básico não incluem sub-redes administrativas ou de filiais).',
          'Com canal alternativo combinado, desconecte e reconecte a VPN uma única vez e compare a saída de route print -4 antes e depois para confirmar se a rota surge.',
          'Verifique se o cliente VPN está na versão homologada pela TI (versões desatualizadas podem falhar ao instalar rotas no Windows 11).',
          'Anote o IP/sub-rede exata que falta na tabela e compare com outro colega do mesmo setor usando o mesmo perfil VPN.',
        ],
        'Após ajuste do perfil ou inclusão da sub-rede no Split-Tunnel, reconecte a VPN e confirme a nova rota em route print -4 e o acesso ao sistema.',
        'Acione Redes/VPN enviando login do usuário, perfil/portal VPN, versão do cliente, IP/sub-rede do destino e o trecho relevante de route print -4 mostrando a ausência da rota.',
        { command: 'route print -4', visual: 'cmd-netadapter' },
      ),
      dns_vpn_falha: r(
        'Corrigir prioridade de DNS do túnel VPN, cache negativo e desvio por DoH',
        'As rotas IPv4 pelo túnel estão corretas, mas a resolução de nomes internos falha por cache negativo retido no Windows, DNS IPv6/IPv4 do provedor doméstico com prioridade maior ou DNS seguro (DoH) ativado no navegador.',
        [
          'Execute ipconfig /flushdns no Prompt de Comando para descartar respostas negativas antigas armazenadas antes de a VPN conectar.',
          'Confira em ipconfig /all se o adaptador da VPN realmente recebeu os servidores DNS corporativos e o sufixo DNS; compare também se o Wi-Fi doméstico entregou servidores DNS IPv6 que estejam interceptando consultas.',
          'No navegador (Edge/Chrome), verifique se “Usar DNS seguro (DoH)” está configurado para usar o DNS do sistema operacional em vez de um provedor público fixo.',
          'Com canal alternativo combinado, reconecte a VPN e repita nslookup <fqdn_interno> para confirmar que o campo “Servidor:” voltou a apontar para o DNS interno.',
        ],
        'Confirme resposta do DNS corporativo no nslookup e abertura normal da intranet e pastas SMB pelo nome oficial.',
        'Se o adaptador da VPN continuar sem receber DNS interno ou se a política NRPT/métrica DNS continuar perdendo para o provedor doméstico, acione Redes/VPN com a saída de ipconfig /all (bloco Wi-Fi + VPN) e o nslookup.',
        { command: 'ipconfig /flushdns', visual: 'cmd-ipconfig-renew' },
      ),
      acl_vpn: r(
        'Validar porta TCP pelo túnel e escalonar regra de firewall/grupo VPN',
        'Não há conflito de faixa, a rota entra pelo túnel e o DNS interno resolve corretamente — o bloqueio restante está na política de firewall da VPN, permissão do grupo de usuário no concentrador ou firewall do servidor de destino.',
        [
          'Execute Test-NetConnection -ComputerName example.com -Port 443 (substituindo pelo FQDN/IP real e pela porta exata do serviço, como 445 SMB, 3389 RDP ou porta do ERP) para confirmar se a porta TCP é bloqueada pelo túnel.',
          'Teste outro recurso corporativo já liberado pela VPN para provar que o túnel transporta dados normalmente e o bloqueio é seletivo para este destino ou porta.',
          'Confirme se a conta do usuário pertence ao grupo de segurança do AD/Entra ID exigido para acessar aquele servidor via VPN.',
          'Registre também o IP virtual recebido no adaptador da VPN (pool VPN), pois regras de firewall no servidor de destino frequentemente filtram pela faixa do pool VPN.',
        ],
        'Após liberação da regra ou inclusão no grupo autorizado, reconecte a VPN (para atualizar o token/política) e confirme TcpTestSucceeded : True e acesso ao sistema.',
        'Acione Redes/Segurança enviando login, IP do pool VPN, destino (FQDN e IP), porta TCP/UDP testada, perfil VPN e a saída completa do Test-NetConnection.',
        { command: 'Test-NetConnection -ComputerName example.com -Port 443', visual: 'cmd-tnc' },
      ),
    },
  },
  {
    id: 'latencia_jitter',
    title: 'Alta latência, jitter e perda de pacotes (ERP/Voz)',
    description:
      'Voz picotando, chamadas robóticas ou ERP travando por perda de pacotes, jitter alto, enlace 10/100 Mbps ou congestionamento de link.',
    keywords:
      'latencia jitter perda pacotes ping -n 10 tracert voip voz teams erp travando 100mbps gigabit get-netadapter qos saturacao link',
    category: 1,
    icon: 'activity',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    nodes: {
      start: q(
        'O ping prolongado (-n 10) até o Gateway Padrão já apresenta perda de pacotes ou picos altos de latência (jitter)?',
        [
          'Descubra o Gateway Padrão real da interface ativa com ipconfig e execute ping 192.168.1.1 -n 10 (trocando 192.168.1.1 pelo gateway real; em falhas intermitentes de voz/ERP, pode usar -n 20).',
          'Analise duas métricas no resumo final: “Perdidos” (qualquer perda > 0% na LAN é anormal) e a variação entre Mínimo e Máximo (jitter) — em cabo saudável espera-se < 3 ms constantes; picos acima de 30–50 ms ou perda já no gateway indicam problema local.',
        ],
        'Medir latência e perda até o primeiro salto (gateway) separa imediatamente um defeito na rede local (cabo, Wi-Fi, switch do andar) de congestionamento na WAN, VPN ou servidor de ERP/Voz.',
        ['Há perda de pacotes (> 0%) ou variação elevada de ms (jitter) já no gateway local.', 'enlace_local'],
        ['O ping ao gateway fica estável (< 5 ms no cabo / < 15 ms no Wi-Fi) com 0% de perda.', 'rota_salto'],
        {
          command: 'ping 192.168.1.1 -n 10',
          visual: 'cmd-ping',
          learn: {
            purpose:
              'Mede estabilidade, jitter (variação de tempo) e perda de pacotes no primeiro trecho entre a estação e o gateway local com amostra suficiente (-n 10).',
            eliminates:
              'Com 0% de perda e latência constante até o gateway, descarta cabo, placa local, Wi-Fi e switch de acesso, levando o foco para a rota WAN/VPN e para o servidor de destino.',
            riskIfSkipped:
              'Usar apenas o ping padrão de 4 pacotes ou testar direto um destino remoto impede de saber se o jitter que derruba chamadas VoIP nasce na mesa do usuário ou no link da operadora.',
            beginnerTip:
              'Chamadas de voz e sistemas ERP em tempo real toleram pouco jitter (variação brusca entre 2 ms e 180 ms) e quase nenhuma perda de pacotes — mesmo que a média pareça aceitável, picos repetidos fazem a voz picotar.',
            beginnerTerms: ['Latência', 'ICMP', 'Gateway', 'LAN'],
          },
          example: {
            normal: {
              label: 'Primeiro salto estável sem perda nem jitter',
              output:
                'Estatísticas do Ping para 10.20.12.1:\n   Pacotes: Enviados = 10, Recebidos = 10, Perdidos = 0 (0% de perda),\n   Mínimo = 1ms, Máximo = 2ms, Média = 1ms',
              cue: 'Todos os 10 pacotes retornaram com variação mínima (1 ms a 2 ms), comprovando que o trecho local até o gateway está saudável.',
            },
            abnormal: {
              label: 'Perda de pacotes ou jitter severo já na rede local',
              output:
                'Estatísticas do Ping para 10.20.12.1:\n   Pacotes: Enviados = 10, Recebidos = 8, Perdidos = 2 (20% de perda),\n   Mínimo = 2ms, Máximo = 186ms, Média = 44ms',
              cue: 'Já existem pacotes perdidos e saltos de até 186 ms antes mesmo de sair da rede local, explicando cortes de voz e travamentos de sessão.',
            },
            tip: 'Se o gateway corporativo bloquear ICMP (100% de perda mesmo com rede funcionando), repita o ping -n 10 contra um servidor interno da própria VLAN que responda ICMP para validar o trecho local.',
          },
        },
      ),
      enlace_local: q(
        'O adaptador em Get-NetAdapter negociou velocidade reduzida (10/100 Mbps) ou o Wi-Fi está com sinal fraco / banda 2,4 GHz saturada?',
        [
          'No PowerShell, execute Get-NetAdapter e verifique a coluna LinkSpeed da interface Ethernet (o padrão corporativo Gigabit é 1 Gbps; cair para 100 Mbps ou 10 Mbps indica cabo degradado, par partido ou porta limitada).',
          'Se a estação usar Wi-Fi, execute netsh wlan show interfaces no CMD e confira Sinal (< 60% é crítico para voz/ERP), tipo de rádio (802.11n em 2,4 GHz sofre forte interferência) e taxa de enlace.',
        ],
        'Um link físico degradado (10/100 Mbps com erros de CRC ou Wi-Fi em 2,4 GHz com sinal baixo) gera retransmissões constantes na camada 2, disparando jitter e perda de pacotes até o gateway.',
        ['LinkSpeed caiu para 10/100 Mbps no cabo ou o Wi-Fi está em sinal fraco/2,4 GHz saturado.', 'fisico_enlace'],
        ['LinkSpeed está em 1 Gbps (ou Wi-Fi 5 GHz forte), mas o jitter/perda persiste no gateway.', 'saturacao_local'],
        {
          command: 'Get-NetAdapter',
          visual: 'cmd-netadapter',
          learn: {
            purpose:
              'Correlaciona a perda de pacotes local com degradação física do enlace Ethernet (queda de 1 Gbps para 10/100 Mbps) ou baixa qualidade de rádio Wi-Fi.',
            eliminates:
              'Quando a interface está firme em 1 Gbps (ou Wi-Fi 5 GHz acima de 75% de sinal), elimina cabo partido e sinal fraco e direciona para saturação local de banda, duplex mismatch ou switch congestionado.',
            riskIfSkipped:
              'Escalonar lentidão de ERP para Redes sem checar Get-NetAdapter deixa passar cabos Cat5e com 1 par rompido negociando a 100 Mbps ou 10 Mbps com alta taxa de descarte.',
            beginnerTip:
              'Gigabit Ethernet (1 Gbps) usa os 4 pares do cabo RJ-45, enquanto 100 Mbps usa apenas 2 pares. Quando um único fio do cabo ou tomada falha, a placa cai silenciosamente para 100 Mbps e começa a perder pacotes.',
            beginnerTerms: ['LAN', 'Driver', 'Latência'],
          },
          example: {
            normal: {
              label: 'Enlace físico negociado no padrão Gigabit',
              output:
                'Name      InterfaceDescription        Status  LinkSpeed\nEthernet  Intel(R) Ethernet I219-LM   Up      1 Gbps',
              cue: 'A interface negociou 1 Gbps (ou no Wi-Fi está em 5 GHz com sinal acima de 75%), afastando degradação simples de cabo/sinal.',
            },
            abnormal: {
              label: 'Enlace degradado em 100 Mbps / 10 Mbps ou Wi-Fi saturado',
              output:
                'Name      InterfaceDescription        Status  LinkSpeed\nEthernet  Intel(R) Ethernet I219-LM   Up      100 Mbps',
              cue: 'A conexão cabeada caiu de 1 Gbps para 100 Mbps ou 10 Mbps (ou o Wi-Fi está abaixo de 50% em 2,4 GHz), causando retransmissões e jitter.',
            },
            tip: 'Em notebooks conectados via dock USB-C ou adaptador USB-Ethernet barato, o gargalo muitas vezes está na própria dock — teste o cabo direto na porta RJ-45 se disponível.',
          },
        },
      ),
      rota_salto: q(
        'No tracert -d até o servidor de ERP/Voz, a latência dispara em um salto intermediário (WAN/VPN) ou permanece baixa até o destino?',
        [
          'No Prompt de Comando, execute tracert -d 192.168.1.1 (trocando pelo IP real do servidor de ERP, PBX/VoIP ou gateway de voz) e repita ping <destino> -n 10.',
          'Observe em qual salto o tempo em ms salta abruptamente e permanece alto nos saltos seguintes até o final (ignore um único salto com “* * *” se o salto seguinte voltar a responder rápido).',
        ],
        'O rastreamento salto a salto (tracert -d) prova com evidência técnica se o gargalo está na WAN/MPLS/VPN/ISP ou se a rede entrega o pacote rápido e o atraso nasce dentro do servidor do sistema.',
        ['A latência dispara ou perde pacotes em um salto intermediário de WAN, VPN ou operadora.', 'wan_qos'],
        ['Todos os saltos e o ping ao destino têm latência baixa e estável; o atraso é só no sistema.', 'servidor_app'],
        {
          command: 'tracert -d 192.168.1.1',
          visual: 'cmd-ping',
          yesLabel: 'Dispara na rota / WAN / VPN',
          noLabel: 'Rota limpa; atraso só no sistema',
          learn: {
            purpose:
              'Localiza em qual trecho do caminho de rede (LAN, túnel VPN, link WAN/MPLS ou operadora) a latência aumenta ou os pacotes começam a se perder.',
            eliminates:
              'Se o tracert e o ping -n 10 até o destino permanecem limpos e estáveis, elimina gargalo de rede e direciona o chamado com provas para o time de aplicação/ERP/VoIP.',
            riskIfSkipped:
              'Encaminhar “ERP lento” para Redes sem tracert -d nem ping -n 10 geralmente resulta em devolução do chamado por falta de evidência de onde o atraso ocorre.',
            beginnerTip:
              'Um único salto no meio do tracert com tempo alto ou asteriscos (* * *) seguido de saltos finais baixos (ex.: 15 ms) NÃO é defeito — muitos roteadores dão baixa prioridade para responder ICMP do tracert.',
            beginnerTerms: ['Latência', 'ICMP', 'Gateway', 'VPN'],
          },
          example: {
            normal: {
              label: 'Caminho de rede limpo e estável até o destino',
              output:
                '  1    1 ms    1 ms    1 ms  10.20.12.1\n  2    6 ms    5 ms    6 ms  10.20.0.1\n  3   14 ms   15 ms   14 ms  10.50.1.30\nRastreamento concluído.',
              cue: 'Os tempos crescem suavemente até 14–15 ms no servidor final sem perda contínua, afastando problema de transporte na rede.',
            },
            abnormal: {
              label: 'Degrau de latência sustentado na WAN/VPN',
              output:
                '  1    1 ms    1 ms    1 ms  10.20.12.1\n  2    5 ms    6 ms    5 ms  10.20.0.1\n  3  178 ms  215 ms  194 ms  172.16.254.2\n  4  182 ms  220 ms    *     10.50.1.30',
              cue: 'A partir do salto 3 (link WAN/túnel) o atraso dispara acima de 170 ms e se mantém elevado até o destino final, caracterizando congestionamento ou rota degradada.',
            },
            tip: 'Sempre use a flag -d no tracert para não perder segundos tentando resolver DNS reverso de cada roteador intermediário.',
          },
        },
      ),
      fisico_enlace: r(
        'Corrigir negociação 10/100 Mbps, cabeamento degradado ou banda Wi-Fi congestionada',
        'O enlace local negociou abaixo do padrão (10/100 Mbps) ou o Wi-Fi está preso em canal congestionado/sinal fraco, gerando erros físicos, retransmissões e jitter perceptível em voz e ERP.',
        [
          'Em rede cabeada, substitua o patch cord por um cabo Cat5e/Cat6 homologado e testado (em suporte remoto, combine canal alternativo antes de desconectar) e reteste Get-NetAdapter para confirmar retorno a 1 Gbps.',
          'Em Gerenciador de Dispositivos › Adaptadores de rede › Propriedades da Ethernet › aba Avançado, confirme que “Velocidade e Duplex” está em Negociação Automática (forçar 100 Full manualmente de um só lado cria duplex mismatch e perda severa).',
          'Em Wi-Fi, valide com netsh wlan show interfaces se o notebook está em 2,4 GHz ou com sinal baixo; aproxime-se do Access Point, migre para cabo Ethernet quando houver uso intensivo de VoIP/ERP ou valide atualização homologada do driver Wi-Fi.',
          'Repita ping <gateway> -n 10 após o ajuste físico para confirmar 0% de perda e latência constante.',
        ],
        'Confirme LinkSpeed em 1 Gbps em Get-NetAdapter (ou Wi-Fi 5 GHz forte) e ping ao gateway com 0% de perda e jitter mínimo.',
        'Se continuar negociando em 100/10 Mbps com cabo Cat6 novo em Negociação Automática, acione Infraestrutura/Redes informando etiqueta da tomada, modelo da máquina e testes comparativos para revisão do cabeamento estruturado ou porta do switch.',
        { command: 'Get-NetAdapter', visual: 'cmd-netadapter' },
      ),
      saturacao_local: r(
        'Isolar saturação local de banda, duplex mismatch ou switch do andar sobrecarregado',
        'O link físico está em 1 Gbps, mas o gateway apresenta perda ou jitter — causado por upload/download local saturando a interface (backup, OneDrive, ISO), erro de driver/offload ou congestionamento no switch/uplink do andar.',
        [
          'Abra o Gerenciador de Tarefas (taskmgr) › Desempenho › Ethernet/Wi-Fi e Processos (ordenando por “Rede”) para checar se alguma sincronização ou transferência local está saturando o envio/recebimento.',
          'Repita ping <gateway> -n 10 em uma segunda estação no mesmo switch/andar: se ambas perderem pacotes simultaneamente, o gargalo é no switch de acesso ou no uplink do rack, e não neste PC.',
          'Se a falha for exclusiva desta máquina, verifique no PowerShell estatísticas de descarte/erro da placa (Get-NetAdapterStatistics) e valide se houve atualização recente de driver de rede.',
          'Preserve tarefas gerenciadas de backup/antivírus e combine qualquer pausa de transferência grande com o usuário antes de encerrar processos.',
        ],
        'Acompanhe a normalização do gráfico de rede no Gerenciador de Tarefas e confirme ping ao gateway com 0% de perda e latência estável.',
        'Se o jitter/perda até o gateway ocorrer em várias estações do setor ou houver erros crescentes em Get-NetAdapterStatistics, acione Redes informando andar/switch, horários de pico, saída do ping -n 10 e comparação entre estações.',
        { command: 'taskmgr', visual: 'win-taskmgr' },
      ),
      wan_qos: r(
        'Escalonar congestionamento de link WAN/VPN e revisão de QoS (Voz/ERP) para Redes',
        'A rede local até o gateway está íntegra, mas um trecho intermediário (link MPLS/SD-WAN, túnel VPN ou provedor ISP) apresenta congestionamento, perda de pacotes ou falta de priorização (QoS/DSCP) para tráfego de voz e ERP.',
        [
          'Salve a evidência completa de tracert -d <IP_destino> e dois testes de ping <IP_destino> -n 10 em horários distintos (especialmente durante o pico de uso ou durante uma chamada picotando).',
          'Compare o mesmo teste a partir de outra estação da filial/setor e registre se o problema afeta apenas tráfego de voz/Teams, apenas o ERP na matriz ou toda a saída de internet.',
          'Para usuários em home office via VPN, compare o ping para o gateway de internet doméstico (fora do túnel) com o ping pelo túnel para diferenciar link residencial saturado de gargalo no concentrador VPN.',
          'Registre o horário exato de início, quantidade de usuários impactados e se há grandes uploads/backups agendados coincidindo com o horário da degradação.',
        ],
        'Após atuação da equipe de Redes/Operadora (troca de rota, ajuste de banda ou fila QoS), repita ping -n 10 e tracert -d confirmando queda da latência e 0% de perda.',
        'Acione Redes/Telecom enviando origem/filial, IP do servidor de ERP/Voz, saída completa de tracert -d e ping -n 10 (local vs destino), horários de pico e impacto em usuários.',
        { command: 'tracert -d 192.168.1.1', visual: 'cmd-ping' },
      ),
      servidor_app: r(
        'Rede com baixa latência — escalonar desempenho do servidor de ERP/Voz ou banco de dados',
        'Tanto o gateway local quanto a rota completa até o servidor de destino apresentam baixa latência e 0% de perda, indicando que a lentidão ou travamento ocorre na camada de aplicação (CPU/banco do ERP, fila de API ou codec/dispositivo de áudio no cliente).',
        [
          'Valide a abertura imediata da porta TCP do serviço com Test-NetConnection -ComputerName example.com -Port 443 (ajustando host e porta do ERP/Voz) e confirme que não há bloqueio ou retransmissão na camada de transporte.',
          'No caso de ERP/sistema web, abra o DevTools do navegador (F12 › Rede) e observe a barra “Waiting for server response (TTFB)”: tempo alto de resposta do servidor com rede rápida comprova lentidão no backend/banco.',
          'No caso de Voz/Teams com rede limpa, verifique no Gerenciador de Tarefas se CPU ou memória RAM da estação não está em 100% (gargalo de CPU também faz áudio robotizar) e teste outro headset.',
          'Confirme se a lentidão acontece apenas em relatórios pesados ou consultas específicas do sistema, e se ocorre igual em outras filiais.',
        ],
        'Após ajuste pela equipe de Aplicação/Sistemas ou alívio de CPU local, valide o tempo de resposta da tela do ERP ou a qualidade da chamada de voz com o usuário.',
        'Acione o suporte de ERP/Aplicação/Telefonia enviando as evidências de rede limpa (ping -n 10 com 0% de perda, tracert -d e Test-NetConnection), módulo/tela lenta, horário exato e usuários afetados.',
        { command: 'Test-NetConnection -ComputerName example.com -Port 443', visual: 'cmd-tnc' },
      ),
    },
  },
  {
    id: 'dhcp_escopo',
    title: 'Conflito de IP, escopo DHCP esgotado e Relay',
    description:
      'APIPA seletivo em uma VLAN (escopo DHCP lotado ou Relay quebrado), IP fixo duplicado (Evento 4199 / arp -a) ou DHCP intruso.',
    keywords:
      'dhcp escopo esgotado pool lotado relay ip helper-address apipa 169.254 conflito ip duplicado 4199 arp -a rogue dhcp vlan',
    category: 1,
    icon: 'radio',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    danger:
      'Nunca configure um IP fixo “provisório” dentro de um escopo DHCP para contornar falta de IP — isso cria conflitos silenciosos (Evento 4199) e derruba outras estações quando o servidor renovar concessões.',
    nodes: {
      start: q(
        'A estação está recebendo endereço APIPA (169.254.x.x) sem concessão DHCP ou apresenta conflito de IPv4 duplicado?',
        [
          'No Prompt de Comando, execute ipconfig /all e observe a placa ativa: confira se o Endereço IPv4 caiu em 169.254.x.x (sem Servidor DHCP e sem Gateway) ou se recebeu/possui um IP da rede que oscila com alertas de endereço duplicado.',
          'Em casos de queda intermitente com IP preenchido, observe também se aparece “(Duplicado)” ao lado do IPv4 no ipconfig /all ou se o Windows registrou conflito no log Sistema.',
        ],
        'Separar ausência de concessão DHCP (APIPA) de conflito de IP duplicado direciona para trilhas completamente distintas: escopo/Relay de um lado e duplicidade MAC/IP ou Rogue DHCP do outro.',
        ['A estação ficou em 169.254.x.x (APIPA) sem receber concessão do servidor DHCP.', 'escopo_vlan'],
        ['A estação tem IP corporativo (ou estranho), mas sofre quedas/conflito de IPv4.', 'conflito_arp'],
        {
          command: 'ipconfig /all',
          visual: 'cmd-ipconfig',
          yesLabel: 'APIPA (169.254.x.x) / sem DHCP',
          noLabel: 'Conflito de IP ou DHCP divergente',
          learn: {
            purpose:
              'Classifica o incidente entre falha na obtenção de concessão DHCP (APIPA 169.254.x.x) e colisão/divergência de endereços IPv4 já atribuídos na sub-rede.',
            eliminates:
              'Quando o IP é APIPA, descarta conflito de IP estático duplicado e foca em esgotamento do escopo DHCP, DHCP Relay ou falha do cliente; quando há IP duplicado, foca em ARP e Evento 4199.',
            riskIfSkipped:
              'Tentar renovar DHCP repetidamente diante de um conflito causado por uma impressora com IP fixo invasor só devolve o mesmo problema até que o equipamento duplicado seja identificado pelo MAC.',
            beginnerTip:
              '169.254.x.x (APIPA) não significa defeito da placa de rede: é o endereço de emergência que o Windows gera após enviar pacotes DHCP Discover e não receber nenhuma oferta válida da rede.',
            beginnerTerms: ['DHCP', 'APIPA', 'IP (Endereço IP)', 'VLAN'],
          },
          example: {
            normal: {
              label: 'Falha de concessão DHCP com endereço APIPA',
              output:
                'DHCP Habilitado . . . . . . . . . . . . : Sim\nEndereço IPv4 de Configuração Automática : 169.254.71.14\nGateway Padrão . . . . . . . . . . . . . :',
              cue: 'A interface tem link ativo e DHCP habilitado, mas nenhum servidor DHCP concedeu endereço, resultando em 169.254.x.x sem gateway.',
            },
            abnormal: {
              label: 'IPv4 duplicado ou concessão conflitante',
              output:
                'Endereço IPv4 . . . . . . . : 10.20.14.32(Duplicado)\nMáscara de Sub-rede . . . . : 255.255.255.0\n(ou quedas constantes com alerta de conflito de endereço IP)',
              cue: 'A estação possui um IP da rede corporativa, porém outro dispositivo responde pelo mesmo IPv4 ou um servidor DHCP não autorizado está interferindo.',
            },
            tip: 'Sempre confira se a placa analisada no ipconfig /all é realmente a interface conectada — adaptadores virtuais ou cabos desconectados não contam como falha de DHCP.',
          },
        },
      ),
      escopo_vlan: q(
        'O APIPA (169.254.x.x) ocorre para novos equipamentos em uma VLAN/setor específico enquanto outras VLANs recebem IP normalmente?',
        [
          'Compare conectando outra máquina (ou verificando colegas que acabaram de ligar o PC/entrar no Wi-Fi) nessa mesma VLAN/andar: observe se quem já estava conectado com lease ativo segue trabalhando enquanto qualquer estação nova cai em 169.254.x.x.',
          'Confirme se equipamentos em outra VLAN ou andar diferente continuam recebendo IP normalmente pelo DHCP — APIPA seletivo em uma única VLAN é o sintoma clássico de escopo DHCP esgotado (100% ocupado) ou falha de DHCP Relay (ip helper-address) no gateway daquela VLAN.',
        ],
        'Testar o escopo coletivo na VLAN separa um defeito local na máquina (serviço Cliente DHCP ou porta específica) de um incidente de infraestrutura que exige expansão/limpeza do escopo ou correção do DHCP Relay.',
        ['Novas estações na mesma VLAN caem em APIPA, mas outras VLANs recebem IP normalmente.', 'pool_relay'],
        ['Outras estações novas recebem IP normalmente nesta mesma VLAN; só este PC fica em APIPA.', 'cliente_dhcp'],
        {
          command: 'ipconfig /all',
          visual: 'cmd-ipconfig',
          yesLabel: 'Só nesta VLAN / novos clientes',
          noLabel: 'Só neste computador',
          learn: {
            purpose:
              'Determina se a falta de concessão DHCP é seletiva a uma VLAN/escopo inteiro (pool esgotado ou DHCP Relay quebrado) ou isolada a uma única estação.',
            eliminates:
              'Quando apenas novas conexões naquela VLAN falham enquanto outras VLANs funcionam, elimina falha no serviço DHCP global e defeito local do Windows, apontando diretamente para o escopo ou Relay da VLAN.',
            riskIfSkipped:
              'Formatar ou trocar o notebook de um usuário porque “só ele ficou em APIPA” enquanto os colegas antigos ainda têm lease válido esconde um escopo DHCP 100% lotado na sala.',
            beginnerTip:
              'Quando um escopo DHCP lota, quem já estava trabalhando continua com internet até o tempo de concessão (lease) vencer — por isso parece um defeito só de quem chegou agora ou voltou do almoço.',
            beginnerTerms: ['DHCP', 'VLAN', 'APIPA', 'CIDR'],
          },
          example: {
            normal: {
              label: 'APIPA seletivo em novos dispositivos da mesma VLAN',
              output:
                'Notebook A (novo na VLAN 20): 169.254.18.90 (APIPA)\nNotebook B (novo na VLAN 20): 169.254.92.11 (APIPA)\nNotebook C (VLAN 10):         10.20.10.64 (DHCP OK)',
              cue: 'Apenas equipamentos tentando obter nova concessão nessa VLAN específica falham, caracterizando pool DHCP esgotado ou falha de DHCP Relay.',
            },
            abnormal: {
              label: 'Falha isolada exclusivamente nesta estação',
              output:
                'Notebook afetado (VLAN 20): 169.254.18.90 (APIPA)\nNotebook teste (mesma VLAN): 10.20.20.115 (Servidor DHCP: 10.20.1.10)',
              cue: 'A mesma VLAN entrega IP normalmente para outra estação nova, restringindo o defeito ao cliente DHCP deste Windows, cabo ou porta individual do switch.',
            },
            tip: 'Anote o IP do “Servidor DHCP” exibido em uma máquina que ainda está funcionando nessa VLAN — essa informação acelera muito o encaminhamento para a equipe de Redes.',
          },
        },
      ),
      conflito_arp: q(
        'O log Sistema (Evento 4199) ou a tabela arp -a revela outro endereço MAC respondendo pelo mesmo IP na sub-rede?',
        [
          'No PowerShell, execute o comando abaixo (Get-WinEvent) e procure o Evento ID 4199 (origem Tcpip), que registra o endereço IP em conflito e o endereço físico (MAC) do equipamento concorrente.',
          'Em uma estação vizinha da mesma VLAN, execute ping no IP disputado seguido de arp -a no Prompt de Comando: compare o endereço físico listado ao lado desse IP com o MAC real da estação afetada (em ipconfig /all) — e confira também se o campo “Servidor DHCP” em ipconfig /all é realmente o servidor oficial da empresa.',
        ],
        'Cruzar Evento 4199 com arp -a identifica o MAC exato do invasor (ex.: impressora, câmera ou PC com IP fixo dentro do pool DHCP) ou desmascara um roteador intruso distribuindo DHCP fora do padrão (Rogue DHCP).',
        ['Evento 4199 ou arp -a confirma outro MAC ocupando o mesmo IPv4 na sub-rede.', 'ip_duplicado'],
        ['Não há MAC duplicado, mas o IP/gateway veio de um servidor DHCP fora do padrão (Rogue DHCP).', 'rogue_dhcp'],
        {
          command: 'Get-WinEvent -LogName System -MaxEvents 15 | Format-Table TimeCreated, Id, LevelDisplayName, ProviderName',
          visual: 'win-eventvwr',
          learn: {
            purpose:
              'Obtém prova objetiva de conflito de IP na camada 2 (dois endereços MAC usando o mesmo IPv4) via Evento 4199 e tabela ARP, diferenciando de um servidor DHCP não autorizado.',
            eliminates:
              'Confirmar o MAC concorrente em 4199/arp -a elimina especulação sobre falha do Windows e entrega à equipe de Redes o endereço físico exato para rastrear na tabela CAM do switch.',
            riskIfSkipped:
              'Apenas renovar o IP da estação vítima sem localizar o MAC do dispositivo com IP fixo invasor faz o conflito reaparecer em outro computador assim que o DHCP reaproveitar aquele IP.',
            beginnerTip:
              'Os 6 primeiros caracteres do MAC (OUI) revelam o fabricante do aparelho invasor (ex.: HP, Intel, TP-Link, Apple) — você pode colar o MAC na aba IPs privados / Analisador de MAC do Lab para identificar o tipo de dispositivo na hora.',
            beginnerTerms: ['MAC (Endereço físico)', 'IP (Endereço IP)', 'DHCP', 'LAN'],
          },
          example: {
            normal: {
              label: 'Conflito confirmado por Evento 4199 e tabela arp -a',
              output:
                'Event ID 4199 · Tcpip · Conflito de endereço IP 10.20.14.32 com MAC 3C-52-82-4A-11-90\narp -a -> 10.20.14.32    3c-52-82-4a-11-90    dinâmico (diferente do PC afetado)',
              cue: 'Há outro dispositivo na mesma VLAN respondendo em ARP pelo mesmo IPv4, quase sempre um IP fixo configurado manualmente dentro da faixa dinâmica do DHCP.',
            },
            abnormal: {
              label: 'Servidor DHCP desconhecido / Rogue DHCP na rede',
              output:
                'ipconfig /all:\nServidor DHCP . . . . . : 192.168.0.1 (esperado: 10.20.1.10)\nGateway Padrão . . . .  : 192.168.0.1',
              cue: 'Sem Evento 4199, mas a máquina recebeu concessão de um IP de servidor DHCP que não pertence à infraestrutura corporativa (roteador doméstico plugado na LAN).',
            },
            tip: 'Lembre-se de rodar arp -a a partir de uma estação na mesma VLAN do conflito, pois a tabela ARP só enxerga endereços MAC do próprio domínio de broadcast (camada 2).',
          },
        },
      ),
      pool_relay: r(
        'Escalonar escopo DHCP esgotado ou falha de DHCP Relay (ip helper-address) para Redes',
        'A falha de concessão DHCP atinge apenas novas conexões em uma VLAN específica — causada por pool de endereços 100% ocupado (escopo esgotado, tempo de lease longo demais ou excesso de dispositivos móveis) ou perda/erro do DHCP Relay (ip helper-address) no switch L3/roteador da VLAN.',
        [
          'Anote o nome/número do setor, andar, SSID (se Wi-Fi) e o IP/Servidor DHCP de uma estação antiga que ainda mantém lease ativo nessa mesma VLAN.',
          'Registre os endereços MAC e hostnames de pelo menos 2 equipamentos novos que caíram em 169.254.x.x na mesma VLAN para comprovar impacto coletivo.',
          'Não atribua IPs estáticos manuais nas estações afetadas para “quebrar o galho”, pois isso gerará conflitos graves assim que o escopo voltar a operar.',
          'Se houver rede alternativa autorizada pela TI (ex.: cabo em VLAN operacional), oriente como contorno temporário enquanto Redes atua no escopo/Relay.',
        ],
        'Após a equipe de Redes liberar/expandir o escopo DHCP ou corrigir o DHCP Relay, reconecte a interface (ou renove apenas essa placa com canal alternativo) e valide IPv4 produtivo em ipconfig /all.',
        'Acione imediatamente Redes/Infra informando VLAN/setor afetado, faixa IP esperada, servidor DHCP de referência, quantidade de novos equipamentos em APIPA e confirmação de que outras VLANs continuam operando.',
        { command: 'ipconfig /all', visual: 'cmd-ipconfig' },
      ),
      cliente_dhcp: r(
        'Tratar cliente DHCP local, porta do switch ou serviço Cliente DHCP nesta estação',
        'Outras estações novas recebem IP normalmente na mesma VLAN, isolando o problema no serviço Cliente DHCP do Windows, no adaptador/cabo, em filtro de porta do switch (DHCP Snooping/802.1X) ou em placa virtual interferindo.',
        [
          'Execute Get-Service Dhcp no PowerShell para confirmar que o serviço “Cliente DHCP” do Windows está em execução (Running).',
          'Confira em ipconfig /all se “DHCP Habilitado” está como Sim, registre o MAC físico da placa e valide se o link Ethernet/Wi-Fi está estável sem bloqueio 802.1X ou MAC aleatório.',
          'Com acesso presencial ou canal alternativo, teste outro patch cord/tomada vizinha e renove exclusivamente a interface afetada com ipconfig /renew "<nome exato do adaptador>" (nunca rode /release remoto sem canal alternativo).',
          'Verifique no Visualizador de Eventos (log Sistema / Dhcp-Client) o código exato da falha ao solicitar o IP.',
        ],
        'Execute ipconfig /all confirmando que a placa saiu de 169.254.x.x, recebeu IPv4/gateway corporativos e acessa os sistemas internos.',
        'Se o serviço Dhcp estiver Running e a estação continuar em APIPA mesmo em outro cabo/tomada (ou só naquela tomada específica), acione Redes enviando MAC físico, etiqueta da tomada e o evento do Dhcp-Client.',
        { command: 'Get-Service Dhcp', visual: 'cmd-services' },
      ),
      ip_duplicado: r(
        'Isolar dispositivo com IP fixo duplicado (via MAC / arp -a) e escalonar correção no escopo',
        'Outro dispositivo na mesma sub-rede está ocupando o mesmo IPv4 (identificado pelo MAC no Evento 4199 ou em arp -a) — cenário típico de impressora, câmera, relógio de ponto ou servidor configurado com IP fixo dentro da faixa dinâmica do DHCP sem exclusão ou reserva.',
        [
          'Registre o IPv4 em conflito, o MAC da estação afetada (de ipconfig /all) e o MAC do equipamento concorrente obtido no Evento 4199 ou via arp -a em uma máquina vizinha.',
          'Consulte os 3 primeiros octetos (OUI) do MAC concorrente na ferramenta de análise de MAC do aplicativo para identificar o fabricante (ex.: impressora, AP, celular ou PC).',
          'Não desconecte equipamentos desconhecidos sem confirmação de Redes/setor; se for uma impressora ou dispositivo local sob gestão do suporte que recebeu IP fixo indevido, aguarde alinhamento com Redes para movê-lo para faixa reservada ou criar exclusão no escopo DHCP.',
          'Com acesso presencial ou canal alternativo, após Redes bloquear/mover o IP invasor ou criar exclusão, renove apenas a interface da estação afetada para que receba um IP limpo.',
        ],
        'Execute ipconfig /all confirmando novo IPv4 sem marcação “(Duplicado)”, verifique ausência de novos Eventos 4199 e valide estabilidade da conexão.',
        'Acione Redes informando o IPv4 em conflito, a VLAN/setor, o MAC da estação vítima, o MAC concorrente coletado em Evento 4199 / arp -a (e fabricante OUI) e o horário da ocorrência para localização na tabela MAC do switch e exclusão no DHCP.',
        { command: 'ipconfig /all', visual: 'cmd-ipconfig' },
      ),
      rogue_dhcp: r(
        'Escalonar suspeita de servidor DHCP não autorizado (Rogue DHCP) ou falha de concessão',
        'A estação recebeu configurações de rede (IP, gateway ou DNS) entregues por um servidor DHCP fora do padrão corporativo — geralmente causado por um roteador Wi-Fi doméstico, hub ou máquina virtual em modo bridge plugados indevidamente em uma tomada da LAN.',
        [
          'Execute ipconfig /all e anote exatamente o IP listado em “Servidor DHCP”, o IPv4 recebido, o Gateway Padrão e os Servidores DNS divergentes.',
          'De uma máquina na mesma VLAN, rode arp -a para capturar o endereço físico (MAC) correspondente ao IP desse Servidor DHCP não autorizado.',
          'Verifique visualmente no setor se alguém conectou um roteador pessoal, repetidor ou equipamento de terceiros na tomada de parede (nunca desconecte equipamentos críticos sem validar com Redes/gestor do local).',
          'Alinhe imediatamente com Redes para habilitar/verificar DHCP Snooping no switch do andar e localizar a porta onde o MAC do servidor intruso está conectado.',
        ],
        'Após a remoção do servidor DHCP não autorizado pela equipe de Redes, renove a interface da estação (com canal alternativo) e confirme o Servidor DHCP oficial em ipconfig /all.',
        'Acione Redes/Segurança com prioridade alta informando o IP e o MAC (via arp -a) do Servidor DHCP não autorizado, a sala/andar/VLAN afetada e o bloco completo de ipconfig /all.',
        { command: 'ipconfig /all', visual: 'cmd-ipconfig' },
      ),
    },
  },
  {
    id: 'mtu_fragmentacao',
    title: 'Sistemas travam só em anexos ou telas grandes (MTU)',
    description:
      'Login e ping funcionam, mas upload de anexos, relatórios ou telas pesadas travam por fragmentação / MTU baixo em túnel VPN ou PPPoE.',
    keywords:
      'mtu fragmentacao pmtu black hole ping -f -l 1400 anexo trava tela grande upload falha pppoe vpn ipsec mss clamping',
    category: 1,
    icon: 'wifi',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    danger:
      'Não altere manualmente o MTU da interface com netsh sem validar o valor exato com a equipe de Redes e garantir um canal alternativo em atendimentos remotos — um ajuste incorreto pode derrubar a sessão.',
    nodes: {
      start: q(
        'O ping comum responde, mas ping -f -l 1400 falha com pedido de fragmentação ou esgota o tempo limite?',
        [
          'No Prompt de Comando, execute primeiro um ping comum de 32 bytes para o IP do servidor interno (ou gateway VPN/destino afetado) para confirmar que ICMP responde nesse endereço.',
          'Em seguida, execute ping -f -l 1400 192.168.1.1 (trocando 192.168.1.1 pelo destino real; -f impede fragmentação e -l 1400 envia 1400 bytes de dados, somando 1428 bytes com cabeçalhos IP+ICMP). Se o ping pequeno responde mas o de 1400 bytes falha com “O pacote precisa ser fragmentado” ou timeout silencioso, há restrição de MTU/PMTU.',
        ],
        'Esse teste comprova de forma objetiva o clássico “PMTU Black Hole”: pacotes pequenos (login, menus, ping padrão) passam normalmente, mas quadros grandes (anexos, PDFs, telas pesadas de ERP e handshake TLS grande) são descartados no caminho.',
        ['Ping pequeno passa, mas ping -f -l 1400 pede fragmentação ou dá timeout.', 'escopo_rede'],
        ['O destino responde normalmente ao ping -f -l 1400 sem erro nem perda.', 'mtu_normal'],
        {
          command: 'ping -f -l 1400 192.168.1.1',
          visual: 'cmd-ping',
          learn: {
            purpose:
              'Testa o tamanho máximo de pacote sem fragmentação (Path MTU) até o destino para confirmar se quadros grandes estão sendo descartados em túneis VPN, PPPoE ou firewalls.',
            eliminates:
              'Quando ping -f -l 1400 responde sem erro (e até 1472 na LAN), descarta gargalo de MTU/fragmentação e redireciona a análise para limite de upload da aplicação, proxy ou perda geral de pacotes.',
            riskIfSkipped:
              'Limpar cache do navegador, trocar de computador ou culpar o ERP quando existe um PMTU Black Hole em um túnel VPN/PPPoE faz o usuário continuar travando sempre que tenta enviar anexos ou carregar telas densas.',
            beginnerTip:
              'A rede Ethernet padrão suporta MTU 1500 bytes (1472 bytes de payload no ping + 28 bytes de cabeçalho IP/ICMP). Túneis VPN (IPsec/SSL) e links PPPoE adicionam cabeçalhos extras, reduzindo o espaço útil para 1300–1420 bytes.',
            beginnerTerms: ['ICMP', 'VPN', 'Gateway', 'LAN'],
          },
          example: {
            normal: {
              label: 'Pacote grande atravessa o caminho sem fragmentar',
              output:
                'Disparando 10.20.1.30 com 1400 bytes de dados:\nResposta de 10.20.1.30: bytes=1400 tempo=14ms TTL=62\nPacotes: Enviados = 4, Recebidos = 4, Perdidos = 0 (0% de perda)',
              cue: 'O payload de 1400 bytes com a flag Don’t Fragment (-f) chegou e voltou intacto, afastando bloqueio severo de MTU nesse trecho.',
            },
            abnormal: {
              label: 'Erro de fragmentação ou timeout apenas em pacotes grandes',
              output:
                'Disparando 10.20.1.30 com 1400 bytes de dados:\nO pacote precisa ser fragmentado, mas a desfragmentação está ativa.\n(ou Esgotado o tempo limite do pedido enquanto o ping de 32 bytes responde)',
              cue: 'Pacotes pequenos passam, mas pacotes de 1400 bytes são bloqueados ou descartados silenciosamente no meio da rota (PMTU Black Hole).',
            },
            tip: 'Se o destino corporativo bloquear ICMP totalmente, realize o teste contra o IP do gateway do túnel VPN ou outro servidor interno na mesma rota que responda ping.',
          },
        },
      ),
      escopo_rede: q(
        'O travamento em anexos/telas grandes desaparece ao testar o mesmo notebook em outra rede (ex.: 4G/5G corporativo ou LAN direta)?',
        [
          'Com o mesmo notebook e o mesmo anexo/tela de ERP, reduza o valor de -l no comando abaixo (testando 1360, 1300 e 1260) para anotar o maior tamanho que passa na rede atual.',
          'Em seguida, teste a mesma operação em uma rede diferente (ex.: roteamento 4G/5G corporativo ou direto na LAN do escritório sem PPPoE/VPN residencial) e compare se o limite de MTU sobe e o anexo envia sem travar.',
        ],
        'Comparar com outra rede separa um MTU reduzido no link/túnel (PPPoE doméstico, CGNAT, túnel VPN sem MSS clamping) de uma configuração de MTU ou offload defeituosa dentro do próprio Windows.',
        ['Na outra rede o anexo/tela funciona normal e o ping -f -l aceita pacotes maiores.', 'tunel_pppoe'],
        ['Mesmo trocando de rede, pacotes grandes continuam falhando a partir desta estação.', 'mtu_estacao'],
        {
          command: 'ping -f -l 1300 192.168.1.1',
          visual: 'cmd-ping',
          yesLabel: 'Melhora em outra rede / sem túnel',
          noLabel: 'Falha igual em qualquer rede',
          learn: {
            purpose:
              'Isola se a restrição de MTU pertence ao caminho externo (link PPPoE, roteador doméstico ou encapsulamento VPN) ou à pilha de rede/adaptador do próprio computador.',
            eliminates:
              'Se em outra rede o mesmo notebook transmite anexos grandes sem problemas, elimina defeito na placa de rede e no Windows, provando que o corte ocorre no túnel VPN ou no enlace PPPoE/ISP.',
            riskIfSkipped:
              'Alterar parâmetros de placa de rede ou reinstalar o Windows quando o culpado é um roteador PPPoE doméstico (MTU 1492) somado ao cabeçalho de uma VPN corporativa gera trabalho desnecessário.',
            beginnerTip:
              'Para descobrir o MTU exato do caminho, encontre o maior valor de -l que responde sem erro e some 28 bytes (20 IP + 8 ICMP). Por exemplo: se passa até -l 1352, o Path MTU efetivo é 1380.',
            beginnerTerms: ['VPN', 'ICMP', 'NAT', 'Gateway'],
          },
          example: {
            normal: {
              label: 'Limite de MTU acompanha a rede/túnel (melhora em outra rede)',
              output:
                'Wi-Fi PPPoE + VPN: -l 1400 falha | -l 1300 responde (MTU efetivo ~1328)\n4G corporativo / LAN: -l 1400 responde e anexo envia em 3 segundos',
              cue: 'Ao sair do link PPPoE/roteador problemático ou do túnel VPN afetado, pacotes grandes e uploads voltam a funcionar normalmente.',
            },
            abnormal: {
              label: 'Estação falha com pacotes grandes até na rede local limpa',
              output:
                'LAN do escritório (este PC): ping -f -l 1400 -> falha\nLAN do escritório (PC vizinho): ping -f -l 1472 -> responde em 1ms',
              cue: 'Apenas este equipamento não consegue transmitir pacotes grandes mesmo na rede corporativa local, apontando para MTU local reduzido ou bug de driver/offload.',
            },
            tip: 'Em conexões residenciais com fibra PPPoE + VPN IPsec, o bloqueio de ICMP “Fragmentation Needed” em roteadores domésticos impede o TCP de ajustar o tamanho dos pacotes automaticamente.',
          },
        },
      ),
      mtu_normal: q(
        'Mesmo passando pacotes grandes no ping, o travamento ocorre apenas em um sistema/upload específico ou envolve proxy/antivírus?',
        [
          'No PowerShell, valide a conectividade TCP da porta do serviço com Test-NetConnection -ComputerName example.com -Port 443 e teste o envio do mesmo anexo em outro navegador homologado ou a partir de outra estação na mesma rede.',
          'Observe no navegador (F12 › Rede) se o servidor devolve erro explícito em arquivos grandes (como HTTP 413 Payload Too Large, 504 Gateway Timeout ou ERR_CONNECTION_RESET após vários segundos de upload).',
        ],
        'Com o Path MTU validado como normal, diferenciar um corte específico da aplicação/proxy/antivírus de uma perda geral de pacotes evita seguir tratando MTU quando a causa real é outra.',
        ['A falha ocorre só nesse sistema/upload (limite MB, timeout do proxy/WAF ou inspeção antivírus).', 'proxy_limite_app'],
        ['O travamento e a lentidão acontecem em múltiplos serviços e transferências na rede.', 'perda_oculta'],
        {
          command: 'Test-NetConnection -ComputerName example.com -Port 443',
          visual: 'cmd-tnc',
          yesLabel: 'Só um sistema / proxy / limite upload',
          noLabel: 'Instabilidade geral na rede',
          learn: {
            purpose:
              'Após descartar fragmentação de MTU, separa bloqueios da camada de aplicação/proxy (limite de tamanho de arquivo, WAF, inspeção de upload) de degradação geral do enlace.',
            eliminates:
              'Confirmar que outros uploads funcionam e que apenas um sistema devolve 413/504/reset elimina defeito de rede local e foca no aplicativo, proxy ou módulo de inspeção.',
            riskIfSkipped:
              'Continuar reduzindo o MTU da estação quando o servidor web está rejeitando arquivos acima de 10 MB com HTTP 413 desperdiça tempo e degrada a eficiência da interface de rede.',
            beginnerTip:
              'Um anexo que trava sempre na mesma porcentagem ou em arquivos acima de certo tamanho (ex.: > 10 MB) costuma ser limite de upload no servidor/WAF ou timeout do proxy, não erro de MTU.',
            beginnerTerms: ['Proxy', 'Latência', 'ICMP'],
          },
          example: {
            normal: {
              label: 'Corte específico em um sistema ou filtro de upload',
              output:
                'Test-NetConnection -> TcpTestSucceeded : True\nF12 Rede (ERP): POST /upload -> HTTP 413 Payload Too Large (ou 504 Gateway Timeout)',
              cue: 'A rede transporta pacotes grandes normalmente, mas o servidor ou proxy rejeita o corpo da requisição pelo tamanho ou tempo de processamento.',
            },
            abnormal: {
              label: 'Degradação generalizada em várias transferências',
              output:
                'Uploads travam no ERP, no SharePoint e na cópia SMB ao mesmo tempo, com velocidade oscilando para 0 Kbps',
              cue: 'Múltiplos serviços independentes sofrem cortes mesmo com MTU íntegro, sugerindo perda de pacotes, duplex incorreto ou saturação do link.',
            },
            tip: 'Anote o tamanho exato em MB e a extensão do arquivo que trava: filtros DLP e antivírus corporativos frequentemente seguram uploads grandes de ZIP/PDF enquanto escaneiam o conteúdo.',
          },
        },
      ),
      tunel_pppoe: r(
        'Escalonar ajuste de MTU / TCP MSS Clamping no túnel VPN ou link PPPoE',
        'O túnel VPN (ou a soma de encapsulamento PPPoE + VPN/IPsec) reduziu o Path MTU efetivo e algum firewall no trajeto está descartando mensagens ICMP “Fragmentation Needed”, causando PMTU Black Hole apenas em telas grandes e anexos.',
        [
          'Anote o maior valor de payload que passou em ping -f -l <valor> <destino> (some 28 bytes para informar o Path MTU efetivo, ex.: -l 1352 => MTU 1380) e salve o comparativo com a rede alternativa onde funcionou.',
          'Documente o perfil/cliente VPN utilizado, o tipo de conexão de internet do usuário (fibra PPPoE, CGNAT, 4G) e quais sistemas/telas travam.',
          'Se houver aprovação formal da equipe de Redes (e canal alternativo em atendimento remoto), aguarde orientação para ajuste de MTU específico na interface VPN ou atualização do perfil do cliente — nunca chute valores arbitrários.',
          'Enquanto Redes ajusta o TCP MSS Clamping no gateway VPN/firewall, oriente o usuário a usar a rede alternativa aprovada para envios urgentes.',
        ],
        'Após ajuste de MSS Clamping/MTU pela equipe de Redes, repita ping -f -l no valor acordado e valide o carregamento completo da tela pesada e o envio do anexo.',
        'Acione Redes/VPN enviando perfil VPN, tipo de link do usuário, maior payload aprovado no ping -f -l (Path MTU medido), resultado comparativo na outra rede e sistema/URL afetado.',
        { command: 'ping -f -l 1300 192.168.1.1', visual: 'cmd-ping' },
      ),
      mtu_estacao: r(
        'Corrigir MTU local reduzido, offload de placa de rede ou driver nesta estação',
        'A estação falha ao transmitir pacotes grandes mesmo em redes limpas onde outros computadores passam 1472 bytes sem erro — normalmente por MTU manual reduzido na interface do Windows, bug de Large Send Offload (LSO)/Checksum Offload no driver ou software de segurança interferindo nos quadros.',
        [
          'No CMD, consulte o MTU atual de cada interface com “netsh interface ipv4 show subinterfaces” (somente leitura) para confirmar se Ethernet/Wi-Fi está no padrão 1500 e não reduzido indevidamente.',
          'Execute Get-NetAdapter no PowerShell para conferir o modelo da placa, versão do driver e se há adaptador USB-Ethernet/dock intermediando a conexão (teste direto sem a dock quando possível).',
          'Verifique no Gerenciador de Dispositivos se o driver de rede homologado pelo fabricante está atualizado — drivers antigos de placas Intel/Realtek frequentemente corrompem pacotes grandes com LSO (Large Send Offload) ativo.',
          'Não altere o MTU local nem propriedades avançadas de offload sem canal alternativo em suporte remoto e sem registrar os valores originais.',
        ],
        'Após corrigir driver/MTU local, confirme resposta a ping -f -l 1400 (ou 1472 na LAN) e valide o envio normal de anexos e telas grandes.',
        'Se o MTU em subinterfaces estiver em 1500 e o problema persistir com driver homologado atualizado, acione N2/Hardware/Segurança enviando modelo da placa, saída de Get-NetAdapter e o resultado comparativo de ping -f -l contra um PC vizinho.',
        { command: 'Get-NetAdapter', visual: 'cmd-netadapter' },
      ),
      proxy_limite_app: r(
        'MTU íntegro — investigar limite de upload, timeout no proxy/WAF ou inspeção do antivírus',
        'A rede transporta quadros grandes sem fragmentação, indicando que o corte ao enviar anexos ou abrir telas densas ocorre por limite de tamanho (HTTP 413), timeout do servidor/proxy (HTTP 504), regra de WAF ou varredura de upload do antivírus/DLP.',
        [
          'Capture no DevTools do navegador (F12 › Rede) o código HTTP exato, a URL do endpoint e o tempo decorrido até a falha ao enviar o anexo.',
          'Teste enviar um arquivo pequeno (ex.: 100 KB) versus o arquivo original para confirmar se existe um teto de tamanho em MB ou bloqueio por extensão/conteúdo (DLP).',
          'Compare o mesmo envio em outra estação do setor com o mesmo usuário: se falhar igual, o limite está no servidor da aplicação, WAF ou proxy corporativo.',
          'Se o problema for só nesta máquina, confira alertas recentes do antivírus/EDR ou extensão do navegador interceptando requisições.',
        ],
        'Após ajuste do limite/timeout ou da regra pela equipe responsável, repita o envio do anexo original e confirme conclusão sem travamento.',
        'Acione Aplicação/Proxy/Segurança enviando evidência de MTU saudável (ping -f -l 1400 OK), URL exata, tamanho/extensão do arquivo, código HTTP capturado em F12 e comparação entre estações.',
        { command: 'Test-NetConnection -ComputerName example.com -Port 443', visual: 'cmd-tnc' },
      ),
      perda_oculta: r(
        'Investigar perda de pacotes, duplex ou saturação no enlace (MTU descartado)',
        'O MTU está normal, mas transferências maiores sofrem interrupções por perda intermitente de pacotes, enlace degradado (10/100 Mbps ou duplex mismatch) ou congestionamento no caminho — o TCP sente qualquer perda muito mais forte em fluxos grandes.',
        [
          'Execute ping 192.168.1.1 -n 10 (primeiro para o gateway local, depois para o IP do servidor) para quantificar perda de pacotes e jitter durante uma transferência.',
          'Verifique em Get-NetAdapter se a placa está em 1 Gbps (e não degradada para 100/10 Mbps) e confira no Gerenciador de Tarefas se o upload/download local não está saturado.',
          'Siga o roteiro “Alta latência, jitter e perda de pacotes (ERP/Voz)” para isolar se a perda nasce no cabo/Wi-Fi local ou na rota WAN/VPN.',
        ],
        'Após eliminar a perda de pacotes no enlace, repita o envio de anexos e a abertura de telas pesadas confirmando fluidez contínua.',
        'Acione Redes enviando as medições de ping -n 10 (gateway e destino), LinkSpeed de Get-NetAdapter, confirmação de MTU ok e impacto observado nas transferências.',
        { command: 'ping 192.168.1.1 -n 10', visual: 'cmd-ping' },
      ),
    },
  },
]
