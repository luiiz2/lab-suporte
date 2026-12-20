import type { QuestionLearningEntry } from './types'

export const learningBatch2: Record<string, QuestionLearningEntry> = {
  'instavel.meio': {
    learn: {
      purpose:
        'Identificar o meio físico ativo (Wi-Fi ou cabo Ethernet) e, no caso de rede sem fio, medir imediatamente a porcentagem de sinal e a banda conectada.',
      eliminates:
        'Separa degradação típica de rádio sem fio (sinal fraco, interferência em 2,4 GHz ou distância do ponto de acesso) de gargalos no cabeamento (patch cord danificado, placa Ethernet ou consumo local).',
      riskIfSkipped:
        'Investigar cabo de rede ou DNS enquanto o notebook opera no Wi-Fi com sinal crítico desperdiça tempo e leva a conclusões equivocadas.',
      beginnerTip:
        'Mesmo com um cabo plugado, olhe o ícone de rede perto do relógio para confirmar se o Windows está realmente na Ethernet ou se caiu para o Wi-Fi por falta de enlace.',
      beginnerTerms: ['LAN', 'Latência', 'Driver'],
    },
    example: {
      normal: {
        label: 'Wi-Fi estável (5 GHz, sinal alto)',
        output:
          'C:\\> netsh wlan show interfaces\nSSID                   : Rede-Corporativa\nTipo de rádio          : 802.11ax (5 GHz)\nSinal                  : 84%\nTaxa de recep. (Mbps)  : 866.7',
        cue: 'Sinal acima de 70% em 5 GHz com taxa alta indica boa cobertura sem fio na mesa de trabalho.',
      },
      abnormal: {
        label: 'Wi-Fi degradado (sinal abaixo de 50%)',
        output:
          'C:\\> netsh wlan show interfaces\nSSID                   : Rede-Corporativa\nTipo de rádio          : 802.11n (2,4 GHz)\nSinal                  : 38%\nTaxa de recep. (Mbps)  : 54',
        cue: 'Sinal abaixo de 50% derruba a velocidade efetiva, eleva a latência e causa travamentos em chamadas.',
      },
      tip: 'Se o comando mostrar “Estado: desconectado” ou não listar interface sem fio, o tráfego ativo está passando pelo cabo de rede (Ethernet).',
    },
  },

  'ip.start': {
    learn: {
      purpose:
        'Confirmar se o Windows registrou formalmente duplicidade de endereço IPv4 por meio de alerta na tela ou do Evento 4199 (origem Tcpip) no log Sistema.',
      eliminates:
        'Separa colisão real de endereço IP (outro aparelho usando o mesmo IPv4 na rede) de cenários em que a máquina apenas não recebeu concessão do DHCP.',
      riskIfSkipped:
        'Alterar configurações locais sem checar o Evento 4199 mascara um IP fixo indevido ou falha de escopo DHCP que continuará derrubando a estação.',
      beginnerTip:
        'No Visualizador de Eventos (Logs do Windows › Sistema), filtre pela origem Tcpip e ID 4199 no horário da queda; a descrição costuma trazer o endereço MAC do outro equipamento.',
      beginnerTerms: ['IP (Endereço IP)', 'DHCP', 'MAC (Endereço físico)'],
    },
    example: {
      normal: {
        label: 'Sem registro de conflito Tcpip',
        output:
          'Logs do Windows › Sistema (Filtro: Origem Tcpip, ID 4199)\nNúmero de eventos encontrados: 0\nNenhum alerta de duplicidade de IPv4 no horário da falha.',
        cue: 'Ausência do Evento 4199 direciona a investigação para configuração do DHCP ou endereço IP ausente/inválido.',
      },
      abnormal: {
        label: 'Evento 4199 registrado no log',
        output:
          'Logs do Windows › Sistema\nNível: Erro | Origem: Tcpip | ID do Evento: 4199\n"O sistema detectou um conflito de endereço IP 192.168.1.45 com o sistema que tem o endereço de hardware de rede 00-1A-2B-3C-4D-5E."',
        cue: 'Confirma conflito de IPv4 na rede local e fornece o endereço MAC do equipamento conflitante para a equipe de Redes.',
      },
      tip: 'Anote o IP em conflito, o horário exato e o MAC citado no evento — nunca tente contornar digitando outro IP fixo manualmente na máquina.',
    },
  },

  'ip.auto': {
    learn: {
      purpose:
        'Verificar no ipconfig /all se o adaptador de rede ativo recebe endereço automaticamente (DHCP Habilitado = Sim) ou está preso a um IP fixo manual.',
      eliminates:
        'Identifica rapidamente configurações manuais antigas, causa frequente de conflito de IP ou perda de rede ao mudar de setor ou VLAN.',
      riskIfSkipped:
        'Acionar a equipe de redes por suspeita de pane no servidor DHCP quando a placa está com IP manual gravado localmente gera escalonamento desnecessário.',
      beginnerTip:
        'O ipconfig /all exibe vários adaptadores virtuais e de VPN; ignore todos os blocos com “Mídia desconectada” e leia apenas a placa Ethernet ou Wi-Fi em uso.',
      beginnerTerms: ['DHCP', 'IP (Endereço IP)', 'VLAN'],
    },
    example: {
      normal: {
        label: 'Endereçamento automático (DHCP = Sim)',
        output:
          'Adaptador Ethernet Ethernet:\n   DHCP Habilitado . . . . . . . . . : Sim\n   Endereço IPv4 . . . . . . . . . . : 10.20.4.118(Preferencial)\n   Servidor DHCP . . . . . . . . . . : 10.20.4.1',
        cue: 'DHCP Habilitado = Sim confirma que a estação negocia endereço automaticamente com a rede.',
      },
      abnormal: {
        label: 'IP fixo configurado manualmente (DHCP = Não)',
        output:
          'Adaptador Ethernet Ethernet:\n   DHCP Habilitado . . . . . . . . . : Não\n   Endereço IPv4 . . . . . . . . . . : 192.168.1.45(Preferencial)\n   Gateway Padrão . . . . . . . . . . : 192.168.1.1',
        cue: 'DHCP Habilitado = Não evidencia IP estático local, sujeito a conflito ou faixa incompatível com a rede atual.',
      },
      tip: 'Antes de trocar qualquer estação de IP manual para automático, confirme com a TI se o equipamento não exige endereço estático documentado.',
    },
  },

  'ip.link': {
    learn: {
      purpose:
        'Checar no bloco ativo do ipconfig /all se o Windows recebeu um IPv4 interno válido ou se gerou um endereço APIPA (169.254.x.x) por falta de resposta do DHCP.',
      eliminates:
        'Distingue falha na entrega do IP pelo DHCP (sem conectividade roteável) de cenários em que o endereço corporativo já chegou normalmente.',
      riskIfSkipped:
        'Testar DNS, proxy ou sistemas internos em uma máquina com IP 169.254.x.x e Gateway em branco sempre falhará porque a estação não está roteada na rede.',
      beginnerTip:
        'Qualquer endereço iniciado por 169.254 acompanhado de máscara 255.255.0.0 e Gateway vazio é APIPA: o Windows criou um número temporário sozinho por não ouvir o DHCP.',
      beginnerTerms: ['APIPA', 'DHCP', 'Gateway', 'Máscara de sub-rede'],
    },
    example: {
      normal: {
        label: 'IPv4 corporativo com Gateway preenchido',
        output:
          'Adaptador Ethernet Ethernet:\n   Endereço IPv4 . . . . . . . . . . : 10.20.4.118(Preferencial)\n   Máscara de Sub-rede . . . . . . . : 255.255.255.0\n   Gateway Padrão . . . . . . . . . . : 10.20.4.1',
        cue: 'IP interno (10.x, 172.16–31.x ou 192.168.x) junto com Gateway padrão comprova concessão DHCP válida.',
      },
      abnormal: {
        label: 'Endereço APIPA (169.254.x.x) sem Gateway',
        output:
          'Adaptador Ethernet Ethernet:\n   Endereço IPv4 de Configuração Automática : 169.254.42.19(Preferencial)\n   Máscara de Sub-rede . . . . . . . . . . . : 255.255.0.0\n   Gateway Padrão . . . . . . . . . . . . . . :',
        cue: 'Prefixo 169.254.x.x ou linha IPv4 ausente com Gateway vazio comprova falha na comunicação com o servidor DHCP.',
      },
      tip: 'Evite liberar o endereço IP durante atendimento remoto para não derrubar a própria sessão; confirme antes qual interface está ativa e garanta um canal alternativo.',
    },
  },

  'compartilhada.start': {
    learn: {
      purpose:
        'Confirmar nas Configurações do Windows se a fila oficial da impressora compartilhada está instalada e apontando para o servidor de impressão atual.',
      eliminates:
        'Descarta rapidamente mapeamentos ausentes, filas renomeadas após migração ou envio acidental para uma fila antiga duplicada.',
      riskIfSkipped:
        'Investigar rede, Spooler ou servidor enquanto o usuário imprime em um atalho aposentado (ex.: fila de servidor antigo) prolonga o atendimento sem resultado.',
      beginnerTip:
        'Em redes corporativas, o nome oficial costuma indicar o servidor onde a fila está publicada (ex.: HP_Recepcao em srv-print01); confira se não existem duas filas parecidas.',
      beginnerTerms: ['SMB', 'Spooler'],
    },
    example: {
      normal: {
        label: 'Fila oficial mapeada e visível',
        output:
          'Configurações › Impressoras e scanners:\n• HP_Recepcao em srv-print01  (Pronta · Padrão)\n• Microsoft Print to PDF      (Pronta)',
        cue: 'O nome corresponde à fila oficial publicada no servidor de impressão atual da empresa.',
      },
      abnormal: {
        label: 'Fila oficial ausente ou atalho obsoleto',
        output:
          'Configurações › Impressoras e scanners:\n• HP_Recepcao_ANTIGA          (Offline)\n(Fila oficial HP_Recepcao em srv-print01 não consta na lista)',
        cue: 'A fila oficial sumiu ou o usuário está tentando imprimir em uma fila desativada.',
      },
      tip: 'Antes de remover filas duplicadas, confirme nas Propriedades da impressora qual servidor e qual porta cada atalho usa para não excluir uma fila ainda ativa.',
    },
  },

  'compartilhada.todos': {
    learn: {
      purpose:
        'Delimitar se a indisponibilidade da fila compartilhada atinge todo o setor ou está restrita apenas ao computador atendido.',
      eliminates:
        'Separa falhas locais desta estação (perfil, driver, credencial ou Spooler local) de problemas coletivos no servidor de impressão, na impressora física ou na rede do setor.',
      riskIfSkipped:
        'Reinstalar drivers ou mexer no Windows do usuário quando a impressora está travada para todo o andar desperdiça esforço e acumula trabalhos na fila.',
      beginnerTip:
        'Peça ao colega apenas para olhar se a impressora aparece como “Pronta” ou “Offline” no PC dele — evite disparar várias páginas de teste ao mesmo tempo.',
      beginnerTerms: ['Spooler', 'LAN', 'SMB'],
    },
    example: {
      normal: {
        label: 'Colegas imprimem normalmente',
        output:
          'Estação do colega (mesmo setor):\n• HP_Recepcao em srv-print01 — Pronta (documento saiu agora)\nEstação atendida:\n• HP_Recepcao em srv-print01 — Offline / Erro',
        cue: 'Impressora e servidor respondem para o restante do setor, concentrando a investigação apenas nesta estação.',
      },
      abnormal: {
        label: 'Falha coletiva no setor',
        output:
          'Estação atendida: HP_Recepcao em srv-print01 — Offline\nEstação colega 1: HP_Recepcao em srv-print01 — Offline\nEstação colega 2: documento preso em "Imprimindo"',
        cue: 'Vários usuários impactados na mesma fila apontam falha no equipamento físico, no host/servidor ou na rede.',
      },
      tip: 'Não cancele trabalhos de outros usuários na fila compartilhada nem reinicie o Spooler de um servidor sem autorização do responsável.',
    },
  },

  'compartilhada.host': {
    learn: {
      purpose:
        'Confirmar se o PC anfitrião ou o servidor que compartilha a impressora está ligado, acordado e acessível pela rede.',
      eliminates:
        'Detecta imediatamente indisponibilidade do host de impressão (desligado, em suspensão ou desconectado da rede) antes de analisar drivers ou permissões.',
      riskIfSkipped:
        'Tentar remapear a impressora ou ajustar o Spooler local enquanto o computador anfitrião está desligado ou sem rede nunca restaurará a fila.',
      beginnerTip:
        'Substitua srv-print01 pelo nome real do servidor ou do PC que hospeda a impressora. Lembre que alguns firewalls bloqueiam ICMP (ping), então confirme também o estado físico do host quando possível.',
      beginnerTerms: ['ICMP', 'DNS', 'SMB'],
    },
    example: {
      normal: {
        label: 'Anfitrião ligado e respondendo',
        output:
          'C:\\> ping srv-print01\nDisparando srv-print01 [10.10.2.15] com 32 bytes de dados:\nResposta de 10.10.2.15: bytes=32 tempo=1ms TTL=128\nPacotes: Enviados = 4, Recebidos = 4, Perdidos = 0 (0% de perda)',
        cue: 'Nome traduzido e respostas com 0% de perda confirmam que o servidor/anfitrião está ligado e alcançável.',
      },
      abnormal: {
        label: 'Host inacessível ou desligado',
        output:
          'C:\\> ping srv-print01\nDisparando srv-print01 [10.10.2.15] com 32 bytes de dados:\nEsgotado o tempo limite do pedido.\nPacotes: Enviados = 4, Recebidos = 0, Perdidos = 4 (100% de perda)',
        cue: '100% de perda ou erro ao localizar o host sugere PC anfitrião desligado/suspenso, fora da rede ou falha de DNS.',
      },
      tip: 'Quando uma impressora USB é compartilhada por outro PC do setor, basta esse computador entrar em suspensão para derrubar a impressão de todos os colegas.',
    },
  },

  'azul.start': {
    learn: {
      purpose:
        'Coletar o Código de parada (Stop Code), o módulo .sys indicado na tela azul ou o evento BugCheck (ID 1001) no Visualizador de Eventos.',
      eliminates:
        'Separa travamento do kernel do Windows com código rastreável (driver, memória ou atualização) de apagão súbito sem tela azul (energia, fonte ou calor, gerando apenas Kernel-Power ID 41).',
      riskIfSkipped:
        'Encaminhar o chamado dizendo apenas “o PC reiniciou” sem Stop Code, arquivo .sys e horário exato impede identificar o driver ou componente causador.',
      beginnerTip:
        'Mesmo quando a tela azul fecha em poucos segundos, o Windows costuma registrar o código em Logs do Windows › Sistema com origem BugCheck (ID 1001) junto ao horário do Kernel-Power (ID 41).',
      beginnerTerms: ['Driver', 'RAM (Memória)'],
    },
    example: {
      normal: {
        label: 'Apagão súbito sem BugCheck',
        output:
          'Logs do Windows › Sistema\nNível: Crítico | Origem: Kernel-Power | ID: 41\n"O sistema foi reiniciado sem um desligamento correto primeiro."\n(Nenhum evento BugCheck ID 1001 registrado no horário)',
        cue: 'Kernel-Power 41 isolado, sem Stop Code nem BugCheck, aponta corte de energia, botão segurado, fonte ou superaquecimento.',
      },
      abnormal: {
        label: 'Stop Code e driver .sys identificados',
        output:
          'Tela azul / Logs do Windows › Sistema (BugCheck ID 1001):\nCódigo de parada: DRIVER_IRQL_NOT_LESS_OR_EQUAL\nO que falhou: Netwtw10.sys',
        cue: 'O Stop Code classifica a falha do kernel e o módulo .sys (ex.: Netwtw10.sys, Wi-Fi Intel) indica o driver envolvido.',
      },
      tip: 'Anote sempre o horário exato, o texto completo do Código de parada e o nome do arquivo .sys (quando exibido) — esses dados aceleram muito a análise do N2.',
    },
  },

  'azul.repete': {
    learn: {
      purpose:
        'Avaliar a frequência recente das telas azuis e cruzar as datas com instalações recentes no Histórico de atualizações do Windows ou de drivers.',
      eliminates:
        'Separa um travamento pontual isolado (que pode ser monitorado após garantir backup) de um padrão recorrente que exige contenção imediata e diagnóstico aprofundado.',
      riskIfSkipped:
        'Tratar telas azuis repetidas como incidente isolado expõe o usuário a perda de trabalho aberto e atrasa a descoberta de driver incompatível ou peça falhando.',
      beginnerTip:
        'Compare as datas dos eventos BugCheck no Visualizador de Eventos com o Histórico de atualizações do Windows Update para perceber se as quedas começaram logo após um pacote específico.',
      beginnerTerms: ['Driver', 'RAM (Memória)', 'SSD'],
    },
    example: {
      normal: {
        label: 'Episódio único e isolado',
        output:
          'Logs do Windows › Sistema (últimos 14 dias):\n• 14/12 09:12 — BugCheck ID 1001 (1 única ocorrência)\nUsuário relata operação estável antes e depois do reinício.',
        cue: 'Uma única tela azul sem recorrência pede registro do código e acompanhamento, sem medidas invasivas.',
      },
      abnormal: {
        label: 'Quedas repetidas após atualização',
        output:
          'Logs do Windows › Sistema (últimos 3 dias):\n• 12/12 14:05 — BugCheck ID 1001\n• 13/12 10:40 — BugCheck ID 1001\n• 14/12 09:15 — BugCheck ID 1001\nHistórico Update: atualização de driver instalada em 12/12.',
        cue: 'Recorrência em dias diferentes ou múltiplas vezes no dia confirma instabilidade ativa e exige ação imediata.',
      },
      tip: 'Em estações com reinícios repetidos, confirme primeiro se os arquivos importantes do usuário já estão salvos ou sincronizados antes de executar testes.',
    },
  },

  'ram.start': {
    learn: {
      purpose:
        'Buscar no log Sistema do Visualizador de Eventos evidência formal de erro físico gerada pelo Diagnóstico de Memória do Windows (MemoryDiagnostics-Results).',
      eliminates:
        'Evita confundir lentidão por falta de memória livre (excesso de abas e programas abertos) com defeito físico real nos módulos de RAM.',
      riskIfSkipped:
        'Solicitar substituição de pentes de memória sem evidência de falha física gera troca desnecessária de hardware quando a causa era apenas consumo de aplicativos.',
      beginnerTip:
        'Em Logs do Windows › Sistema, filtre pela origem MemoryDiagnostics-Results; ausência de resultados indica apenas que nenhum teste acusou erro (ou ainda não foi executado).',
      beginnerTerms: ['RAM (Memória)'],
    },
    example: {
      normal: {
        label: 'Sem erro físico registrado no log',
        output:
          'Logs do Windows › Sistema\nOrigem: MemoryDiagnostics-Results | ID: 1201\n"O Diagnóstico de Memória do Windows testou a memória do computador e não detectou erros."',
        cue: 'Ausência de erro físico no log direciona a checagem para o uso atual de memória e demais componentes.',
      },
      abnormal: {
        label: 'Erro de hardware na RAM confirmado',
        output:
          'Logs do Windows › Sistema\nOrigem: MemoryDiagnostics-Results | ID: 1101\n"O Diagnóstico de Memória do Windows detectou um erro de hardware."',
        cue: 'Registro explícito de erro pelo Diagnóstico de Memória confirma falha física nos pentes de RAM.',
      },
      tip: 'Considere defeito físico confirmado apenas quando houver entrada explícita de erro no diagnóstico; sem isso, avalie antes o consumo real de memória.',
    },
  },

  'ram.uso': {
    learn: {
      purpose:
        'Medir no Gerenciador de Tarefas se o uso total de memória RAM ultrapassa 85% durante a lentidão e identificar os processos que mais consomem memória.',
      eliminates:
        'Separa gargalo de capacidade ou consumo excessivo de aplicativos (navegadores, Teams, planilhas grandes) de falhas de CPU, disco ou rede com RAM sobrando.',
      riskIfSkipped:
        'Ignorar o percentual de RAM ocupado leva a culpar defeito físico ou rede quando o Windows está travando simplesmente por despejar memória no disco (paginação).',
      beginnerTip:
        'Na aba Processos, clique no título da coluna “Memória” para ordenar do maior para o menor e observe também na aba Desempenho quanto de RAM total o computador possui.',
      beginnerTerms: ['RAM (Memória)', 'SSD'],
    },
    example: {
      normal: {
        label: 'Memória com folga durante o uso',
        output:
          'Gerenciador de Tarefas › Processos\nMemória: 52% (8,3 / 16,0 GB)\n• Microsoft Edge — 1.150 MB\n• Microsoft Teams — 680 MB',
        cue: 'Consumo moderado com bastante RAM livre mostra que a lentidão não vem de esgotamento de memória.',
      },
      abnormal: {
        label: 'RAM saturada acima de 85%',
        output:
          'Gerenciador de Tarefas › Processos\nMemória: 94% (7,5 / 8,0 GB)\n• Google Chrome (18 abas) — 3.420 MB\n• Microsoft Teams — 1.180 MB',
        cue: 'Acima de 85–90% contínuos, o Windows passa a usar o disco como memória reserva, causando lentidão severa sem defeito físico.',
      },
      tip: 'Não encerre processos críticos do Windows no Gerenciador de Tarefas; anote os maiores aplicativos de usuário e combine com a pessoa antes de fechar abas ou programas.',
    },
  },

  'disco.start': {
    learn: {
      purpose:
        'Detectar sinais críticos de falha física iminente no SSD ou HD — alertas SMART, arquivos corrompidos, estalos mecânicos e eventos de erro “disk” ou “ntfs” no log Sistema.',
      eliminates:
        'Separa degradação física do disco (emergência de backup) de lentidão comum causada por disco cheio ou aplicativo pesado.',
      riskIfSkipped:
        'Continuar operando normalmente ou rodar ferramentas intensivas de reparo de disco em uma unidade com blocos defeituosos pode agravar a perda irreversível de dados.',
      beginnerTip:
        'Em Logs do Windows › Sistema, procure especificamente eventos com origem disk (IDs 7, 11, 51 ou 153) ou ntfs — repetições desses códigos indicam falha de leitura/gravação.',
      beginnerTerms: ['SMART', 'SSD'],
    },
    example: {
      normal: {
        label: 'Sem alertas físicos nem erros de disco',
        output:
          'Logs do Windows › Sistema (Filtro: Origem disk, ntfs)\nNenhum erro recente com IDs 7, 11, 51 ou 153.\nSem alertas SMART e sem ruídos anormais no equipamento.',
        cue: 'Ausência de sinais físicos ou erros de E/S permite seguir avaliando espaço livre e consumo de disco.',
      },
      abnormal: {
        label: 'Erro de bloco defeituoso ou falha de E/S',
        output:
          'Logs do Windows › Sistema\nNível: Erro | Origem: disk | ID do Evento: 7\n"O dispositivo \\Device\\Harddisk0\\DR0 possui um bloco defeituoso."\nOrigem: disk | ID: 153 — "A operação de E/S foi repetida."',
        cue: 'Eventos disk ID 7/11/51/153, alertas SMART ou ruídos mecânicos indicam disco em falha iminente e pedem backup imediato.',
      },
      tip: 'Ao encontrar erros disk 7/153 ou alerta SMART, priorize preservar os arquivos do usuário antes de qualquer teste pesado ou reparo de sistema.',
    },
  },

  'disco.livre': {
    learn: {
      purpose:
        'Conferir em Este Computador quanto espaço livre resta na unidade C: em relação ao total do disco e à margem mínima orientada pela TI.',
      eliminates:
        'Identifica se travamentos, erros do Windows Update e falhas no Outlook/Teams são causados por disco lotado, sem defeito físico no SSD ou HD.',
      riskIfSkipped:
        'Deixar a unidade C: na barra vermelha impede a criação de arquivos temporários, trava sincronizações em nuvem e bloqueia atualizações críticas de segurança.',
      beginnerTip:
        'No Explorador de Arquivos (Windows + E › Este Computador), a barra de C: fica vermelha abaixo de 10% livre; anote sempre o valor livre e o total (ex.: 1,4 GB de 237 GB).',
      beginnerTerms: ['SSD'],
    },
    example: {
      normal: {
        label: 'Margem confortável de espaço em C:',
        output:
          'Este Computador › Disco Local (C:)\nBarra azul: 78,4 GB livres de 237 GB (~33% livre)',
        cue: 'Espaço livre abundante descarta lotação de disco como causa dos travamentos.',
      },
      abnormal: {
        label: 'Unidade C: quase cheia (barra vermelha)',
        output:
          'Este Computador › Disco Local (C:)\nBarra vermelha: 1,4 GB livres de 237 GB (< 1% livre)',
        cue: 'Barra vermelha (menos de 10% livre) sufoca arquivos temporários, atualizações e clientes como Outlook e OneDrive.',
      },
      tip: 'Nunca apague arquivos pessoais do usuário (Downloads, Documentos, Área de Trabalho) sem consentimento explícito; priorize limpeza segura de temporários ou procedimento aprovado pela TI.',
    },
  },

  'calor.start': {
    learn: {
      purpose:
        'Realizar triagem imediata de segurança física para identificar bateria estufada, odor de componente queimado ou desligamentos térmicos de emergência.',
      eliminates:
        'Separa risco físico imediato (que exige interromper o uso na hora) de aquecimento operacional comum ligado a ventilação obstruída ou carga elevada.',
      riskIfSkipped:
        'Manter ligado ou conectado à energia um notebook com bateria inchada ou cheiro de queimado representa risco real de acidente físico e dano permanente.',
      beginnerTip:
        'Observe o notebook de perfil sobre a mesa: teclado estufado, touchpad levantado ou base inferior abaulada são sinais clássicos de bateria inchada.',
    },
    example: {
      normal: {
        label: 'Sem sinal de perigo ou desligamento térmico',
        output:
          'Inspeção visual e relato:\n• Carcaça, teclado e touchpad planos, sem estufamento\n• Sem cheiro anormal e sem desligamentos repentinos\n• Apenas base aquecida e ventoinha mais alta',
        cue: 'Sem indício de risco físico ou corte térmico, é seguro seguir checando a circulação de ar.',
      },
      abnormal: {
        label: 'Sinal de risco físico ou corte por calor',
        output:
          'Inspeção visual / relato:\n• Touchpad levantado ou carcaça abrindo pela lateral (bateria inchada)\nou\n• Cheiro de queimado / aviso "Thermal Shutdown" ao desligar sozinho',
        cue: 'Qualquer sinal de bateria estufada, odor de queimado ou desligamento térmico exige cessar o uso imediatamente.',
      },
      tip: 'Diante de bateria inchada ou cheiro de queimado, desligue o aparelho, desconecte o carregador com segurança, não pressione a carcaça e não tente abrir o equipamento.',
    },
  },

  'calor.ar': {
    learn: {
      purpose:
        'Verificar visualmente, sem abrir a carcaça, se as entradas e saídas de ar do equipamento estão desobstruídas e em superfície rígida.',
      eliminates:
        'Descarta superaquecimento causado por ambiente abafado (tecido, colo, papéis embaixo do notebook, nicho fechado ou poeira externa nas grades) antes de suspeitar de defeito interno.',
      riskIfSkipped:
        'Encaminhar o notebook para manutenção interna de cooler quando ele apenas trabalha sobre pastas de papel ou em nicho sem ventilação atrasa uma solução imediata.',
      beginnerTip:
        'Muitos notebooks puxam ar frio pelas grades inferiores e expelem ar quente perto da dobradiça da tela; apoiar sobre tecido, almofada ou documentos tampa a entrada de ar.',
    },
    example: {
      normal: {
        label: 'Saídas livres sobre superfície rígida',
        output:
          'Inspeção externa do posto de trabalho:\n• Notebook apoiado em mesa rígida e desobstruída\n• Grades inferiores e traseiras limpas, sem papéis encostados\n• Ar circula normalmente sem abafamento',
        cue: 'Ventilação externa livre indica que o aquecimento vem de carga de processamento ou necessidade de manutenção interna.',
      },
      abnormal: {
        label: 'Ventilação tampada ou local abafado',
        output:
          'Inspeção externa do posto de trabalho:\n• Notebook apoiado sobre tecido/colo ou sobre pilha de papéis\n• Gabinete em nicho fechado sem saída traseira ou grades cheias de poeira',
        cue: 'Obstrução física impede a troca de calor e dispara a temperatura mesmo com a ventoinha funcionando normalmente.',
      },
      tip: 'Não insira objetos nas grades nem use aspirador doméstico próximo às aberturas; em caso de poeira pesada interna, encaminhe para limpeza técnica autorizada.',
    },
  },

  'driver.start': {
    learn: {
      purpose:
        'Confirmar no Gerenciador de Dispositivos (devmgmt.msc) se o Windows detecta o componente ou periférico em alguma categoria antes de tratar drivers.',
      eliminates:
        'Separa falha física (cabo quebrado, porta USB sem energia, equipamento desligado ou solto internamente) de problema de driver ou configuração no Windows.',
      riskIfSkipped:
        'Baixar e reinstalar drivers para um periférico que nem aparece detectado no Gerenciador de Dispositivos não corrige falha física de conexão.',
      beginnerTip:
        'Além da categoria esperada (Adaptadores de rede, Câmeras, Controladores de som), sempre confira “Outros dispositivos” — itens sem driver costumam surgir lá como “Dispositivo desconhecido”.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Dispositivo listado no Gerenciador',
        output:
          'Gerenciador de Dispositivos (devmgmt.msc)\n▾ Adaptadores de rede\n    Intel(R) Wi-Fi 6E AX211 160MHz\n▾ Outros dispositivos\n    ⚠ Controlador de Rede',
        cue: 'Aparecer na lista — mesmo com alerta amarelo ou em “Outros dispositivos” — comprova detecção física pelo sistema.',
      },
      abnormal: {
        label: 'Dispositivo ausente em todas as categorias',
        output:
          'Gerenciador de Dispositivos (devmgmt.msc)\n• Categoria esperada não lista o equipamento\n• "Outros dispositivos" vazio e sem atualização ao reconectar o cabo USB',
        cue: 'Ausência completa na árvore aponta cabo, porta, energia, trava física ou defeito no próprio hardware.',
      },
      tip: 'Ao testar um periférico USB, deixe o Gerenciador de Dispositivos aberto enquanto reconecta o cabo em outra porta direta do PC para observar se a árvore pisca.',
    },
  },

  'driver.aviso': {
    learn: {
      purpose:
        'Ler o ícone do dispositivo e o texto exato do quadro “Status do dispositivo” nas Propriedades para identificar códigos de erro do Windows (ex.: 10, 22, 28 ou 43).',
      eliminates:
        'Distingue dispositivo desabilitado (seta para baixo / Código 22), ausência de driver (Código 28), travamento/falha de hardware (Códigos 10 e 43) e driver saudável.',
      riskIfSkipped:
        'Reinstalar drivers no escuro sem ler o código nas Propriedades ignora casos simples de item desabilitado ou sinais claros de hardware com falha.',
      beginnerTip:
        'Dê dois cliques no item e leia a guia Geral: Código 22 significa desabilitado (basta habilitar); Código 28 indica driver ausente; Códigos 10 e 43 apontam falha ao iniciar ou defeito na peça.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Sem alertas — driver operacional',
        output:
          'Propriedades › Guia Geral › Status do dispositivo:\n"Este dispositivo está funcionando corretamente."\n(Ícone limpo, sem triângulo amarelo nem seta para baixo)',
        cue: 'Driver carregado sem erro sugere que o sintoma está na configuração do aplicativo, nas permissões ou em cabo externo.',
      },
      abnormal: {
        label: 'Triângulo amarelo, seta para baixo ou Código de erro',
        output:
          'Propriedades › Guia Geral › Status do dispositivo:\n⚠ "Os drivers para este dispositivo não estão instalados. (Código 28)"\nou\n↓ "Este dispositivo está desabilitado. (Código 22)"',
        cue: 'O ícone de alerta e o número do código indicam exatamente se falta habilitar, instalar driver homologado ou investigar hardware.',
      },
      tip: 'Anote o número do código e o nome exato do dispositivo; nunca instale drivers de sites desconhecidos — use somente pacotes homologados pela TI ou Windows Update corporativo.',
    },
  },

  'dominio.start': {
    learn: {
      purpose:
        'Reconhecer na tela de login a mensagem exata de falha na relação de confiança entre a estação de trabalho e o domínio primário (Active Directory).',
      eliminates:
        'Separa perda de sincronia da conta do computador no AD de erros ligados à conta do usuário (senha incorreta, conta bloqueada ou falta de rede).',
      riskIfSkipped:
        'Trocar ou desbloquear a senha do usuário quando o erro é relação de confiança não destrava o login e ainda desalinha e-mail, VPN e aplicativos no celular.',
      beginnerTip:
        'Leia a frase completa exibida pelo Windows: quando menciona “estação de trabalho” e “domínio primário”, o problema é o vínculo da máquina no AD, não a senha da pessoa.',
      beginnerTerms: ['Active Directory (AD)'],
    },
    example: {
      normal: {
        label: 'Outra mensagem de erro de logon',
        output:
          'Tela de login do Windows:\n"O nome de usuário ou a senha está incorreto."\nou\n"Não há servidores de logon disponíveis no momento."',
        cue: 'Mensagens de senha, conta bloqueada ou servidor indisponível seguem outro caminho — não há quebra de relação de confiança.',
      },
      abnormal: {
        label: 'Falha na relação de confiança exibida',
        output:
          'Tela de login do Windows:\n"Falha na relação de confiança entre esta estação de trabalho e o domínio primário."',
        cue: 'Confirma dessincronização da conta da máquina com o Active Directory (erro 1789), exigindo reparo do vínculo pela TI.',
      },
      tip: 'Nunca peça a senha do usuário nem remova o computador do domínio por conta própria sem autorização; registre o nome do equipamento e encaminhe para a equipe de AD.',
    },
  },

  'dominio.servico': {
    learn: {
      purpose:
        'Confirmar se o Windows não conseguiu contatar nenhum controlador de domínio para autenticar a conta naquele momento.',
      eliminates:
        'Separa falta de alcance de rede até o Active Directory (sem cabo/Wi-Fi, home office sem VPN pré-logon ou primeiro acesso sem cache) de recusa de senha ou conta bloqueada.',
      riskIfSkipped:
        'Acionar desbloqueio de conta quando o notebook simplesmente está fora da rede corporativa sem cache local do perfil não permitirá concluir o login.',
      beginnerTip:
        'Olhe o ícone de rede no canto inferior direito da própria tela de login e pergunte se é a primeira vez que o usuário entra naquele computador ou se trocou a senha fora da empresa.',
      beginnerTerms: ['Active Directory (AD)', 'VPN', 'DNS'],
    },
    example: {
      normal: {
        label: 'Controlador de domínio alcançado',
        output:
          'Tela de login do Windows:\n"A conta referenciada está bloqueada no momento e não pode ser usada."\nÍcone de rede: Conectado à rede corporativa',
        cue: 'Avisos de senha incorreta ou conta bloqueada provam que o computador falou com o domínio; o foco é o estado da conta.',
      },
      abnormal: {
        label: 'Domínio indisponível / sem servidores de logon',
        output:
          'Tela de login do Windows:\n"Não há servidores de logon disponíveis no momento para atender à solicitação de logon."\nContexto: home office ou primeiro login neste PC',
        cue: 'A máquina não alcança o controlador de domínio por falta de rede interna, DNS corporativo ou VPN pré-logon.',
      },
      tip: 'Jamais peça a senha do usuário para testar o login; oriente que apenas o titular digite a senha depois de restabelecer o alcance à rede corporativa ou VPN autorizada.',
    },
  },

  'vpn.start': {
    learn: {
      purpose:
        'Confirmar se a conexão de internet base (Wi-Fi de casa, cabo ou 4G) está funcionando antes de tentar diagnosticar o cliente VPN.',
      eliminates:
        'Descarta queda da operadora, roteador doméstico sem internet ou portal cativo pendente como verdadeiro motivo da falha na VPN.',
      riskIfSkipped:
        'Reinstalar o cliente VPN ou revisar MFA quando o computador nem carrega sites comuns fora da VPN consome tempo sem atacar a causa real.',
      beginnerTip:
        'Faça o teste com a VPN desligada. Se a empresa usa VPN obrigatória (Always-On) que bloqueia intencionalmente toda a internet quando desconectada, selecione “Não se aplica”.',
      beginnerTerms: ['VPN', 'Gateway', 'DNS'],
    },
    example: {
      normal: {
        label: 'Internet base funcionando sem VPN',
        output:
          'Navegador (com VPN desligada):\nhttps://www.gov.br — Carregado normalmente\nBarra de tarefas: Wi-Fi-Casa (Acesso à Internet)',
        cue: 'Navegação normal fora da VPN comprova conectividade base; o diagnóstico segue para o túnel e o cliente VPN.',
      },
      abnormal: {
        label: 'Sem acesso à internet mesmo sem VPN',
        output:
          'Navegador (com VPN desligada):\nERR_INTERNET_DISCONNECTED — Sem acesso à Internet\nBarra de tarefas: Globo com aviso "Sem internet"',
        cue: 'Sem internet base operacional, o túnel VPN não tem caminho para alcançar o gateway da empresa.',
      },
      tip: 'Em hotéis, aeroportos ou redes públicas, confira se o Wi-Fi não exige aceite em um portal cativo antes de iniciar o cliente VPN.',
    },
  },

  'vpn.estado': {
    learn: {
      purpose:
        'Verificar na janela oficial do cliente VPN se o túnel realmente atingiu o estado “Conectado” (com IP do túnel) ou se falha antes de fechar a sessão.',
      eliminates:
        'Separa problemas de autenticação/estabelecimento do túnel (MFA expirado, relógio errado, bloqueio na rede local) de falhas pós-conexão (DNS interno, rota ou permissão).',
      riskIfSkipped:
        'Testar rotas internas e DNS da VPN quando o aplicativo ainda está preso em “Conectando...” (ou reinstalar o cliente quando o túnel já subiu) direciona para a solução errada.',
      beginnerTip:
        'Abra sempre a interface completa do cliente VPN em vez de olhar só o ícone na barra de tarefas; confirme se aparece “Conectado” e, quando exibido, o IP interno do túnel.',
      beginnerTerms: ['VPN', 'DNS', 'IP (Endereço IP)'],
    },
    example: {
      normal: {
        label: 'VPN conectada com túnel ativo',
        output:
          'Cliente VPN Corporativo:\nStatus: Conectado · Tempo: 00:06:40\nIP do túnel: 10.200.14.8',
        cue: 'Status “Conectado” com IP de túnel ativo confirma que a VPN fechou; falhas em sistemas passam a apontar DNS interno ou rota.',
      },
      abnormal: {
        label: 'Travado em Conectando ou erro de autenticação',
        output:
          'Cliente VPN Corporativo:\nStatus: Conectando... → Erro de tempo limite\nou\n"Falha na autenticação / solicitação MFA expirada"',
        cue: 'Sem chegar a “Conectado”, o bloqueio está no MFA, no relógio do PC, no cliente VPN ou em firewall/operadora local.',
      },
      tip: 'Anote a mensagem exata do cliente VPN e confirme se há aprovação MFA pendente no celular do usuário — nunca solicite senha ou código MFA do usuário.',
    },
  },

  'atualizacao.start': {
    learn: {
      purpose:
        'Verificar na tela principal do Windows Update se há uma atualização já aplicada aguardando apenas a reinicialização do computador.',
      eliminates:
        'Resolve rapidamente pendências que travam o download de novos pacotes e causam comportamentos estranhos em drivers, áudio, Bluetooth e aplicativos.',
      riskIfSkipped:
        'Investigar erros ou resetar componentes do Windows Update quando basta concluir uma reinicialização pendente complica desnecessariamente um caso simples.',
      beginnerTip:
        'No Windows 11, usar “Desligar” nem sempre conclui atualizações por causa da Inicialização Rápida; use sempre “Reiniciar agora” após o usuário salvar os arquivos.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Apenas aguardando reiniciar',
        output:
          'Configurações › Windows Update:\n"Reinicialização pendente — Reinicie para concluir a instalação"\nBotão exibido: [Reiniciar agora]',
        cue: 'Os pacotes já foram baixados e preparados; concluir o reinício libera a fila e estabiliza drivers pendentes.',
      },
      abnormal: {
        label: 'Sem pedido de reinício (erro ou fila travada)',
        output:
          'Configurações › Windows Update:\n"Foram encontrados alguns problemas ao instalar atualizações"\nBotão exibido: [Tentar novamente] (sem aviso de reinício)',
        cue: 'Ausência de reinicialização pendente direciona a consulta para o Histórico de atualizações e códigos de erro.',
      },
      tip: 'Antes de clicar em “Reiniciar agora”, peça ao usuário para salvar documentos abertos e confirme se não há chamada ou processo crítico em andamento.',
    },
  },

  'atualizacao.falha': {
    learn: {
      purpose:
        'Consultar o Histórico de atualizações para confirmar se a tentativa mais recente realmente falhou e anotar o pacote (KB) e o código de erro.',
      eliminates:
        'Evita perder tempo com uma falha antiga já corrigida em tentativa posterior e separa erro de instalação de download travado ou ausência de pacotes.',
      riskIfSkipped:
        'Escalonar falha do Windows Update sem informar o número do KB e o código hexadecimal (ex.: 0x80070070 ou 0x800f0922) atrasa a identificação da causa.',
      beginnerTip:
        'Observe a data mais recente para o mesmo número KB: o Windows costuma retentar automaticamente e muitas vezes já exibirá “Instalada com êxito” logo acima de uma falha anterior.',
    },
    example: {
      normal: {
        label: 'Pacote já concluído ou sem falha atual',
        output:
          'Histórico de atualizações:\n• KB5034765 — Instalada com êxito em 14/12/2026\n• (Tentativa anterior em 12/12 havia falhado, mas foi superada)',
        cue: 'Sem falha na tentativa mais recente, o pacote já foi aplicado; se a tela trava, o foco é busca/download.',
      },
      abnormal: {
        label: 'Falha recente com KB e código de erro',
        output:
          'Histórico de atualizações:\n• KB5034441 — Falha na instalação em 14/12/2026 (0x80070643)',
        cue: 'A tentativa mais recente falhou e entrega o número do KB e o código hexadecimal necessários para tratar ou escalar.',
      },
      tip: 'Registre no chamado o número completo do KB, a data da última tentativa e o código 0x... — muitos deles apontam diretamente espaço em C: ou partição de recuperação.',
    },
  },

  'bitlocker.start': {
    learn: {
      purpose:
        'Checar todas as portas USB e USB-C para identificar se pendrives, HDs externos ou docks estão conectados e alterando a ordem de inicialização lida pelo TPM.',
      eliminates:
        'Evita solicitar a chave de recuperação de 48 dígitos quando o disparo do BitLocker foi causado apenas por um dispositivo externo plugado ao ligar.',
      riskIfSkipped:
        'Digitar a chave de recuperação com o pendrive ou dock ainda conectado pode fazer o BitLocker voltar a disparar no próximo reinício.',
      beginnerTip:
        'Confira ambos os lados do notebook e a traseira de desktops: leitores de cartão SD, adaptadores USB-C e docks com armazenamento também podem acionar a proteção do BitLocker.',
      beginnerTerms: ['BitLocker', 'TPM'],
    },
    example: {
      normal: {
        label: 'Portas USB e USB-C completamente livres',
        output:
          'Inspeção física do equipamento:\n• Nenhum pendrive, HD externo, cartão SD ou dock conectado\n• Apenas carregador plugado e tela azul do BitLocker exibida',
        cue: 'Sem mídias externas influenciando o boot, siga diretamente para conferir o ID da chave de recuperação.',
      },
      abnormal: {
        label: 'Mídia externa ou dock plugada ao ligar',
        output:
          'Inspeção física do equipamento:\n• Pendrive conectado na USB lateral ou notebook ligado à dock USB-C\n• Tela azul "Recuperação do BitLocker" disparada na inicialização',
        cue: 'Periféricos externos conectados no boot frequentemente disparam o BitLocker por segurança e devem ser removidos para teste.',
      },
      tip: 'Desconecte apenas os acessórios externos e nunca altere opções de TPM ou Secure Boot na BIOS sem orientação expressa da TI.',
    },
  },

  'bitlocker.usb': {
    learn: {
      purpose:
        'Validar se um ciclo limpo de desligar e ligar sem pendrive, HD externo ou dock devolve o boot normal do Windows.',
      eliminates:
        'Encerra o incidente na hora quando o bloqueio era apenas alteração momentânea na ordem de boot, poupando o acionamento do resgate de chave no AD ou Entra ID.',
      riskIfSkipped:
        'Não testar um reinício limpo após retirar o acessório deixa em aberto se a chave de 48 dígitos ainda será exigida.',
      beginnerTip:
        'Desligue o equipamento, desconecte totalmente a mídia externa ou dock e ligue novamente sem entrar na BIOS; só replugue o acessório depois de chegar à tela de login.',
      beginnerTerms: ['BitLocker', 'TPM'],
    },
    example: {
      normal: {
        label: 'Windows iniciou normalmente sem pedir chave',
        output:
          'Após desconectar USB/dock e religar:\n• Inicialização normal até a tela de login do Windows\n• Nenhum pedido de chave de recuperação de 48 dígitos',
        cue: 'O chip TPM validou o boot limpo, confirmando que o acessório externo era o único gatilho.',
      },
      abnormal: {
        label: 'Tela azul do BitLocker continua aparecendo',
        output:
          'Após desconectar USB/dock e religar:\n• Permanece na tela azul "Recuperação do BitLocker"\n• Solicita a chave de recuperação de 48 dígitos',
        cue: 'O disparo persiste mesmo em boot limpo (comum após update de BIOS/firmware) e exige resgate oficial da chave.',
      },
      tip: 'Quando o boot voltar ao normal, oriente o usuário a desconectar pendrives antes de ligar o computador para evitar novos disparos acidentais.',
    },
  },

  'bitlocker.id': {
    learn: {
      purpose:
        'Confirmar que a tela de recuperação reconhece o volume criptografado e exibe o “ID da chave de recuperação” necessário para localizar a chave correta.',
      eliminates:
        'Separa solicitação padrão de chave BitLocker (localizável pelo ID no AD ou Entra ID) de falha de leitura do disco ou corrupção grave de inicialização.',
      riskIfSkipped:
        'Pedir a chave do BitLocker à TI sem informar os 8 primeiros dígitos do ID impede identificar qual chave corresponde àquele disco entre eventuais chaves antigas.',
      beginnerTip:
        'Anote os 8 primeiros caracteres antes do primeiro hífen (ex.: A1B2C3D4) junto com o patrimônio/nome do PC — isso basta para localizar a chave correta no AD ou Entra ID.',
      beginnerTerms: ['BitLocker', 'Active Directory (AD)', 'Entra ID', 'TPM'],
    },
    example: {
      normal: {
        label: 'ID da chave exibido claramente na tela',
        output:
          'Recuperação do BitLocker\nID da chave de recuperação:\nA1B2C3D4-E5F6-7890-1234-567890ABCDEF\nEtiqueta da unidade: C:',
        cue: 'A exibição do ID confirma que o disco está legível e permite solicitar a chave de 48 dígitos pelo fluxo oficial.',
      },
      abnormal: {
        label: 'Sem ID da chave ou erro de leitura de disco',
        output:
          'Tela de inicialização:\n"No bootable device" / "INACCESSIBLE_BOOT_DEVICE"\nou tela travada sem exibir o ID da chave de recuperação',
        cue: 'Ausência do ID aponta falha no reconhecimento do SSD/partição de boot, exigindo análise de hardware ou recuperação especializada.',
      },
      tip: 'Envie apenas o patrimônio e os 8 primeiros dígitos do ID pelo canal oficial da TI; nunca formate o disco nem tente desativar a criptografia sem backup e autorização.',
    },
  },

  'onedrive.start': {
    learn: {
      purpose:
        'Testar o acesso ao OneDrive ou SharePoint diretamente no navegador para separar problemas na conta/nuvem Microsoft de falhas no aplicativo instalado no PC.',
      eliminates:
        'Descarta conta bloqueada no Entra ID, licença removida, falha geral de internet ou indisponibilidade do serviço quando tudo carrega normalmente pela web.',
      riskIfSkipped:
        'Redefinir ou reinstalar o aplicativo OneDrive local enquanto a conta corporativa está bloqueada na nuvem não resolve e aumenta o risco de conflito de arquivos.',
      beginnerTip:
        'Peça ao próprio usuário para entrar no OneDrive pelo navegador (sem pedir a senha dele) e abrir uma pasta recente para validar o acesso online.',
      beginnerTerms: ['Entra ID'],
    },
    example: {
      normal: {
        label: 'OneDrive Web abrindo normalmente',
        output:
          'Navegador (Edge/Chrome) › OneDrive corporativo:\n• Pastas e arquivos recentes listam e abrem sem erro\n• Sessão autenticada normalmente na conta da empresa',
        cue: 'Acesso normal na web comprova que conta e serviço estão saudáveis; o ajuste é somente no aplicativo local.',
      },
      abnormal: {
        label: 'Erro também ao acessar pela web',
        output:
          'Navegador › OneDrive corporativo:\n• "Acesso negado" / "Conta bloqueada"\nou erro 503 / página não carrega',
        cue: 'Falha na própria web aponta bloqueio/licença no Entra ID, restrição de rede/proxy ou instabilidade do serviço online.',
      },
      tip: 'Antes de qualquer redefinição do aplicativo local nas próximas etapas, lembre de preservar alterações locais pendentes que ainda não foram enviadas para a nuvem.',
    },
  },

  'onedrive.app': {
    learn: {
      purpose:
        'Verificar na barra de tarefas se o cliente OneDrive está rodando em segundo plano e ler o aviso exato exibido ao clicar no ícone da nuvem.',
      eliminates:
        'Separa aplicativo fechado ou não iniciado (ícone desaparecido) de travamentos específicos informados pelo próprio painel (pausa, login expirado, arquivo inválido ou cota).',
      riskIfSkipped:
        'Partir direto para reinstalação ou reset sem olhar o painel da nuvem ignora causas imediatas como “Sincronização pausada” ou um único nome de arquivo bloqueado.',
      beginnerTip:
        'Clique na setinha “^” (Mostrar ícones ocultos) perto do relógio — o ícone azul da nuvem do OneDrive frequentemente fica recolhido ali com um pequeno símbolo de pausa ou alerta.',
      beginnerTerms: ['Entra ID'],
    },
    example: {
      normal: {
        label: 'Nuvem ativa e sem pendências (referência)',
        output:
          'Barra de tarefas › OneDrive — Empresa:\n✓ Seus arquivos estão sincronizados\n(Ícone azul limpo, sem alerta de pausa ou erro)',
        cue: 'Na operação saudável a nuvem aparece sem alertas; em falha, clicar no ícone revela o motivo exato do bloqueio.',
      },
      abnormal: {
        label: 'Ícone com alerta ou nuvem desaparecida',
        output:
          'OneDrive — Empresa:\n[!] 1 problema de sincronização:\n"O nome do arquivo contém caracteres inválidos (Relatorio:2026.xlsx)"\n— ou ícone da nuvem ausente até no menu "^"',
        cue: 'O alerta no painel mostra exatamente o que destravar (pausa, entrar, arquivo); já o sumiço do ícone indica que o app fechou.',
      },
      tip: 'Anote o nome completo do arquivo bloqueado (caracteres como : * ? < > | ou caminhos muito longos travam a fila) antes de renomeá-lo junto com o usuário.',
    },
  },

  'onedrive.motivo': {
    learn: {
      purpose:
        'Checar simultaneamente o espaço disponível no Disco Local (C:) e a cota de armazenamento da nuvem dentro das configurações do OneDrive.',
      eliminates:
        'Separa paralisação causada por falta de espaço (no PC ou na nuvem) de problemas de cache, credencial ou bloqueio de rede no cliente.',
      riskIfSkipped:
        'Reiniciar ou redefinir o OneDrive com o Disco C: na barra vermelha ou com a cota online em 100% fará a sincronização travar novamente na mesma hora.',
      beginnerTip:
        'Sempre confira os dois lados: o usuário pode ter bastante espaço no PC e cota cheia na nuvem (inclusive na Lixeira do OneDrive), ou o oposto.',
      beginnerTerms: ['SSD'],
    },
    example: {
      normal: {
        label: 'Espaço livre no PC e na nuvem',
        output:
          'Este Computador › C:: 64 GB livres de 237 GB (barra azul)\nOneDrive › Configurações › Armazenamento:\n412 GB usados de 1 TB (41%)',
        cue: 'Folga local e na cota online descarta falta de espaço como motivo do travamento da sincronização.',
      },
      abnormal: {
        label: 'Disco C: lotado ou cota do OneDrive em 100%',
        output:
          'Este Computador › C:: 0,9 GB livres de 237 GB (barra vermelha)\nou\nOneDrive › Armazenamento: 100% usado (cota excedida)',
        cue: 'Qualquer um dos dois extremos sem espaço bloqueia imediatamente o envio e o download de arquivos.',
      },
      tip: 'Antes de apagar arquivos locais ou esvaziar a Lixeira do OneDrive, confirme com o usuário se não há documentos que precisam ser recuperados ou movidos.',
    },
  },

  'certificado.start': {
    learn: {
      purpose:
        'Validar dia, mês, ano, minutos e fuso horário do Windows (por exemplo via Get-Date) antes de investigar certificados digitais ou erros HTTPS.',
      eliminates:
        'Corrige na origem falsos erros de certificado vencido (NET::ERR_CERT_DATE_INVALID) e falhas de login corporativo provocados por relógio desajustado.',
      riskIfSkipped:
        'Reinstalar certificados ou trocar de navegador em uma máquina com data ou fuso errado nunca removerá os alertas de segurança HTTPS.',
      beginnerTip:
        'Compare o resultado de Get-Date com um celular na hora oficial: diferenças a partir de 5 minutos, troca de fuso ou ano incorreto já quebram sites HTTPS e autenticação no domínio.',
      beginnerTerms: ['Active Directory (AD)'],
    },
    example: {
      normal: {
        label: 'Data, hora e fuso horário conferem',
        output:
          'PS C:\\> Get-Date\nsegunda-feira, 14 de dezembro de 2026 09:15:22\nFuso: (UTC-03:00) Brasília — bate com a hora oficial',
        cue: 'Relógio sincronizado descarta erro de data/hora como causa do aviso de certificado.',
      },
      abnormal: {
        label: 'Relógio atrasado, adiantado ou data errada',
        output:
          'PS C:\\> Get-Date\nquarta-feira, 1 de janeiro de 2020 00:04:11\n(ou diferença de vários minutos / fuso incorreto)',
        cue: 'Relógio dessincronizado faz o navegador rejeitar certificados válidos como expirados ou ainda não vigentes.',
      },
      tip: 'Nunca clique nem instrua o usuário a clicar em “Avançar mesmo assim” em alertas de certificado HTTPS; resolva primeiro o relógio ou a causa raiz do alerta.',
    },
  },

  'certificado.tipo': {
    learn: {
      purpose:
        'Distinguir se a falha ocorre na validação HTTPS de um site no navegador ou na leitura/uso do certificado digital pessoal do usuário (A1 ou token/cartão USB A3).',
      eliminates:
        'Evita perder tempo analisando proxy ou cadeia SSL do site quando o problema está na leitora/token A3 — e vice-versa.',
      riskIfSkipped:
        'Misturar aviso de site HTTPS com falha de certificado pessoal leva o técnico a ferramentas, drivers e equipes de atendimento erradas.',
      beginnerTip:
        'Tela vermelha “Sua conexão não é particular” ao abrir um endereço é certificado de site HTTPS; falha ao entrar em portais de assinatura ou governo com pendrive/cartão é certificado A1/A3.',
      beginnerTerms: ['Proxy', 'Driver'],
    },
    example: {
      normal: {
        label: 'Alerta de certificado em site HTTPS',
        output:
          'Navegador ao abrir página web:\n⚠ "Sua conexão não é particular"\nNET::ERR_CERT_AUTHORITY_INVALID / NET::ERR_CERT_DATE_INVALID',
        cue: 'O alerta bloqueia a conexão HTTPS do site, apontando certificado do servidor, inspeção de proxy ou cadeia confiável.',
      },
      abnormal: {
        label: 'Falha com token USB ou certificado pessoal (A1/A3)',
        output:
          'Portal de assinatura / sistema fiscal:\n"Nenhum certificado digital válido encontrado"\nou lista de seleção de certificado pessoal vazia com token A3 plugado',
        cue: 'A falha envolve o certificado do titular, direcionando a verificação para porta USB, driver do token e repositório pessoal.',
      },
      tip: 'Nunca solicite o PIN do token A3 nem a senha do arquivo A1 (.pfx) ao usuário; quando o portal pedir autenticação, deixe o próprio titular digitar.',
    },
  },

  'certificado.token': {
    learn: {
      purpose:
        'Verificar no repositório Pessoal do Windows (certmgr.msc) se o token/leitora A3 foi reconhecido e se o certificado do titular está dentro da data de validade.',
      eliminates:
        'Separa falha de reconhecimento físico/driver ou certificado vencido (que só renovação oficial resolve) de ajuste específico dentro do navegador ou assinador.',
      riskIfSkipped:
        'Reinstalar navegadores, extensões ou assinadores quando o certificado A1/A3 já expirou ou o token nem aparece no Windows gera retrabalho sem efeito.',
      beginnerTip:
        'Plugue o token A3 diretamente em uma porta USB do computador (sem hub) antes de abrir certmgr.msc › Pessoal › Certificados e confira a coluna “Data de Validade”.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Certificado reconhecido e vigente',
        output:
          'certmgr.msc › Pessoal › Certificados\nEmitido para: MARIA SILVA:12345678900\nEmitido por: AC Certificadora | Data de Validade: 10/11/2027',
        cue: 'Titular listado com validade futura prova que o Windows lê o certificado; o ajuste fica no navegador ou assinador.',
      },
      abnormal: {
        label: 'Certificado ausente da lista ou expirado',
        output:
          'certmgr.msc › Pessoal › Certificados\n• Lista vazia (token USB não detectado)\nou\n• Emitido para: MARIA SILVA | Data de Validade: 01/12/2026 (vencido)',
        cue: 'Ausência indica falha de porta USB/driver do token; data vencida exige emissão ou renovação oficial do certificado.',
      },
      tip: 'Evite testes repetidos de PIN no token A3: normalmente 3 tentativas incorretas bloqueiam o dispositivo e exigem PUK ou reemissão.',
    },
  },

  'reuniao.start': {
    learn: {
      purpose:
        'Separar desde o início problemas de periféricos de mídia (câmera preta, microfone mudo, sem som) de problemas de desempenho ou rede (chamada travando, picotando ou caindo).',
      eliminates:
        'Evita mexer em Wi-Fi ou banda de rede quando falta apenas liberar a câmera/microfone — e evita mexer em permissões de áudio quando a chamada cai por latência alta.',
      riskIfSkipped:
        'Trocar headset ou reinstalar o Teams enquanto a máquina sofre perda de pacotes no Wi-Fi ou CPU em 100% não estabiliza a videoconferência.',
      beginnerTip:
        'Use a chamada de teste ou a prévia de dispositivos do Teams, Zoom ou Meet para observar se a reunião fica estável sem imagem/voz ou se tudo congela junto.',
      beginnerTerms: ['Latência', 'Driver'],
    },
    example: {
      normal: {
        label: 'Chamada estável, falha só em câmera/áudio',
        output:
          'Prévia / Chamada de teste (Teams, Zoom ou Meet):\n• Conexão da reunião permanece estável, sem desconexões\n• Vídeo fica preto ou ninguém ouve o microfone / sem som no fone',
        cue: 'Chamada firme sem imagem ou áudio direciona a checagem para travas físicas, privacidade e seleção de dispositivos.',
      },
      abnormal: {
        label: 'Chamada travando, picotando ou desconectando',
        output:
          'Durante a videoconferência:\n• Aviso "Qualidade de rede ruim" / áudio cortado\n• Vídeo congela por vários segundos e a chamada reconecta',
        cue: 'Engasgos e quedas da chamada inteira apontam sinal Wi-Fi fraco, latência/perda de pacotes ou CPU/RAM saturados.',
      },
      tip: 'Pergunte se o problema ocorre em qualquer reunião ou só ao compartilhar tela com vídeo ligado — isso ajuda a identificar sobrecarga de rede ou processamento.',
    },
  },

  'reuniao.periferico': {
    learn: {
      purpose:
        'Verificar bloqueios físicos comuns (tampinha da webcam, botão Mute no cabo, tecla Fn) e as chaves de Privacidade do Windows para Câmera e Microfone.',
      eliminates:
        'Resolve rapidamente os bloqueios silenciosos mais frequentes em notebooks corporativos, que impedem imagem ou voz sem acusar erro no Gerenciador de Dispositivos.',
      riskIfSkipped:
        'Reinstalar drivers de webcam/áudio ou o cliente do Teams quando a lente está fisicamente tampada ou a privacidade está desligada desperdiça tempo.',
      beginnerTip:
        'Na tela Privacidade e segurança › Câmera (e Microfone), confira tanto o botão principal quanto “Permitir que aplicativos da área de trabalho acessem” logo abaixo.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Sem bloqueio físico e permissões liberadas',
        output:
          'Inspeção + Privacidade e segurança:\n• Lente da câmera destampada e botão Mute do headset desligado\n• Acesso à câmera/microfone: Ativado\n• Aplicativos da área de trabalho: Ativado',
        cue: 'Sem travas físicas nem bloqueio de privacidade, o próximo passo é testar o periférico diretamente no Windows.',
      },
      abnormal: {
        label: 'Trava fechada, mudo no cabo ou privacidade desligada',
        output:
          'Inspeção + Privacidade e segurança:\n• Tampinha deslizante fechada ou LED vermelho de Mute aceso no cabo\nou\n• "Permitir que aplicativos da área de trabalho acessem": Desativado',
        cue: 'Qualquer bloqueio físico ou chave de privacidade desligada impede o Teams, Zoom e navegador de capturar áudio ou vídeo.',
      },
      tip: 'Cheque também as teclas F1–F12 do notebook: muitos modelos empresariais trazem uma tecla dedicada de câmera ou microfone com LED indicador de bloqueio.',
    },
  },

  'reuniao.selecao': {
    learn: {
      purpose:
        'Testar câmera e microfone diretamente nos recursos nativos do Windows (app Câmera e Configurações › Sistema › Som) para isolar o sistema do aplicativo da reunião.',
      eliminates:
        'Comprova que hardware e driver estão íntegros quando o teste nativo funciona, reduzindo o problema à escolha de dispositivo ou permissão dentro do Teams, Zoom ou navegador.',
      riskIfSkipped:
        'Solicitar troca de headset ou webcam quando o Teams apenas selecionou o alto-falante inexistente de um monitor HDMI atrasa uma correção imediata.',
      beginnerTip:
        'Em Configurações › Sistema › Som, fale próximo ao microfone e observe a barra de volume se mover; se ela oscila ali mas ninguém ouve na reunião, o ajuste é só dentro do app.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Funciona normalmente nos testes do Windows',
        output:
          'App Câmera: imagem nítida exibida\nConfigurações › Sistema › Som:\n• Saída: Headset USB (não Monitor HDMI)\n• Entrada: Microfone (Headset USB) — barra oscila ao falar',
        cue: 'Hardware aprovado no próprio Windows: basta ajustar o dispositivo selecionado no Teams/Zoom ou a permissão do navegador.',
      },
      abnormal: {
        label: 'Falha também nos testes nativos do Windows',
        output:
          'App Câmera: tela preta ou "Não encontramos sua câmera"\nConfigurações › Sistema › Som:\n• Sem entrada detectada ou barra do microfone imóvel ao falar',
        cue: 'Quando falha fora da reunião, o problema está na conexão física, porta USB, driver ou defeito do periférico.',
      },
      tip: 'Em chamadas pelo navegador (Google Meet ou Teams Web), confira também o ícone de permissões ao lado da barra de endereço para garantir que câmera e microfone não estão bloqueados no site.',
    },
  },

  'bluetooth.start': {
    learn: {
      purpose:
        'Confirmar nas Configurações do Windows se o controle de ligar/desligar o Bluetooth existe e responde, com o Modo Avião desativado.',
      eliminates:
        'Separa falha de pareamento com um acessório específico de desaparecimento do adaptador/driver Bluetooth no Windows (ou desktop sem Bluetooth integrado).',
      riskIfSkipped:
        'Resetar o fone ou trocar pilhas do mouse quando o botão do Bluetooth nem existe no sistema impede enxergar que o rádio do PC caiu ou não está instalado.',
      beginnerTip:
        'Em desktops corporativos, confirme primeiro se o computador realmente possui placa ou adaptador Bluetooth — muitos modelos de mesa não vêm com Bluetooth de fábrica.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Botão de Bluetooth presente e operacional',
        output:
          'Configurações › Bluetooth e dispositivos:\nBluetooth: [ Ativado ]  (botão visível e selecionável)\nWindows + A › Modo Avião: Desativado',
        cue: 'Adaptador Bluetooth ativo no Windows permite avançar para verificar o status do acessório na lista.',
      },
      abnormal: {
        label: 'Opção de Bluetooth sumiu ou não liga',
        output:
          'Configurações › Bluetooth e dispositivos:\n• Botão de alternância do Bluetooth ausente\n• "Não foi possível conectar" / "Bluetooth desativado" sem opção para ligar',
        cue: 'Desaparecimento do controle indica falha de driver/adaptador Bluetooth, serviço parado, Modo Avião ou restrição corporativa.',
      },
      tip: 'Confira também no painel rápido (Windows + A) se o Modo Avião não foi ativado por acidente e se há política da empresa restringindo Bluetooth.',
    },
  },

  'bluetooth.pareado': {
    learn: {
      purpose:
        'Diferenciar na lista do Windows se o acessório está ativamente “Conectado” ou apenas “Emparelhado” (memorizado, porém desconectado).',
      eliminates:
        'Separa erro de saída/perfil de áudio no Windows (quando já aparece “Conectado”) de vínculo travado, bateria vazia ou conexão tomada pelo celular do usuário (quando fica em “Emparelhado”).',
      riskIfSkipped:
        'Remover e parear o headset repetidas vezes quando ele já estava “Conectado”, mas o som saía no alto-falante do notebook, não corrige a seleção de áudio.',
      beginnerTip:
        '“Emparelhado” significa apenas que o Windows lembra daquele dispositivo, não que há comunicação ativa agora; só “Conectado” (ou “Conectado voz, música”) confirma enlace ativo.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Conectado (ajuste de saída/perfil)',
        output:
          'Bluetooth e dispositivos:\n• Headset Corp — Conectado (voz, música)\n(Enlace Bluetooth ativo, porém som ou mic não sai no fone)',
        cue: 'Status “Conectado” sem som costuma apontar dispositivo padrão errado em Configurações › Sistema › Som ou conflito entre perfil Estéreo e Hands-Free.',
      },
      abnormal: {
        label: 'Apenas Emparelhado ou desconectado',
        output:
          'Bluetooth e dispositivos:\n• Headset Corp — Emparelhado\n• Mouse Sem Fio — Emparelhado (desconectado)',
        cue: 'Status parado em “Emparelhado” mostra que o acessório está desligado, sem carga, fora de modo de conexão ou preso ao celular próximo.',
      },
      tip: 'Em fones multiponto ou que também usam celular, peça ao usuário para desligar momentaneamente o Bluetooth do telefone próximo para evitar reconexão automática nele.',
    },
  },

  'dock.start': {
    learn: {
      purpose:
        'Verificar em Configurações › Sistema › Tela se o Windows detecta o segundo monitor (quadrados numerados 1 e 2) e qual modo de projeção está ativo em Windows + P.',
      eliminates:
        'Separa ajuste simples de projeção/resolução no Windows (ex.: “Somente tela do computador”) de ausência real de sinal físico vindo do cabo, monitor ou dock.',
      riskIfSkipped:
        'Trocar cabos HDMI ou resetar a dock quando o monitor já aparece como tela [ 2 ] e só precisava alternar para “Estender” em Windows + P desperdiça tempo.',
      beginnerTip:
        'Sempre combine a leitura de Sistema › Tela com o atalho Windows + P: se os dois retângulos [ 1 ] e [ 2 ] aparecem mas a tela fica preta, confira se não está em “Somente tela do computador”.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Segundo monitor detectado no Windows',
        output:
          'Configurações › Sistema › Tela:\n[  1  ] [  2  ]  ·  Modo: Estender estes vídeos\n(ou detectado como [ 2 ] aguardando alterar projeção em Windows + P)',
        cue: 'Dois quadrados numerados comprovam que o sinal físico chegou ao Windows; falta apenas ajustar projeção, posição ou escala.',
      },
      abnormal: {
        label: 'Somente a tela 1 do notebook visível',
        output:
          'Configurações › Sistema › Tela:\n[  1  ]  (apenas tela interna)\nClicar em "Detectar" retorna: "Não detectamos outro vídeo"',
        cue: 'Ausência do quadrado [ 2 ] indica que o sinal do monitor externo não está chegando ao computador via dock/cabo.',
      },
      tip: 'Confira no botão físico do próprio monitor se a entrada selecionada (HDMI 1, HDMI 2 ou DisplayPort) corresponde ao cabo realmente plugado.',
    },
  },

  'dock.conexao': {
    learn: {
      purpose:
        'Isolar a dock station ligando o monitor diretamente no notebook para descobrir se o defeito está na dock/porta USB-C ou no conjunto cabo + monitor.',
      eliminates:
        'Confirma imediatamente que monitor e cabo estão bons quando a imagem aparece direto no notebook, concentrando a investigação na dock, na fonte dela ou na porta USB-C.',
      riskIfSkipped:
        'Trocar o monitor inteiro ou reinstalar drivers gráficos quando a fonte da dock estava solta ou o cabo USB-C foi plugado numa porta sem suporte a vídeo prolonga a parada.',
      beginnerTip:
        'Nem toda porta USB-C transmite vídeo: procure o símbolo de raio (Thunderbolt) ou o ícone de DisplayPort ao lado da porta e verifique se o LED da fonte da dock está aceso.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Dá imagem direto no notebook (falha só na dock)',
        output:
          'Teste direto (cabo HDMI/DP no notebook, sem dock):\n• Monitor externo acende imediatamente e surge como [ 2 ]\n• Plugado na dock: monitor exibe "Sem sinal"',
        cue: 'Monitor e cabo funcionam perfeitamente; o defeito está isolado na dock station, na alimentação dela ou na porta USB-C.',
      },
      abnormal: {
        label: 'Sem imagem mesmo ligado direto no notebook',
        output:
          'Teste direto (cabo HDMI/DP no notebook, sem dock):\n• Monitor permanece "Sem sinal" / tela preta\n• Sistema › Tela continua exibindo apenas [ 1 ]',
        cue: 'Falha mesmo fora da dock direciona a verificação para cabo danificado, entrada errada no monitor, monitor defeituoso ou driver de vídeo.',
      },
      tip: 'Muitas docks USB-C não entregam sinal de vídeo sem a fonte de energia dedicada conectada na tomada — sempre cheque o cabo de força e o LED da dock.',
    },
  },

  'dns.start': {
    learn: {
      purpose:
        'Testar diretamente no Prompt de Comando com nslookup se o servidor DNS traduz o nome do site ou sistema afetado em um endereço IP válido.',
      eliminates:
        'Separa erro de resolução de nomes (DNS não encontra o domínio ou expira) de problemas posteriores no navegador, proxy, certificado ou servidor web.',
      riskIfSkipped:
        'Limpar cache do navegador ou reinstalar aplicativos quando o DNS nem consegue traduzir o nome do servidor não restabelecerá o acesso.',
      beginnerTip:
        'As duas primeiras linhas do nslookup apenas informam qual servidor DNS respondeu; o endereço do site consultado aparece abaixo da linha em branco, em “Nome:” e “Address:”.',
      beginnerTerms: ['DNS', 'IP (Endereço IP)', 'FQDN'],
    },
    example: {
      normal: {
        label: 'DNS traduziu o nome para um IP válido',
        output:
          'C:\\> nslookup intranet.empresa.local\nServidor:  dc01.empresa.local\nAddress:   10.10.0.10\n\nNome:    intranet.empresa.local\nAddress:  10.10.5.42',
        cue: 'Bloco inferior exibindo Nome e Address (10.10.5.42) confirma que a tradução DNS funcionou normalmente.',
      },
      abnormal: {
        label: 'Domínio inexistente ou tempo esgotado (timeout)',
        output:
          'C:\\> nslookup intranet.empresa.local\nServidor:  dc01.empresa.local\nAddress:   10.10.0.10\n\n*** dc01.empresa.local não encontrou intranet.empresa.local: Non-existent domain',
        cue: 'Sem endereço IP retornado abaixo do nome (Non-existent domain ou DNS request timed out) confirma falha na resolução DNS.',
      },
      tip: 'Troque example.com pelo nome exato do sistema afetado e confira a grafia letra por letra — um único erro de digitação também gera “Non-existent domain”.',
    },
  },

  'dns.escopo': {
    learn: {
      purpose:
        'Comparar a tradução de um nome interno corporativo com um site externo e conferir no ipconfig /all qual servidor DNS está configurado na placa ativa.',
      eliminates:
        'Separa ausência do DNS corporativo (muito comum em home office sem VPN ou com DNS manual doméstico) de falha total de resolução de nomes na estação ou no servidor DNS.',
      riskIfSkipped:
        'Acionar emergência de “DNS da empresa fora do ar” quando o notebook está em casa consultando o roteador doméstico (192.168.1.1) gera diagnóstico equivocado.',
      beginnerTip:
        'Leia a linha “Servidores DNS” no adaptador ativo do ipconfig /all: se aparecer o roteador de casa ou um DNS público, nomes internos (como .local) não resolverão sem o DNS corporativo.',
      beginnerTerms: ['DNS', 'VPN', 'FQDN', 'IP (Endereço IP)'],
    },
    example: {
      normal: {
        label: 'Sites externos ok — apenas nomes internos falham',
        output:
          'nslookup portal.gov.br → Address: 200.198.x.x\nnslookup erp.empresa.local → Non-existent domain\nipconfig /all → Servidores DNS: 192.168.1.1 (roteador doméstico)',
        cue: 'Externos resolvem normalmente, mas internos falham por falta de VPN ou por ausência do servidor DNS corporativo.',
      },
      abnormal: {
        label: 'Falha total (internos e externos sem resposta)',
        output:
          'nslookup portal.gov.br → DNS request timed out\nnslookup erp.empresa.local → DNS request timed out\nipconfig /all → Servidores DNS: 10.10.0.10 (sem resposta)',
        cue: 'Nenhum nome devolve IP, apontando servidor DNS fora do ar, bloqueio de rede ou configuração DNS manual incorreta.',
      },
      tip: 'Não substitua o DNS corporativo por DNS público em computadores da empresa: isso costuma quebrar o acesso à intranet, pastas compartilhadas e Active Directory.',
    },
  },

  'proxy.start': {
    learn: {
      purpose:
        'Identificar sinais diretos de resposta do servidor proxy ou filtro web corporativo — erro HTTP 407, janela pedindo credenciais do proxy ou página de categoria bloqueada.',
      eliminates:
        'Separa bloqueio de política de navegação ou autenticação de proxy (com rede física operacional) de quedas genéricas de rede, DNS ou servidor fora do ar.',
      riskIfSkipped:
        'Investigar cabo, Wi-Fi ou DNS quando o próprio proxy respondeu com HTTP 407 ou tela de bloqueio desperdiça tempo, pois a máquina já alcança o proxy.',
      beginnerTip:
        'Abra o mesmo endereço em uma janela anônima para confirmar se o erro 407 ou a página de bloqueio é atual e não um aviso antigo guardado no cache do navegador.',
      beginnerTerms: ['Proxy', 'GPO (Diretiva de Grupo)'],
    },
    example: {
      normal: {
        label: 'Sem aviso de proxy ou filtro web',
        output:
          'Navegador:\nERR_CONNECTION_TIMED_OUT / "Não é possível acessar esse site"\n(Nenhuma menção a erro 407, proxy ou categoria corporativa)',
        cue: 'Erro genérico sem resposta do proxy direciona a revisão para a configuração de proxy do Windows ou alcance de rede.',
      },
      abnormal: {
        label: 'Erro 407, pop-up do proxy ou filtro corporativo',
        output:
          'Navegador:\nHTTP Error 407 — Proxy Authentication Required\nou\n"Acesso negado pelo filtro corporativo — Categoria: Armazenamento pessoal"',
        cue: 'Resposta explícita do proxy ou filtro confirma que a rede funciona e o bloqueio envolve autenticação ou política web.',
      },
      tip: 'Em bloqueios de categoria, anote a URL exata e a categoria exibida para solicitação formal de liberação; nunca tente burlar o proxy nem peça a senha do usuário.',
    },
  },

  'proxy.config': {
    learn: {
      purpose:
        'Conferir em Configurações › Rede e Internet › Proxy se a detecção automática (WPAD), o script .pac ou o endereço manual correspondem ao padrão corporativo.',
      eliminates:
        'Detecta imediatamente proxy manual obsoleto (comum após migração ou trabalho remoto), porta incorreta ou script de configuração automática desativado.',
      riskIfSkipped:
        'Solicitar liberação no firewall ou no filtro web enquanto o navegador encaminha o tráfego para um IP de proxy antigo ou porta errada não restaura a navegação.',
      beginnerTip:
        'Confira os três blocos da tela de Proxy (automático, script .pac e manual); se aparecer o aviso de configuração gerenciada pela organização, a definição vem por GPO.',
      beginnerTerms: ['Proxy', 'GPO (Diretiva de Grupo)'],
    },
    example: {
      normal: {
        label: 'Configuração conforme o padrão da empresa',
        output:
          'Configurações › Rede e Internet › Proxy:\n• Detectar configurações automaticamente: Ativado\n• Script de instalação: http://wpad.empresa.local/proxy.pac\n• Servidor proxy manual: Desativado',
        cue: 'Os parâmetros conferem com o padrão oficial do setor, descartando proxy manual antigo.',
      },
      abnormal: {
        label: 'Proxy manual obsoleto ou script PAC fora do padrão',
        output:
          'Configurações › Rede e Internet › Proxy:\n• Script de instalação: Desativado\n• Servidor proxy manual: Ativado → 10.10.1.99 : 8080 (fora do padrão)',
        cue: 'Endereço manual antigo, porta errada ou script PAC ausente impede o navegador de alcançar o proxy correto.',
      },
      tip: 'Antes de alterar ou desativar qualquer configuração de proxy corporativo, confirme o padrão oficial da TI para não quebrar regras de segurança nem políticas de GPO.',
    },
  },

  'wifisinal.start': {
    learn: {
      purpose:
        'Medir objetivamente pelo comando netsh wlan show interfaces a porcentagem de sinal, banda, canal e taxa negociada no ponto exato onde ocorrem as quedas.',
      eliminates:
        'Separa cobertura insuficiente (sinal abaixo de 50% ou oscilando bruscamente) de quedas com sinal forte causadas por driver, interferência ou roaming deficiente.',
      riskIfSkipped:
        'Basear-se apenas nas barrinhas do ícone do Windows não fornece métrica confiável e atrasa o diagnóstico de área de sombra pela equipe de redes.',
      beginnerTip:
        'Rode o comando exatamente na mesa onde o usuário trabalha (sem aproximar o notebook do corredor) e leia juntos Sinal %, Banda (2,4 ou 5 GHz) e Taxa de recepção.',
      beginnerTerms: ['LAN', 'Latência', 'Driver'],
    },
    example: {
      normal: {
        label: 'Sinal forte e estável (acima de 50%)',
        output:
          'C:\\> netsh wlan show interfaces\nSSID            : Corp-WiFi\nBanda           : 5 GHz\nSinal           : 78%\nTaxa de recep.  : 650 Mbps',
        cue: 'Sinal estável acima de 50% com boa taxa mostra cobertura adequada; quedas nesse cenário apontam driver, roaming ou interferência.',
      },
      abnormal: {
        label: 'Sinal fraco abaixo de 50% no local',
        output:
          'C:\\> netsh wlan show interfaces\nSSID            : Corp-WiFi\nBanda           : 5 GHz\nSinal           : 32%\nTaxa de recep.  : 54 Mbps',
        cue: 'Sinal abaixo de 50% com queda de taxa comprova baixa intensidade de rádio no ponto onde o usuário trabalha.',
      },
      tip: 'Registre também o campo BSSID (MAC do ponto de acesso conectado) — ele mostra à equipe de Redes se o notebook ficou preso em um AP distante de outra sala.',
    },
  },

  'wifisinal.local': {
    learn: {
      purpose:
        'Comparar a força do sinal Wi-Fi com outro equipamento autorizado posicionado na mesma mesa para separar área de sombra física de defeito local neste notebook.',
      eliminates:
        'Evita reinstalar drivers ou recolher o computador para bancada quando o ponto físico realmente sofre atenuação (divisórias metálicas, vidro grosso ou AP distante).',
      riskIfSkipped:
        'Abrir chamado de cobertura Wi-Fi na sala quando apenas um notebook tem antena solta ou driver ruim gera análise errada de infraestrutura.',
      beginnerTip:
        'Faça a comparação na mesma rede Wi-Fi (mesmo SSID) e sobre a mesma mesa — testar a dois metros de distância ou comparar com o 4G/5G do celular distorce o resultado.',
      beginnerTerms: ['LAN', 'Driver'],
    },
    example: {
      normal: {
        label: 'Outro aparelho recebe sinal forte na mesa',
        output:
          'Mesma mesa / mesmo SSID (Corp-WiFi):\n• Notebook atendido: Sinal 30% (oscilando)\n• Segundo notebook corporativo: Sinal 82% (estável)',
        cue: 'Cobertura saudável no outro aparelho isola o defeito no adaptador Wi-Fi, driver ou antena interna deste computador.',
      },
      abnormal: {
        label: 'Dois equipamentos marcam sinal fraco no ponto',
        output:
          'Mesma mesa / mesmo SSID (Corp-WiFi):\n• Notebook atendido: Sinal 32%\n• Segundo notebook corporativo: Sinal 35% (oscilando)',
        cue: 'Sinal fraco nos dois dispositivos comprova sombra de cobertura física ou ponto de acesso próximo degradado.',
      },
      tip: 'Ao escalar sombra de cobertura para Redes, informe a sala/setor, o SSID, o percentual medido nos dois equipamentos e o BSSID conectado.',
    },
  },

  'cativo.start': {
    learn: {
      purpose:
        'Conferir o nome exato do Wi-Fi (SSID) conectado para validar se o equipamento realmente deve usar uma rede com portal cativo ou se entrou por engano na rede de Visitantes.',
      eliminates:
        'Resolve de imediato casos em que o notebook corporativo se conecta automaticamente ao Wi-Fi de Visitantes dentro da empresa, ficando isolado dos sistemas internos.',
      riskIfSkipped:
        'Fazer login no portal cativo de Visitantes em um PC que deveria estar na rede interna mantém a estação numa VLAN isolada, sem pastas nem impressoras.',
      beginnerTip:
        'Dentro da empresa, confira sempre o nome completo da rede em Windows + A: redes como “Visitantes-Empresa” parecem familiares, mas isolam o notebook da LAN corporativa.',
      beginnerTerms: ['VLAN', 'LAN'],
    },
    example: {
      normal: {
        label: 'Rede externa/visitantes esperada para o cenário',
        output:
          'Menu rápido (Windows + A):\nWi-Fi conectado: Hotel-Visitantes (Ação necessária — abrir navegador)\nContexto: usuário externo precisando autenticar no portal autorizado',
        cue: 'O uso dessa rede com portal cativo é intencional; siga para abrir a página de autenticação com segurança.',
      },
      abnormal: {
        label: 'Notebook corporativo conectado em Visitantes por engano',
        output:
          'Menu rápido (Windows + A):\nWi-Fi conectado: Visitantes-Empresa (Ação necessária)\nContexto: notebook corporativo dentro do escritório',
        cue: 'A máquina entrou na VLAN de visitantes por engano; basta retornar ao Wi-Fi corporativo interno.',
      },
      tip: 'Depois de voltar o notebook ao Wi-Fi corporativo, desmarque “Conectar automaticamente” (ou esqueça a rede de visitantes) para evitar que ele pule de volta sozinho.',
    },
  },

  'cativo.abrir': {
    learn: {
      purpose:
        'Testar se a tela de autenticação do portal cativo carrega pela notificação nativa do Windows ou por um endereço HTTP de teste autorizado pelo estabelecimento ou pela TI.',
      eliminates:
        'Separa bloqueio comum de redirecionamento (sites HTTPS com HSTS ou VPN tentando subir) de falha real de IP/gateway ou indisponibilidade do portal da rede visitada.',
      riskIfSkipped:
        'Tentar abrir sites com HTTPS estrito (como buscadores ou bancos) em vez da notificação do portal faz parecer que a rede não funciona quando apenas faltava o redirecionamento.',
      beginnerTip:
        'Sites HTTPS modernos recusam redirecionamento por segurança; use primeiro a notificação “Ação necessária” do Windows ou o endereço de teste autorizado, checando no ipconfig se houve IP e Gateway.',
      beginnerTerms: ['VPN', 'Gateway', 'DNS'],
    },
    example: {
      normal: {
        label: 'Página oficial do portal carregou',
        output:
          'Notificação do Windows / endereço de teste autorizado:\n• Navegador redirecionado para o portal oficial do local\n• Tela de termos/autenticação exibida normalmente',
        cue: 'O redirecionamento ocorreu com sucesso; após confirmar que é o portal legítimo, o usuário pode concluir o acesso.',
      },
      abnormal: {
        label: 'Portal não abre nem pelo teste autorizado',
        output:
          'Teste autorizado + ipconfig:\n• Sem redirecionamento (ERR_CONNECTION_TIMED_OUT)\n• VPN tentando conectar em loop, DNS fixo ou falta de IP/Gateway válido',
        cue: 'Ausência de abertura do portal aponta conflito com VPN/DNS manual ou falha na entrega de rede pelo estabelecimento.',
      },
      tip: 'Confirme sempre que o portal é oficial antes de informar qualquer dado; se a VPN corporativa impedir o carregamento, siga o procedimento autorizado e garanta canal alternativo antes de desconectá-la.',
    },
  },

  'macnac.start': {
    learn: {
      purpose:
        'Verificar nas propriedades da rede Wi-Fi corporativa se a opção “Endereços de hardware aleatórios” está ativada, ocultando o endereço MAC real da placa.',
      eliminates:
        'Identifica imediatamente recusas em redes com filtro de MAC ou NAC (controle de acesso) causadas pela troca automática de endereço físico do Windows.',
      riskIfSkipped:
        'Pedir cadastro de um endereço MAC aleatório para a equipe de Redes enquanto “Alterar diariamente” segue ativo fará a máquina ser bloqueada de novo no dia seguinte.',
      beginnerTip:
        'A configuração pode existir especificamente dentro das propriedades da rede corporativa; confira se está “Ativado” ou “Alterar diariamente” (em conexões por cabo Ethernet essa opção não se aplica).',
      beginnerTerms: ['MAC (Endereço físico)', 'LAN'],
    },
    example: {
      normal: {
        label: 'MAC real ativo (ou conexão cabeada)',
        output:
          'Configurações › Rede e Internet › Wi-Fi › Corp-WiFi:\nEndereços de hardware aleatórios: [ Desativado ]\n(ou máquina ligada via cabo Ethernet)',
        cue: 'O endereço físico de fábrica está sendo apresentado à rede, descartando bloqueio por MAC randômico.',
      },
      abnormal: {
        label: 'Endereços de hardware aleatórios ativados',
        output:
          'Configurações › Rede e Internet › Wi-Fi › Corp-WiFi:\nEndereços de hardware aleatórios: [ Ativado ] (ou Alterar diariamente)',
        cue: 'O Windows mascara o MAC de fábrica com um endereço aleatório desconhecido pelo filtro/NAC corporativo.',
      },
      tip: 'Você pode colar o endereço físico obtido no ipconfig /all na ferramenta “Analisar MAC” deste app para verificar se o bit de administração local (LAA) denuncia um MAC aleatório.',
    },
  },

  'macnac.nac': {
    learn: {
      purpose:
        'Identificar sinais de bloqueio de segurança na porta do switch ou no Wi-Fi corporativo — avisos de falha na autenticação 802.1X, troca de tomada de parede ou uso de dock/adaptador novo.',
      eliminates:
        'Separa recusa intencional por controle de acesso (802.1X, certificado expirado ou port-security travado por MAC diferente) de falhas comuns de DHCP ou sinal.',
      riskIfSkipped:
        'Reiniciar o Windows ou tentar renovar IP enquanto a porta do switch bloqueou o endereço MAC de um dock USB-C novo nunca liberará a rede.',
      beginnerTip:
        'Cada dock station ou adaptador USB-Ethernet tem seu próprio MAC físico diferente do notebook; trocar de ponto na parede ou usar um adaptador não cadastrado pode disparar bloqueio imediato.',
      beginnerTerms: ['MAC (Endereço físico)', 'VLAN', 'LAN'],
    },
    example: {
      normal: {
        label: 'Sem aviso 802.1X nem mudança de ponto/dock',
        output:
          'Status do adaptador Ethernet/Wi-Fi:\n• Mesmo ponto de rede e mesma placa/dock de sempre\n• Nenhum alerta de "Falha na autenticação" — apenas fica sem IP ou sem sinal',
        cue: 'Ausência de indício de 802.1X ou troca de ponto/adaptador direciona a investigação para DHCP, enlace ou cabo.',
      },
      abnormal: {
        label: 'Falha 802.1X ou troca de ponto/adaptador',
        output:
          'Status do adaptador Ethernet:\n• "Falha na autenticação" / "Tentando autenticar..."\n• Estação mudou de tomada na parede ou passou a usar dock USB-C diferente',
        cue: 'Evidencia atuação de 802.1X ou port-security na porta, exigindo verificação de certificado ou liberação pela equipe de Redes.',
      },
      tip: 'Ao acionar Redes, informe o patrimônio do PC, a etiqueta do ponto de parede, se há dock/adaptador USB-C conectado e o MAC exibido em ipconfig /all.',
    },
  },

  'velocidade.start': {
    learn: {
      purpose:
        'Ler a coluna LinkSpeed no comando PowerShell Get-NetAdapter para confirmar se o enlace físico local negociou na velocidade esperada (ex.: 1 Gbps em redes cabeadas modernas).',
      eliminates:
        'Detecta imediatamente problemas físicos de camada 1 — cabo de 4 pares com fio partido, conector mal crimpado ou tomada oxidada derrubando o link para 100 Mbps ou 10 Mbps.',
      riskIfSkipped:
        'Abrir chamado para o link de internet ou para a equipe de sistemas quando o patch cord da mesa caiu para 10 Mbps atrasa o conserto de um defeito simples de cabo.',
      beginnerTip:
        'LinkSpeed mostra a velocidade entre a placa do PC e o switch/roteador, não o plano de internet. Em cabo corporativo Gigabit, ver 100 Mbps ou 10 Mbps já indica degradação física.',
      beginnerTerms: ['LAN', 'Driver'],
    },
    example: {
      normal: {
        label: 'Enlace negociado no padrão (1 Gbps)',
        output:
          'PS C:\\> Get-NetAdapter\nName       InterfaceDescription       Status   LinkSpeed\nEthernet   Intel(R) Ethernet I219-LM  Up       1 Gbps',
        cue: 'LinkSpeed em 1 Gbps (ou boa taxa no Wi-Fi) confirma enlace físico saudável entre estação e rede.',
      },
      abnormal: {
        label: 'LinkSpeed degradado abaixo do padrão',
        output:
          'PS C:\\> Get-NetAdapter\nName       InterfaceDescription       Status   LinkSpeed\nEthernet   Intel(R) Ethernet I219-LM  Up       100 Mbps   (esperado: 1 Gbps)',
        cue: 'Negociação em 100 Mbps ou 10 Mbps em rede Gigabit aponta patch cord danificado, tomada oxidada ou porta limitada.',
      },
      tip: 'Leia apenas a linha com Status “Up” correspondente à placa realmente utilizada; adaptadores virtuais ou desconectados não representam o enlace ativo.',
    },
  },

  'velocidade.escopo': {
    learn: {
      purpose:
        'Comparar a velocidade em outra estação da mesma rede e conferir no Gerenciador de Tarefas se o próprio computador está consumindo a banda em segundo plano.',
      eliminates:
        'Separa lentidão coletiva do setor (link, switch ou servidor congestionado) de saturação local causada por sincronização pesada do OneDrive ou download do Windows Update.',
      riskIfSkipped:
        'Acionar Redes relatando “internet do prédio lenta” quando apenas este computador está usando toda a banda com um download em segundo plano gera escalonamento incorreto.',
      beginnerTip:
        'Pressione Ctrl + Shift + Esc › aba Desempenho › Ethernet/Wi-Fi para olhar o gráfico de tráfego em tempo real, e ordene a aba Processos pela coluna “Rede” para achar quem consome banda.',
      beginnerTerms: ['LAN', 'Latência'],
    },
    example: {
      normal: {
        label: 'Lentidão restrita apenas a este PC',
        output:
          'Estação vizinha: ERP e cópia de arquivos abrem rápido\nEstação atendida › Gerenciador de Tarefas › Ethernet:\n• 85 Mbps contínuos consumidos por OneDrive / Windows Update',
        cue: 'Apenas esta estação está lenta ou saturando a própria interface com tráfego em segundo plano.',
      },
      abnormal: {
        label: 'Todo o setor lento simultaneamente',
        output:
          'Estação A: ERP leva 40s para abrir (Rede: 1%)\nEstação B (mesa ao lado): ERP leva 40s para abrir (Rede: 1%)',
        cue: 'Várias máquinas com rede local ociosa sofrendo juntas confirmam gargalo compartilhado no link, switch ou servidor.',
      },
      tip: 'Compare sempre o mesmo sistema ou destino nas duas máquinas; testar um site externo em um PC e o ERP interno em outro pode mascarar onde está o gargalo.',
    },
  },

  'ipv6.start': {
    learn: {
      purpose:
        'Conferir no ipconfig se o adaptador de rede ativo recebeu um endereço IPv4 válido junto com o IPv6 ou se ficou operando apenas com IPv6 (ou fe80:: de vínculo local).',
      eliminates:
        'Explica falhas parciais típicas em que grandes portais web abrem (por IPv6), enquanto sistemas internos legados, impressoras ou VPNs corporativas falham por exigirem IPv4.',
      riskIfSkipped:
        'Concluir que a rede está íntegra só porque um site grande carrega via IPv6 oculta que a concessão DHCP IPv4 falhou completamente na estação.',
      beginnerTip:
        'Endereços iniciados por fe80:: são apenas IPv6 automáticos de vínculo local; olhe o bloco inteiro da placa ativa para confirmar se existe ou não uma linha “Endereço IPv4”.',
      beginnerTerms: ['IP (Endereço IP)', 'DHCP', 'Gateway'],
    },
    example: {
      normal: {
        label: 'IPv4 e IPv6 ativos juntos (pilha dupla)',
        output:
          'Adaptador Ethernet Ethernet:\n   Endereço IPv6 . . . . . . . . . . : 2804:14c:...\n   Endereço IPv6 de vínculo local . .: fe80::4a2b:91ff:fe10:22c1%8\n   Endereço IPv4 . . . . . . . . . . : 10.20.4.118\n   Gateway Padrão . . . . . . . . . .: 10.20.4.1',
        cue: 'Presença de IPv4 válido ao lado do IPv6 confirma pilha dupla; falhas residuais tendem a envolver DNS misto ou rota.',
      },
      abnormal: {
        label: 'Somente IPv6 / fe80:: sem nenhum IPv4',
        output:
          'Adaptador Ethernet Ethernet:\n   Endereço IPv6 de vínculo local . .: fe80::4a2b:91ff:fe10:22c1%8\n   (nenhuma linha Endereço IPv4 exibida no adaptador ativo)',
        cue: 'Falta total de IPv4 impede acesso a VPNs, impressoras e sistemas internos que dependem do protocolo IPv4.',
      },
      tip: 'Não desabilite o protocolo IPv6 na placa de rede por conta própria sem orientação da TI — componentes internos do Windows dependem de IPv6 e a falta de IPv4 geralmente vem do DHCP/roteador.',
    },
  },

  'roteamento.start': {
    learn: {
      purpose:
        'Confirmar com a VPN conectada se o nslookup envia a consulta de nomes corporativos ao servidor DNS da empresa e devolve o endereço IP interno esperado.',
      eliminates:
        'Separa falha de DNS na VPN (comum em Split Tunnel quando o Windows continua consultando o roteador de casa) de bloqueio de rota, firewall ou permissão após o IP ser encontrado.',
      riskIfSkipped:
        'Abrir chamado de permissão na intranet ou pasta compartilhada quando o PC nem traduz o nome do servidor pelo túnel VPN aciona a equipe errada.',
      beginnerTip:
        'No retorno do nslookup, olhe primeiro a linha “Servidor:”: se ela apontar para o roteador doméstico (ex.: 192.168.1.1) em vez do DNS corporativo, a consulta não está usando a VPN.',
      beginnerTerms: ['VPN', 'DNS', 'FQDN', 'IP (Endereço IP)'],
    },
    example: {
      normal: {
        label: 'DNS interno traduz o nome pelo túnel VPN',
        output:
          'Cliente VPN: Conectado\nC:\\> nslookup erp.empresa.local\nServidor:  dc01.empresa.local\nAddress:   10.10.0.10\n\nNome:    erp.empresa.local\nAddress:  10.10.20.15',
        cue: 'O DNS corporativo respondeu pelo túnel e devolveu o IP interno; o foco passa para rota, porta ou permissão.',
      },
      abnormal: {
        label: 'Consulta vai para o roteador doméstico e falha',
        output:
          'Cliente VPN: Conectado\nC:\\> nslookup erp.empresa.local\nServidor:  modem-casa.lan\nAddress:   192.168.1.1\n\n*** modem-casa.lan não encontrou erp.empresa.local: Non-existent domain',
        cue: 'Mesmo com a VPN conectada, a consulta caiu no DNS de casa e não encontrou o servidor interno da empresa.',
      },
      tip: 'Teste também usando o FQDN completo (ex.: erp.empresa.local em vez de apenas erp), pois em conexões VPN o sufixo DNS curto pode não estar sendo aplicado automaticamente.',
    },
  },
}
