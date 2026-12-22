import type { CommandId } from '../commandGuides'
import type { VisualId } from '../visuals/types'
import type { Platform, SupportTier } from '../model'

export const procedureSpecialties = [
  'Todas',
  'Redes e Infraestrutura',
  'Active Directory e Identidade',
  'Microsoft 365 e Colaboração',
  'Windows e Sistema',
  'Hardware e Multi-fabricante',
  'Linux Corporativo',
  'Segurança e Operações',
] as const

export type ProcedureSpecialty = (typeof procedureSpecialties)[number]

interface ProcedureStepBase {
  visual?: VisualId
  title: string
  detail: string
}

export type ProcedureStep =
  | (ProcedureStepBase & { command: string; commandId: CommandId; placeholderHint?: string })
  | (ProcedureStepBase & { command?: undefined; commandId?: undefined; placeholderHint?: undefined })

export interface Procedure {
  id: string
  title: string
  specialty: Exclude<ProcedureSpecialty, 'Todas'>
  tier: SupportTier
  platform: Platform
  estimatedMin: number
  privilege: 'Usuário padrão' | 'Administrador local' | 'Admin de Domínio / M365' | 'Acesso físico autorizado'
  risk: 'Baixo' | 'Moderado' | 'Alto (requer aprovação)'
  riskNote?: string
  summary: string
  prerequisites: string[]
  steps: ProcedureStep[]
  validation: string[]
  rollback: string[]
  relatedFlows: string[]
}

