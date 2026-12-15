import { q, result as r, type Flow } from '../model'

export const networkInfraFlows: Flow[] = [
  {
    id: 'ponto_rack',
    title: 'Ponto de rede morto, patch panel e cabeamento',
    description:
      'Tomada RJ-45 sem link, validação de patch cord, rastreamento de etiqueta no patch panel e cuidados seguros no rack.',
    keywords:
      'ponto rede morto tomada parede keystone patch cord patch panel rack cabeamento estruturado rj45 cat6 sem link certificacao t568b',
    category: 10,
    icon: 'network',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    danger:
      'No rack, nunca desconecte cabos sem etiqueta, uplinks de fibra (SFP) ou portas de servidores e switches críticos sem autorização e janela combinada.',
    nodes: {
      start: q(
        'Ao substituir o patch cord da estação por um cabo sabidamente funcional na mesma tomada de parede, o link físico sobe?',
        [
          'Anote a etiqueta da tomada/keystone na parede ou piso (ex.: PT-04 ou A2-18) e verifique visualmente se o encaixe RJ-45 está firme, sem pinos amassados ou oxidação.',
          'Conecte um patch cord Cat5e/Cat6 previamente testado entre a estação e a mesma tomada, observando os LEDs da porta RJ-45 e executando Get-NetAdapter no PowerShell.',
        ],
        'Trocar primeiro o patch cord da mesa separa em segundos um cabo partido ou com trava quebrada de um defeito na tomada keystone, no lance estruturado ou no rack.',
        ['O adaptador passa para Status Up (com LinkSpeed estável) ao usar o patch cord de teste.', 'cabo_estacao'],
        ['Permanece em Disconnected e sem LED de link mesmo com patch cord sabidamente bom.', 'ponto_vizinho'],
        {
          command: 'Get-NetAdapter',
          visual: 'cmd-netadapter',
          learn: {
            purpose:
              'Isola o patch cord externo da estação antes de atribuir a falha ao ponto estruturado na parede ou à manobra no rack.',
            eliminates:
              'Descarta cabo esmagado por cadeira, conector RJ-45 mal crimpado ou trava quebrada na mesa do usuário.',
            riskIfSkipped:
              'Abrir chamado de cabeamento ou mexer no patch panel enquanto o defeito está em um cabo de 2 metros gera retrabalho e atraso no atendimento.',
            beginnerTip:
              'Em Get-NetAdapter, olhe tanto o Status (Up) quanto o LinkSpeed: um cabo com par partido pode até subir, mas cai de 1 Gbps para 100 Mbps ou 10 Mbps.',
            beginnerTerms: ['LAN', 'MAC (Endereço físico)'],
          },
          example: {
            normal: {
              label: 'Link físico reestabelecido com cabo de teste',
              output:
                'Name       Status  LinkSpeed\nEthernet   Up      1 Gbps',
              cue: 'O status muda para Up em 1 Gbps assim que o cabo de teste é plugado na mesma tomada, apontando defeito no cabo antigo.',
            },
            abnormal: {
              label: 'Sem enlace mesmo com patch cord íntegro',
              output:
                'Name       Status        LinkSpeed\nEthernet   Disconnected  0 bps',
              cue: 'A interface continua sem portadora física (Disconnected), exigindo testar o equipamento em outro ponto para separar estação de infraestrutura.',
            },
            tip: 'Antes de trocar o cabo, fotografe ou anote a etiqueta da tomada keystone na parede — ela é a referência principal para localizar a porta no patch panel.',
          },
        },
      ),
      ponto_vizinho: q(
        'O mesmo equipamento e o mesmo patch cord fecham link normalmente em outra tomada de rede próxima?',
        [
          'Conecte o mesmo notebook (ou desktop de teste) com o mesmo patch cord em uma tomada vizinha comprovadamente ativa no setor e anote a etiqueta usada como referência.',
          'Observe se os LEDs de link/atividade acendem na porta RJ-45 e se o adaptador Ethernet muda para conectado no Windows.',
        ],
        'Testar a mesma estação em outro ponto ativo confirma se a placa de rede, dock station ou adaptador USB-Ethernet está saudável antes de inspecionar o rack.',
        ['Fecha link normalmente na tomada vizinha, confirmando que o defeito é restrito ao ponto original.', 'rack'],
        ['Continua sem link ou sem interface Ethernet ativa também na tomada vizinha.', 'interface_local'],
        {
          visual: 'hw-rj45-leds',
          learn: {
            purpose:
              'Valida se a placa Ethernet, a dock USB-C ou o adaptador USB-RJ45 da estação consegue negociar link em uma tomada saudável.',
            eliminates:
              'Descarta placa de rede queimada, adaptador desabilitado no Windows ou defeito na dock station do usuário.',
            riskIfSkipped:
              'Deslocar-se até a sala de rack e alterar manobras no patch panel quando o defeito está na dock ou no adaptador da estação não resolve o incidente.',
            beginnerTip:
              'Se o notebook usa dock station ou adaptador USB-C para Ethernet, teste em outra porta USB-C ou com outro adaptador antes de condenar a tomada da parede.',
            beginnerTerms: ['Driver', 'LAN'],
          },
          example: {
            normal: {
              label: 'Enlace normal na tomada vizinha',
              output:
                'Tomada de referência (PT-05): LED RJ-45 verde aceso + LED âmbar piscando\nWindows: Ethernet · Conectado (1 Gbps)',
              cue: 'O computador e o cabo negociam link normalmente no ponto vizinho, isolando a falha no ponto original.',
            },
            abnormal: {
              label: 'Sem link também na tomada vizinha',
              output:
                'Tomada de referência (PT-05): LEDs RJ-45 apagados\nWindows: Cabo de rede desconectado ou adaptador ausente',
              cue: 'A falha acompanha o equipamento mesmo em um ponto comprovadamente funcional, apontando para a placa local ou dock.',
            },
            tip: 'Use sempre um ponto vizinho que já estava em uso ou validado por outro equipamento, evitando comparar dois pontos mortos lado a lado.',
          },
        },
      ),
      rack: q(
        'Na inspeção visual autorizada do rack, a posição correspondente à etiqueta no patch panel está manobrada até uma porta ativa do switch?',
        [
          'Com acesso autorizado ao rack, localize no patch panel a identificação exata da tomada da mesa (ex.: PP01-18) sem puxar chicotes ou desconectar cabos de outros usuários.',
          'Acompanhe visualmente se há um patch cord firme ligando essa porta do patch panel a uma porta do switch de acesso e observe o estado do LED dessa porta no switch.',
        ],
        'Pontos recém-ativados ou remanejados frequentemente ficam sem patch cord no patch panel ou ligados a uma porta desativada no switch — conferir isso no rack define a ação correta.',
        ['A posição no patch panel está manobrada até o switch, mas segue sem link ou degradada.', 'cabeamento_ou_porta'],
        ['A posição no patch panel está vaga (sem manobra), solta ou sem correspondência confiável.', 'manobra_patch'],
        {
          visual: 'hw-network-physical',
          learn: {
            purpose:
              'Verifica se existe continuidade física documentada entre a terminação do ponto no patch panel e uma porta do switch de acesso.',
            eliminates:
              'Separa ponto simplesmente não manobrado (ou com etiqueta divergente) de falha física no cabeamento horizontal, keystone ou porta do switch.',
            riskIfSkipped:
              'Acionar equipe de cabeamento estruturado para recrimpar um ponto que apenas não tinha patch cord conectado no rack desperdiça janela técnica.',
            beginnerTip:
              'Siga o cabo no rack com os olhos e com a ponta dos dedos sem tensionar o chicote; nunca remova um cabo de switch sem ter 100% de certeza da etiqueta de origem.',
            beginnerTerms: ['LAN', 'VLAN'],
          },
          example: {
            normal: {
              label: 'Manobra presente até o switch',
              output:
                'Patch Panel PP01-18 -> Patch cord identificado -> Switch SW-ANDAR2 porta Gi1/0/18 (LED apagado/sem link)',
              cue: 'O ponto está fisicamente ligado ao switch, direcionando a análise para o patch cord do rack, porta do switch ou certificação do lance horizontal.',
            },
            abnormal: {
              label: 'Posição vaga ou sem etiqueta correspondente',
              output:
                'Patch Panel PP01-18 -> Porta vazia (sem patch cord conectado ao switch) ou etiqueta ausente no rack',
              cue: 'Não há ligação ativa entre o patch panel e o switch ou a identificação do ponto não coincide com o mapa do rack.',
            },
            tip: 'Respeite sempre os organizadores de cabos e evite curvar em ângulo agudo cabos de fibra óptica próximos ao patch panel.',
          },
        },
      ),
      cabo_estacao: r(
        'Patch cord da estação danificado ou com mau contato',
        'O ponto estruturado e o rack estão operando normalmente; a perda de link era causada por rompimento interno, conector danificado ou trava quebrada no cabo da estação.',
        [
          'Substitua definitivamente o cabo defeituoso pelo patch cord homologado (Cat5e/Cat6) respeitando o encaminhamento seguro na mesa sem dobras agudas.',
          'Retire de circulação e identifique o cabo com defeito para evitar que seja reutilizado em outro posto.',
          'Execute Get-NetAdapter no PowerShell para confirmar negociação em 1 Gbps (Full Duplex) e valide o acesso à rede corporativa.',
        ],
        'Confirme Status Up em 1 Gbps no Get-NetAdapter, IPv4 válido no ipconfig e estabilidade ao movimentar levemente a estação.',
        'Se o novo cabo voltar a negociar em 100 Mbps ou oscilar no mesmo ponto, acione Infraestrutura com a etiqueta da tomada para revisar a crimpagem do keystone.',
        { command: 'Get-NetAdapter', visual: 'cmd-netadapter' },
      ),
      interface_local: r(
        'Falha na placa Ethernet local, adaptador USB-RJ45 ou dock station',
        'O equipamento não fechou link nem na tomada original nem em um ponto comprovadamente ativo, indicando falha na interface de rede local, na dock ou no driver.',
        [
          'Rode Get-NetAdapter para verificar se a placa Ethernet aparece como Disabled (desativada) ou se desapareceu da lista.',
          'Em notebooks com dock station ou adaptador USB-C/Ethernet, teste em outra porta USB-C ou conecte o cabo direto na porta RJ-45 do equipamento se disponível.',
          'Abra devmgmt.msc e confira em Adaptadores de rede se há triângulo amarelo (Código 10/43) ou dispositivo desconhecido; atualize ou reinstale apenas o driver homologado.',
          'Caso a placa onboard ou a dock siga sem subir em dois pontos bons, providencie adaptador USB-Ethernet reserva ou substitua a dock.',
        ],
        'Confirme que o adaptador sobe em Status Up com 1 Gbps na tomada original e recebe IPv4 válido.',
        'Se a falha persistir mesmo com driver íntegro e sem dock, encaminhe para Manutenção de Hardware com patrimônio, modelo e saída do Get-NetAdapter.',
        { command: 'Get-NetAdapter', visual: 'cmd-netadapter' },
      ),
      manobra_patch: r(
        'Ponto sem manobra no patch panel ou mapa de rack desatualizado',
        'A tomada de parede não estava conectada a uma porta provisionada do switch de acesso no rack, ou a etiqueta física diverge da documentação atual.',
        [
          'Confirme com a equipe de Redes qual porta disponível do switch está configurada na VLAN correta do setor (nunca conecte em porta aleatória sem validar VLAN e segurança 802.1X/NAC).',
          'Com autorização, faça a manobra usando patch cord curto homologado e etiquetado entre a porta do patch panel e a porta designada no switch, passando pelo organizador de cabos.',
          'Se a etiqueta da tomada estiver ilegível ou não bater com o patch panel, solicite rastreamento com gerador de tom (localizador de cabos) pela equipe de Infraestrutura antes de desconectar qualquer cabo existente.',
          'Atualize a planilha/mapa de portas do rack registrando tomada, patch panel, switch e porta ativada.',
        ],
        'Volte à mesa do usuário, valide LED de link ativo, Status Up em 1 Gbps e recebimento de IPv4 da VLAN do setor.',
        'Caso não haja portas livres no switch ou falte rastreamento do cabo, encaminhe para Infraestrutura/Redes informando andar, sala, etiqueta da tomada e quantidade de pontos necessários.',
        {
          visual: 'hw-network-physical',
          danger:
            'Nunca desconecte um cabo já em uso para “testar” outro ponto nem conecte equipamentos em portas de uplink/Trunk sem autorização de Redes.',
        },
      ),
      cabeamento_ou_porta: r(
        'Falha no cabeamento estruturado, keystone ou porta de switch desativada',
        'A manobra física no rack existe, mas o enlace não sobe — a causa está no patch cord curto do rack, na porta do switch (admin down/err-disable) ou em par rompido no lance horizontal/keystone.',
        [
          'Com autorização no rack, substitua apenas o patch cord curto entre o patch panel e a porta do switch identificada por um cabo sabidamente funcional (sem mexer em uplinks).',
          'Solicite à equipe de Redes verificar o estado lógico da porta do switch (admin down, err-disable ou falha de interface) informando switch, porta e etiqueta do ponto.',
          'Se a porta do switch estiver funcional com outro cabo, acione cabeamento estruturado para testar continuidade/mapa de fios (T568A/B), recrimpar o keystone da parede e a terminação traseira do patch panel, emitindo teste de certificação.',
          'Enquanto o ponto aguarda reparo físico, ofereça contingência segura usando uma tomada vizinha livre ou o Wi-Fi corporativo do setor.',
        ],
        'Após o reparo do lance ou reativação da porta, valide link Gigabit estável na tomada da mesa e acesso completo à rede.',
        'Encaminhe para Infraestrutura/Cabeamento informando prédio, andar, sala, etiqueta da tomada, posição no patch panel, switch/porta associados e os testes já eliminados.',
        { visual: 'hw-network-physical' },
      ),
    },
  },
  {
    id: 'switch_poe',
    title: 'Switch de acesso, porta err-disable e PoE',
    description:
      'Porta sem link ou LED âmbar, detecção de loop de cabo e err-disable, orçamento PoE 802.3af/at e perfil Access vs Trunk.',
    keywords:
      'switch acesso porta err-disable poe 802.3af 802.3at led ambar loop cabo bpduguard port security vlan access trunk orcamento energia',
    category: 10,
    icon: 'activity',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    danger:
      'Nunca ligue as duas pontas de um mesmo cabo em portas de parede ou switch (gera loop de rede) nem reinicie switches de produção sem janela e autorização expressa de Redes.',
    nodes: {
      start: q(
        'A porta do switch (ou o dispositivo ligado a ela) apresenta LED apagado/âmbar de falha ou aparelho PoE totalmente sem energia?',
        [
          'Com acesso autorizado ao rack, observe o LED da porta correspondente no switch de acesso (verde, âmbar fixo/piscando ou apagado) e confira os LEDs da interface RJ-45 no dispositivo da ponta.',
          'Se o equipamento for alimentado por rede (Access Point, telefone IP ou câmera), confirme se o visor ou LED de energia chegou a acender.',
        ],
        'LED apagado ou âmbar na porta do switch indica proteção err-disable, porta desativada ou ausência de alimentação PoE; LED verde com falha de rede aponta VLAN, Access vs Trunk ou política lógica.',
        ['LED apagado ou âmbar de alerta na porta, ou equipamento PoE não liga.', 'poe_ou_loop'],
        ['LED de link está ativo (verde), mas o dispositivo não recebe IP correto ou não navega.', 'vlan_trunk'],
        {
          visual: 'hw-status-leds',
          learn: {
            purpose:
              'Separa falhas de camada física/proteção/energia PoE (porta bloqueada ou sem potência) de falhas de configuração lógica em porta já ativa.',
            eliminates:
              'Evita investigar DHCP ou VLAN quando a porta do switch foi derrubada por proteção de loop ou ficou sem orçamento PoE.',
            riskIfSkipped:
              'Solicitar revisão de DHCP ou IP em uma porta bloqueada em err-disable atrasa a identificação de um loop físico ainda ativo na mesa do usuário.',
            beginnerTip:
              'Em muitos switches corporativos, LED âmbar fixo ou piscando rapidamente na porta sinaliza erro de porta (err-disable), falha de PoE ou bloqueio por Spanning Tree — sempre confira a legenda do fabricante no painel frontal.',
            beginnerTerms: ['LAN', 'VLAN'],
          },
          example: {
            normal: {
              label: 'Porta com link ativo (camada física normal)',
              output:
                'Switch SW-02 porta Gi1/0/14: LED Link verde piscando\nAparelho na ponta: energizado e com LED RJ-45 aceso',
              cue: 'Há enlace físico estabelecido; o diagnóstico deve avançar para VLAN, endereçamento IP e modo Access/Trunk.',
            },
            abnormal: {
              label: 'Porta bloqueada ou equipamento PoE apagado',
              output:
                'Switch SW-02 porta Gi1/0/14: LED âmbar fixo ou totalmente apagado\nTelefone IP / AP: visor escuro (sem energia PoE)',
              cue: 'O problema ocorre antes da camada IP, envolvendo proteção err-disable, loop ou fornecimento PoE.',
            },
            tip: 'Registre sempre o modelo do switch, o número exato da porta e a cor/comportamento do LED (fixo, piscando lento ou apagado) antes de acionar Redes.',
          },
        },
      ),
      poe_ou_loop: q(
        'O equipamento afetado depende de alimentação PoE (802.3af/at) e falhou sem indício de loop ou novo mini-switch na mesa?',
        [
          'Confira na etiqueta do dispositivo a classe PoE exigida (802.3af até 15,4 W vs 802.3at PoE+ até 30 W) e observe se outros aparelhos PoE recém-conectados no mesmo switch também desligaram ou reiniciam em ciclo.',
          'Inspecione fisicamente a mesa e a tomada de parede para descartar cabo ligado com as duas pontas na rede (loop) ou mini-switch/hub doméstico conectado sem autorização.',
        ],
        'Diferenciar esgotamento de orçamento PoE (ou porta sem suporte PoE+) de desarme por loop/Port Security evita reativar uma porta com loop ainda conectado.',
        ['Dispositivo PoE sem energia ou reiniciando em ciclo, sem loop físico aparente.', 'poe_budget'],
        ['Equipamento com energia própria sem link, ou porta caiu/ficou âmbar após manobra ou cabo em laço.', 'err_disable'],
        {
          visual: 'n2-infra-rack-switch',
          yesLabel: 'Falha de alimentação PoE',
          noLabel: 'Suspeita de err-disable / loop',
          learn: {
            purpose:
              'Distingue falta de potência elétrica no switch PoE de bloqueio automático de segurança/loop (err-disable) na porta.',
            eliminates:
              'Impede tratar uma porta bloqueada por BPDU Guard ou Port Security como defeito de fonte PoE — e vice-versa.',
            riskIfSkipped:
              'Religar uma porta derrubada por loop sem remover o cabo em laço derruba a porta de novo ou provoca tempestade de broadcast no setor.',
            beginnerTip:
              'PoE (802.3af) entrega até 15,4 W na porta e atende a maioria dos telefones IP; já Access Points Wi-Fi 6 e câmeras PTZ costumam exigir PoE+ (802.3at, até 30 W). Se o switch esgotar o orçamento total em Watts, portas novas não recebem energia.',
            beginnerTerms: ['LAN', 'MAC (Endereço físico)'],
          },
          example: {
            normal: {
              label: 'Cenário típico de orçamento/classe PoE',
              output:
                'AP Wi-Fi 6 exige 802.3at (25 W)\nSwitch antigo suporta apenas 802.3af (15,4 W) ou está no limite de potência PoE\nAP pisca LED de boot e desliga repetidamente',
              cue: 'O sintoma aponta falta de energia compatível na porta ou orçamento PoE esgotado no switch.',
            },
            abnormal: {
              label: 'Cenário típico de err-disable / loop',
              output:
                'Cabo sobrando na mesa com as duas pontas plugadas em duas tomadas de parede (ou mini-switch doméstico conectado)\nPorta do switch passa imediatamente para LED âmbar / bloqueada',
              cue: 'Mecanismos como BPDU Guard ou Port Security derrubaram a porta para proteger a rede local contra loop ou múltiplos MACs.',
            },
            tip: 'Sempre verifique embaixo da mesa e atrás de mesas de reunião se existe algum cabo de rede com as duas extremidades conectadas na régua de tomadas.',
          },
        },
      ),
      vlan_trunk: q(
        'Com o link ativo na porta, o equipamento recebe endereço IPv4 e Gateway da sub-rede/VLAN esperada para o setor?',
        [
          'Conecte um computador de teste (ou consulte a estação afetada), abra o Prompt de Comando e execute ipconfig /all para conferir Endereço IPv4, Máscara de sub-rede e Gateway Padrão.',
          'Compare a sub-rede recebida com a faixa oficial do setor e confirme se o dispositivo exige porta em modo Access (um host na VLAN de dados) ou Trunk (uplink/AP corporativo com múltiplas VLANs).',
        ],
        'Uma porta configurada como Trunk onde deveria ser Access (ou atribuída à VLAN errada) mantém o LED verde, mas impede o recebimento de IP pelo DHCP ou isola o equipamento em outra rede.',
        ['Recebeu IPv4 e Gateway corretos da sub-rede esperada, porém o acesso falha adiante.', 'politica_porta'],
        ['Ficou em 169.254.x.x (APIPA), sem gateway ou recebeu IP de outra VLAN diferente do setor.', 'access_trunk'],
        {
          command: 'ipconfig /all',
          visual: 'cmd-ipconfig',
          learn: {
            purpose:
              'Valida se a camada 2 (VLAN e modo Access vs Trunk) da porta do switch está entregando a estação à sub-rede DHCP correta.',
            eliminates:
              'Separa erro de VLAN/Trunk na porta do switch de bloqueios posteriores (ACL, 802.1X ou negociação degradada de velocidade).',
            riskIfSkipped:
              'Tentar reparar o Windows ou renovar DHCP repetidamente quando a porta está em VLAN errada ou em modo Trunk sem VLAN nativa nunca entregará o IP certo.',
            beginnerTip:
              'Portas Access levam uma única VLAN (sem marcação 802.1Q) para computadores e impressoras; portas Trunk carregam várias VLANs marcadas entre switches, roteadores e Access Points corporativos.',
            beginnerTerms: ['APIPA', 'DHCP', 'Gateway', 'VLAN'],
          },
          example: {
            normal: {
              label: 'IPv4 e Gateway da VLAN correta',
              output:
                'DHCP Habilitado . . . . . . . : Sim\nEndereço IPv4 . . . . . . . . : 10.20.14.88\nMáscara de Sub-rede . . . . . : 255.255.255.0\nGateway Padrão  . . . . . . . : 10.20.14.1',
              cue: 'A porta entregou o dispositivo na VLAN esperada e o servidor DHCP respondeu normalmente.',
            },
            abnormal: {
              label: 'APIPA ou sub-rede de VLAN divergente',
              output:
                'Endereço IPv4 de Configuração Automática : 169.254.71.19\nGateway Padrão  . . . . . . . :\n(ou IP 10.99.0.x de VLAN de quarentena/visitantes)',
              cue: 'O tráfego não alcança o DHCP correto ou caiu em VLAN incorreta, indicando ajuste necessário no perfil da porta do switch.',
            },
            tip: 'Anote o endereço físico (MAC) exibido em ipconfig /all — ele permite à equipe de Redes localizar instantaneamente a porta exata na tabela MAC do switch.',
          },
        },
      ),
      poe_budget: r(
        'Orçamento PoE (802.3af/at) esgotado ou classe PoE incompatível na porta',
        'A porta do switch não consegue fornecer a potência necessária ao dispositivo — seja por limite de orçamento PoE total do switch, PoE desabilitado na porta ou exigência de 802.3at (PoE+) em switch 802.3af.',
        [
          'Anote modelo, patrimônio e especificação de energia do dispositivo (ex.: 802.3af 15,4 W ou 802.3at PoE+ 30 W) e a porta exata do switch onde está conectado.',
          'Confirme se a porta pertence a um switch PoE (alguns switches oferecem PoE apenas nas primeiras portas) e se novos aparelhos foram adicionados recentemente ao mesmo rack.',
          'Se houver necessidade imediata e aprovação de Redes, teste provisoriamente com fonte externa original do aparelho ou injetor PoE homologado compatível com o padrão exigido.',
          'Acione a equipe de Redes para consultar o orçamento PoE consumido no switch e remanejar a carga entre portas ou switches com folga de potência.',
        ],
        'Confirme que o equipamento PoE inicializa sem reiniciar em ciclo, estabiliza o LED de status e recebe IP da VLAN de gerência/voz.',
        'Encaminhe para Redes informando switch, porta, modelo do dispositivo, classe PoE exigida (802.3af/at) e comportamento dos LEDs.',
        { visual: 'n2-infra-rack-switch' },
      ),
      err_disable: r(
        'Porta em err-disable por loop de cabo, BPDU Guard ou Port Security',
        'O switch desativou automaticamente a porta por proteção de camada 2 ao detectar laço físico de cabo, switch não autorizado (BPDU Guard), excesso de endereços MAC (Port Security) ou falha elétrica no par.',
        [
          'Antes de pedir reativação, inspecione fisicamente a mesa e a área afetada: desconecte qualquer cabo em laço (duas pontas plugadas) e remova mini-switches ou roteadores domésticos não homologados.',
          'Troque o patch cord da estação por um cabo sabidamente bom caso o bloqueio tenha ocorrido por erro físico na interface.',
          'Registre a etiqueta do ponto, o endereço MAC do equipamento oficial autorizado e o horário exato em que o link caiu.',
          'Solicite à equipe de Redes verificar o motivo do err-disable nos logs do switch e realizar a reativação controlada da porta (ou ajuste do limite de MAC autorizado, se houver telefone IP + PC em cascata).',
        ],
        'Após a liberação pela equipe de Redes, confirme LED verde estável no switch e na estação, sem novo desarme nos minutos seguintes.',
        'Encaminhe para Redes com switch, porta/etiqueta do ponto, MAC do equipamento oficial e confirmação de que nenhum loop ou hub não autorizado permanece ligado.',
        {
          visual: 'hw-status-leds',
          danger:
            'Nunca solicite religar a porta antes de eliminar fisicamente o loop ou o equipamento não homologado, sob risco de novo bloqueio imediato ou impacto no andar inteiro.',
        },
      ),
      access_trunk: r(
        'Divergência de VLAN ou configuração Access vs Trunk na porta do switch',
        'A porta possui link físico normal, mas está associada à VLAN errada, em modo Trunk onde deveria ser Access (ou o inverso para um Access Point/uplink), impedindo o DHCP ou o acesso ao setor.',
        [
          'Colete a saída de ipconfig /all (IPv4/APIPA, máscara, gateway e endereço MAC) ou o endereço MAC impresso na etiqueta do AP/telefone IP.',
          'Identifique claramente o tipo de equipamento conectado: estação/impressora normalmente usa porta Access na VLAN do setor; Access Point corporativo ou uplink entre switches exige porta Trunk com VLAN nativa e VLANs permitidas; telefone IP + PC exige Access + Voice VLAN.',
          'Encaminhe a evidência à equipe de Redes para ajustar o perfil da porta (Access vs Trunk e VLANs permitidas) conforme o padrão da unidade.',
        ],
        'Após o ajuste de porta, confirme que o equipamento recebe IPv4 válido na faixa correta do setor e alcança o gateway.',
        'Acione Redes informando etiqueta do ponto, switch/porta, MAC do equipamento, IP atual (ou 169.254.x.x) e VLAN/perfil esperado (Access, Voice VLAN ou Trunk).',
        { command: 'ipconfig /all', visual: 'cmd-ipconfig' },
      ),
      politica_porta: r(
        'Porta ativa na VLAN correta; investigar negociação de velocidade, ACL ou 802.1X/NAC',
        'A camada física e o DHCP da VLAN funcionaram, mas o desempenho ou o acesso está restrito por link negociado abaixo do esperado (10/100 Mbps), lista de controle de acesso (ACL) ou quarentena NAC/802.1X.',
        [
          'Execute Get-NetAdapter no PowerShell e verifique se LinkSpeed está em 1 Gbps; se estiver preso em 100 Mbps ou 10 Mbps, substitua o patch cord e revise a porta/cabeamento.',
          'Teste o alcance ao gateway e valide se o perfil de rede e a autenticação 802.1X/certificado de máquina estão íntegros.',
          'Compare o acesso a partir de outro ponto da mesma VLAN para distinguir bloqueio individual de porta (NAC/ACL) de regra geral da sub-rede.',
          'Documente MAC, IPv4, LinkSpeed, porta/etiqueta e destino bloqueado para inspeção fina pela equipe de Redes.',
        ],
        'Confirme LinkSpeed em 1 Gbps, conectividade ao gateway e abertura dos recursos autorizados para o setor.',
        'Encaminhe para Redes/Segurança enviando MAC da interface, IPv4 recebido, LinkSpeed, etiqueta do ponto e o destino/porta que permanece bloqueado.',
        { command: 'Get-NetAdapter', visual: 'cmd-netadapter' },
      ),
    },
  },
  {
    id: 'wifi_corporativo',
    title: 'Wi-Fi corporativo, Access Points e roaming',
    description:
      'AP sem PoE ou uplink, interferência em 2,4 vs 5/6 GHz, queda no roaming entre salas, análise com netsh wlan e saturação de clientes.',
    keywords:
      'wifi wi-fi corporativo access point ap roaming bssid canal 2.4 5 6 ghz interferencia saturacao clientes netsh wlan show interfaces poe sticky client',
    category: 10,
    icon: 'wifi',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    nodes: {
      start: q(
        'O Access Point (AP) do setor está energizado (LED de operação normal) e irradiando o SSID corporativo para os dispositivos próximos?',
        [
          'Observe visualmente o LED do Access Point instalado no teto ou parede (sem usar escadas improvisadas nem puxar o equipamento) e anote o padrão de cor/piscada.',
          'Confira em pelo menos dois dispositivos na mesma sala se o nome da rede (SSID) corporativa aparece disponível para conexão.',
        ],
        'Confirmar se o AP está aceso e transmitindo o SSID separa falta de energia PoE ou queda de uplink na infraestrutura de problemas de rádio, interferência ou roaming.',
        ['O AP está ligado em estado normal e o SSID corporativo aparece nos dispositivos.', 'sinal_banda'],
        ['O AP está apagado, com LED de erro/boot contínuo ou o SSID sumiu para todos naquela área.', 'ap_poe_uplink'],
        {
          visual: 'hw-status-leds',
          learn: {
            purpose:
              'Valida se a infraestrutura física do Access Point (alimentação PoE, uplink e comunicação com a controladora) está de pé antes de analisar qualidade de rádio.',
            eliminates:
              'Descarta AP desligado por falha de PoE/switch ou isolado da controladora, cenário que não pode ser resolvido no notebook do usuário.',
            riskIfSkipped:
              'Reinstalar driver Wi-Fi ou ajustar perfis no Windows enquanto o AP do teto está apagado faz o usuário conectar em um AP de outro andar com sinal péssimo.',
            beginnerTip:
              'Mesmo quando um AP apaga, notebooks ainda podem enxergar o SSID vindo fraco de outra sala — por isso sempre olhe fisicamente o LED do AP da própria área.',
            beginnerTerms: ['LAN', 'VLAN'],
          },
          example: {
            normal: {
              label: 'AP energizado e irradiando SSID',
              output:
                'AP-ANDAR3-SALA02: LED azul/verde fixo (operacional)\nDispositivos na sala listam Corp-WiFi com barra cheia',
              cue: 'O AP está ativo e conectado à rede; a investigação segue para banda, canal, roaming e saturação.',
            },
            abnormal: {
              label: 'AP apagado ou em falha de uplink',
              output:
                'AP-ANDAR3-SALA02: LED totalmente apagado ou piscando âmbar/vermelho em loop\nSSID corporativo ausente ou apenas 1 barra vinda de outra ala',
              cue: 'O ponto de acesso local perdeu alimentação PoE, uplink cabeado ou comunicação com a controladora wireless.',
            },
            tip: 'Anote a etiqueta de patrimônio ou nome colado no chassi/mapa do AP e a sala exata — controladoras corporativas gerenciam dezenas de APs parecidos.',
          },
        },
      ),
      sinal_banda: q(
        'Em netsh wlan, o Wi-Fi está em 5/6 GHz, sinal > 65% e trocando de AP (roaming)?',
        [
          'Abra o Prompt de Comando e execute netsh wlan show interfaces; anote SSID, BSSID (MAC do rádio do AP), Tipo de rádio (802.11n/ac/ax), Canal e Sinal (%).',
          'Verifique se o canal está na faixa de 2,4 GHz (canais 1 a 13, sujeita a forte interferência) em vez de 5/6 GHz (canais 36+), e observe se a conexão cai ou fica presa ao mesmo BSSID fraco ao caminhar entre salas.',
        ],
        'A leitura de BSSID, canal e sinal comprova se há cliente preso a AP distante (sticky client), queda no roaming entre salas ou degradação na banda congestionada de 2,4 GHz.',
        ['Está em 5/6 GHz com sinal forte (> 65%) e roaming normal, mas a navegação/chamada segue instável.', 'saturacao_latencia'],
        ['Sinal abaixo de 65%, preso em 2,4 GHz (canais 1–13) ou sofre quedas ao trocar de sala/AP.', 'roaming_interferencia'],
        {
          command: 'netsh wlan show interfaces',
          visual: 'cmd-wlan',
          learn: {
            purpose:
              'Mede objetivamente a qualidade do enlace de rádio (banda, canal, força de sinal e BSSID) em vez de depender apenas das barrinhas do ícone do Windows.',
            eliminates:
              'Separa problemas de cobertura, interferência em 2,4 GHz e falha de roaming (sticky client) de saturação de clientes no AP ou gargalo de uplink.',
            riskIfSkipped:
              'Sem checar BSSID e canal, um notebook preso a um AP do corredor em 2,4 GHz com 35% de sinal parece “problema geral do Wi-Fi” mesmo com um AP 5 GHz vazio logo acima da mesa.',
            beginnerTip:
              'Canais 1 a 13 são de 2,4 GHz (apenas 3 canais não sobrepostos: 1, 6 e 11 — congestionam muito fácil). Canais 36 em diante são 5 GHz (e 6 GHz no Wi-Fi 6E), com muito mais largura de banda e menos interferência.',
            beginnerTerms: ['LAN', 'MAC (Endereço físico)', 'Latência'],
          },
          example: {
            normal: {
              label: 'Conexão limpa em 5 GHz no AP local',
              output:
                '    SSID                   : Corp-WiFi\n    BSSID                  : 24:5e:be:10:44:a1\n    Tipo de rádio          : 802.11ax\n    Canal                  : 44\n    Sinal                  : 88%',
              cue: 'Rádio moderno em 5 GHz (canal 44) com sinal alto, indicando ótima qualidade de enlace até o AP.',
            },
            abnormal: {
              label: 'Sinal fraco, 2,4 GHz congestionado ou sticky client',
              output:
                '    SSID                   : Corp-WiFi\n    BSSID                  : 24:5e:be:10:11:02\n    Tipo de rádio          : 802.11n\n    Canal                  : 6\n    Sinal                  : 36%',
              cue: 'Cliente preso na faixa de 2,4 GHz (canal 6) com sinal baixo — típico de falha de roaming ou interferência local.',
            },
            tip: 'Para comprovar problema de roaming, rode netsh wlan show interfaces na sala A, caminhe até a sala B e rode novamente comparando se o BSSID mudou ou continuou preso ao AP antigo com sinal baixo.',
          },
        },
      ),
      saturacao_latencia: q(
        'Em ping -n 10 para o gateway padrão, ocorrem perda de pacotes ou picos de latência acima de 30 ms em salas cheias ou horários de pico?',
        [
          'Descubra o IP do Gateway Padrão rodando ipconfig e execute ping -n 10 seguido do gateway real (substituindo 192.168.1.1 pelo gateway da sua sub-rede Wi-Fi).',
          'Anote a latência mínima, máxima e o percentual de pacotes perdidos, correlacionando com a lotação da sala (ex.: reunião com 25+ aparelhos no mesmo AP) ou horário de pico.',
        ],
        'Com sinal forte em 5/6 GHz, latência oscilando e perda de pacotes já no primeiro salto (gateway) apontam saturação de clientes/canal no AP, não problema de cobertura.',
        ['Há perda de pacotes ou picos altos de latência no gateway durante lotação/pico.', 'saturacao_clientes'],
        ['Ping ao gateway permanece estável (< 15 ms e 0% de perda), falhando apenas em sistemas específicos.', 'uplink_ou_app'],
        {
          command: 'ping -n 10 192.168.1.1',
          visual: 'cmd-ping',
          learn: {
            purpose:
              'Mede se o canal de rádio do AP ou o uplink local está congestionado no primeiro salto antes de sair para outros servidores ou internet.',
            eliminates:
              'Separa congestionamento de canal/excesso de clientes simultâneos no AP de lentidão causada por DNS, proxy, firewall ou servidor da aplicação.',
            riskIfSkipped:
              'Trocar DNS ou culpar o sistema em nuvem quando o pacote já se perde entre o notebook e o gateway Wi-Fi impede de resolver travamentos em reuniões.',
            beginnerTip:
              'No Wi-Fi corporativo saudável, o ping até o gateway costuma ficar entre 2 ms e 15 ms com 0% de perda. Picos súbitos para 120 ms ou 10% de perda derrubam chamadas no Teams e travam sessões.',
            beginnerTerms: ['Gateway', 'ICMP', 'Latência'],
          },
          example: {
            normal: {
              label: 'Enlace Wi-Fi estável até o gateway',
              output:
                'Resposta de 10.20.30.1: bytes=32 tempo=4ms TTL=64\nPacotes: Enviados = 10, Recebidos = 10, Perdidos = 0 (0% de perda)\nMínimo = 3ms, Máximo = 9ms, Média = 5ms',
              cue: 'Sem perda e latência baixa e uniforme até o gateway, descartando saturação local do rádio.',
            },
            abnormal: {
              label: 'Picos de latência e perdas por saturação',
              output:
                'Resposta de 10.20.30.1: bytes=32 tempo=148ms TTL=64\nEsgotado o tempo limite do pedido.\nPacotes: Enviados = 10, Recebidos = 8, Perdidos = 2 (20% de perda)',
              cue: 'Perda de pacotes e grande variação de tempo no primeiro salto caracterizam saturação de airtime/clientes no AP ou gargalo de uplink.',
            },
            tip: 'Se o gateway bloquear ICMP na rede Wi-Fi da empresa, valide com Redes um IP interno de referência autorizado antes de concluir perda total.',
          },
        },
      ),
      ap_poe_uplink: r(
        'Access Point sem alimentação PoE, sem uplink ou desconectado da controladora',
        'O AP da área deixou de irradiar o SSID corporativo por perda de energia PoE na porta do switch, cabo estruturado/conector solto ou falha de comunicação com a controladora wireless.',
        [
          'Anote o identificador/patrimônio do AP, a localização exata (prédio, andar, sala) e a cor/comportamento do LED observado.',
          'Consulte no mapa do rack a qual switch e porta PoE o AP está conectado, confirmando se o switch fornece a potência exigida (APs corporativos Wi-Fi 6/6E frequentemente exigem 802.3at PoE+).',
          'Solicite à equipe de Redes verificar o estado da porta (link, PoE, err-disable e modo Trunk com VLAN de gerência do AP) e o status do equipamento na controladora/nuvem.',
          'Como contingência segura, oriente os usuários da sala a utilizar pontos cabeados disponíveis ou área com cobertura de AP operacional.',
        ],
        'Confirme LED operacional estável no AP, reaparecimento do SSID corporativo com sinal forte (> 70%) na sala e conexão normal dos usuários.',
        'Encaminhe para Redes/Infraestrutura com ID e localização do AP, padrão do LED, switch/porta do mapa do rack e quantidade de usuários impactados.',
        { visual: 'hw-network-physical' },
      ),
      roaming_interferencia: r(
        'Falha de roaming (sticky client) ou interferência na banda de 2,4 GHz',
        'O notebook permanece preso a um AP distante ao trocar de sala ou está operando em 2,4 GHz congestionado por canais sobrepostos e fontes externas de interferência.',
        [
          'Colete a saída de netsh wlan show interfaces nos pontos problemáticos registrando BSSID, Canal, Tipo de rádio e Sinal (%) antes e depois do deslocamento entre salas.',
          'Confira no Gerenciador de Dispositivos (devmgmt.msc) se o driver da placa Wi-Fi está atualizado na versão homologada pela TI (drivers antigos costumam segurar o cliente em APs distantes ou falhar em 802.11k/v/r).',
          'Verifique visualmente se existem roteadores/repetidores particulares ou equipamentos gerando interferência em 2,4 GHz no setor (sem desligar ativos sem autorização).',
          'Encaminhe o levantamento de BSSIDs e plantas/salas para a equipe de Redes ajustar potência de transmissão, priorização de 5/6 GHz (band steering) e limiares de roaming na controladora.',
        ],
        'Repita netsh wlan show interfaces andando entre as salas e confirme associação em 5/6 GHz com sinal > 65% e troca limpa de BSSID sem derrubar chamadas.',
        'Acione Redes enviando as saídas de netsh wlan show interfaces por sala (com BSSID, canal e sinal), modelo do notebook e versão do driver Wi-Fi.',
        { command: 'netsh wlan show interfaces', visual: 'cmd-wlan' },
      ),
      saturacao_clientes: r(
        'Saturação de clientes simultâneos ou congestionamento de canal no Access Point',
        'O rádio do AP atingiu alta ocupação de tempo de ar (airtime) devido ao excesso de dispositivos simultâneos, largura de canal excessiva ou interferência co-canal em ambientes densos.',
        [
          'Registre a quantidade aproximada de usuários/dispositivos na sala, o horário de pico, o BSSID/Canal (netsh wlan show interfaces) e os resultados de latência/perda do ping ao gateway.',
          'Para apresentações e videoconferências críticas em auditórios ou salas lotadas, priorize conexão cabeada Ethernet para o equipamento principal.',
          'Solicite à equipe de Redes analisar na controladora a contagem de clientes por rádio, taxa de ocupação do canal (channel utilization) e velocidade do uplink do AP (ex.: se o cabo do AP degradou para 100 Mbps).',
          'Avalie junto a Redes o ajuste de largura de canal (ex.: 20/40 MHz em alta densidade) ou reforço de cobertura com AP adicional na área.',
        ],
        'Repita ping -n 10 ao gateway no horário de pico após os ajustes e confirme latência estável abaixo de 20 ms com 0% de perda.',
        'Encaminhe para Redes com BSSID, canal, sala/auditório, horário de pico, estimativa de dispositivos conectados e log do ping ao gateway.',
        { command: 'ping -n 10 192.168.1.1', visual: 'cmd-ping' },
      ),
      uplink_ou_app: r(
        'Rádio Wi-Fi saudável até o gateway; isolar DNS, proxy, firewall ou aplicação',
        'O enlace sem fio em 5/6 GHz e a comunicação até o gateway estão estáveis sem perda de pacotes — a lentidão ou falha ocorre após a rede Wi-Fi.',
        [
          'Teste a resolução DNS do destino com nslookup e a abertura da porta TCP do serviço com Test-NetConnection -ComputerName example.com -Port 443 (trocando pelo host e porta reais).',
          'Compare o acesso ao mesmo sistema via cabo de rede na mesma VLAN (ou em outro navegador) para verificar se existe regra de proxy/firewall específica para o SSID Wi-Fi.',
          'Se o problema ocorrer apenas em sites externos ou nuvem, valide também se há saturação do link de internet ou inspeção de proxy na unidade.',
        ],
        'Confirme TcpTestSucceeded : True na porta do serviço e abertura normal do sistema no navegador ou aplicativo.',
        'Encaminhe para Redes ou equipe da Aplicação com SSID, IPv4 da estação, comprovação de ping limpo ao gateway e saída do Test-NetConnection.',
        { command: 'Test-NetConnection -ComputerName example.com -Port 443', visual: 'cmd-tnc' },
      ),
    },
  },
  {
    id: 'firewall_nat',
    title: 'Bloqueio de firewall corporativo, NAT e portas',
    description:
      'Isolar firewall local do Windows versus firewall de borda, validar portas TCP com Test-NetConnection e coletar dados para abertura de regra.',
    keywords:
      'firewall corporativo borda windows defender nat snat dnat porta tcp udp bloqueio regra acl test-netconnection origem destino protocolo',
    category: 10,
    icon: 'shield',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    danger:
      'Nunca desative permanentemente o Firewall do Windows nem peça regras genéricas (“liberar tudo”); toda exceção de porta exige escopo mínimo e aprovação de Segurança/Redes.',
    nodes: {
      start: q(
        'O endereço de destino resolve para o IP esperado, mas Test-NetConnection retorna TcpTestSucceeded : False na porta do serviço?',
        [
          'Abra o PowerShell e execute Test-NetConnection -ComputerName example.com -Port 443 substituindo pelo FQDN/IP e pela porta TCP real do serviço (ex.: 443 HTTPS, 445 SMB, 3389 RDP, 1433 SQL).',
          'Confira duas linhas da saída: RemoteAddress (valida se o DNS retornou o IP correto) e TcpTestSucceeded (True = porta alcançada; False = bloqueio, rota ausente ou serviço parado).',
        ],
        'Test-NetConnection comprova objetivamente se o handshake TCP fecha na porta exata, evitando confundir erro de DNS, proxy HTTP ou aplicação com bloqueio de firewall.',
        ['O IP em RemoteAddress está correto, mas TcpTestSucceeded retornou False.', 'perfil_local'],
        ['TcpTestSucceeded retornou True ou o nome nem resolveu para o IP correto.', 'nao_e_porta'],
        {
          command: 'Test-NetConnection -ComputerName example.com -Port 443',
          visual: 'cmd-tnc',
          learn: {
            purpose:
              'Confirma se o bloqueio está realmente na camada de transporte (porta TCP fechada/filtrada) antes de investigar regras de firewall ou NAT.',
            eliminates:
              'Descarta falha de tradução DNS (quando RemoteAddress nem aparece) e descarta bloqueio de porta quando TcpTestSucceeded já retorna True.',
            riskIfSkipped:
              'Abrir chamado pedindo liberação de firewall quando a porta já está aberta (erro 403/500 da aplicação ou proxy 407) gera devolução do ticket por Segurança.',
            beginnerTip:
              'Ignore “PingSucceeded : False” se “TcpTestSucceeded : True” aparecer logo abaixo: firewalls corporativos quase sempre bloqueiam ping (ICMP) enquanto permitem a porta TCP do sistema.',
            beginnerTerms: ['DNS', 'FQDN', 'IP (Endereço IP)', 'ICMP'],
          },
          example: {
            normal: {
              label: 'Conexão TCP aceita na porta',
              output:
                'ComputerName     : erp.empresa.local\nRemoteAddress    : 10.20.5.40\nRemotePort       : 443\nTcpTestSucceeded : True',
              cue: 'O handshake TCP completou com sucesso, indicando que não há bloqueio de firewall de porta até esse serviço.',
            },
            abnormal: {
              label: 'Falha ao abrir a porta TCP',
              output:
                'WARNING: TCP connect to (10.20.5.40 : 443) failed\nRemoteAddress    : 10.20.5.40\nRemotePort       : 443\nTcpTestSucceeded : False',
              cue: 'O nome resolveu para o IP esperado, mas a conexão TCP não fechou — típico de firewall local, firewall de borda/NAT ou serviço parado.',
            },
            tip: 'Lembre-se de que Test-NetConnection testa apenas portas TCP; para serviços UDP (como NTP 123 ou SNMP 161), valide pelos logs do aplicativo e com a equipe de Redes.',
          },
        },
      ),
      perfil_local: q(
        'O mesmo destino e porta também falham em outra estação autorizada na mesma sub-rede/VLAN e o perfil de rede do Windows está correto?',
        [
          'Na máquina afetada, execute Get-NetConnectionProfile no PowerShell para conferir o campo NetworkCategory (ex.: DomainAuthenticated em rede de domínio, evitando ficar preso em Public por engano) e verifique alertas no Histórico de proteção sem desativar o firewall.',
          'Repita o mesmo comando Test-NetConnection em uma segunda máquina autorizada da mesma VLAN/sub-rede (e compare rede interna vs VPN, se for o caso).',
        ],
        'Comparar duas estações na mesma sub-rede e validar o perfil do Windows isola rapidamente um bloqueio no firewall local do host de uma regra no firewall corporativo de borda ou entre VLANs.',
        ['Falha igual em outra estação da mesma VLAN e o perfil do Windows está correto.', 'borda_nat'],
        ['Outra estação da mesma VLAN conecta (True) ou esta máquina caiu em perfil Public / bloqueio local.', 'firewall_local'],
        {
          command: 'Get-NetConnectionProfile',
          visual: 'win-network',
          learn: {
            purpose:
              'Separa bloqueio no Firewall do Windows / política local da estação de um bloqueio de rede no firewall corporativo ou NAT.',
            eliminates:
              'Evita escalar para Segurança de Borda um caso em que apenas uma estação ficou em perfil Public ou teve o aplicativo barrado localmente.',
            riskIfSkipped:
              'Se o problema for local na estação, a equipe de firewall corporativo não encontrará nenhum pacote bloqueado nos logs da borda.',
            beginnerTip:
              'Quando um PC de domínio não reconhece a rede corporativa ao iniciar, o Windows pode aplicar o perfil “Public”, que é muito mais restritivo para portas internas e compartilhamentos.',
            beginnerTerms: ['GPO (Diretiva de Grupo)', 'LAN', 'VLAN'],
          },
          example: {
            normal: {
              label: 'Perfil corporativo coerente com falha reproduzida no setor',
              output:
                'Name             : empresa.local\nInterfaceAlias   : Ethernet\nNetworkCategory  : DomainAuthenticated\nEstação 2 (mesma VLAN): TcpTestSucceeded : False',
              cue: 'O perfil local está íntegro e o bloqueio se repete em outro host da mesma VLAN, apontando para a rede/borda ou servidor destino.',
            },
            abnormal: {
              label: 'Divergência local na estação',
              output:
                'InterfaceAlias   : Ethernet\nNetworkCategory  : Public\nEstação 2 (mesma VLAN): TcpTestSucceeded : True',
              cue: 'Apenas esta estação falhou ou assumiu perfil Public restrito, isolando a causa no host Windows.',
            },
            tip: 'Não altere manualmente o perfil de rede nem crie regras locais de firewall em equipamentos gerenciados por GPO sem autorização — a política sobrescreve ou viola compliance.',
          },
        },
      ),
      borda_nat: q(
        'O tráfego cruza firewall/NAT/VLANs com o servidor de destino confirmado online?',
        [
          'Confirme com o responsável pela aplicação se o servidor de destino está ligado e escutando ativamente naquela porta (para descartar serviço parado).',
          'Execute tracert -d 192.168.1.1 (trocando pelo IP do destino) e confira com ipconfig se origem e destino estão em sub-redes/VLANs diferentes ou saem pela borda da empresa com tradução NAT para IP público.',
        ],
        'Confirmar que o serviço está no ar e que o pacote atravessa fronteiras de segurança (entre VLANs ou NAT de borda) garante que o pedido de abertura de regra de firewall seja legítimo e completo.',
        ['Serviço ativo no destino, mas tráfego cruza borda/NAT ou VLANs distintas sem regra liberada.', 'regra_firewall'],
        ['Origem e destino estão na mesma rede ou há indício de serviço parado/porta incorreta no destino.', 'servico_destino'],
        {
          command: 'tracert -d 192.168.1.1',
          visual: 'cmd-ping',
          yesLabel: 'Cruza firewall / NAT / VLAN',
          noLabel: 'Mesma rede / serviço parado',
          learn: {
            purpose:
              'Verifica o caminho roteado entre origem e destino e separa ausência de regra em firewall/NAT de um serviço simplesmente desligado no servidor.',
            eliminates:
              'Evita abrir solicitação formal de regra de firewall (GMUD) quando o processo no servidor de destino estava parado ou escutando em outra porta.',
            riskIfSkipped:
              'Solicitar regra de firewall sem confirmar se o destino escuta na porta e qual IP de saída NAT é usado atrasa a análise em dias.',
            beginnerTip:
              'NAT traduz o IP privado da estação (ex.: 10.20.4.85) para o IP público oficial da empresa ao sair à internet. Parceiros externos frequentemente precisam liberar exatamente esse IP público de saída na lista deles.',
            beginnerTerms: ['Gateway', 'NAT', 'VLAN', 'CIDR'],
          },
          example: {
            normal: {
              label: 'Tráfego cruzando gateway/firewall de borda',
              output:
                '  1   1 ms   1 ms   1 ms  10.20.4.1 (Gateway VLAN)\n  2   2 ms   2 ms   2 ms  10.20.0.1 (Firewall de borda)\n  3   *      *      *     Esgotado o tempo limite do pedido.',
              cue: 'O pacote chega até o firewall de borda e não atravessa para o destino externo/outra zona, consistente com regra de firewall ou NAT pendente.',
            },
            abnormal: {
              label: 'Mesmo segmento ou serviço inativo no destino',
              output:
                'Origem: 10.20.4.85/24 -> Destino: 10.20.4.50/24 (mesma VLAN, sem firewall intermediário)\nTcpTestSucceeded : False na porta 8443',
              cue: 'Como ambos estão na mesma sub-rede, não há firewall de borda no meio — o bloqueio está no próprio servidor de destino ou no serviço parado.',
            },
            tip: 'Em tracert, saltos com “* * *” não provam bloqueio sozinhos, mas confirmam a travessia por roteadores e zonas de segurança diferentes.',
          },
        },
      ),
      nao_e_porta: r(
        'Porta TCP liberada (sem bloqueio de porta) ou falha prévia de DNS',
        'O teste mostrou que ou o nome não foi traduzido para o IP correto no DNS, ou a porta TCP já está aberta e o impedimento está em proxy, certificado HTTPS, autenticação ou erro interno da aplicação.',
        [
          'Se RemoteAddress falhou ou devolveu IP divergente, execute nslookup example.com (com o FQDN real) e trate primeiro a resolução DNS ou o perfil de VPN.',
          'Se TcpTestSucceeded retornou True, o firewall já permitiu a conexão na porta: inspecione o erro exato no navegador ou aplicativo (ex.: HTTP 403, 407 Proxy, 500 ou alerta de certificado SSL).',
          'Em redes com proxy corporativo obrigatório, valide o acesso também no navegador homologado para verificar se há bloqueio por categoria de URL ou inspeção TLS.',
        ],
        'Confirme tradução DNS correta e registre o código de erro exato da camada de aplicação ou o carregamento bem-sucedido do sistema.',
        'Encaminhe para Redes/Proxy ou suporte da Aplicação enviando a saída do nslookup, o resultado TcpTestSucceeded : True e o print da mensagem de erro.',
        { command: 'nslookup example.com', visual: 'cmd-nslookup' },
      ),
      firewall_local: r(
        'Bloqueio no Firewall do Windows, perfil de rede Public ou agente de segurança local',
        'Outras estações da mesma VLAN conseguem acessar o serviço normalmente, indicando que o impedimento está restrito ao Firewall do Windows, ao perfil de rede incorreto ou a política de segurança (EDR/GPO) nesta máquina.',
        [
          'Confira o NetworkCategory retornado por Get-NetConnectionProfile: se a máquina de domínio caiu em Public, valide a comunicação com o Controlador de Domínio e a política de identificação de rede.',
          'Abra Segurança do Windows › Histórico de proteção (e, se autorizado, logs de firewall no Visualizador de Eventos) para identificar se o executável ou a porta foi bloqueado localmente.',
          'Verifique se o aplicativo está instalado no caminho homologado pela empresa e se todas as GPOs estão atualizadas.',
          'Acione N2 Windows ou Segurança da Informação com o nome do executável, porta, perfil de rede e print do bloqueio — nunca desative o Firewall do Windows como solução.',
        ],
        'Após o ajuste autorizado de perfil ou política, reteste Test-NetConnection e confirme TcpTestSucceeded : True com o firewall ativo.',
        'Encaminhe para Segurança/N2 Windows informando hostname, usuário, resultado de Get-NetConnectionProfile, executável/porta bloqueada e horário do teste.',
        {
          command: 'Get-NetConnectionProfile',
          visual: 'win-defender',
          danger:
            'Não desative o Windows Defender Firewall nem o antivírus/EDR corporativo sem autorização formal de Segurança.',
        },
      ),
      regra_firewall: r(
        'Regra de firewall corporativo ou mapeamento NAT pendente de liberação',
        'A porta falha de forma consistente em toda a sub-rede/VLAN ao cruzar o firewall de borda ou entre zonas de segurança, exigindo análise de logs de bloqueio e abertura de regra formal.',
        [
          'Monte o pacote completo de coleta obrigatório para Segurança/Redes: IP/sub-rede de origem (e IP público de saída NAT, quando externo), IP/FQDN de destino, porta e protocolo (TCP ou UDP), sentido do tráfego e horário exato com fuso da tentativa falha.',
          'Inclua a justificativa de negócio e o responsável/dono do sistema para aprovação da mudança conforme política de menor privilégio.',
          'Em acessos externos publicados ou enviados a parceiros, confirme com Redes qual IP público de NAT (SNAT/DNAT) está mapeado para o ambiente.',
          'Assim que a regra ou NAT for implementado, execute novamente Test-NetConnection para validar a liberação ponta a ponta.',
        ],
        'Execute Test-NetConnection -ComputerName <destino> -Port <porta> após a mudança e confirme TcpTestSucceeded : True e funcionamento da aplicação.',
        'Abra solicitação para Segurança/Redes (GMUD/ticket) contendo origem, destino, porta/protocolo, NAT envolvido, horário exato do teste falho e aprovação do gestor da área.',
        { command: 'Test-NetConnection -ComputerName example.com -Port 443', visual: 'cmd-tnc' },
      ),
      servico_destino: r(
        'Serviço parado no servidor de destino, porta incorreta ou firewall do próprio host destino',
        'Não há firewall de borda bloqueando o trajeto (ou o servidor não confirmou escuta ativa), apontando que o serviço de destino está parado, configurado em outra porta ou filtrado pelo firewall local do próprio servidor.',
        [
          'Valide com a equipe responsável pelo servidor se o serviço/aplicação está em execução e escutando na interface de rede correta (e não apenas em localhost 127.0.0.1).',
          'Confirme na documentação oficial se o número da porta TCP/UDP informada pelo usuário está correto.',
          'Peça à equipe do servidor para testar a porta a partir de um host na mesma VLAN e conferir o firewall local do servidor destino.',
        ],
        'Após o serviço ser iniciado ou a porta corrigida no servidor, reteste Test-NetConnection e confirme TcpTestSucceeded : True.',
        'Encaminhe para a equipe de Servidores/Aplicação enviando IP de origem testado, IP/FQDN e porta do destino, horário do teste e saída completa do Test-NetConnection.',
        { command: 'Test-NetConnection -ComputerName example.com -Port 443', visual: 'cmd-tnc' },
      ),
    },
  },
  {
    id: 'nobreak_rack',
    title: 'Nobreak (UPS), energia de rack e contingência de link',
    description:
      'Alerta sonoro ou LED de sobrecarga/bateria no UPS, failover para link secundário e inspeção visual segura sem abrir equipamentos elétricos.',
    keywords:
      'nobreak ups energia rack bateria sobrecarga overload alarme bipe failover contingencia link secundario redundancia eletrica ont fibra los',
    category: 10,
    icon: 'power',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    danger:
      'NUNCA abra o gabinete de um nobreak (UPS), PDU ou fonte elétrica — há risco grave de choque elétrico mesmo desconectado da tomada. Diante de cheiro de queimado, fumaça, aquecimento anormal ou vazamento de bateria, afaste-se e acione imediatamente Infraestrutura/Predial.',
    nodes: {
      start: q(
        'O nobreak (UPS) do rack está emitindo alerta sonoro, exibindo LED vermelho/âmbar de falha ou operando em modo bateria?',
        [
          'Faça apenas inspeção visual e auditiva segura pela frente do rack, sem abrir tampas nem tocar em barramentos: leia o visor LCD e os LEDs do UPS (Online/Rede, Bateria, Sobrecarga/Overload, Replace Battery/Fault).',
          'Verifique se houve queda ou oscilação elétrica no andar e se os ativos críticos do rack (firewall, switch core, modems/ONTs) permanecem com LEDs de alimentação acesos.',
        ],
        'Confirmar o estado elétrico do UPS primeiro protege switches e servidores contra desligamento abrupto e separa incidente de energia de falha exclusiva nos links de internet.',
        ['O UPS está apitando, operando na bateria ou exibindo alerta de sobrecarga/falha.', 'tipo_alerta_ups'],
        ['O UPS está em modo Online normal (verde) e os equipamentos estão ligados, mas o acesso externo parou ou degradou.', 'failover_link'],
        {
          visual: 'n2-infra-rack-switch',
          learn: {
            purpose:
              'Verifica imediatamente a saúde elétrica do rack para decidir se a prioridade é preservar autonomia/equipamentos ou diagnosticar contingência de link WAN.',
            eliminates:
              'Evita gastar tempo testando rotas e operadoras enquanto o rack inteiro está prestes a desligar por falta de energia ou sobrecarga no nobreak.',
            riskIfSkipped:
              'Ignorar um UPS apitando em modo bateria pode resultar na queda abrupta de switches, servidores e bancos de dados quando a autonomia zerar.',
            beginnerTip:
              'No painel do nobreak, LED verde fixo (“Online”) indica alimentação normal da concessionária; LED âmbar com bipes regulares indica modo bateria; LED vermelho com bipe contínuo costuma indicar sobrecarga ou falha crítica.',
            beginnerTerms: ['LAN', 'Gateway'],
          },
          example: {
            normal: {
              label: 'UPS em modo Online estável',
              output:
                'Visor UPS: ONLINE · Carga 42% · Bateria 100%\nLED verde fixo, sem alarme sonoro; switches e modems acesos',
              cue: 'A alimentação elétrica do rack está estável, permitindo focar nos links de dados e failover.',
            },
            abnormal: {
              label: 'UPS em alarme ou operando em bateria',
              output:
                'Visor UPS: ON BATTERY (14 min restantes) ou OVERLOAD / REPLACE BATTERY\nLED âmbar/vermelho aceso com bipes intermitentes ou contínuos',
              cue: 'Há evento elétrico ativo ou falha no nobreak que exige ação imediata com segurança.',
            },
            tip: 'Fotografe o visor LCD e os LEDs do nobreak à distância segura — a mensagem exata e o percentual de carga ajudam muito a Manutenção Predial e Infraestrutura.',
          },
        },
      ),
      tipo_alerta_ups: q(
        'O alerta do UPS indica falta de energia da rede elétrica (modo bateria) em vez de sobrecarga ou defeito interno de bateria?',
        [
          'Observe o ícone e a mensagem no painel do UPS: “On Battery” com bipes espaçados indica queda na tomada/circuito elétrico; “Overload” (sobrecarga), “Replace Battery” ou “Fault” com a luz do setor acesa indica excesso de carga ou bateria degradada.',
          'Confira visualmente (sem mexer em fiação exposta) se o plugue principal do UPS está bem encaixado na tomada dedicada e se nenhum aparelho não autorizado (ex.: impressora laser) foi ligado na régua do nobreak.',
        ],
        'Diferenciar falta de energia externa de sobrecarga ou bateria vencida define se o foco é acionar Predial/gerador e preparar desligamento ordenado ou corrigir carga e trocar banco de baterias.',
        ['Queda no circuito elétrico: UPS está sustentando o rack na bateria.', 'modo_bateria'],
        ['Energia elétrica presente, porém UPS acusa Overload, Replace Battery ou Fault.', 'sobrecarga_bateria'],
        {
          visual: 'n2-infra-rack-switch',
          yesLabel: 'Em bateria (falta energia)',
          noLabel: 'Sobrecarga ou bateria ruim',
          learn: {
            purpose:
              'Separa falta de alimentação externa no circuito do rack de problema interno de capacidade ou desgaste do próprio nobreak.',
            eliminates:
              'Evita solicitar troca de baterias quando o disjuntor da sala desarmou — ou esperar a energia voltar quando o UPS está em sobrecarga contínua.',
            riskIfSkipped:
              'Deixar uma impressora laser ligada no nobreak do rack gera picos de corrente no fusor que derrubam o UPS por sobrecarga mesmo com energia elétrica normal.',
            beginnerTip:
              'Impressoras laser, aquecedores e cafeteiras nunca devem ser ligados em nobreaks de TI: o pico de energia que puxam ultrapassa rapidamente a capacidade em VA/Watts do UPS.',
            beginnerTerms: ['LAN'],
          },
          example: {
            normal: {
              label: 'Operação em modo bateria por queda elétrica',
              output:
                'Visor UPS: ON BATTERY · Entrada: 0 V · Carga: 45% · Autonomia: 18 min\nTomadas comuns do andar também sem energia',
              cue: 'O UPS está cumprindo seu papel durante falta de energia externa; a prioridade é restaurar o circuito e acompanhar a autonomia.',
            },
            abnormal: {
              label: 'Alerta de sobrecarga ou bateria degradada',
              output:
                'Visor UPS: OVERLOAD (108%) ou REPLACE BATTERY / FAULT · Entrada: 220 V\nBipe contínuo mesmo com energia elétrica normal na sala',
              cue: 'Há excesso de carga conectada ou degradação interna das baterias/eletrônica do nobreak.',
            },
            tip: 'Nunca pressione o botão de desligamento do UPS nem troque tomadas de ativos críticos em produção sem orientação de Infraestrutura.',
          },
        },
      ),
      failover_link: q(
        'Com energia normal no rack, a unidade ainda tem saída externa por rota reserva (failover)?',
        [
          'Execute tracert -d 8.8.8.8 (ou outro IP externo autorizado) no Prompt de Comando e observe se o tráfego ultrapassa o firewall de borda seguindo por outra operadora ou com latência mais alta que o normal.',
          'Faça inspeção visual nos modems/ONTs do link principal e do link secundário (contingência/4G/5G): observe se o LED LOS está vermelho piscando (indício de rompimento de fibra) ou se a porta WAN apagou.',
        ],
        'Confirmar se o failover assumiu automaticamente separa operação degradada em contingência (exigindo reparo do link principal) de indisponibilidade total da saída externa.',
        ['Há conectividade externa ativa (porém mais lenta ou por rota reserva), confirmando failover.', 'contingencia_ativa'],
        ['O tráfego não sai após o firewall/gateway interno; ambos os links falharam ou o failover não virou.', 'falha_links'],
        {
          command: 'tracert -d 8.8.8.8',
          visual: 'cmd-ping',
          yesLabel: 'Sai por link reserva',
          noLabel: 'Sem saída externa total',
          learn: {
            purpose:
              'Confirma se o link secundário (contingência) assumiu o roteamento da unidade após queda do link principal ou oscilação elétrica.',
            eliminates:
              'Separa lentidão esperada do link reserva (banda menor ou reconexão de VPN) de queda total de conectividade da filial.',
            riskIfSkipped:
              'Não perceber que o link principal caiu porque o failover segurou a operação deixa a empresa sem redundância até o segundo link também cair.',
            beginnerTip:
              'Em equipamentos ópticos (ONT/conversores de fibra), o LED “LOS” (Loss of Signal) piscando em vermelho indica perda de sinal luminoso na fibra da operadora — não desconecte nem olhe dentro do conector óptico.',
            beginnerTerms: ['Gateway', 'Latência', 'NAT', 'VPN'],
          },
          example: {
            normal: {
              label: 'Failover operando pelo link reserva',
              output:
                '  1   1 ms   1 ms   1 ms  10.20.4.1\n  2   3 ms   2 ms   3 ms  10.20.0.1\n  3  42 ms  45 ms  43 ms  177.x.x.1 (Operadora B - Contingência)\nModem Link A: LED LOS vermelho piscando',
              cue: 'A unidade segue navegando pela operadora secundária enquanto o link principal apresenta perda de sinal.',
            },
            abnormal: {
              label: 'Sem saída externa em ambos os links',
              output:
                '  1   1 ms   1 ms   1 ms  10.20.4.1\n  2   *      *      *     Esgotado o tempo limite do pedido.\n  3   *      *      *     Esgotado o tempo limite do pedido.',
              cue: 'Nenhum pacote alcança a internet após o gateway local, indicando falha simultânea nos links ou failover travado.',
            },
            tip: 'Quando a unidade vira para o link de contingência, o IP público de saída (NAT) muda — serviços externos que filtram por IP fixo ou túneis VPN podem exigir atenção da equipe de Redes.',
          },
        },
      ),
      modo_bateria: r(
        'Rack operando em bateria (UPS) devido a queda no circuito elétrico',
        'A alimentação elétrica da rede predial foi interrompida e o nobreak está sustentando o rack com autonomia limitada.',
        [
          'Registre imediatamente o horário da queda, o percentual de bateria e os minutos de autonomia exibidos no painel do UPS.',
          'Acione a Manutenção Predial para verificar queda geral, disjuntor desarmado ou entrada do gerador — nunca manipule quadros elétricos sem habilitação.',
          'Notifique Infraestrutura/Redes para monitorar a autonomia e, caso o tempo restante se aproxime do limite crítico, executar desligamento ordenado de servidores e storages antes que a bateria acabe.',
          'Quando a energia elétrica retornar, confirme que o UPS voltou para modo Online (verde), iniciou a recarga e que switches, APs e links voltaram ao normal.',
        ],
        'Confirme visor do UPS em modo Online, carga de bateria subindo e conectividade normal da unidade.',
        'Acione imediatamente Manutenção Predial e Infraestrutura informando local do rack, modelo/patrimônio do UPS, carga (%) e autonomia estimada restante.',
        {
          visual: 'n2-infra-rack-switch',
          danger:
            'Nunca abra o nobreak nem tente rearmar disjuntores em painéis elétricos sem habilitação técnica.',
        },
      ),
      sobrecarga_bateria: r(
        'Sobrecarga (Overload) ou falha de baterias no nobreak do rack',
        'O nobreak está operando acima da capacidade nominal ou com banco de baterias degradado/falha interna, gerando risco iminente de corte súbito de energia do rack.',
        [
          'Anote modelo, patrimônio, potência nominal (VA) e a mensagem/código exato do visor (Overload, Replace Battery ou Fault) sem abrir o gabinete.',
          'Verifique visualmente se algum equipamento não crítico de alto consumo (como impressora laser ou ventilador) foi plugado por engano no nobreak e desconecte apenas periféricos não críticos com autorização.',
          'Não desconecte servidores, firewalls ou switches em produção sem janela combinada; solicite atuação urgente de Infraestrutura/Elétrica para redistribuição de carga ou troca de baterias/UPS usando procedimento seguro de bypass.',
          'Monitore sinais de risco físico (calor excessivo, odor ou ruído incomum); havendo qualquer sinal, isole a área e acione emergência predial.',
        ],
        'Após intervenção elétrica/manutenção autorizada, confirme carga abaixo de 70%–80%, bateria 100% saudável e ausência de alarmes no painel.',
        'Abra chamado crítico para Infraestrutura e Manutenção Elétrica com foto do visor/LEDs, código de falha, patrimônio do UPS e lista dos ativos críticos alimentados pelo rack.',
        {
          visual: 'n2-infra-rack-switch',
          danger:
            'Risco elétrico severo: nunca abra o nobreak nem substitua baterias internas sem equipe especializada e equipamento desenergizado conforme norma.',
        },
      ),
      contingencia_ativa: r(
        'Failover ativo operando pelo link secundário de contingência',
        'O link principal caiu (ex.: rompimento de fibra ou falha na operadora), mas a redundância virou o tráfego automaticamente para o link secundário.',
        [
          'Registre visualmente o estado dos LEDs do modem/ONT do link principal (Power, PON, LOS, WAN) sem desconectar patch cords ópticos (SFP/fibra).',
          'Informe à equipe de Redes o horário da virada e os LEDs observados para abertura de chamado junto à operadora principal com número de circuito/designação.',
          'Alinhe com os setores afetados sobre possível redução temporária de banda e valide se túneis VPN, VoIP ou integrações que dependem do IP público fixo do link principal precisam de reconexão.',
          'Acompanhe com Redes o retorno automático ou controlado (failback) assim que a operadora normalizar o link principal.',
        ],
        'Confirme estabilização do link principal (LED LOS apagado, PON/WAN verde) e retorno da rota normal em tracert -d 8.8.8.8.',
        'Acione Redes informando unidade, estado dos LEDs do modem principal e reserva, horário da virada e saída do tracert comprovando o link ativo.',
        { command: 'tracert -d 8.8.8.8', visual: 'cmd-ping' },
      ),
      falha_links: r(
        'Indisponibilidade total de saída externa ou failover inoperante',
        'Apesar da energia normal no rack, a unidade não consegue alcançar a internet — ambos os links WAN estão fora do ar, o firewall de borda travou ou o failover não assumiu.',
        [
          'Inspecione visualmente os LEDs de energia, PON/LOS e interface WAN dos equipamentos das duas operadoras (principal e contingência) e do firewall de borda.',
          'Teste o ping para o gateway interno (LAN) para separar queda do switch core/firewall local de falha exclusiva na saída WAN.',
          'Não reinicie o firewall de borda nem modems corporativos sem orientação da equipe de Redes (isso pode apagar diagnósticos em memória ou derrubar túneis).',
          'Acione Redes com prioridade alta enviando foto dos LEDs dos equipamentos WAN, saída do tracert, teste do gateway interno e horário exato da parada.',
        ],
        'Confirme restauração da rota externa em tracert -d 8.8.8.8 e normalização dos serviços corporativos da unidade.',
        'Escale imediatamente para Redes/Operações com unidade afetada, horário exato, leitura dos LEDs dos dois links e confirmação do alcance ao gateway local.',
        { command: 'tracert -d 8.8.8.8', visual: 'cmd-ping' },
      ),
    },
  },
  {
    id: 'telefonia_voip',
    title: 'Telefone IP / VoIP sem registro ou voz picotada',
    description:
      'Alimentação PoE do ramal, separação de VLAN de voz vs dados, diagnóstico de latência/jitter/QoS e teste de alcance ao PBX/SBC.',
    keywords:
      'telefone ip voip ramal sip sem registro voz picotada robotizada mudo one-way jitter latencia qos vlan voz pbx sbc poe rtp',
    category: 10,
    icon: 'radio',
    tier: 'N2',
    platform: 'Rede/Infra',
    specialty: 'rede-infra',
    nodes: {
      start: q(
        'O telefone IP liga normalmente (visor aceso) e exibe no menu de rede um endereço IPv4 da VLAN de voz?',
        [
          'Verifique na traseira do telefone se o cabo vindo da parede está plugado na porta LAN/SW (e não na porta PC) e confirme se o visor acendeu via PoE ou fonte externa original.',
          'Acesse o menu de Status/Rede no visor do aparelho e confira se ele recebeu um endereço IPv4 pertencente à faixa da VLAN de voz (e não 0.0.0.0, “Sem rede” ou IP da VLAN de dados).',
        ],
        'Sem energia PoE, com porta LAN/PC invertida ou preso na VLAN de dados, o aparelho não consegue baixar o perfil nem conversar com o servidor PBX/SBC.',
        ['Aparelho ligado e com endereço IPv4 válido da VLAN de voz.', 'registro_ou_voz'],
        ['Visor apagado, preso em “Sem rede/Obtendo IP” ou recebeu IP fora da VLAN de voz.', 'energia_vlan_voz'],
        {
          visual: 'hw-rj45-leds',
          learn: {
            purpose:
              'Valida as duas pré-condições físicas e lógicas de qualquer ramal IP: alimentação elétrica (PoE/fonte) e ingresso correto na VLAN de voz.',
            eliminates:
              'Descarta cabo conectado na porta PC do telefone, falta de PoE na porta do switch ou ausência de configuração de Voice VLAN antes de investigar SIP.',
            riskIfSkipped:
              'Abrir chamado de telefonia por “ramal fora do ar” quando o cabo foi ligado na porta PC do aparelho após uma limpeza da mesa atrasa uma correção de 1 minuto.',
            beginnerTip:
              'A maioria dos telefones IP corporativos tem duas portas RJ-45 atrás: “LAN/SW” (recebe o cabo da parede com PoE) e “PC” (saída em cascata para ligar o computador da mesa). Inverter as duas derruba o telefone.',
            beginnerTerms: ['DHCP', 'IP (Endereço IP)', 'VLAN'],
          },
          example: {
            normal: {
              label: 'Telefone energizado na VLAN de voz',
              output:
                'Visor: Rede OK · VLAN Voz: 20\nIPv4: 10.20.200.45 · Gateway: 10.20.200.1',
              cue: 'A alimentação PoE e a negociação da VLAN de voz funcionaram corretamente, permitindo seguir para registro SIP ou qualidade da chamada.',
            },
            abnormal: {
              label: 'Sem energia, cabo invertido ou VLAN incorreta',
              output:
                'Visor apagado (sem PoE ou cabo na porta PC)\nou Visor: “Obtendo IP / Sem DHCP” ou IP 10.20.4.x (VLAN de dados)',
              cue: 'O telefone não atingiu a camada de rede da telefonia, apontando para PoE, cabeamento ou Voice VLAN no switch.',
            },
            tip: 'Sempre anote o endereço MAC na etiqueta inferior do telefone IP — ele identifica o aparelho tanto no switch quanto no servidor de provisionamento VoIP.',
          },
        },
      ),
      registro_ou_voz: q(
        'O ramal registra e completa ligações, mas o áudio sai picotado, atrasado, robotizado ou mudo de um lado?',
        [
          'Confira no visor do telefone IP (ou no softphone) se o ramal exibe status “Registrado” e tente realizar uma chamada rápida para outro ramal interno.',
          'Observe se o sintoma é áudio falhando/robotizado/mudo de um lado durante a chamada ou se o aparelho mostra “Sem registro”, “Sem serviço” ou erro SIP (ex.: 408 Timeout / 403 / 503).',
        ],
        'Separar qualidade de mídia RTP (latência, jitter, perda de pacotes e QoS) de falha de registro SIP (alcance ao PBX/SBC ou credencial do ramal) evita testes no protocolo errado.',
        ['Ramal registrado, mas chamadas sofrem cortes, atraso, voz robotizada ou áudio unilateral.', 'qualidade_qos'],
        ['Ramal aparece sem registro ou falha ao discar e completar chamadas.', 'alcance_pbx'],
        {
          visual: 'win-network',
          yesLabel: 'Registra, mas voz ruim/muda',
          noLabel: 'Sem registro / não disca',
          learn: {
            purpose:
              'Diferencia falhas no fluxo de voz (mídia RTP sensível a jitter/QoS/NAT) de falhas na sinalização de registro do ramal (SIP com PBX/SBC).',
            eliminates:
              'Evita reprovisionar um ramal que já está registrado quando a causa real é congestionamento na rede, Wi-Fi saturado ou falta de QoS.',
            riskIfSkipped:
              'Resetar o telefone IP em caso de voz picotada não resolve perda de pacotes na rede e ainda pode apagar o provisionamento do aparelho.',
            beginnerTip:
              'No VoIP, o “registro” (SIP) só avisa ao PBX que o ramal está ativo e inicia a chamada; já a voz em si viaja em pacotes de mídia (RTP) em tempo real, muito sensíveis a atrasos e perdas.',
            beginnerTerms: ['Latência', 'NAT', 'VLAN'],
          },
          example: {
            normal: {
              label: 'Ramal registrado com degradação de mídia',
              output:
                'Visor: Ramal 4120 Registrado · Chamada conectada\nSintoma: voz picotando a cada 3 segundos ou interlocutor não ouve',
              cue: 'A sinalização SIP completou, direcionando a análise para latência, jitter, perda de pacotes, QoS ou NAT/RTP.',
            },
            abnormal: {
              label: 'Ramal sem registro no PBX',
              output:
                'Visor: Ramal 4120 — Sem registro / Sem serviço (Erro SIP 408 / 503)\nNão recebe nem origina ligações',
              cue: 'O telefone não conseguiu autenticar ou alcançar o servidor PBX/SBC.',
            },
            tip: 'Em casos de voz muda de apenas um lado (one-way audio), anote se ocorre entre dois ramais internos ou só em chamadas externas — isso ajuda muito a identificar bloqueio de NAT/RTP.',
          },
        },
      ),
      alcance_pbx: q(
        'O servidor PBX/SBC responde na porta de registro e outros ramais do andar funcionam?',
        [
          'Confirme com Redes/Telefonia o FQDN ou IP do servidor PBX/SBC e execute no PowerShell Test-NetConnection -ComputerName example.com -Port 5061 (substituindo pelo host e porta TCP reais, como 5061 SIP TLS ou 443 provisionamento).',
          'Verifique também se os telefones IP vizinhos no mesmo andar/switch continuam registrados normalmente ou se perderam registro ao mesmo tempo.',
        ],
        'Testar o alcance ao PBX/SBC e comparar com outros ramais do setor separa queda de rota/firewall ou parada do servidor de telefonia de erro individual de provisionamento neste ramal.',
        ['PBX/SBC responde e ramais vizinhos operam normalmente, mas este ramal segue sem registro.', 'provisionamento_ramal'],
        ['PBX/SBC inacessível pela rede ou vários ramais do setor perderam registro juntos.', 'pbx_firewall'],
        {
          command: 'Test-NetConnection -ComputerName example.com -Port 5061',
          visual: 'cmd-tnc',
          learn: {
            purpose:
              'Confirma se o problema de registro é isolado em um único aparelho/ramal ou se existe perda de conectividade da rede até o PBX/SBC.',
            eliminates:
              'Separa incidente coletivo de roteamento/firewall/PBX fora do ar de erro pontual de conta SIP, certificado ou MAC não cadastrado no ramal.',
            riskIfSkipped:
              'Tentar reconfigurar um telefone individual quando a rota até o SBC caiu para todo o andar gera trabalho inútil e atrasa o acionamento de Redes.',
            beginnerTip:
              'PBX é a central telefônica corporativa (local ou nuvem) e SBC (Session Border Controller) é o equipamento de borda que protege e interliga as chamadas VoIP entre redes e operadoras.',
            beginnerTerms: ['DNS', 'FQDN', 'Gateway', 'NAT'],
          },
          example: {
            normal: {
              label: 'PBX alcançável e vizinhos operando',
              output:
                'ComputerName     : pbx.empresa.local\nRemotePort       : 5061\nTcpTestSucceeded : True\nRamais vizinhos no setor: Registrados normalmente',
              cue: 'A rede alcança o servidor de telefonia sem bloqueio, isolando a falha no provisionamento ou credencial deste ramal específico.',
            },
            abnormal: {
              label: 'PBX inacessível ou falha em múltiplos ramais',
              output:
                'WARNING: TCP connect to (10.20.50.10 : 5061) failed\nTcpTestSucceeded : False\nVários ramais do andar exibindo “Sem serviço”',
              cue: 'Há perda de conectividade entre a rede do setor e o PBX/SBC, bloqueio de firewall ou indisponibilidade da central.',
            },
            tip: 'Se o ambiente usa apenas SIP sobre UDP 5060 (não testável por TCP), combine a verificação nos ramais vizinhos com a consulta de alcance ao gateway da VLAN de voz e DNS.',
          },
        },
      ),
      energia_vlan_voz: r(
        'Falha de alimentação PoE, porta LAN/PC invertida ou VLAN de voz ausente',
        'O telefone IP não conseguiu inicializar na rede de telefonia por falta de PoE, cabo conectado na porta PC por engano ou falta de configuração de Voice VLAN/DHCP na porta do switch.',
        [
          'Confira na traseira do telefone se o cabo da tomada de parede está firme na porta LAN/SW (a porta PC serve apenas para passagem de dados até o computador).',
          'Substitua o patch cord por um cabo Cat5e/Cat6 testado; se o visor seguir apagado, valide se a porta do switch tem PoE 802.3af ativo (ou teste com a fonte original do modelo).',
          'Se o aparelho ligar mas ficar sem IP ou pegar IP da VLAN de dados, anote a etiqueta do ponto, o MAC do telefone e o IP obtido.',
          'Acione Redes/Telefonia para habilitar Voice VLAN (LLDP-MED/CDP) e conferir o escopo DHCP (incluindo opções de provisionamento, quando usadas) na porta do switch.',
        ],
        'Confirme visor aceso, recebimento de IPv4 da faixa da VLAN de voz e status “Registrado” no ramal.',
        'Encaminhe para Redes/Telefonia informando etiqueta do ponto, switch/porta (se conhecido), modelo/MAC do telefone IP e o IP ou erro exibido no visor.',
        { visual: 'n2-infra-rack-switch' },
      ),
      qualidade_qos: r(
        'Voz picotada, atrasada ou unidirecional por latência, jitter, falta de QoS ou NAT/RTP',
        'O ramal registra normalmente, mas os pacotes de áudio em tempo real sofrem perda, variação de atraso (jitter), falta de priorização QoS ou bloqueio de mídia RTP em travessia NAT.',
        [
          'Execute ping -n 10 até o gateway ou IP interno autorizado do PBX/SBC (trocando 192.168.1.1 pelo destino real) para medir perda de pacotes e variação de latência (jitter) — voz estável exige 0% de perda e baixa oscilação.',
          'Se o usuário utiliza softphone no notebook, teste via cabo Ethernet em vez de Wi-Fi congestionado e verifique se transferências pesadas estão saturando o link da estação ou da filial.',
          'Em caso de áudio mudo apenas de um lado (one-way audio), registre se acontece em ligações internas ou somente externas (indício clássico de NAT, portas RTP bloqueadas ou SIP ALG interferindo no firewall).',
          'Colete dois exemplos recentes com ramal origem, número destino, horário exato e resultado de perda/latência para análise de QoS (DSCP EF) e tráfego RTP por Redes/Telefonia.',
        ],
        'Realize uma ligação de teste de 1 minuto após o ajuste de rede/QoS e confirme áudio bidirecional limpo sem cortes ou atraso.',
        'Encaminhe para Redes e Telefonia informando ramais envolvidos, horários exatos das chamadas ruins, se ocorre em chamadas internas/externas e saída do ping -n 10.',
        { command: 'ping -n 10 192.168.1.1', visual: 'cmd-ping' },
      ),
      provisionamento_ramal: r(
        'Falha de provisionamento, conta SIP ou firmware em ramal individual',
        'A rede alcança o PBX/SBC e outros ramais da mesma área estão operando — a falha está restrita à configuração, credencial SIP, certificado ou associação do MAC deste aparelho.',
        [
          'Anote o número do ramal, modelo, versão de firmware, IP atual e endereço MAC da etiqueta inferior do aparelho, além do código exibido no visor (ex.: 401/403 Unauthorized ou erro de provisionamento).',
          'Confirme que o aparelho não está em meio a atualização de firmware e realize uma reinicialização controlada (desconectando e reconectando o cabo PoE/fonte por 10 segundos) para forçar nova busca de perfil.',
          'Se não registrar após o reinício, não faça reset de fábrica sem autorização da Telefonia (isso pode apagar certificados/URLs de provisionamento).',
          'Encaminhe os dados coletados para a equipe de Telefonia/VoIP validar a associação MAC ↔ ramal e reenviar o provisionamento no PBX.',
        ],
        'Confirme o desaparecimento do alerta no visor, status “Registrado” e conclusão de chamada de teste interna e externa.',
        'Acione Telefonia/VoIP enviando ramal, modelo, MAC do telefone, IP na VLAN de voz, erro exato no visor e confirmação de alcance ao PBX.',
        { command: 'Test-NetConnection -ComputerName example.com -Port 5061', visual: 'cmd-tnc' },
      ),
      pbx_firewall: r(
        'PBX/SBC inacessível, falha de rota da VLAN de voz ou bloqueio SIP/RTP',
        'O setor inteiro perdeu alcance ao servidor PBX/SBC — indicando queda de túnel VPN/MPLS entre matriz e filial, falha na rota da VLAN de voz, bloqueio de firewall (SIP/RTP) ou indisponibilidade do próprio PBX.',
        [
          'Confirme quantos ramais ou andares perderam registro simultaneamente para dimensionar a prioridade do incidente.',
          'Colete IP/sub-rede de origem da VLAN de voz, FQDN/IP do PBX/SBC, saída do Test-NetConnection e o horário exato de início da falha.',
          'Verifique se o acesso à rede de dados comum (internet/sistemas) segue normal — isso ajuda a isolar falha exclusiva da VLAN de voz ou do servidor de telefonia.',
          'Acione Redes e Telefonia em conjunto para revisar roteamento da VLAN de voz, status do túnel matriz-filial, regras de firewall (portas SIP 5060/5061 e faixa RTP), SIP ALG e disponibilidade do PBX/SBC.',
        ],
        'Confirme TcpTestSucceeded : True ao PBX/SBC, registro automático dos ramais do setor e teste de chamada bem-sucedido.',
        'Escale imediatamente para Redes/Telefonia com escopo de ramais afetados, horário de início, sub-rede da VLAN de voz e saída do Test-NetConnection ao PBX/SBC.',
        { command: 'Test-NetConnection -ComputerName example.com -Port 5061', visual: 'cmd-tnc' },
      ),
    },
  },
]
