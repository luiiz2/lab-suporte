import { q, result as r, type Flow } from '../model'

export const identityAdFlows: Flow[] = [
  {
    id: 'confianca_ad',
    title: 'Relação de confiança quebrada com o domínio',
    description:
      'Falha de canal seguro entre estação e controlador de domínio, validação de rede/DNS e reingresso controlado.',
    keywords:
      'relacao confianca trust dominio ad Test-ComputerSecureChannel netlogon canal seguro reingresso active directory 5719 5722',
    category: 8,
    icon: 'shieldalert',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'identidade-ad',
    danger:
      'Não remova o computador do domínio antes de confirmar rede/DNS do controlador de domínio, existência de conta administrativa local (ou LAPS), backup dos arquivos e disponibilidade da chave de recuperação BitLocker.',
    nodes: {
      start: q(
        'A estação alcança a rede corporativa e resolve os registros DNS do domínio interno?',
        [
          'Entre com uma conta administrativa local autorizada (ou LAPS) se o logon de domínio estiver bloqueado e confirme conexão na rede interna ou VPN corporativa (evite Wi-Fi de visitantes).',
          'No Prompt de Comando, execute ipconfig /all para conferir se o DNS aponta para o servidor interno e rode o comando abaixo trocando empresa.local pelo FQDN do domínio.',
        ],
        'Sem DNS interno apontando para os controladores de domínio, o Windows não localiza o AD e pode exibir erro de canal seguro mesmo quando a conta de computador está íntegra.',
        ['Resolve o domínio interno pelos servidores DNS corporativos.', 'canal'],
        ['Sem DNS corporativo, fora da rede/VPN ou consulta retorna erro/timeout.', 'rede_dns'],
        {
          command: 'nslookup empresa.local',
          visual: 'cmd-nslookup',
          learn: {
            purpose:
              'Confirmar conectividade de rede e resolução de nomes internos do Active Directory antes de condenar o vínculo da estação com o domínio.',
            eliminates:
              'Descarta falsos diagnósticos de relação de confiança causados por Wi-Fi de visitantes, VPN desconectada ou servidor DNS doméstico configurado na placa.',
            riskIfSkipped:
              'Tentar reparar o canal seguro ou remover o PC do domínio sem alcançar o DNS corporativo falha e pode deixar a estação isolada sem conseguir reingressar.',
            beginnerTip:
              'Na saída do nslookup, verifique se o servidor consultado no topo é um DNS interno da empresa e se os IPs retornados abaixo correspondem aos controladores de domínio.',
            beginnerTerms: ['Active Directory (AD)', 'DNS', 'FQDN', 'VPN'],
          },
          example: {
            normal: {
              label: 'DNS interno resolve o domínio corporativo',
              output:
                'C:\\> nslookup empresa.local\nServidor:  dc01.empresa.local\nAddress:   10.10.0.10\n\nNome:    empresa.local\nAddresses:  10.10.0.10\n            10.10.0.11',
              cue: 'O servidor DNS interno responde e devolve os endereços IP dos controladores de domínio.',
            },
            abnormal: {
              label: 'DNS externo ou domínio interno inexistente',
              output:
                'C:\\> nslookup empresa.local\nServidor:  dns.google\nAddress:   8.8.8.8\n\n*** dns.google não encontrou empresa.local: Non-existent domain',
              cue: 'A estação consulta um DNS externo ou não consegue traduzir o domínio corporativo.',
            },
            tip: 'Sempre confira também os registros SRV (_ldap._tcp.dc._msdcs.<dominio>) se o domínio raiz responder mas o serviço Netlogon não encontrar nenhum DC.',
          },
        },
      ),
      canal: q(
        'O comando Test-ComputerSecureChannel retorna True no PowerShell elevado?',
        [
          'Abra o Windows PowerShell como Administrador na estação afetada (enquanto conectada à rede corporativa ou VPN com alcance ao DC).',
          'Execute o comando abaixo para validar a senha da conta de computador no canal seguro do serviço Netlogon e observe o retorno True ou False.',
        ],
        'Test-ComputerSecureChannel testa diretamente a autenticação da conta de máquina com o controlador de domínio, separando quebra real de confiança de falhas de sessão do usuário.',
        ['Retornou True — o canal seguro com o controlador de domínio está íntegro.', 'falso_positivo'],
        ['Retornou False ou erro informando falha no canal seguro / acesso negado.', 'objeto_ad'],
        {
          command: 'Test-ComputerSecureChannel -Verbose',
          visual: 'n2-ad-kerberos',
          learn: {
            purpose:
              'Validar de forma objetiva se a senha da conta de máquina no Windows coincide com o objeto do computador no Active Directory.',
            eliminates:
              'Separa quebra real de canal seguro (senha de computador dessincronizada ou objeto redefinido) de erros pontuais de hora, cache de usuário ou DC temporariamente indisponível.',
            riskIfSkipped:
              'Reingressar no domínio uma estação cujo canal seguro está íntegro gera retrabalho desnecessário e risco ao vínculo Entra ID híbrido e ao perfil local.',
            beginnerTip:
              'O parâmetro -Verbose mostra qual controlador de domínio respondeu ao teste. Sem privilégio de administrador ou sem alcance ao DC, o teste pode falhar por permissão ou rede.',
            beginnerTerms: ['Active Directory (AD)', 'FQDN'],
          },
          example: {
            normal: {
              label: 'Canal seguro íntegro (True)',
              output:
                'PS C:\\> Test-ComputerSecureChannel -Verbose\nVERBOSE: Performing the operation "Test-ComputerSecureChannel" on target "WKST-FIN04".\nVERBOSE: The secure channel between the local computer and the domain empresa.local is in good condition.\nTrue',
              cue: 'Retorno True confirma que a confiança da estação com o domínio está operacional.',
            },
            abnormal: {
              label: 'Canal seguro quebrado (False)',
              output:
                'PS C:\\> Test-ComputerSecureChannel -Verbose\nVERBOSE: The secure channel between the local computer and the domain empresa.local is broken.\nFalse',
              cue: 'Retorno False evidencia dessincronização da senha da conta de computador ou objeto inválido no AD.',
            },
            tip: 'Consulte também o Visualizador de Eventos › Sistema buscando os eventos Netlogon 5719 (nenhum DC disponível) e 5722/5805 (falha de autenticação da conta de máquina).',
          },
        },
      ),
      objeto_ad: q(
        'O objeto do computador segue ativo no AD e existe conta local (ou LAPS) validada na estação?',
        [
          'Verifique com a equipe de AD (ou via console/PowerShell delegado) se a conta de computador ainda existe, está habilitada na OU esperada e não foi clonada ou substituída por outro equipamento com o mesmo nome.',
          'Confirme na estação que existe acesso administrativo local funcional (LAPS/admin local) e que a chave de recuperação do BitLocker está salva antes de qualquer ação de reparo ou reingresso.',
        ],
        'Confirmar o estado do objeto no AD e o acesso local define se um reparo direto do canal seguro basta ou se será necessário reingresso controlado sem perda de acesso.',
        ['Objeto ativo no AD e credencial local/LAPS confirmada para reparo.', 'reparo_canal'],
        ['Objeto ausente/desativado/duplicado no AD ou sem acesso local/BitLocker validado.', 'reingresso_controlado'],
        {
          visual: 'win-eventvwr',
          learn: {
            purpose:
              'Garantir segurança operacional antes de alterar a confiança de domínio e identificar se outra máquina assumiu o mesmo hostname no Active Directory.',
            eliminates:
              'Evita executar reparo em cima de um hostname duplicado (que derrubaria outra estação em produção) e impede travar a máquina sem conta local após sair do domínio.',
            riskIfSkipped:
              'Remover do domínio um computador sem senha local válida ou com hostname duplicado pode bloquear totalmente o acesso administrativo ou derrubar outra máquina da rede.',
            beginnerTip:
              'Quando um notebook volta de um snapshot antigo, troca de disco clonado ou fica mais de 30–90 dias desligado, a senha de máquina diverge do AD ou o objeto pode ter sido movido/desativado por rotina de limpeza.',
            beginnerTerms: ['Active Directory (AD)', 'BitLocker', 'GPO (Diretiva de Grupo)'],
          },
          example: {
            normal: {
              label: 'Objeto único ativo e pré-requisitos confirmados',
              output:
                'AD: Objeto WKST-FIN04 habilitado na OU Estacoes_Financeiro (sem duplicidade)\nEstação: Conta local/LAPS testada e chave BitLocker confirmada no cofre/AD',
              cue: 'Permite tentar primeiro o reparo direto do canal seguro sem sair do domínio.',
            },
            abnormal: {
              label: 'Objeto desativado, removido ou duplicado',
              output:
                'AD: Objeto WKST-FIN04 ausente / desabilitado (ou em uso por outro equipamento)\nEvent Viewer (Sistema · Netlogon 5722): Falha ao configurar sessão segura com DC01',
              cue: 'Exige planejamento de reingresso autorizado, validação de hostname e preservação de dados.',
            },
            tip: 'Registre sempre o horário do evento Netlogon 5722/5805 e o nome exato do equipamento (hostname) antes de solicitar ou executar qualquer ajuste no objeto do AD.',
          },
        },
      ),
      rede_dns: r(
        'Corrigir rede, VPN ou DNS corporativo antes de condenar a relação de confiança',
        'A estação não alcança o DNS interno do Active Directory; sem localizar os controladores de domínio, o diagnóstico de relação de confiança não é conclusivo.',
        [
          'Conecte o equipamento na rede corporativa cabeada/Wi-Fi oficial (fora da rede de visitantes) ou estabeleça a VPN corporativa autorizada.',
          'Rode ipconfig /all para conferir se os servidores DNS configurados na interface ativa pertencem ao domínio interno.',
          'Limpe o cache local com ipconfig /flushdns e valide novamente com nslookup no FQDN do domínio e nos registros SRV do AD.',
          'Somente depois de confirmar resposta do DNS corporativo e alcance ao DC, retorne e execute Test-ComputerSecureChannel.',
        ],
        'Confirme resposta válida no nslookup para o domínio interno e repita o teste do canal seguro.',
        'Se o DNS interno continuar inacessível mesmo na rede corporativa ou VPN, acione Redes/AD informando o ipconfig /all, a VLAN/SSID ou perfil VPN e o resultado do nslookup.',
        { command: 'ipconfig /all', visual: 'cmd-ipconfig' },
      ),
      falso_positivo: r(
        'Canal seguro íntegro — investigar relógio, DC específico ou cache de credencial',
        'Test-ComputerSecureChannel retornou True, provando que a confiança da máquina está saudável; o aviso na tela de logon costuma vir de desvio de relógio, cache offline ou falha temporária ao contatar um DC.',
        [
          'Verifique a sincronização do relógio com w32tm /query /status e garanta diferença menor que 5 minutos em relação ao controlador de domínio.',
          'Inspecione o Visualizador de Eventos › Logs do Windows › Sistema procurando eventos Netlogon (5719) no horário da falha para saber se a rede demorou a subir no boot.',
          'Confirme se a estação não estava conectada a uma rede externa/sem VPN no momento em que o erro apareceu e peça ao titular para testar o logon na rede corporativa.',
          'Se o erro ocorrer apenas em um aplicativo ou pasta específica após o logon, siga o roteiro de Kerberos/NTLM ou de replicação entre DCs.',
        ],
        'Valide um novo logon completo do titular na rede corporativa sem avisos de relação de confiança.',
        'Se o erro de confiança voltar de forma intermitente mesmo com canal seguro True, acione AD/Redes enviando o hostname, o DC exibido no -Verbose e os eventos Netlogon do horário.',
        { command: 'w32tm /query /status', visual: 'cmd-w32tm' },
      ),
      reparo_canal: r(
        'Reparar o canal seguro sem remover a estação do domínio',
        'A senha da conta de computador dessincronizou em relação ao Active Directory, mas o objeto segue válido e pode ser ressincronizado preservando perfil, OU e vínculo híbrido.',
        [
          'Com o computador conectado à rede corporativa (ou VPN com acesso ao DC), abra o PowerShell elevado usando conta local autorizada.',
          'Execute o reparo do canal seguro informando uma credencial delegada de domínio com permissão de redefinir a conta de máquina: Test-ComputerSecureChannel -Repair -Credential (Get-Credential) -Verbose.',
          'Confirme retorno True após o reparo e execute gpupdate /force para validar que a máquina voltou a ler políticas no SYSVOL.',
          'Se o reparo retornar erro por conta de máquina corrompida, não apague pastas em C:\\Users — avance apenas para reingresso controlado autorizado.',
        ],
        'Rode Test-ComputerSecureChannel -Verbose confirmando True e valide o logon normal do titular com acesso às pastas e sistemas internos.',
        'Se -Repair falhar mesmo com credencial delegada válida, acione Infraestrutura/AD informando o erro completo do PowerShell, o DC contatado e os eventos Netlogon 5722/5805.',
        {
          command: 'Test-ComputerSecureChannel -Repair -Verbose',
          visual: 'n2-ad-kerberos',
          danger:
            'Use apenas credencial administrativa delegada para o reparo; nunca compartilhe ou salve senhas em scripts na estação.',
        },
      ),
      reingresso_controlado: r(
        'Preservar arquivos e executar reingresso autorizado no domínio',
        'O objeto de computador foi desativado, excluído ou substituído no Active Directory (ou o reparo direto não é viável), exigindo reingresso planejado sem perda de dados do usuário.',
        [
          'Antes de qualquer mudança de associação, confirme backup ou integridade da pasta do usuário em C:\\Users, valide o login da conta administrativa local (LAPS) e registre a chave de recuperação do BitLocker.',
          'Alinhe com a equipe de AD o destino da conta de máquina: confirmar se há hostname duplicado em uso, reabilitar/recriar o objeto na OU correta ou definir novo nome padronizado.',
          'Somente após aprovação, mova a estação temporariamente para um grupo de trabalho (Workgroup), reinicie, entre com a conta local validada e execute o ingresso novamente no domínio na OU definida — sem excluir perfis existentes em C:\\Users.',
          'Após o reinício final no domínio, execute gpupdate /force e confirme o vínculo Entra ID híbrido em dsregcmd /status se aplicável.',
        ],
        'Confirme Test-ComputerSecureChannel igual a True, entrada normal do titular no mesmo perfil de arquivos e reaplicação das GPOs corporativas.',
        'Acione Infraestrutura/AD com patrimônio, hostname atual, confirmação de backup/BitLocker, eventos Netlogon e janela combinada com o usuário para o reingresso autorizado.',
        {
          command: 'Test-ComputerSecureChannel',
          visual: 'win-eventvwr',
          danger:
            'Não exclua perfis em C:\\Users nem saia do domínio sem confirmar antes o acesso administrativo local e a chave BitLocker.',
        },
      ),
    },
  },

  {
    id: 'kerberos_ntlm',
    title: 'Falha de autenticação Kerberos / NTLM',
    description:
      'Diagnóstico de tickets Kerberos (klist), desvio de relógio acima de 5 minutos, SPN inválido e bloqueio de fallback NTLM.',
    keywords:
      'kerberos ntlm klist w32tm spn setspn relogio clock skew krb_ap_err_skew 4771 4768 fallback autenticacao ad kdc',
    category: 8,
    icon: 'keyround',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'identidade-ad',
    danger:
      'Nunca desative restrições corporativas de NTLM nem reduza níveis de autenticação no Registro para contornar falha de Kerberos sem aprovação formal de Segurança.',
    nodes: {
      start: q(
        'O relógio da estação está sincronizado com o domínio (diferença menor que 5 minutos em w32tm /query /status)?',
        [
          'Abra o Prompt de Comando e execute w32tm /query /status para conferir a fonte de horário (Fonte / Source) e o desvio de fase.',
          'Compare a hora e o fuso horário (UTC) da estação com um controlador de domínio ou referência oficial: o Kerberos rejeita tickets quando o desvio supera 5 minutos.',
        ],
        'O protocolo Kerberos usa carimbos de tempo para prevenir ataques de repetição (replay); qualquer desvio acima de 5 minutos gera KRB_AP_ERR_SKEW e derruba autenticações.',
        ['Relógio sincronizado com o DC e diferença abaixo de 5 minutos.', 'tickets'],
        ['Fonte presa em CMOS local, fuso incorreto ou diferença superior a 5 minutos.', 'relogio_skew'],
        {
          command: 'w32tm /query /status',
          visual: 'cmd-w32tm',
          learn: {
            purpose:
              'Validar se o serviço de horário do Windows (W32Time) sincroniza com a hierarquia NT5DS do domínio e mantém desvio dentro da tolerância do Kerberos.',
            eliminates:
              'Descarta de imediato a causa mais frequente de falhas súbitas de Kerberos, erro KRB_AP_ERR_SKEW e quedas de autenticação em sistemas internos.',
            riskIfSkipped:
              'Investigar SPNs, firewalls ou permissões de conta enquanto o relógio da estação está defasado faz todos os novos tickets Kerberos continuarem sendo rejeitados.',
            beginnerTip:
              'Um fuso horário errado engana à primeira vista: o relógio pode parecer certo visualmente na tela, mas o horário UTC interno enviado nos tickets Kerberos estará deslocado em horas.',
            beginnerTerms: ['Active Directory (AD)', 'FQDN'],
          },
          example: {
            normal: {
              label: 'Sincronizado com o controlador de domínio',
              output:
                'C:\\> w32tm /query /status\nIndicador de salto: 0 (nenhum aviso)\nEstrato: 4\nDeslocamento de fase: 0.0124500s\nFonte: dc01.empresa.local',
              cue: 'Fonte aponta para um DC do domínio e o deslocamento está na casa de milissegundos.',
            },
            abnormal: {
              label: 'Sem sincronização com o domínio ou grande desvio',
              output:
                'C:\\> w32tm /query /status\nIndicador de salto: 3 (não sincronizado)\nDeslocamento de fase: 412.8300000s\nFonte: Local CMOS Clock',
              cue: 'Fonte em Local CMOS Clock ou deslocamento acima de 300 segundos (5 min) invalida Kerberos.',
            },
            tip: 'Em máquinas virtuais, verifique também se a sincronização com o hipervisor não está sobrescrevendo o horário do domínio.',
          },
        },
      ),
      tickets: q(
        'O comando klist exibe um TGT (krbtgt) válido e consegue obter tickets no domínio?',
        [
          'Na sessão do próprio usuário afetado (sem elevar com outra conta), abra o Prompt de Comando e execute klist.',
          'Verifique se aparece um tíquete de concessão (TGT) com servidor krbtgt/<DOMINIO> dentro do horário de validade e se há tickets emitidos para serviços da rede.',
        ],
        'Conferir o cache do klist separa ausência de contato com o KDC (porta 88 / logon offline) de falhas específicas no serviço acessado.',
        ['Exibe TGT (krbtgt) válido dentro do prazo de expiração.', 'spn_ntlm'],
        ['Cache vazio, sem krbtgt válido ou falha ao obter ticket do KDC.', 'sem_tgt'],
        {
          command: 'klist',
          visual: 'n2-ad-kerberos',
          learn: {
            purpose:
              'Inspecionar os tickets Kerberos ativos na sessão do usuário para confirmar se o controlador de domínio (KDC) emitiu o TGT inicial.',
            eliminates:
              'Separa problema global de comunicação com o KDC ou logon offline em cache de falhas isoladas de SPN/NTLM em um único servidor.',
            riskIfSkipped:
              'Abrir chamado para o time do servidor de aplicação sem confirmar se o usuário possui TGT válido desperdiça tempo quando a falha está na sessão ou na porta 88.',
            beginnerTip:
              'Rode klist sempre na sessão normal do usuário. Se você abrir um Prompt como outro administrador, o klist listará os tickets da conta de admin, e não os do usuário.',
            beginnerTerms: ['Active Directory (AD)', 'DNS', 'FQDN'],
          },
          example: {
            normal: {
              label: 'TGT (krbtgt) e tickets de serviço presentes',
              output:
                'C:\\> klist\nTíquetes em Cache: (2)\n#0> Cliente: ana.silva @ EMPRESA.LOCAL\n    Servidor: krbtgt/EMPRESA.LOCAL @ EMPRESA.LOCAL\n    Tipo de Criptografia KerbTicket: AES-256-CTS-HMAC-SHA1-96',
              cue: 'Presença de krbtgt válido comprova que a sessão autenticou no KDC com Kerberos.',
            },
            abnormal: {
              label: 'Nenhum ticket Kerberos em cache',
              output:
                'C:\\> klist\nID de Logon Atual é 0:0x4a2f1\nTíquetes em Cache: (0)',
              cue: 'Zero tickets indica logon em cache offline, falta de alcance ao KDC ou falha na emissão do TGT.',
            },
            tip: 'Ao testar um recurso após o klist, execute klist novamente para confirmar se o ticket do serviço (ex.: cifs/servidor ou http/intranet) apareceu na lista.',
          },
        },
      ),
      spn_ntlm: q(
        'O acesso ao recurso funciona pelo FQDN oficial quando falha por endereço IP ou alias curto (CNAME)?',
        [
          'Teste o mesmo servidor de arquivos, intranet ou sistema usando o nome completo canônico (FQDN, ex.: srv-app01.empresa.local) em vez do endereço IP ou de um apelido curto.',
          'Execute nslookup no endereço usado originalmente para conferir se ele aponta para um alias (CNAME) diferente do nome real do servidor.',
        ],
        'O Kerberos exige um SPN correspondente ao nome chamado; acessar por IP ou alias sem SPN força fallback para NTLM, que ambientes endurecidos bloqueiam por segurança.',
        ['Pelo FQDN oficial autentica normalmente; falha apenas por IP ou alias.', 'fallback_ntlm'],
        ['Falha na autenticação mesmo acessando diretamente pelo FQDN oficial.', 'spn_invalido'],
        {
          command: 'nslookup servidor.empresa.local',
          visual: 'cmd-nslookup',
          learn: {
            purpose:
              'Identificar se a falha ocorre por queda forçada para NTLM (uso de IP ou alias CNAME) ou por problema de SPN/criptografia no próprio serviço.',
            eliminates:
              'Distingue atalho antigo apontando para IP/apelido sem SPN (resolvido ajustando o endereço ou cadastrando o SPN) de SPN duplicado ou incompatibilidade de criptografia no servidor.',
            riskIfSkipped:
              'Sem testar o FQDN oficial, o técnico pode suspeitar de falha grave no servidor ou pedir liberação insegura de NTLM quando bastava usar o endereço canônico.',
            beginnerTip:
              'Quando um usuário acessa \\\\10.10.0.50\\pasta por IP, o Windows nunca consegue usar Kerberos e tenta cair para NTLM; se o NTLM estiver restrito na empresa, o acesso é barrado.',
            beginnerTerms: ['DNS', 'FQDN', 'IP (Endereço IP)', 'SMB'],
          },
          example: {
            normal: {
              label: 'Acesso por FQDN emite ticket Kerberos',
              output:
                'C:\\> nslookup srv-arq01.empresa.local\nNome:    srv-arq01.empresa.local\nAddress: 10.10.2.25\n(Acesso via \\\\srv-arq01.empresa.local funciona; acesso por \\\\10.10.2.25 pede senha/falha)',
              cue: 'O FQDN autentica via Kerberos enquanto o IP ou alias força NTLM e falha.',
            },
            abnormal: {
              label: 'Falha mesmo no FQDN oficial',
              output:
                'C:\\> nslookup erp.empresa.local\nNome:    erp.empresa.local\nAddress: 10.10.2.40\n(Erro de autenticação/loop de credencial persiste pelo FQDN oficial)',
              cue: 'Indica SPN ausente/duplicado, delegação Kerberos mal configurada ou erro de criptografia.',
            },
            tip: 'Anote o endereço exato digitado pelo usuário (IP, nome curto ou FQDN) e verifique se o navegador inclui o site na zona Intranet Local quando for autenticação integrada HTTP.',
          },
        },
      ),
      relogio_skew: r(
        'Ressincronizar o relógio com o domínio para eliminar KRB_AP_ERR_SKEW',
        'O desvio de horário acima de 5 minutos ou a perda de sincronia com o domínio impede o KDC de aceitar os pedidos Kerberos da estação.',
        [
          'Verifique em Configurações › Hora e idioma se o fuso horário (ex.: UTC-03:00) está correto e confirme que o serviço “Horário do Windows” (W32Time) está em execução.',
          'Com a estação na rede corporativa ou VPN, abra um Prompt de Comando como Administrador e execute w32tm /resync /rediscover.',
          'Rode w32tm /query /status novamente para confirmar que a Fonte mudou de Local CMOS Clock para um controlador de domínio e que o deslocamento caiu para menos de 1 segundo.',
          'Bloqueie (Windows + L) e desbloqueie a sessão (ou faça logoff/logon) para renovar os tickets Kerberos já com o horário corrigido.',
        ],
        'Execute w32tm /query /status e klist confirmando sincronia com o DC e emissão normal de tickets sem pedidos repetidos de senha.',
        'Se o relógio voltar a atrasar ou w32tm continuar falhando, acione AD/Infraestrutura verificando a pilha CMOS/NTP do PDC Emulator, porta UDP 123 e eventos Time-Service no log Sistema.',
        { command: 'w32tm /resync /rediscover', visual: 'cmd-w32tm' },
      ),
      sem_tgt: r(
        'Restabelecer alcance ao KDC (porta 88) e renovar tickets Kerberos',
        'A sessão não possui um TGT (krbtgt) válido por falta de comunicação com o controlador de domínio (KDC) na porta 88, DNS incorreto ou logon realizado offline.',
        [
          'Confirme conexão à rede corporativa ou VPN ativa e verifique no PowerShell o alcance ao controlador de domínio na porta TCP 88 usando o comando abaixo (trocando o host pelo DC do ambiente).',
          'Valide em ipconfig /all se o DNS aponta para o domínio interno e verifique se o computador responde normalmente em Test-ComputerSecureChannel.',
          'Com o DC acessível, peça ao usuário para salvar os arquivos, fazer logoff e novo logon (ou executar klist purge na sessão dele seguido de bloqueio/desbloqueio) para obter um novo TGT.',
          'Anote no Visualizador de Eventos do servidor/estação eventuais códigos de falha Kerberos (como 4768 ou 4771) caso o KDC rejeite a solicitação.',
        ],
        'Rode klist na sessão do titular confirmando a presença de krbtgt/<DOMINIO> válido e valide o acesso ao recurso afetado.',
        'Se a porta 88 retornar False ou o KDC continuar recusando o TGT, acione AD/Redes informando o DC testado, a saída de Test-NetConnection, o login do usuário e o horário exato.',
        { command: 'Test-NetConnection -ComputerName dc01.empresa.local -Port 88', visual: 'cmd-tnc' },
      ),
      fallback_ntlm: r(
        'Corrigir acesso por IP ou alias para usar FQDN e respeitar o bloqueio de NTLM',
        'O recurso está sendo acessado por endereço IP ou alias sem SPN registrado, forçando fallback para NTLM, que é bloqueado ou auditado pela política de segurança do domínio.',
        [
          'Substitua atalhos, mapeamentos de pasta (net use) e favoritos que apontam para endereço IP ou apelido antigo pelo FQDN oficial do servidor.',
          'Para aplicações web internas (IIS/SharePoint/intranet), confirme que o FQDN pertence à zona “Intranet Local” das políticas do navegador para envio automático do token Kerberos.',
          'Se o acesso via alias (CNAME/DNS amigável) for requisito oficial do negócio, NÃO peça liberação de NTLM: registre a solicitação para a equipe de AD cadastrar o SPN correspondente na conta de serviço/servidor.',
          'Consulte no Visualizador de Eventos › Microsoft › Windows › NTLM › Operational (eventos 4004/8004) para documentar o bloqueio de fallback caso precise comprovar a origem.',
        ],
        'Acesse o recurso pelo FQDN oficial e rode klist para confirmar a emissão do ticket de serviço (ex.: cifs/ ou http/) sem prompts de senha.',
        'Se o alias for obrigatório para vários usuários, encaminhe a AD/Aplicações solicitando registro de SPN para o alias oficial, anexando o FQDN real, o alias e o log NTLM.',
        { visual: 'win-eventvwr' },
      ),
      spn_invalido: r(
        'Investigar SPN ausente/duplicado, delegação ou incompatibilidade de criptografia',
        'A estação possui relógio sincronizado e TGT válido, mas o KDC não emite ou o serviço recusa o ticket mesmo pelo FQDN — cenário típico de SPN duplicado/ausente, incompatibilidade AES/RC4 ou token grande (Token Bloat).',
        [
          'Documente o FQDN exato, o protocolo/serviço acessado (HTTP, CIFS/SMB, MSSQL, RDP) e a saída de klist antes e depois da tentativa de acesso.',
          'Verifique no Visualizador de Eventos da estação e, com a equipe do servidor/AD, busque o Evento 11 (origem KDC — SPN duplicado) ou erros 4769 no controlador de domínio.',
          'Solicite à equipe de AD a auditoria de SPNs duplicados (setspn -X) e a conferência dos SPNs registrados na conta que executa o serviço (setspn -L <conta>).',
          'Se a conta do usuário pertencer a muitos grupos de segurança (acima de ~100–120 grupos), registre essa evidência para checagem de limite MaxTokenSize ou falha de delegação Kerberos.',
        ],
        'Após correção do SPN ou da criptografia no servidor/AD, rode klist purge na sessão do usuário, teste novamente pelo FQDN e confirme a emissão do ticket de serviço.',
        'Encaminhe para AD/Infraestrutura de Servidores levando FQDN do serviço, conta de usuário, saída de klist, evento KDC/4769 e se o problema ocorre para todos os usuários do serviço.',
        { command: 'klist', visual: 'n2-ad-kerberos' },
      ),
    },
  },

  {
    id: 'bloqueio_recorrente',
    title: 'Bloqueio recorrente de conta no Active Directory',
    description:
      'Rastreamento da origem de bloqueios repetidos usando Event IDs 4740/4625, cmdkey, celular/ActiveSync, sessões RDP e tarefas.',
    keywords:
      'bloqueio conta lockout 4740 4625 cmdkey activesync rdp tarefa agendada pdc emulator active directory senha travada',
    category: 8,
    icon: 'lock',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'identidade-ad',
    danger:
      'Não desbloqueie a conta repetidas vezes sem rastrear o dispositivo chamador (Event ID 4740) — isso mascara ataques externos ou serviços em loop e prolonga a indisponibilidade.',
    nodes: {
      start: q(
        'O Evento 4740 no PDC Emulator aponta para uma estação Windows identificada em Caller Computer Name?',
        [
          'Consulte no PDC Emulator (ou no SIEM/ferramenta de auditoria do AD) o Evento 4740 no log Segurança para a conta afetada, anotando horário exato e o campo “Nome do Computador Chamador” (Caller Computer Name).',
          'Verifique se o campo aponta diretamente para o notebook/desktop do usuário ou se indica um servidor de e-mail, gateway VPN/RADIUS, servidor RDP ou vem em branco.',
        ],
        'O Evento 4740 no PDC Emulator é a bússola do bloqueio: identifica exatamente qual máquina encaminhou as tentativas inválidas e evita caçar o problema no dispositivo errado.',
        ['Aponta para o computador do usuário ou outra estação Windows conhecida.', 'origem_estacao'],
        ['Aponta para servidor RDP, gateway VPN/NPS, servidor de e-mail ou campo vazio.', 'origem_externa'],
        {
          visual: 'win-eventvwr',
          learn: {
            purpose:
              'Localizar a origem autoritativa do bloqueio de conta no controlador de domínio PDC Emulator antes de mexer na estação do usuário.',
            eliminates:
              'Evita limpar o notebook do usuário sem efeito quando o bloqueio vem de um celular sincronizando e-mail, de uma sessão RDP esquecida ou de tentativa externa.',
            riskIfSkipped:
              'Desbloquear a conta sem ler o Evento 4740 faz a conta travar novamente em minutos, frustrando o usuário e ocultando possíveis tentativas de invasão.',
            beginnerTip:
              'Todos os bloqueios de conta do domínio são replicados imediatamente para o PDC Emulator; por isso o Evento 4740 concentrado ali sempre mostra o computador ou servidor de origem.',
            beginnerTerms: ['Active Directory (AD)', 'FQDN'],
          },
          example: {
            normal: {
              label: 'Origem identificada em estação corporativa',
              output:
                'PDC Emulator › Log Segurança · Evento 4740\nConta Bloqueada:   joao.pereira\nComputador Chamador: WKST-COM19\nHorário: 09:42:18',
              cue: 'Indica que a própria estação WKST-COM19 enviou as tentativas de senha inválida.',
            },
            abnormal: {
              label: 'Origem em servidor intermediário ou campo vazio',
              output:
                'PDC Emulator › Log Segurança · Evento 4740\nConta Bloqueada:   joao.pereira\nComputador Chamador: SRV-EXCH01 (ou GW-VPN01 / vazio)\nHorário: 09:42:18',
              cue: 'Aponta bloqueio disparado via celular/ActiveSync, servidor RDP, VPN/NPS ou ataque externo.',
            },
            tip: 'Quando o Caller Computer Name indicar um servidor de borda (Exchange, AD FS, VPN ou NPS), avance a investigação para os logs daquele serviço e do Entra ID.',
          },
        },
      ),
      origem_estacao: q(
        'Na estação apontada, existem credenciais antigas em cmdkey /list ou mapeamentos com senha salva?',
        [
          'Na sessão do titular na estação indicada pelo Evento 4740, execute cmdkey /list no Prompt de Comando e abra também o Gerenciador de Credenciais › Credenciais do Windows.',
          'Confira se há entradas salvas para servidores de arquivos, proxy, MicrosoftOffice16 ou RDP anteriores à última troca de senha, além de unidades listadas em net use.',
        ],
        'Credenciais antigas gravadas no cofre do Windows ou em unidades mapeadas tentam reconectar sozinhas em segundo plano e estouram o limite de tentativas do AD em poucos minutos.',
        ['Há credenciais antigas no cofre ou mapeamentos com senha desatualizada.', 'limpar_cofre'],
        ['Cofre de credenciais limpo, mas a estação continua gerando falhas de logon (4625).', 'servico_tarefa'],
        {
          command: 'cmdkey /list',
          visual: 'win-credman',
          learn: {
            purpose:
              'Detectar senhas obsoletas armazenadas no cofre do Windows da estação apontada como causadora do bloqueio.',
            eliminates:
              'Separa rapidamente a causa mais comum pós-troca de senha (cache no Gerenciador de Credenciais) de processos ocultos em segundo plano como serviços ou tarefas agendadas.',
            riskIfSkipped:
              'Alterar a senha mais uma vez com o cofre sujo apenas multiplica as entradas inválidas e mantém o ciclo de bloqueio ativo.',
            beginnerTip:
              'O comando cmdkey /list não exibe as senhas em texto claro, apenas os alvos e nomes de usuário salvos; assim você audita com segurança junto com o titular.',
            beginnerTerms: ['Active Directory (AD)', 'SMB'],
          },
          example: {
            normal: {
              label: 'Entradas antigas localizadas no cofre',
              output:
                'C:\\> cmdkey /list\nDestino: Domain:target=srv-arq01.empresa.local\nTipo: Senha de Domínio\nUsuário: EMPRESA\\joao.pereira\nDestino: LegacyGeneric:target=MicrosoftOffice16_Data:ADAL',
              cue: 'Credenciais salvas de servidor de arquivos, proxy ou Office após troca de senha explicam o loop.',
            },
            abnormal: {
              label: 'Cofre vazio na sessão do usuário',
              output:
                'C:\\> cmdkey /list\nAtualmente armazenadas: NENHUMA.',
              cue: 'Com o cofre limpo, o disparo na estação vem de tarefa agendada, serviço Windows ou processo em segundo plano.',
            },
            tip: 'Verifique também se o usuário possui navegadores salvando senha de proxy ou intranet corporativa configurada manualmente.',
          },
        },
      ),
      origem_externa: q(
        'O titular possui sessão RDP desconectada em servidores ou conta corporativa em celular/tablet (ActiveSync, e-mail ou Wi-Fi)?',
        [
          'Pergunte ao titular todos os dispositivos onde usa a conta corporativa: celular, tablet, e-mail nativo (ActiveSync/IMAP), Wi-Fi 802.1X corporativo ou cliente VPN salvo.',
          'Consulte com a equipe de servidores se há sessões RDP desconectadas (presas em estado “Desconectado”) com o login do usuário em servidores de aplicação, jump hosts ou terminais.',
        ],
        'Celulares com senha antiga no aplicativo de e-mail/Wi-Fi e sessões RDP desconectadas são os maiores causadores ocultos de bloqueios recorrentes fora da estação principal.',
        ['Há celular/tablet desatualizado ou sessão RDP presa em servidor.', 'celular_rdp'],
        ['Sem celular/RDP envolvido ou falhas vêm de IPs externos desconhecidos.', 'externo_seguranca'],
        {
          visual: 'win-rdp',
          learn: {
            purpose:
              'Mapear pontos remotos legítimos onde a credencial do usuário pode estar tentando reconectar automaticamente com a senha anterior.',
            eliminates:
              'Distingue dispositivos esquecidos do próprio titular (celular, tablet, sessão RDP aberta) de tentativas externas suspeitas ou ataques automatizados.',
            riskIfSkipped:
              'Ignorar celulares ou sessões RDP antigas gera bloqueios intermitentes ao longo de dias inteiros, mesmo com a estação principal 100% limpa.',
            beginnerTip:
              'Clicar no “X” da janela de Área de Trabalho Remota não encerra a sessão no servidor — ela fica em estado “Desconectado” rodando programas que continuam tentando acessar a rede com a senha antiga.',
            beginnerTerms: ['Active Directory (AD)', 'VPN', 'Entra ID'],
          },
          example: {
            normal: {
              label: 'Sessão RDP desconectada ou celular antigo identificado',
              output:
                'SRV-APP02 › query user:\njoao.pereira   rdp-tcp#4   Disc   2+04:15   12/12/2026 17:40\n(ou iPhone com aplicativo Mail nativo pedindo senha desde ontem)',
              cue: 'A origem está em sessão esquecida no servidor ou em dispositivo móvel sem atualização de senha.',
            },
            abnormal: {
              label: 'Nenhum aparelho do usuário justifica os horários',
              output:
                'Logs VPN/Entra ID: múltiplas falhas de autenticação originadas de IPs externos fora do país\n(Titular confirma não estar tentando acessar no horário)',
              cue: 'Sinal de password spray ou força bruta externa — exige acionamento imediato de Segurança.',
            },
            tip: 'Sempre compare o fuso horário e os minutos exatos do Evento 4740 com os horários de uso real relatados pelo usuário.',
          },
        },
      ),
      limpar_cofre: r(
        'Limpar credenciais obsoletas no cofre do Windows e renovar sessão',
        'Entradas antigas no Gerenciador de Credenciais ou em mapeamentos persistentes da estação estão reenviando a senha anterior e disparando o limite de bloqueio no AD.',
        [
          'Feche navegadores, Outlook, Teams e janelas abertas de pastas compartilhadas antes de limpar as credenciais.',
          'Remova com o titular as credenciais corporativas desatualizadas no Gerenciador de Credenciais (ou via cmdkey /delete:<alvo>) e desconecte unidades mapeadas presas em erro.',
          'Após limpar a estação, realize um único desbloqueio controlado da conta no AD (se permitido ao seu perfil) ou solicite ao time de Acessos.',
          'Peça ao titular para bloquear (Windows + L) e desbloquear a sessão com a senha atual uma única vez, e acompanhe por 15 a 30 minutos se não surgem novos eventos 4625/4740.',
        ],
        'Confirme que a conta permanece desbloqueada por pelo menos 30 minutos e que o acesso a pastas, e-mail e sistemas funciona sem novos pop-ups.',
        'Se o bloqueio retornar mesmo após limpar o cofre, acione AD/N2 enviando o novo Evento 4740 e os eventos 4625 da estação para investigar serviços e tarefas ocultas.',
        { command: 'cmdkey /list', visual: 'win-credman' },
      ),
      servico_tarefa: r(
        'Auditar Event ID 4625, tarefas agendadas e serviços locais na estação',
        'A estação indicada no Evento 4740 não possui entradas no cofre, indicando processo em segundo plano (tarefa agendada, serviço Windows, script ou pool) executando com a conta do usuário.',
        [
          'Na estação apontada, abra o Visualizador de Eventos › Logs do Windows › Segurança e filtre pelo Evento 4625 (falha de logon) no mesmo minuto do Evento 4740.',
          'Leia nos detalhes do Evento 4625 o campo “Tipo de Logon”, o “Substatus” (0xC000006A = senha incorreta), o “Nome do Processo do Chamador” e o endereço de origem.',
          'Inspecione o Agendador de Tarefas (taskschd.msc) e Serviços (services.msc) procurando itens configurados com “Executar com conta de usuário” vinculada ao login afetado.',
          'Atualize ou desative a tarefa/serviço indevido e oriente migrar automações corporativas para contas de serviço gerenciadas (gMSA), nunca contas nominais de pessoas.',
        ],
        'Após corrigir o processo identificado no Evento 4625 e desbloquear a conta, confirme ausência de novas falhas 4625 no log Segurança.',
        'Se o Evento 4625 apontar processo corporativo gerenciado ou servidor fora do seu escopo, acione N2/AD com o XML do evento 4625, o nome do processo e o horário correlacionado ao 4740.',
        { command: 'eventvwr.msc', visual: 'win-eventvwr' },
      ),
      celular_rdp: r(
        'Encerrar sessões RDP desconectadas e atualizar celular / ActiveSync / Wi-Fi',
        'Uma sessão RDP deixada aberta em servidor ou um dispositivo móvel tentando sincronizar e-mail/Wi-Fi com a senha antiga está bloqueando a conta continuamente.',
        [
          'Nos servidores onde o usuário possui acesso remoto, verifique sessões em estado “Desconectado” e realize o logoff controlado após confirmar com o titular que não há rotinas críticas não salvas.',
          'No celular e tablet do titular, atualize a senha (ou remova e readicione a conta) no aplicativo de e-mail corporativo/ActiveSync, no cliente VPN e no perfil de Wi-Fi corporativo 802.1X.',
          'Se houver aparelho antigo substituído que ainda permaneça ligado com Wi-Fi, peça ao titular para desligar a sincronização ou solicite revogação do dispositivo no Exchange/Intune.',
          'Somente depois de atualizar esses dispositivos e encerrar as sessões presas, faça o desbloqueio da conta no AD e monitore novos eventos 4740.',
        ],
        'Acompanhe por 30 minutos após o desbloqueio confirmando estabilidade da conta e sincronização normal do e-mail no aparelho atual.',
        'Se o bloqueio continuar vindo do servidor de e-mail ou gateway, acione Mensageria/IAM pedindo verificação de parcerias ActiveSync antigas e logs de autenticação do usuário.',
        { visual: 'win-rdp' },
      ),
      externo_seguranca: r(
        'Escalar origem externa ou suspeita de ataque (password spray) para Segurança',
        'O bloqueio não corresponde a dispositivos conhecidos do titular e tem indício de tentativas vindas de borda externa (VPN, AD FS, gateway de e-mail ou nuvem).',
        [
          'Não continue desbloqueando a conta em ciclo nem oriente o usuário a desligar o MFA; registre imediatamente o horário, o Evento 4740 e o servidor de borda envolvido.',
          'Colete com o time de Identidade/Redes os logs do serviço chamador (VPN/NPS, AD FS ou Entra ID Sign-in Logs) destacando IP público de origem, país e aplicativo alvo.',
          'Confirme com o titular se ele realmente não realizou tentativas nesses horários e se não informou a senha em nenhum site suspeito.',
          'Acione Segurança/SOC para avaliar bloqueio dos IPs ofensores, proteção Smart Lockout e necessidade de troca preventiva de senha com revogação de sessões.',
        ],
        'Confirme com Segurança/IAM a contenção da origem externa e a normalização dos acessos legítimos do titular.',
        'Encaminhe com prioridade alta para Segurança/SOC e IAM anexando login, eventos 4740, IPs públicos observados nos logs de borda/Entra ID e confirmação do titular.',
        {
          visual: 'win-eventvwr',
          danger:
            'Possível ataque de password spray ou força bruta — escale para Segurança antes de realizar desbloqueios repetidos.',
        },
      ),
    },
  },

  {
    id: 'gpo_conflito',
    title: 'GPO não aplicada ou conflito de políticas',
    description:
      'Diagnóstico avançado de Diretivas de Grupo: alcance ao SYSVOL/DC, escopo de OU, filtros de segurança/WMI e precedência.',
    keywords:
      'gpo diretiva grupo gpresult gpupdate sysvol wmi filtro seguranca ou heranca conflito rsop active directory 1058 1030',
    category: 8,
    icon: 'shield',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'identidade-ad',
    nodes: {
      start: q(
        'O comando gpresult /r gera o relatório RSOP sem erro e a estação alcança o SYSVOL (porta 445) do DC?',
        [
          'Abra um Prompt de Comando como Administrador na sessão do usuário e execute gpresult /r para exibir tanto Configurações do Computador quanto Configurações do Usuário.',
          'Confirme que o relatório carrega sem erro de domínio/RSOP e que a estação alcança o controlador de domínio na porta SMB 445 (usada para baixar os arquivos de política no SYSVOL).',
        ],
        'Antes de analisar escopo ou conflito de diretivas, é essencial provar que o motor de GPO alcança o controlador de domínio e consegue ler o compartilhamento SYSVOL.',
        ['Relatório RSOP gerado normalmente e comunicação com DC/SYSVOL íntegra.', 'listada'],
        ['Erro de contato com o DC, falha ao ler SYSVOL ou ausência de dados RSOP.', 'sysvol_rede'],
        {
          command: 'gpresult /r',
          visual: 'cmd-gpupdate',
          learn: {
            purpose:
              'Validar a saúde básica do processamento de GPO e a conectividade com o SYSVOL antes de investigar regras específicas.',
            eliminates:
              'Separa falhas de infraestrutura (VPN desligada, DNS errado, SMB 445 bloqueado ou SYSVOL corrompido) de erros de modelagem de OU, filtro ou precedência.',
            riskIfSkipped:
              'Revisar filtros WMI ou vínculos de OU no console do AD não resolve nada se a estação não conseguir sequer baixar o arquivo gpt.ini do SYSVOL.',
            beginnerTip:
              'Rodar gpresult /r sem elevação mostra apenas as políticas de Usuário e oculta as políticas de Computador; sempre execute elevado quando precisar ver ambos os escopos.',
            beginnerTerms: ['Active Directory (AD)', 'GPO (Diretiva de Grupo)', 'SMB', 'DNS'],
          },
          example: {
            normal: {
              label: 'RSOP carregado com DC e GPOs listadas',
              output:
                'C:\\> gpresult /r\nCONFIGURAÇÕES DO COMPUTADOR\n    Última hora de aplicação: 14/12/2026 às 08:15:02\n    Diretiva de Grupo aplicada de: dc01.empresa.local\n    Objetos de Diretiva de Grupo Aplicados:\n        Default Domain Policy\n        GPO-Seguranca-Estacoes',
              cue: 'Exibe o DC de origem, horário recente e listas de GPOs aplicadas sem erros.',
            },
            abnormal: {
              label: 'Sem dados RSOP ou erro de processamento',
              output:
                'C:\\> gpresult /r\nINFORMAÇÕES: O usuário não tem dados RSOP.\n(ou gpupdate /force retorna Erro 1058: o Windows não pôde ler o arquivo gpt.ini no SYSVOL)',
              cue: 'Estação sem alcance ao DC/SYSVOL, falha de SMB/DNS ou canal seguro quebrado.',
            },
            tip: 'Em caso de erro no gpupdate, consulte Visualizador de Eventos › Microsoft › Windows › GroupPolicy › Operational (IDs 1058, 1030 e 1129) para ver o caminho exato que falhou.',
          },
        },
      ),
      listada: q(
        'A GPO esperada aparece na seção “Objetos de Diretiva de Grupo Aplicados” do gpresult /r?',
        [
          'Procure o nome exato da diretiva esperada tanto em Configurações do Computador quanto em Configurações do Usuário no resultado de gpresult /r.',
          'Se houver muitas políticas ou configurações disputando o mesmo parâmetro, gere o relatório detalhado em HTML (gpresult /h %TEMP%\\rsop.html) para inspecionar a origem vencedora.',
        ],
        'Saber se a GPO chegou a ser aplicada ou se foi ignorada divide o diagnóstico entre conflito de precedência (outra GPO sobrescreveu) e bloqueio de escopo/filtro.',
        ['A GPO consta em “Aplicados”, mas o comportamento esperado não prevalece.', 'conflito_ordem'],
        ['A GPO não está em “Aplicados” (está ausente ou em “Filtrados”).', 'filtro_escopo'],
        {
          command: 'gpresult /r /scope:computer',
          visual: 'cmd-gpupdate',
          learn: {
            purpose:
              'Diferenciar uma diretiva que foi aplicada e depois sobrescrita de uma diretiva que nem entrou em vigor na estação.',
            eliminates:
              'Evita mexer em permissões de OU quando a GPO já está sendo aplicada mas perde prioridade na ordem de precedência (LSDOU) ou em processamento Loopback.',
            riskIfSkipped:
              'Rodar gpupdate /force repetidas vezes nunca corrige uma GPO que está sendo sobrescrita por outra política de maior precedência.',
            beginnerTip:
              'Quando duas GPOs configuram o mesmo item com valores opostos, vence a última aplicada na ordem Local → Site → Domínio → OU mais próxima do objeto (a menos que haja política “Imposta/Enforced”).',
            beginnerTerms: ['GPO (Diretiva de Grupo)', 'Active Directory (AD)'],
          },
          example: {
            normal: {
              label: 'GPO aplicada, porém possivelmente sobrescrita',
              output:
                'Objetos de Diretiva de Grupo Aplicados:\n    GPO-Proxy-Padrao\n    GPO-Proxy-Financeiro\n    Default Domain Policy',
              cue: 'A GPO esperada aparece na lista de aplicadas, sugerindo conflito de ordem, Loopback ou erro na preferência.',
            },
            abnormal: {
              label: 'GPO ausente da lista de aplicadas',
              output:
                'Os seguintes GPOs não foram aplicados porque foram filtrados:\n    GPO-Mapeamento-TI\n        Filtragem: Negado (Segurança)',
              cue: 'A diretiva não foi aplicada por filtro de segurança, filtro WMI, desabilitação ou escopo de OU.',
            },
            tip: 'Use gpresult /h para abrir o relatório HTML no navegador: ele mostra explicitamente qual GPO vencedora definiu cada configuração individual.',
          },
        },
      ),
      filtro_escopo: q(
        'A GPO aparece listada em “Não foram aplicados porque foram filtrados” no relatório do gpresult?',
        [
          'Role a saída de gpresult /r até o bloco “Os seguintes GPOs não foram aplicados porque foram filtrados” (nos escopos de Computador e de Usuário).',
          'Leia o motivo indicado na linha “Filtragem:” — por exemplo, “Negado (Segurança)”, “Negado (Filtro WMI)” ou “Não Aplicado (Vazio/Desabilitado)”.',
        ],
        'Quando a GPO aparece como filtrada, o vínculo de OU existe, mas uma regra de permissão (Segurança), uma consulta WMI ou a seção desabilitada impediu a aplicação.',
        ['Aparece listada como filtrada por Segurança, WMI ou seção desabilitada.', 'ajuste_filtros'],
        ['Não aparece nem em Aplicados nem em Filtrados.', 'escopo_ou'],
        {
          command: 'gpresult /r',
          visual: 'cmd-gpupdate',
          learn: {
            purpose:
              'Identificar o motivo exato pelo qual uma GPO vinculada ao caminho da estação foi rejeitada durante o processamento.',
            eliminates:
              'Separa rapidamente erro de Filtro de Segurança/WMI (GPO visível em “Filtrados”) de máquina/usuário posicionado na OU errada ou com herança bloqueada (GPO totalmente invisível).',
            riskIfSkipped:
              'Mover o computador de OU quando o problema é um filtro WMI incompatível com Windows 11 pode quebrar outras políticas críticas da máquina.',
            beginnerTip:
              'Mesmo uma GPO de Usuário precisa que a conta do computador (Domain Computers ou Authenticated Users) tenha permissão de Leitura na aba Delegação para conseguir baixar a diretiva.',
            beginnerTerms: ['GPO (Diretiva de Grupo)', 'Active Directory (AD)'],
          },
          example: {
            normal: {
              label: 'Motivo explícito na lista de filtrados',
              output:
                'Os seguintes GPOs não foram aplicados porque foram filtrados:\n    GPO-Win10-Ajustes\n        Filtragem: Negado (Filtro WMI)\n    GPO-Drive-Compras\n        Filtragem: Negado (Segurança)',
              cue: 'O próprio Windows aponta exatamente qual filtro bloqueou a diretiva.',
            },
            abnormal: {
              label: 'GPO completamente ausente do relatório',
              output:
                'CN=WKST-RH08,OU=Estacoes_Temporarias,DC=empresa,DC=local\n(A GPO esperada não aparece em Aplicados nem em Filtrados)',
              cue: 'O objeto está em outra OU, o vínculo está desabilitado ou há Bloqueio de Herança na OU.',
            },
            tip: 'Se o usuário acabou de ser incluído em um grupo usado no Filtro de Segurança, o filtro continuará como “Negado” até um novo logon atualizar o token Kerberos.',
          },
        },
      ),
      sysvol_rede: r(
        'Restabelecer conectividade com o DC, DNS e compartilhamento SYSVOL (SMB 445)',
        'A estação não consegue baixar os arquivos de política do controlador de domínio por falta de rede/VPN, DNS fora do padrão, bloqueio na porta SMB 445 ou erro de SYSVOL.',
        [
          'Confirme que a estação está na rede interna corporativa ou com a VPN conectada e que o DNS em ipconfig /all aponta para os servidores do domínio.',
          'Teste a porta SMB 445 até o controlador de domínio no PowerShell usando o comando abaixo (trocando o host pelo DC do ambiente).',
          'Valide se a relação de confiança está íntegra com Test-ComputerSecureChannel e verifique eventos 1058, 1030 ou 1129 em Visualizador de Eventos › Microsoft › Windows › GroupPolicy › Operational.',
          'Se a porta 445 responder mas o caminho \\\\<dominio>\\SYSVOL apresentar acesso negado ou arquivo gpt.ini ausente, registre o nome exato do DC para checagem de replicação DFS-R.',
        ],
        'Execute gpupdate /force e gpresult /r confirmando conclusão sem erros para computador e usuário.',
        'Se o erro persistir na rede corporativa com DNS correto, acione AD/Redes levando o nome do DC, a saída do Test-NetConnection na porta 445 e os eventos GroupPolicy (1058/1030).',
        { command: 'Test-NetConnection -ComputerName dc01.empresa.local -Port 445', visual: 'cmd-tnc' },
      ),
      conflito_ordem: r(
        'Resolver conflito de precedência (LSDOU), Loopback ou preferência sobrescrita',
        'A diretiva chegou à estação, mas outra GPO com maior precedência, modo Loopback ou falha na extensão do lado cliente (CSE) está sobrescrevendo o resultado final.',
        [
          'Gere o relatório completo rodando gpresult /h %TEMP%\\rsop.html em Prompt elevado e abra o arquivo no navegador para localizar exatamente qual “GPO Vencedora” controlou o ajuste conflitante.',
          'Anote a ordem de aplicação (Local → Site → Domínio → OU mais próxima), eventuais vínculos marcados como “Imposto” (Enforced) e configurações de Loopback Processing (Substituir vs Mesclar).',
          'Em Group Policy Preferences (mapeamentos, impressoras, registro), confira se há “Direcionamento em nível de item” (Item-Level Targeting) ou erro registrado no log Aplicativo.',
          'Após o ajuste de ordem/regra no GPMC, execute gpupdate /force e combine logoff ou reinício controlado quando a diretiva exigir processamento síncrono no boot/logon.',
        ],
        'Regere o relatório gpresult /h confirmando a GPO desejada como vencedora e valide o efeito prático na estação.',
        'Acione Infraestrutura/AD com o relatório rsop.html (ou nomes das duas GPOs em conflito), a configuração exata impactada e a OU da máquina/usuário.',
        { command: 'gpupdate /force', visual: 'cmd-gpupdate' },
      ),
      ajuste_filtros: r(
        'Corrigir Filtro de Segurança, permissão de leitura do computador ou Filtro WMI',
        'A GPO está vinculada ao caminho correto, mas foi barrada por Filtro de Segurança (grupo ausente ou falta de permissão Leitura para o computador), Filtro WMI incompatível ou seção desabilitada.',
        [
          'Quando o motivo for “Negado (Segurança)”, confira no gpresult /r se o usuário/computador já carrega o grupo alvo no token atual; se o grupo foi adicionado hoje, faça logoff/logon (ou reinício para grupo de computador) antes de repetir gpupdate /force.',
          'Solicite à equipe de AD conferir na aba Delegação da GPO se “Authenticated Users” ou “Domain Computers” mantém permissão de Leitura (sem isso, mesmo políticas de Usuário falham no download desde o MS16-072).',
          'Quando o motivo for “Negado (Filtro WMI)”, valide a versão do sistema (ex.: filtro antigo restrito a Windows 10 bloqueando Windows 11) ou teste a consulta WMI localmente no PowerShell.',
          'Confirme no GPMC se a metade correta da GPO (Configurações do Computador ou do Usuário) não está marcada como desabilitada.',
        ],
        'Após ajustar o filtro ou renovar o token, rode gpupdate /force e gpresult /r confirmando a GPO na lista de Aplicados.',
        'Encaminhe para AD/Infraestrutura informando o nome exato da GPO, o motivo exibido em “Filtrados”, o sistema operacional/build da estação e o login/hostname.',
        { command: 'gpresult /r', visual: 'cmd-gpupdate' },
      ),
      escopo_ou: r(
        'Ajustar Unidade Organizacional (OU), vínculo da GPO ou herança bloqueada',
        'A GPO não alcança esta estação nem este usuário porque o objeto está em uma OU fora do escopo, o vínculo está desabilitado ou existe bloqueio de herança no caminho.',
        [
          'Leia no topo de gpresult /r o caminho completo (Distinguished Name / OU) tanto do Computador quanto do Usuário e compare com a OU onde a GPO está vinculada.',
          'Lembre-se da regra de escopo: configurações de Computador só aplicam à OU onde está a conta da máquina; configurações de Usuário só aplicam à OU da conta do usuário (exceto com Loopback ativo).',
          'Solicite ao time de AD verificar se o vínculo da GPO está marcado como “Vínculo Habilitado” e se a OU de destino não tem “Bloquear Herança” ativo sem imposição (Enforced).',
          'Depois de mover o objeto para a OU homologada ou corrigir o vínculo, execute gpupdate /force e combine logoff/reinício se a política exigir.',
        ],
        'Rode gpresult /r confirmando o novo caminho de OU e a presença da GPO em “Objetos de Diretiva de Grupo Aplicados”.',
        'Acione AD/Infraestrutura informando o DN/OU atual exibido no gpresult /r, o nome da GPO ausente e a justificativa para movimentação de OU ou ajuste de vínculo.',
        { command: 'gpupdate /force', visual: 'cmd-gpupdate' },
      ),
    },
  },

  {
    id: 'entra_hibrido',
    title: 'Entra ID, Hybrid Join e Primary Refresh Token (SSO)',
    description:
      'Diagnóstico técnico de dsregcmd /status, Hybrid Azure AD Join, emissão de PRT, broker WAM e armadilhas de elevação.',
    keywords:
      'entra id hybrid join azureadjoined domainjoined azureadprt prt wam broker dsregcmd sso aad.brokerplugin 80090016',
    category: 8,
    icon: 'cloud',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'identidade-ad',
    danger:
      'Não execute dsregcmd /leave nem desconecte a conta corporativa em Acessar trabalho ou escola sem plano aprovado pelo N2 — isso quebra Intune, Acesso Condicional e o vínculo híbrido da máquina.',
    nodes: {
      start: q(
        'No dsregcmd /status rodado na sessão padrão do usuário, Device State mostra AzureAdJoined : YES e DomainJoined : YES?',
        [
          'Abra um Prompt de Comando NORMAL (sem “Executar como administrador” com outra conta técnica) na sessão do próprio usuário afetado e confirme o login com whoami.',
          'Execute dsregcmd /status e verifique no bloco “Device State” os campos AzureAdJoined e DomainJoined.',
        ],
        'A seção Device State confirma se o ingresso híbrido (AD local + Entra ID) existe, enquanto evitar elevação com conta de suporte impede leituras falsas na etapa seguinte.',
        ['Device State mostra AzureAdJoined : YES e DomainJoined : YES.', 'prt_estado'],
        ['AzureAdJoined aparece NO ou há falha no registro do dispositivo.', 'falha_join'],
        {
          command: 'dsregcmd /status',
          visual: 'cmd-net-dsreg',
          learn: {
            purpose:
              'Verificar o estado de ingresso híbrido da estação no Entra ID usando o contexto correto de execução do usuário.',
            eliminates:
              'Separa falha de registro do dispositivo (Hybrid Join incompleto) de falha de emissão de token SSO (PRT) ou do broker WAM em um dispositivo já ingressado.',
            riskIfSkipped:
              'Tentar reparar Outlook, Teams ou Edge sem checar Device State mascara máquinas que nunca concluíram o Hybrid Join e falham em Acesso Condicional.',
            beginnerTip:
              'Pegadinha clássica de N2: abrir o CMD elevado com sua conta de administrador de suporte faz o bloco SSO State ler os dados da SUA conta (geralmente AzureAdPrt : NO), enganando o diagnóstico!',
            beginnerTerms: ['Entra ID', 'Active Directory (AD)'],
          },
          example: {
            normal: {
              label: 'Estação em Hybrid Azure AD Join',
              output:
                'C:\\> dsregcmd /status\n+----------------------------------------------------------------------+\n| Device State                                                         |\n+----------------------------------------------------------------------+\n             AzureAdJoined : YES\n          EnterpriseJoined : NO\n              DomainJoined : YES',
              cue: 'Ambos em YES comprovam que a estação está ingressada no AD local e registrada no Entra ID.',
            },
            abnormal: {
              label: 'Ingresso híbrido ausente ou quebrado',
              output:
                'C:\\> dsregcmd /status\n+----------------------------------------------------------------------+\n| Device State                                                         |\n+----------------------------------------------------------------------+\n             AzureAdJoined : NO\n          EnterpriseJoined : NO\n              DomainJoined : YES',
              cue: 'DomainJoined YES com AzureAdJoined NO indica que o dispositivo não concluiu o Hybrid Join.',
            },
            tip: 'Em ambientes 100% nuvem (Entra ID Join puro), DomainJoined será NO e AzureAdJoined será YES — confirme sempre o modelo arquitetural da organização.',
          },
        },
      ),
      prt_estado: q(
        'Ainda no dsregcmd /status da sessão real do usuário, o campo AzureAdPrt está como YES?',
        [
          'Na mesma janela de terminal aberta na sessão do titular (confirmada via whoami sem elevação por outra conta), role até a seção “SSO State”.',
          'Confira os campos AzureAdPrt, AzureAdPrtUpdateTime e eventuais códigos em AzureAdPrtAuthority ou Diagnostic Data (como 80090016 ou 80090030).',
        ],
        'O Primary Refresh Token (PRT) é a credencial que entrega login único (SSO) e prova de dispositivo para aplicativos Microsoft 365 e navegadores.',
        ['AzureAdPrt : YES na sessão do titular, mas aplicativos ou navegador falham no SSO.', 'wam_apps'],
        ['AzureAdPrt : NO na sessão real do titular (ou erro de TPM/broker registrado).', 'prt_ausente'],
        {
          command: 'dsregcmd /status',
          visual: 'cmd-net-dsreg',
          learn: {
            purpose:
              'Confirmar se o Windows emitiu e renovou o Primary Refresh Token (PRT) para a sessão do usuário logado.',
            eliminates:
              'Distingue PRT saudável com defeito pontual no app/navegador (broker WAM ou perfil do Edge) de ausência real de token SSO na sessão.',
            riskIfSkipped:
              'Apagar cache do Office ou reinstalar Teams quando AzureAdPrt está NO nunca devolve o SSO nem resolve bloqueios de dispositivo em Acesso Condicional.',
            beginnerTip:
              'Se o usuário entrou no Windows usando uma conta local ou um login diferente do UPN sincronizado com o Entra ID, o AzureAdPrt permanecerá NO por design.',
            beginnerTerms: ['Entra ID', 'TPM'],
          },
          example: {
            normal: {
              label: 'Primary Refresh Token ativo e recente',
              output:
                '+----------------------------------------------------------------------+\n| SSO State                                                            |\n+----------------------------------------------------------------------+\n                AzureAdPrt : YES\n      AzureAdPrtUpdateTime : 2026-12-14 09:10:22.000 UTC\n      AzureAdPrtExpiryTime : 2026-12-28 09:10:22.000 UTC',
              cue: 'AzureAdPrt : YES com data de atualização recente confirma que o SSO da sessão está emitido.',
            },
            abnormal: {
              label: 'PRT ausente na sessão real do usuário',
              output:
                '+----------------------------------------------------------------------+\n| SSO State                                                            |\n+----------------------------------------------------------------------+\n                AzureAdPrt : NO\n           OnPremTgt : YES\n      Client ErrorCode : 0x80090016',
              cue: 'AzureAdPrt : NO na sessão do próprio usuário indica falha na emissão/renovação do PRT ou erro de TPM.',
            },
            tip: 'Confira também AzureAdPrtUpdateTime: um PRT congelado há semanas sem atualizar pode indicar bloqueio de rede/proxy ou erro silencioso de renovação.',
          },
        },
      ),
      falha_join: q(
        'Os logs do Entra ID mostram erro de SCP, rede/proxy ou na tarefa Automatic-Device-Join?',
        [
          'Role a saída de dsregcmd /status até “Tenant Details” e “Diagnostic Data” para conferir se TenantName/TenantId estão preenchidos e se há Client ErrorCode ou Server ErrorCode.',
          'Abra o Visualizador de Eventos › Logs de Aplicativos e Serviços › Microsoft › Windows › User Device Registration › Admin procurando eventos 304, 305 ou 307.',
        ],
        'Os códigos do bloco Diagnostic Data e do log User Device Registration separam bloqueio de proxy/endpoints Microsoft de máquina fora da OU sincronizada no Entra Connect.',
        ['Há erro explícito de rede, proxy, SCP ou falha da tarefa de ingresso.', 'reparo_join'],
        ['Sem erro de rede/SCP — Tenant Details vazio ou objeto fora de escopo/GPO.', 'politica_join'],
        {
          command: 'dsregcmd /status',
          visual: 'cmd-net-dsreg',
          learn: {
            purpose:
              'Identificar em qual etapa o processo automático de Hybrid Azure AD Join parou (descoberta SCP, conectividade em contexto SYSTEM ou sincronização de objeto).',
            eliminates:
              'Separa bloqueio local de proxy WinHTTP/SSL Inspection de problemas estruturais no Entra Connect ou GPO que desabilita o registro.',
            riskIfSkipped:
              'Rodar comandos de reingresso sem ler o evento 304/305/307 repete exatamente o mesmo erro sem corrigir a causa raiz.',
            beginnerTip:
              'A tarefa Automatic-Device-Join roda na conta SYSTEM do computador, e não no usuário; por isso, um proxy que exige autenticação de usuário ou bloqueia o WinHTTP impede o Hybrid Join.',
            beginnerTerms: ['Entra ID', 'Active Directory (AD)', 'Proxy', 'GPO (Diretiva de Grupo)'],
          },
          example: {
            normal: {
              label: 'Erro de rede/proxy ou tarefa registrado',
              output:
                'User Device Registration › Admin · Evento 304\nAutomatic registration failed at join phase.\nExit code: Unknown HResult Error code: 0x801c001d\nServer response: Failed to reach enterpriseregistration.windows.net',
              cue: 'Aponta falha de conectividade, proxy WinHTTP ou inspeção SSL bloqueando o endpoint de registro.',
            },
            abnormal: {
              label: 'Tenant Details ausente ou registro desativado por política',
              output:
                'dsregcmd /status › Diagnostic Data:\n  AadRecoveryEnabled : NO\n  PreReqResult : WillNotProvision\n  (TenantName vazio ou GPO bloqueando o registro automático)',
              cue: 'Indica ausência de SCP/GPO ou conta de máquina fora da OU sincronizada pelo Entra Connect.',
            },
            tip: 'Verifique também o campo PreReqResult em Diagnostic Data: valores como WillNotProvision mostram rapidamente quando um pré-requisito local impediu a tentativa.',
          },
        },
      ),
      wam_apps: r(
        'Isolar falha no broker WAM (AAD.BrokerPlugin), navegador ou cache do aplicativo',
        'O dispositivo está ingressado e o AzureAdPrt está YES na sessão real do usuário, logo o problema está no broker WAM, na extensão SSO do navegador ou na identidade em cache do app.',
        [
          'Feche completamente Outlook, Teams e OneDrive (incluindo processos em segundo plano) e teste o login em um portal Microsoft no Edge usando o perfil corporativo sincronizado (ou Chrome com extensão Microsoft Single Sign-On).',
          'Verifique no Visualizador de Eventos › Microsoft › Windows › AAD › Operational erros recentes do broker WAM (Web Account Manager / AAD.BrokerPlugin).',
          'Confira se a conta corporativa aparece saudável em Configurações › Contas › Acessar trabalho ou escola sem clicar em Desconectar; use apenas “Corrigir agora” caso exibido.',
          'Se o erro ficar restrito a um único app do Office enquanto a web autentica por SSO, limpe apenas a sessão antiga daquele app e valide se não há inspeção SSL bloqueando o WAM.',
        ],
        'Abra Teams, Outlook e o portal Microsoft 365 no navegador homologado confirmando login único (SSO) sem loops de senha.',
        'Se o erro do AAD.BrokerPlugin persistir mesmo com AzureAdPrt : YES, acione Identidade/M365 enviando o dsregcmd /status (sem elevação) e os eventos do log AAD/Operational.',
        { command: 'dsregcmd /status', visual: 'cmd-net-dsreg' },
      ),
      prt_ausente: r(
        'Restaurar emissão do Primary Refresh Token (PRT) e validar relógio/TPM',
        'O dispositivo possui Hybrid Join, mas o Windows não conseguiu emitir ou renovar o AzureAdPrt na sessão do titular por erro de relógio, TPM (80090016), bloqueio de rede ou credencial pendente.',
        [
          'Confirme com whoami que o terminal está rodando na conta do próprio titular e verifique se data, hora e fuso do Windows estão exatos.',
          'Execute dsregcmd /refreshprt na sessão do titular, bloqueie a tela (Windows + L) e entre novamente com o titular para forçar a negociação de um novo PRT.',
          'Inspecione Visualizador de Eventos › Microsoft › Windows › AAD › Operational (IDs 1098/1104) e, diante de código 80090016/80090030, valide o estado do chip em tpm.msc.',
          'Confirme que login.microsoftonline.com está acessível sem interceptação SSL quebrando a autenticação do dispositivo e aguarde 1–2 minutos antes de revalidar dsregcmd /status.',
        ],
        'Rode dsregcmd /status na sessão normal do titular confirmando AzureAdPrt : YES e valide o login único no Teams e Outlook.',
        'Se AzureAdPrt permanecer NO ou indicar erro 80090016/80090030 no TPM, acione N2/Identidade enviando a saída completa de dsregcmd /status, eventos AAD/Operational e status do TPM.',
        {
          command: 'dsregcmd /refreshprt',
          visual: 'cmd-net-dsreg',
          danger:
            'Nunca execute “Limpar TPM” (Clear TPM) sem backup validado da chave BitLocker e aprovação expressa do N2.',
        },
      ),
      reparo_join: r(
        'Corrigir conectividade WinHTTP/proxy e tarefa Automatic-Device-Join',
        'O processo de Hybrid Join falhou ao alcançar os endpoints de registro da Microsoft no contexto SYSTEM, geralmente por proxy autenticado, inspeção TLS ou falha temporária da tarefa agendada.',
        [
          'Teste a porta HTTPS (443) para login.microsoftonline.com e enterpriseregistration.windows.net com o comando abaixo e verifique o proxy de sistema com netsh winhttp show proxy.',
          'Confirme com Segurança/Redes se os endpoints de registro do Entra ID possuem exceção de inspeção SSL e permitem tráfego no contexto da conta de máquina (SYSTEM).',
          'No Agendador de Tarefas (taskschd.msc), verifique a tarefa \\Microsoft\\Windows\\Workplace Join\\Automatic-Device-Join (último resultado e histórico) e rode-a novamente após sanar a rede.',
          'Consulte os eventos novos em User Device Registration › Admin; só considere re-registro controlado com acompanhamento de Identidade se o objeto estiver corrompido na nuvem.',
        ],
        'Execute dsregcmd /status após a tarefa concluir e confirme AzureAdJoined : YES, TenantName preenchido e posterior emissão de AzureAdPrt : YES.',
        'Se o erro 304/305/307 persistir, acione Identidade/Redes enviando os eventos de User Device Registration, a saída de netsh winhttp show proxy e o resultado do Test-NetConnection.',
        { command: 'Test-NetConnection -ComputerName login.microsoftonline.com -Port 443', visual: 'cmd-tnc' },
      ),
      politica_join: r(
        'Validar escopo de OU no Entra Connect, atributo userCertificate e GPO de registro',
        'A estação não apresenta erro de conectividade, mas não inicia o ingresso híbrido por estar fora da OU sincronizada pelo Entra Connect, por política bloqueando o registro ou por SCP ausente.',
        [
          'Execute gpresult /r /scope:computer em Prompt elevado para confirmar a OU exata do computador e verificar se nenhuma GPO desabilitou “Register domain joined computers as devices”.',
          'Confirme com a equipe de Identidade se a OU do computador está incluída no escopo de sincronização do Microsoft Entra Connect e se o atributo userCertificate foi populado no objeto AD.',
          'Verifique com AD/Identidade se o objeto SCP (Service Connection Point) existe na partição de Configuração do AD ou se o ambiente utiliza registro direcionado via Registro/GPO.',
          'Após regularizar a OU ou política, aguarde o ciclo de sincronização delta do Entra Connect (~30 minutos), execute gpupdate /force e reinicie a estação para concluir o ingresso.',
        ],
        'Rode dsregcmd /status confirmando AzureAdJoined : YES e valide o registro do dispositivo no portal do Entra ID.',
        'Encaminhe para Identidade/AD enviando o DN/OU do computador no gpresult /r, o hostname e o bloco Diagnostic Data de dsregcmd /status.',
        { command: 'gpresult /r /scope:computer', visual: 'cmd-gpupdate' },
      ),
    },
  },

  {
    id: 'acesso_condicional',
    title: 'Bloqueio por Acesso Condicional ou MFA corporativo',
    description:
      'Análise de códigos AADSTS53003/50076/53000, conformidade do dispositivo, rede confiável e troca de Authenticator.',
    keywords:
      'acesso condicional conditional access mfa aadsts53003 aadsts50076 aadsts53000 authenticator intune conformidade entra id bloqueado',
    category: 8,
    icon: 'shieldalert',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'identidade-ad',
    danger:
      'Nunca solicite redefinição de MFA, emissão de Temporary Access Pass (TAP) ou exceção de Acesso Condicional sem concluir a validação formal de identidade antifraude do titular.',
    nodes: {
      start: q(
        'A tela de erro indica bloqueio de Acesso Condicional (53003/53000) ou falha no desafio de MFA?',
        [
          'Na tela de bloqueio da Microsoft, clique em “Mais detalhes” (ou “Detalhes da solução de problemas”) e anote exatamente o Error Code, Correlation ID, Timestamp e Device ID.',
          'Compare o código: AADSTS53003/53000/53002 indicam bloqueio por política de Acesso Condicional ou conformidade; AADSTS50076/50074/500121 indicam exigência ou falha na etapa de MFA.',
        ],
        'Ler o código AADSTS exato separa na primeira pergunta um bloqueio de política/conformidade/localização de um problema no aplicativo Authenticator ou na troca de celular.',
        ['Erro de Acesso Condicional ou dispositivo não conforme (53003 / 53000 / 53002).', 'dispositivo_rede'],
        ['Erro no desafio de MFA (50076 / 500121), código recusado ou troca de celular.', 'mfa_metodo'],
        {
          visual: 'n2-intune-compliance',
          yesLabel: 'Acesso Condicional',
          noLabel: 'Falha no MFA',
          learn: {
            purpose:
              'Classificar corretamente o bloqueio no Entra ID usando os códigos AADSTS oficiais e o Correlation ID.',
            eliminates:
              'Evita redefinir o MFA do usuário à toa quando o bloqueio real é um computador não conforme no Intune ou um IP de VPN fora dos Locais Nomeados.',
            riskIfSkipped:
              'Tratar um erro AADSTS53003 como problema de senha ou MFA gera retrabalho, aumenta o risco de bloqueio de conta e não remove a restrição da política.',
            beginnerTip:
              'Sempre copie o Correlation ID e o Timestamp (com segundos) exibidos em “Mais detalhes” — com esses dois dados, a equipe de Identidade encontra o log exato no Entra ID em segundos.',
            beginnerTerms: ['Entra ID', 'VPN'],
          },
          example: {
            normal: {
              label: 'Bloqueio por política de Acesso Condicional',
              output:
                'Você não pode acessar isto agora\nError Code: 53003 (ou 53000: Device is not compliant)\nCorrelation Id: 8f3b21c4-...\nTimestamp: 2026-12-14T11:24:05Z',
              cue: 'Códigos 53003/53000 apontam política de Acesso Condicional, dispositivo ou localização.',
            },
            abnormal: {
              label: 'Exigência ou falha no desafio MFA',
              output:
                'Mais informações necessárias / Falha na verificação\nError Code: 50076 (ou 500121: Authentication failed during strong authentication request)\n(Usuário trocou de celular ou notificação do Authenticator não chega)',
              cue: 'Códigos 50076/500121 indicam pendência, falha ou perda do método de MFA.',
            },
            tip: 'Observe também se o campo “Device state” nos detalhes do erro aparece como “Unregistered” — isso costuma ocorrer ao usar um navegador não suportado ou janela anônima sem token de dispositivo.',
          },
        },
      ),
      dispositivo_rede: q(
        'O computador aparece como “Conforme” no Portal da Empresa e com AzureAdJoined/AzureAdPrt : YES no dsregcmd /status?',
        [
          'Abra um Prompt normal na sessão do titular, execute dsregcmd /status e confira AzureAdJoined : YES e AzureAdPrt : YES.',
          'Abra o aplicativo Portal da Empresa (Company Portal) › Dispositivos e verifique se o equipamento exibe status “Pode acessar recursos da empresa” (Em conformidade) ou alerta vermelho de não conformidade.',
        ],
        'Quando a política exige dispositivo gerenciado e conforme, basta uma pendência de BitLocker/antivírus ou um navegador que não envia o Device ID para disparar o bloqueio.',
        ['Dispositivo conforme no Intune e com PRT ativo, mas ainda bloqueado.', 'local_app'],
        ['Dispositivo não conforme, sem PRT ou acessando sem enviar identidade do dispositivo.', 'conformidade_intune'],
        {
          command: 'dsregcmd /status',
          visual: 'cmd-net-dsreg',
          learn: {
            purpose:
              'Separar bloqueio causado pelo estado do dispositivo (conformidade Intune / envio do PRT) de bloqueio causado por localização de rede, VPN ou regra do aplicativo.',
            eliminates:
              'Descarta problemas de rede/país quando o próprio dispositivo ainda está pendente de conformidade ou usando navegador sem suporte ao envio do Device ID.',
            riskIfSkipped:
              'Pedir liberação de IP ou exceção na política de Acesso Condicional para uma máquina que está apenas sem sincronizar o Intune abre brecha de segurança desnecessária.',
            beginnerTip:
              'Navegadores como Firefox sem política de SSO do Windows ou abas anônimas/convidado não enviam o PRT do dispositivo — por isso o Entra ID enxerga a máquina como “Unregistered” e bloqueia o acesso.',
            beginnerTerms: ['Entra ID', 'BitLocker', 'TPM'],
          },
          example: {
            normal: {
              label: 'Dispositivo conforme e identificado',
              output:
                'dsregcmd /status: AzureAdJoined : YES · AzureAdPrt : YES\nPortal da Empresa: WKST-JUR02 — Pode acessar recursos da empresa (Conforme)',
              cue: 'Dispositivo íntegro direciona o foco para rede confiável (Named Locations), VPN ou escopo do aplicativo.',
            },
            abnormal: {
              label: 'Dispositivo não conforme ou sem PRT',
              output:
                'Portal da Empresa: WKST-JUR02 — Não está em conformidade (Atualização/BitLocker pendente)\nou dsregcmd /status: AzureAdPrt : NO',
              cue: 'Pendência de conformidade ou ausência de PRT impede a aprovação nas regras de dispositivo.',
            },
            tip: 'No detalhe do erro de Acesso Condicional, compare o Device ID informado pelo navegador com o DeviceId do dsregcmd /status para confirmar se o browser está enviando a identidade da estação.',
          },
        },
      ),
      mfa_metodo: q(
        'O titular ainda tem acesso ao aparelho anterior ou a um método alternativo de MFA já cadastrado?',
        [
          'Na tela de verificação do Microsoft Entra ID, clique em “Entrar de outra maneira” (ou “Não consigo usar meu aplicativo Microsoft Authenticator no momento”) e veja quais opções estão disponíveis.',
          'Confirme com o titular se ele ainda está com o celular antigo funcionando ou se possui segundo método ativo (SMS, chamada, chave FIDO2 ou outro aparelho autenticado).',
        ],
        'Existindo método alternativo válido ou o mesmo aparelho com problema de notificação/hora, o próprio titular consegue regularizar o MFA sem precisar de reset administrativo.',
        ['Há método alternativo ativo ou o aparelho atual apenas falha na notificação/código.', 'revalidar_mfa'],
        ['Trocou, perdeu ou formatou o celular e não possui nenhum método alternativo.', 'reset_mfa_seguro'],
        {
          visual: 'win-browser-cache',
          learn: {
            purpose:
              'Determinar se o usuário pode recuperar o acesso de forma autônoma via método secundário ou se será necessário acionar o processo controlado de redefinição de MFA.',
            eliminates:
              'Evita resets administrativos desnecessários quando basta corrigir o relógio do celular, liberar notificações push ou usar o método alternativo para cadastrar o aparelho novo.',
            riskIfSkipped:
              'Solicitar reset de MFA sem verificar métodos alternativos ou sem validar a identidade do titular aumenta o risco de engenharia social e atrasa o retorno do usuário.',
            beginnerTip:
              'Mesmo quando a notificação push (número na tela) não chega ao celular, o código numérico de 6 dígitos gerado dentro do aplicativo Authenticator funciona offline — desde que a hora do telefone esteja automática.',
            beginnerTerms: ['Entra ID', 'VPN'],
          },
          example: {
            normal: {
              label: 'Método alternativo disponível ou falha pontual de push',
              output:
                'Opções exibidas em “Entrar de outra maneira”:\n• Usar um código de verificação do app Authenticator\n• Enviar SMS para +55 ** *****-1234',
              cue: 'Permite autenticar por método alternativo e cadastrar o novo aparelho em Informações de Segurança.',
            },
            abnormal: {
              label: 'Único método perdido após troca/roubo do aparelho',
              output:
                'Única opção disponível: Aprovar solicitação no aplicativo Microsoft Authenticator\n(Celular anterior foi formatado/perdido sem backup de nuvem corporativo)',
              cue: 'Exige verificação antifraude rigorosa e redefinição controlada de MFA ou emissão de TAP pela equipe IAM.',
            },
            tip: 'Nunca peça ao usuário para informar em voz alta ou por chat códigos de 6 dígitos nem aprovar notificações disparadas por terceiros.',
          },
        },
      ),
      conformidade_intune: r(
        'Regularizar conformidade do dispositivo (Intune) e navegador suportado',
        'A política de Acesso Condicional bloqueou o acesso porque o equipamento está não conforme no Intune, sem PRT válido ou utilizando navegador/perfil que não envia o Device ID.',
        [
          'Abra o Portal da Empresa (Company Portal) › Dispositivos, clique no alerta do equipamento para ver o motivo exato da não conformidade (ex.: BitLocker suspenso, antivírus desatualizado ou Windows fora do patch mínimo) e corrija a pendência.',
          'Após corrigir, force a sincronização em Configurações › Contas › Acessar trabalho ou escola › Informações › Sincronizar (e também no Portal da Empresa) aguardando alguns minutos para atualização no Entra ID.',
          'Garanta que o titular acesse o sistema pelo navegador homologado com suporte a Device ID (Microsoft Edge logado no perfil corporativo ou Chrome com extensão Microsoft Single Sign-On) e fora de aba anônima.',
          'Se AzureAdPrt estiver NO na sessão do titular, siga primeiro o roteiro de Entra ID, Hybrid Join e Primary Refresh Token (SSO).',
        ],
        'Confirme status “Em conformidade” no Portal da Empresa e valide a abertura do aplicativo Microsoft 365 sem erro 53000/53003.',
        'Se o dispositivo permanecer não conforme mesmo após sincronizar e corrigir o item apontado, acione Endpoints/Intune enviando o Device ID, o motivo exibido no Portal da Empresa e o Correlation ID do bloqueio.',
        { command: 'dsregcmd /status', visual: 'cmd-net-dsreg' },
      ),
      local_app: r(
        'Validar Rede Confiável (Named Locations), VPN, país de saída e escopo da política',
        'O dispositivo está conforme e identificado, mas a política de Acesso Condicional barrou a entrada por IP de origem fora da rede confiável, país bloqueado, protocolo legado ou risco de sessão.',
        [
          'Confirme se a VPN corporativa exigida para saída por IP confiável está conectada (ou se uma VPN pessoal/proxy externo está alterando a geolocalização do usuário).',
          'Verifique se o usuário está viajando para outro país ou acessando de rede bloqueada por regra geográfica (Named Locations) e se há autorização de viagem/acesso registrada.',
          'Confira se o acesso está sendo tentado em aplicativo antigo que utiliza autenticação legada (IMAP/POP/SMTP básico), geralmente bloqueada por Acesso Condicional.',
          'Reúna Error Code (ex.: 53003), Correlation ID, Timestamp, IP público de saída e aplicativo alvo para análise precisa na aba Acesso Condicional dos Logs de Entrada do Entra ID.',
        ],
        'Após corrigir VPN/aplicativo ou aplicar eventual liberação autorizada, valide o login completo do titular sem novo bloqueio.',
        'Acione Identidade/Segurança (IAM) informando login, Error Code, Correlation ID, Timestamp, Device ID e se o usuário está em viagem ou VPN.',
        { visual: 'win-vpn' },
      ),
      revalidar_mfa: r(
        'Sincronizar Authenticator ou cadastrar novo aparelho usando método alternativo',
        'O titular mantém acesso a um método válido ou enfrenta falha local de notificação/horário no aplicativo autenticador, dispensando redefinição administrativa.',
        [
          'Se o aparelho atual não recebe a notificação push, clique em “Entrar de outra maneira” e use o código de 6 dígitos do Authenticator; confira também se “Data e hora automáticas” está ativado no celular.',
          'Verifique no celular se a economia de bateria ou o bloqueio de notificações não está silenciando o Microsoft Authenticator e teste alternar entre Wi-Fi e dados móveis.',
          'Em caso de troca de celular com método alternativo funcional, oriente o titular a entrar em mysignins.microsoft.com/security-info usando o método secundário para registrar o novo Authenticator e remover o aparelho antigo.',
          'Confirme que o titular mantenha pelo menos dois métodos aprovados pela empresa (quando a política permitir) para evitar bloqueios futuros.',
        ],
        'Peça ao titular para concluir um login completo aprovando o desafio de MFA no aparelho definitivo.',
        'Se o método alternativo também falhar com erro AADSTS500121 ou o portal de segurança estiver bloqueado por política, acione IAM informando o código de erro, Correlation ID e horário.',
        { visual: 'win-datetime' },
      ),
      reset_mfa_seguro: r(
        'Conduzir verificação antifraude e redefinição controlada de MFA / TAP',
        'O titular perdeu o único método de verificação forte configurado e depende de ação administrativa segura no Entra ID para novo cadastro.',
        [
          'Execute rigorosamente o protocolo antifraude da empresa para confirmar a identidade real do solicitante (chamada de vídeo com documento/crachá ou aprovação formal do gestor direto — nunca apenas por e-mail ou chat).',
          'Em caso de perda ou roubo do celular, solicite também a revogação das sessões ativas do Entra ID e o bloqueio/remoção do aparelho no Intune/Exchange.',
          'Acione a equipe de IAM/N2 no chamado já validado para executar “Exigir novo registro de autenticação multifator” ou emitir um Temporary Access Pass (TAP) de curta duração.',
          'Acompanhe o titular na configuração do Microsoft Authenticator no novo dispositivo e na exclusão do método antigo em Informações de Segurança.',
        ],
        'Confirme login corporativo funcionando normalmente com o novo Authenticator e remoção definitiva do dispositivo perdido.',
        'Encaminhe para IAM/Acessos com a evidência da validação antifraude, login do titular, motivo (troca/perda/roubo) e necessidade de revogação de sessões.',
        {
          visual: 'win-browser-cache',
          danger:
            'Nunca aprove redefinição de MFA ou emissão de TAP sem validar a identidade do titular por canal confiável e independente.',
        },
      ),
    },
  },

  {
    id: 'replicacao_dc',
    title: 'Alteração de grupo ou senha não reflete na estação',
    description:
      'Atualização de token Kerberos (whoami /groups), replicação entre controladores de domínio matriz/filial e cache local.',
    keywords:
      'replicacao dc grupo permissao whoami groups logonserver nltest klist purge cache credencial active directory filial repadmin',
    category: 8,
    icon: 'refreshcw',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'identidade-ad',
    nodes: {
      start: q(
        'O sintoma envolve uma permissão de grupo recém-adicionada que ainda não aparece em whoami /groups?',
        [
          'Na sessão do próprio usuário afetado, abra o Prompt de Comando e execute whoami /groups (você pode filtrar com whoami /groups | findstr /i <nome_do_grupo>).',
          'Verifique se a demanda é sobre um grupo de segurança novo que ainda não deu acesso (pasta, sistema, GPO) ou sobre uma troca de senha/desbloqueio recente que não refletiu.',
        ],
        'Permissões de grupo dependem do token Kerberos gravado no momento do logon, enquanto alterações de senha e desbloqueio envolvem replicação entre DCs e cache offline da estação.',
        ['Sim — trata-se de novo grupo de segurança/permissão pendente na sessão.', 'token_novo_login'],
        ['Não — trata-se de troca de senha ou desbloqueio que não reflete na máquina/filial.', 'dc_alcance'],
        {
          command: 'whoami /groups',
          visual: 'cmd-net-dsreg',
          learn: {
            purpose:
              'Separar atraso de atualização de token de grupos na sessão do usuário de problemas de replicação de senha ou cache de logon offline.',
            eliminates:
              'Descarta de imediato hipóteses de permissão errada na pasta quando o grupo recém-concedido ainda nem faz parte do token atual do usuário.',
            riskIfSkipped:
              'Alterar permissões NTFS ou recriar compartilhamentos porque o usuário segue sem acesso — quando o grupo só falta entrar no token — gera falhas graves de segurança.',
            beginnerTip:
              'O Windows lê os grupos de segurança do usuário no momento do logon e monta um “crachá” (token). Se você ganhar um grupo às 10h, seu crachá das 08h continua sem esse grupo até fazer novo logon.',
            beginnerTerms: ['Active Directory (AD)', 'SMB'],
          },
          example: {
            normal: {
              label: 'Novo grupo ainda ausente no token da sessão',
              output:
                'C:\\> whoami /groups | findstr /i Financeiro\n(Nenhuma linha retornada — embora o time de Acessos já tenha incluído o usuário no grupo GRP_Financeiro_RW)',
              cue: 'O token atual da sessão foi gerado antes da inclusão no grupo e precisa ser renovado.',
            },
            abnormal: {
              label: 'Sintoma ligado a senha/desbloqueio (não a grupo)',
              output:
                'Usuário alterou a senha pelo webmail/matriz, mas o notebook na filial ou home office ainda rejeita a senha nova ou só aceita a anterior.',
              cue: 'Direciona para análise de controlador de domínio (site/filial) e cache offline de credencial.',
            },
            tip: 'Se o grupo recém-adicionado for um grupo de COMPUTADOR (por exemplo, para GPO ou 802.1X), apenas o logoff do usuário não basta — é necessário reiniciar a estação.',
          },
        },
      ),
      token_novo_login: q(
        'O usuário já realizou logoff completo (ou reinício) após a inclusão no grupo estando na rede corporativa/VPN?',
        [
          'Confirme se houve um Sair (logoff) completo do Windows após a confirmação da mudança no AD — apenas bloquear a tela (Windows + L) ou rodar klist purge não renova o token interativo da sessão.',
          'Execute echo %LOGONSERVER% no Prompt de Comando para anotar qual controlador de domínio validou o último logon do usuário.',
        ],
        'Sem um novo logon com alcance ao controlador de domínio, o token local mantém a lista antiga de grupos; se já houve novo logon e o grupo ainda falta, o atraso está na replicação entre DCs.',
        ['Já fez logoff/logon completo na rede corporativa, mas o grupo ainda não aparece.', 'replicacao_grupo'],
        ['Ainda não fez novo logon (ou fez fora da rede corporativa/VPN).', 'renovar_token'],
        {
          command: 'echo %LOGONSERVER%',
          visual: 'cmd-net-dsreg',
          learn: {
            purpose:
              'Confirmar se o token da sessão realmente foi reconstruído contra um controlador de domínio depois da alteração de grupo.',
            eliminates:
              'Separa necessidade simples de logoff/logon (90% dos casos) de atraso real de replicação entre DCs de matriz e filial ou sincronização com a nuvem.',
            riskIfSkipped:
              'Acionar a equipe de AD por “falha de replicação” antes de o usuário fazer logoff gera falsos incidentes e atrasa uma solução de 1 minuto.',
            beginnerTip:
              'O comando klist purge limpa tickets Kerberos para acessos de rede, mas aplicativos locais e o Explorador do Windows mantêm o token antigo até o logoff completo ou reinício.',
            beginnerTerms: ['Active Directory (AD)', 'VPN', 'FQDN'],
          },
          example: {
            normal: {
              label: 'Logon validado em DC da filial sem o grupo ainda',
              output:
                'C:\\> echo %LOGONSERVER%\n\\\\DC-FILIAL02\n(Usuário fez logoff e entrou novamente há 2 minutos, mas whoami /groups ainda não mostra o grupo adicionado na matriz)',
              cue: 'Aponta que a alteração feita no DC da matriz ainda não replicou até o DC-FILIAL02.',
            },
            abnormal: {
              label: 'Sessão antiga sem logoff desde o início do expediente',
              output:
                'C:\\> echo %LOGONSERVER%\n\\\\DC-MATRIZ01\n(Sessão aberta desde 08:00; grupo concedido às 10:45 sem logoff posterior)',
              cue: 'Basta salvar os trabalhos e fazer logoff/logon completo com acesso ao DC para atualizar o token.',
            },
            tip: 'Se o sistema acessado for Microsoft 365/Entra ID (SharePoint, Teams, app SaaS), considere também o intervalo de sincronização do Entra Connect (~30 minutos) além do AD local.',
          },
        },
      ),
      dc_alcance: q(
        'A estação alcança normalmente um controlador de domínio (ex.: filial/site remoto) em nltest /dsgetdc?',
        [
          'No Prompt de Comando, execute nltest /dsgetdc:empresa.local (trocando empresa.local pelo FQDN do domínio) e confira o DC retornado e o campo “Nome do Site do DC”.',
          'Compare o resultado com a conectividade atual: confirme se a estação está na rede interna/VPN falando com um DC de filial ou se fez logon offline fora da rede.',
        ],
        'Testar o alcance ao DC separa atraso de replicação entre controladores de matriz/filial de logon em cache offline (muito comum em notebooks de home office após troca de senha pela web).',
        ['Alcança um controlador de domínio (ex.: DC de filial/site), mas a alteração não reflete.', 'replicacao_senha_dc'],
        ['Não alcança nenhum DC no momento do logon (operando em cache offline).', 'cache_credencial'],
        {
          command: 'nltest /dsgetdc:empresa.local',
          visual: 'cmd-net-dsreg',
          learn: {
            purpose:
              'Identificar se a estação está falando com um controlador de domínio específico de site/filial ou trabalhando desconectada com cache local de credenciais.',
            eliminates:
              'Distingue falha/atraso de replicação no AD (entre matriz e filial) de comportamento esperado do cache offline do Windows em notebooks sem VPN pré-logon.',
            riskIfSkipped:
              'Pedir nova troca de senha para um usuário em home office sem VPN piora a dessincronização entre a senha da nuvem e o cache local do Windows.',
            beginnerTip:
              'Quando um notebook está sem VPN na tela de login do Windows, ele não consegue consultar o AD e valida a entrada contra uma cópia criptografada local (cache) da senha ANTERIOR.',
            beginnerTerms: ['Active Directory (AD)', 'VPN', 'DNS', 'FQDN'],
          },
          example: {
            normal: {
              label: 'DC do site remoto respondendo normalmente',
              output:
                'C:\\> nltest /dsgetdc:empresa.local\n           DC: \\\\DC-FILIAL02.empresa.local\n      Address: \\\\10.30.0.10\n  DC Site Name: Filial-Sul\nOur Site Name: Filial-Sul\nO comando foi concluído com êxito',
              cue: 'Estação comunica com o DC-FILIAL02; divergência de senha ou bloqueio aponta replicação entre DCs.',
            },
            abnormal: {
              label: 'Nenhum controlador de domínio alcançável',
              output:
                'C:\\> nltest /dsgetdc:empresa.local\nFalha ao obter o DC: Status = 1355 0x54b ERROR_NO_SUCH_DOMAIN',
              cue: 'Sem alcance ao domínio (VPN desligada ou DNS externo) — a máquina está presa no cache local.',
            },
            tip: 'Anote sempre tanto “DC Site Name” quanto “Our Site Name”: se o site local estiver errado por sub-rede não cadastrada no AD Sites and Services, o PC pode estar autenticando em um DC distante com link lento.',
          },
        },
      ),
      renovar_token: r(
        'Renovar o token Kerberos com logoff completo na rede corporativa',
        'A inclusão no grupo já foi feita no Active Directory, mas o token de segurança da sessão atual foi emitido antes da mudança e só é reconstruído em um novo logon com alcance ao DC.',
        [
          'Confirme que o computador está na rede interna da empresa ou com a VPN corporativa conectada antes de encerrar a sessão.',
          'Peça ao titular para salvar todos os documentos abertos e clicar em Iniciar › ícone do usuário › Sair (evite apenas bloquear a tela com Windows + L).',
          'Se a permissão depender de grupo atribuído ao COMPUTADOR (e não ao usuário), realize um Reiniciar completo da estação.',
          'Após entrar novamente, rode whoami /groups para confirmar que o novo grupo já consta no token da sessão e teste o acesso à pasta ou sistema.',
        ],
        'Execute whoami /groups confirmando a listagem do novo grupo e valide o acesso efetivo ao recurso solicitado.',
        'Se o grupo continuar ausente em whoami /groups após logoff completo na rede corporativa, acione AD/Acessos informando o login, o nome exato do grupo e o DC exibido em echo %LOGONSERVER%.',
        { command: 'whoami /groups', visual: 'cmd-net-dsreg' },
      ),
      replicacao_grupo: r(
        'Diagnosticar atraso de replicação de grupo entre DCs ou sincronização Entra ID',
        'O usuário já renovou o token após a inclusão, mas o controlador de domínio do site ainda não recebeu a alteração da matriz — ou o recurso em nuvem aguarda o ciclo do Entra Connect.',
        [
          'Anote o controlador de domínio local em echo %LOGONSERVER% e o horário exato em que o grupo foi alterado no AD da matriz.',
          'Para recursos locais entre matriz e filial, considere a janela padrão de replicação entre sites (geralmente 15 minutos ou mais); se o prazo já foi superado, há suspeita de falha na topologia de replicação.',
          'Para aplicativos Microsoft 365 / Entra ID, confirme se já passou o ciclo delta do Microsoft Entra Connect (~30 minutos) e se o grupo está dentro de uma OU sincronizada.',
          'Se o grupo já aparecer em whoami /groups mas a pasta/sistema continuar negando acesso, verifique permissões efetivas NTFS/Share ou cache de sessões SMB antigas (desconectar e reconectar o mapeamento).',
        ],
        'Após confirmação da replicação no DC do site, realize novo logoff/logon e confirme o grupo em whoami /groups e o acesso ao recurso.',
        'Acione Infraestrutura/AD informando o nome do grupo, o horário da alteração, o DC de origem e o %LOGONSERVER% da estação para checagem com repadmin /replsummary e repadmin /showrepl.',
        { command: 'nltest /dsgetdc:empresa.local', visual: 'cmd-net-dsreg' },
      ),
      replicacao_senha_dc: r(
        'Investigar replicação de senha ou desbloqueio entre controladores de domínio',
        'A estação comunica com um controlador de domínio, mas a troca de senha ou desbloqueio recente não está consistente entre o PDC Emulator e o DC que atende este site.',
        [
          'Anote o DC retornado por nltest /dsgetdc:<dominio>, o site atribuído à estação e o horário exato da troca de senha ou desbloqueio.',
          'Verifique se o usuário realizou a troca pelo portal de nuvem (SSPR/Entra ID) em ambiente com Password Writeback, onde falhas no agente Entra Connect impedem a senha de voltar ao AD local.',
          'Evite múltiplas tentativas de senha na estação enquanto a convergência entre DCs é checada para não acionar novo bloqueio de conta.',
          'Acompanhe com a equipe de AD a saúde da replicação do DC local em relação ao PDC Emulator (repadmin /showrepl, eventos DFSR/NTDS Replication e links WAN entre matriz e filial).',
        ],
        'Após a convergência confirmada no DC do site, peça ao titular para autenticar uma única vez e valide acesso consistente na rede e no webmail.',
        'Acione Infraestrutura/AD com o DC exibido no nltest, o site da filial, o login afetado, o canal onde a senha foi trocada (AD local vs SSPR nuvem) e o horário exato.',
        { command: 'nltest /dsgetdc:empresa.local', visual: 'cmd-net-dsreg' },
      ),
      cache_credencial: r(
        'Atualizar cache local de credencial via VPN e limpar senhas antigas do cofre',
        'A estação autenticou offline usando o cache local do Windows porque não alcançava um DC no logon; por isso continua exigindo a senha antiga localmente após troca feita em outro canal.',
        [
          'Peça ao titular para entrar no Windows usando a senha ANTERIOR (ainda válida no cache offline local) caso esteja fora do escritório sem VPN pré-logon.',
          'Assim que a área de trabalho abrir, conecte a VPN corporativa e confirme alcance ao domínio com nltest /dsgetdc:<dominio>.',
          'Com a VPN conectada, bloqueie a tela (Windows + L) e peça ao titular para desbloquear digitando a senha NOVA — isso força o Windows a validar no DC e atualizar o cache local.',
          'Execute cmdkey /list e remova entradas corporativas antigas no Gerenciador de Credenciais para evitar bloqueio de conta em segundo plano.',
        ],
        'Confirme que o Windows passa a aceitar a senha nova no bloqueio/desbloqueio e que não há pop-ups repetidos de credencial.',
        'Se a estação continuar sem atualizar o cache mesmo com VPN conectada e DC alcançável no nltest, acione AD/Redes enviando o resultado do nltest, o DNS da VPN e eventuais erros de canal seguro.',
        { command: 'cmdkey /list', visual: 'win-credman' },
      ),
    },
  },

  {
    id: 'certificado_adcs',
    title: 'Certificado corporativo (AD CS / autoenrollment) ausente ou expirado',
    description:
      'Diagnóstico de certificados de máquina e usuário (802.1X, VPN, cliente TLS), certmgr.msc/certlm.msc e renovação controlada.',
    keywords:
      'certificado ad cs adcs autoenrollment certmgr.msc certlm.msc certutil 802.1x vpn expirado pki ca chave privada',
    category: 8,
    icon: 'shield',
    tier: 'N2',
    platform: 'Windows',
    specialty: 'identidade-ad',
    danger:
      'Não exclua certificados antigos nem chaves privadas antes de confirmar ausência de dependência de criptografia de arquivos (EFS) ou assinatura e antes de validar que o novo certificado foi emitido com êxito.',
    nodes: {
      start: q(
        'O repositório de certificados (certmgr.msc ou certlm.msc) mostra o certificado corporativo esperado ausente ou expirado?',
        [
          'Para certificados de usuário (VPN de usuário, assinatura, e-mail, Wi-Fi por usuário), pressione Windows + R e abra certmgr.msc › Pessoal › Certificados.',
          'Para certificados de máquina (802.1X cabeado/Wi-Fi de dispositivo, VPN de máquina), abra certlm.msc elevado › Pessoal › Certificados e confira “Emitido por” (CA interna), “Uso pretendido” e “Data de validade”.',
        ],
        'Verificar diretamente os repositórios Pessoais de Usuário e Computador confirma em segundos se o certificado existe, se pertence ao escopo certo e se ainda está dentro da validade.',
        ['Certificado corporativo ausente, vencido ou no repositório errado.', 'politica_ca'],
        ['Certificado corporativo está presente no repositório correto e dentro da validade.', 'cadeia_aplicacao'],
        {
          command: 'certmgr.msc',
          visual: 'win-cert-proxy-profile',
          learn: {
            purpose:
              'Inspecionar os repositórios locais de certificados (usuário e máquina) para validar presença, emissor corporativo e data de expiração.',
            eliminates:
              'Separa falta ou vencimento real do certificado (falha de autoenrollment/AD CS) de erro na cadeia da CA, chave privada ou perfil de VPN/802.1X.',
            riskIfSkipped:
              'Reconfigurar cliente VPN ou perfil de Wi-Fi 802.1X sem conferir se o certificado venceu faz a autenticação continuar falhando sem explicação clara.',
            beginnerTip:
              'Muita gente abre só o certmgr.msc (Usuário Atual) e acha que o certificado sumiu, quando o Wi-Fi ou cabo 802.1X corporativo usa o certificado de Computador em certlm.msc!',
            beginnerTerms: ['Active Directory (AD)', 'VPN', 'GPO (Diretiva de Grupo)'],
          },
          example: {
            normal: {
              label: 'Certificado corporativo ausente ou vencido',
              output:
                'certlm.msc › Pessoal › Certificados:\nWKST-ENG07.empresa.local | Emitido por: Corp-Issuing-CA | Validade: 01/12/2026 (EXPIRADO)\n(ou lista Pessoal vazia sem certificado emitido pela CA corporativa)',
              cue: 'Certificado vencido ou ausente impede autenticação 802.1X, VPN ou TLS cliente.',
            },
            abnormal: {
              label: 'Certificado presente e dentro da validade',
              output:
                'certlm.msc › Pessoal › Certificados:\nWKST-ENG07.empresa.local | Emitido por: Corp-Issuing-CA | Validade: 14/12/2027\nUso pretendido: Autenticação de Cliente',
              cue: 'O certificado existe e está válido — o foco passa para cadeia de confiança, chave privada ou perfil do cliente.',
            },
            tip: 'Em ambientes com renovação recente, podem coexistir um certificado antigo expirado e um novo válido no mesmo repositório; verifique todos os itens emitidos pela CA interna.',
          },
        },
      ),
      politica_ca: q(
        'A estação alcança o domínio/CA corporativa pela rede e tem a política de autoenrollment aplicada?',
        [
          'Confirme se o equipamento está na rede interna corporativa ou conectado a uma VPN com alcance ao controlador de domínio e à Autoridade Certificadora interna (AD CS).',
          'Execute gpresult /r em Prompt elevado para verificar se a GPO de PKI/Autoenrollment consta em Aplicados e cheque no Visualizador de Eventos › Aplicativo erros de origem CertificateServicesClient-AutoEnrollment.',
        ],
        'O registro automático (autoenrollment) exige política de GPO ativa e comunicação direta com o AD/CA corporativa (ou servidor CEP/CES) para solicitar e baixar o novo certificado.',
        ['Rede/domínio acessíveis e GPO de autoenrollment aplicada na estação.', 'renovacao_controlada'],
        ['Fora da rede corporativa/VPN, CA inacessível ou GPO de autoenrollment ausente.', 'sem_alcance_ca'],
        {
          command: 'gpresult /r',
          visual: 'cmd-gpupdate',
          learn: {
            purpose:
              'Validar se a estação possui os dois pré-requisitos indispensáveis para renovação automática: alcance à infraestrutura AD CS e política de Autoenrollment aplicada.',
            eliminates:
              'Evita executar comandos de renovação em um notebook isolado fora da VPN ou sem GPO de PKI aplicada, onde a solicitação nunca chegará à CA.',
            riskIfSkipped:
              'Tentar forçar certutil -pulse sem alcance à CA ou sem permissão no template falha silenciosamente e atrasa o diagnóstico de bloqueio de rede ou PKI.',
            beginnerTip:
              'Notebooks que passam muitos meses só em home office sem conectar à rede interna costumam perder a janela de renovação automática (autoenrollment) antes do vencimento do certificado.',
            beginnerTerms: ['Active Directory (AD)', 'GPO (Diretiva de Grupo)', 'VPN', 'DNS'],
          },
          example: {
            normal: {
              label: 'Política de autoenrollment ativa na rede corporativa',
              output:
                'C:\\> gpresult /r\nObjetos de Diretiva de Grupo Aplicados:\n    GPO-PKI-Autoenrollment-Estacoes\n(Rede corporativa ativa e DNS interno resolvendo a CA)',
              cue: 'Pré-requisitos atendidos para disparar renovação controlada via autoenrollment.',
            },
            abnormal: {
              label: 'Sem alcance à CA ou erro no AutoEnrollment',
              output:
                'Log Aplicativo · CertificateServicesClient-AutoEnrollment · Evento 13 / 64\nFalha no registro automático de certificado: O servidor RPC não está disponível (0x800706ba)',
              cue: 'Estação sem alcance à CA corporativa, porta RPC/DCOM bloqueada ou falta de permissão no template.',
            },
            tip: 'Se o certificado de VPN já venceu e era exigido para abrir a própria VPN, o equipamento normalmente precisará conectar temporariamente na rede cabeada interna ou usar um método de contingência aprovado pela TI.',
          },
        },
      ),
      cadeia_aplicacao: q(
        'No certificado válido, o “Caminho de Certificação” está OK e há chave privada?',
        [
          'Dê duplo clique no certificado corporativo válido em certmgr.msc ou certlm.msc e confira na aba “Geral” a mensagem “Você tem uma chave privada correspondente a este certificado”.',
          'Clique na aba “Caminho de Certificação” e confirme se toda a cadeia (CA Raiz e CA Emissora) aparece sem alerta vermelho e com status “Este certificado está OK”.',
        ],
        'Um certificado dentro da validade ainda falha em 802.1X, VPN ou TLS se a chave privada estiver ausente/corrompida ou se a cadeia da CA Raiz/Intermediária não for confiável.',
        ['Cadeia íntegra (“Este certificado está OK”) e chave privada confirmada.', 'perfil_servico'],
        ['Alerta na cadeia de certificação, CRL inacessível ou falta de chave privada.', 'cadeia_ou_chave'],
        {
          command: 'certmgr.msc',
          visual: 'win-cert-proxy-profile',
          learn: {
            purpose:
              'Validar a integridade criptográfica do certificado (presença da chave privada e confiança completa até a CA Raiz) antes de culpar o cliente VPN ou 802.1X.',
            eliminates:
              'Separa certificado corrompido ou sem CA Raiz instalada de erro de seleção de perfil dentro do cliente VPN, navegador ou adaptador de rede.',
            riskIfSkipped:
              'Reinstalar o cliente VPN enquanto falta a CA Intermediária ou a chave privada foi perdida no TPM não corrige a falha de handshake TLS.',
            beginnerTip:
              'O pequeno ícone de chave dourada na aba Geral confirma que a estação possui a chave privada necessária para provar sua identidade; sem ela, o certificado serve apenas para leitura, não para autenticar.',
            beginnerTerms: ['Active Directory (AD)', 'Proxy', 'VPN', 'TPM'],
          },
          example: {
            normal: {
              label: 'Chave privada presente e cadeia confiável',
              output:
                'Aba Geral: “Você tem uma chave privada correspondente a este certificado.”\nAba Caminho de Certificação:\n  Corp-Root-CA → Corp-Issuing-CA → WKST-ENG07.empresa.local\nStatus do certificado: Este certificado está OK.',
              cue: 'Certificado totalmente íntegro; a falha está na configuração ou seleção dentro do serviço/app.',
            },
            abnormal: {
              label: 'Cadeia quebrada ou ausência de chave privada',
              output:
                'Aba Caminho de Certificação:\n  [!] Corp-Issuing-CA — “Não há informações suficientes para verificar este certificado”\n(ou ausência do aviso de chave privada na aba Geral)',
              cue: 'Falta certificado da CA Raiz/Intermediária confiável, acesso à lista de revogação (CRL) ou chave privada corrompida.',
            },
            tip: 'Mesmo com a cadeia local aparentemente OK, verifique se um proxy bloqueando HTTP não está impedindo a estação de baixar a CRL (Lista de Certificados Revogados).',
          },
        },
      ),
      renovacao_controlada: r(
        'Executar renovação controlada via autoenrollment (gpupdate e certutil -pulse)',
        'A estação tem rede e política de autoenrollment ativas, permitindo solicitar e instalar o novo certificado corporativo sem intervenção manual arriscada.',
        [
          'Execute gpupdate /force no Prompt de Comando (elevado para certificado de máquina) para garantir que as diretivas de PKI mais recentes estejam carregadas.',
          'Dispare o pulso de registro automático no terminal: certutil -pulse (para certificado de máquina, elevado) ou certutil -user -pulse (para certificado do usuário atual).',
          'Aguarde cerca de 1 minuto, atualize a janela certlm.msc ou certmgr.msc (F5) e confira o novo certificado emitido pela CA corporativa com validade atualizada e chave privada presente.',
          'Preserve certificados antigos até validar completamente 802.1X/VPN/assinatura e confirmar inexistência de arquivos criptografados (EFS) vinculados a eles.',
        ],
        'Confirme o novo certificado válido em certlm.msc/certmgr.msc (e ausência de erros no log Aplicativo) e valide a conexão 802.1X, VPN ou sistema TLS.',
        'Se o novo certificado não for emitido após certutil -pulse, acione PKI/AD enviando os eventos de CertificateServicesClient-AutoEnrollment (log Aplicativo), o hostname/login e o nome do template esperado.',
        { command: 'gpupdate /force', visual: 'cmd-gpupdate' },
      ),
      sem_alcance_ca: r(
        'Restabelecer alcance à CA interna (AD CS) e validar permissão no template',
        'O autoenrollment não alcançou a Autoridade Certificadora corporativa por falta de rede interna/VPN, bloqueio de RPC/HTTP (CEP/CES) ou falta de permissão no modelo de certificado.',
        [
          'Conecte a estação na rede cabeada corporativa interna (ou canal de contingência autorizado caso a VPN dependa do próprio certificado vencido) e confirme DNS interno em ipconfig /all.',
          'Valide se a GPO de Autoenrollment está aplicada no escopo da estação/usuário (se estiver ausente, siga o roteiro de GPO não aplicada ou conflito de políticas).',
          'Consulte os detalhes do evento de erro (ex.: 0x800706ba RPC indisponível ou 0x80094012 permissão negada no template) em Visualizador de Eventos › Aplicativo.',
          'Encaminhe à equipe de PKI/AD para confirmar serviço CertSvc ativo na CA, portas/CEP-CES liberados e permissão Enroll/Autoenroll do grupo da máquina/usuário no template.',
        ],
        'Após restabelecer alcance à CA ou ajustar o template, repita gpupdate /force e certutil -pulse e confirme a emissão do certificado válido.',
        'Acione PKI/AD informando o código hexadecimal do erro no AutoEnrollment, o nome da CA/template, o hostname/login e se outros equipamentos do setor também falham na renovação.',
        { command: 'certmgr.msc', visual: 'win-cert-proxy-profile' },
      ),
      cadeia_ou_chave: r(
        'Corrigir cadeia de confiança da CA, acesso à CRL ou chave privada corrompida',
        'O certificado está dentro da validade, mas a autenticação falha porque falta a CA Raiz/Intermediária no repositório confiável, a verificação de revogação (CRL/OCSP) está bloqueada ou a chave privada foi perdida.',
        [
          'Em certlm.msc, verifique se os certificados da CA Raiz corporativa constam em “Autoridades de Certificação Raiz Confiáveis” e a emissora em “Autoridades de Certificação Intermediárias”; execute gpupdate /force caso tenham sido removidos.',
          'Anote os endereços HTTP/LDAP exibidos na aba “Detalhes › Pontos de Distribuição de CRL” e confirme se o proxy ou firewall não está bloqueando a verificação de revogação.',
          'Se o aviso de chave privada estiver ausente (comum após troca de placa-mãe/TPM ou restauração de perfil), confirme com o titular que não há arquivos EFS dependentes e solicite reemissão controlada pela CA.',
          'Em caso de certificado em token USB/SmartCard, valide o driver/middleware oficial do token e teste em outra porta USB direta.',
        ],
        'Reabra o certificado em certmgr.msc/certlm.msc confirmando status “Este certificado está OK” e chave privada presente, depois repita o acesso 802.1X/VPN/TLS.',
        'Acione PKI/Redes levando o print da aba Caminho de Certificação, o resultado do teste de CRL/OCSP e a confirmação de presença ou ausência da chave privada.',
        { command: 'certmgr.msc', visual: 'win-cert-proxy-profile' },
      ),
      perfil_servico: r(
        'Ajustar seleção do certificado no perfil 802.1X, cliente VPN ou navegador',
        'O certificado corporativo, a chave privada e a cadeia de confiança estão íntegros; a falha ocorre porque o aplicativo ou perfil de rede está selecionando um certificado antigo, escopo errado ou EKU incompatível.',
        [
          'Verifique se o repositório contém mais de um certificado (ex.: um antigo expirado ao lado do novo válido) confundindo a seleção automática do cliente VPN, 802.1X ou navegador.',
          'Confira na aba “Detalhes › Uso Avançado de Chave (EKU)” se o certificado possui exatamente o propósito exigido pelo serviço (ex.: Autenticação de Cliente 1.3.6.1.5.5.7.3.2).',
          'No cliente VPN, perfil Wi-Fi/Ethernet 802.1X ou navegador, selecione explicitamente o certificado corporativo vigente (ou reinicie o aplicativo/navegador para limpar o cache de seleção SSL).',
          'Apenas após validar o serviço funcionando e confirmar ausência de dependência EFS/assinatura, solicite autorização para arquivar ou remover duplicatas antigas já expiradas.',
        ],
        'Refaça a conexão VPN, 802.1X ou abertura do portal TLS confirmando autenticação automática com o certificado vigente.',
        'Se o servidor continuar recusando um certificado válido e com EKU correto, acione Redes/PKI enviando o número de série (Thumbprint) do certificado, o nome do perfil VPN/802.1X e o horário exato para análise nos logs do RADIUS/NPS ou gateway.',
        { visual: 'win-vpn' },
      ),
    },
  },
]
