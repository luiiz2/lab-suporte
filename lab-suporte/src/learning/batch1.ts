import type { QuestionLearningEntry } from './types'

export const learningBatch1: Record<string, QuestionLearningEntry> = {
  'rede.start': {
    learn: {
      purpose:
        'Identifica se a estação usa interface sem fio (Wi-Fi) ou cabeada (Ethernet) antes de iniciar os testes de conectividade.',
      eliminates:
        'Separa a trilha física logo na largada: Wi-Fi direciona para SSID, sinal e Modo Avião; Ethernet direciona para conector RJ-45, LED da porta e ponto de rede.',
      riskIfSkipped:
        'Procurar cabo desconectado em um notebook no Wi-Fi — ou procurar redes sem fio em um desktop sem placa wireless — gera falso diagnóstico de adaptador ausente e atrasa o atendimento.',
      beginnerTip:
        'Mesmo quando o notebook tem entrada de rede, confirme qual interface está realmente em uso naquele posto. Em estações com dock USB-C, o cabo Ethernet costuma ficar ligado na dock, e não direto no notebook.',
      beginnerTerms: ['LAN'],
    },
    example: {
      normal: {
        label: 'Conexão por Wi-Fi (sem fio)',
        output:
          'Configurações › Rede e Internet\nWi-Fi (Corp-WiFi) · Sem acesso à internet\nEthernet: Não conectado',
        cue: 'O adaptador Wi-Fi aparece como meio principal de conexão do equipamento, mesmo exibindo alerta de falta de internet.',
      },
      abnormal: {
        label: 'Conexão por cabo (Ethernet)',
        output:
          'Configurações › Rede e Internet\nEthernet · Rede 2 · Sem acesso à internet (ou Cabo de rede desconectado)\nWi-Fi: Desativado ou indisponível',
        cue: 'O computador opera por porta Ethernet direta, adaptador USB-RJ45 ou dock, com ou sem enlace físico ativo.',
      },
      tip: 'O ícone de globo perto do relógio aparece tanto quando o cabo está solto quanto quando o Wi-Fi conectou sem saída externa. Sempre abra Rede e Internet para confirmar o meio físico antes de seguir.',
    },
  },

  'rede.wifi': {
    learn: {
      purpose:
        'Confirma se o adaptador wireless está associado ao SSID corporativo do setor e não desconectado ou preso em uma rede de visitantes.',
      eliminates:
        'Descarta associação em rede Guest (isolada de sistemas internos) ou desconexão automática após o notebook voltar da suspensão.',
      riskIfSkipped:
        'Investigar bloqueio de firewall ou falha de intranet enquanto o notebook está na rede de visitantes faz o técnico perseguir um defeito que não existe na rede corporativa.',
      beginnerTip:
        'O aviso “Conectado, sem internet” ainda confirma que o enlace Wi-Fi fechou naquela rede. Sempre leia o nome (SSID) marcado como conectado antes de presumir que o Wi-Fi falhou.',
      beginnerTerms: ['LAN', 'VLAN'],
    },
    example: {
      normal: {
        label: 'Associado à rede corporativa correta',
        output:
          'Corp-WiFi        Conectado, sem internet\nCorp-Visitantes  Aberto\nWi-Fi-Lab        Seguro',
        cue: 'O nome da rede corporativa esperada aparece como “Conectado”, provando que a associação sem fio ocorreu na rede certa.',
      },
      abnormal: {
        label: 'Rede incorreta, desconectado ou SSID ausente',
        output:
          'Corp-Visitantes  Conectado, seguro\nCorp-WiFi        Desconectado (ou não aparece na lista)',
        cue: 'O equipamento migrou sozinho para a rede de visitantes, permaneceu desconectado ou deixou de listar o SSID do setor.',
      },
      tip: 'O aviso “sem internet” logo abaixo do SSID corporativo não significa rede errada — indica apenas que o Wi-Fi fechou, mas a comunicação parou depois dele e precisa passar pelo teste de IP. Confira também se “Conectar automaticamente” não ficou marcado na rede de visitantes.',
    },
  },

  'rede.alcance': {
    learn: {
      purpose:
        'Compara a visibilidade do SSID corporativo entre o equipamento afetado e outro computador ou celular no mesmo ambiente.',
      eliminates:
        'Quando outro aparelho enxerga a rede, descarta queda do ponto de acesso (AP) e isola o problema no rádio Wi-Fi, driver ou Modo Avião deste PC; quando ninguém enxerga, elimina defeito local na máquina.',
      riskIfSkipped:
        'Reinstalar drivers ou redefinir a placa sem fio do notebook enquanto o ponto de acesso da sala está desligado consome tempo sem resolver uma falha coletiva.',
      beginnerTip:
        'Não é necessário conectar o outro aparelho nem digitar credenciais corporativas em celular pessoal — basta abrir a lista de redes disponíveis lado a lado e verificar se o nome do Wi-Fi aparece.',
      beginnerTerms: ['Driver', 'LAN'],
    },
    example: {
      normal: {
        label: 'Outro aparelho enxerga a rede normalmente',
        output:
          'Outro PC / celular no setor: lista exibe “Corp-WiFi” (sinal bom)\nComputador afetado:          “Nenhuma rede Wi-Fi encontrada” ou Modo Avião ativo',
        cue: 'O ponto de acesso está transmitindo no ambiente; a falha de recepção ou desativação do rádio é específica deste computador.',
      },
      abnormal: {
        label: 'A rede sumiu para outros aparelhos do setor',
        output:
          'Outro PC / celular no setor: “Corp-WiFi” ausente da lista\nComputador afetado:          apenas redes de prédios vizinhos visíveis',
        cue: 'Nenhum dispositivo na sala detecta o SSID corporativo, apontando para ponto de acesso (AP) desligado, travado ou sem energia.',
      },
      tip: 'No PC afetado, sempre cheque o Modo Avião (Windows + A) e teclas Fn de rádio sem fio antes de condenar o adaptador. Em redes corporativas exclusivamente 5 GHz, placas Wi-Fi muito antigas (só 2,4 GHz) também não listam o SSID.',
    },
  },

  'rede.cabo': {
    learn: {
      purpose:
        'Verifica se há enlace físico (link de camada 1) entre a placa Ethernet do computador e a porta do switch ou ponto de parede.',
      eliminates:
        'Quando o Windows detecta a interface conectada (mesmo sem internet), elimina cabo rompido, conector frouxo e ponto de parede morto; sem link físico, descarta testes de DHCP e DNS.',
      riskIfSkipped:
        'Executar comandos de IP ou tentar renovar DHCP sem enlace físico nunca surte efeito, pois o sistema nem inicia a negociação de rede com a mídia desconectada.',
      beginnerTip:
        'Confira se a trava do conector RJ-45 encaixou até o clique e observe o LED da porta. Em notebooks com dock station ou adaptador USB-Ethernet, verifique também se o adaptador está firme na porta USB.',
      beginnerTerms: ['LAN', 'Driver'],
    },
    example: {
      normal: {
        label: 'Enlace físico detectado',
        output:
          'Ethernet · Rede 2 · Sem acesso à internet\nPorta RJ-45: conector firme · LED verde fixo / âmbar piscando',
        cue: 'Mesmo com o alerta “Sem acesso à internet”, a placa identificou a conexão e acendeu o LED, comprovando link físico ativo.',
      },
      abnormal: {
        label: 'Sem link físico ou adaptador ausente',
        output:
          'Ethernet · Cabo de rede desconectado\nPorta RJ-45: LED apagado (ou opção Ethernet sumiu de Rede e Internet)',
        cue: 'Não há sinal elétrico entre a placa de rede e o ponto de parede, indicando cabo danificado, mal encaixado, ponto inativo ou adaptador desabilitado.',
      },
      tip: 'Só trate como falha física ou de adaptador quando aparecer “Cabo de rede desconectado”, “Não conectado” ou quando a placa Ethernet sumir da tela. Status como “Rede não identificada — Sem acesso à internet” já comprovam link físico e seguem para checagem de IP.',
    },
  },

  'rede.ip': {
    learn: {
      purpose:
        'Confirma se o adaptador ativo recebeu um endereço IPv4 válido da sub-rede e um Gateway Padrão preenchido para encaminhar tráfego para fora da LAN.',
      eliminates:
        'IPv4 corporativo válido com Gateway preenchido elimina falha de atribuição DHCP e endereço APIPA; já IP 169.254.x.x ou Gateway vazio elimina testes externos e de DNS como causa imediata.',
      riskIfSkipped:
        'Testar ping externo ou culpar o DNS enquanto a máquina está ilhada em APIPA (169.254.x.x) impede atacar a real falha de comunicação com o servidor DHCP ou VLAN.',
      beginnerTip:
        'O comando ipconfig exibe vários adaptadores virtuais e de Bluetooth. Ignore todos os blocos com “Mídia desconectada” e leia exclusivamente o bloco do adaptador em uso (Wi-Fi ou Ethernet).',
      beginnerTerms: ['IP (Endereço IP)', 'DHCP', 'APIPA'],
    },
    example: {
      normal: {
        label: 'IPv4 corporativo e Gateway Padrão válidos',
        output:
          'Adaptador Ethernet Ethernet:\n   Endereço IPv4. . . . . . . . : 10.20.4.85\n   Máscara de Sub-rede . . . . . : 255.255.255.0\n   Gateway Padrão . . . . . . . : 10.20.4.1',
        cue: 'O IPv4 pertence à rede local (não é 169.254.x.x nem 0.0.0.0), a máscara está definida e o Gateway Padrão está preenchido.',
      },
      abnormal: {
        label: 'Falha de DHCP (APIPA ou Gateway em branco)',
        output:
          'Adaptador Ethernet Ethernet:\n   Endereço IPv4 de Configuração Automática : 169.254.18.42\n   Máscara de Sub-rede . . . . . . . . . . : 255.255.0.0\n   Gateway Padrão . . . . . . . . . . . . :',
        cue: 'O prefixo 169.254.x.x (APIPA) acompanhado de Gateway vazio é o sinal clássico de que o computador não obteve resposta do servidor DHCP.',
      },
      tip: 'Guarde o número exato do Gateway Padrão exibido no bloco ativo para usá-lo no ping da etapa seguinte. Atenção também a configurações de IP fixo antigo herdadas de outra rede; em atendimento remoto, evite derrubar a interface de rede sem um canal alternativo de contato.',
    },
  },

  'rede.gateway': {
    learn: {
      purpose:
        'Verifica por meio de pacotes ICMP se o computador consegue trocar comunicação direta de ida e volta com o roteador local (Gateway Padrão).',
      eliminates:
        'Receber respostas consistentes do gateway elimina falhas no cabo/Wi-Fi, no switch do setor e na pilha TCP/IP local até a saída da sub-rede.',
      riskIfSkipped:
        'Acionar a operadora de internet ou investigar servidores externos quando o pacote nem alcança o roteador local direciona o chamado para a equipe errada.',
      beginnerTip:
        'Troque 192.168.1.1 pelo número exato de Gateway Padrão que apareceu no seu ipconfig. Leia sempre qual endereço IP abriu cada linha de resposta antes de comemorar sucesso.',
      beginnerTerms: ['Gateway', 'ICMP', 'LAN'],
    },
    example: {
      normal: {
        label: 'Gateway respondendo com latência e TTL',
        output:
          'Disparando 10.20.4.1 com 32 bytes de dados:\nResposta de 10.20.4.1: bytes=32 tempo=2ms TTL=64\nPacotes: Enviados = 4, Recebidos = 4, Perdidos = 0 (0% de perda)',
        cue: 'A linha inicia com o IP do próprio Gateway Padrão seguido de bytes, tempo em ms e TTL.',
      },
      abnormal: {
        label: 'Tempo esgotado ou host de destino inacessível',
        output:
          'Disparando 10.20.4.1 com 32 bytes de dados:\nEsgotado o tempo limite do pedido.\nResposta de 10.20.4.85: Host de destino inacessível.',
        cue: 'Tempo esgotado ou resposta vinda do próprio IP do computador (10.20.4.85) indicando destino inacessível confirmam que o pacote não chegou ao roteador.',
      },
      tip: 'Pegadinha comum: “Resposta de <IP-do-seu-PC>: Host de destino inacessível” NÃO é uma resposta válida do gateway — é o próprio Windows informando que não encontrou o roteador na LAN. Como alguns firewalls bloqueiam ICMP por segurança, a falta de ping ainda será cruzada com o acesso web interno.',
    },
  },

  'rede.comparar': {
    learn: {
      purpose:
        'Distingue bloqueio intencional de ping (ICMP) no roteador corporativo de uma queda real da comunicação na rede interna.',
      eliminates:
        'Quando o sistema ou portal interno carrega atualizado após Ctrl + F5, elimina interrupção da rede local e comprova que apenas o protocolo ICMP está filtrado.',
      riskIfSkipped:
        'Tratar qualquer ping sem retorno como rede fora do ar gera falsos escalonamentos de infraestrutura em ambientes que bloqueiam ICMP no gateway por política de segurança.',
      beginnerTip:
        'Use sempre Ctrl + F5 para forçar o navegador a buscar a página de verdade no servidor. Sem isso, uma cópia salva em cache pode aparecer na tela mesmo com a rede totalmente caída.',
      beginnerTerms: ['ICMP', 'LAN', 'Gateway'],
    },
    example: {
      normal: {
        label: 'Tráfego web interno ativo (apenas ICMP filtrado)',
        output:
          'cmd:        ping 10.20.4.1  →  Esgotado o tempo limite do pedido.\nNavegador:  https://intranet.empresa.local (Ctrl+F5)  →  Página abre atualizada',
        cue: 'O portal interno responde normalmente após recarregamento forçado, mostrando que a LAN e o roteamento web estão funcionais.',
      },
      abnormal: {
        label: 'Sem ping e sem acesso a sistemas internos',
        output:
          'cmd:        ping 10.20.4.1  →  Esgotado o tempo limite do pedido.\nNavegador:  ERR_CONNECTION_TIMED_OUT / Não é possível acessar esse site',
        cue: 'Tanto o ICMP quanto o acesso HTTP/HTTPS interno falham, confirmando perda real de comunicação com a rede local.',
      },
      tip: 'Muitos roteadores e firewalls corporativos descartam pacotes ICMP de propósito para reduzir exposição na rede, mantendo portas web (80/443) liberadas. Testar uma página interna com Ctrl + F5 evita falsos alarmes de rede parada.',
    },
  },

  'rede.externo': {
    learn: {
      purpose:
        'Comprova se a máquina consegue alcançar um destino na internet pública usando um endereço IP numérico direto, sem depender do DNS.',
      eliminates:
        'Obter resposta de 8.8.8.8 (ou outro IP externo liberado) elimina queda do link de internet e falha de NAT, isolando qualquer problema restante em resolução de nomes (DNS) ou proxy/navegador.',
      riskIfSkipped:
        'Sem o teste por IP numérico, fica difícil separar falta de saída de internet de uma simples falha de DNS, levando a chamados desnecessários para a operadora.',
      beginnerTip:
        'Pingar um número IP pula a tradução de nomes (DNS). Se o número responde mas os sites digitados por nome não abrem, a internet está viva e o gargalo está no DNS ou no proxy.',
      beginnerTerms: ['IP (Endereço IP)', 'DNS', 'NAT'],
    },
    example: {
      normal: {
        label: 'Conectividade externa confirmada por IP',
        output:
          'Disparando 8.8.8.8 com 32 bytes de dados:\nResposta de 8.8.8.8: bytes=32 tempo=14ms TTL=117\nPacotes: Enviados = 4, Recebidos = 4, Perdidos = 0 (0% de perda)',
        cue: 'O destino público retorna respostas com tempo em ms e TTL, provando saída de internet funcional até fora da empresa.',
      },
      abnormal: {
        label: 'Sem resposta do IP externo',
        output:
          'Disparando 8.8.8.8 com 32 bytes de dados:\nEsgotado o tempo limite do pedido.\nPacotes: Enviados = 4, Recebidos = 0, Perdidos = 4 (100% de perda)',
        cue: 'Nenhum dos 4 pacotes retornou, sugerindo queda do link externo, rota/NAT ausente ou bloqueio de ICMP de saída pelo firewall.',
      },
      tip: 'Receber resposta de 8.8.8.8 comprova que a internet sai da empresa direitinho, mesmo que sites pelo nome ainda falhem. Caso os 4 pacotes esgotem o tempo, vale ainda testar navegação em aba anônima porque firewalls corporativos com proxy frequentemente bloqueiam ping externo.',
    },
  },

  'rede.web': {
    learn: {
      purpose:
        'Valida a navegação HTTPS externa em uma sessão limpa do navegador, verificando se o tráfego web atravessa proxy e firewall mesmo quando ICMP externo está bloqueado.',
      eliminates:
        'Abrir dois sites externos distintos na aba anônima elimina queda de internet e falha de proxy, restringindo a queixa a extensões, cache corrompido ou queda de um portal isolado.',
      riskIfSkipped:
        'Declarar falta geral de internet só porque o ping externo foi bloqueado pelo firewall — ou porque um único site falhou na aba normal — gera diagnósticos incorretos.',
      beginnerTip:
        'Sempre teste dois sites públicos diferentes na janela anônima (Ctrl + Shift + N). Se apenas o portal de trabalho falhar enquanto os outros abrem rápido, o link de internet está normal.',
      beginnerTerms: ['Proxy', 'DNS'],
    },
    example: {
      normal: {
        label: 'Navegação web funcional em aba anônima',
        output:
          'Edge/Chrome (Ctrl + Shift + N):\n  https://www.google.com     → Carrega normalmente\n  https://www.microsoft.com  → Carrega normalmente',
        cue: 'Dois destinos externos independentes carregam sem erro, comprovando que proxy, DNS e saída HTTPS estão operacionais.',
      },
      abnormal: {
        label: 'Nenhum site externo abre na aba anônima',
        output:
          'Edge/Chrome (Ctrl + Shift + N):\n  ERR_PROXY_CONNECTION_FAILED / ERR_NAME_NOT_RESOLVED / ERR_CONNECTION_TIMED_OUT',
        cue: 'A navegação externa falha mesmo sem cache nem extensões, apontando para proxy incorreto, DNS quebrado ou bloqueio/queda de saída.',
      },
      tip: 'Registre o código exato mostrado pelo navegador (como ERR_PROXY_CONNECTION_FAILED, ERR_NAME_NOT_RESOLVED ou ERR_CONNECTION_TIMED_OUT): ele diferencia rapidamente erro de proxy, falha de DNS e ausência de saída externa.',
    },
  },

  'rede.dns': {
    learn: {
      purpose:
        'Testa diretamente se o servidor DNS configurado na estação traduz nomes de domínio para endereços IP.',
      eliminates:
        'Receber endereços IP no bloco final do nslookup elimina falha de resolução de nomes e direciona a investigação para proxy, firewall, porta TCP ou comportamento do navegador.',
      riskIfSkipped:
        'Limpar cache do navegador ou reinstalar aplicativos quando o servidor DNS não responde (timed out) ou retorna SERVFAIL não restabelece nenhum acesso por nome.',
      beginnerTip:
        'Passe apenas o nome do domínio no nslookup (ex.: google.com), sem https:// nem barras. As duas primeiras linhas identificam apenas o seu servidor DNS; a resposta real do site aparece no bloco inferior.',
      beginnerTerms: ['DNS', 'FQDN', 'IP (Endereço IP)'],
    },
    example: {
      normal: {
        label: 'Nome traduzido para endereço IP',
        output:
          'Servidor:  dns-interno.empresa.local\nAddress:   10.20.1.10\n\nNão é resposta de autorização:\nNome:      google.com\nAddresses: 142.250.219.14',
        cue: 'O bloco inferior (“Nome / Addresses”) exibe o domínio consultado acompanhado de um ou mais endereços IP.',
      },
      abnormal: {
        label: 'Servidor DNS sem resposta ou erro de resolução',
        output:
          'Servidor:  UnKnown\nAddress:   10.20.1.10\n\nDNS request timed out.\n    timeout was 2 seconds.\n*** Tempo limite da solicitação esgotado (ou SERVFAIL / Non-existent domain)',
        cue: 'O bloco final não retorna IP, apresentando tempo esgotado, SERVFAIL ou domínio não encontrado.',
      },
      tip: 'O pulo do gato no nslookup é ignorar o primeiro bloco (que só identifica quem é o servidor DNS consultado) e olhar o bloco de baixo em “Nome / Addresses”. O aviso “Não é resposta de autorização” é completamente normal e não representa erro.',
    },
  },

  'impressora.start': {
    learn: {
      purpose:
        'Confirma o estado físico e operacional da impressora no próprio painel antes de mexer em filas, portas ou drivers no computador.',
      eliminates:
        'Painel em “Pronta” (ou espera saudável, sem LED de alerta) descarta equipamento desligado, falta de papel, atolamento, tampa aberta e toner/consumível esgotado.',
      riskIfSkipped:
        'Reiniciar o Spooler ou reinstalar drivers no Windows enquanto há uma folha presa na bandeja traseira ou uma tampa mal fechada não destrava a impressão.',
      beginnerTip:
        'Confirme a etiqueta de identificação física da impressora para ter certeza de que está olhando o equipamento correto do setor e toque no visor para tirá-la da economia de energia antes de ler o status.',
    },
    example: {
      normal: {
        label: 'Painel pronto e sem alertas',
        output:
          'Visor: Pronta / Ready (ou Modo de espera)\nLEDs:  Luz verde/azul estável · Sem avisos de bandeja, tampa ou toner',
        cue: 'O hardware está energizado e apto a receber trabalhos sem nenhum bloqueio mecânico ou de insumo.',
      },
      abnormal: {
        label: 'Desligada ou exibindo bloqueio no painel',
        output:
          'Visor: “Sem papel na bandeja 1”, “Atolamento de papel” ou “Tampa aberta”\nLEDs:  Luz âmbar/vermelha piscando (ou painel totalmente apagado)',
        cue: 'O próprio equipamento paralisou a fila aguardando intervenção física local antes de imprimir qualquer página.',
      },
      tip: 'Em multifuncionais corporativas, uma bandeja encaixada poucos milímetros fora do trilho ou o reservatório de resíduos de toner cheio podem segurar silenciosamente toda a fila de rede no Windows.',
    },
  },

  'impressora.instalada': {
    learn: {
      purpose:
        'Verifica se a fila correspondente à impressora física desejada está realmente instalada ou mapeada no perfil atual do Windows.',
      eliminates:
        'Confirmar a presença do modelo correto na lista elimina o envio equivocado para impressoras virtuais (Print to PDF, OneNote, Fax) e ausência de mapeamento no perfil do usuário.',
      riskIfSkipped:
        'Investigar rede ou Spooler quando o usuário estava enviando documentos para “Microsoft Print to PDF” faz o atendimento perder tempo em um problema inexistente.',
      beginnerTip:
        '“Microsoft Print to PDF”, “OneNote” e “Fax” são filas virtuais nativas do Windows e nunca imprimem em papel. Procure pelo nome exato do equipamento ou da fila corporativa do setor.',
      beginnerTerms: ['Driver', 'Spooler'],
    },
    example: {
      normal: {
        label: 'Impressora física presente na lista',
        output:
          'Impressoras e scanners:\n  HP LaserJet Financeiro (Padrão)\n  Microsoft Print to PDF',
        cue: 'O equipamento físico do setor consta instalado no perfil do usuário e disponível para seleção.',
      },
      abnormal: {
        label: 'Apenas filas virtuais ou impressora ausente',
        output:
          'Impressoras e scanners:\n  Microsoft Print to PDF (Padrão)\n  OneNote (Desktop)\n  Fax',
        cue: 'A impressora correta não aparece na lista deste usuário, indicando necessidade de instalação ou mapeamento de fila.',
      },
      tip: 'Em trocas de computador ou perfis novos, é frequente o Windows definir “Microsoft Print to PDF” como padrão até que a impressora do setor seja mapeada manualmente ou aplicada por GPO.',
    },
  },

  'impressora.online': {
    learn: {
      purpose:
        'Verifica se o Windows colocou a fila lógica em estado “Offline” ou “Pausada”, segurando os documentos no computador mesmo com a impressora ligada.',
      eliminates:
        'Fila em estado Pronta/Ociosa sem marcações de bloqueio elimina pausa acidental e modo offline lógico, avançando para checagem de documento travado na fila.',
      riskIfSkipped:
        'Reenviar o documento várias vezes ou reinstalar a impressora com “Usar impressora offline” ticado apenas acumula mais trabalhos presos sem imprimir nada.',
      beginnerTip:
        'Executar control printers em Windows + R abre o painel clássico onde o status da fila e as caixas “Usar impressora offline” e “Pausar impressão” ficam imediatamente visíveis no menu Impressora.',
      beginnerTerms: ['Spooler'],
    },
    example: {
      normal: {
        label: 'Fila pronta e ativa',
        output:
          'Fila: HP LaserJet Financeiro\nMenu Impressora:\n  [ ] Pausar impressão\n  [ ] Usar impressora offline',
        cue: 'A barra de título não exibe Offline nem Pausada, e nenhuma opção de retenção está marcada no menu Impressora.',
      },
      abnormal: {
        label: 'Fila marcada como Offline ou Pausada',
        output:
          'Fila: HP LaserJet Financeiro - Offline\nMenu Impressora:\n  [✓] Usar impressora offline\n  [ ] Pausar impressão',
        cue: 'O título da janela ou o menu Impressora confirma que o Windows está retendo os trabalhos localmente sem enviá-los ao equipamento.',
      },
      tip: 'Quando a impressora perde comunicação por alguns segundos, o Windows pode acionar “Usar impressora offline” sozinho e não voltar ao normal mesmo depois que o equipamento retorna. Verifique sempre a barra de título e o menu Impressora.',
    },
  },

  'impressora.conexao': {
    learn: {
      purpose:
        'Define o tipo de ligação da impressora ao computador (cabo USB direto versus rede cabeada, Wi-Fi ou servidor de impressão) para escolher o procedimento correto de reconexão.',
      eliminates:
        'Separa falhas físicas de cabo/porta USB local de falhas de endereço IP, porta TCP/IP ou WSD, rede Wi-Fi e servidor compartilhado.',
      riskIfSkipped:
        'Procurar IP de uma impressora USB — ou trocar cabo USB inexistente de uma fila mapeada em servidor — leva o diagnóstico por um caminho sem saída.',
      beginnerTip:
        'Se não puder ver atrás do equipamento, abra Propriedades da impressora › aba Portas: portas “USB001” são locais; portas “IP_...”, “Standard TCP/IP”, “WSD-...” ou “\\\\servidor\\...” são de rede.',
      beginnerTerms: ['IP (Endereço IP)', 'LAN', 'Spooler'],
    },
    example: {
      normal: {
        label: 'Ligada por cabo USB direto',
        output:
          'Propriedades da impressora › Portas:\n  [✓] USB001   Porta de impressora virtual para USB\nFísico: cabo USB-B conectado direto ao computador',
        cue: 'A comunicação ocorre diretamente por cabo USB entre este computador e a impressora, sem depender de IP ou servidor.',
      },
      abnormal: {
        label: 'Ligada por rede, Wi-Fi ou servidor',
        output:
          'Propriedades da impressora › Portas:\n  [✓] IP_10.20.4.50   Standard TCP/IP Port\n  (ou WSD-... / \\\\srv-print01\\HP-Fin)',
        cue: 'Os trabalhos trafegam pela rede local ou por uma fila compartilhada, dependendo de conectividade de rede e porta IP/servidor.',
      },
      tip: 'Impressoras instaladas automaticamente pelo Windows costumam usar portas WSD, que frequentemente ficam “Offline” se o IP da impressora mudar no DHCP. Anotar exatamente a porta marcada na aba Portas agiliza a correção.',
    },
  },

  'impressora.fila': {
    learn: {
      purpose:
        'Identifica se existe um documento preso em “Erro” ou “Excluindo” no topo da fila do Spooler impedindo a passagem dos trabalhos seguintes.',
      eliminates:
        'Fila vazia ou documentos avançando normalmente eliminam travamento de trabalho no Spooler e direcionam o teste para a página de teste do Windows.',
      riskIfSkipped:
        'Pedir ao usuário para clicar em Imprimir repetidamente enquanto o primeiro arquivo está travado apenas empilha dezenas de cópias que sairão todas juntas quando a fila destravar.',
      beginnerTip:
        'A fila do Spooler obedece rigorosamente à ordem de chegada: olhe sempre a primeira linha do topo. Em filas compartilhadas, nunca cancele trabalhos de outros usuários nem reinicie o Spooler de um servidor sem autorização.',
      beginnerTerms: ['Spooler'],
    },
    example: {
      normal: {
        label: 'Fila limpa ou avançando normalmente',
        output:
          'Nome do Documento    Status        Tamanho          Enviado\nApresentacao.pdf     Imprimindo    6,4 MB / 18 MB   09:18\n(ou fila vazia sem itens parados)',
        cue: 'Não há documentos travados em erro; quando existe um arquivo grande, a coluna Tamanho continua crescendo normalmente.',
      },
      abnormal: {
        label: 'Primeiro documento preso bloqueando a fila',
        output:
          'Nome do Documento    Status              Enviado\nRelatorio_Mes.pdf    Erro - Imprimindo   09:12\nBoleto_04.pdf        Aguardando          09:15',
        cue: 'O trabalho mais antigo no topo está travado em “Erro - Imprimindo”, “Excluindo” ou congelado sem progresso há mais de 2 minutos.',
      },
      tip: 'Um PDF grande ainda transferindo páginas (com o valor da coluna Tamanho subindo) não é travamento. Ao tratar itens presos, cancele apenas o trabalho autorizado do usuário e preserve trabalhos de terceiros em impressoras compartilhadas.',
    },
  },

  'impressora.teste': {
    learn: {
      purpose:
        'Usa a página de teste nativa do Windows para separar problemas do subsistema de impressão (driver, porta e equipamento) de falhas dentro de um aplicativo específico.',
      eliminates:
        'Quando a página de teste sai completa e legível no papel, elimina problemas de hardware, cabo, rede, Spooler e driver — isolando o ajuste dentro do Word, navegador, leitor de PDF ou ERP.',
      riskIfSkipped:
        'Reinstalar Office ou mexer no ERP sem validar a página de teste faz o técnico atuar no aplicativo errado quando o defeito real está no driver ou na porta da impressora.',
      beginnerTip:
        'Clique apenas uma vez em “Imprimir página de teste” e aguarde alguns segundos para a impressora aquecer. Se a folha sair cheia de símbolos aleatórios, isso sinaliza driver incompatível, não sucesso.',
      beginnerTerms: ['Driver', 'Spooler'],
    },
    example: {
      normal: {
        label: 'Página de teste impressa corretamente',
        output:
          'Folha impressa: cabeçalho “Página de Teste de Impressora do Windows” legível\nFila de impressão: trabalho processado e concluído sem erros',
        cue: 'O Windows, o driver e o equipamento físico estão se comunicando perfeitamente de ponta a ponta.',
      },
      abnormal: {
        label: 'Página de teste falha ou sai ilegível',
        output:
          'Nenhuma folha impressa / alerta “Falha ao imprimir página de teste”\nou folhas saindo com caracteres estranhos / código PostScript bruto',
        cue: 'A falha ocorre no próprio subsistema de impressão do Windows, na porta de saída ou no driver instalado.',
      },
      tip: 'Quando a página de teste imprime bem mas apenas um PDF específico falha, vale testar a opção “Imprimir como imagem” no leitor de PDF e conferir se o tamanho de papel (A4 vs. Carta) e a impressora escolhida dentro do app estão corretos.',
    },
  },

  'lento.start': {
    learn: {
      purpose:
        'Separa um travamento contido em um único aplicativo (navegador, ERP, planilha) de uma lentidão generalizada que afeta todo o sistema operacional.',
      eliminates:
        'Se o Bloco de Notas e o Explorador de Arquivos respondem rápido durante a reclamação, elimina gargalo global de hardware/Windows e foca a solução apenas no software travado.',
      riskIfSkipped:
        'Vasculhar disco, memória e inicialização do Windows quando o culpado é apenas uma aba pesada ou um módulo travado de ERP desperdiça tempo sem resolver o problema.',
      beginnerTip:
        'Faça o teste abrindo o Bloco de Notas (Windows + R › notepad) e o Explorador (Windows + E) no exato momento em que o programa reclamado estiver engasgando para comparar a resposta lado a lado.',
    },
    example: {
      normal: {
        label: 'Windows ágil (travamento isolado em 1 app)',
        output:
          'Bloco de Notas (notepad): abre na hora e digita sem atraso\nExplorador (Win+E):      abre pastas imediatamente\nERP / Navegador:         congelado ou “(Não está respondendo)”',
        cue: 'O sistema operacional continua rápido; o congelamento pertence exclusivamente ao programa reclamado.',
      },
      abnormal: {
        label: 'Windows inteiro lento ou travando',
        output:
          'Bloco de Notas (notepad): leva vários segundos para abrir\nExplorador (Win+E):      demora para listar pastas e menu Iniciar engasga',
        cue: 'Até utilitários nativos muito leves sofrem atraso, caracterizando gargalo global do computador.',
      },
      tip: 'Se o usuário reclamar que “o computador está lento” mas apenas um sistema web demora para salvar formulários enquanto o resto do Windows voa, o gargalo costuma ser o aplicativo ou a latência de rede/servidor, não a estação.',
    },
  },

  'lento.inicio': {
    learn: {
      purpose:
        'Verifica se a lentidão ocorre somente durante a inicialização/login do Windows ou se permanece durante toda a rotina de trabalho.',
      eliminates:
        'Lentidão restrita aos primeiros minutos após ligar elimina sobrecarga contínua de uso e aponta para excesso de programas abrindo no startup (Teams, OneDrive, atualizadores) ou scripts de logon.',
      riskIfSkipped:
        'Suspeitar de defeito de hardware ou recomendar formatação em uma máquina que só sofre por 2 a 3 minutos no boot por abrir dezenas de aplicativos simultaneamente.',
      beginnerTip:
        'Se o computador acabou de ligar, espere 2 a 3 minutos completos antes de avaliar a fluidez geral: logo após a senha, antivírus, sincronização em nuvem e atualizadores disputam disco e CPU ao mesmo tempo.',
      beginnerTerms: ['SSD', 'RAM (Memória)'],
    },
    example: {
      normal: {
        label: 'Desempenho normaliza após o boot',
        output:
          '08:00 (login): desktop leva ~3 min carregando Teams, OneDrive e antivírus\n08:05 em diante: navegador, Office e pastas respondem normalmente',
        cue: 'A lentidão desaparece depois que os programas de inicialização terminam de carregar.',
      },
      abnormal: {
        label: 'Lentidão persiste mesmo após iniciado',
        output:
          '15 min após o login: alternar janelas continua arrastado,\nabrir pastas trava e comandos demoram segundos para responder',
        cue: 'O gargalo é contínuo durante o uso normal, exigindo análise de Disco, Memória e CPU no Gerenciador de Tarefas.',
      },
      tip: 'Verifique também o “Tempo de atividade” na aba Desempenho › CPU: por causa da Inicialização Rápida do Windows, usar “Desligar” preserva o estado do kernel, enquanto “Reiniciar” realmente recarrega o sistema limpo.',
    },
  },

  'lento.disco': {
    learn: {
      purpose:
        'Mede se a fila de leitura e gravação (I/O) da unidade de armazenamento está saturada perto de 100%, travando até ações básicas do Windows.',
      eliminates:
        'Atividade de disco baixa ou com picos rápidos elimina gargalo de armazenamento (HD mecânico saturado, Windows Update pesado ou C: lotado) e direciona a análise para RAM e CPU.',
      riskIfSkipped:
        'Fechar abas para liberar RAM ou culpar o processador quando um HD mecânico está cravado em 100% de atividade não resolve os congelamentos do menu Iniciar e dos programas.',
      beginnerTip:
        'A porcentagem na coluna “Disco” mede intensidade de leitura e gravação naquele segundo — não quanto espaço em GB está ocupado. Picos rápidos de 5 segundos ao abrir um software são normais.',
      beginnerTerms: ['SSD', 'SMART'],
    },
    example: {
      normal: {
        label: 'Atividade de disco sob controle',
        output:
          'Gerenciador de Tarefas › Processos\nCPU: 14%  |  Memória: 52%  |  Disco: 2% a 15% (picos breves ao abrir apps)',
        cue: 'O uso de disco cai rapidamente após abrir um programa, mantendo o sistema responsivo.',
      },
      abnormal: {
        label: 'Disco cravado em 90%–100% continuamente',
        output:
          'Gerenciador de Tarefas › Processos\nCPU: 14%  |  Memória: 52%  |  Disco: 100% (contínuo por > 1 min)\nTop processo: System / Windows Modules Installer Worker',
        cue: 'A fila de leitura/gravação permanece colada perto de 100% durante um minuto seguido enquanto o computador congela.',
      },
      tip: 'Na aba Desempenho › Disco 0, observe também se o equipamento usa HDD (disco mecânico) ou SSD, o “Tempo médio de resposta” e se a unidade C: não está quase sem espaço livre — poucos GB livres derrubam drasticamente o desempenho.',
    },
  },

  'lento.memoria': {
    learn: {
      purpose:
        'Verifica se a memória RAM está quase esgotada (acima de 90%), forçando paginação pesada em disco e lentidão ao alternar janelas.',
      eliminates:
        'Manter boa folga em “Disponível” descarta escassez de RAM e vazamento de memória em aplicativos, permitindo focar no uso de CPU.',
      riskIfSkipped:
        'Ignorar saturação de RAM faz o técnico investigar rede ou disco quando bastava identificar excesso de abas no navegador, Teams acumulando memória ou necessidade de reinício/upgrade.',
      beginnerTip:
        'Clique em Desempenho › Memória para ver o total instalado (ex.: 8 GB vs. 16 GB) e o campo “Disponível”. Em máquinas de 8 GB, sobrar menos de 500 MB já faz o Windows jogar dados para o disco.',
      beginnerTerms: ['RAM (Memória)'],
    },
    example: {
      normal: {
        label: 'Memória RAM com boa margem livre',
        output:
          'Desempenho › Memória (16,0 GB)\nEm uso (Compactada): 8,1 GB (51%)   |   Disponível: 7,9 GB',
        cue: 'Há gigabytes livres em “Disponível”, sem pressão de memória nem paginação excessiva em disco.',
      },
      abnormal: {
        label: 'Memória RAM saturada acima de 90%',
        output:
          'Desempenho › Memória (8,0 GB)\nEm uso (Compactada): 7,5 GB (94%)   |   Disponível: 420 MB\nProcessos topo: Chrome (3,8 GB) · Teams (1,2 GB)',
        cue: 'Resta quase nada de RAM disponível e poucos aplicativos (geralmente navegador e comunicação) consomem quase toda a memória física.',
      },
      tip: 'Quando restam menos de 500 MB livres em uma máquina de 8 GB, alternar janelas fica arrastado porque o Windows recorre ao disco como memória auxiliar. Aproveite para checar o “Tempo de atividade” na aba CPU para ver se o PC está há dias sem reiniciar.',
    },
  },

  'lento.cpu': {
    learn: {
      purpose:
        'Identifica se o processador está saturado perto de 100% por algum processo em loop ou travado em frequência muito baixa por superaquecimento ou energia.',
      eliminates:
        'CPU moderada com frequência normal (junto com Disco e RAM saudáveis) elimina saturação de recursos locais e aponta para throttling, driver, plano de energia ou serviço externo lento.',
      riskIfSkipped:
        'Deixar de conferir tanto o processo no topo quanto a linha “Velocidade (GHz)” oculta casos em que a ventoinha dispara ou a CPU trava abaixo de 0,80 GHz por proteção térmica ou carregador incompatível.',
      beginnerTip:
        'Ordene a aba Processos pela coluna “CPU” e observe durante 1 minuto inteiro para não confundir um pico momentâneo com travamento real. Depois dê uma olhada na velocidade em GHz na aba Desempenho › CPU.',
    },
    example: {
      normal: {
        label: 'Uso de CPU moderado e clock normal',
        output:
          'Desempenho › CPU\nUtilização: 19%   |   Velocidade: 2,60 GHz\nProcessos: nenhum processo preso no topo',
        cue: 'O processador mantém boa folga e opera em frequência saudável conforme a demanda.',
      },
      abnormal: {
        label: 'CPU presa perto de 100% ou clock travado baixo',
        output:
          'Desempenho › CPU\nUtilização: 99%   |   Velocidade: 0,79 GHz (travada baixa)\nou processo preso: Microsoft Edge (78%–95% CPU contínuo)',
        cue: 'Um processo consome quase todo o processador de forma contínua ou a frequência cai e trava abaixo de 0,80 GHz.',
      },
      tip: 'Além de anotar o processo no topo da coluna CPU, olhe sempre a linha “Velocidade” na aba Desempenho: processador travado abaixo de 0,80 GHz costuma indicar superaquecimento, saída de ar bloqueada ou carregador/modo de energia limitando o desempenho.',
    },
  },

  'login.start': {
    learn: {
      purpose:
        'Identifica na mensagem literal de erro se a conta já está bloqueada, desabilitada ou com senha expirada antes de fazer qualquer nova tentativa de acesso.',
      eliminates:
        'Se o aviso fala apenas em usuário/senha incorretos, elimina bloqueio explícito ou expiração; quando menciona bloqueio, desativação ou expiração, elimina testes de teclado e rede como causa principal.',
      riskIfSkipped:
        'Tentar digitar a senha “só mais uma vez” com a conta já bloqueada renova o tempo de bloqueio no Active Directory/Entra ID e pode disparar alertas de segurança.',
      beginnerTip:
        'Nunca peça ao usuário para informar ou mostrar a senha. Peça apenas para ler em voz alta o texto exato da mensagem de erro exibida na tela.',
      beginnerTerms: ['Active Directory (AD)', 'Entra ID'],
    },
    example: {
      normal: {
        label: 'Erro sem indicação de bloqueio ou expiração',
        output:
          '“O nome de usuário ou a senha está incorreto. Tente novamente.”',
        cue: 'O aviso não aponta bloqueio administrativo, desativação nem expiração, permitindo seguir para checagem de permissão, teclado e rede.',
      },
      abnormal: {
        label: 'Bloqueio, desativação ou expiração explícita',
        output:
          '“A conta referenciada está bloqueada no momento e pode não permitir logon.”\n“Sua senha expirou e precisa ser alterada.”\n“Sua conta foi desabilitada.”',
        cue: 'A própria mensagem já fecha o diagnóstico administrativo ou de política de senha, interrompendo novas tentativas.',
      },
      tip: 'Evite tentar a senha novamente quando o bloqueio aparecer: cada tentativa extra pode reiniciar o cronômetro de lockout. Se a conta voltar a bloquear minutos depois de desbloqueada, procure sessões antigas em celulares, Outlook ou mapeamentos com a senha anterior.',
    },
  },

  'login.permissao': {
    learn: {
      purpose:
        'Diferencia erro de autenticação (falha ao entrar na conta) de erro de autorização (login aceito, mas acesso negado em um módulo, relatório ou pasta específica).',
      eliminates:
        'Confirmar que o usuário já aparece autenticado no sistema descarta senha errada, teclado trocado e conta bloqueada.',
      riskIfSkipped:
        'Redefinir a senha de alguém que já logou no sistema nunca concede permissão em módulos restritos e ainda obriga o usuário a reconfigurar a senha em vários aplicativos.',
      beginnerTip:
        'Observe o topo ou canto da tela: se o nome ou e-mail do usuário já aparece logado e o erro só surge ao abrir uma função específica, a senha está correta e o que falta é perfil de acesso.',
      beginnerTerms: ['Active Directory (AD)', 'Entra ID'],
    },
    example: {
      normal: {
        label: 'Recusa ainda na tela de login',
        output:
          'Tela inicial de autenticação:\n  Credenciais rejeitadas antes de entrar no sistema',
        cue: 'A pessoa não chega a iniciar sessão, mantendo o foco em digitação, teclado, rede ou senha.',
      },
      abnormal: {
        label: 'Logado, mas sem permissão no recurso',
        output:
          'Barra superior: Logado como maria.silva@empresa.com\nAo abrir Financeiro › Relatórios:\n  “403 - Você não tem permissão para acessar este módulo”',
        cue: 'A autenticação foi concluída com sucesso; o bloqueio ocorre exclusivamente por falta de perfil ou grupo de segurança.',
      },
      tip: 'Ao encaminhar solicitação de permissão, registre o nome exato do módulo/tela e, se autorizado pelo processo interno, indique um colega da mesma função como perfil de referência para agilizar a aprovação do gestor.',
    },
  },

  'login.teclado': {
    learn: {
      purpose:
        'Confirma se a conta escolhida, o método de entrada (PIN vs. Senha) e a configuração do teclado (layout PTB2/ABNT2, Caps Lock e Num Lock) estão corretos.',
      eliminates:
        'Validar conta, método e layout de teclado elimina erros silenciosos de digitação provocados por símbolos trocados ou campo de entrada errado.',
      riskIfSkipped:
        'Bloquear a conta do usuário ou abrir redefinição de senha só porque o Windows trocou o teclado para inglês (ENG) ou selecionou o campo de PIN em vez da senha de rede.',
      beginnerTip:
        'O atalho Windows + Barra de Espaço muda o layout do teclado sem avisar. Confira o indicador no canto inferior direito (PTB / PTB2) e clique em “Opções de entrada” para diferenciar o ícone de chave (Senha) do teclado numérico (PIN).',
    },
    example: {
      normal: {
        label: 'Conta, método e teclado corretos',
        output:
          'Conta selecionada:  maria.silva (ou conta corporativa correta)\nOpções de entrada:  [Senha] (ícone de chave) conforme o esperado\nTeclado:            PTB2 (ABNT2) · Caps Lock desligado · Num Lock conferido',
        cue: 'As teclas pressionadas produzem exatamente os caracteres esperados no método de autenticação correto.',
      },
      abnormal: {
        label: 'Layout trocado, Caps Lock ativo ou método errado',
        output:
          'Canto da tela de login:  ENG (Inglês) em vez de PTB2 (ABNT2)\nOpções de entrada:       [PIN] selecionado em vez de [Senha]\nTeclado:                 LED de Caps Lock aceso',
        cue: 'No layout ENG símbolos como @, /, ? e ç mudam de lugar; Caps Lock inverte maiúsculas e o campo de PIN rejeita senhas comuns.',
      },
      tip: 'Em notebooks compactos, verifique também se o Num Lock não alterou teclas de letras para números. Nunca peça para o usuário digitar a senha em texto aberto em outro campo — se precisar conferir o que foi digitado, deixe apenas o próprio usuário usar o botão de visualização (ícone de olho) longe de terceiros.',
    },
  },

  'login.conexao': {
    learn: {
      purpose:
        'Verifica se o computador tem conexão ativa com a rede corporativa (ou VPN) e se a data e o relógio estão sincronizados corretamente.',
      eliminates:
        'Rede corporativa conectada e relógio exato descartam senha nova não sincronizada com o cache offline do Windows e falhas de autenticação Kerberos/MFA por desvio de horário.',
      riskIfSkipped:
        'Trocar a senha de um notebook offline em home office impede o login com a senha nova, porque o Windows sem rede corporativa só valida a senha antiga guardada em cache.',
      beginnerTip:
        'Uma diferença superior a 5 minutos no relógio ou fuso horário errado quebra o logon em domínio (Active Directory) e invalida códigos temporários de aplicativos autenticadores (MFA).',
      beginnerTerms: ['Active Directory (AD)', 'Entra ID', 'VPN'],
    },
    example: {
      normal: {
        label: 'Rede ativa e relógio sincronizado',
        output:
          'Tela de login (canto inferior direito):\n  Ícone de rede: Corp-WiFi / Ethernet conectado\n  Data e hora:   14:35 · 15/12/2026 (alinhado com horário oficial)',
        cue: 'O computador alcança os serviços de autenticação e está dentro da tolerância de horário de segurança.',
      },
      abnormal: {
        label: 'Sem rede corporativa ou relógio desajustado',
        output:
          'Tela de login (canto inferior direito):\n  Ícone de rede: Globo “Sem acesso à internet” / fora da VPN\n  Data e hora:   10:12 · 01/01/2021 (desvio > 5 min ou fuso errado)',
        cue: 'Sem rede corporativa uma senha recém-trocada não sincroniza; com relógio incorreto, domínio e códigos MFA falham.',
      },
      tip: 'Se o usuário alterou a senha no celular ou webmail enquanto o notebook estava fora da empresa, o Windows exigirá primeiro a senha antiga em cache para abrir a sessão e conectar a VPN (ou o notebook precisará ser conectado na rede corporativa).',
    },
  },

  'email.start': {
    learn: {
      purpose:
        'Compara o funcionamento da conta diretamente no servidor (via webmail no navegador) com o comportamento do Outlook instalado no computador.',
      eliminates:
        'Se envio e recebimento funcionam no webmail, descarta problemas na conta, licença, cota e servidor de correio — concentrando todo o reparo no cliente Outlook local.',
      riskIfSkipped:
        'Recriar perfil do Outlook ou reparar o Office quando a mesma falha acontece no webmail desperdiça tempo sem corrigir bloqueios no servidor ou na caixa postal.',
      beginnerTip:
        'O webmail conversa direto com o servidor de e-mail e serve como prova real em menos de um minuto. Peça sempre para o próprio usuário digitar a senha ao abrir o webmail.',
    },
    example: {
      normal: {
        label: 'Webmail funciona (falha só no Outlook local)',
        output:
          'Outlook no PC:    Caixa de Entrada parada desde ontem às 16h\nWebmail (Chrome): E-mails novos de hoje já estão todos lá e envio funciona',
        cue: 'A conta e o servidor de e-mail estão saudáveis; o defeito está restrito ao aplicativo Outlook ou perfil local.',
      },
      abnormal: {
        label: 'Mesma falha ocorre também no webmail',
        output:
          'Outlook no PC:    E-mail não chegou / erro ao enviar\nWebmail (Chrome): Mensagem também não aparece ou falha igual no envio',
        cue: 'O sintoma reproduz diretamente no servidor, apontando para cota de caixa, regras, antispam ou entrega.',
      },
      tip: 'A comparação com o webmail é o atalho mais rápido no suporte de e-mail: se as mensagens novas já estão no navegador, não há problema na conta nem no servidor. Em ambientes sem webmail disponível, a investigação segue direto no cliente local.',
    },
  },

  'email.cliente': {
    learn: {
      purpose:
        'Verifica se o Outlook consegue inicializar e carregar as pastas ou se trava na abertura, fecha sozinho ou exibe erro antes de abrir.',
      eliminates:
        'Um Outlook que abre e mostra as pastas elimina corrupção severa de inicialização/complemento e foca na barra de status inferior (Offline, Desconectado ou Senha necessária).',
      riskIfSkipped:
        'Reinstalar o Microsoft 365 inteiro por causa do modo “Trabalhar Offline” ativado — ou tentar procurar o botão de sincronização quando o Outlook nem sai da tela “Carregando perfil”.',
      beginnerTip:
        'Assim que a janela principal abrir, olhe imediatamente a faixa estreita no canto inferior direito do Outlook. Ela informa em uma frase se o cliente está Conectado, Desconectado, Trabalhando Offline ou pedindo senha.',
    },
    example: {
      normal: {
        label: 'Outlook abre e exibe as pastas',
        output:
          'Pastas carregadas (Caixa de Entrada, Itens Enviados)\nRodapé direito: “Trabalhando Offline” / “Senha necessária” / “Desconectado”',
        cue: 'O aplicativo inicializa normalmente, permitindo corrigir modo offline, reautenticação ou sincronização da conta.',
      },
      abnormal: {
        label: 'Outlook trava carregando ou falha ao abrir',
        output:
          'Splash screen travada em “Carregando perfil...”\nou erro: “Não é possível iniciar o Microsoft Outlook / Não é possível abrir o conjunto de pastas”',
        cue: 'O cliente não consegue abrir a interface, exigindo diagnóstico em Modo de Segurança (outlook.exe /safe), reparo do arquivo de dados ou novo perfil.',
      },
      tip: 'Mesmo com todas as pastas visíveis na tela, se a faixa do canto inferior direito mostrar “Trabalhando Offline” ou “Senha necessária”, o Outlook não enviará nem baixará mensagens novas. Observe também se o usuário utiliza o Outlook Clássico ou o Novo Outlook.',
    },
  },

  'email.cota': {
    learn: {
      purpose:
        'Confirma se a caixa postal do próprio usuário atingiu o limite de armazenamento (cota) imposto pelo servidor de e-mail.',
      eliminates:
        'Espaço livre confirmado descarta bloqueio por armazenamento cheio e leva a separar falhas de envio e recebimento por anexo, destinatário, spam ou regras.',
      riskIfSkipped:
        'Investigar problemas de rede, antispam ou Outlook enquanto a caixa atingiu 100% da cota atrasa a limpeza/arquivamento necessária para destravar envios e recebimentos.',
      beginnerTip:
        'Leia com calma o texto do aviso de retorno (NDR): confirme se a caixa lotada é a do próprio usuário ou a do destinatário. Quando a caixa cheia é a de quem receberia o e-mail, a conta local está saudável.',
    },
    example: {
      normal: {
        label: 'Caixa com espaço disponível',
        output:
          'Armazenamento da caixa de correio: 16,2 GB de 50 GB usados (32%)\nSem banners de alerta nem NDR de cota na conta',
        cue: 'Há margem de armazenamento livre; a falha de envio ou recebimento tem outra causa.',
      },
      abnormal: {
        label: 'Caixa cheia ou cota excedida',
        output:
          'Banner no topo: “Sua caixa de correio está cheia (49,8 GB de 50 GB)”\nRetorno (NDR):  552 5.2.2 Mailbox full / Quota exceeded',
        cue: 'O servidor atingiu o teto da própria conta, bloqueando primeiro novos envios e depois devolvendo mensagens recebidas.',
      },
      tip: 'Apenas mover mensagens para Itens Excluídos não libera cota imediatamente — é preciso esvaziar a lixeira (e, em alguns servidores, a pasta de Itens Recuperáveis) sempre com ciência e confirmação do usuário sobre o que pode ser excluído ou arquivado.',
    },
  },

  'email.envio': {
    learn: {
      purpose:
        'Distingue se a falha está na saída de mensagens (preso na Caixa de Saída ou devolvido) ou na entrada (mensagens esperadas que não chegam à Caixa de Entrada).',
      eliminates:
        'Separa causas de envio (anexo acima do limite, endereço errado, bloqueio SMTP) de causas de recebimento (Lixo Eletrônico, regras automáticas, remetente bloqueado ou quarentena).',
      riskIfSkipped:
        'Procurar regras na Caixa de Entrada e Lixo Eletrônico quando o problema real é um anexo de 35 MB travando a Caixa de Saída consome o atendimento no lugar errado.',
      beginnerTip:
        'Peça para conferir se houve algum e-mail automático de erro (NDR / Undeliverable). O código numérico de 3 dígitos dentro dele (como 550 5.1.1 ou 552) revela o motivo exato da recusa.',
    },
    example: {
      normal: {
        label: 'Falha ao enviar e-mails',
        output:
          'Caixa de Saída: mensagem retida com anexo de 30 MB\nou retorno (NDR): “550 5.1.1 Recipient not found / 552 Message too large”',
        cue: 'As mensagens disparadas pelo usuário não completam a entrega, ficando presas na saída ou retornando com código de erro.',
      },
      abnormal: {
        label: 'Falha ao receber e-mails',
        output:
          'Envio de teste sai normalmente para Itens Enviados,\nmas mensagens enviadas por colegas, clientes ou sistemas não chegam na Caixa de Entrada',
        cue: 'A saída funciona, mas mensagens direcionadas à conta não aparecem na caixa principal.',
      },
      tip: 'Em falhas de recebimento, pergunte se sumiram todos os e-mails ou apenas de um remetente/sistema específico: bloqueio pontual costuma ser regra de movimentação automática, Lixo Eletrônico, aba “Outros” ou quarentena antispam.',
    },
  },

  'sistema.start': {
    learn: {
      purpose:
        'Verifica se o erro no sistema ocorre apenas neste computador ou simultaneamente em outra estação do setor, definindo se o incidente é local ou coletivo.',
      eliminates:
        'Quando o sistema abre normalmente na máquina do colega, descarta queda geral do servidor; quando o mesmo erro aparece em duas ou mais estações, elimina falha local do PC do usuário.',
      riskIfSkipped:
        'Limpar cache, trocar navegador ou reiniciar o computador de um usuário enquanto o servidor da aplicação está fora do ar atrasa o escalonamento de um incidente coletivo.',
      beginnerTip:
        'Peça ao colega para abrir exatamente a mesma tela ou endereço na própria máquina com a própria conta. Erros idênticos como HTTP 500, 502 ou 503 em dois computadores ao mesmo tempo apontam direto para o serviço.',
    },
    example: {
      normal: {
        label: 'Sistema funciona normalmente no colega',
        output:
          'PC do colega:  https://erp.empresa.local → Abre e opera sem erro\nPC do usuário: Tela branca / erro de carregamento / travamento',
        cue: 'O servidor está no ar para o setor; o problema está isolado neste computador, navegador ou perfil.',
      },
      abnormal: {
        label: 'Mesmo erro reproduzido em outro computador',
        output:
          'PC do usuário: HTTP 503 Service Unavailable (ou “Serviço indisponível”)\nPC do colega:  HTTP 503 Service Unavailable na mesma tela e horário',
        cue: 'A falha afeta múltiplos usuários simultaneamente, indicando indisponibilidade do servidor da aplicação, banco ou rede do serviço.',
      },
      tip: 'Ao confirmar indisponibilidade coletiva, registre horário exato, URL ou nome do aplicativo, código HTTP (500, 502, 503, 504) e pelo menos dois logins/estações afetados para agilizar o acionamento da equipe de Sistemas.',
    },
  },

  'sistema.tipo': {
    learn: {
      purpose:
        'Identifica se a aplicação roda dentro de um navegador web ou como aplicativo desktop instalado localmente no Windows.',
      eliminates:
        'Separa a investigação de navegador (aba anônima, cache, cookies, extensões, certificado) da investigação de programa local (processo travado, janela oculta, serviço ou instalação corrompida).',
      riskIfSkipped:
        'Tentar limpar cache do Chrome para um executável local — ou procurar serviço do Windows para um sistema web que apenas usa um atalho na Área de Trabalho — gera passos sem efeito.',
      beginnerTip:
        'Muitos atalhos na Área de Trabalho com o logotipo da empresa abrem na verdade uma página no Edge ou Chrome (às vezes em modo janela limpa/PWA). Clique com o botão direito › Propriedades para confirmar se o destino é uma URL ou um .exe próprio.',
    },
    example: {
      normal: {
        label: 'Sistema web (no navegador)',
        output:
          'Abre dentro do Edge, Chrome ou Firefox\nEndereço: https://portal.empresa.local\nAtalho: aponta para URL ou msedge.exe --app=https://...',
        cue: 'A interface depende do navegador, de cookies/cache, de DNS e da conexão HTTPS.',
      },
      abnormal: {
        label: 'Programa desktop instalado no Windows',
        output:
          'Abre janela própria independente de navegador\nGerenciador de Tarefas: cliente_erp.exe\nAtalho: destino C:\\Program Files\\ERP\\cliente_erp.exe',
        cue: 'Trata-se de executável local, sujeito a processos presos em segundo plano, dependências locais ou serviços parados.',
      },
      tip: 'Se um aplicativo desktop “não abre nada” ao clicar no ícone, vale olhar o Gerenciador de Tarefas › Detalhes para ver se já existe uma instância antiga travada em segundo plano impedindo uma nova abertura.',
    },
  },

  'sistema.outro': {
    learn: {
      purpose:
        'Testa o endereço oficial do sistema sem cache antigo, cookies corrompidos ou extensões usando aba anônima ou um segundo navegador.',
      eliminates:
        'Abrir limpo na aba anônima ou em outro navegador elimina queda do servidor, bloqueio de rede, falha de DNS e proxy — provando que a falha está no perfil do primeiro navegador.',
      riskIfSkipped:
        'Acionar a equipe de rede ou desenvolvimento quando o único culpado é um cookie vencido ou extensão bloqueadora no Chrome habitual do usuário.',
      beginnerTip:
        'Digite ou cole apenas o endereço principal oficial do sistema, sem copiar links gigantes de sessões antigas salvos nos favoritos. Se surgir aviso vermelho de certificado HTTPS inválido, pare e não clique em ignorar.',
      beginnerTerms: ['Proxy', 'DNS'],
    },
    example: {
      normal: {
        label: 'Abre limpo na aba anônima ou outro navegador',
        output:
          'Chrome (aba normal):            Tela branca / erro 400 / loop de login\nChrome (Ctrl+Shift+N) ou Edge:  Sistema abre normalmente',
        cue: 'Servidor e rede estão saudáveis; o problema reside em cache antigo, cookie expirado ou extensão no navegador principal.',
      },
      abnormal: {
        label: 'Mesmo erro na aba anônima e no outro navegador',
        output:
          'Chrome (Ctrl+Shift+N): ERR_CONNECTION_REFUSED / ERR_CERT_DATE_INVALID\nMicrosoft Edge:        Mesmo erro ao acessar o link oficial',
        cue: 'O erro independe do perfil do navegador, apontando para proxy, certificado, bloqueio de rede ou erro no servidor.',
      },
      tip: 'Quando o sistema abre limpo na aba anônima, limpar apenas os cookies e dados daquele site específico costuma resolver sem apagar senhas e sessões de outros sistemas. Nunca ignore alertas vermelhos de certificado HTTPS inseguro.',
    },
  },

  'pasta.start': {
    learn: {
      purpose:
        'Diferencia um erro explícito de permissão (“Acesso negado”) de uma falha de alcançabilidade na rede ou mapeamento quebrado (“Caminho de rede não encontrado / 0x80070035”).',
      eliminates:
        '“Acesso negado” elimina falhas de rede, VPN e DNS (o servidor respondeu e barrou a conta); já 0x80070035 elimina falta de permissão na pasta e aponta para conectividade, VPN ou nome do servidor.',
      riskIfSkipped:
        'Solicitar liberação de permissão ao gestor quando a máquina nem alcança o servidor (0x80070035) — ou abrir chamado de rede quando o erro é permissão — gera retrabalho entre filas.',
      beginnerTip:
        'Leia a frase inteira da caixa de erro e anote qualquer código hexadecimal. O código 0x80070035 quase sempre indica VPN desconectada, Wi-Fi errado ou servidor inalcançável, nunca falta de permissão.',
      beginnerTerms: ['SMB', 'Active Directory (AD)'],
    },
    example: {
      normal: {
        label: 'Erro de caminho, rede ou mapeamento (0x80070035)',
        output:
          '“O Windows não pode acessar \\\\srv-arq\\Financeiro\nCódigo do erro: 0x80070035 — O caminho da rede não foi encontrado.”\n(ou unidade Z: exibida com X vermelho)',
        cue: 'O computador não conseguiu localizar ou alcançar o servidor na rede corporativa.',
      },
      abnormal: {
        label: 'Bloqueio explícito de permissão',
        output:
          '“\\\\srv-arq\\Financeiro não está acessível.\nVocê não tem permissão para acessar este recurso. Acesso negado.”',
        cue: 'A estação chegou até o servidor SMB normalmente, mas o servidor recusou a credencial ou o perfil de acesso do usuário.',
      },
      tip: 'Repare na diferença prática entre as mensagens: “Acesso negado” prova que a rede funcionou e o bloqueio é de permissão/credencial; 0x80070035 indica que o computador nem encontrou o servidor. Se o usuário entrou em um grupo do AD há poucos minutos, um novo logon costuma ser necessário para atualizar as permissões.',
    },
  },

  'pasta.rede': {
    learn: {
      purpose:
        'Confirma se o computador está na rede interna corporativa ou com o cliente de VPN oficial conectado para alcançar servidores de arquivos SMB.',
      eliminates:
        'Confirmar rede corporativa ou VPN ativa descarta o erro clássico de tentar abrir pastas internas estando no Wi-Fi de visitantes, rede doméstica sem VPN ou roteamento de celular.',
      riskIfSkipped:
        'Tentar remapear unidades de rede ou reiniciar o computador enquanto a VPN está desligada nunca fará a pasta interna abrir.',
      beginnerTip:
        'Navegar no Google ou usar e-mail em nuvem não prova acesso à rede interna. Pastas corporativas via SMB só ficam visíveis dentro da LAN corporativa ou atravessando o túnel VPN oficial.',
      beginnerTerms: ['VPN', 'SMB', 'LAN'],
    },
    example: {
      normal: {
        label: 'Na rede interna ou com VPN ativa',
        output:
          'Rede e Internet: Corp-WiFi / Ethernet corporativa conectada\n(ou em trabalho remoto: Cliente VPN oficial em estado “Conectado”)',
        cue: 'A estação possui rota direta para a rede interna onde está hospedado o servidor de arquivos.',
      },
      abnormal: {
        label: 'Rede externa / visitantes ou VPN desconectada',
        output:
          'Rede e Internet: Corp-Visitantes / Wi-Fi-Casa / Hotspot 4G\nCliente VPN:     Desconectado ou fechado na bandeja do sistema',
        cue: 'Mesmo com internet comum funcionando, não existe caminho de rede até os compartilhamentos SMB internos.',
      },
      tip: 'Em home office, o cliente de VPN frequentemente desconecta sozinho quando o notebook entra em suspensão ou oscila o Wi-Fi doméstico. Clique no ícone da VPN perto do relógio para conferir o status real antes de testar a pasta.',
    },
  },

  'pasta.atalho': {
    learn: {
      purpose:
        'Testa o acesso direto ao compartilhamento digitando o caminho UNC (\\\\servidor\\pasta), contornando unidades mapeadas antigas e atalhos da Área de Trabalho.',
      eliminates:
        'Se os arquivos abrem normalmente pelo caminho UNC direto, elimina falha de rede, VPN, DNS, serviço SMB e permissão — reduzindo a correção a refazer o mapeamento ou atalho.',
      riskIfSkipped:
        'Escalonar queda de servidor de arquivos quando apenas a letra Z: perdeu vínculo ou apontava para um servidor antigo que foi migrado.',
      beginnerTip:
        'O caminho UNC começa sempre com duas barras invertidas (\\\\), seguidas do nome do servidor e da pasta, sem https://. Pressione Windows + R, digite o endereço direto e tecle Enter.',
      beginnerTerms: ['SMB', 'DNS', 'FQDN'],
    },
    example: {
      normal: {
        label: 'Pasta abre normalmente pelo caminho direto',
        output:
          'Unidade Z: (Este Computador):        X vermelho / erro ao reconectar\nWindows + R › \\\\srv-arq\\Comercial:  Pasta abre na hora com os arquivos',
        cue: 'Rede, DNS e permissões estão perfeitos; apenas a letra mapeada ou o atalho antigo estava quebrado.',
      },
      abnormal: {
        label: 'Erro persiste também no caminho UNC',
        output:
          'Windows + R › \\\\srv-arq\\Comercial:\n  “O Windows não pode acessar \\\\srv-arq\\Comercial (0x80070035)”',
        cue: 'A indisponibilidade não é culpa do atalho, apontando para falha de resolução DNS, porta SMB bloqueada ou servidor fora.',
      },
      tip: 'Confira se não foram digitadas barras normais (//) no lugar de barras invertidas (\\\\). Abrir pelo caminho UNC direto já comprova acesso íntegro ao servidor; antes de remapear manualmente, verifique se a empresa aplica as letras de unidade via GPO.',
    },
  },

  'video.start': {
    learn: {
      purpose:
        'Testa de maneira independente se o monitor externo tem energia elétrica e se o painel de imagem funciona, sem depender do computador.',
      eliminates:
        'Exibir o menu interno (OSD) ou o aviso “Sem sinal” descarta falta de energia no monitor e defeito total do painel, focando a investigação no sinal vindo do PC.',
      riskIfSkipped:
        'Trocar cabos HDMI, adaptadores ou reiniciar o computador enquanto o monitor está fora da tomada ou com a fonte interna queimada não trará imagem.',
      beginnerTip:
        'O menu OSD (tela interna de brilho, idioma e entrada) é gerado pelo próprio monitor. Em telas embutidas de notebook não existe botão OSD externo, e a investigação segue pelo diagnóstico de energia e inicialização.',
    },
    example: {
      normal: {
        label: 'Monitor energizado com menu interno visível',
        output:
          'Botão Menu pressionado:\n  Exibe menu OSD (Brilho / Input / Idioma) ou caixa “Sem sinal / No Signal”\nLED do monitor: aceso (branco/azul ou âmbar em espera)',
        cue: 'A alimentação e o painel do monitor estão íntegros; falta apenas o sinal de vídeo chegar do computador.',
      },
      abnormal: {
        label: 'Tela totalmente preta sem menu nem LED',
        output:
          'Botão Menu / Power pressionado:\n  Nenhuma caixa aparece na tela e o LED de energia permanece apagado',
        cue: 'O monitor está sem energia elétrica ou apresenta falha física na fonte interna ou no painel.',
      },
      tip: 'Um LED âmbar ou laranja no monitor normalmente indica modo de espera (standby) aguardando sinal — isso já confirma energia presente. Só suspeite de falta de energia quando o LED estiver totalmente apagado e o botão Menu não responder.',
    },
  },

  'video.pc': {
    learn: {
      purpose:
        'Confirma se o computador ou notebook está realmente ligado e ativo antes de investigar cabos de vídeo, entradas do monitor ou projeção.',
      eliminates:
        'Sinais claros de atividade no computador (LED Power, ventoinha, resposta do Caps Lock ou outra tela acesa) eliminam a causa trivial de monitor em “Sem sinal” por PC desligado ou hibernando.',
      riskIfSkipped:
        'Substituir cabos e adaptadores de vídeo quando o gabinete estava desligado ou travado em suspensão profunda faz perder tempo em testes desnecessários.',
      beginnerTip:
        'Apertar Caps Lock no teclado e observar se a luzinha alterna ajuda a confirmar se o sistema responde. Não segure o botão Power por vários segundos sem necessidade para evitar perda de arquivos abertos.',
    },
    example: {
      normal: {
        label: 'Computador claramente ligado',
        output:
          'Gabinete/Notebook: LED Power aceso, ventoinha girando\nTeclado:           LED do Caps Lock acende e apaga ao pressionar\n(ou tela interna do notebook já exibe o Windows)',
        cue: 'A máquina está em funcionamento; a falta de imagem se restringe à conexão, entrada ou configuração de vídeo.',
      },
      abnormal: {
        label: 'Computador desligado ou sem atividade',
        output:
          'Gabinete/Notebook: nenhum LED aceso, sem som de ventoinha\nTeclado:           Caps Lock não reage',
        cue: 'Sem o computador ligado e respondendo, o monitor permanece corretamente em estado “Sem sinal”.',
      },
      tip: 'Em notebooks usados fechados sobre dock stations ou desktops embaixo da mesa, é comum o usuário achar que o PC está ligado apenas porque a luz do monitor ou do mouse USB está acesa.',
    },
  },

  'video.fonte': {
    learn: {
      purpose:
        'Verifica se a entrada de vídeo selecionada no monitor (Input/Source) corresponde exatamente à porta física onde o cabo está plugado.',
      eliminates:
        'Alinhar a entrada selecionada à porta física descarta o motivo mais comum de “No Signal” após trocar cabo, mudar de mesa ou conectar um adaptador novo.',
      riskIfSkipped:
        'Condenar cabo, dock ou placa de vídeo quando o monitor apenas estava procurando sinal em DisplayPort enquanto o cabo estava firme em HDMI 1.',
      beginnerTip:
        'Leia a etiqueta gravada atrás ou embaixo do monitor bem ao lado do conector usado. Muitos monitores corporativos não trocam de entrada automaticamente quando outro cabo é conectado.',
    },
    example: {
      normal: {
        label: 'Entrada do monitor coincide com a porta do cabo',
        output:
          'Traseira do monitor:  Cabo firme na porta HDMI 1\nMenu Input/Source:    HDMI 1 selecionado',
        cue: 'O monitor está buscando sinal exatamente no conector onde o cabo está conectado.',
      },
      abnormal: {
        label: 'Monitor selecionado em outra entrada',
        output:
          'Traseira do monitor:  Cabo ligado na porta HDMI 1\nMenu Input/Source:    Selecionado em DisplayPort → “No Signal”',
        cue: 'O cabo está ligado em uma porta, mas o monitor permanece escutando outra entrada sem sinal.',
      },
      tip: 'Quando usar adaptadores ou cabos mistos (ex.: USB-C para HDMI ou DisplayPort para HDMI), considere sempre o nome da porta física na traseira do monitor — e não o tipo de saída usada no notebook.',
    },
  },

  'video.segundaTela': {
    learn: {
      purpose:
        'Verifica se já existe outra tela mostrando o Windows para decidir entre reativar o segundo monitor pelo sistema operacional ou atuar no hardware de vídeo sem imagem alguma.',
      eliminates:
        'Ter outra tela exibindo o Windows elimina travamento completo da máquina e falha total da GPU, permitindo corrigir projeção (Windows + P), resolução e detecção em segundos.',
      riskIfSkipped:
        'Trocar cabos ou reiniciar o notebook quando o monitor externo apenas estava desativado no modo “Somente tela do computador” em Windows + P.',
      beginnerTip:
        'Com uma tela mostrando o Windows, pressione Windows + P para conferir o modo de projeção (Estender/Duplicar) e abra Configurações › Sistema › Tela para verificar se o segundo monitor aparece detectado.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Outra tela exibe o Windows normalmente',
        output:
          'Tela do notebook:   Área de trabalho ativa\nAtalho Windows + P:\n  [•] Somente tela do computador   ← desativa o monitor externo\n  [ ] Duplicar\n  [ ] Estender',
        cue: 'O Windows está operante e acessível, permitindo reativar ou detectar o monitor externo diretamente pelo sistema.',
      },
      abnormal: {
        label: 'Nenhuma tela apresenta imagem',
        output:
          'Monitor único (desktop) ou todas as telas do posto:\n  Completamente sem imagem ou exibindo apenas “Sem sinal”',
        cue: 'Sem acesso visual ao Windows, a correção precisa atacar cabo, porta de vídeo correta, adaptador ou reinicialização do driver.',
      },
      tip: 'Em desktops equipados com placa de vídeo dedicada, uma causa clássica de tela única sem imagem é conectar o cabo na saída da placa-mãe (onboard), que fica desativada, em vez das portas da placa dedicada.',
    },
  },

  'energia.start': {
    learn: {
      purpose:
        'Confirma a presença de qualquer sinal elétrico no computador após checagem rápida de segurança física, separando falta de alimentação de problemas de vídeo ou boot.',
      eliminates:
        'Qualquer LED no equipamento, giro de ventoinha ou bipe elimina ausência total de energia e direciona para tela/boot; ausência completa de sinais elimina erro de Windows e foca na alimentação elétrica.',
      riskIfSkipped:
        'Insistir em ligar um equipamento com cheiro de queimado, líquido ou cabo danificado gera risco elétrico, e testar vídeo em uma máquina sem energia atrasa a verificação da tomada/fonte.',
      beginnerTip:
        'Antes de apertar o botão Power, confira visualmente se não há fio partido, líquido derramado ou odor de queimado — em caso de risco físico, pare imediatamente. Observe os LEDs do próprio PC, não os do monitor.',
    },
    example: {
      normal: {
        label: 'Sinal elétrico presente no computador',
        output:
          'Gabinete/Notebook: LED Power acende, ventoinha gira, bipe curto ou Caps Lock pisca\n(mesmo com a tela permanecendo preta)',
        cue: 'A energia está chegando ao computador; o próximo passo é verificar se surge alguma imagem ou erro de boot.',
      },
      abnormal: {
        label: 'Equipamento completamente sem energia',
        output:
          'Gabinete/Notebook: nenhum LED acende (nem luz do carregador),\nnenhum som de ventoinha, nenhum bipe, chassi totalmente inerte',
        cue: 'Não há indício de passagem de energia, apontando para tomada, cabo de força, carregador, bateria ou fonte.',
      },
      tip: 'Não confunda o LED de energia do monitor, do nobreak ou da dock station com o do computador. Qualquer LED no gabinete/notebook ou ruído de ventoinha já comprova que o equipamento recebeu alimentação elétrica.',
    },
  },

  'energia.tela': {
    learn: {
      purpose:
        'Verifica se o computador exibe logotipo do fabricante, BIOS ou qualquer mensagem de erro ao ligar, comprovando conclusão do POST e saída de vídeo funcional.',
      eliminates:
        'Ver logotipo ou erro de boot/Windows elimina defeito de tela e falha grave de POST/memória, concentrando o reparo em disco, sistema operacional ou recuperação BitLocker.',
      riskIfSkipped:
        'Confundir o aviso “Sem sinal” gerado pelo monitor com imagem do PC — ou tratar uma tela de “No Bootable Device” como placa sem vídeo — conduz o diagnóstico para o lado errado.',
      beginnerTip:
        'Aguarde até 20 segundos após apertar Power antes de concluir que ficou tudo preto, pois notebooks corporativos podem levar alguns segundos extras após atualização de firmware. Lembre: “No Signal” vem do monitor, não do computador.',
      beginnerTerms: ['SSD', 'BitLocker', 'RAM (Memória)'],
    },
    example: {
      normal: {
        label: 'Logotipo ou erro de inicialização exibido pelo PC',
        output:
          'Tela ao ligar: Logo Dell/Lenovo/HP → “No Bootable Device”,\n“Preparando Reparo Automático” ou tela azul de recuperação do BitLocker',
        cue: 'Placa-mãe, memória e vídeo responderam; o impedimento está no disco, na partição de boot ou no Windows.',
      },
      abnormal: {
        label: 'Tela totalmente preta ou apenas “Sem sinal” do monitor',
        output:
          'Tela ao ligar: permanece completamente preta (sem logotipo do fabricante)\nou mostra apenas a caixa “Sem sinal / No Signal” gerada pelo monitor',
        cue: 'O computador energiza mas não entrega sinal de vídeo, indicando problema de vídeo/cabo, memória RAM ou falha no POST.',
      },
      tip: 'Observe padrões de bipes ou piscadas repetidas nos LEDs de energia/Caps Lock (ex.: 2 âmbar e 4 brancos): os fabricantes usam esses códigos luminosos para identificar falhas de memória, placa-mãe ou vídeo sem precisar de tela.',
    },
  },

  'energia.tipo': {
    learn: {
      purpose:
        'Identifica se o equipamento sem energia é um notebook (com carregador externo e bateria) ou um desktop/All-in-One ligado diretamente à rede elétrica.',
      eliminates:
        'Separa testes próprios de notebook (LED do carregador, porta USB-C correta de energia, drenagem de estática) dos testes de desktop (tomada, filtro de linha, cabo de força e chave traseira da fonte).',
      riskIfSkipped:
        'Aplicar checagem de bateria/carregador em um desktop ou procurar chave traseira de fonte em um portátil desperdiça tempo na bancada.',
      beginnerTip:
        'Em notebooks com carregamento USB-C, verifique se o carregador está conectado na porta marcada com ícone de raio ou tomada — portas USB-C comuns apenas de dados não carregam o equipamento.',
    },
    example: {
      normal: {
        label: 'Notebook (portátil com carregador e bateria)',
        output:
          'Equipamento portátil com fonte externa (pino dedicado ou USB-C Power Delivery)\nIndicador junto ao conector de energia: apagado ou sem resposta',
        cue: 'Direciona para teste de tomada, carregador compatível, porta USB-C de energia e drenagem de carga residual.',
      },
      abnormal: {
        label: 'Desktop, Mini PC ou All-in-One',
        output:
          'Torre, Mini PC ou All-in-One ligado em filtro de linha/nobreak/tomada\nTraseira: cabo de força tripolar (ou fonte dedicada) e chave I/O da fonte',
        cue: 'Direciona para validação da tomada, filtro de linha, cabo de alimentação e chave da fonte.',
      },
      tip: 'Em desktops, sempre confirme se o filtro de linha ou nobreak está energizado e se a chave traseira da fonte (quando existir) está na posição “I”. Nunca mexa em chaves seletoras de voltagem 110V/220V sem confirmar a tensão da tomada.',
    },
  },

  'som.start': {
    learn: {
      purpose:
        'Confirma se o headset ou alto-falante que o usuário espera ouvir está realmente selecionado como dispositivo padrão de saída no Windows.',
      eliminates:
        'Confirmar a saída correta descarta a causa mais comum de computador sem som: o Windows direcionando automaticamente o áudio para um monitor HDMI ou dock sem alto-falante.',
      riskIfSkipped:
        'Reinstalar driver de áudio ou trocar um fone perfeito quando o som estava apenas saindo para o monitor HDMI conectado na mesa.',
      beginnerTip:
        'Sempre que um monitor HDMI/DisplayPort ou uma dock USB-C é plugado, o Windows tende a trocar a saída de som padrão sozinho. Cheque isso primeiro em Windows + A ou em Sistema › Som.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Dispositivo de saída correto selecionado',
        output:
          'Configurações › Sistema › Som › Saída:\n  (•) Headset USB Jabra  ← dispositivo em uso selecionado\n  ( ) LG IPS FULLHD (Monitor HDMI)',
        cue: 'O Windows está roteando o áudio exatamente para o fone ou caixa que o usuário está utilizando.',
      },
      abnormal: {
        label: 'Saída trocada para outro dispositivo ou ausente',
        output:
          'Configurações › Sistema › Som › Saída:\n  (•) LG IPS FULLHD (Monitor HDMI — sem alto-falante)\n  ( ) Headset USB Jabra  (não marcado ou ausente da lista)',
        cue: 'O som está sendo enviado para outro dispositivo (como monitor sem caixa) ou o fone nem foi listado pelo Windows.',
      },
      tip: 'Fones Bluetooth frequentemente aparecem com duas opções no Windows (“Stereo” para mídia e “Hands-Free” para chamadas). Se o som some só ao entrar em reuniões, confira também a saída escolhida dentro do Teams ou navegador.',
    },
  },

  'som.volume': {
    learn: {
      purpose:
        'Confirma que o volume está acima de zero e sem silenciamento ativo tanto no Windows quanto nos controles físicos do headset e do teclado.',
      eliminates:
        'Validar controles de software e hardware elimina mudo acidental antes de testar o subsistema de áudio do sistema operacional.',
      riskIfSkipped:
        'Investigar drivers ou reiniciar o serviço Áudio do Windows enquanto a rodinha analógica no cabo do fone estava zerada ou o botão de mudo no fio estava pressionado.',
      beginnerTip:
        'O volume do Windows e o controlador físico no fio do headset podem atuar separadamente: a barra do relógio pode mostrar 80% enquanto a rodinha no cabo está no mínimo.',
    },
    example: {
      normal: {
        label: 'Volume aberto sem mudo ativo',
        output:
          'Barra de tarefas: ícone de alto-falante ativo (ex.: 35%, sem “x”)\nHeadset/Teclado:  rodinha de volume aberta e sem LED de mudo',
        cue: 'Todos os pontos de controle de software e hardware permitem a passagem normal do som.',
      },
      abnormal: {
        label: 'Silenciado no Windows ou no controle físico',
        output:
          'Barra de tarefas: ícone de alto-falante com “x” (Mudo / 0%)\nou controle no cabo do headset com rodinha zerada / botão mudo ativo',
        cue: 'Um controle lógico ou físico está cortando o áudio antes que ele chegue aos alto-falantes do fone.',
      },
      tip: 'Verifique também a tecla dedicada de mudo na fileira superior do teclado do notebook (muitas vezes com LED laranja/branco aceso quando silenciado).',
    },
  },

  'som.teste': {
    learn: {
      purpose:
        'Executa o som de teste nativo do Windows para separar falhas de hardware/driver de problemas restritos ao Mixer de Volume ou a um aplicativo de reunião.',
      eliminates:
        'Ouvir o toque do Windows no fone certo elimina defeito no headset, falha de driver e problema no serviço de áudio — limitando o ajuste ao Mixer de Volume ou às configurações do app.',
      riskIfSkipped:
        'Reinstalar drivers ou substituir um fone bom quando apenas a aba do navegador estava silenciada ou o Teams estava configurado com outro alto-falante.',
      beginnerTip:
        'Antes de clicar em “Testar”, deixe o volume baixo (entre 20% e 30%) para não assustar o usuário com um som muito alto direto no ouvido.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Som de teste reproduzido no fone correto',
        output:
          'Sistema › Som › Dispositivo de saída › Testar:\n  Toque de teste do Windows ouvido claramente nos dois lados do fone',
        cue: 'Hardware, porta, serviço de áudio e driver do Windows estão funcionando perfeitamente.',
      },
      abnormal: {
        label: 'Nenhum som sai no teste do Windows',
        output:
          'Sistema › Som › Dispositivo de saída › Testar:\n  Silêncio total (ou aviso “Falha ao reproduzir tom de teste”)',
        cue: 'Nem o sistema operacional consegue emitir áudio, indicando falha de serviço Áudio do Windows, driver, porta ou hardware.',
      },
      tip: 'Se o som de teste toca normal mas um programa específico fica mudo, abra o Mixer de Volume (Windows + I › Sistema › Som › Mixer de volume) e confira se aquele aplicativo não foi silenciado ou roteado para outra saída individualmente.',
    },
  },

  'microfone.start': {
    learn: {
      purpose:
        'Checa todos os pontos de silenciamento do microfone — aplicativo de chamada, botão/cabo do headset, haste articulada e tecla dedicada do notebook.',
      eliminates:
        'Confirmar todos os controles abertos elimina mudo físico ou de aplicativo que corta a voz antes mesmo de ela ser processada pelo Windows.',
      riskIfSkipped:
        'Alterar configurações de privacidade ou reinstalar drivers de áudio quando a luz vermelha de mudo no controle do cabo estava acesa ou a haste do microfone estava levantada.',
      beginnerTip:
        'Vários headsets corporativos silenciam o microfone automaticamente quando a haste está levantada (flip-to-mute), sem mudar o ícone na tela do Teams ou Google Meet.',
    },
    example: {
      normal: {
        label: 'Microfone desmutado em todos os controles',
        output:
          'Teams / Meet / Zoom: ícone de microfone aberto (sem barra diagonal)\nHeadset / Notebook:  haste abaixada, LED de mudo apagado, tecla Fn liberada',
        cue: 'Nenhum botão físico nem controle da reunião está bloqueando a captação da voz.',
      },
      abnormal: {
        label: 'Mudo ativo no headset, tecla ou chamada',
        output:
          'Headset: LED vermelho aceso no fio ou haste levantada\nou Chamada: ícone de microfone riscado / tecla F4 do notebook com LED aceso',
        cue: 'Um controle físico ou do próprio aplicativo está impedindo a voz de seguir para o sistema ou para a chamada.',
      },
      tip: 'Em notebooks corporativos (HP, Dell, Lenovo), a tecla dedicada de mudo do microfone na fileira F1–F12 pode cortar a captura no nível de hardware: o Windows mostra o microfone normal, mas o áudio chega completamente mudo.',
    },
  },

  'microfone.entrada': {
    learn: {
      purpose:
        'Mede na barra de entrada das Configurações do Windows se o microfone está captando a voz no nível do sistema operacional, fora do aplicativo de chamada.',
      eliminates:
        'Se a barra azul reage à voz, elimina defeito físico no microfone, bloqueio de privacidade do Windows e falha de driver — focando o ajuste apenas no Teams/Meet/navegador.',
      riskIfSkipped:
        'Mexer em permissões do Chrome ou reinstalar o Teams quando o microfone nem está captando som no próprio Windows.',
      beginnerTip:
        'Faça o teste fora da reunião para evitar bloqueio exclusivo do aplicativo e peça para a pessoa falar uma frase neutra em tom normal em vez de assoprar no fone.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Barra de entrada reage normalmente à voz',
        output:
          'Sistema › Som › Entrada:  Headset USB\nTestar microfone:  [██████░░░░]  (barra azul oscila ao falar)',
        cue: 'O Windows está recebendo sinal de voz limpo do dispositivo de entrada selecionado.',
      },
      abnormal: {
        label: 'Barra imóvel ou microfone ausente',
        output:
          'Sistema › Som › Entrada:  Headset USB\nTestar microfone:  [░░░░░░░░░░]  (não oscila ao falar)\nou aviso: “Nenhum dispositivo de entrada encontrado”',
        cue: 'Não há captação chegando ao Windows, apontando para bloqueio de privacidade, volume zerado, entrada errada ou hardware.',
      },
      tip: 'Confirme se o dispositivo marcado em Entrada é mesmo o headset utilizado — e não o microfone interno de um notebook fechado na dock ou de uma webcam desconectada. Se a barra azul oscilar aqui, o microfone está saudável e o ajuste fica só dentro do aplicativo de reunião.',
    },
  },

  'microfone.privacidade': {
    learn: {
      purpose:
        'Verifica se as chaves de Privacidade do Windows autorizam o sistema e os aplicativos da área de trabalho (navegadores, Teams, Zoom) a usar o microfone.',
      eliminates:
        'Chaves todas ativadas descartam bloqueio lógico por privacidade do Windows e direcionam a análise para driver, porta USB, volume de entrada ou defeito do fone.',
      riskIfSkipped:
        'Trocar headset ou reinstalar drivers quando a permissão de microfone para aplicativos da área de trabalho estava desligada — cenário em que o fone aparece instalado mas entrega silêncio total.',
      beginnerTip:
        'Role a tela Privacidade › Microfone até a parte inferior: além das duas primeiras chaves, existe uma chave específica para “aplicativos da área de trabalho” que controla Chrome, Edge, Teams e Zoom.',
      beginnerTerms: ['GPO (Diretiva de Grupo)'],
    },
    example: {
      normal: {
        label: 'Permissões de microfone habilitadas',
        output:
          'Privacidade e segurança › Microfone:\n  Acesso ao microfone:                                   [Ativado]\n  Permitir que os aplicativos acessem seu microfone:     [Ativado]\n  Permitir que aplicativos da área de trabalho acessem:  [Ativado]',
        cue: 'O Windows libera a captura de voz para todos os aplicativos e navegadores utilizados em chamadas.',
      },
      abnormal: {
        label: 'Acesso ao microfone bloqueado na privacidade',
        output:
          'Privacidade e segurança › Microfone:\n  Acesso ao microfone:                                   [Desativado]\n  (ou aviso: “Algumas configurações são gerenciadas pela sua organização”)',
        cue: 'O Windows está bloqueando o acesso de captura, deixando o microfone mudo mesmo reconhecido no Gerenciador de Dispositivos.',
      },
      tip: 'Se as chaves aparecerem acinzentadas com a mensagem “gerenciadas pela sua organização”, existe uma GPO ou política corporativa controlando o microfone — registre o aviso e acione a equipe de políticas/endpoint sem tentar contornar a restrição.',
    },
  },

  'usb.start': {
    learn: {
      purpose:
        'Testa o teclado ou mouse em um programa nativo neutro (Bloco de Notas ou barra de busca) para separar travamento de um aplicativo de falha real do periférico.',
      eliminates:
        'Responder normalmente no Bloco de Notas elimina defeito físico no teclado/mouse, pilha fraca, porta USB ruim e falha de driver — concentrando a ação no software travado.',
      riskIfSkipped:
        'Trocar mouse/teclado bons ou desconectar cabos da dock quando o único travado era uma janela congelada de ERP ou navegador.',
      beginnerTip:
        'Teste digitando apenas letras comuns ou palavras neutras no Bloco de Notas — nunca digite nem peça ao usuário para digitar senhas ou informações sigilosas durante o teste.',
    },
    example: {
      normal: {
        label: 'Funciona normalmente no Bloco de Notas',
        output:
          'Sistema ERP:     Cursor trava e teclas não digitam nos campos\nBloco de Notas:  Digitação e cliques funcionam normalmente',
        cue: 'O hardware do periférico e o Windows respondem bem; o problema está contido no aplicativo aberto.',
      },
      abnormal: {
        label: 'Não responde nem no Bloco de Notas',
        output:
          'Bloco de Notas:   Nenhuma letra aparece / ponteiro não se mexe ou não clica\nBarra de tarefas: Sem resposta ao periférico testado',
        cue: 'A falha afeta o sistema operacional inteiro, exigindo checar alimentação, conexão sem fio, porta USB ou driver.',
      },
      tip: 'Testar no Bloco de Notas leva 5 segundos e evita trocar peças saudáveis. Em sistemas ERP e sessões remotas, uma caixa de confirmação escondida atrás da janela principal costuma travar cliques e digitação na tela da frente.',
    },
  },

  'usb.tipo': {
    learn: {
      purpose:
        'Classifica o meio de ligação do teclado ou mouse (sem fio via Bluetooth/receptor USB versus cabo USB ou integrado ao notebook) para guiar a próxima verificação.',
      eliminates:
        'Separa causas exclusivas de periféricos sem fio (pilha, chave ON/OFF, dongle USB, pareamento) de causas de periféricos com fio ou integrados (porta USB, cabo, tecla de bloqueio de touchpad ou driver).',
      riskIfSkipped:
        'Procurar opções de Bluetooth no Windows para um mouse que usa mini receptor USB proprietário — ou procurar cabo USB para o teclado embutido do notebook.',
      beginnerTip:
        'Muitos mouses sem fio corporativos não aparecem no Bluetooth porque usam um pequeno receptor USB (dongle 2,4 GHz) plugado no gabinete ou na dock. Teclado e touchpad embutidos seguem no fluxo com cabo/embutido.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Sem fio (Bluetooth ou receptor USB)',
        output:
          'Base do periférico: compartimento de pilhas + chave ON/OFF\nVínculo: pareado via Bluetooth ou mini receptor USB 2,4 GHz',
        cue: 'O funcionamento depende de carga elétrica própria, chave ligada e comunicação sem fio com o receptor ou Bluetooth.',
      },
      abnormal: {
        label: 'Com cabo USB ou integrado ao notebook',
        output:
          'Cabo USB plugado direto na porta do PC/dock\nou teclado/touchpad integrado ao corpo do notebook',
        cue: 'Não usa pilhas; a investigação segue para porta USB, cabo físico, atalhos de bloqueio (Fn) ou driver.',
      },
      tip: 'Em kits sem fio com mini receptor USB, confirme se o receptor não ficou em uma dock sem energia ou se o mouse não foi trocado por engano com o de outra estação vizinha.',
    },
  },

  'usb.carga': {
    learn: {
      purpose:
        'Confirma que o teclado ou mouse sem fio está fisicamente ligado (ON) e possui pilhas ou bateria com carga suficiente para operar com estabilidade.',
      eliminates:
        'Chave em ON com pilhas novas ou bateria carregada elimina falta de energia no periférico e direciona a busca para o receptor USB, interferência ou pareamento Bluetooth.',
      riskIfSkipped:
        'Remover e reconfigurar pareamentos Bluetooth ou solicitar substituição de equipamento quando o defeito era apenas chave em OFF na mochila ou pilha quase esgotada.',
      beginnerTip:
        'Pilha no fim engana porque o LED ainda pode piscar fraco por um instante antes de falhar. Em mouses ópticos modernos o sensor inferior muitas vezes não emite luz vermelha visível — olhe o LED de status perto da chave ON/OFF.',
    },
    example: {
      normal: {
        label: 'Ligado e com carga confirmada',
        output:
          'Parte de baixo:       Chave ON · LED de status acende estável\nWindows › Bluetooth:  “Mouse — Bateria 80%” (ou pilhas novas testadas)',
        cue: 'O periférico está ligado e energizado, permitindo investigar receptor USB ou pareamento Bluetooth.',
      },
      abnormal: {
        label: 'Desligado, sem LED ou bateria baixa',
        output:
          'Parte de baixo:       Chave em OFF ou LED apagado / piscando vermelho\nWindows › Bluetooth:  “Mouse — Bateria 5%”',
        cue: 'A energia está cortada ou insuficiente, causando travamentos, pulos no cursor ou parada total.',
      },
      tip: 'Na dúvida sobre pilhas antigas que já estavam no mouse, testar um par de pilhas novas tira a teima imediatamente. Confira também se as pilhas não foram inseridas com a polaridade (+/-) invertida.',
    },
  },

  'instavel.start': {
    learn: {
      purpose:
        'Compara a lentidão entre dois serviços de rede diferentes e uma pasta local do Windows para separar falha de um único site, instabilidade de conexão e lentidão do próprio PC.',
      eliminates:
        'Quando apenas um portal atrasa enquanto outro serviço e as pastas locais respondem rápido, elimina instabilidade da rede e lentidão da estação — isolando a lentidão naquele serviço específico.',
      riskIfSkipped:
        'Reiniciar equipamentos de rede ou trocar cabos quando o único lento é um site externo congestionado — ou culpar a internet quando o computador inteiro está travado com disco em 100%.',
      beginnerTip:
        'Abrir uma pasta local (Windows + E) durante o carregamento lento é o detalhe que impede confundir travamento do computador com internet instável.',
      beginnerTerms: ['Latência', 'DNS'],
    },
    example: {
      normal: {
        label: 'Apenas um site ou sistema está lento',
        output:
          'Pasta local (Win+E):   Abre imediatamente\nIntranet / outro site: Carrega em ~1 segundo\nSistema reclamado:     Demora > 15s ou trava carregando',
        cue: 'O computador e a navegação geral estão rápidos; a degradação ocorre somente no serviço específico.',
      },
      abnormal: {
        label: 'Vários sites e sistemas oscilam juntos',
        output:
          'Pasta local (Win+E):     Abre imediatamente\nIntranet + site externo: Ambos demoram a abrir, travam ou caem no mesmo momento',
        cue: 'A estação local está responsiva, mas múltiplos destinos de rede sofrem atraso ou instabilidade simultânea.',
      },
      tip: 'Aproveite para verificar no Gerenciador de Tarefas › Desempenho (Wi-Fi ou Ethernet) se não há uma sincronização pesada de OneDrive, backup ou atualização do Windows saturando a banda da estação naquele momento.',
    },
  },

  'instavel.setor': {
    learn: {
      purpose:
        'Compara a estabilidade da conexão no mesmo horário entre a estação afetada e um computador vizinho conectado à mesma rede do setor.',
      eliminates:
        'Se o colega ao lado navega normalmente na mesma rede, elimina saturação do link corporativo ou queda do ponto de acesso e foca a investigação no cabo, placa ou sinal deste computador.',
      riskIfSkipped:
        'Abrir incidente de link de internet para toda a unidade quando apenas uma estação está com cabo danificado, interferência local ou adaptador Wi-Fi instável.',
      beginnerTip:
        'Confirme que o colega usado na comparação está exatamente no mesmo meio físico (mesmo Wi-Fi ou mesma rede cabeada do setor), pois às vezes apenas o Wi-Fi do andar oscila enquanto o cabo segue firme.',
      beginnerTerms: ['Latência', 'LAN'],
    },
    example: {
      normal: {
        label: 'Lentidão restrita apenas a este computador',
        output:
          'PC do colega (mesma rede): sites e chamadas seguem estáveis e rápidos\nPC do usuário:             páginas atrasam, reuniões picotam ou desconectam',
        cue: 'A rede do setor está estável; a causa está na interface, cabo, sinal Wi-Fi ou consumo local desta máquina.',
      },
      abnormal: {
        label: 'Outras máquinas do setor oscilam juntas',
        output:
          'PC do usuário e PC do colega (mesmo setor e horário):\n  Ambos sofrem atraso simultâneo ao abrir sites e falhas na mesma rede',
        cue: 'O sintoma coletivo simultâneo aponta para infraestrutura compartilhada (switch, ponto de acesso, enlace interno ou link de internet).',
      },
      tip: 'Quando confirmar oscilação coletiva no setor, anote o horário exato, o local/andar, o meio afetado (Wi-Fi, cabo ou ambos) e se a lentidão atinge sistemas internos ou apenas destinos externos — isso acelera muito o diagnóstico da equipe de Redes.',
    },
  },
}
