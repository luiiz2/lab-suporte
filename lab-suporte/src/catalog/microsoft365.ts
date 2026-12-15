import { q, result as r, type Flow } from '../model'

export const microsoft365Flows: Flow[] = [
  {
    id: 'exchange_ndr',
    title: 'E-mail devolvido (NDR) e fluxo Exchange Online',
    description:
      'Interpretação de códigos 5.1.1, 5.2.2 e 5.7.1, validação de SPF/DKIM/DMARC e retenção na Quarentena do Defender.',
    keywords:
      'ndr bounce devolvido exchange online 5.1.1 5.2.2 5.7.1 550 spf dkim dmarc quarentena defender message trace correio email',
    category: 9,
    icon: 'mail',
    tier: 'N2',
    platform: 'Nuvem/M365',
    specialty: 'microsoft-365',
    danger:
      'Nunca libere da Quarentena do Defender mensagens suspeitas de phishing, boletos alterados ou links não verificados sem análise de Segurança.',
    nodes: {
      start: q(
        'O motivo da devolução (NDR) é ligado ao destinatário (endereço ou caixa lotada) ou a bloqueio de segurança/fluxo?',
        [
          'Abra o relatório de falha na entrega (NDR) retornado ao remetente e localize o código aprimorado no formato 5.x.x (ex.: 550 5.1.1, 550 5.1.10, 552 5.2.2 ou 550 5.7.1).',
          'Anote também qual servidor gerou a rejeição (servidor da própria empresa/Exchange Online ou servidor do domínio de destino) e confira a grafia exata do endereço.',
        ],
        'O grupo do código 5.x.x separa imediatamente erros do destinatário (endereço/cota) de bloqueios de reputação, SPF/DKIM/DMARC ou quarentena.',
        [
          'Erro ligado ao destinatário (códigos 5.1.x ou 5.2.x).',
          'destino_cota',
        ],
        [
          'Bloqueio por política/segurança (5.7.x), atraso (4.x.x) ou sumiu sem NDR claro.',
          'bloqueio_seguranca',
        ],
        {
          visual: 'n2-m365-ndr',
          yesLabel: 'Destinatário (5.1.x / 5.2.x)',
          noLabel: 'Segurança / Fluxo (5.7.x / outro)',
          learn: {
            purpose:
              'Ler o código de status aprimorado (5.x.x) no corpo técnico do NDR antes de abrir investigação no Exchange Admin Center.',
            eliminates:
              'Quando o código é 5.1.1 ou 5.2.2, descarta falha de DNS, bloqueio antispam e incidente global no Exchange Online.',
            riskIfSkipped:
              'Escalar um erro simples de digitação ou caixa lotada para Engenharia de Mensageria, ou mexer em registros DNS sem necessidade.',
            beginnerTip:
              'Role até o bloco “Informações de diagnóstico para administradores” no fim do e-mail devolvido: o código 5.x.x e o nome do servidor que recusou sempre ficam lá.',
            beginnerTerms: ['DNS', 'FQDN'],
          },
          example: {
            normal: {
              label: 'NDR indicando erro de endereço ou cota',
              output:
                'Remote Server returned: 550 5.1.10 RESOLVER.ADR.RecipientNotFound\nou: 552 5.2.2 Mailbox full / Quota exceeded',
              cue: 'O código 5.1.x aponta endereço inexistente ou cache antigo, enquanto 5.2.2 indica cota esgotada na caixa de destino.',
            },
            abnormal: {
              label: 'NDR de segurança ou ausência de entrega sem código 5.1.1/5.2.2',
              output:
                '550 5.7.1 Service unavailable; client blocked / DMARC fail\n(ou mensagem desaparecida retida na Quarentena do Defender)',
              cue: 'Códigos 5.7.x ou bloqueio silencioso direcionam a análise para autenticação de domínio (SPF/DKIM/DMARC), reputação ou Quarentena.',
            },
            tip: 'Peça sempre o arquivo original do NDR (ou print da seção “Informações de diagnóstico”), pois o texto resumido do topo costuma omitir o servidor que barrou o e-mail.',
          },
        },
      ),
      destino_cota: q(
        'Qual é o código específico exibido no erro do destinatário?',
        [
          'Confira no bloco técnico do NDR se aparece 5.1.1 / 5.1.10 (RecipientNotFound / User unknown) ou 5.2.2 (Mailbox full / Quota exceeded).',
          'Caso seja 5.1.1 em destinatário interno que existe, observe se o remetente clicou na sugestão antiga do autocompletar (cache NK2 / endereço X500 legado).',
        ],
        'Erro 5.1.1 exige revisar o endereço, alias SMTP ou cache de autocompletar; já o 5.2.2 exige liberar espaço, esvaziar Itens Excluídos/Recuperáveis ou habilitar Arquivo Morto Online.',
        ['É código 5.1.1 / 5.1.10 (endereço não encontrado ou cache legado).', 'ndr_511'],
        ['É código 5.2.2 (caixa de correio do destinatário atingiu o limite de cota).', 'ndr_522'],
        {
          visual: 'n2-m365-ndr',
          yesLabel: '5.1.1 (inexistente)',
          noLabel: '5.2.2 (caixa lotada)',
          learn: {
            purpose:
              'Distinguir falha de resolução de destinatário (5.1.1) de estouro de cota de armazenamento da caixa postal (5.2.2).',
            eliminates:
              'Evita tentar aumentar cota para um endereço digitado errado ou pedir redigitação de e-mail para uma caixa que realmente está cheia.',
            riskIfSkipped:
              'Aplicar correção na ponta errada e manter o remetente bloqueado mesmo após reenviar a mensagem.',
            beginnerTip:
              'Mesmo que o nome da pessoa apareça certo no campo “Para”, uma entrada velha do autocompletar pode guardar um endereço X500 antigo de antes de uma migração.',
            beginnerTerms: ['DNS'],
          },
          example: {
            normal: {
              label: 'Devolução por destinatário inexistente (5.1.1)',
              output:
                '550 5.1.1 User unknown\nou: 550 5.1.10 RESOLVER.ADR.RecipientNotFound (IMCEAEX-_o=ExchangeLabs...)',
              cue: 'Referência a RecipientNotFound ou IMCEAEX confirma endereço errado, conta desligada ou cache de autocompletar desatualizado.',
            },
            abnormal: {
              label: 'Devolução por caixa de correio lotada (5.2.2)',
              output:
                '552 5.2.2 <usuario@empresa.com>: Mailbox is full / Storage quota exceeded',
              cue: 'O código 5.2.2 comprova que a conta existe e aceitou o roteamento, mas não possui espaço disponível para receber novas mensagens.',
            },
            tip: 'Em devoluções com “IMCEAEX” para colegas internos, apagar a sugestão clicando no X do autocompletar e digitar o e-mail novamente quase sempre resolve na hora.',
          },
        },
      ),
      bloqueio_seguranca: q(
        'O NDR aponta código 5.7.1 / 5.7.x (bloqueio por política, reputação ou falha de SPF/DKIM/DMARC)?',
        [
          'Verifique no NDR menções como “5.7.1”, “5.7.26”, “SPF”, “DKIM”, “DMARC”, “blocked using”, “access denied” ou “restricted sender”.',
          'Quando o bloqueio envolver entrega externa do seu domínio, consulte os registros TXT (SPF e DMARC) usando Resolve-DnsName para confirmar publicação e sintaxe.',
        ],
        'Diferenciar rejeição explícita de autenticação/reputação (5.7.x) de retenção na Quarentena do Defender ou regra de transporte define se a ação ocorre no DNS/Exchange ou no portal de Segurança.',
        [
          'Sim, há código 5.7.1 / 5.7.x citando SPF, DKIM, DMARC, lista de bloqueio ou política.',
          'ndr_571_auth',
        ],
        [
          'Não há 5.7.x claro; a mensagem foi para Quarentena, está atrasada (4.x.x) ou não chegou sem NDR.',
          'quarentena_fluxo',
        ],
        {
          command: 'Resolve-DnsName -Name empresa.com.br -Type TXT',
          visual: 'cmd-nslookup',
          yesLabel: 'Erro 5.7.1 / SPF-DKIM-DMARC',
          noLabel: 'Quarentena / sem NDR claro',
          learn: {
            purpose:
              'Separar falhas de autenticação de domínio e reputação (5.7.x) de mensagens retidas internamente na Quarentena ou paradas no fluxo do Exchange Online.',
            eliminates:
              'Quando o NDR traz 5.7.1 com motivo de SPF/DMARC, elimina investigação de cliente Outlook local; sem NDR, aponta para Rastreamento de Mensagens (Message Trace) e Defender.',
            riskIfSkipped:
              'Limpar cache do Outlook ou recriar perfil local enquanto o domínio falha em SPF/DMARC ou o e-mail aguarda revisão na Quarentena.',
            beginnerTip:
              'SPF diz quais servidores podem enviar pelo domínio, DKIM assina digitalmente o e-mail e DMARC define o que o destinatário faz se SPF/DKIM falharem.',
            beginnerTerms: ['DNS', 'FQDN'],
          },
          example: {
            normal: {
              label: 'Registros SPF/DMARC publicados sem rejeição 5.7.x',
              output:
                'empresa.com.br  TXT  "v=spf1 include:spf.protection.outlook.com -all"\n(Sem NDR 5.7.x; e-mail aparece como Quarantined no Message Trace)',
              cue: 'Com SPF alinhado e ausência de erro 5.7.x, o ponto de retenção costuma ser a Quarentena do Defender ou uma regra de fluxo de mensagens.',
            },
            abnormal: {
              label: 'Rejeição 5.7.1 / 5.7.26 por falha de autenticação ou bloqueio',
              output:
                '550 5.7.26 This mail has been blocked because the sender is unauthenticated (SPF/DKIM/DMARC fail)\nou: 550 5.7.1 Unfortunately, messages from [IP] weren\'t sent',
              cue: 'O servidor receptor recusou explicitamente a mensagem por ausência de alinhamento SPF/DKIM/DMARC, excesso de lookups DNS ou lista de bloqueio.',
            },
            tip: 'Para consultar DMARC especificamente no PowerShell, rode Resolve-DnsName -Name _dmarc.dominio.com.br -Type TXT e observe se a política está em p=none, p=quarantine ou p=reject.',
          },
        },
      ),
      ndr_511: r(
        'Destinatário inexistente, erro de digitação ou cache de autocompletar (5.1.1)',
        'O servidor de destino não encontrou a caixa postal informada porque o endereço foi digitado errado, a conta foi removida/renomeada ou o Outlook usou uma entrada antiga de autocompletar (X500/IMCEAEX).',
        [
          'Compare letra por letra o endereço de destino no NDR com o cadastro oficial (lista global de endereços/GAL ou contato confirmado com o destinatário).',
          'No Outlook, ao digitar o endereço no campo “Para”, clique no “X” ao lado da sugestão antiga para apagar o cache de autocompletar e selecione o contato novamente na lista de endereços.',
          'Se for destinatário interno recém-migrado ou renomeado exibindo “IMCEAEX” no NDR, verifique no Exchange Admin Center se o alias SMTP e o endereço proxy X500 legado estão cadastrados na caixa.',
          'Reenvie uma mensagem curta de teste confirmando o domínio correto após o `@`.',
        ],
        'Envie um e-mail de teste para o endereço corrigido e confirme entrega sem retorno de NDR (ou status Delivered no Message Trace).',
        'Se o endereço externo estiver confirmado pelo destinatário e continuar retornando 5.1.1, encaminhe ao administrador de Mensageria levando o NDR completo e o cabeçalho da mensagem.',
        { visual: 'n2-m365-ndr' },
      ),
      ndr_522: r(
        'Caixa de correio lotada ou limite de cota excedido (5.2.2)',
        'A caixa do destinatário atingiu a cota máxima de armazenamento (ou a pasta de Itens Recuperáveis encheu por retenção/litigation hold), impedindo novas entregas.',
        [
          'Confirme no NDR se a caixa lotada é de um usuário interno ou de um destinatário externo (se for externo, apenas o administrador/titular do outro domínio pode liberar espaço).',
          'Em caixa interna, peça ao titular para abrir Outlook Web › Configurações › Conta › Armazenamento e identificar pastas com maior volume (especialmente Itens Excluídos e Itens Enviados com anexos grandes).',
          'Verifique se o usuário possui licença compatível com Arquivo Morto Online (In-Place Archive) ou cota de 100 GB (Plan 2) e se a pasta Itens Recuperáveis está bloqueada por retenção.',
          'Após liberar espaço (ou habilitar arquivamento e rodar o assistente de pasta gerenciada no Exchange Online), peça ao remetente para reenviar o e-mail.',
        ],
        'Confirme queda do uso abaixo de 90% em Armazenamento do Outlook Web e valide o recebimento de um e-mail de teste.',
        'Se o usuário esvaziou a lixeira mas o uso continua próximo de 100%, escale ao N2/Mensageria para auditar Itens Recuperáveis, políticas de retenção (MRM) e licença de arquivamento.',
        { visual: 'n2-m365-ndr' },
      ),
      ndr_571_auth: r(
        'Bloqueio de segurança 5.7.1 — SPF, DKIM, DMARC ou política de envio',
        'O servidor receptor ou o próprio Exchange Online barrou a mensagem por falha na autenticação do domínio remetente (SPF/DKIM/DMARC), política de encaminhamento automático, lista de bloqueio ou conta sinalizada por spam.',
        [
          'Leia o subcódigo e o texto do NDR: identifique se a recusa veio do Exchange Online (ex.: usuário bloqueado em Usuários Restritos do Defender) ou do domínio externo (falha de SPF/DKIM/DMARC ou IP bloqueado).',
          'Consulte os registros TXT do domínio com `Resolve-DnsName` (SPF no domínio raiz e `_dmarc.<dominio>` para DMARC) verificando se há `include:spf.protection.outlook.com`, menos de 10 lookups DNS e se o DKIM está habilitado no portal do Microsoft Defender.',
          'Se o erro ocorrer em envio automático por regra de redirecionamento externo, confirme a política de encaminhamento de saída no Defender (Anti-spam outbound policy), pois o Microsoft 365 bloqueia auto-forward externo por padrão.',
          'Caso a conta interna tenha aparecido em “Usuários restritos” por suspeita de disparo em massa, trate primeiro como possível comprometimento de credencial (reset de senha, revogação de sessões e revisão de regras de entrada) antes de desbloquear.',
        ],
        'Após corrigir SPF/DKIM/DMARC ou política, envie um e-mail de teste para um destino externo autorizado e valide nos cabeçalhos `Authentication-Results` status `spf=pass`, `dkim=pass` e `dmarc=pass`.',
        'Encaminhe para Mensageria/Segurança com o NDR completo, o resultado do `Resolve-DnsName`, o ID da mensagem e o cabeçalho (`Authentication-Results`) para ajuste de DNS ou políticas no Defender.',
        {
          command: 'Resolve-DnsName -Name empresa.com.br -Type TXT',
          visual: 'cmd-nslookup',
          danger:
            'Se uma conta interna foi restringida por envio de spam (5.7.708 / Usuários Restritos), não libere o envio antes de validar se houve invasão de conta ou criação de regras maliciosas.',
        },
      ),
      quarentena_fluxo: r(
        'Retenção na Quarentena do Defender, regra de transporte ou atraso no fluxo',
        'A mensagem foi filtrada por antispam/antimalware para a Quarentena do Microsoft Defender, interceptada por regra de fluxo do Exchange ou sofreu atraso temporário (4.x.x) sem gerar devolução imediata.',
        [
          'Execute um Rastreamento de Mensagens (Message Trace) no Exchange Admin Center informando remetente, destinatário e janela de horário para confirmar o status real (`Delivered`, `Quarantined`, `Failed` ou `Pending`).',
          'Se o status for `Quarantined`, acesse o portal Microsoft Defender › Revisão › Quarentena, inspecione o motivo do bloqueio (spam, spoofing, anexo ou phishing) e visualize o cabeçalho antes de qualquer liberação.',
          'Se constar `Delivered`, peça ao usuário para checar a pasta Lixo Eletrônico, Caixa de Entrada “Outros” e regras de caixa de entrada que possam ter movido ou arquivado o e-mail.',
          'Se houver erro temporário `4.x.x` (greylisting ou servidor de destino indisponível), monitore o retentativa automática do Exchange Online e confirme conectividade do conector/relay se for ambiente híbrido.',
        ],
        'Valide no Message Trace o status final `Delivered` e confirme com o destinatário o recebimento na Caixa de Entrada.',
        'Escalone para Segurança/Mensageria levando o Message ID, horário UTC, remetente, destinatário e o motivo exibido no Message Trace ou na Quarentena.',
        {
          visual: 'win-defender',
          danger:
            'Jamais libere itens marcados como High Confidence Phish ou Malware na Quarentena sem validação formal da equipe de Segurança da Informação.',
        },
      ),
    },
  },
  {
    id: 'caixa_compartilhada',
    title: 'Caixa compartilhada ou calendário delegado não sincroniza',
    description:
      'Validação prévia no Outlook Web, diferença entre automapping e adição manual e limite de OST em modo cache.',
    keywords:
      'caixa compartilhada shared mailbox calendario delegado automapping full access send as ost cache outlook web owa sincronizacao',
    category: 9,
    icon: 'mail',
    tier: 'N1',
    platform: 'Nuvem/M365',
    specialty: 'microsoft-365',
    nodes: {
      start: q(
        'Pelo Outlook Web (outlook.office.com), a caixa compartilhada ou o calendário delegado abre e mostra os itens atualizados?',
        [
          'Peça ao titular para abrir outlook.office.com no navegador, clicar na foto/avatar no canto superior direito › “Abrir outra caixa de correio” e digitar o endereço da caixa compartilhada (ou conferir o calendário delegado na aba Calendário).',
          'Observe se os e-mails novos, compromissos recentes e permissões de resposta aparecem normalmente direto na nuvem.',
        ],
        'Testar primeiro no Outlook Web separa na hora um problema de permissão/propagação no Exchange Online de um travamento local no perfil ou arquivo OST do Outlook instalado.',
        [
          'Sim, no Outlook Web a caixa compartilhada ou agenda abre e está totalmente atualizada.',
          'automap',
        ],
        [
          'Não, no Outlook Web aparece erro de acesso, caixa não encontrada ou dados desatualizados.',
          'permissao_web',
        ],
        {
          visual: 'win-outlook-office',
          learn: {
            purpose:
              'Validar diretamente na nuvem (Outlook Web) se a permissão está ativa e se os dados mais recentes existem no servidor antes de mexer no Outlook desktop.',
            eliminates:
              'Se funciona no Outlook Web, elimina erro de permissão no Exchange Online e foca o reparo no automapping, cache de pastas compartilhadas ou arquivo OST local.',
            riskIfSkipped:
              'Recriar perfil do Outlook ou rebaixar gigabytes de OST à toa quando o usuário na verdade perdeu a permissão Full Access ou de delegação.',
            beginnerTip:
              'O Outlook Web lê direto do Exchange Online sem cache OST; por isso ele é sempre a referência oficial para saber se o problema está na nuvem ou no computador.',
            beginnerTerms: ['Entra ID'],
          },
          example: {
            normal: {
              label: 'Caixa compartilhada atualizada no Outlook Web',
              output:
                'outlook.office.com › Abrir outra caixa de correio › financeiro@empresa.com\nCaixa de Entrada: e-mails de hoje visíveis e atualizados',
              cue: 'A exibição correta na nuvem prova que a permissão está ativa e direciona o atendimento para automapping ou cache local do Outlook desktop.',
            },
            abnormal: {
              label: 'Acesso negado ou recurso ausente no Outlook Web',
              output:
                'Something went wrong — You don\'t have permission to access this mailbox\n(ou calendário delegado exibe apenas “Ocupado” sem detalhes)',
              cue: 'O bloqueio direto na web comprova falta de permissão, escopo reduzido de delegação ou propagação ainda pendente no Exchange Online.',
            },
            tip: 'Em caixas compartilhadas no Outlook Web, clique com o botão direito em “Pastas” › “Adicionar pasta ou caixa de correio compartilhada” para fixá-la na barra lateral do navegador como contorno imediato.',
          },
        },
      ),
      automap: q(
        'A caixa compartilhada já aparece automaticamente na barra lateral do Outlook Clássico (automapping), mas não atualiza ou trava ao abrir pastas?',
        [
          'Olhe a lista de pastas à esquerda no Outlook Clássico: caixas trazidas por automapping aparecem logo abaixo da caixa principal do usuário.',
          'Verifique se a caixa já está visível ali (porém parada sem baixar e-mails novos ou exibindo erro de conjunto de pastas) ou se ela simplesmente não aparece na lista.',
        ],
        'Quando a caixa já aparece por automapping mas não sincroniza, o gargalo costuma ser o cache de pastas compartilhadas inchando o arquivo OST; quando nem aparece, o automapping está desligado ou requer adição manual.',
        [
          'Sim, ela aparece na barra lateral, mas fica travada, desatualizada ou dá erro de cache/OST.',
          'ost_cache_compartilhada',
        ],
        [
          'Não, a caixa compartilhada nem aparece na barra lateral do Outlook desktop.',
          'adicao_manual_perfil',
        ],
        {
          visual: 'win-outlook-office',
          learn: {
            purpose:
              'Identificar se a caixa compartilhada já foi mapeada pelo recurso Automapping do Exchange ou se está ausente do perfil local do Outlook.',
            eliminates:
              'Evita duplicar a mesma caixa adicionando-a manualmente quando ela já veio via automapping (o que causa conflitos e erros de sincronização).',
            riskIfSkipped:
              'Adicionar manualmente uma caixa já automapeada gera duas cópias na barra lateral e corrompe rapidamente o arquivo OST local.',
            beginnerTip:
              'Permissões concedidas via grupo de segurança no Exchange Online não disparam automapping automático — nesses casos a caixa precisa ser adicionada manualmente no Outlook.',
            beginnerTerms: ['SSD'],
          },
          example: {
            normal: {
              label: 'Caixa visível via automapping porém sem sincronizar',
              output:
                'Barra lateral do Outlook Clássico:\n  ▸ joao@empresa.com\n  ▸ suporte@empresa.com (última atualização: há 3 dias / erro de pasta)',
              cue: 'A presença na barra lateral indica automapping ativo com gargalo no modo cache de pastas compartilhadas ou limite de tamanho do OST.',
            },
            abnormal: {
              label: 'Caixa ausente da barra lateral mesmo funcionando na web',
              output:
                'Barra lateral do Outlook Clássico:\n  ▸ joao@empresa.com\n  (caixa suporte@empresa.com não aparece listada)',
              cue: 'A ausência total no desktop aponta automapping desabilitado, permissão herdada por grupo de segurança ou necessidade de adição manual.',
            },
            tip: 'Nunca adicione uma caixa compartilhada como “Nova Conta” pedindo senha própria — caixas compartilhadas não têm login direto e entram como caixa adicional dentro da conta do usuário.',
          },
        },
      ),
      permissao_web: q(
        'A permissão na caixa compartilhada (Full Access/Send As) ou no calendário delegado foi concedida há menos de 60 minutos?',
        [
          'Confirme com o solicitante ou no chamado de acessos o horário exato em que a TI ou o proprietário da agenda liberou a permissão.',
          'Verifique se o titular já encerrou a sessão e abriu novamente o Outlook Web em uma janela anônima para renovar o token.',
        ],
        'Alterações de permissão no Exchange Online e replicação entre grupos do Entra ID podem levar até 60 minutos para refletir no Outlook Web e ainda mais no cliente desktop.',
        ['Sim, a permissão foi concedida há menos de 60 minutos.', 'propagacao_exchange'],
        [
          'Não, a permissão já existia antes ou foi liberada há mais de 1 hora e continua negada.',
          'permissao_ausente',
        ],
        {
          visual: 'win-outlook-office',
          learn: {
            purpose:
              'Verificar se a falha de acesso na nuvem se deve apenas à janela normal de propagação de permissões do Exchange Online.',
            eliminates:
              'Evita reabrir chamados de acesso ou remover e readicionar permissões no meio da replicação, o que reinicia o prazo de espera.',
            riskIfSkipped:
              'Escalar falsos incidentes para o N2 de Mensageria enquanto a permissão recém-atribuída ainda está propagando nos servidores da Microsoft.',
            beginnerTip:
              'Testar em aba anônima após 30 a 60 minutos força um token limpo do Entra ID e confirma rapidamente se a permissão já entrou em vigor.',
            beginnerTerms: ['Entra ID', 'Active Directory (AD)'],
          },
          example: {
            normal: {
              label: 'Liberação recente dentro da janela de replicação',
              output:
                'Chamado de acesso concluído há 15 min (Full Access + Send As)\nOutlook Web ainda retorna erro de permissão na sessão antiga',
              cue: 'Dentro da janela de até 60 minutos, aguardar a propagação e renovar a sessão evita retrabalho desnecessário no Exchange.',
            },
            abnormal: {
              label: 'Acesso negado persistente após janela de propagação',
              output:
                'Permissão solicitada ontem ou usuário relata que funcionava antes e parou hoje\nOutlook Web em janela anônima segue negando acesso',
              cue: 'Após 60 minutos sem efeito (ou perda súbita de acesso antigo), a permissão está ausente, incompleta ou foi revogada.',
            },
            tip: 'Para calendários delegados, pergunte também se o usuário precisa apenas ver detalhes (Revisor) ou criar/editar reuniões em nome do gestor (Editor/Delegado).',
          },
        },
      ),
      ost_cache_compartilhada: r(
        'Cache de pastas compartilhadas saturado ou limite de OST no Outlook Clássico',
        'No Outlook Clássico, o recurso “Baixar pastas compartilhadas” grava todas as caixas delegadas dentro do mesmo arquivo .ost da conta principal; quando esse arquivo se aproxima de 50 GB ou o disco C: enche, a sincronização trava.',
        [
          'Confira o espaço livre em `C:` com `Get-Volume` e verifique o tamanho atual do arquivo `.ost` em `%localappdata%\\Microsoft\\Outlook` (próximo de 45–50 GB já causa travamentos graves).',
          'No Outlook Clássico, vá em Arquivo › Configurações de Conta › Configurações de Conta › dê dois cliques na conta corporativa › Mais Configurações › aba Avançado.',
          'Desmarque a opção **Baixar pastas compartilhadas** (as caixas compartilhadas passam a ler online direto do servidor sem encher o OST) e mantenha **Ativar aprimoramentos de calendário compartilhado** marcado para agendas delegadas.',
          'Clique em OK, feche completamente o Outlook, aguarde 15 segundos e reabra o aplicativo para validar a sincronização.',
        ],
        'Abra a caixa compartilhada e o calendário delegado no Outlook Clássico e confirme que os itens de hoje coincidem com o Outlook Web.',
        'Se o arquivo OST continuar corrompido ou a caixa compartilhada for muito pesada mesmo online, encaminhe ao N2 para desabilitar o automapping via PowerShell do Exchange e adicionar via método otimizado.',
        { command: 'Get-Volume', visual: 'win-outlook-office' },
      ),
      adicao_manual_perfil: r(
        'Automapping desabilitado ou caixa ausente no perfil — adição manual',
        'Quando a permissão foi concedida via grupo de segurança ou com `-AutoMapping $false`, a caixa compartilhada funciona no Outlook Web mas não aparece automaticamente no desktop.',
        [
          'No **Outlook Clássico**, acesse Arquivo › Configurações de Conta › Configurações de Conta › selecione a conta corporativa › Alterar › Mais Configurações › aba **Avançado**.',
          'Clique em **Adicionar**, digite o endereço completo da caixa compartilhada (ex.: `atendimento@empresa.com`), confirme em OK e reinicie o Outlook.',
          'No **Novo Outlook**, clique com o botão direito sobre o nome da conta na barra lateral › **Adicionar pasta ou caixa de correio compartilhada**, informe o endereço e clique em Adicionar.',
          'Para **calendário delegado**, vá à aba Calendário › **Adicionar calendário** › Do diretório, selecione o proprietário da agenda e marque a caixinha dela na barra lateral.',
        ],
        'Reabra o Outlook e confirme que a caixa compartilhada ou o calendário aparece listado, carrega mensagens/eventos recentes e permite enviar conforme a permissão.',
        'Se o Outlook acusar erro ao expandir as pastas após a adição manual, anote a mensagem exata e acione o N2 de Mensageria para validar o tipo de permissão (Full Access/Folder Visible) no Exchange Online.',
        { visual: 'win-outlook-office' },
      ),
      propagacao_exchange: r(
        'Aguardar propagação de permissões no Exchange Online',
        'Permissões de Full Access, Send As, Send on Behalf e delegação de calendário levam em média 15 a 60 minutos para replicar entre os servidores do Microsoft 365.',
        [
          'Informe ao usuário que a permissão ainda está dentro da janela normal de replicação do Exchange Online (até 60 minutos após a atribuição).',
          'Evite remover e reaplicar a permissão durante esse intervalo, pois isso reinicia o ciclo de propagação.',
          'Após o prazo, peça ao titular para testar primeiro em uma janela anônima (`Ctrl + Shift + N`) no `outlook.office.com` para obter um token atualizado.',
          'Depois que abrir no Outlook Web, feche e reabra o Outlook desktop para disparar o Autodiscover e atualizar o perfil.',
        ],
        'Após 60 minutos, confirme acesso à caixa compartilhada no Outlook Web em janela anônima e depois no aplicativo desktop.',
        'Se passar de 60 minutos e o Outlook Web continuar negando acesso, acione o N2 de Mensageria com o UPN do usuário, o endereço da caixa compartilhada e o print do erro.',
        { visual: 'win-outlook-office' },
      ),
      permissao_ausente: r(
        'Permissão ausente, incompleta ou revogada na caixa compartilhada / calendário',
        'O usuário não possui delegação válida no Exchange Online, foi removido do grupo de acesso ou tem nível insuficiente (ex.: possui apenas leitura na caixa, mas tenta enviar como Send As ou editar reuniões).',
        [
          'Confirme com o usuário qual ação falha exatamente: abrir a caixa (`Full Access`), enviar em nome (`Send As` / `Send on Behalf`) ou editar eventos no calendário (nível `Editor` ou `Delegado`).',
          'Valide se o titular está logado na conta corporativa correta no Outlook Web (evite contas antigas ou secundárias abertas no mesmo navegador).',
          'Para calendário pessoal de um colega/gestor, oriente que o próprio proprietário confira em Calendário › Compartilhar e permissões o nível concedido ao usuário.',
          'Para caixas compartilhadas corporativas, registre o e-mail exato da caixa, o e-mail do solicitante e o gestor aprovador para abertura/revisão do chamado de acessos.',
        ],
        'Após a concessão/correção da permissão e janela de replicação, valide o acesso primeiro no Outlook Web e depois no Outlook desktop.',
        'Encaminhe à equipe de Acessos/Mensageria informando o endereço da caixa compartilhada ou agenda, o e-mail do usuário, o nível necessário (`Full Access`, `Send As`, `Editor`) e a aprovação do gestor.',
        { visual: 'win-outlook-office' },
      ),
    },
  },
  {
    id: 'outlook_novo_classico',
    title: 'Novo Outlook vs. Outlook Clássico: perfil, OST e suplementos',
    description:
      'Identificação da versão instalada, teste em Modo de Segurança (/safe), limite de OST e autenticação moderna OAuth2.',
    keywords:
      'novo outlook new outlook classico classic perfil ost 50gb suplemento add-in safe oauth2 autenticacao moderna travando mapi',
    category: 9,
    icon: 'appwindow',
    tier: 'N1',
    platform: 'Nuvem/M365',
    specialty: 'microsoft-365',
    nodes: {
      start: q(
        'O usuário está usando o Outlook Clássico (menu “Arquivo” no topo esquerdo e cache .ost local)?',
        [
          'Observe o canto superior esquerdo e direito da janela: o **Outlook Clássico** possui a aba **Arquivo** no topo esquerdo e roda pelo executável `OUTLOOK.EXE` com perfil MAPI e arquivo `.ost`.',
          'Já o **Novo Outlook** (ícone com selo “New” ou chave ligada no canto superior direito) não tem menu Arquivo tradicional, usa interface web baseada em WebView2 e não trabalha com `.ost` nem suplementos COM legados.',
        ],
        'Os procedimentos de reparo mudam completamente conforme a versão: `/safe`, perfil MAPI e limite de 50 GB do `.ost` existem apenas no Outlook Clássico, enquanto o Novo Outlook segue o modelo de app web.',
        ['Sim, o problema ocorre no Outlook Clássico (desktop tradicional).', 'modo_safe'],
        [
          'Não, o usuário está no Novo Outlook (interface web sem menu Arquivo tradicional).',
          'novo_outlook_compat',
        ],
        {
          visual: 'win-outlook-office',
          yesLabel: 'Outlook Clássico',
          noLabel: 'Novo Outlook',
          learn: {
            purpose:
              'Confirmar exatamente qual aplicativo Outlook está aberto antes de aplicar testes de Modo de Segurança, OST ou suplementos COM.',
            eliminates:
              'Evita tentar rodar `outlook /safe` ou procurar arquivo `.ost` quando o usuário na verdade migrou para o Novo Outlook.',
            riskIfSkipped:
              'Perder tempo procurando menus que não existem no Novo Outlook ou tentar consertar suplemento COM incompatível com a versão nova.',
            beginnerTip:
              'Se houver dúvida, procure “Outlook” no Menu Iniciar: normalmente aparecem dois ícones distintos — “Outlook (classic)” e “Outlook (new)”.',
            beginnerTerms: ['Entra ID'],
          },
          example: {
            normal: {
              label: 'Outlook Clássico em execução',
              output:
                'Topo esquerdo: guia “Arquivo | Página Inicial | Enviar/Receber | Pasta”\nGerenciador de Tarefas: OUTLOOK.EXE · Cache local em %localappdata%\\Microsoft\\Outlook\\*.ost',
              cue: 'A presença da guia Arquivo e do processo OUTLOOK.EXE confirma o Outlook Clássico, permitindo testar /safe, suplementos COM e arquivo OST.',
            },
            abnormal: {
              label: 'Novo Outlook em execução (WebView2)',
              output:
                'Sem guia “Arquivo”; engrenagem de Configurações no canto superior direito\nGerenciador de Tarefas: olk.exe / msedgewebview2.exe',
              cue: 'O processo olk.exe confirma o Novo Outlook, que usa suplementos web, não carrega arquivos .ost locais e possui compatibilidade diferente para .pst.',
            },
            tip: 'Muitos usuários ativam a chave “Experimentar o Novo Outlook” sem perceber e passam a relatar sumiço de assinaturas locais, suplementos ERP ou pastas `.pst`.',
          },
        },
      ),
      modo_safe: q(
        'Ao abrir o Outlook Clássico em Modo de Segurança (`outlook /safe`), ele carrega rápido e funciona sem travar?',
        [
          'Feche todas as janelas do Outlook Clássico (confirme no Gerenciador de Tarefas se `OUTLOOK.EXE` encerrou completamente).',
          'Pressione `Windows + R`, digite `outlook /safe` e tecle Enter; confirme o perfil padrão quando solicitado e observe se a abertura, leitura e troca de pastas fluem sem travamento.',
        ],
        'O Modo de Segurança desativa suplementos COM de terceiros e customizações de exibição sem alterar e-mails; se destrava em `/safe`, o problema é suplemento e não perfil nem OST.',
        [
          'Sim, em Modo de Segurança o Outlook abre rápido e responde normalmente.',
          'suplemento_com',
        ],
        [
          'Não, mesmo em Modo de Segurança ele continua travando, lento ou pedindo senha em loop.',
          'ost_ou_oauth',
        ],
        {
          command: 'outlook /safe',
          visual: 'win-outlook-office',
          learn: {
            purpose:
              'Isolar se travamentos, tela congelada em “Carregando perfil” ou fechamentos do Outlook Clássico vêm de suplementos COM de terceiros.',
            eliminates:
              'Quando `/safe` funciona bem, elimina corrupção do arquivo `.ost`, falha de rede e problema de autenticação OAuth2.',
            riskIfSkipped:
              'Recriar o perfil inteiro do usuário e baixar dezenas de gigabytes novamente quando bastava desativar um suplemento de PDF, antivírus ou CRM.',
            beginnerTip:
              'O comando `outlook /safe` é 100% seguro e temporário: ele não apaga e-mails, regras nem assinaturas.',
            beginnerTerms: ['RAM (Memória)'],
          },
          example: {
            normal: {
              label: 'Estável em Modo de Segurança',
              output:
                'Barra de título: “Caixa de Entrada - Outlook (Modo de Segurança)”\nAbre em poucos segundos e alterna e-mails sem congelar',
              cue: 'O bom desempenho em /safe comprova que um suplemento COM carregado na inicialização normal está causando o travamento.',
            },
            abnormal: {
              label: 'Continua falhando mesmo em Modo de Segurança',
              output:
                'Permanece congelado em “Processando...”, exibe erro no arquivo .ost ou abre pop-up repetido de senha',
              cue: 'Persistir sem suplementos descarta add-ins e direciona a checagem para limite do arquivo OST, perfil MAPI ou Autenticação Moderna (OAuth2).',
            },
            tip: 'Se o Outlook nem abrir a tela de seleção de perfil em `/safe`, verifique no Gerenciador de Tarefas se um processo `OUTLOOK.EXE` anterior ficou preso em segundo plano.',
          },
        },
      ),
      ost_ou_oauth: q(
        'O arquivo .ost está perto de 50 GB (ou disco C: sem espaço) em vez de erro/loop de login OAuth2?',
        [
          'Abra `%localappdata%\\Microsoft\\Outlook` no Explorador e verifique o tamanho do arquivo `.ost` da conta — o limite padrão suportado pelo Outlook Clássico é 50 GB (acima de 45 GB já surgem travamentos e corrupção).',
          'Observe também o rodapé do Outlook: se aparecer “Precisa de senha”, “Desconectado” ou janela branca de login fechando sozinha, trata-se de Autenticação Moderna (OAuth2/WAM), e não de tamanho do OST.',
        ],
        'Separar estouro de OST/perfil MAPI de falha de Autenticação Moderna evita recriar perfil quando o token do Entra ID está quebrado ou limpar credenciais quando o OST bateu 50 GB.',
        [
          'Arquivo .ost próximo de 50 GB, disco C: cheio ou erro explícito de arquivo de dados/perfil.',
          'ost_perfil',
        ],
        [
          'Tamanho do .ost está normal; o sintoma é loop de senha, janela branca de login ou erro OAuth2.',
          'oauth_credencial',
        ],
        {
          visual: 'win-outlook-office',
          yesLabel: 'OST grande / disco cheio',
          noLabel: 'Loop de senha / OAuth2',
          learn: {
            purpose:
              'Diferenciar gargalo de armazenamento/corrupção local do arquivo `.ost` de falhas na Autenticação Moderna (OAuth2) com o Entra ID.',
            eliminates:
              'Evita mexer no Gerenciador de Credenciais para um `.ost` de 49 GB e evita apagar o `.ost` quando o bloqueio vem de token expirado.',
            riskIfSkipped:
              'Recriar o perfil com OAuth2 quebrado falha na criação do novo perfil e deixa o usuário completamente sem Outlook desktop.',
            beginnerTip:
              'Mesmo com caixa de 100 GB na nuvem, o arquivo `.ost` local padrão do Outlook Clássico tem teto de 50 GB — reduzir o controle deslizante de cache para 6 ou 12 meses resolve a maioria dos casos.',
            beginnerTerms: ['SSD', 'Entra ID'],
          },
          example: {
            normal: {
              label: 'OST estourando o limite ou disco C: crítico',
              output:
                '%localappdata%\\Microsoft\\Outlook\\usuario@empresa.com.ost → 48,7 GB\nAviso: “O arquivo de dados do Outlook atingiu o tamanho máximo”',
              cue: 'Arquivo próximo de 50 GB ou unidade C: quase cheia confirma necessidade de reduzir a janela do Modo Cache ou recriar o perfil/OST.',
            },
            abnormal: {
              label: 'OST pequeno, mas erro/loop de Autenticação Moderna',
              output:
                'Arquivo .ost: 4,2 GB (saudável) · C: com 120 GB livres\nRodapé do Outlook: “Precisa de senha” / tela de login pisca e fecha',
              cue: 'Com OST e disco saudáveis, o travamento na autenticação indica credencial obsoleta ou falha no token OAuth2/WAM do Windows.',
            },
            tip: 'Antes de remover qualquer perfil do Outlook Clássico, anote se existem arquivos `.pst` locais conectados e faça cópia de eventuais assinaturas locais.',
          },
        },
      ),
      novo_outlook_compat: r(
        'Diferenças e recuperação no Novo Outlook (app baseado em nuvem/WebView2)',
        'O Novo Outlook usa arquitetura moderna sem arquivo `.ost` local e sem suporte a suplementos COM legados; travamentos decorrem de cache do app/WebView2 ou incompatibilidade com fluxos legados.',
        [
          'Confirme se o usuário precisa de algum recurso exclusivo do **Outlook Clássico** (suplemento COM de ERP/CRM, uso intensivo de `.pst` offline ou política da área); se sim e a TI autorizar, desligue a chave **Novo Outlook** ou abra “Outlook (classic)”.',
          'Se a empresa padronizou o **Novo Outlook**, feche o app completamente e acesse Configurações › Aplicativos › Aplicativos instalados › **Outlook (new)** › Opções avançadas › clique primeiro em **Reparar** (sem apagar dados).',
          'Se o travamento persistir, confirme se o usuário pode autenticar novamente com MFA e execute **Redefinir** nas mesmas Opções avançadas (os e-mails ficam na nuvem; apenas preferências locais do app são recriadas).',
          'Confira se o **Microsoft Edge WebView2 Runtime** está atualizado e teste a mesma conta em `outlook.office.com` para validar a integridade da nuvem.',
        ],
        'Reabra o Novo Outlook (ou o Outlook Clássico, conforme padrão da TI), confirme carregamento da caixa de entrada e envio de um e-mail de teste.',
        'Se o Novo Outlook não abrir após Reparar/Redefinir ou a alternância para o Clássico estiver bloqueada por política, encaminhe ao N2 de Estações/Mensageria com o patrimônio e a versão do app.',
        { command: 'ms-settings:appsfeatures', visual: 'win-outlook-office' },
      ),
      suplemento_com: r(
        'Suplemento COM causando travamento no Outlook Clássico',
        'Como o Outlook Clássico funciona estável em `/safe`, um suplemento COM instalado (conector de PDF, CRM, antivírus ou plugin de reunião antigo) está travando a interface ou o envio.',
        [
          'Com o Outlook aberto via `outlook /safe`, acesse Arquivo › Opções › **Suplementos**.',
          'No rodapé, em Gerenciar, selecione **Suplementos de COM** e clique em **Ir**; anote todos os suplementos atualmente marcados.',
          'Desmarque suplementos de terceiros não essenciais (mantenha o conector oficial do Microsoft Teams se usado na empresa) e clique em OK.',
          'Feche o Outlook e abra normalmente (sem `/safe`); reative os suplementos necessários um por vez para identificar exatamente qual causa o congelamento.',
        ],
        'Use o Outlook Clássico em modo normal por alguns minutos alternando pastas e abrindo anexos sem congelar.',
        'Se o culpado for um suplemento corporativo obrigatório (ex.: ERP ou assinador), registre o nome e a versão do suplemento e encaminhe ao suporte de aplicativos para atualização.',
        { command: 'outlook /safe', visual: 'win-outlook-office' },
      ),
      ost_perfil: r(
        'Arquivo OST no limite de 50 GB ou perfil MAPI corrompido',
        'O arquivo de cache local `.ost` atingiu o teto operacional, corrompeu índices de busca/pasta ou ficou sem espaço livre no disco `C:` para expandir.',
        [
          'Verifique o espaço livre em `C:` com `Get-Volume` (libere espaço aprovado se estiver abaixo de 10–15 GB livres).',
          'Em Arquivo › Configurações de Conta › Configurações de Conta › Alterar, reduza o controle deslizante **Manter email offline por** (ex.: de “Todos” para **1 ano** ou **6 meses**) e desmarque **Baixar pastas compartilhadas** em Mais Configurações › Avançado.',
          'Se o OST já estiver corrompido, feche o Outlook Clássico, confira se não há itens exclusivos em pastas “(Somente neste computador)” (faça backup/exportação antes, se houver) e abra o Painel de Controle › **Mail (Microsoft Outlook)** › Mostrar Perfis para criar um novo perfil limpo.',
          'Configure a conta corporativa no novo perfil, defina-o como padrão e aguarde a reconstrução do novo `.ost` em rede estável.',
        ],
        'Confirme no rodapé do Outlook Clássico o status “Todas as pastas estão atualizadas” e verifique o tamanho enxuto do novo arquivo `.ost`.',
        'Se o novo perfil voltar a estourar rapidamente o limite de 50 GB, encaminhe ao N2 de Mensageria para habilitar Arquivo Morto Online (In-Place Archive) e políticas de retenção na caixa.',
        {
          command: 'Get-Volume',
          visual: 'win-outlook-office',
          danger:
            'Nunca exclua manualmente arquivos `.pst` locais nem remova perfis sem antes confirmar se existem pastas marcadas como “(Somente neste computador)”.',
        },
      ),
      oauth_credencial: r(
        'Falha de Autenticação Moderna (OAuth2), WAM ou credencial obsoleta',
        'O Exchange Online exige Autenticação Moderna (OAuth2); tokens expirados do Entra ID, falhas no broker WAM do Windows ou entradas antigas no Gerenciador de Credenciais prendem o Outlook em loop de senha.',
        [
          'Rode `dsregcmd /status` na sessão do próprio usuário e confira se `AzureAdPrt` aparece como `YES` e se não há erro recente em `Diagnostic Data`.',
          'Abra Configurações › Contas › **Acessar trabalho ou escola** e clique em “Corrigir agora” caso haja alerta na conta corporativa.',
          'Feche o Outlook e demais apps do Office, abra o **Gerenciador de Credenciais** › Credenciais do Windows e remova somente entradas antigas de `MicrosoftOffice16_Data` ou `ADAL` associadas à conta afetada.',
          'Reabra o Outlook Clássico, deixe o titular autenticar com e-mail corporativo e MFA e confirme no rodapé a mudança para “Conectado a: Microsoft Exchange”.',
        ],
        'Reinicie o Outlook Clássico uma vez e confirme que ele abre direto em “Conectado” sem pedir senha novamente.',
        'Se `AzureAdPrt` continuar `NO` ou a janela de login fechar em branco (erro WAM/CAA2000B), encaminhe ao N2 de Identidades levando a saída de `dsregcmd /status` e o código exato do erro.',
        { command: 'dsregcmd /status', visual: 'cmd-net-dsreg' },
      ),
    },
  },
  {
    id: 'teams_corporativo',
    title: 'Teams corporativo: tenant, presença, políticas e chamadas',
    description:
      'Comparação com Teams Web, troca de tenant/conta, portas UDP de mídia em firewall/VPN, políticas e limpeza controlada do cache.',
    keywords:
      'teams corporativo tenant convidado guest presenca status chamada udp 3478 3481 firewall midia politica cache ms-teams',
    category: 9,
    icon: 'video',
    tier: 'N2',
    platform: 'Nuvem/M365',
    specialty: 'microsoft-365',
    nodes: {
      start: q(
        'No Teams Web (teams.microsoft.com), logado na conta e organização (tenant) certas, presença, chats e chamadas funcionam normalmente?',
        [
          'Abra `teams.microsoft.com` no Edge ou Chrome (preferencialmente em janela anônima para sessão limpa) com a conta corporativa do titular.',
          'Compare presença (Disponível/Ocupado), carregamento de canais/equipes e faça uma chamada de teste para verificar se o sintoma desaparece na web.',
        ],
        'O Teams Web separa em segundos um problema local do cliente desktop (cache do Novo Teams ou tenant selecionado errado) de bloqueios de rede/firewall ou políticas do Teams Admin Center.',
        [
          'Sim, no Teams Web tudo funciona certo; o problema acontece só no aplicativo desktop.',
          'tenant_ou_cache',
        ],
        [
          'Não, no Teams Web o mesmo erro de chamada, mídia ou bloqueio de recurso também ocorre.',
          'midia_rede',
        ],
        {
          visual: 'win-teams-devices',
          learn: {
            purpose:
              'Usar o Teams Web como linha de base limpa para separar defeito no cliente instalado de restrição de rede, firewall ou política corporativa.',
            eliminates:
              'Se o Teams Web funciona perfeitamente, elimina bloqueio de política do Teams Admin Center e falha na conta na nuvem.',
            riskIfSkipped:
              'Redefinir cache e reinstalar o aplicativo desktop repetidas vezes quando o bloqueio está nas portas UDP da rede ou em uma política de reunião do tenant.',
            beginnerTip:
              'Sempre confirme no topo direito do Teams Web o nome da empresa exibido ao lado da foto do usuário para garantir que ele não entrou em um tenant de cliente ou parceiro.',
            beginnerTerms: ['Entra ID'],
          },
          example: {
            normal: {
              label: 'Teams Web íntegro e responsivo',
              output:
                'teams.microsoft.com (tenant Empresa Corp)\nPresença atualiza na hora · Chats em dia · Chamada de teste sem cortes',
              cue: 'O funcionamento limpo na web isola a falha no aplicativo desktop instalado (tenant selecionado ou cache local corrompido).',
            },
            abnormal: {
              label: 'Mesma falha reproduzida no Teams Web',
              output:
                'teams.microsoft.com: chamada cai/picota ao conectar ou botão de gravar/compartilhar continua indisponível',
              cue: 'A repetição do problema no navegador aponta para rede/firewall/portas de mídia ou política atribuída ao usuário no Teams Admin Center.',
            },
            tip: 'Enquanto atua no cliente desktop de um usuário em dia de reuniões, deixe o Teams Web aberto como contingência imediata.',
          },
        },
      ),
      tenant_ou_cache: q(
        'O aplicativo Teams desktop está aberto em outro tenant (ex.: “Convidado”) ou com uma conta pessoal em vez da corporativa?',
        [
          'Clique na foto/avatar do usuário no canto superior direito do Teams desktop e verifique o nome da organização ativa e o endereço de e-mail abaixo dele.',
          'Veja se aparece o marcador “(Convidado)” ou outra empresa na lista de organizações disponíveis para alternância.',
        ],
        'No Novo Teams com suporte multitenant, é muito comum o usuário permanecer dentro do tenant de um parceiro externo, deixando equipes internas invisíveis e a presença desatualizada para os colegas.',
        [
          'Sim, está conectado em tenant convidado, outra empresa ou conta pessoal.',
          'troca_tenant',
        ],
        [
          'Não, já está no tenant corporativo correto, mas a presença, chats ou app seguem travados.',
          'cache_teams',
        ],
        {
          visual: 'win-teams-devices',
          learn: {
            purpose:
              'Conferir se o sumiço de equipes, falhas de presença ou ausência de chats decorre simplesmente de um tenant externo selecionado no cliente.',
            eliminates:
              'Descarta corrupção de cache e falta de permissão quando o usuário só precisava alternar de volta para a organização principal.',
            riskIfSkipped:
              'Limpar cache do Teams ou abrir chamado de acesso enquanto o usuário continua olhando o ambiente de um cliente/fornecedor.',
            beginnerTip:
              'O Novo Teams permite alternar entre organizações sem sair da conta, mas notificações e status de presença podem confundir quem esquece de voltar ao tenant principal.',
            beginnerTerms: ['Entra ID'],
          },
          example: {
            normal: {
              label: 'Tenant corporativo selecionado corretamente',
              output:
                'Avatar › maria.silva@empresa.com.br\nOrganização ativa: Empresa Corp (Principal) ✓',
              cue: 'Com a conta e o tenant principais corretos e o app ainda congelado, o próximo foco é a limpeza controlada do cache do Teams.',
            },
            abnormal: {
              label: 'Sessão presa em tenant externo ou conta pessoal',
              output:
                'Avatar › maria.silva@empresa.com.br\nOrganização ativa: Parceiro XYZ (Convidado) — equipes internas ocultas',
              cue: 'Estar em uma organização de convidado explica equipes ausentes, chats fora do ar e presença divergente na empresa.',
            },
            tip: 'Em notebooks com conta pessoal Microsoft adicionada no Windows, confira também se o usuário não abriu o “Teams (free)” pessoal em vez do Teams corporativo.',
          },
        },
      ),
      midia_rede: q(
        'O sintoma envolve queda, atraso, voz robotizada ou falha ao conectar chamadas/vídeo (rede e portas de mídia)?',
        [
          'Verifique se a falha acontece em chamadas de áudio, vídeo ou compartilhamento de tela (ex.: erro ao conectar mídia, reconectando, latência alta ou queda ao ativar VPN).',
          'Teste a conectividade TCP 443 com o endpoint do Teams usando `Test-NetConnection` e observe se o usuário está atrás de VPN full-tunnel, proxy com inspeção SSL ou firewall restritivo.',
        ],
        'Chamadas em tempo real do Teams dependem de tráfego UDP de baixa latência (portas 3478–3481) saindo direto para a nuvem; já bloqueio de funcionalidades (botão ausente ou chat externo negado) vem de política do tenant.',
        [
          'Sim, há falha de conexão de mídia, áudio/vídeo picotando ou queda em chamadas.',
          'portas_udp_midia',
        ],
        [
          'Não, as chamadas conectam bem; o problema é recurso bloqueado (gravação, externo, telefonia ou política).',
          'politica_teams',
        ],
        {
          command: 'Test-NetConnection -ComputerName teams.microsoft.com -Port 443',
          visual: 'cmd-tnc',
          learn: {
            purpose:
              'Distinguir degradação ou bloqueio de mídia em tempo real na rede (UDP/proxy/VPN) de restrições administrativas configuradas no Teams Admin Center.',
            eliminates:
              'Separa imediatamente um incidente de Redes/Firewall de um chamado de governança e licenciamento do Teams.',
            riskIfSkipped:
              'Pedir liberação de portas UDP à equipe de Redes quando a gravação de reunião está simplesmente desabilitada na política do usuário.',
            beginnerTip:
              'O Teams tenta usar UDP 3478–3481 para voz e vídeo fluírem sem engasgos; se o firewall bloqueia UDP, ele cai para TCP 443 e a ligação fica atrasada ou robotizada.',
            beginnerTerms: ['VPN', 'Proxy', 'Latência'],
          },
          example: {
            normal: {
              label: 'Conectividade 443 estável, mas recurso bloqueado por política',
              output:
                'TcpTestSucceeded : True (teams.microsoft.com:443)\nNa chamada: áudio e vídeo estáveis, porém “Iniciar gravação” ou chat externo aparece desabilitado',
              cue: 'Rede e mídia saudáveis com botões ausentes ou mensagens de restrição apontam para política do Teams Admin Center.',
            },
            abnormal: {
              label: 'Falha de mídia, queda de chamada ou bloqueio de saída',
              output:
                'TcpTestSucceeded : False  (ou 443 True, mas chamada cai em “Reconectando...” sob VPN/proxy)\nAlertas de “Má qualidade da rede” constantes na reunião',
              cue: 'Falha de transporte ou quedas recorrentes em chamadas indicam bloqueio de portas UDP 3478–3481, inspeção TLS no proxy ou túnel VPN saturado.',
            },
            tip: 'Use a opção “Integridade da chamada” (Mais › Configurações › Integridade da chamada) durante uma reunião para ler perda de pacotes, jitter e se o tráfego está saindo por UDP ou TCP.',
          },
        },
      ),
      troca_tenant: r(
        'Troca de conta ou tenant convidado (Guest) ativo no Teams',
        'O cliente Teams está exibindo outra organização (tenant externo) ou uma conta pessoal Microsoft, ocultando equipes corporativas e desencontrando o status de presença.',
        [
          'Clique na foto/avatar no canto superior direito do Teams e selecione a organização principal da empresa (sem o sufixo “Convidado”).',
          'Se houver conta pessoal logada junto, clique em Sair na conta pessoal e mantenha apenas a conta corporativa ativa no perfil de trabalho.',
          'Abra Configurações do Windows › Contas › **Acessar trabalho ou escola** e valide se a conta corporativa aparece conectada sem alerta de reconexão.',
          'Se o usuário precisa acessar um tenant parceiro mas recebe erro B2B, confirme com o administrador se o acesso entre tenants (Cross-tenant access) está liberado para aquele domínio.',
        ],
        'Confirme que o cabeçalho do Teams exibe a organização corporativa correta, as equipes internas voltaram e a presença alterna normalmente.',
        'Se o usuário não conseguir alternar de volta ao tenant principal ou receber erro de convidado bloqueado, acione o N2 de Colaboração/Entra ID com o UPN e o nome do tenant de destino.',
        { visual: 'win-teams-devices' },
      ),
      cache_teams: r(
        'Limpeza controlada do cache local do Novo Teams',
        'O cache local do aplicativo Novo Teams (`ms-teams.exe`) corrompeu índices de sessão, travando presença em Ausente/Desconhecido, atrasando mensagens ou congelando canais.',
        [
          'Confirme com o usuário que rascunhos importantes foram salvos e que ele possui o celular/MFA disponível caso o Teams peça novo login.',
          'Clique com o botão direito no ícone do Teams na bandeja do relógio › **Sair** (confirme no Gerenciador de Tarefas que `ms-teams.exe` foi encerrado).',
          'Abra Configurações › Aplicativos › Aplicativos instalados › **Microsoft Teams** › Opções avançadas › execute primeiro **Reparar**; se o sintoma persistir após testar, use **Redefinir** (método oficial da Microsoft para limpar o cache do Novo Teams em `%LocalAppData%\\Packages\\MSTeams_8wekyb3d8bbwe`).',
          'Reabra o Teams, peça ao titular para autenticar com a conta corporativa e valide também o status de presença no Outlook (integração de presença).',
        ],
        'Envie uma mensagem de teste, altere o status manualmente (Disponível › Ocupado › Disponível) e confirme reflexo imediato no Teams desktop e para um colega.',
        'Se a presença continuar travada ou o app voltar a congelar logo após Redefinir, encaminhe ao N2 de Estações/Colaboração para reinstalação limpa do pacote MSIX do Novo Teams.',
        { command: 'ms-settings:appsfeatures', visual: 'win-teams-devices' },
      ),
      portas_udp_midia: r(
        'Bloqueio de portas UDP de mídia (3478–3481), proxy ou roteamento VPN',
        'Tráfego de voz, vídeo e compartilhamento do Teams precisa de saída direta pelas portas UDP 3478–3481 (e TCP 443 sem inspeção SSL); quando barrado pelo firewall ou desviado por VPN full-tunnel, as chamadas degradam ou caem.',
        [
          'Confirme o teste TCP 443 (`Test-NetConnection`) e verifique se o problema ocorre apenas com a VPN corporativa ligada ou também na rede local/outra rede autorizada.',
          'Durante uma chamada de teste, abra Mais (`...`) › Configurações › **Integridade da chamada** e anote protocolo de mídia, perda de pacotes (> 1% já degrada) e tempo de ida e volta (RTT/latência).',
          'Evite inspecionar ou desviar tráfego dos blocos oficiais de otimização do Microsoft 365 (Optimize category: `52.112.0.0/14` e `52.122.0.0/15`, UDP 3478–3481) por proxy/VPN — confirme com Redes se o split-tunnel para mídia do Teams está aplicado.',
          'Como contorno imediato em rede com restrição temporária, teste rede cabeada ou desative a câmera HD mantendo apenas áudio até a correção na rede.',
        ],
        'Realize nova chamada de teste verificando em Integridade da chamada transporte UDP ativo, perda próxima de 0% e áudio/vídeo contínuos.',
        'Encaminhe para Redes/Firewall/Segurança com a saída do `Test-NetConnection`, print de Integridade da chamada, IP da estação, status da VPN e confirmação das regras UDP 3478–3481.',
        { command: 'Test-NetConnection -ComputerName teams.microsoft.com -Port 443', visual: 'cmd-tnc' },
      ),
      politica_teams: r(
        'Restrição de política no Teams Admin Center ou licença de recurso',
        'Funcionalidades específicas (gravação/transcrição, chat com organizações externas/federação, criação de equipes ou discador Teams Phone) são controladas por políticas atribuídas ao usuário no tenant.',
        [
          'Anote exatamente qual recurso está bloqueado ou ausente (ex.: botão Gravar cinza, erro “Não é possível conversar com este usuário externo”, sem teclado de discagem ou sem permissão para compartilhar tela).',
          'Verifique se o bloqueio acontece apenas em reuniões organizadas por terceiros (onde prevalece a política do organizador externo) ou também em reuniões criadas pelo próprio usuário.',
          'Confirme se o usuário possui a licença correspondente ao recurso (ex.: Teams Phone/Calling Plan para telefonia, Teams Premium para recursos avançados) e se a política do grupo foi alterada recentemente.',
          'Documente o UPN do usuário, o domínio externo envolvido (se for federação) e o horário exato do teste para consulta no Teams Admin Center.',
        ],
        'Após o administrador ajustar a política ou licença no Teams Admin Center (pode levar algumas horas para propagar), peça ao usuário para sair/entrar no Teams e validar o recurso.',
        'Encaminhe ao administrador Microsoft 365 / Colaboração informando o UPN, a funcionalidade bloqueada, o print da mensagem e a aprovação do gestor caso exija mudança de política.',
        { visual: 'win-teams-devices' },
      ),
    },
  },
  {
    id: 'onedrive_limites',
    title: 'OneDrive/SharePoint: caminho longo, limites e conflitos',
    description:
      'Limite de 400 caracteres na URL, bibliotecas acima de 300 mil itens, caracteres proibidos, conflitos e reset seguro.',
    keywords:
      'onedrive sharepoint caminho longo 400 caracteres 300 mil itens sincronizacao conflito proibido reset preservando alteracoes',
    category: 9,
    icon: 'cloud',
    tier: 'N2',
    platform: 'Nuvem/M365',
    specialty: 'microsoft-365',
    danger:
      'Nunca apague manualmente pastas sincronizadas nem execute onedrive.exe /reset sem antes preservar alterações locais pendentes de envio.',
    nodes: {
      start: q(
        'O painel do OneDrive na bandeja aponta erro específico em algum arquivo ou pasta?',
        [
          'Clique no ícone azul da nuvem do OneDrive perto do relógio do Windows e abra “Exibir problemas de sincronização” (ou o X vermelho/triângulo amarelo).',
          'Veja se o painel lista arquivos individuais com problema (nome, tamanho/caminho ou cópia duplicada) ou se toda a sincronização ficou travada/lenta no geral.',
        ],
        'Ler o diagnóstico que o próprio cliente OneDrive reporta separa erros pontuais em arquivos específicos de saturação por volume de itens (> 300 mil) ou travamento do motor de sincronização.',
        [
          'Sim, aponta erro explícito em arquivo(s) ou pasta(s) específicos.',
          'tipo_erro_arquivo',
        ],
        [
          'Não aponta arquivo específico; trava em “Processando alterações” ou fica parado no geral.',
          'volume_biblioteca',
        ],
        {
          visual: 'win-onedrive-web',
          yesLabel: 'Erro em arquivo específico',
          noLabel: 'Travado / lento no geral',
          learn: {
            purpose:
              'Consultar a lista de erros reportados pelo próprio cliente OneDrive antes de mexer no vínculo da biblioteca ou executar reset.',
            eliminates:
              'Quando o alerta cita um arquivo específico, evita rodar `/reset` sem necessidade — pois o reset não conserta nomes proibidos nem caminhos acima de 400 caracteres.',
            riskIfSkipped:
              'Executar `onedrive.exe /reset` repetidamente sem corrigir o nome ou o caminho do arquivo, gerando horas de reindexação e voltando ao mesmo erro.',
            beginnerTip:
              'Um único arquivo com espaço extra no final do nome ou caminho gigante pode manter o ícone vermelho na bandeja mesmo com o restante da pasta funcionando.',
            beginnerTerms: ['Entra ID'],
          },
          example: {
            normal: {
              label: 'Alerta específico por arquivo no painel do OneDrive',
              output:
                '1 problema de sincronização:\n“O caminho do arquivo é muito longo” ou “Contém caracteres não suportados (* : < > ? / \\ |)”',
              cue: 'O painel identifica exatamente o arquivo e a regra violada, permitindo correção cirúrgica sem reiniciar toda a sincronização.',
            },
            abnormal: {
              label: 'Sincronizador travado sem apontar arquivo específico',
              output:
                'OneDrive: “Procurando alterações...” ou “Processando 42.180 alterações” há horas sem avançar',
              cue: 'Travamento contínuo sem erro por arquivo indica excesso de itens sincronizados (> 300 mil) ou índice local do OneDrive travado.',
            },
            tip: 'Clique no nome do arquivo dentro da janela de problemas do OneDrive para abrir diretamente a pasta exata onde o item está salvo.',
          },
        },
      ),
      tipo_erro_arquivo: q(
        'O aviso do arquivo fala em caminho longo/caractere proibido ou em conflito de edição?',
        [
          'Confira se o aviso cita “caminho muito longo”, “nome inválido”, “caracteres não suportados” (`* : < > ? / \\ |`) ou nomes reservados do Windows (`CON`, `PRN`, `AUX`, `NUL`, `COM1`–`COM9`, `LPT1`–`LPT9`).',
          'Caso o aviso mostre “Não é possível mesclar alterações” ou tenha criado arquivos duplicados com o nome do computador no final (`Relatorio-NB0142.xlsx`), trata-se de conflito de sincronização.',
        ],
        'Caminho longo e caracteres inválidos violam limites estruturais do SharePoint/Windows; já conflitos de cópia exigem mesclagem controlada pelo histórico de versões para não perder trabalho de colegas.',
        [
          'Erro de caminho longo (400 caracteres / 255 no Windows) ou caractere/nome proibido.',
          'caminho_caracteres',
        ],
        [
          'Conflito de versões, arquivo duplicado com nome do PC ou trava de edição simultânea.',
          'conflito_versoes',
        ],
        {
          visual: 'win-onedrive-web',
          yesLabel: 'Caminho longo / caractere proibido',
          noLabel: 'Conflito de edição / duplicado',
          learn: {
            purpose:
              'Separar violações de nomenclatura e comprimento de caminho de conflitos de edição concorrente entre usuários.',
            eliminates:
              'Evita renomear pastas compartilhadas de toda a equipe quando o problema é apenas uma cópia de conflito de uma planilha.',
            riskIfSkipped:
              'Apagar a cópia de conflito errada e destruir horas de trabalho de um colega, ou quebrar links internos ao renomear pastas sem alinhamento.',
            beginnerTip:
              'No OneDrive/SharePoint, o limite de 400 caracteres conta a URL inteira codificada (espaços viram `%20` e consomem 3 caracteres cada!).',
            beginnerTerms: ['SMB'],
          },
          example: {
            normal: {
              label: 'Violação de comprimento de caminho ou caractere',
              output:
                '“O nome ou o caminho do item é muito longo” (> 400 caracteres na URL ou > 255 no Explorador)\nou: “Renomeie o arquivo: contém : ou ?”',
              cue: 'Erros de nomenclatura ou caminho exigem encurtar nomes de pastas/arquivos ou reorganizar subníveis profundos.',
            },
            abnormal: {
              label: 'Conflito de sincronização com cópia duplicada',
              output:
                '“Há duas cópias deste arquivo” → Orcamento_2026.xlsx e Orcamento_2026-NB-FIN04.xlsx',
              cue: 'A criação de cópia com o sufixo do computador confirma edição simultânea offline ou em formato legado, exigindo comparação de versões.',
            },
            tip: 'Antes de renomear pastas de uma biblioteca compartilhada do SharePoint, alinhe com o dono da área para não quebrar atalhos ou vínculos de planilhas.',
          },
        },
      ),
      volume_biblioteca: q(
        'O total de arquivos sincronizados no cliente OneDrive (somando OneDrive + bibliotecas SharePoint) chega perto ou passa de 300.000 itens?',
        [
          'Clique na nuvem do OneDrive › Engrenagem (Configurações) › aba **Conta** e observe quantas bibliotecas do SharePoint estão sincronizadas nesta estação.',
          'Confira o volume aproximado (no SharePoint Web › Conteúdo do site, veja o número de itens de cada biblioteca): acima de 100.000 itens já há lentidão perceptível e acima de 300.000 itens o cliente OneDrive perde estabilidade.',
        ],
        'O limite recomendado pela Microsoft para o sincronizador OneDrive é de 300.000 arquivos no total; tentar dar `/reset` em uma máquina com 500.000 arquivos sincronizados nunca estabiliza o cliente.',
        [
          'Sim, há bibliotecas gigantes ou soma próxima/acima de 300.000 itens sincronizados.',
          'limite_300k',
        ],
        [
          'Não, o volume de arquivos é moderado, mas o sincronizador travou em loop local.',
          'reset_seguro_onedrive',
        ],
        {
          visual: 'win-onedrive-web',
          learn: {
            purpose:
              'Verificar se a lentidão e o travamento em “Processando alterações” resultam de estouro do limite de 300.000 itens do cliente OneDrive.',
            eliminates:
              'Quando o limite foi estourado, elimina perda de tempo com `/reset` e direciona para redução do escopo sincronizado e uso de SharePoint Web.',
            riskIfSkipped:
              'Resetar o OneDrive com mais de 300 mil itens faz a CPU e o SSD trabalharem no limite por horas e o travamento retorna imediatamente.',
            beginnerTip:
              'O limite de 300 mil itens vale para a soma de TUDO o que o cliente sincroniza naquela máquina — mesmo com “Arquivos sob Demanda” ligado.',
            beginnerTerms: ['SSD', 'RAM (Memória)'],
          },
          example: {
            normal: {
              label: 'Volume controlado, porém cliente local preso',
              output:
                'OneDrive › Configurações › Conta: 1 biblioteca pessoal + 1 biblioteca de setor (~28.000 itens)\nÍcone travado em “Processando alterações” desde ontem',
              cue: 'Com quantidade de itens bem abaixo do limite, o travamento aponta corrupção do banco local do OneDrive, tratável com reset seguro.',
            },
            abnormal: {
              label: 'Excesso de bibliotecas e itens acima do limite suportado',
              output:
                'OneDrive › Configurações › Conta: 6 bibliotecas SharePoint sincronizadas (> 340.000 arquivos)\nOneDrive.exe consumindo CPU/RAM altos constantemente',
              cue: 'Ultrapassar 300.000 itens explica travamentos crônicos e exige parar a sincronização de bibliotecas excedentes.',
            },
            tip: 'Nunca combine “Sincronizar” e “Adicionar atalho ao OneDrive” para a mesma biblioteca do SharePoint, pois isso gera erros de conflito de vínculo.',
          },
        },
      ),
      caminho_caracteres: r(
        'Limite de 400 caracteres ou caractere/nome proibido no OneDrive/SharePoint',
        'O SharePoint/OneDrive impõe teto de 400 caracteres para o caminho codificado inteiro (incluindo site, biblioteca e subpastas) e bloqueia caracteres reservados (`* : < > ? / \\ |`) ou espaços no início/fim do nome.',
        [
          'Localize o item apontado na janela de problemas do OneDrive e confirme com o proprietário da pasta antes de renomear para preservar vínculos da equipe.',
          'Remova caracteres proibidos (`* : < > ? / \\ |`), pontos ou espaços no final do nome e substitua nomes reservados (`CON`, `PRN`, `AUX`, `NUL`, `~lock`, `desktop.ini`).',
          'Para caminhos longos, reduza níveis de subpastas aninhadas e abrevie nomes muito extensos — lembre que cada espaço em branco ocupa 3 caracteres (`%20`) no limite de 400 do SharePoint e que apps desktop no Windows respeitam ~255 caracteres.',
          'Se a pasta da equipe tiver estrutura profunda que não pode mudar agora, oriente sincronizar apenas a subpasta necessária (ou trabalhar direto pelo SharePoint Web, que não sofre o limite local do Windows).',
        ],
        'Aguarde alguns segundos após renomear/encurtar e confirme que o alerta some do painel do OneDrive e o arquivo exibe o ícone verde sincronizado.',
        'Se a biblioteca inteira estiver com arquitetura de pastas profunda demais, encaminhe ao N2 de Colaboração/SharePoint para reestruturação em bibliotecas menores ou metadados.',
        { visual: 'win-onedrive-web' },
      ),
      conflito_versoes: r(
        'Conflito de sincronização e preservação de alterações em edição concorrente',
        'Dois usuários editaram o mesmo arquivo offline ou em formato antigo (`.xls`/`.doc`) sem coautoria em tempo real, levando o OneDrive a criar cópias separadas para não sobrescrever dados.',
        [
          'Não exclua imediatamente nenhuma das cópias: abra o arquivo original e a cópia com o nome do computador lado a lado (ou compare pelo **Histórico de Versões** no SharePoint Web).',
          'Consolide as alterações válidas no arquivo principal oficial e confirme com os autores envolvidos antes de arquivar ou remover a cópia de conflito.',
          'Converta arquivos legados (`.xls`, `.doc`, `.ppt`) para formatos modernos (`.xlsx`, `.docx`, `.pptx`) para habilitar Coautoria simultânea na nuvem.',
          'Confira nas configurações do OneDrive › Sincronização e backup › Configurações avançadas › **Colaboração de arquivos** se a opção de usar aplicativos do Office para sincronizar arquivos abertos está ativada.',
        ],
        'Salve uma edição simples no arquivo oficial e confirme no SharePoint Web que a nova versão subiu sem gerar duplicidade.',
        'Se houver perda de versão recente ou arquivo travado em check-out por usuário desligado, acione o N2 de SharePoint levando a URL exata do arquivo e o horário do conflito.',
        { visual: 'win-onedrive-web' },
      ),
      limite_300k: r(
        'Biblioteca acima do limite de 300.000 itens sincronizados',
        'Sincronizar mais de 300.000 arquivos no cliente OneDrive esgota o motor de indexação local, causando lentidão extrema, alto uso de disco/CPU e fila presa indefinidamente.',
        [
          'Confira o espaço livre em `C:` com `Get-Volume` e verifique se **Arquivos sob Demanda** está habilitado em OneDrive › Configurações › Sincronização e backup › Configurações avançadas.',
          'Antes de desconectar qualquer biblioteca, verifique se existem arquivos com ícone de setas azuis (pendentes de envio) e aguarde o upload ou copie-os com segurança para a web.',
          'Em OneDrive › Configurações › aba **Conta**, clique em **Parar sincronização** nas bibliotecas grandes ou pouco usadas (isso apenas desfaz o vínculo local sem apagar nada da nuvem — nunca delete a pasta enquanto ela ainda estiver sincronizada!).',
          'Oriente o usuário a sincronizar somente subpastas específicas de trabalho diário e acessar arquivos históricos diretamente pelo navegador no SharePoint Web.',
        ],
        'Confirme queda do número de bibliotecas em Configurações › Conta e valide que o ícone do OneDrive retorna para “Seus arquivos estão sincronizados”.',
        'Se uma única biblioteca de setor já ultrapassar 100–300 mil itens, encaminhe ao N2 de Colaboração para dividir o repositório em bibliotecas separadas e aplicar políticas de arquivamento.',
        {
          command: 'Get-Volume',
          visual: 'win-onedrive-web',
          danger:
            'Nunca exclua arquivos dentro de uma pasta ainda vinculada ao OneDrive para “limpar espaço” — a exclusão sincroniza e apaga os dados na nuvem para toda a equipe.',
        },
      ),
      reset_seguro_onedrive: r(
        'Redefinição controlada do motor local do OneDrive (/reset)',
        'O banco de índices interno do sincronizador OneDrive travou em loop local mesmo com volume dentro dos limites, impedindo a fila de avançar.',
        [
          'Antes de qualquer ação, preserve as alterações locais pendentes copiando arquivos modificados que ainda não subiram para a nuvem para uma pasta corporativa autorizada fora do OneDrive.',
          'Anote quais bibliotecas do SharePoint aparecem em OneDrive › Configurações › Conta para conferir se todas reconectam após a reinicialização.',
          'Pressione `Windows + R` e execute `%localappdata%\\Microsoft\\OneDrive\\onedrive.exe /reset`; o ícone da nuvem sumirá por 1 a 2 minutos e voltará reindexando (se não voltar após 2 minutos, abra o OneDrive pelo Menu Iniciar).',
          'Aguarde a comparação local vs. nuvem concluir sem desligar o PC e, só depois que voltar a “Atualizado”, compare e devolva eventuais alterações preservadas.',
        ],
        'Crie ou edite um arquivo de teste pequeno na pasta sincronizada e confirme que o status muda para verde e aparece atualizado no portal web.',
        'Se o OneDrive continuar travado após o `/reset` ou acusar erro de conta/autenticação, encaminhe ao N2 levando os logs em `%localappdata%\\Microsoft\\OneDrive\\logs` e o print de Configurações › Conta.',
        {
          command: '%localappdata%\\Microsoft\\OneDrive\\onedrive.exe /reset',
          visual: 'win-onedrive-web',
          danger:
            'Jamais execute `/reset` ou desvincule a conta sem antes confirmar e preservar arquivos locais pendentes de upload.',
        },
      ),
    },
  },
  {
    id: 'sharepoint_permissoes',
    title: 'Acesso negado ou compartilhamento no SharePoint Online',
    description:
      'Conta correta no navegador, permissão herdada vs. exclusiva (quebra de herança), links externos do tenant e grupos M365.',
    keywords:
      'sharepoint online acesso negado permissao herdada exclusiva quebra heranca link externo tenant grupo m365 convidado compartilhamento',
    category: 9,
    icon: 'folderopen',
    tier: 'N2',
    platform: 'Nuvem/M365',
    specialty: 'microsoft-365',
    danger:
      'Nunca contorne bloqueios de compartilhamento externo usando e-mail pessoal ou nuvem pública não homologada.',
    nodes: {
      start: q(
        'Em uma janela anônima/InPrivate (Ctrl + Shift + N), autenticado apenas na conta corporativa certa, o “Acesso Negado” continua?',
        [
          'Peça ao titular para abrir uma janela anônima/InPrivate (`Ctrl + Shift + N`) no Edge ou Chrome e colar a URL exata do site ou link do SharePoint.',
          'Faça login exclusivamente com a conta corporativa esperada (sem perfis misturados de conta pessoal ou de outro cliente) e confirme se a mensagem de bloqueio se repete.',
        ],
        'É muito frequente o navegador tentar abrir um link do SharePoint usando o cookie de uma conta pessoal Microsoft ou de outro tenant, gerando falso “Acesso Negado”.',
        [
          'Sim, mesmo na janela anônima com a conta corporativa certa o acesso ou compartilhamento segue negado.',
          'interno_ou_externo',
        ],
        [
          'Não, na janela anônima com a conta certa o site e os arquivos abriram normalmente.',
          'sessao_conta_errada',
        ],
        {
          visual: 'win-browser-cache',
          learn: {
            purpose:
              'Descartar conflito de múltiplas contas logadas no navegador antes de alterar permissões no SharePoint Online.',
            eliminates:
              'Quando abre na aba anônima, elimina erro de permissão no SharePoint e evita conceder acessos duplicados desnecessariamente.',
            riskIfSkipped:
              'Alterar permissões de bibliotecas sensíveis ou quebrar herança quando o usuário estava apenas logado com o Outlook.com pessoal no Edge.',
            beginnerTip:
              'A própria tela de “Acesso Negado” do SharePoint costuma mostrar no rodapé “Conectado como: ...” — leia sempre esse e-mail antes de qualquer coisa.',
            beginnerTerms: ['Entra ID'],
          },
          example: {
            normal: {
              label: 'Abre normalmente em janela anônima limpa',
              output:
                'Edge InPrivate › https://empresa.sharepoint.com/sites/Financeiro\nConectado como: ana.costa@empresa.com.br → Biblioteca carregada normalmente',
              cue: 'O acesso bem-sucedido na janela anônima comprova que a permissão já existe e o erro era apenas conflito de sessão/cookies no navegador.',
            },
            abnormal: {
              label: 'Bloqueio persiste mesmo com conta correta em aba anônima',
              output:
                'Acesso negado · Conectado como: ana.costa@empresa.com.br\n(ou opção “Qualquer pessoa” / convite externo desabilitada ao compartilhar)',
              cue: 'Persistir em sessão limpa confirma restrição real nas permissões do SharePoint, grupo M365 ou política de compartilhamento externo.',
            },
            tip: 'Crie perfis separados no Edge/Chrome (um para a conta corporativa e outro para uso pessoal ou clientes) para impedir mistura de cookies do Microsoft 365.',
          },
        },
      ),
      interno_ou_externo: q(
        'O bloqueio acontece ao compartilhar ou dar acesso a uma pessoa externa (fora do domínio da empresa)?',
        [
          'Confira se o destinatário pertence a outro domínio (cliente, fornecedor ou conta externa) e se o botão de compartilhar mostra opções acinzentadas ou aviso “A política da sua organização não permite compartilhar com esses usuários”.',
          'Verifique se o link exige cadastro de convidado B2B ou se apenas determinados domínios externos são autorizados no site.',
        ],
        'Compartilhamento externo no SharePoint depende de três camadas combinadas: política global do tenant, configuração do site específico e política B2B do Entra ID.',
        [
          'Sim, envolve compartilhamento ou acesso de usuário externo fora da empresa.',
          'politica_externo',
        ],
        [
          'Não, o usuário afetado é interno da própria organização.',
          'heranca_grupo',
        ],
        {
          visual: 'win-onedrive-tray',
          learn: {
            purpose:
              'Separar restrições de governança para usuários externos (política do tenant/site e Entra B2B) de falhas de permissão para colaboradores internos.',
            eliminates:
              'Evita tentar adicionar e-mail externo direto em grupos internos quando a política do site ou do tenant bloqueia convidados.',
            riskIfSkipped:
              'Expor uma biblioteca interna inteira com links abertos sem aprovação de Segurança ou perder tempo revisando grupos internos.',
            beginnerTip:
              'Mesmo que o tenant permita links externos, um site específico (ex.: RH ou Jurídico) pode estar configurado como “Somente pessoas da sua organização”.',
            beginnerTerms: ['Entra ID', 'Proxy'],
          },
          example: {
            normal: {
              label: 'Usuário interno sem acesso ao recurso',
              output:
                'joao.lima@empresa.com.br recebe “Acesso negado” ao abrir pasta interna do departamento',
              cue: 'Por se tratar de conta do mesmo tenant, a causa está em herança de permissões na biblioteca ou filiação ao grupo M365.',
            },
            abnormal: {
              label: 'Restrição de compartilhamento externo no SharePoint',
              output:
                'Aviso ao compartilhar com cliente@parceiro.com:\n“A política da sua organização não permite compartilhar com esses usuários”',
              cue: 'A mensagem indica bloqueio deliberado nas configurações de compartilhamento externo do site, lista de domínios ou Entra ID B2B.',
            },
            tip: 'Sempre que o compartilhamento externo for autorizado, prefira links de “Pessoas específicas” com data de expiração em vez de links anônimos abertos.',
          },
        },
      ),
      heranca_grupo: q(
        'O usuário interno abre o site principal normalmente, mas recebe “Acesso Negado” apenas em uma biblioteca, subpasta ou arquivo específico?',
        [
          'Peça ao usuário para abrir a página inicial do site do SharePoint (ex.: `https://empresa.sharepoint.com/sites/Projetos`) e comparar com o link da pasta específica que falha.',
          'Se tiver perfil de proprietário/admin, abra Configurações da biblioteca › Permissões desta biblioteca (ou Gerenciar Acesso na pasta) e veja se aparece “Esta pasta tem permissões exclusivas”.',
        ],
        'Quando o site inteiro abre e só uma pasta falha, houve quebra de herança (permissão exclusiva) naquela biblioteca/subpasta; quando o site inteiro recusa entrada, o usuário não faz parte do Grupo M365 ou grupo do SharePoint.',
        [
          'Sim, abre o site principal, mas falha somente em uma biblioteca, subpasta ou item específico.',
          'permissao_exclusiva',
        ],
        [
          'Não, o “Acesso Negado” ocorre logo na página inicial do site inteiro (ou o site está somente leitura).',
          'grupo_m365',
        ],
        {
          visual: 'win-onedrive-tray',
          learn: {
            purpose:
              'Identificar se o bloqueio interno vem de permissão exclusiva (herança quebrada) em uma subpasta ou de ausência no Grupo Microsoft 365 do site.',
            eliminates:
              'Evita incluir o usuário no grupo geral de Membros do site inteiro quando ele precisava de acesso apenas a uma subpasta isolada (ou vice-versa).',
            riskIfSkipped:
              'Conceder acesso amplo a todo o site de um setor sem necessidade, violando o princípio do menor privilégio.',
            beginnerTip:
              'No SharePoint, a ferramenta “Verificar Permissões” nas configurações avançadas mostra exatamente de qual grupo ou regra vem o acesso (ou a falta dele) de um usuário.',
            beginnerTerms: ['Entra ID', 'Active Directory (AD)'],
          },
          example: {
            normal: {
              label: 'Herança quebrada apenas na subpasta',
              output:
                'Site /sites/Operacoes → abre normalmente\nPasta /sites/Operacoes/Documentos/Contratos → “Esta pasta tem permissões exclusivas” · Acesso Negado',
              cue: 'A falha localizada em um único nível comprova quebra de herança na biblioteca ou subpasta específica.',
            },
            abnormal: {
              label: 'Bloqueio em todo o site do SharePoint',
              output:
                'https://empresa.sharepoint.com/sites/Operacoes → “Você precisa de permissão para acessar este site”',
              cue: 'Recusa na raiz do site aponta que o usuário não pertence ao Grupo Microsoft 365 ou ao grupo de Visitantes/Membros daquele site.',
            },
            tip: 'Cuidado ao clicar em “Excluir permissões exclusivas”: isso restaura a herança e pode expor arquivos restritos (como folhas de pagamento ou contratos) para todos os membros do site.',
          },
        },
      ),
      sessao_conta_errada: r(
        'Conflito de conta ou cookies antigos no navegador',
        'O usuário já tem a permissão correta no SharePoint, mas o navegador está reutilizando a sessão de outra conta Microsoft (pessoal ou de outro tenant) salva no perfil.',
        [
          'Clique na foto/avatar no canto superior direito da tela do Microsoft 365 no navegador normal e clique em **Sair** de todas as contas pessoais ou antigas.',
          'Crie um perfil dedicado de trabalho no Edge ou Chrome exclusivamente para a conta corporativa, separando sessões pessoais.',
          'Se preferir manter o perfil atual, limpe cookies e cache apenas dos sites `sharepoint.com`, `microsoftonline.com` e `office.com` (evitando apagar senhas salvas de outros sistemas).',
          'Feche todas as janelas do navegador, reabra o link oficial do SharePoint e faça login somente com a conta corporativa.',
        ],
        'Abra a URL do SharePoint na janela normal do navegador e confirme que a barra superior mostra o e-mail corporativo correto e o conteúdo carrega sem erro.',
        'Se o navegador voltar a trocar para outra conta automaticamente por SSO local incorreto, encaminhe ao N2 para revisar Contas › Acessar trabalho ou escola no Windows.',
        { visual: 'win-browser-cache' },
      ),
      politica_externo: r(
        'Política de compartilhamento externo do tenant ou site bloqueando convidados',
        'As configurações de compartilhamento externo no SharePoint Admin Center, no site específico ou nas políticas de colaboração externa (B2B) do Entra ID restringem links externos ou o domínio do convidado.',
        [
          'Anote a URL exata do site do SharePoint, o domínio de e-mail do usuário externo e o texto exato do aviso de bloqueio.',
          'Verifique se existe um site dedicado/homologado para troca de arquivos com terceiros (muitas empresas bloqueiam externos em sites internos e liberam apenas em sites de “Extranet” ou “Projetos Externos”).',
          'Para administradores: compare o nível de compartilhamento global do SharePoint com o nível do site específico (o mais restritivo sempre prevalece) e confira se há lista de domínios permitidos/bloqueados ou bloqueio B2B no Entra ID.',
          'Caso o compartilhamento externo seja aprovado formalmente, utilize links de **Pessoas específicas** com MFA/código único e prazo de expiração.',
        ],
        'Após ajuste aprovado (ou uso do site homologado para externos), valide que o convidado externo consegue abrir apenas o recurso autorizado.',
        'Encaminhe para Colaboração/Segurança da Informação com a URL do site, o e-mail/domínio do convidado, a justificativa de negócio e a aprovação do gestor proprietário.',
        {
          visual: 'win-onedrive-tray',
          danger:
            'Nunca burle bloqueios de compartilhamento externo enviando documentos corporativos por contas pessoais, WhatsApp pessoal ou serviços de nuvem não aprovados.',
        },
      ),
      permissao_exclusiva: r(
        'Permissão exclusiva (quebra de herança) em biblioteca, subpasta ou arquivo',
        'A biblioteca ou subpasta deixou de herdar permissões do site principal e possui uma lista própria que não inclui o usuário ou o concede apenas em modo “Acesso Limitado” / Leitura.',
        [
          'Identifique o proprietário do site/biblioteca e confira em Configurações avançadas da pasta › **Verificar Permissões** exatamente qual nível o usuário possui hoje.',
          'Conceda acesso apenas ao nível necessário (Leitura ou Colaboração/Edição) preferencialmente via grupo de segurança ou grupo do SharePoint, evitando permissões diretas avulsas difíceis de auditar.',
          'Não restaure a herança (“Excluir permissões exclusivas”) sem confirmar com o gestor que não há documentos confidenciais naquela pasta.',
          'Peça ao usuário para atualizar a página (`Ctrl + F5`) ou reabrir o link após o ajuste.',
        ],
        'Confirme com o usuário a abertura (e edição, se autorizada) de um arquivo na pasta específica sem exibir Acesso Negado.',
        'Se o usuário aparece com permissão correta em “Verificar Permissões” mas continua bloqueado (ex.: bloqueio de rótulo de confidencialidade/Purview ou check-out), escale ao N2 de Colaboração/Segurança.',
        { visual: 'win-onedrive-tray' },
      ),
      grupo_m365: r(
        'Ausência no Grupo Microsoft 365 ou nível de acesso insuficiente no site',
        'O usuário não pertence ao Grupo Microsoft 365 vinculado ao site (equipe do Teams / site de equipe) ou está alocado apenas no grupo Visitantes (somente leitura) em vez de Membros.',
        [
          'Confirme se o site está conectado a uma Equipe do Microsoft Teams (nesse caso, gerenciar membros pela própria equipe do Teams mantém SharePoint, Teams e calendário do grupo sincronizados).',
          'Verifique com o proprietário do site qual papel deve ser atribuído: **Visitantes** (leitura), **Membros** (edição/colaboração) ou **Proprietários** (gestão de permissões — apenas para responsáveis).',
          'Caso o acesso seja controlado por grupo dinâmico ou grupo do Active Directory/Entra ID, valide se o atributo do usuário ou a inclusão no grupo já foi replicada.',
          'Aguarde alguns minutos após a inclusão no grupo e peça ao titular para reabrir o site (ou recarregar em janela anônima para renovar o token).',
        ],
        'Valide que o usuário acessa a raiz do site e consegue executar a ação esperada (visualizar ou editar arquivos) conforme o papel aprovado.',
        'Encaminhe à equipe de Acessos/SharePoint com a URL do site, o UPN do usuário, o grupo/nível solicitado (Visitante ou Membro) e a aprovação do proprietário do site.',
        { visual: 'win-onedrive-tray' },
      ),
    },
  },
  {
    id: 'licenca_m365',
    title: 'Produto não licenciado e ativação Microsoft 365',
    description:
      'Verificação de licença no portal, limite de 5 dispositivos, Shared Computer Activation (RDS/VDI) e diagnóstico dsregcmd.',
    keywords:
      'produto nao licenciado ativacao microsoft 365 office 5 dispositivos shared computer activation sca rds vdi dsregcmd prt licenca',
    category: 9,
    icon: 'lock',
    tier: 'N2',
    platform: 'Nuvem/M365',
    specialty: 'microsoft-365',
    danger:
      'Nunca utilize ativadores piratas, scripts KMS não oficiais ou chaves de terceiros — além de violar licenciamento, comprometem a segurança.',
    nodes: {
      start: q(
        'No portal da conta (portal.office.com › Exibir conta › Assinaturas), o usuário possui licença ativa para aplicativos desktop do Microsoft 365?',
        [
          'Peça ao titular para abrir `portal.office.com` (ou `myaccount.microsoft.com`), clicar no avatar › **Exibir conta** › **Assinaturas**.',
          'Confirme se a lista exibe explicitamente **“A versão mais recente da área de trabalho do Office”** (presente em planos como Business Standard/Premium, M365 Apps, E3 ou E5 — ausente em planos somente Web como E1/F1).',
        ],
        'Sem a atribuição da licença desktop na nuvem, nenhum reparo local no Windows ou no Office conseguirá ativar os aplicativos instalados.',
        [
          'Sim, a assinatura desktop do Microsoft 365 consta ativa no portal do usuário.',
          'rds_ou_dispositivos',
        ],
        [
          'Não, o usuário tem apenas plano Web/Exchange, sem licença desktop ou com assinatura ausente.',
          'sem_licenca_desktop',
        ],
        {
          visual: 'win-outlook-office',
          learn: {
            purpose:
              'Validar diretamente na origem (portal de Assinaturas do Microsoft 365) se a conta realmente possui direito de ativar o Office instalado.',
            eliminates:
              'Quando falta licença desktop no portal, elimina troubleshooting local inútil no registro, credenciais ou reinstalação do Office.',
            riskIfSkipped:
              'Limpar cache, reinstalar Microsoft 365 e gastar horas em uma conta que possui apenas licença E1/F1 (somente navegador).',
            beginnerTip:
              'A frase-chave em Assinaturas que confirma direito ao Word/Excel/Outlook instalados é “A versão mais recente da área de trabalho do Office”.',
            beginnerTerms: ['Entra ID'],
          },
          example: {
            normal: {
              label: 'Licença desktop atribuída corretamente no portal',
              output:
                'myaccount.microsoft.com › Assinaturas:\nMicrosoft 365 E3 → inclui “A versão mais recente da área de trabalho do Office”',
              cue: 'Com a licença desktop confirmada na nuvem, a falha de ativação está nos limites de dispositivos, modo RDS/VDI ou token/cache local.',
            },
            abnormal: {
              label: 'Plano sem direito a aplicativos instalados ou sem licença',
              output:
                'myaccount.microsoft.com › Assinaturas:\nMicrosoft 365 F1 / Office 365 E1 (somente Web) ou “Você não tem licenças atribuídas”',
              cue: 'A ausência da linha de aplicativos desktop comprova que o usuário precisa de atribuição ou upgrade de licença pelo time de Acessos.',
            },
            tip: 'Enquanto aguarda atribuição da licença desktop, o usuário pode continuar editando documentos pelo navegador em portal.office.com.',
          },
        },
      ),
      rds_ou_dispositivos: q(
        'O Office está rodando em servidor compartilhado (RDS / VDI) ou a conta já atingiu o limite de 5 dispositivos ativados?',
        [
          'Em `myaccount.microsoft.com` › **Aplicativos e dispositivos** › **Dispositivos**, conte quantos PCs/Macs aparecem ativos (cada licença Microsoft 365 permite ativar até 5 computadores simultaneamente).',
          'Verifique também se o usuário está conectado em um servidor compartilhado (Remote Desktop Services / Citrix / VDI não persistente), onde o Office exige **Shared Computer Activation (SCA)** habilitado na instalação.',
        ],
        'Estourar os 5 dispositivos ou usar instalação padrão em servidor RDS/VDI dispara “Produto Não Licenciado” mesmo quando a conta e o Entra ID estão saudáveis.',
        [
          'Sim, atingiu 5 dispositivos ativos ou o erro ocorre em servidor compartilhado RDS/VDI.',
          'sca_ou_limite5',
        ],
        [
          'Não, é uma estação individual comum com menos de 5 dispositivos ativos na conta.',
          'dsreg_status',
        ],
        {
          visual: 'win-rdp',
          learn: {
            purpose:
              'Verificar restrições de contagem de ativações (5 máquinas) e o requisito especial de Shared Computer Activation (SCA) em ambientes multiusuário.',
            eliminates:
              'Evita redefinir token do Entra ID quando o bloqueio vem de limite de ativações antigas ou falta de SCA no servidor RDS/VDI.',
            riskIfSkipped:
              'Fazer logoff/login repetido em servidor Terminal Server sem SCA nunca ativa o Office (ou trava a ativação para todos os usuários do servidor).',
            beginnerTip:
              'Notebooks antigos trocados pela TI continuam ocupando vaga na lista de 5 dispositivos até que o usuário clique em “Sair” naquele equipamento antigo pelo portal.',
            beginnerTerms: ['Entra ID', 'Active Directory (AD)'],
          },
          example: {
            normal: {
              label: 'Estação individual dentro do limite de ativações',
              output:
                'Dispositivos ativos no portal: 2 de 5 (Notebook atual + Desktop casa)\nEstação Windows 11 dedicada (não é RDS/VDI)',
              cue: 'Dentro do limite de 5 dispositivos e fora de RDS/VDI, o diagnóstico avança para o estado do registro no Entra ID (dsregcmd).',
            },
            abnormal: {
              label: 'Limite de 5 PCs atingido ou erro de computador compartilhado',
              output:
                'Dispositivos ativos: 5/5 (incluindo PCs antigos)\nou em RDS/VDI: “Este produto não pode ser usado em um computador compartilhado”',
              cue: 'Contagem cheia ou aviso de computador compartilhado direciona para desativação de PCs antigos ou habilitação de SCA com licença elegível.',
            },
            tip: 'Atenção: o recurso Shared Computer Activation (SCA) exige planos elegíveis (como Microsoft 365 Business Premium, Apps for Enterprise, E3 ou E5 — Business Standard não inclui SCA).',
          },
        },
      ),
      dsreg_status: q(
        'Na execução de `dsregcmd /status` na sessão do usuário, o dispositivo exibe `AzureAdPrt : YES` sem erros de registro/SSO?',
        [
          'Abra um Prompt de Comando comum (na sessão do próprio usuário afetado, sem “Executar como Administrador” de outra conta) e execute `dsregcmd /status`.',
          'Verifique no bloco **Device State** se o registro (`AzureAdJoined` ou `WorkplaceJoined`) está coerente com o padrão da empresa e no bloco **SSO State** se `AzureAdPrt` aparece como `YES`.',
        ],
        'O Primary Refresh Token (PRT) do Entra ID sustenta a ativação silenciosa do Microsoft 365; quando o PRT está `YES`, a falha fica restrita ao cache de licença do Office; quando está `NO`, o problema é na confiança do dispositivo com o Entra ID.',
        [
          'Sim, `AzureAdPrt : YES` e o estado do dispositivo no Entra ID está saudável.',
          'cache_licenca_office',
        ],
        [
          'Não, `AzureAdPrt : NO`, dispositivo desconectado ou há erro em Diagnostic Data.',
          'entra_prt_quebrado',
        ],
        {
          command: 'dsregcmd /status',
          visual: 'cmd-net-dsreg',
          learn: {
            purpose:
              'Validar a saúde do ingresso no Entra ID e do Primary Refresh Token (PRT) na sessão do usuário afetado.',
            eliminates:
              'Separa uma corrupção simples de cache/credencial local do Office de uma quebra na autenticação do dispositivo com o Entra ID ou TPM.',
            riskIfSkipped:
              'Limpar credenciais do Office repetidamente enquanto o dispositivo perdeu o PRT ou teve a chave do TPM invalidada.',
            beginnerTip:
              'Sempre rode `dsregcmd /status` na sessão do próprio usuário: se rodar como conta de administrador, o `AzureAdPrt` mostrado será o do admin, não o do usuário.',
            beginnerTerms: ['Entra ID', 'TPM'],
          },
          example: {
            normal: {
              label: 'SSO / PRT saudável no Entra ID',
              output:
                'Device State:\n   AzureAdJoined : YES\nSSO State:\n   AzureAdPrt    : YES',
              cue: 'Com o dispositivo registrado e PRT ativo, a origem do “Produto Não Licenciado” fica concentrada no cache de ativação/credenciais do próprio Office.',
            },
            abnormal: {
              label: 'PRT ausente ou erro de registro Entra ID',
              output:
                'SSO State:\n   AzureAdPrt    : NO\nDiagnostic Data:\n   Error Message : 0x80090016 (Keyset does not exist / TPM)',
              cue: 'PRT ausente ou erro 80090016/CAA2000B aponta quebra de confiança do dispositivo ou token do Entra ID, exigindo reparo antes de ativar o Office.',
            },
            tip: 'Confira também no bloco `SSO State` a linha `AzureAdPrtUpdateTime`: se estiver desatualizada há dias ou vazia, o Windows não está renovando o token na nuvem.',
          },
        },
      ),
      sem_licenca_desktop: r(
        'Conta sem licença de aplicativos desktop ou assinatura expirada',
        'A conta corporativa não possui plano com direito ao Microsoft 365 instalado (ex.: plano somente Web F1/E1) ou a atribuição de licença foi removida/expirada no tenant.',
        [
          'Anote o e-mail corporativo (UPN), o plano exibido em `myaccount.microsoft.com` › Assinaturas e o produto listado em Word/Excel › Arquivo › Conta.',
          'Confirme se a atribuição na empresa é feita por **Licenciamento Baseado em Grupo** no Entra ID (nesse caso, conferir se há erro de licença esgotada no grupo).',
          'Enquanto o time de Acessos/Licenciamento regulariza o plano, oriente o usuário a editar documentos pelo **Word/Excel/PowerPoint Web** em `portal.office.com`.',
          'Assim que a licença desktop for atribuída, clique em Arquivo › Conta › **Atualizar Licença** e reinicie os aplicativos do Office.',
        ],
        'Confirme em Assinaturas a entrada “A versão mais recente da área de trabalho do Office” e valide a edição local sem barra vermelha no Word/Excel.',
        'Encaminhe à equipe de Licenciamento/Acessos Microsoft 365 com o UPN, matrícula/centro de custo e print da tela de Assinaturas.',
        {
          visual: 'win-activation',
          danger:
            'Nunca use ativadores paralelos ou scripts KMS não oficiais para remover o aviso de Produto Não Licenciado.',
        },
      ),
      sca_ou_limite5: r(
        'Limite de 5 dispositivos atingido ou Shared Computer Activation (SCA) em RDS/VDI',
        'O usuário esgotou as 5 ativações simultâneas permitidas pela licença ou está usando o Office em servidor RDS/VDI sem o modo Shared Computer Activation habilitado corretamente.',
        [
          'Se for **limite de 5 dispositivos**, peça ao titular para abrir `myaccount.microsoft.com` › Aplicativos e dispositivos › **Dispositivos** e clicar em **Sair** nos computadores antigos ou que não utiliza mais.',
          'Em seguida, no computador atual, feche todos os apps do Office, reabra o Word › Arquivo › Conta › **Atualizar Licença** e valide a ativação.',
          'Se for ambiente **RDS / Terminal Server / VDI**, confirme primeiro que a licença do usuário suporta SCA (ex.: Microsoft 365 Apps for Enterprise, E3, E5 ou Business Premium).',
          'Valide com o N2/Infra de Servidores se a instalação do Office no host compartilhado está configurada com `SharedComputerLicensing=1` (via ODT/GPO/Intune) e se o token de licença grava em pasta persistente ou renovável.',
        ],
        'Abra Word ou Excel no equipamento/sessão RDS, confira Arquivo › Conta › Sobre o Word (em RDS deve constar “Ativação de Computador Compartilhado”) e valide a edição.',
        'Em servidores RDS/VDI sem SCA habilitado ou com erro de pasta de token, escale ao N2 de Infraestrutura/M365 informando o nome do servidor, o plano do usuário e o erro exibido.',
        { visual: 'win-rdp' },
      ),
      cache_licenca_office: r(
        'Cache local de licenciamento ou credencial do Office corrompida',
        'A licença e o PRT do Entra ID estão saudáveis, mas credenciais antigas no cofre do Windows ou tokens locais de licenciamento do Office estão travando a renovação da ativação.',
        [
          'Em qualquer app do Office (Arquivo › Conta), clique em **Sair** de todas as contas listadas e feche completamente Word, Excel, PowerPoint, Outlook e Teams.',
          'Execute `cmdkey /list` (ou abra Painel de Controle › **Gerenciador de Credenciais** › Credenciais do Windows) e remova somente entradas antigas de `MicrosoftOffice16_Data` associadas à conta afetada.',
          'Confirme a data/hora correta do Windows e reabra o Word, pedindo ao titular para fazer login com a conta corporativa e concluir o MFA.',
          'Clique em Arquivo › Conta › **Atualizar Licença** e reinicie o aplicativo para gravar o novo token de ativação.',
        ],
        'Abra um documento novo no Word/Excel, confirme ausência de barra vermelha/amarela em Arquivo › Conta e valide edição e salvamento.',
        'Se o aviso “Produto Não Licenciado” persistir após limpar credenciais do Office, encaminhe ao N2 para limpeza controlada do cache de licenciamento (`%localappdata%\\Microsoft\\Office\\16.0\\Licensing`) ou Reparo Online.',
        { command: 'cmdkey /list', visual: 'win-credman' },
      ),
      entra_prt_quebrado: r(
        'Token SSO (PRT) ou registro do dispositivo no Entra ID comprometido',
        'Sem um Primary Refresh Token válido (`AzureAdPrt : NO`) ou com erro de TPM/dispositivo desabilitado no Entra ID, o Microsoft 365 não consegue renovar o token de ativação em segundo plano.',
        [
          'Salve a saída de `dsregcmd /status` (anote `DeviceId`, `AzureAdJoined`, `DomainJoined`, `AzureAdPrt` e qualquer código em `Diagnostic Data`, como `0x80090016` ou `CAA2000B`).',
          'Abra Configurações › Contas › **Acessar trabalho ou escola**, verifique se há botão “Corrigir agora” para reautenticar a conta corporativa e confira se o relógio do Windows está sincronizado.',
          'Confirme se não existe bloqueio de Acesso Condicional (ex.: dispositivo marcado como não conforme no Intune ou desabilitado no Entra ID) impedindo a emissão de token para o Office.',
          'Evite desconectar manualmente um computador ingressado no Entra ID/Híbrido sem orientação do N2 — se necessário, o N2 validará o objeto do dispositivo no portal Entra ID e reparará o registro de forma controlada.',
        ],
        'Após correção da conta/registro, rode `dsregcmd /status` confirmando `AzureAdPrt : YES` e reabra o Office validando a ativação em Arquivo › Conta.',
        'Encaminhe ao N2 de Identidades/Entra ID anexando a saída completa de `dsregcmd /status`, o nome da estação e o código exato exibido na janela de ativação.',
        { command: 'dsregcmd /status', visual: 'cmd-net-dsreg' },
      ),
    },
  },
  {
    id: 'intune_conformidade',
    title: 'Microsoft Intune / Portal da Empresa não sincroniza',
    description:
      'Dispositivo não conforme bloqueando M365, checagem de BitLocker, Antivírus e Windows Update, sincronização manual e logs MDM.',
    keywords:
      'intune portal da empresa company portal nao conforme compliance bitlocker defender windows update mdm acesso condicional sincronizar',
    category: 9,
    icon: 'shield',
    tier: 'N2',
    platform: 'Nuvem/M365',
    specialty: 'microsoft-365',
    danger:
      'Nunca desative BitLocker, TPM ou antivírus corporativo na tentativa de destravar o acesso — isso agrava a não conformidade e viola a segurança.',
    nodes: {
      start: q(
        'O Portal da Empresa (ou o bloqueio de Acesso Condicional no M365) já informa explicitamente qual requisito deixou o dispositivo “Não conforme”?',
        [
          'Abra o aplicativo **Portal da Empresa** (Company Portal) › **Dispositivos** › clique no computador atual e leia o motivo em destaque (ex.: criptografia BitLocker, antivírus/Defender, versão mínima do Windows ou firewall).',
          'Se o usuário só viu erro ao abrir Outlook/Teams (“Seu dispositivo não atende às políticas de conformidade”), clique em “Verificar acesso” no Portal da Empresa para exibir a lista de pendências.',
        ],
        'Quando o Portal da Empresa já lista a causa da não conformidade, atacar diretamente o requisito pendente destrava o acesso ao M365 muito mais rápido do que investigar o canal MDM.',
        [
          'Sim, o Portal da Empresa aponta o requisito específico que deixou o PC não conforme.',
          'requisito_seguranca',
        ],
        [
          'Não mostra requisito claro; o Portal não sincroniza, trava em erro ou não atualiza o status.',
          'sync_mdm_manual',
        ],
        {
          visual: 'n2-intune-compliance',
          learn: {
            purpose:
              'Ler o motivo exato de não conformidade exibido no Portal da Empresa antes de investigar falhas do agente MDM do Intune.',
            eliminates:
              'Quando o motivo já está listado (como Windows desatualizado ou BitLocker pausado), elimina suspeita de quebra de inscrição MDM.',
            riskIfSkipped:
              'Tentar reinscrever o equipamento no Intune enquanto o bloqueio era apenas uma atualização cumulativa pendente ou reinício aguardado pelo Windows Update.',
            beginnerTip:
              'Conformidade do Intune é ligada ao Acesso Condicional do Entra ID: se o PC ficar vermelho (“Não conforme”), Teams, Outlook e OneDrive podem bloquear o login até regularizar.',
            beginnerTerms: ['Entra ID', 'BitLocker'],
          },
          example: {
            normal: {
              label: 'Pendência específica exibida pelo Portal da Empresa',
              output:
                'Portal da Empresa › Dispositivos › NB-FIN-0142: Não conforme\nPendência: “Criptografia necessária (BitLocker)” ou “Atualizar Windows para versão mínima”',
              cue: 'A indicação direta do requisito aponta exatamente o ajuste de segurança ou atualização necessário na máquina.',
            },
            abnormal: {
              label: 'Erro genérico de sincronização sem detalhe de requisito',
              output:
                'Portal da Empresa: “Não foi possível sincronizar” / última verificação há 12 dias\n(sem lista clara de requisitos pendentes)',
              cue: 'Falha ao atualizar o status ou data parada há dias direciona para teste manual de sincronização MDM e coleta de logs.',
            },
            tip: 'Verifique também no Portal da Empresa se não existem dois registros duplicados para o mesmo notebook (comum após formatação sem limpeza no Intune).',
          },
        },
      ),
      requisito_seguranca: q(
        'A pendência apontada pelo Intune envolve BitLocker (criptografia), Antivírus/Defender ou versão/atualização do Windows Update?',
        [
          'Confira na lista do Portal da Empresa se o item vermelho menciona criptografia de disco (BitLocker), proteção contra malware/Microsoft Defender (definições desatualizadas ou proteção em tempo real parada) ou build mínima do Windows.',
          'Verifique rapidamente em Segurança do Windows e em Configurações › Windows Update se há alertas amarelos/vermelhos ou reinício pendente.',
        ],
        'BitLocker, Antivírus e Windows Update compõem a grande maioria das políticas de conformidade corrigíveis diretamente na estação antes de qualquer escalonamento ao administrador Intune.',
        [
          'Sim, a pendência é de BitLocker, Antivírus/Defender ou Windows Update.',
          'corrigir_conformidade',
        ],
        [
          'Não, aponta outro bloqueio (política customizada, jailbreak/SO não suportado ou período de carência expirado).',
          'politica_compliance_n2',
        ],
        {
          visual: 'win-bitlocker',
          learn: {
            purpose:
              'Confirmar se o requisito que derrubou a conformidade pertence aos três controles padrão corrigíveis na estação (BitLocker, Defender e Windows Update).',
            eliminates:
              'Separa rapidamente ajustes operacionais locais de políticas avançadas de conformidade, scripts customizados ou dispositivos bloqueados no console Intune.',
            riskIfSkipped:
              'Escalar chamados simples de Windows Update pendente ou deixar de escalar um equipamento com hardware/TPM incompatível.',
            beginnerTip:
              'Às vezes o BitLocker está criptografado, mas ficou “Suspenso” após atualização de BIOS — retomar a proteção e sincronizar devolve a conformidade.',
            beginnerTerms: ['BitLocker', 'TPM'],
          },
          example: {
            normal: {
              label: 'Pendência de BitLocker, Defender ou Windows Update',
              output:
                'Segurança do Windows › Proteção contra vírus: definições vencidas há 7 dias\nou Windows Update: “Reinicialização pendente para concluir atualização”',
              cue: 'Pendências locais visíveis de BitLocker, Defender ou Windows Update podem ser sanadas na própria estação e reavaliadas em seguida.',
            },
            abnormal: {
              label: 'Política customizada ou divergência administrativa',
              output:
                'BitLocker ativo, Defender atualizado e Windows na última build, porém Intune acusa “Política corporativa não atendida” ou “Dispositivo marcado para retirada”',
              cue: 'Quando os controles locais estão íntegros mas o portal segue bloqueando, o ajuste depende do console administrativo do Intune.',
            },
            tip: 'Após concluir um Windows Update grande ou retomar o BitLocker, reinicie o equipamento antes de acionar “Verificar acesso” no Portal da Empresa.',
          },
        },
      ),
      sync_mdm_manual: q(
        'Ao forçar a sincronização manual em Configurações › Contas › Acessar trabalho ou escola › Informações › Sincronizar, a data de sincronização atualiza sem erro?',
        [
          'Abra Configurações (`ms-settings:workplace`) › **Acessar trabalho ou escola** › clique na conta corporativa gerenciada › clique em **Informações**.',
          'Role até “Status da sincronização do dispositivo” e clique em **Sincronizar**; aguarde até 2 minutos e observe se a data/hora atualiza com sucesso ou retorna mensagem de falha.',
        ],
        'A sincronização nativa em “Acessar trabalho ou escola” testa diretamente o canal MDM do Windows sem depender da interface do app Portal da Empresa.',
        [
          'Sim, a sincronização manual concluiu e atualizou a data/hora sem erro.',
          'propagacao_intune',
        ],
        [
          'Não, o botão Sincronizar falha com erro, não existe botão “Informações” (sem MDM) ou trava sem atualizar.',
          'falha_mdm_logs',
        ],
        {
          command: 'ms-settings:workplace',
          visual: 'win-cert-proxy-profile',
          learn: {
            purpose:
              'Testar o canal MDM nativo do Windows diretamente nas Configurações de conta para separar atraso do Portal da Empresa de quebra real na comunicação com o Intune.',
            eliminates:
              'Quando o botão Sincronizar nativo funciona, descarta quebra do serviço MDM e aponta apenas atraso de propagação ou renovação de token.',
            riskIfSkipped:
              'Desconectar a conta corporativa ou formatar a estação quando o canal MDM na verdade está respondendo normalmente.',
            beginnerTip:
              'Se ao clicar na conta corporativa em “Acessar trabalho ou escola” só aparecer “Desconectar” (sem o botão “Informações”), a máquina não está inscrita no gerenciamento MDM do Intune.',
            beginnerTerms: ['Entra ID', 'Proxy', 'VPN'],
          },
          example: {
            normal: {
              label: 'Sincronização MDM manual concluída com êxito',
              output:
                'Status da sincronização do dispositivo:\n“A sincronização foi bem-sucedida” · Última sincronização: hoje às 10:42',
              cue: 'O sucesso na sincronização nativa comprova que o canal MDM com o Intune está ativo, restando reavaliar conformidade e renovar o token.',
            },
            abnormal: {
              label: 'Falha no canal MDM ou ausência de inscrição',
              output:
                '“A sincronização não pôde ser iniciada (0x801800xx / 0x80072ee7)”\n(ou botão “Informações” inexistente na conta corporativa)',
              cue: 'Erro direto na sincronização MDM exige revisar conectividade/relógio e coletar logs do DeviceManagement no Visualizador de Eventos.',
            },
            tip: 'Na mesma tela de “Informações”, existe a opção “Criar relatório” que gera o pacote oficial `MDMDiagReport` pronto para envio ao N2.',
          },
        },
      ),
      corrigir_conformidade: r(
        'Regularizar BitLocker, Antivírus/Defender ou Windows Update para restaurar conformidade',
        'O Intune marcou o computador como não conforme porque um controle essencial de segurança (criptografia BitLocker, proteção antivírus atualizada ou patch de segurança do Windows) está pendente ou pausado.',
        [
          'Para **Windows Update**: abra `ms-settings:windowsupdate`, instale atualizações pendentes (especialmente cumulativas de segurança) e reinicie o equipamento se houver reinício pendente.',
          'Para **Antivírus/Defender**: abra Segurança do Windows › Proteção contra vírus e ameaças, confirme que a proteção em tempo real está ativa e clique em **Verificar se há atualizações** de definições.',
          'Para **BitLocker**: verifique em Painel de Controle › Criptografia de Unidade de Disco BitLocker se a unidade `C:` está protegida e ativa (se estiver suspensa, clique em **Retomar proteção**; nunca desligue o BitLocker sem orientação).',
          'Após regularizar os itens, reinicie a estação se necessário, abra o Portal da Empresa › Dispositivos › clique em **Verificar acesso** e aguarde a reavaliação.',
        ],
        'Confirme no Portal da Empresa que o dispositivo mudou para o selo verde “Conforme” e valide a abertura do Outlook/Teams sem bloqueio de Acesso Condicional.',
        'Se o controle exigir privilégio administrativo bloqueado (ex.: ativar BitLocker ou corrigir TPM/Windows Update com erro), encaminhe ao N2 levando o nome da estação e o requisito listado no Portal da Empresa.',
        {
          command: 'ms-settings:windowsupdate',
          visual: 'win-update',
          danger:
            'Jamais desative BitLocker, firewall ou antivírus corporativo para tentar contornar o aviso do Intune.',
        },
      ),
      politica_compliance_n2: r(
        'Não conformidade por política específica ou divergência no console Intune',
        'Os requisitos básicos locais aparentam conformes, mas o dispositivo continua marcado como não conforme por regra corporativa específica, registro duplicado, sistema fora do ciclo de suporte ou período de carência vencido.',
        [
          'Execute `dsregcmd /status` e anote o `DeviceId` e o estado de ingresso (`AzureAdJoined` / `DomainJoined`) para cruzamento exato no console do Intune e do Entra ID.',
          'No Portal da Empresa › Dispositivos, verifique se o usuário possui mais de um registro para o mesmo equipamento ou se a política cita exigência específica (ex.: Firewall do Windows, Secure Boot, TPM 2.0 ou script de conformidade customizado).',
          'Acione uma sincronização manual em Configurações › Contas › Acessar trabalho ou escola › Informações › Sincronizar e registre o horário exato.',
          'Documente o print da tela do bloqueio de Acesso Condicional (incluindo `Correlation ID` e `Timestamp` em “Mais detalhes”, se disponíveis).',
        ],
        'Após o N2 validar ou ajustar o objeto/política no Intune, clique em “Verificar acesso” no Portal da Empresa e confirme o retorno ao estado Conforme.',
        'Encaminhe ao N2 de Endpoint/Intune anexando o `DeviceId` do `dsregcmd /status`, o patrimônio, o UPN do usuário e o print da pendência exibida no Portal da Empresa.',
        { command: 'dsregcmd /status', visual: 'cmd-net-dsreg' },
      ),
      propagacao_intune: r(
        'Sincronização MDM concluída — reavaliar conformidade e renovar token M365',
        'O canal MDM respondeu com sucesso, mas a atualização de status entre o Intune, o Entra ID e os tokens locais dos aplicativos Microsoft 365 ainda não refletiu na sessão.',
        [
          'Abra o **Portal da Empresa** › Configurações › clique em **Sincronizar** e depois acesse Dispositivos › clique em **Verificar acesso**.',
          'Aguarde cerca de 5 a 15 minutos para o serviço de conformidade atualizar o atributo `IsCompliant` do dispositivo no Entra ID.',
          'Rode `dsregcmd /status` para confirmar `AzureAdPrt : YES` e reinicie os aplicativos afetados (ou faça logoff e novo logon no Windows) para que obtenham um novo token refletindo o status Conforme.',
          'Teste abrir o Outlook Web ou Teams Web em uma janela anônima (`Ctrl + Shift + N`) para confirmar imediatamente que o bloqueio de Acesso Condicional foi removido.',
        ],
        'Confirme status “Conforme” no Portal da Empresa e abertura normal do Outlook, Teams e OneDrive sem tela de bloqueio.',
        'Se após 30 minutos com sincronização bem-sucedida o Acesso Condicional continuar bloqueando, escale ao N2 de Identidades/Intune com a saída de `dsregcmd /status` e o `Correlation ID` do erro.',
        { command: 'dsregcmd /status', visual: 'cmd-net-dsreg' },
      ),
      falha_mdm_logs: r(
        'Falha na sincronização MDM — validação de rede/certificado e coleta de logs do Intune',
        'O serviço de gerenciamento MDM do Windows não consegue falar com o Microsoft Intune devido a certificado de gerenciamento expirado, bloqueio de proxy/firewall, horário incorreto ou perda de inscrição.',
        [
          'Confira se a data/hora do Windows está sincronizada e se o acesso à internet (e proxy/VPN corporativo) está funcionando sem bloqueio para endpoints do Microsoft Intune.',
          'Em Configurações › Contas › Acessar trabalho ou escola › Informações, clique em **Criar relatório** para gerar o pacote de diagnóstico em `C:\\Users\\Public\\Documents\\MDMDiagnostics\\MDMDiagReport.html` (se “Informações” não existir, o PC perdeu a inscrição MDM).',
          'Abra o Visualizador de Eventos (`eventvwr.msc`) › Logs de Aplicativos e Serviços › Microsoft › Windows › **DeviceManagement-Enterprise-Diagnostics-Provider** › **Admin** e anote os eventos de Erro mais recentes (Event ID e código hexadecimal `0x8018xxxx`).',
          'Registre também a saída de `dsregcmd /status` sem desconectar a conta corporativa por conta própria antes da orientação do N2.',
        ],
        'Após a correção pelo N2 (ou normalização de rede/certificado), execute nova sincronização manual em “Acessar trabalho ou escola” confirmando data atualizada sem erros.',
        'Encaminhe ao N2 de Endpoint/Intune anexando o `MDMDiagReport.html`, os eventos de erro do log `DeviceManagement-Enterprise-Diagnostics-Provider/Admin`, a saída de `dsregcmd /status` e o patrimônio do equipamento.',
        { command: 'eventvwr.msc', visual: 'win-eventvwr' },
      ),
    },
  },
]