export const procedures: Procedure[] = [
  // =========================================================================
  // 1. REDES E INFRAESTRUTURA (5)
  // =========================================================================
  {
    id: 'redes-diagnostico-camadas',
    title: 'Diagnóstico estruturado em camadas (Camada 1→7)',
    specialty: 'Redes e Infraestrutura',
    tier: 'N1',
    platform: 'Rede/Infra',
    estimatedMin: 12,
    privilege: 'Usuário padrão',
    risk: 'Baixo',
    summary:
      'Isola falhas de conectividade seguindo a ordem física, enlace, IP, roteamento, DNS e aplicação, evitando alterações desnecessárias na estação.',
    prerequisites: [
      'Acesso ao terminal (PowerShell ou Prompt de Comando) na estação afetada.',
      'Endereço de destino (FQDN, IP ou URL) e porta do serviço que apresenta falha.',
      'Confirmação se o sintoma afeta apenas uma estação ou outros equipamentos no mesmo setor.',
    ],
    steps: [
      {
        title: 'Camadas 1 e 2 — Verificar enlace físico ou Wi-Fi',
        visual: 'cmd-netadapter',
        detail:
          'No PowerShell (usuário padrão), confirme se o adaptador de rede está ativo, conectado e negociando velocidade adequada (ex.: 1 Gbps no cabo ou banda estável no Wi-Fi), descartando cabo solto ou modo avião.',
        command: 'Get-NetAdapter | Select-Object Name, Status, LinkSpeed',
        commandId: 'get-netadapter',
      },
      {
        title: 'Camada 3 — Validar IPv4, máscara, gateway e DNS',
        visual: 'cmd-ipconfig',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), consulte a pilha IP do adaptador em uso e descarte endereço APIPA (169.254.x.x), ausência de gateway padrão ou servidores DNS incompatíveis com a rede corporativa.',
        command: 'ipconfig /all',
        commandId: 'ipconfig-all',
      },
      {
        title: 'Camada 3 — Testar alcançabilidade do gateway padrão',
        visual: 'cmd-ping',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), envie pacotes ICMP para o gateway exibido no passo anterior para confirmar comunicação na sub-rede local e observar perda de pacotes ou latência alta.',
        command: 'ping -n 4 <gateway>',
        commandId: 'ping',
        placeholderHint:
          '<gateway>: use o IPv4 listado em Gateway Padrão na saída do ipconfig /all do passo anterior.',
      },
      {
        title: 'Camadas 4 e 7 — Testar resolução DNS e porta TCP do serviço',
        visual: 'cmd-tnc',
        detail:
          'No PowerShell (usuário padrão), verifique se o nome do sistema resolve para o IP esperado e se a porta TCP de destino (ex.: 443, 445, 3389) responde sem timeout ou recusa.',
        command: 'Test-NetConnection -ComputerName <host> -Port <porta>',
        commandId: 'test-netconnection',
        placeholderHint:
          '<host>: informe o FQDN ou IP do sistema afetado. <porta>: use a porta TCP do serviço (ex.: 443 para HTTPS, 445 para SMB/pastas, 3389 para RDP).',
      },
      {
        title: 'Camada 7 — Validar comportamento na aplicação ou navegador',
        visual: 'win-cert-proxy-profile',
        detail:
          'Com a porta TCP acessível, diferencie falhas de camada de aplicação (erro HTTP 403/407 de proxy, aviso de certificado TLS, sessão expirada ou erro interno do servidor).',
      },
    ],
    validation: [
      'Camada exata da falha identificada com evidência objetiva (enlace, DHCP/IP, rota, DNS, porta bloqueada ou aplicação).',
      'Quando o acesso é restabelecido, o teste TCP retorna sucesso e o aplicativo responde normalmente ao usuário.',
    ],
    rollback: [
      'Procedimento exclusivamente de leitura — nenhuma configuração da estação é alterada durante a execução.',
      'Encerrar janelas de terminal e remover anotações temporárias após consolidar o resumo técnico no chamado.',
    ],
    relatedFlows: ['rede', 'dns_corporativo', 'latencia_jitter'],
  },
  {
    id: 'redes-renovacao-ip-dns-segura',
    title: 'Renovação controlada de IP/DNS preservando acesso remoto',
    specialty: 'Redes e Infraestrutura',
    tier: 'N1',
    platform: 'Windows',
    estimatedMin: 8,
    privilege: 'Usuário padrão',
    risk: 'Moderado',
    summary:
      'Renova a concessão DHCP de uma interface específica e atualiza o cache DNS sem derrubar o atendimento remoto nem redefinir todos os adaptadores.',
    prerequisites: [
      'Canal alternativo ativo com o usuário (telefone ou chat no celular) caso o acesso remoto oscile momentaneamente.',
      'Confirmação prévia de que a estação utiliza IP automático (DHCP) e não depende de IP estático cadastrado.',
      'Nome exato do adaptador de rede que será renovado.',
    ],
    steps: [
      {
        title: 'Mapear adaptadores e registrar estado atual',
        visual: 'cmd-netadapter',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), identifique o nome exato do adaptador ativo e anote IPv4, máscara, gateway, servidor DHCP e DNS atuais antes de qualquer renovação.',
        command: 'ipconfig /all',
        commandId: 'ipconfig-all',
      },
      {
        title: 'Confirmar modo DHCP habilitado',
        visual: 'cmd-ipconfig',
        detail:
          'Verifique no resultado anterior se o campo "DHCP Habilitado" está marcado como "Sim" para o adaptador alvo; se estiver como "Não", interrompa e valide a configuração estática com Redes/N2.',
      },
      {
        title: 'Renovar a concessão apenas na interface alvo',
        visual: 'cmd-ipconfig-renew',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), solicite a renovação direcionada ao adaptador identificado (sem liberar globalmente a pilha de rede) para reduzir o risco de desconexão definitiva em atendimento remoto.',
        command: 'ipconfig /renew "<Nome do Adaptador>"',
        commandId: 'ipconfig-renew-targeted',
        placeholderHint:
          '<Nome do Adaptador>: copie exatamente o nome após Adaptador Ethernet ou Adaptador de Rede sem Fio no ipconfig /all, mantendo as aspas.',
      },
      {
        title: 'Atualizar o cache local de resolução de nomes',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), limpe registros DNS antigos armazenados localmente na estação para eliminar respostas negativas ou IPs desatualizados.',
        command: 'ipconfig /flushdns',
        commandId: 'ipconfig-flushdns',
      },
      {
        title: 'Revalidar IPv4, gateway e tradução DNS ponta a ponta',
        visual: 'cmd-nslookup',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), confirme que a interface recebeu IP corporativo válido e teste a resolução de um FQDN interno ou externo autorizado antes de encerrar.',
        command: 'nslookup example.com',
        commandId: 'nslookup',
      },
    ],
    validation: [
      'Adaptador apresenta IPv4 válido da sub-rede corporativa (fora de 169.254.x.x), gateway preenchido e servidores DNS corretos.',
      'Resolução de nomes internos e externos funciona normalmente via nslookup e navegador.',
      'Sessão de acesso remoto e sistemas do usuário permanecem estáveis após a renovação.',
    ],
    rollback: [
      'Se a interface não receber nova concessão, orientar o usuário pelo canal alternativo a reconectar o cabo de rede ou alternar temporariamente para o Wi-Fi corporativo.',
      'Caso o equipamento utilize configuração estática documentada, restaurar os valores anotados no passo 1 e escalar ao N2/Redes para verificar o escopo DHCP.',
    ],
    relatedFlows: ['ip', 'dns', 'dhcp_escopo'],
  },
  {
    id: 'redes-triagem-ponto-patch-poe',
    title: 'Triagem de ponto de rede, patch panel e PoE',
    specialty: 'Redes e Infraestrutura',
    tier: 'N2',
    platform: 'Rede/Infra',
    estimatedMin: 15,
    privilege: 'Acesso físico autorizado',
    risk: 'Moderado',
    summary:
      'Isola falhas de link físico, negociação em 100 Mbps ou ausência de energia PoE entre a tomada da mesa, o patch panel e a porta do switch no rack.',
    prerequisites: [
      'Autorização formal e acesso acompanhado/registrado à sala técnica ou rack de rede.',
      'Identificação da etiqueta da tomada RJ-45 na mesa e mapa de portas, quando disponível.',
      'Patch cord homologado sabidamente funcional e equipamento de teste (notebook ou testador de cabo).',
    ],
    steps: [
      {
        title: 'Inspecionar tomada da mesa e trocar patch cord local',
        visual: 'hw-network-physical',
        detail:
          'Verifique integridade física da tomada RJ-45, pinos amassados ou travas quebradas e substitua o cabo da mesa por um patch cord sabidamente funcional.',
      },
      {
        title: 'Isolar estação versus infraestrutura de cabeamento',
        visual: 'hw-rj45-leds',
        detail:
          'Conecte um notebook de teste na mesma tomada. No PowerShell (usuário padrão), confira se o enlace sobe, a velocidade negociada e o endereço MAC para descartar falha na placa de rede original.',
        command: 'Get-NetAdapter | Select-Object Name, Status, LinkSpeed, MacAddress',
        commandId: 'get-netadapter',
      },
      {
        title: 'Rastrear o ponto no patch panel até o switch',
        visual: 'n2-infra-rack-switch',
        detail:
          'Localize a identificação do ponto no patch panel do rack e acompanhe o patch cord correspondente até a porta física do switch sem tensionar nem desconectar cabos vizinhos.',
      },
      {
        title: 'Verificar LEDs de link, atividade e status PoE',
        visual: 'hw-rj45-leds',
        detail:
          'Observe se a porta do switch apresenta LED de link apagado, âmbar/erro ou ausência de alimentação PoE (para telefones IP e pontos de acesso) e anote o hostname/número do switch e da porta.',
      },
      {
        title: 'Validar contingência ou encaminhar evidência para Redes',
        detail:
          'Somente se houver autorização e porta reserva documentada na mesma VLAN, valide o ponto com outro patch cord no rack; caso contrário, registre foto e identificação da porta para ativação ou troca pela equipe de Redes.',
      },
    ],
    validation: [
      'Link físico estabiliza na velocidade esperada (1 Gbps para estações) ou dispositivo PoE energiza normalmente.',
      'Equipamento obtém endereço IP na VLAN correta e mantém conectividade sem perda de pacotes.',
    ],
    rollback: [
      'Retornar o patch cord exatamente à porta original anotada antes da intervenção caso o teste não solucione ou altere a VLAN esperada.',
      'Registrar em foto e no chamado qualquer movimentação autorizada no rack para manter o mapeamento físico atualizado.',
    ],
    relatedFlows: ['ponto_rack', 'switch_poe', 'vlan_segmento'],
  },
  {
    id: 'redes-evidencias-firewall-proxy',
    title: 'Coleta de evidências para liberação de regra em firewall/proxy',
    specialty: 'Redes e Infraestrutura',
    tier: 'N2',
    platform: 'Rede/Infra',
    estimatedMin: 15,
    privilege: 'Usuário padrão',
    risk: 'Baixo',
    summary:
      'Reúne origem, destino, porta, protocolo, resposta de proxy/TLS e horário exato para embasar a análise de segurança e eventual abertura de regra.',
    prerequisites: [
      'FQDN, URL ou IP de destino e porta TCP/UDP informados pelo fornecedor ou pela área solicitante.',
      'Justificativa de negócio registrada no chamado para avaliação pela equipe de Segurança/Redes.',
      'Janela rápida de teste na estação ou segmento de rede afetado.',
    ],
    steps: [
      {
        title: 'Registrar IP de origem e configuração de proxy',
        visual: 'win-proxy',
        detail:
          'Anote o IPv4 local da estação (se está em rede interna ou VPN) e, no Prompt de Comando (CMD, usuário padrão), consulte a configuração de proxy do sistema para identificar se o tráfego passa por PAC ou servidor explícito.',
        command: 'netsh winhttp show proxy',
        commandId: 'netsh-winhttp',
      },
      {
        title: 'Resolver o destino no DNS corporativo',
        visual: 'cmd-nslookup',
        detail:
          'No PowerShell (usuário padrão), consulte o FQDN solicitado para registrar os endereços IP retornados e verificar se o nome resolve corretamente antes de atribuir a falha ao firewall.',
        command: 'Resolve-DnsName <destino>',
        commandId: 'resolve-dnsname',
        placeholderHint:
          '<destino>: informe o FQDN (domínio) fornecido pelo fabricante ou pela área solicitante, sem https:// nem barra final.',
      },
      {
        title: 'Testar a porta TCP de destino com detalhes',
        visual: 'cmd-tnc',
        detail:
          'No PowerShell (usuário padrão), execute o teste de conectividade na porta exigida e salve a saída indicando interface de origem, IP resolvido e falha/timeout de handshake TCP.',
        command: 'Test-NetConnection -ComputerName <destino> -Port <porta> -InformationLevel Detailed',
        commandId: 'test-netconnection-detailed',
        placeholderHint:
          '<destino>: mesmo FQDN ou IP do passo anterior. <porta>: porta TCP informada pelo fornecedor ou solicitante (ex.: 443, 8443, 1433).',
      },
      {
        title: 'Capturar resposta HTTP/TLS e horário exato',
        visual: 'win-cert-proxy-profile',
        detail:
          'Reproduza o acesso no navegador ou aplicativo registrando a tela de bloqueio do proxy, código HTTP (403/407), erro de inspeção SSL/certificado e horário exato com fuso.',
      },
      {
        title: 'Consolidar matriz de liberação para Segurança/Redes',
        detail:
          'Organize as evidências no chamado no padrão Origem (IP/sub-rede/usuário) → Destino (FQDN/IP) → Porta/Protocolo → Aplicação → Horário exato da tentativa bloqueada.',
      },
    ],
    validation: [
      'Chamado contém todos os dados obrigatórios (origem, destino, porta, protocolo, erro capturado e timestamp) sem expor credenciais.',
      'Após eventual aprovação e aplicação da regra pela equipe responsável, o comando Test-NetConnection retorna TcpTestSucceeded : True.',
    ],
    rollback: [
      'Procedimento apenas de coleta — nenhuma regra local de firewall ou configuração de proxy corporativo é alterada.',
      'Caso tenha sido aberto navegador em janela privada para validar o erro sem cache, encerrar a janela ao concluir a captura.',
    ],
    relatedFlows: ['proxy_ssl', 'firewall_nat', 'certificado'],
  },
  {
    id: 'redes-vpn-split-tunnel-rotas',
    title: 'Diagnóstico de VPN split-tunnel e conflito de rotas',
    specialty: 'Redes e Infraestrutura',
    tier: 'N2',
    platform: 'Rede/Infra',
    estimatedMin: 15,
    privilege: 'Usuário padrão',
    risk: 'Baixo',
    summary:
      'Identifica por que recursos internos ou navegação falham com a VPN ativa, avaliando sobreposição de sub-rede doméstica, tabela de rotas e DNS do túnel.',
    prerequisites: [
      'Cliente VPN autenticado e conectado na estação do usuário.',
      'Ao menos um endereço interno afetado e um destino externo para comparação de roteamento.',
      'Conhecimento da rede local onde o usuário está conectado (Wi-Fi doméstico, roteador 4G/5G ou filial).',
    ],
    steps: [
      {
        title: 'Checar sobreposição de faixa IP local versus corporativa',
        visual: 'cmd-ipconfig',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), compare o endereço IPv4 do Wi-Fi/Ethernet doméstico com o IP do adaptador VPN e a sub-rede dos servidores internos para identificar colisão (ex.: rede doméstica em 192.168.0.0/24 igual à matriz).',
        command: 'ipconfig /all',
        commandId: 'ipconfig-all',
      },
      {
        title: 'Inspecionar a tabela de rotas IPv4',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), verifique se a sub-rede corporativa aponta para a interface do túnel VPN e se a rota padrão (0.0.0.0) segue o perfil esperado de split-tunnel ou full-tunnel.',
        command: 'route print -4',
        commandId: 'route-print',
      },
      {
        title: 'Validar servidor DNS utilizado para nomes internos',
        visual: 'cmd-nslookup',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), teste a resolução de um servidor corporativo com a VPN ativa e confirme se a consulta está indo para o DNS interno do túnel e não para o roteador doméstico.',
        command: 'nslookup <servidor.empresa.local>',
        commandId: 'nslookup',
        placeholderHint:
          '<servidor.empresa.local>: substitua pelo FQDN interno de um servidor de arquivos, intranet ou aplicação acessível pela VPN.',
      },
      {
        title: 'Testar porta TCP 445 (SMB) do recurso corporativo',
        visual: 'cmd-tnc',
        detail:
          'No PowerShell (usuário padrão), valide se a porta TCP 445 (SMB / pastas compartilhadas) responde no servidor corporativo. Rode o rastreamento de rota na etapa seguinte, pois o PowerShell não aceita -Port e -TraceRoute no mesmo comando.',
        command: 'Test-NetConnection -ComputerName <servidor-interno> -Port 445',
        commandId: 'test-netconnection-smb-445',
        placeholderHint:
          '<servidor-interno>: informe o hostname ou FQDN do servidor de arquivos corporativo que usa SMB (porta 445), obtido no caminho da pasta de rede.',
      },
      {
        title: 'Traçar a rota até o recurso corporativo pelo túnel VPN',
        visual: 'cmd-tnc',
        detail:
          'No PowerShell (usuário padrão), execute o rastreamento de rota em comando separado para confirmar se o primeiro salto entra pelo túnel VPN e não escapa pelo roteador doméstico.',
        command: 'Test-NetConnection -ComputerName <servidor-interno> -TraceRoute',
        commandId: 'test-netconnection-traceroute',
        placeholderHint:
          '<servidor-interno>: repita o mesmo hostname ou FQDN usado na etapa anterior. Não adicione -Port neste comando (no PowerShell, -TraceRoute e -Port são incompatíveis juntos).',
      },
      {
        title: 'Isolar influência da rede local e documentar evidências',
        visual: 'win-proxy',
        detail:
          'Quando houver suspeita de conflito de sub-rede doméstica ou MTU/ISP, compare o comportamento em rede alternativa (ex.: roteamento 4G/5G) e anexe rotas, IPs e DNS ao escalonamento de Redes.',
      },
    ],
    validation: [
      'Causa raiz isolada entre colisão de sub-rede local, ausência de rota no perfil VPN, DNS interno não aplicado ou restrição de firewall.',
      'Em teste controlado em rede sem conflito de faixa, o recurso interno volta a responder pelo túnel.',
    ],
    rollback: [
      'Nenhuma rota estática persistente é adicionada manualmente na estação durante este diagnóstico.',
      'Caso o usuário tenha trocado temporariamente para rede móvel de teste ou desconectado a VPN, restaurar o perfil padrão aprovado ao encerrar.',
    ],
    relatedFlows: ['vpn', 'vpn_avancada', 'mtu_fragmentacao'],
  },

  // =========================================================================
  // 2. ACTIVE DIRECTORY E IDENTIDADE (5)
  // =========================================================================
  {
    id: 'ad-bloqueio-recorrente-conta',
    title: 'Investigação de origem de bloqueio recorrente de conta AD',
    specialty: 'Active Directory e Identidade',
    tier: 'N2',
    platform: 'Windows',
    estimatedMin: 20,
    privilege: 'Admin de Domínio / M365',
    risk: 'Moderado',
    summary:
      'Rastreia qual estação, serviço, sessão desconectada ou dispositivo móvel continua enviando senha antiga e bloqueando a conta no Active Directory.',
    prerequisites: [
      'Login (sAMAccountName/UPN) do usuário afetado e horário aproximado dos bloqueios recentes.',
      'Confirmação com o usuário sobre troca recente de senha ou uso de múltiplos dispositivos.',
      'Acesso autorizado para leitura de eventos de segurança no PDC Emulator ou apoio da equipe AD.',
    ],
    steps: [
      {
        title: 'Localizar o controlador de domínio PDC Emulator',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), identifique o PDC Emulator do domínio, pois ele concentra o registro autoritativo de bloqueios de conta e validação de senhas recentes.',
        command: 'nltest /dsgetdc:<dominio> /pdc',
        commandId: 'nltest-pdc',
        placeholderHint:
          '<dominio>: informe o domínio interno da empresa (ex.: empresa.local), exibido em Sufixo DNS Primário no ipconfig /all ou em echo %USERDNSDOMAIN%.',
      },
      {
        title: 'Consultar o Evento 4740 no log de Segurança do PDC',
        visual: 'n2-ad-kerberos',
        detail:
          'Abra o PowerShell como Administrador no PDC Emulator e filtre o Evento ID 4740 para o usuário afetado, extraindo o campo "Caller Computer Name" (estação, servidor de aplicação ou gateway que originou o bloqueio).',
        command:
          "Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4740} -MaxEvents 15 | Select-Object TimeCreated, Message",
        commandId: 'get-winevent-lockout-4740',
      },
      {
        title: 'Auditar credenciais em cache na estação de origem',
        visual: 'win-credman',
        detail:
          'No computador apontado pelo evento, abra o Prompt de Comando (CMD) na sessão do usuário afetado (sem executar como outro Administrador) e liste credenciais salvas no Gerenciador de Credenciais do Windows, além de conferir unidades mapeadas e tarefas agendadas.',
        command: 'cmdkey /list',
        commandId: 'cmdkey',
      },
      {
        title: 'Verificar sessões RDP desconectadas, serviços e dispositivos móveis',
        visual: 'cmd-netuse',
        detail:
          'No Prompt de Comando (CMD; pode exigir Administrador) dos servidores acessados pelo usuário, execute query user (ou qwinsta) para identificar sessões RDP em estado Disc (desconectadas). Confira também services.msc (coluna Fazer Logon Como), o Agendador de Tarefas (taskschd.msc) em busca da conta nominal do usuário e apps com senha antiga no celular corporativo (e-mail/Wi-Fi).',
        command: 'query user',
        commandId: 'query-user-rdp',
      },
      {
        title: 'Eliminar a origem antes de desbloquear a conta',
        detail:
          'Remova apenas as credenciais expiradas identificadas, encerre sessões desconectadas autorizadas e efetue o desbloqueio controlado da conta acompanhando o contador badPwdCount.',
      },
    ],
    validation: [
      'Conta permanece desbloqueada sem novos Eventos 4740 durante a janela de acompanhamento (15 a 30 minutos).',
      'Contador de tentativas inválidas (badPwdCount) permanece zerado após logon limpo.',
      'Usuário acessa Windows, e-mail, VPN e pastas corporativas sem novos pedidos recorrentes de senha.',
    ],
    rollback: [
      'Anotar previamente as entradas removidas do Gerenciador de Credenciais para recriação assistida com a senha atual caso algum sistema exija.',
      'Se a origem for um serviço de produção configurado indevidamente com conta nominal, não parar o serviço sem janela aprovada — escalar para N3/AD.',
    ],
    relatedFlows: ['bloqueio_recorrente', 'cofre', 'login'],
  },
  {
    id: 'ad-auditoria-gpo-sysvol',
    title: 'Auditoria de aplicação de GPOs (gpresult / SYSVOL)',
    specialty: 'Active Directory e Identidade',
    tier: 'N2',
    platform: 'Windows',
    estimatedMin: 15,
    privilege: 'Administrador local',
    risk: 'Baixo',
    summary:
      'Gera o conjunto resultante de políticas (RSoP), valida acesso ao SYSVOL e identifica GPOs negadas por filtro de segurança, filtro WMI ou erro de processamento.',
    prerequisites: [
      'Estação conectada à rede corporativa ou VPN com alcance aos controladores de domínio.',
      'Identificação da política ou recurso esperado (pasta mapeada, impressora, restrição ou configuração).',
      'Prompt elevado na estação e contexto do usuário afetado.',
    ],
    steps: [
      {
        title: 'Confirmar controlador de domínio ativo',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), verifique qual controlador de domínio está respondendo à estação e confirme se o compartilhamento SYSVOL está acessível sem erro de rede ou DNS.',
        command: 'nltest /dsgetdc:<dominio>',
        commandId: 'nltest',
        placeholderHint:
          '<dominio>: informe o domínio interno da empresa (ex.: empresa.local), exibido em echo %USERDNSDOMAIN% ou no ipconfig /all.',
      },
      {
        title: 'Gerar relatório HTML completo de RSoP',
        visual: 'cmd-gpupdate',
        detail:
          'Abra o PowerShell como Administrador e exporte o relatório consolidado de diretivas de computador e usuário para revisar precedência, ordem de vínculo e motivos de filtragem.',
        command: 'gpresult /h "$env:TEMP\\gpo-relatorio.html" /f',
        commandId: 'gpresult-html',
      },
      {
        title: 'Conferir OU, grupos de segurança e GPOs negadas',
        detail:
          'No Prompt de Comando (CMD, usuário padrão; execute como Administrador para incluir diretivas de computador), revise no resumo em texto a Unidade Organizacional (OU) atual do objeto, os grupos em que a conta participa e se a GPO esperada foi aplicada ou filtrada.',
        command: 'gpresult /r',
        commandId: 'gpresult',
      },
      {
        title: 'Inspecionar o log operacional de Group Policy',
        visual: 'win-eventvwr',
        detail:
          'No PowerShell (usuário padrão), consulte os eventos recentes de aplicação de diretivas para detectar lentidão de link, falha de leitura no SYSVOL ou erro de extensão do lado do cliente (CSE).',
        command:
          "Get-WinEvent -LogName 'Microsoft-Windows-GroupPolicy/Operational' -MaxEvents 20 | Select-Object TimeCreated, Id, LevelDisplayName, Message",
        commandId: 'get-winevent-gpo',
      },
      {
        title: 'Executar atualização controlada de diretivas',
        visual: 'cmd-gpupdate',
        detail:
          'Abra o Prompt de Comando (CMD) como Administrador e aplique a atualização das políticas de computador sem forçar reinicialização inesperada, confirmando se a configuração entra em vigor.',
        command: 'gpupdate /target:computer /wait:0',
        commandId: 'gpupdate-computer',
      },
    ],
    validation: [
      'Relatório gpresult lista a GPO esperada em "Objetos de Diretiva de Grupo Aplicados" sem erros no log operacional.',
      'Configuração corporativa prevista passa a refletir na estação após a atualização ou próximo logon.',
    ],
    rollback: [
      'Remover o arquivo temporário gpo-relatorio.html de %TEMP% após extrair as evidências necessárias para não expor estrutura de OUs e grupos.',
      'Não modificar GPOs diretamente no domínio durante a triagem — conflitos de precedência ou replicação devem ser encaminhados via mudança ao N3/AD.',
    ],
    relatedFlows: ['gpo', 'gpo_conflito', 'replicacao_dc'],
  },
  {
    id: 'ad-relacao-confianca-canal-seguro',
    title: 'Validação de relação de confiança e canal seguro com o domínio',
    specialty: 'Active Directory e Identidade',
    tier: 'N2',
    platform: 'Windows',
    estimatedMin: 15,
    privilege: 'Admin de Domínio / M365',
    risk: 'Moderado',
    summary:
      'Diagnostica e repara de forma controlada o canal seguro entre a estação e o Active Directory em erros de relação de confiança, evitando sair do domínio sem necessidade.',
    prerequisites: [
      'Estação conectada à rede corporativa (ou VPN com acesso aos DCs) e DNS apontando para o domínio.',
      'Acesso confirmado a uma conta de administrador local para contingência.',
      'Credencial delegada de domínio autorizada a redefinir/reparar conta de computador.',
    ],
    steps: [
      {
        title: 'Validar alcance ao DC e horário do sistema',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), antes de intervir na confiança do domínio, confirme que o controlador de domínio é alcançável e que o relógio não está defasado em mais de 5 minutos.',
        command: 'nltest /dsgetdc:<dominio>',
        commandId: 'nltest',
        placeholderHint:
          '<dominio>: informe o domínio interno da empresa (ex.: empresa.local), conforme o cadastro do Active Directory ou echo %USERDNSDOMAIN%.',
      },
      {
        title: 'Testar o canal seguro em modo somente leitura',
        visual: 'n2-ad-kerberos',
        detail:
          'Abra o PowerShell como Administrador e verifique o status atual da relação de confiança sem alterar a senha da conta de computador para confirmar se o erro é de canal seguro quebrado.',
        command: 'Test-ComputerSecureChannel -Verbose',
        commandId: 'test-securechannel',
      },
      {
        title: 'Conferir integridade do objeto no Active Directory',
        detail:
          'Valide no console do AD se a conta do computador existe, está habilitada e se não houve duplicidade de hostname ou restauração de imagem/snapshot antigo.',
      },
      {
        title: 'Reparar o canal seguro mantendo ingresso no domínio',
        detail:
          'Abra o PowerShell como Administrador e, com credencial delegada de domínio, execute o reparo do canal seguro — ação segura que reestabelece a confiança sem perder perfil local nem exigir saída do domínio.',
        command: 'Test-ComputerSecureChannel -Repair -Credential (Get-Credential)',
        commandId: 'test-securechannel-repair',
      },
      {
        title: 'Validar logs Netlogon e logon de domínio',
        visual: 'win-eventvwr',
        detail:
          'Confirme que não surgem novos erros Netlogon (IDs 5722 ou 3210) no log de Sistema e peça ao usuário para realizar um teste de logon corporativo.',
      },
    ],
    validation: [
      'Comando Test-ComputerSecureChannel retorna True após o reparo.',
      'Usuário efetua logon com conta de domínio e acessa compartilhamentos internos sem alerta de relação de confiança.',
    ],
    rollback: [
      'Nunca remover a estação do domínio sem confirmar previamente que existe administrador local ativo e chave BitLocker salva no repositório.',
      'Se o reparo falhar, manter o acesso administrativo local preservado e escalar ao N3/AD para revisão do objeto de computador e replicação entre DCs.',
    ],
    relatedFlows: ['confianca_ad', 'dominio', 'kerberos_ntlm'],
  },
  {
    id: 'ad-entra-hibrido-sso-dsregcmd',
    title: 'Diagnóstico de ingresso híbrido Entra ID e SSO (dsregcmd /status)',
    specialty: 'Active Directory e Identidade',
    tier: 'N2',
    platform: 'Windows',
    estimatedMin: 15,
    privilege: 'Administrador local',
    risk: 'Moderado',
    summary:
      'Inspeciona o estado de ingresso híbrido, a emissão do Primary Refresh Token (PRT) e a saúde do registro de dispositivo para corrigir falhas de SSO e Acesso Condicional.',
    prerequisites: [
      'Conectividade aos endpoints do Microsoft Entra ID e ao domínio local.',
      'Sessão aberta com o usuário corporativo afetado pelo erro de SSO.',
      'Confirmação de que o usuário possui licença ativa e objeto sincronizado na nuvem.',
    ],
    steps: [
      {
        title: 'Coletar o estado atual de ingresso e PRT',
        visual: 'cmd-net-dsreg',
        detail:
          'Abra o Prompt de Comando (CMD) na sessão do usuário afetado (sem executar como outro Administrador) e analise AzureAdJoined, DomainJoined, AzureAdPrt e a seção Diagnostic Data.',
        command: 'dsregcmd /status',
        commandId: 'dsregcmd',
      },
      {
        title: 'Ler o log operacional de registro de dispositivo',
        visual: 'win-eventvwr',
        detail:
          'No PowerShell (usuário padrão), verifique erros recentes no canal User Device Registration (ex.: falha de certificado, erro TPM 80090016 ou bloqueio de conectividade na porta 443).',
        command:
          "Get-WinEvent -LogName 'Microsoft-Windows-User Device Registration/Admin' -MaxEvents 20 | Select-Object TimeCreated, Id, Message",
        commandId: 'get-winevent-entra-registration',
      },
      {
        title: 'Validar relógio e exceções de inspeção SSL/proxy',
        visual: 'win-datetime',
        detail:
          'Confirme que data/hora estão sincronizadas com o domínio e que proxy ou firewall não estejam interceptando certificados TLS dos endpoints de login da Microsoft.',
      },
      {
        title: 'Solicitar atualização controlada do PRT',
        detail:
          'No Prompt de Comando (CMD) na sessão do usuário afetado (sem executar como outro Administrador), quando o dispositivo estiver ingressado (AzureAdJoined : YES) mas sem token ativo (AzureAdPrt : NO), acione a renovação do PRT sem desvincular o equipamento.',
        command: 'dsregcmd /refreshprt',
        commandId: 'dsregcmd-refreshprt',
      },
      {
        title: 'Revalidar status após bloqueio/desbloqueio da sessão',
        visual: 'cmd-net-dsreg',
        detail:
          'Peça ao usuário para bloquear e desbloquear a tela (ou reiniciar a sessão). Em seguida, abra o Prompt de Comando (CMD) na sessão do usuário afetado (sem executar como outro Administrador) e execute novamente dsregcmd /status para confirmar AzureAdPrt : YES.',
        command: 'dsregcmd /status',
        commandId: 'dsregcmd',
      },
    ],
    validation: [
      'Campos AzureAdJoined e DomainJoined confirmados como YES (em ambiente híbrido).',
      'Campo AzureAdPrt retorna YES com carimbo de data/hora atualizado.',
      'Aplicativos Microsoft 365 autenticam via SSO sem loop de senha ou bloqueio indevido de Acesso Condicional.',
    ],
    rollback: [
      'Não desvincular o dispositivo do Entra ID sem janela planejada e aprovação do N3/Identidade, pois isso pode revogar conformidade Intune e bloquear acessos.',
      'Caso o PRT continue indisponível, anexar a saída completa de dsregcmd /status e os eventos coletados ao escalonamento N3.',
    ],
    relatedFlows: ['entra_hibrido', 'acesso_condicional', 'certificado_adcs'],
  },
  {
    id: 'ad-sincronizacao-ntp-kerberos',
    title: 'Sincronização de horário NTP/Kerberos em estação de domínio',
    specialty: 'Active Directory e Identidade',
    tier: 'N1',
    platform: 'Windows',
    estimatedMin: 10,
    privilege: 'Administrador local',
    risk: 'Baixo',
    summary:
      'Corrige desvios de relógio e fuso horário que ultrapassam a janela de 5 minutos do Kerberos, restaurando autenticação no domínio, certificados HTTPS e códigos MFA.',
    prerequisites: [
      'Conectividade de rede com controlador de domínio (UDP 123 liberada internamente).',
      'Confirmação do fuso horário oficial da unidade onde o equipamento opera.',
      'Prompt elevado na estação Windows.',
    ],
    steps: [
      {
        title: 'Consultar status atual do serviço de horário e fuso',
        visual: 'cmd-w32tm',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), verifique a fonte de tempo atual (Source), último sincronismo e se o fuso horário configurado em tzutil /g corresponde à localidade correta.',
        command: 'w32tm /query /status',
        commandId: 'w32tm',
      },
      {
        title: 'Medir o desvio real em relação ao controlador de domínio',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), compare o relógio da estação diretamente com o controlador de domínio para confirmar se a diferença ultrapassa o limite tolerado pelo Kerberos.',
        command: 'w32tm /stripchart /computer:<controlador-de-dominio> /dataonly /samples:3',
        commandId: 'w32tm-stripchart',
        placeholderHint:
          '<controlador-de-dominio>: use o FQDN ou hostname retornado por nltest /dsgetdc:<dominio> ou listado em Source no w32tm /query /status.',
      },
      {
        title: 'Validar execução do serviço W32Time',
        visual: 'cmd-services',
        detail:
          'No PowerShell (usuário padrão), confirme se o serviço Horário do Windows está em execução e configurado corretamente para sincronizar com a hierarquia do domínio (NT5DS).',
        command: 'Get-Service W32Time | Select-Object Name, Status, StartType',
        commandId: 'get-service',
      },
      {
        title: 'Forçar ressincronização controlada com o domínio',
        visual: 'cmd-w32tm',
        detail:
          'Abra o Prompt de Comando (CMD) como Administrador e execute a redescoberta e sincronização de tempo sem sobrescrever configurações gerenciadas por GPO.',
        command: 'w32tm /resync /rediscover',
        commandId: 'w32tm-resync',
      },
      {
        title: 'Verificar recorrência por bateria CMOS ou BIOS',
        visual: 'win-eventvwr',
        detail:
          'Se o relógio voltar a zerar após desligar o computador da tomada, registre suspeita de bateria CMOS descarregada para atendimento de hardware.',
      },
    ],
    validation: [
      'w32tm /query /status exibe controlador de domínio como fonte (e não Local CMOS Clock) com desvio desprezível.',
      'Logon de domínio, validação de certificados HTTPS e códigos MFA/TOTP passam a funcionar normalmente.',
    ],
    rollback: [
      'Registrar o fuso horário anterior antes de qualquer alteração com tzutil para reversão imediata se o equipamento pertencer a outra região.',
      'Se a estação recusar sincronismo ou o próprio controlador de domínio estiver dessincronizado, não fixar servidor NTP externo manualmente — escalar para N3/Infra.',
    ],
    relatedFlows: ['relogio', 'kerberos_ntlm', 'certificado'],
  },

  // =========================================================================
  // 3. MICROSOFT 365 E COLABORAÇÃO (5)
  // =========================================================================
  {
    id: 'm365-recriacao-perfil-outlook',
    title: 'Recriação controlada de perfil Outlook preservando assinaturas e arquivos locais',
    specialty: 'Microsoft 365 e Colaboração',
    tier: 'N1',
    platform: 'Nuvem/M365',
    estimatedMin: 20,
    privilege: 'Usuário padrão',
    risk: 'Moderado',
    summary:
      'Cria um novo perfil do Outlook Clássico para sanar OST corrompido ou travamentos de sincronização, preservando intactos o perfil anterior, assinaturas e arquivos PST.',
    prerequisites: [
      'Confirmação no Outlook na Web (OWA) de que os e-mails e pastas estão íntegros no servidor.',
      'Levantamento prévio de arquivos PST locais, caixas compartilhadas e assinaturas em uso.',
      'Espaço livre em disco suficiente na unidade C: para criação do novo arquivo OST.',
    ],
    steps: [
      {
        title: 'Validar webmail e encerrar o Outlook completamente',
        visual: 'win-outlook-office',
        detail:
          'Confirme no OWA que não há mensagens presas apenas localmente na Caixa de Saída, feche o Outlook e confirme no Gerenciador de Tarefas que OUTLOOK.EXE encerrou.',
      },
      {
        title: 'Inventariar assinaturas locais e caminhos de arquivos PST',
        detail:
          'No PowerShell, na sessão do usuário afetado (sem executar como outro Administrador), liste os arquivos de assinatura salvos localmente e anote o caminho completo de qualquer arquivo PST conectado para reanexá-los sem risco de perda.',
        command:
          'Get-ChildItem "$env:APPDATA\\Microsoft\\Signatures" -ErrorAction SilentlyContinue | Select-Object Name, LastWriteTime',
        commandId: 'get-signatures',
      },
      {
        title: 'Abrir o gerenciador de perfis do Outlook',
        visual: 'win-outlook-office',
        detail:
          'No Executar (Windows + R, usuário padrão), feche o Outlook clássico antes e rode o comando para abrir Correio e selecionar Mostrar Perfis. Preserve o perfil existente.',
        command: 'control mlcfg32.cpl',
        commandId: 'mlcfg32',
      },
      {
        title: 'Criar novo perfil paralelo e configurar a conta',
        detail:
          'Adicione um perfil novo com nome identificável (ex.: Corporativo-Novo), conclua a configuração automática via Autenticação Moderna e selecione "Sempre usar este perfil" apontando para o novo.',
      },
      {
        title: 'Validar sincronização, assinaturas e PSTs antes de descartar o perfil antigo',
        detail:
          'Abra o Outlook no novo perfil, aguarde a sincronização inicial das pastas e caixas compartilhadas, confirme assinaturas/PSTs e mantenha o perfil antigo intacto até o aceite final do usuário.',
      },
    ],
    validation: [
      'Envio e recebimento de e-mail de teste concluem no novo perfil e sincronizam com o Outlook na Web.',
      'Pastas, calendário, caixas compartilhadas, assinaturas e arquivos PST conferem com o levantamento inicial.',
      'Barra inferior do Outlook exibe status "Conectado ao Microsoft Exchange" sem alertas de erro.',
    ],
    rollback: [
      'Como o perfil anterior não foi excluído, basta abrir control mlcfg32.cpl, selecionar o perfil antigo como padrão e reabrir o Outlook para restaurar o estado anterior imediatamente.',
      'Todos os arquivos PST locais e a pasta Signatures permanecem preservados em disco sem sobrescrita.',
    ],
    relatedFlows: ['email', 'outlook_novo_classico', 'caixa_compartilhada'],
  },
  {
    id: 'm365-limpeza-cache-teams',
    title: 'Limpeza segura de cache e dispositivos do Microsoft Teams',
    specialty: 'Microsoft 365 e Colaboração',
    tier: 'N1',
    platform: 'Nuvem/M365',
    estimatedMin: 12,
    privilege: 'Usuário padrão',
    risk: 'Baixo',
    summary:
      'Redefine o cache local do Novo Microsoft Teams de forma suportada e revisa permissões e dispositivos de áudio/vídeo sem apagar histórico da nuvem.',
    prerequisites: [
      'Usuário fora de reunião ou ligação ativa.',
      'Confirmação no Teams Web de que a conta, chats e equipes estão operando normalmente.',
      'Headset e câmera desejados conectados fisicamente à estação.',
    ],
    steps: [
      {
        title: 'Encerrar completamente o Microsoft Teams',
        visual: 'win-taskmgr',
        detail:
          'Clique com o botão direito no ícone do Teams na bandeja do sistema e selecione "Sair". Em seguida, no PowerShell (usuário padrão), confirme que nenhum processo ms-teams permanece em execução.',
        command: 'Get-Process ms-teams -ErrorAction SilentlyContinue | Select-Object Name, Id',
        commandId: 'get-process-teams',
      },
      {
        title: 'Reparar ou redefinir o aplicativo pelo recurso oficial do Windows',
        detail:
          'No Windows 11, abra Configurações › Aplicativos › Aplicativos instalados. Ao lado do novo Teams, abra Mais opções › Opções avançadas. Se Redefinir estiver disponível e a TI autorizar, avise que as preferências locais serão apagadas e selecione Redefinir.',
      },
      {
        title: 'Conferir permissões de privacidade de câmera e microfone',
        visual: 'win-privacy-cam',
        detail:
          'Em Configurações → Privacidade e segurança, confirme que o acesso a microfone e câmera está habilitado para aplicativos da área de trabalho e não bloqueado por chave física (shutter/mudo no cabo).',
      },
      {
        title: 'Reautenticar e configurar dispositivos de áudio e vídeo',
        detail:
          'Reabra o Teams com a conta corporativa. Em Configurações e mais › Configurações › Dispositivos, confira o alto-falante, microfone e câmera selecionados.',
      },
      {
        title: 'Validar qualidade em chamada de teste',
        visual: 'win-teams-devices',
        detail:
          'Em Dispositivos, use Fazer uma chamada de teste se a opção estiver disponível. Caso contrário, confirme áudio e vídeo em uma reunião de teste autorizada.',
      },
    ],
    validation: [
      'Chats, presença e canais atualizam em tempo real no aplicativo desktop.',
      'Chamada de teste reproduz a voz gravada com clareza e a câmera exibe imagem sem congelamento.',
    ],
    rollback: [
      'Mensagens, equipes e arquivos ficam armazenados na nuvem do Microsoft 365, portanto a redefinição não apaga dados do usuário.',
      'Se o aplicativo desktop continuar instável, manter o usuário produtivo via Teams Web no navegador homologado enquanto o caso segue para o N2.',
    ],
    relatedFlows: ['teams_corporativo', 'som', 'microfone'],
  },
  {
    id: 'm365-recuperacao-onedrive-sharepoint',
    title: 'Recuperação de sincronização OneDrive/SharePoint preservando pendências',
    specialty: 'Microsoft 365 e Colaboração',
    tier: 'N1',
    platform: 'Nuvem/M365',
    estimatedMin: 15,
    privilege: 'Usuário padrão',
    risk: 'Moderado',
    summary:
      'Restabelece a sincronização do cliente OneDrive e bibliotecas do SharePoint garantindo antes a proteção de arquivos locais ainda não enviados à nuvem.',
    prerequisites: [
      'Acesso ao portal web do OneDrive/SharePoint para comparação de arquivos.',
      'Espaço livre em disco na estação e licença Microsoft 365 ativa.',
      'Verificação prévia se a sincronização não está apenas pausada manualmente pelo usuário.',
    ],
    steps: [
      {
        title: 'Inventariar arquivos pendentes ou com erro de sincronização',
        visual: 'win-onedrive-tray',
        detail:
          'Clique no ícone de nuvem do OneDrive na bandeja e liste todos os itens com erro (ícone vermelho ou envio travado), observando caracteres inválidos ou caminhos acima de 400 caracteres.',
      },
      {
        title: 'Resguardar arquivos críticos não enviados à nuvem',
        visual: 'win-explorer',
        detail:
          'Copie os arquivos editados localmente que ainda não aparecem no portal web para uma pasta temporária segura fora do diretório do OneDrive antes de redefinir o cliente.',
      },
      {
        title: 'Conferir espaço local, cota na nuvem e volume de bibliotecas',
        visual: 'win-onedrive-web',
        detail:
          'Valide que há espaço livre suficiente no disco C:, que a cota do OneDrive não atingiu 100% e se alguma biblioteca do SharePoint ultrapassou o volume recomendado de itens sincronizados.',
      },
      {
        title: 'Executar a redefinição oficial do cliente OneDrive',
        detail:
          'No Executar (Windows + R) ou no Prompt de Comando (CMD), na sessão do usuário afetado (sem executar como outro Administrador), execute o reset oficial; o comando reconstrói o banco de sincronização local sem apagar documentos existentes.',
        command: '%LOCALAPPDATA%\\Microsoft\\OneDrive\\OneDrive.exe /reset',
        commandId: 'onedrive-reset',
      },
      {
        title: 'Acompanhar reconexão e reconciliação completa',
        visual: 'win-onedrive-tray',
        detail:
          'Aguarde até 2 minutos pelo reinício automático do cliente (ou inicie OneDrive pelo Menu Iniciar se não voltar sozinho) e monitore a fila até concluir a reconciliação.',
      },
    ],
    validation: [
      'Ícone do OneDrive indica "Seus arquivos estão sincronizados" sem erros vermelhos ou pendências travadas.',
      'Arquivo de teste criado na pasta local sincroniza rapidamente com o portal web (e vice-versa).',
      'Todos os documentos listados no passo 1 conferem com suas versões mais recentes na nuvem.',
    ],
    rollback: [
      'O comando de reset oficial não remove arquivos locais nem da nuvem; caso surja cópia em conflito após reconciliar, utilizar o respaldo criado no passo 2.',
      'Para alterações indesejadas em arquivos sincronizados, utilizar o Histórico de Versões do OneDrive/SharePoint para restaurar a versão anterior.',
    ],
    relatedFlows: ['onedrive', 'onedrive_limites', 'sharepoint'],
  },
  {
    id: 'm365-triagem-ndr-quarentena-exchange',
    title: 'Triagem de devolução de e-mail (NDR) e quarentena Exchange Online',
    specialty: 'Microsoft 365 e Colaboração',
    tier: 'N2',
    platform: 'Nuvem/M365',
    estimatedMin: 15,
    privilege: 'Admin de Domínio / M365',
    risk: 'Moderado',
    riskNote:
      'Liberação de quarentena afeta a segurança do tenant — execute somente após confirmar cabeçalhos e legitimidade do remetente.',
    summary:
      'Analisa códigos SMTP em mensagens de devolução (NDR), executa rastreamento de mensagens no Exchange Online e avalia quarentena sem comprometer a segurança.',
    prerequisites: [
      'Mensagem NDR completa recebida pelo usuário (incluindo código 5.x.x e detalhes de diagnóstico).',
      'Remetente, destinatário, assunto e horário aproximado do envio.',
      'Acesso de leitura ao Exchange Admin Center (EAC) e ao portal Microsoft Defender.',
    ],
    steps: [
      {
        title: 'Extrair código de status e servidor emissor do NDR',
        visual: 'n2-m365-ndr',
        detail:
          'Identifique o código estendido (ex.: 550 5.1.1 destinatário inexistente, 552 5.3.4 tamanho excedido, 550 5.7.x política/antispam) e confirme se a rejeição ocorreu no Exchange Online ou no servidor externo.',
      },
      {
        title: 'Executar Message Trace no Exchange Admin Center',
        detail:
          'Pesquise a mensagem por remetente, destinatário e janela de data/hora para confirmar o status real (Delivered, Failed, Quarantined ou FilteredAsSpam) e o motivo detalhado.',
      },
      {
        title: 'Inspecionar item em quarentena antes de qualquer decisão',
        detail:
          'Se o e-mail estiver retido na Quarentena do Defender, revise o motivo da detecção (spam, phishing, malware ou política de transporte), cabeçalhos SPF/DKIM/DMARC e tipos de anexo.',
      },
      {
        title: 'Orientar remediação técnica adequada à causa',
        detail:
          'Para anexos grandes ou bloqueados, orientar compartilhamento via OneDrive/SharePoint; para falha SPF/DKIM externa, fornecer o código NDR para correção pelo domínio remetente.',
      },
      {
        title: 'Aprovar liberação somente quando a legitimidade for comprovada',
        detail:
          'Libere da quarentena apenas falsos positivos validados (nunca itens marcados como malware ou phishing sem parecer do SOC) e documente a decisão no chamado.',
      },
    ],
    validation: [
      'Causa da devolução ou retenção comprovada por código NDR + Rastreamento de Mensagens e registrada no chamado.',
      'Após a correção aplicável, novo envio de teste aparece com status Delivered no Message Trace.',
    ],
    rollback: [
      'Não adicionar domínios inteiros em listas globais de remetentes seguros para contornar bloqueios SPF/DKIM/DMARC.',
      'Se uma mensagem suspeita for liberada por engano, acionar imediatamente o SOC para remoção centralizada nas caixas afetadas.',
    ],
    relatedFlows: ['exchange_ndr', 'email', 'licenca_m365'],
  },
  {
    id: 'm365-validacao-intune-portal-empresa',
    title: 'Validação de conformidade e sincronização no Intune/Portal da Empresa',
    specialty: 'Microsoft 365 e Colaboração',
    tier: 'N2',
    platform: 'Nuvem/M365',
    estimatedMin: 15,
    privilege: 'Administrador local',
    risk: 'Baixo',
    summary:
      'Identifica o requisito exato que tornou a estação não conforme no Microsoft Intune, valida o serviço IME e aciona a ressincronização controlada das políticas MDM.',
    prerequisites: [
      'Estação conectada à internet com a conta corporativa autenticada.',
      'Acesso ao aplicativo Portal da Empresa (Company Portal) na máquina ou visualização no console Intune.',
      'Hostname e número de série do dispositivo para conferência de registro duplicado.',
    ],
    steps: [
      {
        title: 'Identificar o item exato de não conformidade',
        visual: 'n2-intune-compliance',
        detail:
          'Abra o Portal da Empresa → Dispositivos → selecione o equipamento e anote qual política falhou (ex.: criptografia BitLocker, versão mínima do SO, requisito de senha/PIN ou status do antivírus).',
      },
      {
        title: 'Verificar o serviço Intune Management Extension (IME)',
        visual: 'cmd-services',
        detail:
          'No PowerShell (usuário padrão), confirme se o agente responsável por aplicativos Win32 e scripts de remediação do Intune está em execução sem falhas.',
        command: 'Get-Service IntuneManagementExtension | Select-Object Name, Status, StartType',
        commandId: 'get-service',
      },
      {
        title: 'Validar estado de registro MDM e Entra ID',
        visual: 'cmd-net-dsreg',
        detail:
          'No Prompt de Comando (CMD), na sessão do usuário afetado (sem executar como outro Administrador), consulte o vínculo corporativo e confirme que há URLs MDM configuradas e PRT ativo para comunicação com o serviço Intune.',
        command: 'dsregcmd /status',
        commandId: 'dsregcmd',
      },
      {
        title: 'Forçar sincronização MDM pelo Windows ou Portal da Empresa',
        visual: 'n2-intune-compliance',
        detail:
          'Acesse Configurações → Contas → Acessar trabalho ou escola → conta corporativa → Informações → selecione Sincronizar. No Portal da Empresa, use Configurações › Sincronizar.',
      },
      {
        title: 'Coletar pacote de diagnóstico MDM se a falha persistir',
        detail:
          'Caso a conformidade ou instalação de aplicativo não normalize após 15 minutos, abra o PowerShell como Administrador e gere o pacote oficial de logs MDM para análise pelo N3/Endpoint.',
        command:
          'mdmdiagnosticstool.exe -area "DeviceEnrollment;DeviceProvisioning;Autopilot" -zip "$env:TEMP\\mdm-diag.zip"',
        commandId: 'mdmdiagnosticstool',
      },
    ],
    validation: [
      'Dispositivo retorna ao estado "Conforme" no Portal da Empresa e no console do Intune.',
      'Aplicativos corporativos e acessos protegidos por Acesso Condicional voltam a operar normalmente.',
    ],
    rollback: [
      'Não clicar em "Desconectar" a conta corporativa nas configurações do Windows sem aprovação, pois isso pode revogar acesso a e-mail, Teams e VPN.',
      'Excluir o arquivo temporário mdm-diag.zip de %TEMP% após anexá-lo ao chamado de escalonamento.',
    ],
    relatedFlows: ['intune_conformidade', 'acesso_condicional', 'entra_hibrido'],
  },

  // =========================================================================
  // 4. WINDOWS E SISTEMA (5)
  // =========================================================================
  {
    id: 'win-coleta-eventviewer-timestamp',
    title: 'Coleta correlacionada de logs no Event Viewer por timestamp',
    specialty: 'Windows e Sistema',
    tier: 'N2',
    platform: 'Windows',
    estimatedMin: 15,
    privilege: 'Administrador local',
    risk: 'Baixo',
    summary:
      'Correlaciona eventos de Sistema, Aplicativo e Histórico de Confiabilidade em torno do horário exato da falha para apontar a causa raiz com precisão.',
    prerequisites: [
      'Horário exato da ocorrência informado pelo usuário (com tolerância de ±5 minutos).',
      'Descrição clara do sintoma observado (congelamento, crash de app, queda de serviço ou erro de driver).',
      'Sessão PowerShell elevada na estação afetada.',
    ],
    steps: [
      {
        title: 'Confirmar data, hora e fuso da estação',
        visual: 'win-datetime',
        detail:
          'No PowerShell (usuário padrão), verifique o relógio local para garantir que o timestamp relatado pelo usuário esteja alinhado ao horário gravado no Visualizador de Eventos.',
        command: 'Get-Date',
        commandId: 'get-date',
      },
      {
        title: 'Filtrar erros e alertas na janela exata do incidente',
        visual: 'win-eventvwr',
        detail:
          'Abra o PowerShell como Administrador (pode depender da política local para leitura completa) e extraia eventos críticos, erros e avisos dos logs System e Application limitados à janela recente da ocorrência para eliminar ruído.',
        command:
          "Get-WinEvent -FilterHashtable @{LogName='System','Application'; Level=1,2,3; StartTime=(Get-Date).AddMinutes(-30)} | Select-Object TimeCreated, LogName, ProviderName, Id, LevelDisplayName, Message -First 30",
        commandId: 'get-winevent-window',
      },
      {
        title: 'Correlacionar eventos antecedentes à falha visível',
        detail:
          'Analise a sequência cronológica buscando gatilhos prévios (ex.: erro de disco ID 7/153, reset de vídeo 4101, queda de serviço 7031/7034 ou falha de aplicativo 1000/1001).',
      },
      {
        title: 'Cruzar com o Monitor de Confiabilidade do Windows',
        visual: 'n2-resmon-minidump',
        detail:
          'No Executar (Windows + R, usuário padrão), abra a linha do tempo de estabilidade para verificar se o início das falhas coincide com atualização do Windows, driver recém-instalado ou novo software.',
        command: 'perfmon /rel',
        commandId: 'perfmon-rel',
      },
      {
        title: 'Consolidar recorte limpo de evidências',
        detail:
          'Registre no chamado apenas os eventos pertinentes (timestamp, Log, Provider, Event ID e resumo da mensagem) sem expor informações sensíveis.',
      },
    ],
    validation: [
      'Eventos diretamente correlacionados ao horário da falha identificados com Provider, ID e mensagem completa.',
      'Padrão de recorrência esclarecido (episódio isolado ou gatilho recorrente após mudança específica).',
    ],
    rollback: [
      'Procedimento exclusivamente de leitura — nunca limpar os logs do Event Viewer durante uma investigação.',
      'Descartar arquivos temporários exportados na estação após o anexo oficial no ticket.',
    ],
    relatedFlows: ['n2_eventviewer', 'n2_incidente_recorrente', 'lento'],
  },
  {
    id: 'win-integridade-dism-sfc',
    title: 'Verificação de integridade do Windows com DISM e SFC',
    specialty: 'Windows e Sistema',
    tier: 'N2',
    platform: 'Windows',
    estimatedMin: 25,
    privilege: 'Administrador local',
    risk: 'Moderado',
    summary:
      'Avalia e repara corrupção na imagem de componentes (WinSxS) e nos arquivos protegidos do Windows executando DISM antes do SFC na sequência recomendada.',
    prerequisites: [
      'Mínimo de 15 GB livres na unidade C: e carregador conectado em notebooks.',
      'Janela combinada com o usuário, evitando reinício brusco durante o reparo.',
      'Conectividade com Windows Update ou servidor WSUS corporativo caso o DISM precise baixar arquivos íntegros.',
    ],
    steps: [
      {
        title: 'Conferir espaço livre e descartar erro físico grave de disco',
        visual: 'win-storage-clean',
        detail:
          'No PowerShell (usuário padrão), verifique se há ao menos 15 GB livres na unidade C: e certifique-se de que não há falhas críticas de leitura/SMART no disco antes de iniciar reparos de arquivos.',
        command:
          "Get-PSDrive C | Select-Object Name, @{N='LivreGB';E={[math]::Round($_.Free/1GB,2)}}",
        commandId: 'get-psdrive',
      },
      {
        title: 'Avaliar integridade do repositório WinSxS sem alterar arquivos',
        visual: 'cmd-dism-sfc',
        detail:
          'Abra o Prompt de Comando (CMD) como Administrador e execute primeiro a varredura de integridade para confirmar se há corrupção reparável na imagem de componentes do Windows.',
        command: 'DISM /Online /Cleanup-Image /ScanHealth',
        commandId: 'dism-scanhealth',
      },
      {
        title: 'Restaurar a imagem de componentes quando necessário',
        detail:
          'Abra o Prompt de Comando (CMD) como Administrador e, se o ScanHealth apontar corrupção reparável (ou em falhas persistentes do Windows Update/serviços), execute o reparo do repositório WinSxS.',
        command: 'DISM /Online /Cleanup-Image /RestoreHealth',
        commandId: 'dism-restorehealth',
      },
      {
        title: 'Verificar e reparar arquivos protegidos do sistema',
        visual: 'cmd-dism-sfc',
        detail:
          'No Prompt de Comando (CMD) como Administrador, com o repositório saudável, rode o Verificador de Arquivos do Sistema para substituir binários corrompidos a partir da imagem íntegra.',
        command: 'sfc /scannow',
        commandId: 'sfc-dism',
      },
      {
        title: 'Registrar resultado e planejar reinicialização controlada',
        detail:
          'Anote a mensagem final do SFC (nenhuma violação, reparado com êxito ou falha pendente no CBS.log) e combine um reinício limpo com o usuário.',
      },
    ],
    validation: [
      'DISM conclui a restauração com êxito e sfc /scannow confirma integridade ou reparo bem-sucedido.',
      'Sintoma original (erro no Windows Update, serviço travando ou falha de componente do sistema) não se repete após reiniciar.',
    ],
    rollback: [
      'Se o DISM falhar por origem ausente (0x800f081f), anotar o código e o arquivo C:\\Windows\\Logs\\DISM\\dism.log para reparo via imagem WIM homologada pelo N2/N3.',
      'Se surgirem erros de E/S de disco durante a execução, interromper o reparo imediatamente e priorizar backup dos dados do usuário.',
    ],
    relatedFlows: ['atualizacao', 'sistema', 'disco'],
  },
  {
    id: 'win-triagem-bsod-minidump',
    title: 'Triagem N2 de BSOD e coleta de Minidump para N3',
    specialty: 'Windows e Sistema',
    tier: 'N2',
    platform: 'Windows',
    estimatedMin: 20,
    privilege: 'Administrador local',
    risk: 'Baixo',
    summary:
      'Coleta código de parada (BugCheck), linha do tempo de drivers/atualizações recentes e arquivos Minidump para diferenciar falha de driver, atualização ou hardware.',
    prerequisites: [
      'Estação inicializando no Windows ou acessível via Modo de Segurança.',
      'Relato da ação que precedeu a tela azul (uso de dock, vídeo, VPN, suspensão ou carga pesada).',
      'Permissão de administrador local para leitura da pasta C:\\Windows\\Minidump.',
    ],
    steps: [
      {
        title: 'Extrair eventos BugCheck (1001) e Kernel-Power (41)',
        visual: 'win-eventvwr',
        detail:
          'No PowerShell (usuário padrão), consulte o log de Sistema para obter o código Stop exato, parâmetros de parada, horário e confirmação se o dump de memória foi gravado.',
        command:
          "Get-WinEvent -FilterHashtable @{LogName='System'; Id=1001,41} -MaxEvents 10 | Select-Object TimeCreated, Id, ProviderName, Message",
        commandId: 'get-winevent-bsod',
      },
      {
        title: 'Localizar arquivos Minidump recentes',
        visual: 'n2-resmon-minidump',
        detail:
          'Abra o PowerShell como Administrador e verifique a existência de arquivos .dmp recentes em C:\\Windows\\Minidump; se a pasta estiver vazia, confira em Propriedades do Sistema se o despejo de memória pequeno (256 KB) está habilitado.',
        command:
          'Get-ChildItem C:\\Windows\\Minidump -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object Name, Length, LastWriteTime',
        commandId: 'get-minidump',
      },
      {
        title: 'Correlacionar atualizações e drivers recentes',
        visual: 'win-update',
        detail:
          'No PowerShell (usuário padrão), liste os pacotes de atualização mais recentes e verifique no Gerenciador de Dispositivos se houve instalação recente de driver de vídeo, rede, dock ou antivírus.',
        command:
          'Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10 HotFixID, Description, InstalledOn',
        commandId: 'get-hotfix',
      },
      {
        title: 'Testar estabilidade sem periféricos externos',
        visual: 'win-winre',
        detail:
          'Em telas azuis recorrentes, desconecte temporariamente docks, hubs e adaptadores USB para isolar se o gatilho está em um periférico externo ou driver acoplado.',
      },
      {
        title: 'Empacotar evidências para análise em WinDbg no N3',
        detail:
          'Copie os arquivos .dmp mais recentes junto com o modelo do equipamento, versão da BIOS e eventos coletados para o repositório seguro de escalonamento ao N3.',
      },
    ],
    validation: [
      'Código BugCheck, histórico de atualizações e arquivos .dmp íntegros anexados ao chamado.',
      'Quando identificado driver ou periférico causador e aplicada a correção, a estação opera estável sem novas telas azuis.',
    ],
    rollback: [
      'Não apagar os arquivos originais de C:\\Windows\\Minidump nem rodar ferramentas de limpeza de disco antes da coleta e validação pelo N3.',
      'Caso um driver suspeito seja revertido no Gerenciador de Dispositivos, registrar a versão anterior e a atual para restauração rápida se necessário.',
    ],
    relatedFlows: ['n2_bsod_dump', 'azul', 'driver'],
  },
  {
    id: 'win-migracao-troca-computador',
    title: 'Preparação segura de troca/migração de computador (backup + BitLocker)',
    specialty: 'Windows e Sistema',
    tier: 'N2',
    platform: 'Windows',
    estimatedMin: 30,
    privilege: 'Administrador local',
    risk: 'Moderado',
    summary:
      'Padroniza o checklist de dados locais, sincronização em nuvem, validação de chave BitLocker e inventário de aplicativos antes e depois da troca de estação.',
    prerequisites: [
      'Chamado aprovado de substituição e equipamento novo provisionado no domínio/Intune.',
      'Alinhamento com o usuário para revisar pastas fora dos diretórios padrão.',
      'Acesso ao repositório corporativo para conferência da chave BitLocker.',
    ],
    steps: [
      {
        title: 'Inventariar dados locais fora da sincronização padrão',
        visual: 'win-explorer',
        detail:
          'Revise junto ao usuário a pasta Downloads, diretórios na raiz de C:, arquivos PST locais, assinaturas do Outlook, favoritos de navegadores e certificados digitais A1.',
      },
      {
        title: 'Confirmar 100% de sincronização do OneDrive',
        visual: 'win-onedrive-tray',
        detail:
          'Valide que as pastas conhecidas (Área de Trabalho, Documentos e Imagens) estão protegidas pelo OneDrive e sem arquivos pendentes ou com erro de envio.',
      },
      {
        title: 'Verificar status e custódia da chave BitLocker',
        visual: 'win-bitlocker',
        detail:
          'Abra o Prompt de Comando (CMD) como Administrador e confira o status da criptografia na estação antiga, assegurando que a chave de recuperação correspondente está salva no Entra ID ou Active Directory antes de recolher o equipamento.',
        command: 'manage-bde -status C:',
        commandId: 'manage-bde',
      },
      {
        title: 'Documentar impressoras, unidades mapeadas e aplicativos',
        visual: 'win-printer-queue',
        detail:
          'No PowerShell (usuário padrão), exporte a lista de impressoras locais/rede, compartilhamentos e softwares específicos da função do usuário para conferência no computador substituto.',
        command: 'Get-Printer | Select-Object Name, PortName, DriverName',
        commandId: 'get-printer',
      },
      {
        title: 'Validar o novo computador e manter período de guarda do antigo',
        detail:
          'Realize logon do usuário na máquina nova, aguarde políticas/OneDrive/aplicativos, confira abertura dos arquivos críticos e mantenha o computador antigo intacto em guarda pelo prazo da política de TI.',
      },
    ],
    validation: [
      'Usuário confirma acesso íntegro a arquivos, e-mail, certificados, impressoras e sistemas corporativos no novo equipamento.',
      'Proteção BitLocker ativa e chave de recuperação do computador novo confirmada no repositório oficial.',
      'Equipamento antigo etiquetado com número do chamado e mantido em guarda sem formatação prematura.',
    ],
    rollback: [
      'Manter a estação antiga íntegra e sem formatação durante o período de guarda definido pela empresa, permitindo recuperação imediata de qualquer arquivo ou configuração esquecida.',
      'Não apagar cópias temporárias de migração até obter o aceite formal do usuário no chamado.',
    ],
    relatedFlows: ['n2_migracao_perfil', 'bitlocker', 'perfiltemp'],
  },
  {
    id: 'win-recuperacao-inicializacao-winre',
    title: 'Recuperação controlada de inicialização no WinRE',
    specialty: 'Windows e Sistema',
    tier: 'N2',
    platform: 'Windows',
    estimatedMin: 25,
    privilege: 'Acesso físico autorizado',
    risk: 'Alto (requer aprovação)',
    summary:
      'Conduz a recuperação de falhas de boot no Ambiente de Recuperação do Windows (WinRE) preservando dados do usuário e respeitando volumes protegidos por BitLocker.',
    prerequisites: [
      'Chave de recuperação BitLocker de 48 dígitos validada no repositório corporativo (se criptografado).',
      'Confirmação se o erro ocorreu logo após atualização do Windows, queda de energia ou alteração de BIOS.',
      'Aprovação do N2/gestão para remoção de atualização ou restauração de ponto do sistema.',
      'Equipamento conectado à fonte de alimentação elétrica estável.',
    ],
    steps: [
      {
        title: 'Desbloquear o WinRE e registrar o sintoma exato',
        visual: 'win-bitlocker',
        detail:
          'Em Solução de Problemas → Opções avançadas, informe a chave BitLocker oficial quando solicitada e fotografe o código de parada ou mensagem exata do loop de inicialização.',
      },
      {
        title: 'Priorizar opções não destrutivas de recuperação',
        visual: 'win-winre',
        detail:
          'Quando a falha começou após atualização recente, utilize "Desinstalar atualizações" (última atualização de qualidade) ou "Reparo de Inicialização" antes de intervenções manuais.',
      },
      {
        title: 'Inspecionar entradas de boot no Prompt do WinRE',
        detail:
          'No Prompt de Comando do WinRE (já elevado), verifique a configuração do carregador de inicialização e a letra real atribuída ao volume do Windows (que pode diferir de C: nesse ambiente).',
        command: 'bcdedit /enum osloader',
        commandId: 'bcdedit-enum',
      },
      {
        title: 'Consultar o log SrtTrail.txt para identificar a causa raiz',
        detail:
          'No Prompt de Comando do WinRE (já elevado), verifique a existência e o conteúdo final do log gerado pelo Reparo de Inicialização (ajustando a letra do volume do Windows conforme observado no WinRE) para apontar driver ou arquivo corrompido.',
        command: 'dir C:\\Windows\\System32\\Logfiles\\Srt\\SrtTrail.txt',
        commandId: 'srttrail-check',
      },
      {
        title: 'Testar Modo de Segurança ou escalar preservando os dados',
        visual: 'win-winre',
        detail:
          'Caso o boot normal não retorne, tente Configurações de Inicialização → Modo de Segurança com Rede para resguardo de evidências; nunca selecione restauração com remoção de arquivos sem backup validado e autorização.',
      },
    ],
    validation: [
      'Windows conclui o carregamento até a tela de login corporativa sem retornar ao ambiente WinRE.',
      'Perfil do usuário, arquivos locais, BitLocker e conectividade permanecem íntegros.',
    ],
    rollback: [
      'Não alterar configurações de controlador de armazenamento (AHCI/RAID/VMD) ou Secure Boot na BIOS sem anotar o estado original para retorno imediato.',
      'Se duas tentativas controladas não recuperarem o boot, interromper intervenções manuais para preservar os dados e encaminhar para backup offline seguido de reimagem homologada.',
    ],
    relatedFlows: ['n2_winre_boot', 'bitlocker', 'atualizacao'],
  },

  // =========================================================================
  // 5. HARDWARE E MULTI-FABRICANTE (5)
  // =========================================================================
  {
    id: 'hw-diagnostico-embarcado-fabricante',
    title: 'Execução de diagnóstico embarcado (Dell ePSA / Lenovo / HP) e coleta de Service Tag',
    specialty: 'Hardware e Multi-fabricante',
    tier: 'N1',
    platform: 'Multiplataforma',
    estimatedMin: 20,
    privilege: 'Acesso físico autorizado',
    risk: 'Baixo',
    summary:
      'Coleta número de série/Service Tag e executa o diagnóstico pré-boot oficial do fabricante para gerar códigos de erro e validação exigidos em garantia.',
    prerequisites: [
      'Carregador original conectado (notebooks) ou alimentação elétrica estável (desktops).',
      'Periféricos USB, docks e mídias externas desconectados para evitar interferência nos testes.',
      'Ciência do usuário de que o equipamento precisará ser reiniciado.',
    ],
    steps: [
      {
        title: 'Coletar fabricante, modelo e Service Tag / Número de Série',
        detail:
          'No Windows, abra o PowerShell (usuário padrão) e consulte os identificadores pelo sistema operacional (ou use a etiqueta física/tela de BIOS caso o equipamento não carregue o Windows).',
        command:
          'Get-CimInstance Win32_ComputerSystemProduct | Select-Object Vendor, Name, IdentifyingNumber',
        commandId: 'get-cim-system',
      },
      {
        title: 'Acessar o diagnóstico pré-boot do fabricante',
        visual: 'n2-vendor-bios-epsa',
        detail:
          'Consulte a documentação do modelo antes de reiniciar. Nas linhas compatíveis, Dell usa F12 › Diagnostics, ThinkPad/ThinkBook usa F10 e HP usa Esc › F2.',
      },
      {
        title: 'Executar o teste rápido e aprofundar no componente suspeito',
        visual: 'hw-storage-drives',
        detail:
          'Rode inicialmente o teste rápido completo (memória, armazenamento, bateria, ventoinha e placa-mãe); havendo suspeita intermitente de RAM ou SSD, execute o teste estendido do componente.',
      },
      {
        title: 'Registrar exatamente os códigos de erro e validação',
        detail:
          'Fotografe ou transcreva integralmente o Error Code, Validation Code (Dell) ou Failure ID de 24 dígitos (HP/Lenovo) exibido na tela final.',
      },
      {
        title: 'Conferir cobertura de garantia e documentar chamado/RMA',
        detail:
          'Valide o status de garantia no portal oficial do fabricante utilizando o serial coletado e anexe as evidências ao chamado para abertura de atendimento técnico.',
      },
    ],
    validation: [
      'Service Tag/Serial, modelo e resultado completo do diagnóstico embarcado registrados no chamado.',
      'Falha de hardware comprovada com código oficial do fabricante ou descartada de forma objetiva.',
    ],
    rollback: [
      'O diagnóstico pré-boot opera fora do sistema operacional e não modifica dados, partições ou configurações do Windows.',
      'Ao finalizar, sair pelo botão padrão de reinicialização sem alterar parâmetros da BIOS/UEFI para não disparar recuperação do BitLocker.',
    ],
    relatedFlows: ['diagnostico_fabricante', 'energia', 'calor'],
  },
  {
    id: 'hw-inspecao-portas-dock-fonte',
    title: 'Inspeção física de portas, dock USB-C/Thunderbolt e potência de fonte',
    specialty: 'Hardware e Multi-fabricante',
    tier: 'N1',
    platform: 'Multiplataforma',
    estimatedMin: 15,
    privilege: 'Acesso físico autorizado',
    risk: 'Baixo',
    summary:
      'Verifica integridade de conectores, compatibilidade de portas USB-C (DisplayPort Alt Mode/Thunderbolt) e potência da fonte da dock para eliminar quedas de vídeo e carga.',
    prerequisites: [
      'Acesso físico ao notebook, dock station, cabos de vídeo e fontes de alimentação.',
      'Verificação da etiqueta de potência (Watts) da fonte original do notebook e da dock.',
      'Iluminação adequada para inspeção visual das portas sem uso de objetos metálicos.',
    ],
    steps: [
      {
        title: 'Inspecionar fisicamente portas, cabos e conectores',
        visual: 'hw-safety-dock',
        detail:
          'Verifique visualmente conectores USB-C, HDMI, DisplayPort e cabo de força quanto a folga excessiva, pinos tortos, resíduos ou aquecimento anormal.',
      },
      {
        title: 'Validar compatibilidade da porta USB-C e potência da fonte',
        visual: 'hw-usb-power-ports',
        detail:
          'Confirme se o cabo da dock está ligado à porta com suporte a vídeo/energia (ícone Thunderbolt ou DisplayPort/Power Delivery) e se a fonte conectada entrega a potência exigida pelo conjunto (ex.: 90W/130W).',
      },
      {
        title: 'Executar ciclo de energia completo na dock station',
        detail:
          'Desconecte o cabo USB-C do notebook e retire a fonte da dock da tomada por 30 segundos para drenar energia residual e reiniciar os controladores internos da dock.',
      },
      {
        title: 'Isolar a dock testando monitor e periféricos direto no notebook',
        visual: 'hw-ports',
        detail:
          'Teste o carregador original e um monitor diretamente nas portas nativas do notebook. No Windows, abra o PowerShell (usuário padrão) e verifique se há dispositivos com erro reportado.',
        command:
          "Get-PnpDevice -Class Display,USB,Monitor | Where-Object Status -ne 'OK' | Select-Object Class, FriendlyName, Status",
        commandId: 'get-pnpdevice',
      },
      {
        title: 'Conferir necessidade de firmware ou driver homologado da dock',
        detail:
          'Se a falha ocorrer apenas via dock com outro cabo testado, verifique pendência de atualização de firmware da dock ou driver Thunderbolt via ferramenta oficial do fabricante.',
      },
    ],
    validation: [
      'Notebook recebe carga estável sem aviso de carregador lento ou insuficiente.',
      'Monitores externos, porta Ethernet e periféricos USB ligados à dock permanecem estáveis sem piscar ou desconectar.',
    ],
    rollback: [
      'Enquanto a dock defeituosa é substituída, manter carregador original e monitor essencial ligados diretamente ao notebook para não interromper o usuário.',
      'Etiquetar a dock ou fonte reprovada com o número do chamado para evitar reutilização acidental em outra mesa.',
    ],
    relatedFlows: ['dock_multifabricante', 'dock', 'bateria'],
  },
  {
    id: 'hw-triagem-ram-ssd',
    title: 'Identificação e triagem segura de memória RAM e SSD M.2/SATA',
    specialty: 'Hardware e Multi-fabricante',
    tier: 'N2',
    platform: 'Multiplataforma',
    estimatedMin: 20,
    privilege: 'Administrador local',
    risk: 'Moderado',
    summary:
      'Inspeciona módulos de memória, saúde SMART e contadores de confiabilidade de SSD NVMe/SATA via sistema antes de qualquer intervenção física no gabinete.',
    prerequisites: [
      'Confirmação de backup recente caso haja suspeita de falha de armazenamento.',
      'Verificação da política de garantia e lacres antes de considerar abertura física.',
      'Sessão PowerShell elevada na estação Windows.',
    ],
    steps: [
      {
        title: 'Inventariar módulos de memória RAM instalados sem abrir o equipamento',
        visual: 'hw-ram-modules',
        detail:
          'No Windows, abra o PowerShell (usuário padrão) e consulte capacidade reconhecida por slot, fabricante e frequência para detectar se algum módulo deixou de ser reconhecido pelo sistema.',
        command:
          "Get-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Manufacturer, @{N='GB';E={[math]::Round($_.Capacity/1GB,0)}}, Speed",
        commandId: 'get-cim-ram',
      },
      {
        title: 'Consultar saúde e contadores SMART/confiabilidade do SSD',
        visual: 'hw-storage-drives',
        detail:
          'No Windows, abra o PowerShell como Administrador e verifique estado de saúde, temperatura, erros acumulados de leitura/escrita e nível de desgaste (Wear) dos discos físicos NVMe ou SATA.',
        command:
          'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, BusType, HealthStatus, OperationalStatus; Get-PhysicalDisk | Get-StorageReliabilityCounter | Select-Object DeviceId, Temperature, ReadErrorsTotal, WriteErrorsTotal, Wear',
        commandId: 'get-physicaldisk-reliability',
      },
      {
        title: 'Executar teste de memória e armazenamento fora do sistema',
        detail:
          'Agende o Diagnóstico de Memória do Windows (mdsched.exe) ou utilize o teste de memória/armazenamento embarcado do fabricante (ePSA/Lenovo/HP) para validação completa.',
      },
      {
        title: 'Proteger dados imediatamente diante de alerta de disco',
        detail:
          'Se o status indicar Warning/Unhealthy, desgaste crítico ou erros de leitura crescentes, interrompa testes intensivos de disco e priorize backup imediato do perfil do usuário.',
      },
      {
        title: 'Encaminhar intervenção física apenas para bancada ESD autorizada',
        visual: 'hw-internal-parts',
        detail:
          'Havendo confirmação de falha de módulo ou necessidade de reencaixe fora de garantia ativa, encaminhar o equipamento à bancada com proteção antiestática seguindo o manual de serviço.',
      },
    ],
    validation: [
      'Relatório completo de capacidade de RAM e saúde/SMART do SSD anexado ao chamado.',
      'Causa diferenciada com clareza entre defeito físico (para troca/RMA) e sobrecarga de software.',
    ],
    rollback: [
      'Os comandos executados no sistema operacional são somente leitura e não modificam dados nem partições.',
      'Nunca abrir equipamentos sob garantia do fabricante nem manipular módulos internos sem desconectar a fonte e a bateria interna conforme procedimento técnico.',
    ],
    relatedFlows: ['ram', 'disco', 'n2_gargalo_io'],
  },
  {
    id: 'hw-manutencao-desatolamento-impressora',
    title: 'Manutenção de rotina e desatolamento seguro em impressora laser',
    specialty: 'Hardware e Multi-fabricante',
    tier: 'N1',
    platform: 'Multiplataforma',
    estimatedMin: 15,
    privilege: 'Acesso físico autorizado',
    risk: 'Moderado',
    summary:
      'Remove folhas presas sem danificar o fusor ou sensores, verifica consumíveis e guias da bandeja e confirma a impressão local antes de liberar o equipamento ao setor.',
    prerequisites: [
      'Leitura do código de erro ou zona de atolamento exibida no painel da impressora.',
      'Resfriamento prévio do conjunto fusor antes de manipular áreas internas quentes.',
      'Folhas A4 secas, alinhadas e livres de grampos para teste.',
    ],
    steps: [
      {
        title: 'Identificar a zona de atolamento e garantir segurança térmica',
        visual: 'hw-printer-body',
        detail:
          'Anote o aviso exato no visor (Bandeja, Duplex, Porta Traseira ou Fusor) e desligue/aguarde alguns minutos caso o papel esteja preso próximo ao fusor quente.',
      },
      {
        title: 'Retirar o papel preso no sentido natural do percurso',
        visual: 'hw-printer-sensors-rollers',
        detail:
          'Remova a bandeja, abra as tampas correspondentes e puxe a folha devagar com as duas mãos no sentido de saída do papel, verificando se não ficaram pedaços rasgados sobre sensores.',
      },
      {
        title: 'Checar guias de papel, roletes e encaixe de toner/cilindro',
        visual: 'hw-printer-consumables',
        detail:
          'Verifique se as guias laterais da bandeja estão ajustadas ao formato correto (A4), se os roletes não apresentam desgaste evidente e se toner e cilindro estão bem assentados (sem expor o cilindro à luz direta).',
      },
      {
        title: 'Recolocar papel arejado e fechar todas as tampas',
        detail:
          'Folheie levemente a pilha de papel antes de recarregar a bandeja sem exceder o limite máximo, feche as tampas com firmeza e aguarde o painel indicar "Pronta" (Ready).',
      },
      {
        title: 'Imprimir página de teste diretamente pelo painel',
        visual: 'hw-printer-body',
        detail:
          'Gere uma Página de Configuração/Qualidade pelo menu físico da impressora para validar mecânica de tração e qualidade do toner independentemente da rede ou driver.',
      },
    ],
    validation: [
      'Painel livre de alertas de atolamento, tampa aberta ou erro de consumível.',
      'Página de teste local imprime alinhada, sem listras repetitivas e sem puxar múltiplas folhas.',
    ],
    rollback: [
      'Jamais utilizar chaves de fenda, pinças metálicas ou força brusca junto ao rolo fusor e sensores ópticos.',
      'Se restar fragmento inacessível ou o atolamento repetir na mesma zona, sinalizar a impressora como indisponível, orientar o setor a usar fila alternativa e acionar o contrato de manutenção/outsourcing.',
    ],
    relatedFlows: ['atolamento', 'impressora_fabricante', 'impressora'],
  },
  {
    id: 'hw-integracao-mac-corporativo',
    title: 'Integração básica de Mac corporativo em Wi-Fi, SMB e impressão IPP',
    specialty: 'Hardware e Multi-fabricante',
    tier: 'N2',
    platform: 'Multiplataforma',
    estimatedMin: 20,
    privilege: 'Usuário padrão',
    risk: 'Baixo',
    summary:
      'Valida Wi-Fi corporativo, resolução DNS, montagem de compartilhamentos SMB e configuração de impressora IPP/AirPrint em macOS gerenciado.',
    prerequisites: [
      'Equipamento Mac autorizado/gerenciado pela TI com conta corporativa do usuário ativa.',
      'Endereço FQDN do servidor de arquivos SMB e IP/FQDN da impressora ou servidor de impressão.',
      'Perfil de certificado Wi-Fi corporativo já distribuído via MDM, quando aplicável.',
    ],
    steps: [
      {
        title: 'Validar Wi-Fi corporativo e resolução DNS no macOS',
        visual: 'n2-macos-network',
        detail:
          'Conecte o Mac ao SSID corporativo (verificando se o Endereço Wi-Fi Privado não conflita com controle NAC). No Terminal do macOS (usuário padrão, sem sudo), confirme os servidores DNS e domínio de busca ativos.',
        command: 'scutil --dns | head -n 40',
        commandId: 'macos-scutil-dns',
      },
      {
        title: 'Confirmar conectividade básica e relógio automático',
        detail:
          'Em Ajustes do Sistema → Geral → Data e Hora, confirme o ajuste automático ativo para evitar falhas de certificado TLS ou autenticação Kerberos/NTLM.',
      },
      {
        title: 'Montar compartilhamento de rede via SMB no Finder',
        detail:
          'No Finder, pressione Cmd + K (Conectar ao Servidor), informe smb://servidor.dominio/compartilhamento, autentique com usuário corporativo e valide leitura e criação de arquivo de teste na pasta autorizada.',
      },
      {
        title: 'Configurar impressora corporativa via IPP/AirPrint',
        detail:
          'Em Ajustes do Sistema → Impressoras e Scanners, adicione a impressora por IP usando protocolo IPP (Internet Printing Protocol) ou driver homologado do fabricante. No Terminal do macOS (usuário padrão, sem sudo), confira a fila configurada.',
        command: 'lpstat -p -d',
        commandId: 'macos-lpstat',
      },
      {
        title: 'Realizar validação fim a fim com o usuário',
        detail:
          'Confirme abertura de sistema interno no navegador, acesso consistente ao compartilhamento SMB e conclusão de uma página de teste na impressora configurada.',
      },
    ],
    validation: [
      'Wi-Fi corporativo permanece estável com resolução correta de nomes internos.',
      'Compartilhamento SMB monta no Finder sem erro de credencial ou permissão.',
      'Impressão de teste via IPP conclui sem travar a fila nem pedir reinstalação.',
    ],
    rollback: [
      'Caso uma credencial SMB errada fique armazenada, remover apenas a entrada correspondente no Acesso às Chaves (Keychain Access) e reconectar.',
      'Não remover perfis MDM nem desativar proteções nativas do macOS (FileVault/Gatekeeper); em falhas de certificado 802.1X, escalar para N2/N3 Apple/MDM.',
    ],
    relatedFlows: ['mac_corporativo', 'pasta', 'wifi_corporativo'],
  },

  // =========================================================================
  // 6. LINUX CORPORATIVO (5)
  // =========================================================================
  {
    id: 'linux-triagem-rede-rota-dns',
    title: 'Triagem de rede, rota e DNS no Linux (nmcli/ip/resolvectl)',
    specialty: 'Linux Corporativo',
    tier: 'N2',
    platform: 'Linux',
    estimatedMin: 15,
    privilege: 'Usuário padrão',
    risk: 'Baixo',
    summary:
      'Audita interfaces de rede, conexões NetworkManager, tabela de rotas e resolvedor DNS (systemd-resolved) em estações ou servidores Linux corporativos.',
    prerequisites: [
      'Acesso ao terminal local ou sessão SSH funcional no host Linux.',
      'FQDN/IP e porta do destino que apresenta falha de conexão.',
      'Referência da sub-rede ou VPN esperada para o equipamento.',
    ],
    steps: [
      {
        title: 'Conferir estado das interfaces e endereçamento IP',
        visual: 'n2-linux-network',
        detail:
          'No Terminal Linux (Bash, usuário padrão), verifique se a interface física ou Wi-Fi está conectada no NetworkManager e se possui endereço IPv4/IPv6 válido atribuído.',
        command: 'nmcli device status && ip -br addr',
        commandId: 'linux-nmcli-ip',
      },
      {
        title: 'Inspecionar tabela de roteamento',
        detail:
          'No Terminal Linux (Bash, usuário padrão), confirme a existência de rota padrão (default via) apontando para o gateway correto e rotas adicionais para redes corporativas ou VPN.',
        command: 'ip route show',
        commandId: 'linux-ip-route',
      },
      {
        title: 'Consultar servidores DNS e domínios de busca ativos',
        detail:
          'No Terminal Linux (Bash, usuário padrão), analise quais servidores DNS estão associados a cada interface no systemd-resolved (ou verifique /etc/resolv.conf em sistemas sem resolved).',
        command: 'resolvectl status',
        commandId: 'linux-resolvectl',
      },
      {
        title: 'Testar resolução de nomes internos e externos',
        visual: 'n2-linux-network',
        detail:
          'No Terminal Linux (Bash, usuário padrão), valide a tradução do FQDN corporativo diretamente pelo resolvedor do sistema para detectar falha de sufixo DNS ou servidor inacessível.',
        command: 'resolvectl query <servidor.empresa.local>',
        commandId: 'linux-resolvectl-query',
        placeholderHint:
          '<servidor.empresa.local>: substitua pelo FQDN interno ou endereço do serviço afetado que falhou na resolução de nomes.',
      },
      {
        title: 'Validar alcance ao gateway e registrar evidências',
        detail:
          'No Terminal Linux (Bash, usuário padrão), teste a resposta do gateway com ping controlado (-c 4) e confirme portas de escuta locais (ss -tulpn) quando o host atuar como serviço, registrando o ponto exato da falha.',
        command: 'ping -c 4 <gateway>',
        commandId: 'ping-linux',
        placeholderHint:
          '<gateway>: use o IPv4 listado após default via na saída do comando ip route show.',
      },
    ],
    validation: [
      'Interface conectada com IP válido, rota padrão coerente e DNS resolvendo nomes internos e externos.',
      'Ponto exato da falha isolado com evidências ou conectividade com o destino restabelecida.',
    ],
    rollback: [
      'Procedimento puramente de diagnóstico (somente leitura) — nenhum perfil NetworkManager, netplan ou arquivo /etc é alterado.',
      'Caso seja necessária alteração posterior de configuração de rede, criar cópia de backup do arquivo original antes de editar e validar acesso alternativo.',
    ],
    relatedFlows: ['linux_rede', 'dns_corporativo', 'linux_ssh_desktop'],
  },
  {
    id: 'linux-diagnostico-systemd-journalctl',
    title: 'Diagnóstico de serviços systemd e leitura de logs (journalctl)',
    specialty: 'Linux Corporativo',
    tier: 'N2',
    platform: 'Linux',
    estimatedMin: 15,
    privilege: 'Administrador local',
    risk: 'Moderado',
    riskNote:
      'Estação ou serviço isolado: impacto breve; em host compartilhado ou servidor de produção, reinicie serviços apenas em janela aprovada.',
    summary:
      'Localiza unidades falhas no systemd, lê erros recentes filtrados por serviço e janela de tempo no journalctl e valida reinício controlado quando autorizado.',
    prerequisites: [
      'Nome do serviço afetado ou sintoma que permita identificar a unidade.',
      'Janela aproximada de horário em que o serviço parou ou degradou.',
      'Acesso sudo autorizado para leitura completa dos logs do sistema.',
    ],
    steps: [
      {
        title: 'Listar unidades em estado de falha no sistema',
        visual: 'n2-linux-systemd',
        detail:
          'No Terminal Linux (Bash, usuário padrão), obtenha uma visão rápida de todos os serviços systemd que falharam desde o último boot para identificar dependências quebradas.',
        command: 'systemctl --failed',
        commandId: 'linux-systemctl-failed',
      },
      {
        title: 'Inspecionar status detalhado da unidade alvo',
        detail:
          'No Terminal Linux (Bash, usuário padrão), verifique estado atual, PID, código de saída (ExecMainStatus), consumo de memória e caminho do arquivo de unidade.',
        command: 'systemctl status <servico> --no-pager',
        commandId: 'linux-systemctl-status',
        placeholderHint:
          '<servico>: nome exato da unidade exibida em systemctl --failed (ex.: nginx, cups, sshd).',
      },
      {
        title: 'Consultar logs do serviço filtrados por janela de tempo',
        visual: 'n2-linux-systemd',
        detail:
          'No Terminal Linux (Bash; pode exigir sudo ou grupo systemd-journal), leia o histórico recente da unidade no boot atual para capturar a mensagem exata de erro de configuração, permissão ou porta em uso.',
        command: 'journalctl -u <servico> -b --since "30 min ago" --no-pager',
        commandId: 'linux-journalctl-unit-since',
        placeholderHint:
          '<servico>: mesmo nome exato da unidade consultada no passo anterior (ex.: nginx, cups, sshd).',
      },
      {
        title: 'Verificar erros críticos do sistema ou OOM Killer',
        detail:
          'No Terminal Linux (Bash; pode exigir sudo ou grupo systemd-journal), cheque se o kernel encerrou o processo por falta de memória ou falha de armazenamento na mesma janela de horário.',
        command: 'journalctl -p err -b --since "1 hour ago" --no-pager',
        commandId: 'linux-journalctl-err',
      },
      {
        title: 'Executar reinício controlado e confirmar estabilidade',
        detail:
          'No Terminal Linux (Bash) com sudo (Administrador), após aprovação e validação de que não há erro de sintaxe de configuração, reinicie o serviço e confira imediatamente o status e os novos logs.',
        command: 'sudo systemctl restart <servico> && systemctl status <servico> --no-pager',
        commandId: 'linux-systemctl-restart',
        placeholderHint:
          '<servico>: nome exato da unidade systemd validada nos passos anteriores (substitua nas duas ocorrências).',
      },
    ],
    validation: [
      'Unidade permanece em estado active (running) sem reiniciar em loop.',
      'Aplicação, socket ou porta esperada responde normalmente aos testes funcionais.',
    ],
    rollback: [
      'Não editar diretamente arquivos de unidade distribuídos pelo pacote em /usr/lib/systemd/system; usar drop-ins controlados apenas sob mudança aprovada.',
      'Se o serviço voltar a cair imediatamente após o reinício, interromper novas tentativas e escalar ao N3/Linux com a saída completa do journalctl.',
    ],
    relatedFlows: ['linux_servicos', 'linux_desempenho', 'linux_pacotes'],
  },
  {
    id: 'linux-lentidao-espaco-disco',
    title: 'Análise de lentidão e limpeza segura de espaço em disco (df/du/free)',
    specialty: 'Linux Corporativo',
    tier: 'N2',
    platform: 'Linux',
    estimatedMin: 15,
    privilege: 'Administrador local',
    risk: 'Moderado',
    riskNote:
      'A etapa journalctl --vacuum-time remove logs arquivados de forma irreversível. Confira a política de retenção, preserve evidências e peça autorização prévia antes de executá-la.',
    summary:
      'Diagnostica gargalos de CPU, RAM, swap, blocos e inodes no Linux, mede o consumo de logs antes de intervir e separa a limpeza de cache de pacotes (reobtível do repositório) do descarte irreversível de logs arquivados do journal.',
    prerequisites: [
      'Acesso ao terminal/SSH com permissão sudo para leitura de diretórios do sistema.',
      'Conhecimento dos serviços críticos em execução no host antes de qualquer limpeza.',
    ],
    steps: [
      {
        title: 'Avaliar CPU, carga média, RAM e processos ofensores',
        detail:
          'No Terminal Linux (Bash, usuário padrão), consulte uso de memória física, swap, load average e os processos com maior consumo momentâneo de CPU/RAM.',
        command: 'free -h && uptime && ps -eo pid,ppid,cmd,%mem,%cpu --sort=-%cpu | head -n 12',
        commandId: 'linux-free-uptime-ps',
      },
      {
        title: 'Conferir ocupação de espaço e esgotamento de inodes',
        detail:
          'No Terminal Linux (Bash, usuário padrão), analise tanto o percentual de blocos livres quanto o uso de inodes, pois partições com inodes em 100% impedem gravação mesmo com GB livres.',
        command: 'df -hT && df -ih',
        commandId: 'linux-df-inodes',
      },
      {
        title: 'Mapear diretórios que mais consomem espaço na partição cheia',
        detail:
          'No Terminal Linux (Bash) com sudo (Administrador), identifique os maiores diretórios sem atravessar outros pontos de montagem (-x) para localizar logs crescentes, caches ou arquivos temporários.',
        command: 'sudo du -xh --max-depth=1 /var | sort -hr | head -n 15',
        commandId: 'linux-du-var',
      },
      {
        title: 'Medir o espaço ocupado pelos logs do systemd journal',
        detail:
          'No Terminal Linux (Bash, usuário padrão), verifique em modo somente leitura quanto espaço os logs ativos e arquivados do journal estão consumindo antes de decidir qualquer limpeza.',
        command: 'journalctl --disk-usage',
        commandId: 'linux-journalctl-disk-usage',
      },
      {
        title: 'Descartar logs arquivados antigos somente com política e autorização',
        detail:
          'No Terminal Linux (Bash) com sudo (Administrador), este comando remove permanentemente logs arquivados mais antigos que 14 dias (ação irreversível). Antes de copiar ou executar, confira a política de retenção da empresa, exporte/preserve evidências do incidente e obtenha autorização prévia.',
        command: 'sudo journalctl --vacuum-time=14d',
        commandId: 'linux-journalctl-vacuum',
      },
      {
        title: 'Limpar somente cache oficial de pacotes quando necessário',
        detail:
          'Se ainda precisar liberar espaço imediato, limpe exclusivamente o cache de pacotes gerenciado (ex.: sudo apt-get clean ou sudo dnf clean all), evitando remoção manual recursiva em pastas de dados ou logs abertos.',
      },
    ],
    validation: [
      'Partições críticas ficam abaixo de 85% de ocupação em blocos e inodes.',
      'Responsividade do sistema, memória disponível e gravação de serviços retornam ao padrão normal.',
    ],
    rollback: [
      'A exclusão de logs pelo journalctl --vacuum-time é irreversível: arquivos descartados não podem ser recuperados. Exporte e preserve qualquer evidência necessária antes de executar.',
      'Apenas o cache de pacotes (apt/dnf) pode ser baixado novamente do repositório oficial. Se o espaço voltar a cair rapidamente por log descontrolado, escalar imediatamente ao N3/Linux para ajuste de logrotate ou expansão de volume.',
    ],
    relatedFlows: ['linux_disco', 'linux_desempenho', 'linux_pacotes'],
  },
  {
    id: 'linux-revisao-permissoes-grupos',
    title: 'Revisão segura de permissões de arquivos e grupos (ls -la/id)',
    specialty: 'Linux Corporativo',
    tier: 'N2',
    platform: 'Linux',
    estimatedMin: 12,
    privilege: 'Administrador local',
    risk: 'Moderado',
    summary:
      'Audita grupos do usuário, permissões POSIX, caminho de diretórios e ACLs estendidas para solucionar "Permissão negada" mantendo o princípio do menor privilégio.',
    prerequisites: [
      'Nome do usuário afetado e caminho completo do arquivo ou diretório alvo.',
      'Confirmação formal de que o usuário possui autorização de negócio para acessar o recurso.',
    ],
    steps: [
      {
        title: 'Conferir identidade e grupos efetivos do usuário',
        detail:
          'No Terminal Linux (Bash, usuário padrão), valide UID, GID e todos os grupos vinculados à conta, lembrando que inclusões recentes em grupos exigem abertura de nova sessão/logon.',
        command: 'id <usuario>',
        commandId: 'linux-id-user',
        placeholderHint:
          '<usuario>: informe o login (username) Linux afetado pelo erro de permissão, conforme o chamado.',
      },
      {
        title: 'Auditar permissões em toda a árvore até o recurso',
        visual: 'n2-linux-cups-perm',
        detail:
          'No Terminal Linux (Bash, usuário padrão), verifique o bit de travessia (x) e a propriedade em cada diretório pai do caminho, pois uma pasta intermediária restrita bloqueia o acesso mesmo que o arquivo final esteja liberado.',
        command: 'namei -l <caminho-do-arquivo>',
        commandId: 'linux-namei',
        placeholderHint:
          '<caminho-do-arquivo>: caminho absoluto completo (iniciado por /) do arquivo ou diretório que retornou permissão negada.',
      },
      {
        title: 'Verificar permissões detalhadas e ACLs estendidas',
        detail:
          'No Terminal Linux (Bash, usuário padrão), confira proprietário, grupo e modo do item; se houver o símbolo "+" nas permissões, inspecione também a lista de controle de acesso estendida (ACL).',
        command: 'ls -la <caminho> && getfacl <caminho>',
        commandId: 'linux-ls-getfacl',
        placeholderHint:
          '<caminho>: mesmo caminho absoluto completo do arquivo ou diretório do passo anterior (substitua nas duas ocorrências).',
      },
      {
        title: 'Aplicar apenas o privilégio mínimo necessário',
        detail:
          'Corrija o acesso preferencialmente vinculando o usuário ao grupo corporativo adequado ou ajustando apenas a permissão mínima necessária de grupo (ex.: leitura/execução), nunca concedendo escrita irrestrita para todos os usuários.',
      },
      {
        title: 'Preservar requisitos estritos de segurança de serviços',
        detail:
          'Antes de modificar permissões em diretórios sensíveis (como ~/.ssh ou chaves privadas que exigem modo restrito ao dono), confirme que a alteração não quebrará validações de segurança do daemon.',
      },
    ],
    validation: [
      'Usuário acessa o arquivo ou diretório autorizado exatamente com o nível requerido (leitura ou leitura/escrita).',
      'Permissões finais preservam o menor privilégio e não expõem o recurso ao escopo "others".',
    ],
    rollback: [
      'Registrar integralmente as saídas de ls -la e getfacl antes de qualquer ajuste para restaurar proprietário, grupo e bits originais caso algum serviço apresente erro.',
      'Alterações em grupos corporativos gerenciados centralmente (AD/LDAP/SSSD) devem seguir aprovação formal de acessos, sem contornos locais.',
    ],
    relatedFlows: ['linux_permissoes', 'linux_ssh_desktop', 'linux_servicos'],
  },
  {
    id: 'linux-diagnostico-cups-impressao',
    title: 'Diagnóstico de fila de impressão CUPS no Linux (lpstat)',
    specialty: 'Linux Corporativo',
    tier: 'N1',
    platform: 'Linux',
    estimatedMin: 12,
    privilege: 'Administrador local',
    risk: 'Moderado',
    riskNote:
      'Estação local: impacto restrito à fila; em servidor CUPS compartilhado, cancele apenas o trabalho afetado sem reiniciar o daemon em horário crítico.',
    summary:
      'Verifica o daemon CUPS, estado das filas, trabalhos pendentes e logs de erro de impressão no Linux sem descartar documentos de terceiros.',
    prerequisites: [
      'Nome da fila de impressão cadastrada ou endereço IP da impressora.',
      'Confirmação de que a impressora física está ligada, sem atolamento e acessível na rede.',
      'Acesso ao terminal local do host Linux.',
    ],
    steps: [
      {
        title: 'Verificar se o serviço CUPS está ativo',
        visual: 'n2-linux-systemd',
        detail:
          'No Terminal Linux (Bash, usuário padrão), confirme que o daemon de impressão está rodando no systemd sem travamentos ou erros de inicialização.',
        command: 'systemctl status cups --no-pager',
        commandId: 'linux-systemctl',
      },
      {
        title: 'Listar filas, impressora padrão, URIs e status',
        visual: 'n2-linux-cups-perm',
        detail:
          'No Terminal Linux (Bash, usuário padrão), verifique se a fila está habilitada (idle/printing) ou pausada/desabilitada, além de conferir o endereço IPP/LPD/Socket configurado.',
        command: 'lpstat -p -d -v',
        commandId: 'linux-lpstat',
      },
      {
        title: 'Consultar documentos presos na fila afetada',
        detail:
          'No Terminal Linux (Bash, usuário padrão), liste os trabalhos pendentes identificando dono, ID e tamanho para distinguir um documento corrompido do usuário de trabalhos legítimos de outros colegas.',
        command: 'lpstat -o <nome-da-fila>',
        commandId: 'linux-lpstat-jobs',
        placeholderHint:
          '<nome-da-fila>: nome exato da fila exibido após printer na saída do comando lpstat -p -d -v.',
      },
      {
        title: 'Analisar erros recentes nos logs do CUPS',
        detail:
          'No Terminal Linux (Bash; pode exigir sudo ou grupo systemd-journal), consulte as últimas mensagens do serviço para detectar falha de filtro/PPD, autenticação rejeitada ou impressora inacessível na rede.',
        command: 'journalctl -u cups -n 30 --no-pager',
        commandId: 'linux-journalctl-cups',
      },
      {
        title: 'Liberar apenas o trabalho travado e reativar a fila',
        detail:
          'Com ciência do solicitante, cancele apenas o job específico com problema (cancel <id-do-trabalho>) e, se a fila tiver sido pausada automaticamente por erro anterior, reabilite-a com sudo cupsenable e sudo cupsaccept.',
      },
    ],
    validation: [
      'Comando lpstat -p <nome-da-fila> exibe a impressora habilitada e pronta (idle).',
      'Página de teste enviada pelo host Linux imprime completamente sem erro de filtro ou travamento.',
    ],
    rollback: [
      'Anotar URI e driver/PPD exibidos em lpstat -v antes de qualquer ajuste e nunca excluir filas compartilhadas sem autorização.',
      'Se o erro vier do servidor central de impressão ou exigir atualização de driver PPD corporativo, manter a configuração original e escalar ao N2/N3.',
    ],
    relatedFlows: ['linux_impressao', 'impressora', 'spooler'],
  },

  // =========================================================================
  // 7. SEGURANÇA E OPERAÇÕES (5)
  // =========================================================================
  {
    id: 'seg-triagem-phishing-malware',
    title: 'Triagem inicial de suspeita de phishing ou malware sem apagar evidências',
    specialty: 'Segurança e Operações',
    tier: 'N1',
    platform: 'Multiplataforma',
    estimatedMin: 15,
    privilege: 'Usuário padrão',
    risk: 'Alto (requer aprovação)',
    summary:
      'Conduz a contenção inicial diante de suspeita de phishing, anexo malicioso ou comportamento anômalo preservando evidências forenses para o SOC.',
    prerequisites: [
      'Contato direto com o usuário para apurar exatamente o que foi clicado, executado ou digitado.',
      'Canal de acionamento prioritário do SOC ou equipe de Segurança da Informação.',
      'Orientação imediata para não formatar nem desligar abruptamente a estação antes de avaliar a contenção.',
    ],
    steps: [
      {
        title: 'Coletar cronologia objetiva da interação suspeita',
        detail:
          'Registre horário exato, remetente/assunto do e-mail ou URL acessada, se houve download/execução de arquivo e se o usuário chegou a informar senha ou aprovar MFA.',
      },
      {
        title: 'Isolar a rede em suspeita de execução maliciosa ativa',
        visual: 'hw-rj45-leds',
        detail:
          'Havendo indício de execução de malware (telas anômalas, arquivos renomeados, processos desconhecidos), desconecte cabo/Wi-Fi ou solicite isolamento pelo EDR ao SOC mantendo a máquina ligada para preservar evidências em memória.',
      },
      {
        title: 'Preservar integralmente e-mails, arquivos e alertas',
        detail:
          'Não exclua o e-mail suspeito, histórico do navegador, arquivos baixados nem registros do antivírus; capture foto ou print nítido do alerta e mantenha a evidência intacta para análise forense.',
      },
      {
        title: 'Acionar contenção imediata de credenciais comprometidas',
        detail:
          'Se o usuário digitou credenciais corporativas ou aprovou MFA em página fraudulenta, acione imediatamente o fluxo autorizado de troca de senha e revogação de sessões ativas no Entra ID/AD.',
      },
      {
        title: 'Escalar ao SOC com dados completos e links desarmados',
        detail:
          'Registre incidente prioritário informando hostname, IP, usuário, timestamp, nome/caminho do arquivo, URL desarmada (ex.: hxxps://) e medidas de contenção já aplicadas.',
      },
    ],
    validation: [
      'Contenção aplicada conforme o cenário (rede isolada em execução suspeita e/ou sessões/senha revogadas em exposição de credencial).',
      'Equipe de Segurança/SOC confirmou recebimento do incidente com evidências preservadas e intactas.',
    ],
    rollback: [
      'Nunca reconectar à rede corporativa uma estação isolada por suspeita de malware sem liberação formal documentada pelo SOC.',
      'Caso o SOC confirme falso positivo após análise, restabelecer a conectividade e anexar o parecer oficial no chamado.',
    ],
    relatedFlows: ['n2_edr_conflito', 'login', 'n2_handoff_n3'],
  },
  {
    id: 'seg-protocolo-privacidade-presencial',
    title: 'Protocolo de privacidade, senhas e área de transferência em atendimento presencial',
    specialty: 'Segurança e Operações',
    tier: 'N1',
    platform: 'Multiplataforma',
    estimatedMin: 8,
    privilege: 'Usuário padrão',
    risk: 'Baixo',
    summary:
      'Estabelece práticas obrigatórias de sigilo, proteção de credenciais, conformidade LGPD e higienização da área de transferência em suportes presenciais ou remotos.',
    prerequisites: [
      'Confirmação da identidade do solicitante e do chamado correspondente ao atendimento.',
      'Consentimento explícito do usuário antes de assumir o controle físico ou remoto da estação.',
    ],
    steps: [
      {
        title: 'Proteger informações confidenciais visíveis em tela',
        detail:
          'Antes de iniciar os testes, peça ao usuário que minimize ou feche documentos sensíveis (RH, financeiro, jurídico ou dados pessoais) que não tenham relação com o problema.',
      },
      {
        title: 'Nunca solicitar nem digitar a senha pessoal do usuário',
        detail:
          'Sempre ceda o teclado ou o controle da sessão para que o próprio usuário digite sua senha e valide o MFA; jamais peça senhas por telefone, chat ou bilhete.',
      },
      {
        title: 'Proteger credenciais técnicas durante elevação UAC',
        detail:
          'Ao autenticar com conta administrativa do suporte, digite de forma reservada, recuse qualquer oferta de salvar senha em navegador/cofre e nunca compartilhe a credencial técnica.',
      },
      {
        title: 'Higienizar evidências e anotações do atendimento',
        detail:
          'Antes de registrar ou colar o resumo no sistema de chamados, revise o texto removendo senhas, tokens, chaves de recuperação de 48 dígitos, CPFs ou dados sensíveis desnecessários.',
      },
      {
        title: 'Encerrar sessões técnicas e limpar a área de transferência',
        detail:
          'Ao concluir o atendimento, feche portais administrativos e terminais elevados abertos, oriente bloquear a tela (Win + L) se o usuário sair da mesa e, no Windows, abra o PowerShell (usuário padrão) para limpar a área de transferência caso algum dado sensível tenha sido copiado.',
        command: 'Set-Clipboard -Value $null',
        commandId: 'set-clipboard-clear',
      },
    ],
    validation: [
      'Nenhuma aba administrativa, terminal elevado ou credencial técnica permanece aberta ou salva na estação do usuário.',
      'Área de transferência higienizada e registro do chamado sem senhas, tokens ou dados pessoais desnecessários.',
    ],
    rollback: [
      'Se alguma credencial administrativa for salva acidentalmente no navegador ou no Gerenciador de Credenciais do usuário, removê-la imediatamente e solicitar rotação preventiva da senha técnica se houver risco de exposição.',
      'Caso algum dado sensível tenha sido colado por engano no texto do chamado, acionar a gestão da ferramenta de ITSM para expurgo imediato.',
    ],
    relatedFlows: ['cofre', 'login', 'rdp'],
  },
  {
    id: 'seg-alerta-bitlocker-tpm',
    title: 'Tratamento seguro de alerta BitLocker / TPM sem risco de perda de dados',
    specialty: 'Segurança e Operações',
    tier: 'N2',
    platform: 'Windows',
    estimatedMin: 15,
    privilege: 'Admin de Domínio / M365',
    risk: 'Alto (requer aprovação)',
    summary:
      'Conduz o desbloqueio autenticado da tela de recuperação BitLocker e investiga o gatilho do disparo (BIOS, TPM, dock ou atualização) sem jamais limpar o TPM.',
    prerequisites: [
      'Validação rigorosa da identidade do solicitante segundo a política interna de segurança.',
      'ID da Chave de Recuperação (8 primeiros dígitos) exibido na tela azul do BitLocker.',
      'Acesso autorizado ao cofre de chaves (Entra ID, Intune ou Active Directory).',
      'Regra estrita de não limpar nem resetar o módulo TPM na BIOS.',
    ],
    steps: [
      {
        title: 'Validar identidade do solicitante e conferir o ID da Chave',
        detail:
          'Confirme quem solicita o desbloqueio por canal validado e obtenha o patrimônio/hostname junto com os 8 primeiros caracteres do ID da Chave exibido na tela.',
      },
      {
        title: 'Localizar a chave de 48 dígitos correspondente',
        visual: 'win-bitlocker',
        detail:
          'Consulte o objeto do dispositivo no Entra ID/Intune ou Active Directory garantindo correspondência exata do ID da Chave antes de repassar qualquer código.',
      },
      {
        title: 'Repassar a chave por canal seguro e acompanhar o desbloqueio',
        detail:
          'Forneça a chave apenas em canal autorizado durante o atendimento (nunca gravar a chave no corpo aberto do chamado nem em anotações físicas) e acompanhe a entrada no Windows.',
      },
      {
        title: 'Auditar status do BitLocker e identificar o gatilho do pedido',
        detail:
          'Após o logon, abra o Prompt de Comando (CMD) como Administrador e verifique o status de proteção e os protetores do volume C:, investigando se o disparo ocorreu por atualização de BIOS/firmware, alteração de ordem de boot ou dock conectada.',
        command: 'manage-bde -status C:',
        commandId: 'manage-bde',
      },
      {
        title: 'Confirmar estabilidade e rotação de chave conforme política',
        detail:
          'Verifique se a política de rotação automática de chave após recuperação está ativa (ou solicite rotação no Intune) e realize um reinício controlado para confirmar que a tela azul não retorna.',
      },
    ],
    validation: [
      'Volume C: desbloqueado com integridade total dos dados e Status da Proteção ativo.',
      'Equipamento reinicia normalmente até o logon corporativo sem pedir a chave novamente.',
    ],
    rollback: [
      'Nunca executar Clear TPM, desativar Secure Boot ou iniciar reinstalação do Windows sem confirmação prévia de backup e aprovação da Segurança.',
      'Se a chave não for encontrada no Entra ID/AD ou não bater com o ID exibido na tela, interromper ações locais e escalar imediatamente ao N3/Segurança com serial e ID completo.',
    ],
    relatedFlows: ['bitlocker', 'n2_winre_boot', 'n2_migracao_perfil'],
  },
  {
    id: 'seg-evidencias-conflito-edr-antivirus',
    title: 'Coleta de evidências em conflito legítimo com EDR/Antivírus',
    specialty: 'Segurança e Operações',
    tier: 'N2',
    platform: 'Windows',
    estimatedMin: 15,
    privilege: 'Administrador local',
    risk: 'Moderado',
    summary:
      'Coleta hash SHA-256, assinatura digital e eventos de detecção em bloqueios ou lentidão envolvendo software legítimo para avaliação do SOC, sem desativar o EDR.',
    prerequisites: [
      'Confirmação de que o aplicativo ou processo impactado é oficial e homologado pela empresa.',
      'Horário exato da ocorrência e texto/captura do alerta exibido ao usuário.',
      'Compromisso de não desabilitar proteção em tempo real nem criar exclusões locais sem aprovação do SOC.',
    ],
    steps: [
      {
        title: 'Registrar processo, caminho completo e comportamento observado',
        visual: 'win-taskmgr',
        detail:
          'Anote o executável exato, diretório completo, fornecedor do sistema corporativo e se o sintoma é bloqueio imediato, arquivo em quarentena ou consumo elevado de CPU/disco.',
      },
      {
        title: 'Calcular hash SHA-256 e validar assinatura digital do binário',
        detail:
          'No PowerShell (usuário padrão), extraia a impressão digital criptográfica e o certificado de assinatura do arquivo legítimo (quando acessível) para validação objetiva pela equipe de Segurança.',
        command:
          'Get-FileHash -Path "<caminho-do-arquivo>" -Algorithm SHA256; Get-AuthenticodeSignature -FilePath "<caminho-do-arquivo>" | Select-Object Status, SignerCertificate',
        commandId: 'get-filehash-signature',
        placeholderHint:
          '<caminho-do-arquivo>: caminho completo do executável ou DLL legítima identificado no passo anterior (substitua nas duas ocorrências mantendo as aspas).',
      },
      {
        title: 'Coletar histórico recente de detecções sem alterar políticas',
        visual: 'win-defender',
        detail:
          'Abra o PowerShell como Administrador (pode depender da política do Defender/EDR) e extraia os eventos de detecção do Microsoft Defender correlacionados ao horário do bloqueio.',
        command:
          'Get-MpThreatDetection | Select-Object -First 10 InitialDetectionTime, ProcessName, Resources, ActionSuccess',
        commandId: 'get-mpthreatdetection',
      },
      {
        title: 'Documentar impacto de desempenho quando não houver bloqueio explícito',
        detail:
          'Em conflitos de performance (ex.: ERP, backup ou compilação), registre o processo concorrente, tempo de duração e impacto de E/S no Monitor de Recursos.',
      },
      {
        title: 'Submeter pacote técnico completo ao SOC para análise de exceção',
        detail:
          'Encaminhe chamado à Segurança contendo hash SHA-256, assinatura, caminho completo, justificativa de negócio e quantidade de usuários afetados, aguardando ajuste centralizado e aprovado.',
      },
    ],
    validation: [
      'Pacote de evidências completo (hash, assinatura, evento de detecção e justificativa) entregue ao SOC sem redução da proteção local.',
      'Após política aprovada e aplicada centralmente pelo SOC, o aplicativo legítimo opera normalmente com o EDR ativo.',
    ],
    rollback: [
      'Como nenhuma proteção local é desativada neste procedimento, a postura de segurança do endpoint permanece preservada durante toda a triagem.',
      'Se o SOC negar a liberação por risco identificado, comunicar a decisão ao solicitante e orientar alternativa homologada.',
    ],
    relatedFlows: ['n2_edr_conflito', 'n2_eventviewer', 'n2_gargalo_io'],
  },
  {
    id: 'seg-protocolo-handoff-n1-n2-n3',
    title: 'Protocolo de escalonamento (handoff) estruturado N1 → N2 → N3',
    specialty: 'Segurança e Operações',
    tier: 'N1',
    platform: 'Multiplataforma',
    estimatedMin: 10,
    privilege: 'Usuário padrão',
    risk: 'Baixo',
    summary:
      'Padroniza a passagem de bastão entre níveis de suporte com escopo, ambiente, testes descartados e evidências limpas, eliminando retrabalho para a equipe especialista e o usuário.',
    prerequisites: [
      'Triagem do nível atual concluída até o limite real de acesso, ferramenta ou alçada.',
      'Evidências técnicas já conferidas e higienizadas (sem senhas ou dados sigilosos).',
      'Disponibilidade e melhor canal de contato do usuário confirmados.',
    ],
    steps: [
      {
        title: 'Registrar escopo, impacto e linha do tempo do incidente',
        detail:
          'Informe objetivamente quantos usuários ou setores são afetados, o impacto na operação, quando o sintoma começou e se o recurso funcionava anteriormente.',
      },
      {
        title: 'Identificar completamente o ambiente afetado',
        detail:
          'Preencha hostname/patrimônio, modelo do equipamento, sistema operacional, login/UPN do usuário, forma de conexão (cabo, Wi-Fi ou VPN) e IP observado.',
      },
      {
        title: 'Listar testes já executados e seus resultados reais',
        detail:
          'Descreva em tópicos curtos o que foi verificado e descartado, incluindo mensagens de erro literais, códigos numéricos, IDs de evento e horários exatos com fuso.',
      },
      {
        title: 'Anexar evidências limpas e explicitar o motivo do escalonamento',
        detail:
          'Inclua apenas capturas legíveis e recortes relevantes (saída de diagnóstico, NDR ou logs filtrados) deixando claro por que o caso exige o próximo nível (ex.: privilégio de servidor, console N3 ou regra de firewall).',
      },
      {
        title: 'Alinhar expectativa com o usuário e encaminhar à fila correta',
        detail:
          'Comunique ao solicitante que o caso seguirá com o histórico completo para a equipe especialista (sem prometer prazos fora do SLA) e direcione para o grupo solucionador correto.',
      },
    ],
    validation: [
      'Texto de handoff cobre os 5 blocos essenciais (Impacto, Ambiente, Testes feitos, Evidências e Motivo) de forma clara e objetiva.',
      'Equipe especialista consegue prosseguir com a investigação sem solicitar que o usuário repita a triagem básica.',
    ],
    rollback: [
      'Caso o chamado tenha sido enviado à fila errada ou falte uma evidência solicitada, complementar o mesmo protocolo em vez de abrir chamados duplicados.',
      'Se o sintoma mudar para incidente crítico/massivo após o encaminhamento, atualizar imediatamente a prioridade e notificar a coordenação de operações.',
    ],
    relatedFlows: ['n2_handoff_n3', 'n2_incidente_recorrente', 'n2_eventviewer'],
  },
  {
    id: 'redes-wifi-sinal-roaming',
    title: 'Diagnóstico de Wi-Fi corporativo instável, banda 5/6 GHz e roaming',
    specialty: 'Redes e Infraestrutura',
    tier: 'N1',
    platform: 'Windows',
    estimatedMin: 12,
    privilege: 'Usuário padrão',
    risk: 'Baixo',
    summary:
      'Mede sinal real, banda (2,4 vs. 5/6 GHz), BSSID e perda de pacotes no Wi-Fi corporativo para separar interferência/roaming (sticky client) de defeito no notebook ou na internet.',
    prerequisites: [
      'Notebook conectado ao SSID corporativo no local exato onde o usuário relata quedas ou lentidão.',
      'Conhecimento do gateway padrão da sub-rede ou autorização para testar em cabo Ethernet na mesma mesa.',
    ],
    steps: [
      {
        title: 'Ler BSSID, canal, tipo de rádio e percentual real de sinal',
        visual: 'cmd-wlan',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), anote SSID, BSSID (MAC do AP), Canal (1–13 = 2,4 GHz congestionado; 36+ = 5/6 GHz) e Sinal (%) — não confie apenas nos ícones visuais de barra do Windows.',
        command: 'netsh wlan show interfaces',
        commandId: 'netsh-wlan',
      },
      {
        title: 'Medir perda de pacotes e jitter até o gateway local',
        visual: 'cmd-ping',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), dispare 10 pacotes até o gateway padrão: picos acima de 50 ms ou perda acima de 1% já no primeiro salto local provam degradação no enlace sem fio antes da internet.',
        command: 'ping <gateway> -n 10',
        commandId: 'ping',
        placeholderHint:
          '<gateway>: use o IPv4 listado em Gateway Padrão na saída do comando ipconfig.',
      },
      {
        title: 'Validar comportamento de roaming ao trocar de sala',
        detail:
          'Se a queda ocorre ao circular pelo escritório, no Prompt de Comando (CMD, usuário padrão), rode netsh wlan show interfaces na sala A, caminhe até a sala B e rode novamente para ver se o BSSID trocou ou ficou preso a um AP distante (sticky client).',
        command: 'netsh wlan show interfaces',
        commandId: 'netsh-wlan',
      },
      {
        title: 'Comparar com outro equipamento ou cabo na mesma mesa',
        detail:
          'Compare o sinal e o ping com um segundo dispositivo autorizado no mesmo ponto (ou teste cabo Ethernet na estação). No PowerShell (usuário padrão), confira o adaptador ativo e o link negociado para isolar cobertura de AP de driver/placa Wi-Fi deste notebook.',
        command: 'Get-NetAdapter',
        commandId: 'get-netadapter',
      },
      {
        title: 'Conferir MAC aleatório e montar evidência para Redes',
        visual: 'win-wifi-mac',
        detail:
          'Se houver recusa ou quedas na reconexão, verifique se “Endereços de hardware aleatórios” está conforme a política da empresa e registre sala, BSSID, canal, sinal (%) e perda no chamado.',
      },
    ],
    validation: [
      'Notebook operando em 5/6 GHz com sinal > 65%, 0% de perda até o gateway e áudio/vídeo estáveis em chamadas.',
      'Caso seja falha de cobertura/AP, chamado entregue a Redes com BSSID, sala, canal, percentual de sinal e comparação entre dois aparelhos.',
    ],
    rollback: [
      'Procedimento de medição somente leitura — não remove perfis Wi-Fi corporativos entregues por GPO/Intune.',
      'Se precisar reconectar manualmente ao SSID corporativo, garanta acesso presencial ou canal alternativo.',
    ],
    relatedFlows: ['wifisinal', 'wifi_corporativo', 'instavel'],
  },
  {
    id: 'ad-pos-troca-senha-renovacao-grupos',
    title: 'Pós-troca de senha em home office/VPN e renovação de grupos (whoami)',
    specialty: 'Active Directory e Identidade',
    tier: 'N1',
    platform: 'Windows',
    estimatedMin: 10,
    privilege: 'Usuário padrão',
    risk: 'Baixo',
    summary:
      'Sincroniza o cache local de senha do Windows após alteração remota e atualiza o token Kerberos para refletir novas permissões de grupos do Active Directory.',
    prerequisites: [
      'Confirmação de que o usuário consegue autenticar com a senha nova no portal web ou que o grupo já foi incluído no AD.',
      'Acesso à rede interna corporativa ou cliente de VPN operacional.',
    ],
    steps: [
      {
        title: 'Entrar com a credencial em cache quando estiver fora da VPN',
        detail:
          'Em home office sem túnel pré-logon, o Windows ainda valida contra o hash da senha anterior: oriente o titular a destravar o PC com a senha antiga, conectar a VPN e aguardar alcance ao domínio.',
      },
      {
        title: 'Confirmar alcance a um Controlador de Domínio pela VPN/LAN',
        visual: 'n2-ad-kerberos',
        detail:
          'No Prompt de Comando (CMD, usuário padrão), antes de tentar atualizar a senha em cache ou renovar grupos, valide que a estação alcança de fato um DC ativo.',
        command: 'nltest /dsgetdc:<dominio>',
        commandId: 'nltest',
        placeholderHint:
          '<dominio>: informe o domínio interno da empresa (ex.: empresa.local), exibido em echo %USERDNSDOMAIN% ou em Sufixo DNS Primário no ipconfig /all.',
      },
      {
        title: 'Atualizar o cache local via bloqueio/desbloqueio (Win + L)',
        detail:
          'Com a VPN conectada, oriente o titular a bloquear a estação (Win + L) e desbloquear digitando a senha NOVA — isso atualiza o cache local do Windows sem reiniciar.',
      },
      {
        title: 'Auditar os grupos ativos no token da sessão atual',
        detail:
          'Para acessos recém-liberados em pastas ou sistemas, abra o Prompt de Comando (CMD) na sessão do usuário afetado (sem executar como outro Administrador) e confira se o novo grupo já consta no token; se não aparecer, oriente salvar os arquivos e fazer logoff/logon completo conectado à rede/VPN.',
        command: 'whoami /groups',
        commandId: 'whoami',
      },
      {
        title: 'Revisar credenciais salvas antigas para evitar bloqueios',
        visual: 'win-credman',
        detail:
          'No Prompt de Comando (CMD) na sessão do usuário afetado (sem executar como outro Administrador), liste entradas salvas no Cofre do Windows e remova com o titular qualquer credencial corporativa anterior à troca de senha (servidores SMB, RDP, proxy ou Office).',
        command: 'cmdkey /list',
        commandId: 'cmdkey',
      },
    ],
    validation: [
      'Windows aceita a senha nova no desbloqueio local e o novo grupo de segurança aparece listado em whoami /groups.',
      'Acesso às pastas SMB, VPN e aplicativos M365 funciona sem novos bloqueios de conta (Event ID 4740).',
    ],
    rollback: [
      'Se a estação não alcançar o DC pela VPN, manter o usuário na sessão atual e resolver primeiro a conectividade/DNS da VPN antes de fazer logoff.',
      'Se o grupo continuar ausente em whoami /groups após novo logon com DC acessível, escalonar a AD verificando replicação entre controladores de domínio.',
    ],
    relatedFlows: ['senhaexp', 'replicacao_dc', 'bloqueio_recorrente'],
  },
  {
    id: 'm365-outlook-classico-vs-novo',
    title: 'Alternância e recuperação entre Outlook Clássico e Novo Outlook',
    specialty: 'Microsoft 365 e Colaboração',
    tier: 'N1',
    platform: 'Windows',
    estimatedMin: 12,
    privilege: 'Usuário padrão',
    risk: 'Baixo',
    summary:
      'Isola sumiço de assinaturas/PSTs após troca acidental para o Novo Outlook e trata travamentos de suplementos COM ou estouro do arquivo .ost de 50 GB no Outlook Clássico.',
    prerequisites: [
      'Confirmar o padrão adotado pela TI (Outlook Clássico ou Novo Outlook) e se o usuário depende de suplementos COM ou arquivos .pst locais.',
      'Validar acesso normal da conta no Outlook Web (outlook.office.com) antes de alterar o cliente local.',
    ],
    steps: [
      {
        title: 'Identificar qual cliente está aberto (Clássico vs. Novo)',
        detail:
          'Confira o aplicativo no menu Iniciar. O Outlook clássico tem a guia Arquivo. O novo Outlook usa Configurações. A disponibilidade para alternar depende da versão e da política da organização.',
      },
      {
        title: 'Confirmar se a troca ocorreu por engano e validar assinaturas/PST',
        detail:
          'Se assinaturas, regras locais ou arquivos .pst sumiram logo após o visual mudar e a TI ainda usa o Clássico, abra Outlook (clássico) pelo menu Iniciar, se instalado e autorizado.',
      },
      {
        title: 'Isolar suplementos COM no Outlook Clássico com Modo Seguro',
        detail:
          'Caso o Outlook Clássico esteja travando ou lento, feche o processo OUTLOOK.EXE e, no Executar (Windows + R, usuário padrão), abra em Modo de Segurança para separar suplemento problemático de arquivo .ost corrompido.',
        command: 'outlook /safe',
        commandId: 'app-safe-mode',
      },
      {
        title: 'Checar espaço em C: e teto de 50 GB do arquivo .ost',
        detail:
          'No PowerShell (usuário padrão), confira o espaço livre em C: e verifique também o tamanho do arquivo .ost em %localappdata%\\Microsoft\\Outlook: acima de 45 GB, reduza a janela do Modo Cache (ex.: 6–12 meses) e desmarque “Baixar pastas compartilhadas”.',
        command: 'Get-Volume',
        commandId: 'get-volume',
      },
      {
        title: 'Validar SSO/OAuth2 em loops de senha persistentes',
        visual: 'cmd-net-dsreg',
        detail:
          'Se o problema for pedido contínuo de senha ou janela branca fechando, abra o Prompt de Comando (CMD) na sessão do usuário afetado (sem executar como outro Administrador) e valide o estado do Primary Refresh Token antes de recriar perfil.',
        command: 'dsregcmd /status',
        commandId: 'dsregcmd',
      },
    ],
    validation: [
      'Cliente padronizado pela TI abre em menos de 10 segundos com status “Conectado”, assinaturas e pastas esperadas disponíveis.',
      'Envio e recebimento de e-mail de teste concluídos e sincronizados com o Outlook Web.',
    ],
    rollback: [
      'Não excluir arquivos .pst nem remover o perfil MAPI antigo antes de confirmar que nenhum item local exclusivo (“Somente neste computador”) ficará órfão.',
      'Se o Novo Outlook estiver imposto por política do tenant e faltar recurso de negócio, abrir solicitação formal para Mensageria/M365.',
    ],
    relatedFlows: ['outlook_novo_classico', 'assinatura', 'caixa_compartilhada'],
  },
  {
    id: 'win-recuperacao-perfil-temporario',
    title: 'Recuperação segura de Perfil Temporário (C:\\Users\\TEMP) preservando dados',
    specialty: 'Windows e Sistema',
    tier: 'N1',
    platform: 'Windows',
    estimatedMin: 15,
    privilege: 'Administrador local',
    risk: 'Alto (requer aprovação)',
    summary:
      'Contém imediatamente a gravação em perfil temporário, protege arquivos criados durante a sessão TEMP, confirma integridade da pasta original e conduz a recuperação controlada.',
    prerequisites: [
      'Acesso à estação no momento em que o usuário relata “meus arquivos e ícones sumiram”.',
      'Regra rigorosa: NUNCA reiniciar o PC antes de copiar para fora o que o usuário salvou durante a sessão temporária.',
    ],
    steps: [
      {
        title: 'Confirmar se a sessão atual está carregada em C:\\Users\\TEMP',
        visual: 'win-temp-profile',
        detail:
          'No Prompt de Comando (CMD) na sessão do usuário afetado (sem executar como outro Administrador), execute o comando abaixo: se retornar C:\\Users\\TEMP (ou TEMP.<DOMINIO>), o Windows falhou ao carregar o perfil original e qualquer arquivo salvo agora será apagado no logoff.',
        command: 'echo %USERPROFILE%',
        commandId: 'echo-userprofile',
      },
      {
        title: 'Interromper salvamentos locais e resgatar arquivos novos da sessão TEMP',
        detail:
          'Peça ao usuário para parar de trabalhar na Área de Trabalho atual e copie imediatamente qualquer documento recém-criado/baixado em C:\\Users\\TEMP para o OneDrive Web ou pasta de rede autorizada.',
      },
      {
        title: 'Conferir integridade da pasta original em C:\\Users\\<usuario>',
        visual: 'win-explorer',
        detail:
          'Abra C:\\Users no Explorador de Arquivos e verifique se a pasta original do usuário e seus documentos seguem íntegros (tranquilizando o usuário de que nada foi apagado).',
      },
      {
        title: 'Coletar eventos do User Profile Service antes do reinício limpo',
        visual: 'win-eventvwr',
        detail:
          'No Executar (Windows + R, usuário padrão; pode exigir Administrador para logs restritos), abra o Visualizador de Eventos › Logs do Windows › Aplicativo e filtre por origem “User Profile Service” (IDs 1500, 1511, 1515) para registrar a causa exata do bloqueio do perfil.',
        command: 'eventvwr.msc',
        commandId: 'eventvwr-msc',
      },
      {
        title: 'Executar um único reinício limpo ou acionar N2 para ProfileList (.bak)',
        detail:
          'Com todos os itens de TEMP salvos, execute um reinício completo (evite Desligar com Inicialização Rápida) e revalide echo %USERPROFILE%; se voltar em TEMP, pare de reiniciar e escale ao N2 com os logs para reparar ProfileList (.bak) ou migrar com backup.',
      },
    ],
    validation: [
      'Após reinício ou reparo N2, echo %USERPROFILE% aponta para C:\\Users\\<usuario> (sem TEMP).',
      'Arquivos originais, atalhos e sincronização OneDrive do usuário restaurados sem perda de dados.',
    ],
    rollback: [
      'Jamais excluir a pasta original C:\\Users\\<usuario> nem apagar chaves em ProfileList sem backup completo validado da pasta do usuário.',
      'Se C:\\Users\\<usuario> exibir erro de leitura/E/S, interromper alterações imediatamente e tratar como risco de falha física de disco.',
    ],
    relatedFlows: ['perfiltemp', 'n2_migracao_perfil', 'disco'],
  },
  {
    id: 'hw-impressora-porta-wsd-tcpip-spooler',
    title: 'Correção de impressora Offline (porta WSD → TCP/IP) e Spooler',
    specialty: 'Hardware e Multi-fabricante',
    tier: 'N1',
    platform: 'Windows',
    estimatedMin: 12,
    privilege: 'Administrador local',
    risk: 'Moderado',
    riskNote:
      'Estação local: impacto controlado na fila do usuário; em servidor de impressão compartilhado, nunca altere ou reinicie Spooler sem janela aprovada.',
    summary:
      'Elimina quedas recorrentes de impressoras de rede presas em “Offline” substituindo descoberta WSD instável por porta Standard TCP/IP (ou fila oficial do servidor) e validando o Spooler local.',
    prerequisites: [
      'Confirmar que o painel físico da impressora está em “Pronta” (sem erro de papel/toner/fusor).',
      'Página de Configuração / Status de Rede impressa no painel físico mostrando IPv4 e MAC atuais.',
    ],
    steps: [
      {
        title: 'Auditar fila, status e porta configurada no Windows',
        visual: 'win-printer-queue',
        detail:
          'No PowerShell (usuário padrão), liste as filas instaladas e verifique se PortName começa com “WSD-” ou aponta para um IP antigo diferente da Página de Configuração física.',
        command: 'Get-Printer | Select-Object Name, PrinterStatus, PortName',
        commandId: 'get-printer',
      },
      {
        title: 'Confirmar alcance real da estação até o IP atual na porta 9100',
        visual: 'cmd-tnc',
        detail:
          'No PowerShell (usuário padrão), valide se o IP exibido na folha de status da impressora responde na porta TCP 9100 (RAW) ou 631 (IPP) e abre o painel Web (EWS) no navegador.',
        command: 'Test-NetConnection -ComputerName <ip-impressora> -Port 9100',
        commandId: 'test-netconnection-printer-9100',
        placeholderHint:
          '<ip-impressora>: use o endereço IPv4 impresso na Página de Configuração / Status de Rede física da impressora.',
      },
      {
        title: 'Conferir serviço Spooler local e modo Offline na fila',
        visual: 'win-services-spooler',
        detail:
          'No PowerShell (usuário padrão), valide se o serviço Spooler está Running e desmarque “Usar impressora offline” e “Pausar impressão” no menu da fila (cancelando apenas jobs travados do próprio usuário).',
        command: 'Get-Service Spooler',
        commandId: 'get-service',
      },
      {
        title: 'Migrar de WSD para fila oficial do servidor ou porta Standard TCP/IP',
        visual: 'win-print-prefs',
        detail:
          'Se a empresa usa servidor de impressão ou Pull Print (\\\\servidor\\fila), remova a fila WSD e mapeie a fila oficial. Em impressão direta autorizada, abra Configurações › Bluetooth e dispositivos › Impressoras e scanners › selecione a impressora › Propriedades da impressora › aba Portas › Adicionar Porta › Standard TCP/IP Port › Nova Porta, informe o IPv4 da Página de Configuração e selecione o driver universal do fabricante.',
      },
      {
        title: 'Solicitar reserva DHCP quando o IP muda após queda de energia',
        detail:
          'Se o equipamento mudou de IP porque estava em DHCP dinâmico sem reserva, encaminhe o MAC físico (da Página de Configuração) e modelo à equipe de Redes para fixar reserva DHCP.',
      },
    ],
    validation: [
      'Get-Printer exibe fila em status Normal usando porta IP_/TCP-IP ou servidor oficial (sem WSD).',
      'Página de teste do Windows e um documento do usuário saem limpos na bandeja.',
    ],
    rollback: [
      'Nunca reiniciar o Spooler de um servidor compartilhado nem limpar jobs de terceiros.',
      'Não trocar fila de servidor Pull Print/Follow-Me por IP direto sem autorização (burla bilhetagem e confidencialidade).',
    ],
    relatedFlows: ['impressora', 'impressora_fabricante', 'spooler'],
  },
  {
    id: 'linux-reparo-pacotes-apt-dnf',
    title: 'Diagnóstico e reparo seguro de pacotes Linux (apt / dnf)',
    specialty: 'Linux Corporativo',
    tier: 'N2',
    platform: 'Linux',
    estimatedMin: 15,
    privilege: 'Administrador local',
    risk: 'Moderado',
    summary:
      'Isola travas de lock em uso, erros de proxy/repositório e lotação de /boot ou /var antes de acionar qualquer comando de reparo em gerenciadores apt ou dnf.',
    prerequisites: [
      'Acesso ao terminal local ou SSH e mensagem literal de erro retornada pelo apt ou dnf.',
      'Regra estrita: nunca apagar arquivos de lock manualmente nem remover arquivos de /boot na força.',
    ],
    steps: [
      {
        title: 'Verificar se há atualização automática em andamento (lock legítimo)',
        detail:
          'Se o erro citar lock em /var/lib/dpkg/ ou dnf, aguarde 3–5 minutos. No Terminal Linux (Bash, usuário padrão), verifique a carga do sistema e se o PID citado ainda está em execução antes de intervir.',
        command: 'uptime',
        commandId: 'linux-free-uptime',
      },
      {
        title: 'Checar espaço livre nas partições /, /var e /boot',
        detail:
          'No Terminal Linux (Bash, usuário padrão), confirme se há espaço disponível em todas as partições críticas (especialmente /boot cheia por kernels antigos ou /var cheia por cache de pacotes) antes de retentar instalações.',
        command: 'df -h',
        commandId: 'linux-df',
      },
      {
        title: 'Validar DNS, VPN e conectividade de rede',
        visual: 'n2-linux-network',
        detail:
          'Antes de culpar o repositório, no Terminal Linux (Bash, usuário padrão), confira se o resolvedor DNS está íntegro e se o proxy corporativo está configurado nos arquivos do apt (/etc/apt/apt.conf.d/) ou dnf (/etc/dnf/dnf.conf).',
        command: 'resolvectl status',
        commandId: 'linux-resolvectl',
      },
      {
        title: 'Testar consulta de metadados sem instalar alterações',
        detail:
          'No Terminal Linux (Bash; pode exigir sudo conforme a política do repositório), rode a verificação de índices (dnf check-update em RHEL/Fedora ou sudo apt update em Ubuntu/Debian) anotando a URL exata de qualquer espelho/PPA com erro 403/404/407 ou GPG.',
        command: 'dnf check-update',
        commandId: 'linux-dnf-check-update',
      },
      {
        title: 'Acionar correção controlada ou escalonar com evidência completa',
        detail:
          'Em dpkg interrompido ou dependência quebrada (com espaço livre confirmado), execute o reparo nativo autorizado pelo N2 (sudo dpkg --configure -a, sudo apt --fix-broken install ou sudo dnf distro-sync em janela de manutenção); para repositórios corporativos ou chaves GPG expiradas, escale com a saída literal.',
      },
    ],
    validation: [
      'Consulta de índices (apt update / dnf check-update) finaliza com código 0 sem avisos de lock, proxy ou assinatura.',
      'Instalação ou atualização do pacote homologado concluída sem conflitos de dependência.',
    ],
    rollback: [
      'Não remover manualmente arquivos dentro de /var/lib/dpkg/, /var/lib/rpm/ ou /boot.',
      'Se a atualização afetar pacotes críticos ou kernel em máquina de produção, acionar N3 Linux antes de forçar remoção de dependências.',
    ],
    relatedFlows: ['linux_pacotes', 'linux_disco', 'linux_rede'],
  },
  {
    id: 'seg-validacao-identidade-reset-mfa',
    title: 'Validação de identidade e prevenção de engenharia social em reset de senha/MFA',
    specialty: 'Segurança e Operações',
    tier: 'N1',
    platform: 'Multiplataforma',
    estimatedMin: 8,
    privilege: 'Usuário padrão',
    risk: 'Alto (requer aprovação)',
    summary:
      'Garante verificação rigorosa de identidade antes de qualquer redefinição de senha, MFA ou chave de recuperação, bloqueando tentativas de engenharia social sob pressão de urgência.',
    prerequisites: [
      'Conhecimento da política interna de verificação de identidade (canais cadastrados no RH/diretório, vídeo com gestor ou token de aprovação).',
      'Regra inegociável: nenhum cargo executivo nem urgência dispensa a validação formal.',
    ],
    steps: [
      {
        title: 'Reconhecer sinais clássicos de engenharia social',
        detail:
          'Desconfie imediatamente de contato via número pessoal não cadastrado, senso de urgência extrema (“em 2 minutos antes da reunião”), pressão hierárquica ou pedido para enviar credencial por WhatsApp/SMS pessoal.',
      },
      {
        title: 'Não usar dados públicos como prova de identidade',
        detail:
          'Nome completo, cargo, departamento, nome do gestor ou de colegas são facilmente obtidos no LinkedIn/site e nunca validam o solicitante para reset de senha, MFA ou BitLocker.',
      },
      {
        title: 'Executar o retorno ativo (callback) por canal corporativo pré-cadastrado',
        detail:
          'Valide a identidade ligando de volta para o telefone corporativo registrado no cadastro oficial (RH/AD), por chamada de vídeo com conferência visual ou mediante aprovação formal do gestor direto conforme a norma interna.',
      },
      {
        title: 'Verificar se o titular possui método secundário antes de resetar MFA',
        detail:
          'Confirmada a identidade real, cheque antes se há aparelho antigo/método alternativo ativo; se o reset ou Temporary Access Pass (TAP) for necessário, entregue apenas pelo canal oficial e exija troca/cadastro imediato.',
      },
      {
        title: 'Registrar o atendimento sem expor segredos e reportar tentativas suspeitas',
        detail:
          'Documente no chamado o método de validação aplicado (sem gravar senhas ou códigos) e, diante de qualquer tentativa fraudulenta ou recusada, acione imediatamente Segurança da Informação / SOC com número de origem, horário e conta visada.',
      },
    ],
    validation: [
      'Identidade confirmada por canal independente oficial antes de qualquer alteração em credenciais ou MFA.',
      'Tentativas suspeitas reportadas ao SOC sem vazamento de informações sobre políticas internas ao chamador.',
    ],
    rollback: [
      'Se houver qualquer suspeita de reset efetuado indevidamente, acionar imediatamente o SOC/Identidade para revogar todas as sessões ativas (Revoke Sign-In Sessions), redefinir credenciais e auditar logs de login no Entra ID/AD.',
      'Caso o usuário legítimo não tenha acesso ao canal cadastrado, interromper o atendimento sem abrir exceção informal e acionar a validação presencial ou via gestor/RH prevista na política.',
    ],
    relatedFlows: ['mfa', 'acesso_condicional', 'bloqueio_recorrente'],
  },
]
