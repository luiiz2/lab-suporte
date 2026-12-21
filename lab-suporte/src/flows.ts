import { q, result, type Flow } from './model'
import { additional } from './additional'
import { networkAccessFlows } from './catalog/networkAccess'
import { printSystemFlows } from './catalog/printSystem'
import { hardwareMediaFlows } from './catalog/hardwareMedia'
import { appsCloudFlows } from './catalog/appsCloud'
import { corpNetworkFlows } from './catalog/corpNetwork'
import { networkInfraFlows } from './catalog/networkInfra'
import { identityAdFlows } from './catalog/identityAd'
import { microsoft365Flows } from './catalog/microsoft365'
import { multiVendorFlows } from './catalog/multiVendor'
import { linuxSupportFlows } from './catalog/linuxSupport'
import { advancedN2Flows } from './catalog/advancedN2'
import { normalize } from './tickets'
export * from './model'

const internet: Flow = {
  id: 'rede',
  title: 'Sem internet',
  description: 'Wi-Fi, cabo de rede, IP, gateway e DNS.',
  keywords: 'gateway ip dhcp link ethernet navegador site roteador wifi wi-fi ping dns apipa internet rede sem acesso',
  nodes: {
    start: q(
      'A conexão é por Wi-Fi ou cabo?',
      [
        'Windows + I › Rede e Internet.',
        'Confira se a rede é Wi-Fi ou Ethernet (cabo). Se estiver offline, confirme com o usuário.',
      ],
      'Os primeiros testes mudam totalmente conforme o meio físico: no Wi-Fi checamos sinal e rede escolhida; no cabo, olhamos o conector e o link da porta.',
      ['Conexão por Wi-Fi (sem fio).', 'wifi'],
      ['Conexão por cabo de rede (Ethernet).', 'cabo'],
      { visual: 'win-network', yesLabel: 'Wi-Fi (sem fio)', noLabel: 'Cabo de rede' },
    ),
    wifi: q(
      'O Wi-Fi está na rede certa do setor?',
      [
        'Windows + A › Gerenciar conexões Wi-Fi, ao lado do Wi-Fi.',
        'Confira o nome da rede conectada, mesmo se aparecer “Sem internet”.',
      ],
      'É muito comum o notebook pular para a rede de visitantes ou ficar desconectado ao voltar da suspensão, bloqueando o acesso aos sistemas internos.',
      ['Conectado à rede correta (mesmo mostrando “Sem internet”).', 'ip'],
      ['Desconectado, em outra rede ou a rede não aparece na lista.', 'alcance'],
      {
        visual: 'win-network',
        fallback: {
          title: 'Menu Windows + A não abre ou não mostra o nome da rede?',
          steps: [
            'Abra Windows + R, digite cmd e rode netsh wlan show interfaces para ler o campo “SSID” e “Estado”.',
            'Você também pode conferir em Windows + I › Rede e Internet › Wi-Fi se o botão de Wi-Fi está ligado.',
          ],
          note: 'Se mostrar Estado: desconectado ou outro SSID, volte acima e marque Não.',
        },
      },
    ),
    alcance: q(
      'Outro aparelho próximo encontra essa rede Wi-Fi?',
      [
        'Veja se a rede aparece em outro aparelho próximo. Não precisa conectar.',
        'No PC, confira o Modo Avião em Windows + A e na tecla Fn.',
      ],
      'Comparar com outro aparelho na mesma sala separa em segundos um problema no adaptador deste PC de um roteador ou ponto de acesso (AP) fora do ar.',
      ['A rede aparece normalmente no outro aparelho.', 'adaptador'],
      ['A rede também sumiu no outro aparelho do setor.', 'setor'],
      { visual: 'cmd-wlan' },
    ),
    cabo: q(
      'O Windows detecta o cabo de rede?',
      [
        'Windows + I › Rede e Internet › Ethernet. Leia o status da conexão.',
        'Confira o encaixe do RJ-45 no PC ou dock e veja se o LED acende ou pisca.',
      ],
      'Sem enlace físico (link) entre a placa de rede e o ponto de parede, o Windows nem tenta pedir endereço IP — compensa atacar cabo, porta ou ponto direto.',
      ['Ethernet detectada (mesmo indicando “Sem acesso à internet”).', 'ip'],
      ['Mostra “Cabo desconectado”, “Não conectado” ou adaptador Ethernet sumiu.', 'fisico'],
      { visual: 'hw-rj45-leds' },
    ),
    ip: q(
      'O IPv4 é válido e há Gateway Padrão?',
      [
        'Windows + R › cmd › Enter. Execute ipconfig.',
        'Localize o Wi-Fi ou Ethernet em uso. Ignore “Mídia desconectada”.',
        'Marque Não se o IPv4 começar por 169.254, for 0.0.0.0 ou faltar o Gateway Padrão.',
      ],
      'Sem um IP válido entregue pelo DHCP (serviço que distribui endereços automaticamente) e sem o Gateway Padrão, a máquina fica ilhada e nenhum pacote sai da rede local.',
      ['IPv4 normal (não é 169.254.x.x nem 0.0.0.0) e Gateway Padrão preenchido.', 'gateway'],
      ['IPv4 começa com 169.254.x.x, está em 0.0.0.0 ou Gateway está vazio.', 'dhcp'],
      {
        command: 'ipconfig',
        visual: 'cmd-ipconfig',
        fallback: {
          title: 'Sem acesso ao Prompt de Comando (CMD bloqueado)?',
          steps: [
            'Abra Windows + I › Rede e Internet › clique em Ethernet ou Wi-Fi › Propriedades.',
            'Role até a seção de propriedades de rede e leia “Endereço IPv4” e “Atribuição de IP”.',
            'Se o IPv4 começar por 169.254.x.x ou estiver vazio, volte acima e escolha Não; se estiver válido, escolha Sim.',
          ],
          note: 'Alternativa gráfica: funciona mesmo quando a política da empresa bloqueia o CMD.',
        },
      },
    ),
    gateway: q(
      'O Gateway Padrão responde ao ping?',
      [
        'No cmd, digite ping e o IP do Gateway Padrão visto no ipconfig. Troque o IP do exemplo pelo seu.',
        'Nas quatro linhas, procure resposta do gateway com tempo e TTL. Tempo esgotado ou destino inacessível indicam falha.',
      ],
      'O ping usa pacotes ICMP (mensagens simples de teste de conectividade) para verificar se o PC conversa com o roteador local. Algumas redes bloqueiam ICMP por segurança, então validamos isso no próximo passo se falhar.',
      ['Veio resposta do próprio gateway com tempo (ms) e TTL.', 'externo'],
      ['Só apareceu tempo esgotado, erro geral ou destino inacessível.', 'comparar'],
      {
        command: 'ping 192.168.1.1',
        visual: 'cmd-ping',
        skipTo: 'comparar',
        fallback: {
          title: 'CMD ou ping bloqueados nesta estação?',
          steps: [
            'Abra o navegador da empresa em janela anônima (Ctrl + Shift + N) e tente abrir a intranet ou um sistema interno.',
            'Se abrir normalmente, a rede local está ativa mesmo sem testar ping; caso contrário, escolha Não para isolar a falha sem depender do ping.',
          ],
          note: 'O botão Não já leva para o teste direto de abertura do sistema interno.',
        },
      },
    ),
    comparar: q(
      'Mesmo sem ping, o site ou sistema interno abre?',
      [
        'Abra o site ou sistema interno no navegador.',
        'Pressione Ctrl + F5 para recarregar sem usar o cache.',
      ],
      'Muitos firewalls corporativos bloqueiam ping (ICMP) no roteador, mas deixam o tráfego web (HTTP/HTTPS) passar normalmente. Testar o site evita um falso alarme de rede caída.',
      ['O site ou sistema interno carregou com conteúdo atualizado.', 'app'],
      ['Continua sem abrir ou dá erro de conexão/tempo limite.', 'local'],
      { visual: 'win-network' },
    ),
    externo: q(
      'Um IP externo responde ou os sites abrem em aba anônima?',
      [
        'No cmd, teste ping 8.8.8.8 ou outro IP externo autorizado.',
        'Se o ping falhar, abra dois sites em janela anônima (Ctrl + Shift + N). Basta um teste funcionar.',
      ],
      'Combinar o teste de IP externo com a aba anônima confirma a saída de internet mesmo quando o firewall corporativo filtra ICMP (ping) mas libera navegação web.',
      ['Responde ao ping 8.8.8.8 ou abre sites em aba anônima.', 'dns'],
      ['Nenhum IP externo responde e nenhum site abre na aba anônima.', 'saida'],
      {
        command: 'ping 8.8.8.8',
        commandId: 'ping-external',
        visual: 'cmd-ping',
        fallback: {
          title: 'CMD ou ping bloqueados por política da empresa?',
          steps: [
            'Abra o Chrome ou Edge em janela anônima (Ctrl + Shift + N) e teste dois sites diferentes (ex.: portal da empresa e um site público autorizado).',
            'Se os sites carregarem na aba anônima, a saída externa funciona — volte acima e marque Sim.',
          ],
          note: 'Muitas redes corporativas bloqueiam ping externo (ICMP), mas permitem navegação HTTPS normal.',
        },
      },
    ),
    dns: q(
      'O DNS retorna um IP para o site?',
      [
        'No cmd, execute nslookup seguido do domínio, sem https:// nem barras.',
        'Ignore as duas primeiras linhas. Procure o IP do site no bloco final “Nome / Address”.',
      ],
      'O DNS (Domain Name System) funciona como a agenda telefônica da internet: traduz nomes em números IP. Se o ping por IP funciona e o nslookup falha, o problema é resolução de nomes.',
      ['O bloco final trouxe o nome consultado e pelo menos um endereço IP.', 'app'],
      ['Deu tempo esgotado (timed out), SERVFAIL ou não encontrou o domínio.', 'dnsFalha'],
      {
        command: 'nslookup google.com',
        visual: 'cmd-nslookup',
        fallback: {
          title: 'Sem acesso ao CMD para rodar nslookup?',
          steps: [
            'Abra o Chrome ou Edge em aba anônima (Ctrl + Shift + N) e tente acessar dois sites conhecidos.',
            'Leia o código de erro no rodapé da página: erros como DNS_PROBE_FINISHED_NXDOMAIN ou ERR_NAME_NOT_RESOLVED confirmam falha de DNS (marque Não).',
          ],
          note: 'O código de erro do navegador ajuda a identificar falha de DNS sem precisar do terminal.',
        },
      },
    ),
    adaptador: result(
      'Restabelecer o Wi-Fi neste computador',
      'Como outro aparelho vê a rede, investigue a associação Wi-Fi, o perfil corporativo e o estado do adaptador nesta estação.',
      [
        'Desligue o Modo Avião (Windows + A) e selecione a rede corporativa correta; se pedir senha, deixe o próprio usuário digitar.',
        'Se a rede aparece mas não conecta, anote a mensagem. Confirme com a TI como restaurar o perfil antes de usar “Esquecer”, especialmente em redes com certificado ou perfil gerenciado.',
        'Se nenhuma rede aparecer, abra Gerenciador de Dispositivos › Adaptadores de rede e anote o estado e o código do adaptador. Reative-o apenas se estiver desabilitado e a política permitir.',
        'Se for necessário alternar o adaptador ou reiniciar o PC, combine com o usuário e garanta acesso presencial ou um canal alternativo para retomar o atendimento.',
      ],
      'Confirme se o status volta para “Conectado, seguro” na rede certa e se um site ou sistema interno abre normalmente.',
      'Se continuar sem detectar redes ou sem autenticar, acione Redes/N2 com o SSID, a mensagem, o modelo do notebook e o estado do adaptador. O guia de redefinição abaixo é referência para a equipe autorizada, que deve registrar a configuração e confirmar a restauração antes de qualquer intervenção local.',
      { visual: 'cmd-netreset' },
    ),
    setor: result(
      'Indisponibilidade do Wi-Fi no setor',
      'Como dois equipamentos diferentes no mesmo local não enxergam a rede, o ponto de acesso (AP/roteador) do setor provavelmente perdeu energia, link ou parou de transmitir o sinal.',
      [
        'Anote o nome exato da rede (SSID), a sala/andar e o horário em que o sinal desapareceu.',
        'Se houver cabo de rede disponível na mesa, conecte o notebook no cabo como contorno imediato para o usuário continuar trabalhando.',
        'Se o ponto de acesso no teto ou parede estiver visível, apenas observe se os LEDs estão apagados ou piscando em vermelho/âmbar para informar à equipe de Redes.',
      ],
      'Após a atuação da equipe de Redes, confirme em dois aparelhos do setor se o SSID reapareceu e conecta normalmente.',
      'Acione imediatamente a equipe de Redes/Infra informando o SSID ausente, o local exato (andar/sala/etiqueta do AP se visível) e os dois equipamentos onde a falha foi confirmada.',
      { visual: 'cmd-wlan' },
    ),
    fisico: result(
      'Corrigir conexão física do cabo de rede',
      'O cabo Ethernet está mal encaixado, danificado, ligado em um ponto de parede inativo ou a placa de rede está desabilitada no Windows.',
      [
        'Confira o encaixe e o LED do cabo RJ-45 nas duas pontas. Se estiver em atendimento remoto, combine um canal alternativo antes de retirar o cabo ou testar outro ponto.',
        'Se o notebook estiver em uma dock station USB-C, teste ligar o cabo direto na porta de rede do PC ou troque por um cabo de rede sabidamente bom.',
        'Windows + R › ncpa.cpl e tecle Enter: veja se o ícone Ethernet está cinza (“Desabilitado”); se estiver, clique com o botão direito › Ativar.',
        'Se continuar “Cabo desconectado” mesmo com outro cabo bom, teste em uma tomada de parede vizinha que esteja funcionando.',
      ],
      'Em ncpa.cpl, o adaptador Ethernet deve mudar para “Identificando...” e depois mostrar o nome da rede sem X vermelho.',
      'Se outro cabo funcionar em outro ponto mas não no ponto da mesa, acione Infraestrutura/Redes informando o número da etiqueta do ponto de parede, a sala e o resultado do teste com cabo reserva.',
      { command: 'ncpa.cpl', commandId: 'ncpa-cpl', visual: 'hw-rj45-leds' },
    ),
    dhcp: result(
      'Renovar endereço IP (falha de DHCP / APIPA)',
      'Um IPv4 169.254.x.x pode indicar que a interface não recebeu uma concessão DHCP. A falta de gateway também pode vir da configuração manual ou do escopo da rede.',
      [
        'Em ipconfig /all, confirme “DHCP Habilitado: Sim” no adaptador ativo. Se estiver “Não” (IP fixo), pare aqui e encaminhe a Redes.',
        'Só presencialmente ou com canal alternativo, execute ipconfig /renew "Ethernet" (troque "Ethernet" pelo nome exato do adaptador visto em ipconfig /all, ex.: "Wi-Fi").',
        'Rode ipconfig novamente e confira se o Endereço IPv4 saiu de 169.254.x.x e se o Gateway Padrão foi preenchido.',
        'Se ainda falhar, compare com uma estação do mesmo ponto ou SSID e anote o erro retornado pelo comando.',
      ],
      'Execute ipconfig e confirme IPv4 válido da rede corporativa, Gateway preenchido e acesso a um site ou sistema interno.',
      'Se continuar em 169.254.x.x após renovar o IP e conferir o TCP/IPv4, acione a equipe de Redes levando o endereço físico/MAC (de ipconfig /all), o número do ponto de parede/SSID e se colegas próximos também perderam o IP.',
      { command: 'ipconfig /renew "Ethernet"', commandId: 'ipconfig-renew-targeted', visual: 'cmd-ipconfig-renew' },
    ),
    local: result(
      'Gateway sem resposta e sistema interno inacessível',
      'O ping pode estar filtrado. A falha no sistema também pode envolver rota, DNS, VPN, proxy ou indisponibilidade do próprio serviço.',
      [
        'Confira no ipconfig /all se a interface em uso tem o IPv4, o gateway e os servidores DNS esperados. Registre também o estado da VPN.',
        'Teste outro sistema interno autorizado e compare o mesmo endereço em uma estação do setor com a mesma rede e VPN.',
        'Se só esta estação falhar, registre a mensagem. Só teste outro cabo, Wi-Fi ou reconexão da VPN com acesso presencial ou um canal alternativo.',
      ],
      'Confirme que o sistema interno afetado abre e executa a operação do usuário. Registre o ping como teste complementar.',
      'Se persistir em vários serviços, acione Redes com IPv4, gateway, ponto/SSID, VPN e comparação com outras estações. Se falhar um único sistema, procure o suporte dele.',
      { command: 'ipconfig /all', visual: 'cmd-ipconfig' },
    ),
    saida: result(
      'Rede local OK, mas sem saída para a internet',
      'O computador conversa com o roteador local, mas o tráfego externo está barrado por proxy incorreto, VPN ativa travada, firewall ou queda do link externo da empresa.',
      [
        'Pressione Windows + I › Rede e Internet › Proxy e confira se há um servidor proxy manual ativado indevidamente (só altere se souber o padrão da empresa).',
        'Registre se a VPN está ativa. Só teste fora dela se a política permitir e houver acesso presencial ou um canal alternativo para retomar o atendimento.',
        'Teste a porta HTTPS (443) de um site externo no PowerShell usando o comando abaixo para ver se a saída web está aberta.',
        'Compare em outro computador do mesmo setor se a internet externa também está fora.',
      ],
      'Abra uma aba anônima e confirme se dois sites externos carregam normalmente e sem erro de proxy.',
      'Se nenhum site abrir (especialmente em mais de um PC do setor), acione Redes/Infra com o horário, a saída do Test-NetConnection, o IP da estação e a mensagem exata do navegador.',
      { command: 'Test-NetConnection -ComputerName www.google.com -Port 443', visual: 'cmd-tnc' },
    ),
    dnsFalha: result(
      'Corrigir falha de DNS (nomes de sites não resolvem)',
      'O teste por IP respondeu, mas a consulta DNS falhou. O código retornado e a comparação com nomes conhecidos ajudam a distinguir nome incorreto, servidor indisponível e configuração de rede.',
      [
        'Confira o nome do sistema e rode nslookup para esse nome e para outro endereço conhecido no mesmo ambiente. Registre “Non-existent domain”, timeout ou SERVFAIL conforme a saída.',
        'Rode ipconfig /all e compare os DNS da interface ativa e da VPN com a configuração documentada. Use apenas resolvedores autorizados para nomes internos.',
        'Se o nslookup resolver o nome e apenas os aplicativos continuarem com uma resposta antiga, rode o comando abaixo para limpar o cache DNS do Windows e reabra o aplicativo.',
      ],
      'Rode nslookup <site> sem especificar servidor e confirme se retorna o IP e se o site abre no navegador.',
      'Se o DNS corporativo listado no ipconfig /all continuar dando timeout após limpar o cache, acione Redes/Infra levando o IP do servidor DNS configurado, o domínio testado e o resultado do nslookup.',
      { command: 'ipconfig /flushdns', visual: 'cmd-ipconfig-renew' },
    ),
    app: result(
      'Conexão normal — isolar falha no navegador ou aplicativo',
      'Um teste de acesso ou resolução funcionou. Ainda vale testar o recurso afetado, pois outros caminhos podem usar proxy, DNS ou políticas diferentes.',
      [
        'Teste o mesmo endereço em uma janela anônima (Ctrl + Shift + N) ou em outro navegador homologado. Anote onde a falha aparece.',
        'Se funcionar na aba anônima, comece limpando somente imagens e arquivos em cache. Se precisar apagar dados do site, limite ao endereço afetado e combine antes, pois isso pode encerrar a sessão.',
        'Confira data e hora do Windows perto do relógio: relógio desajustado derruba conexões HTTPS e certificados.',
        'Se for aplicativo desktop (não web), feche-o completamente no Gerenciador de Tarefas (Ctrl + Shift + Esc) e abra novamente.',
      ],
      'Reabra o site ou aplicativo pelo caminho oficial e confirme com o usuário se a tela carrega sem erros.',
      'Se o erro persistir na aba anônima e em outro navegador (enquanto outros sites funcionam), acione o suporte do sistema/aplicativo informando a URL, o código de erro (ex.: HTTP 500/503) e o horário.',
      { visual: 'win-cert-proxy-profile' },
    ),
  },
}

const printer: Flow = {
  id: 'impressora',
  title: 'Impressora não imprime',
  description: 'Fila travada, impressora offline, spooler ou erro no painel.',
  keywords: 'impressão papel toner spooler driver usb imprimir fila offline atolamento impressora',
  nodes: {
    start: q(
      'A impressora está ligada e sem erros no painel?',
      [
        'Confirme o nome ou etiqueta da impressora.',
        'Ative o visor e confira os LEDs. Procure avisos de papel, atolamento, tampa ou toner.',
      ],
      'Qualquer bloqueio físico no painel paralisa a fila inteira no Windows — não adianta reiniciar o PC se a bandeja estiver sem papel ou uma tampa destravada.',
      ['Painel mostra “Pronta” ou em espera, sem luz de alerta.', 'instalada'],
      ['Desligada, sem energia ou exibindo erro/alerta no visor.', 'painel'],
      { visual: 'hw-printer-body' },
    ),
    instalada: q(
      'A impressora instalada está pronta?',
      [
        'Windows + I › Bluetooth e dispositivos › Impressoras e scanners. Selecione a impressora do atendimento pelo nome.',
        'Na tela da impressora, confira o status. Marque a segunda opção se estiver offline, pausada ou ausente da lista.',
      ],
      'Conferir presença e status Online/Offline na mesma tela já separa impressora desconectada/ausente de uma fila ativa que não imprime.',
      ['Está instalada e com status Pronta/Ociosa.', 'fila'],
      ['Não aparece na lista ou mostra Offline / Pausada.', 'conexao'],
      {
        visual: 'win-printer-queue',
        yesLabel: 'Instalada e Pronta',
        noLabel: 'Ausente ou Offline',
        fallback: {
          title: 'Configurações do Windows não abrem a lista de impressoras?',
          steps: [
            'Pressione Windows + R, digite control printers e aperte Enter para abrir Dispositivos e Impressoras clássico.',
            'Ou rode Get-Printer no PowerShell para conferir o campo PrinterStatus (Normal vs. Offline).',
          ],
          note: 'Ícone apagado/esmaecido ou status Offline corresponde à opção Ausente ou Offline.',
        },
      },
    ),
    conexao: q(
      'A impressora usa USB ou rede?',
      [
        'Olhe na parte traseira da impressora ou em Propriedades › aba Portas para saber se usa cabo USB ligado direto neste PC ou conexão em rede (Wi-Fi, cabo LAN ou servidor compartilhado).',
        'Se ela ainda não está instalada no PC, escolha a opção correspondente ao tipo de conexão para adicioná-la ou restabelecer a fila.',
      ],
      'Impressora USB offline envolve cabo, porta USB00x e modo offline local; já impressora de rede/compartilhada envolve IP, porta WSD/TCP ou servidor de impressão.',
      ['Conectada por cabo USB direto neste computador.', 'usbImp'],
      ['Impressora de rede (cabo LAN, Wi-Fi ou servidor compartilhado).', 'redeImp'],
      { visual: 'hw-printer-sensors-rollers', yesLabel: 'Cabo USB direto', noLabel: 'Rede / Wi-Fi / Servidor' },
    ),
    fila: q(
      'Há documento preso em “Erro” ou “Excluindo”?',
      [
        'Em Impressoras e scanners, selecione a impressora e clique em Abrir fila de impressão. Confira o primeiro documento.',
        'Se a fila estiver vazia ou sem bloqueio, marque Fila vazia / livre.',
      ],
      'Um único documento corrompido parado no topo trava todos os demais; identificar isso primeiro evita mexer em driver ou aplicativo à toa.',
      ['Sim, há documento travado em Erro ou Excluindo na fila.', 'travada'],
      ['Não, a fila está vazia (ou sem trabalho travado).', 'teste'],
      {
        visual: 'win-printer-queue',
        yesLabel: 'Há trabalho preso',
        noLabel: 'Fila vazia / livre',
        skipTo: 'teste',
        fallback: {
          title: 'Configurações bloqueadas ou a fila não abriu?',
          steps: [
            'Procure o ícone pequeno de impressora perto do relógio (seta ^ na barra de tarefas) e clique duas vezes nele para ver os documentos pendentes.',
            'Você também pode abrir Windows + R, digitar control printers e clicar duas vezes na impressora.',
          ],
          note: 'Se nenhum documento aparecer preso, volte acima e marque Fila vazia / livre.',
        },
      },
    ),
    teste: q(
      'A página de teste do Windows imprime normalmente?',
      [
        'Em Impressoras e scanners, selecione a impressora e use Imprimir página de teste. Se a opção estiver nas propriedades, abra Propriedades da impressora › Geral.',
        'Observe se o papel sai legível na bandeja ou se o envio falha / sai com caracteres estranhos.',
      ],
      'Se a página de teste do Windows sai normal, impressora, cabo e driver estão bons — o ajuste é só dentro do programa do usuário.',
      ['Sim, a página de teste do Windows imprimiu normalmente.', 'programa'],
      ['Não, nem a página de teste sai (ou sai ilegível).', 'driver'],
      { visual: 'win-printer-queue', yesLabel: 'Página de teste saiu', noLabel: 'Nem página de teste sai' },
    ),
    painel: result(
      'Resolver alerta físico no painel da impressora',
      'O equipamento pausou a operação por uma condição física local (falta de papel, papel preso, tampa destravada, toner esgotado ou falta de alimentação).',
      [
        'Se estiver apagada, confira o cabo de força na traseira da impressora e na tomada/estabilizador e pressione o botão Power.',
        'Leia o aviso exato no visor: reponha papel alinhando as guias da bandeja ou abra e feche firmemente todas as tampas (frontal, traseira e de toner).',
        'Em caso de papel atolado, puxe a folha devagar no sentido de saída com as duas mãos para não rasgar pedaços lá dentro — nunca puxe com força nem toque na área quente do fusor.',
        'Se o alerta continuar preso após resolver, desligue a impressora, aguarde 30 segundos fora da tomada e ligue novamente.',
      ],
      'Confirme se o painel volta para “Pronta” (LED verde/azul fixo) e mande imprimir uma folha de teste.',
      'Se continuar exibindo código numérico de erro (ex.: 50.2, SC-xxx, erro de fusor/scanner) ou não ligar em outra tomada boa, acione a manutenção/outsourcing de impressão informando modelo, número de série/patrimônio e o código do visor.',
      { visual: 'hw-printer-sensors-rollers' },
    ),
    usbImp: result(
      'Tirar impressora USB do modo Offline',
      'O Windows marcou a fila como offline após o cabo USB ser desconectado, a porta mudar de numeração (USB001 para USB002) ou a impressora entrar em suspensão.',
      [
        'Abra a fila de impressão. Se a impressora estiver offline, confira a energia e a conexão USB.',
        'Desconecte o cabo USB do PC, aguarde 5 segundos e ligue direto em outra porta USB traseira da máquina (evite hubs USB ou extensores).',
        'Abra Propriedades da impressora › aba Portas e confira se está marcada uma porta USB ativa (se aparecer “Cópia 1” da impressora em Impressoras e scanners, teste a cópia mais recente).',
        'Se continuar offline, confirme que não há impressões em andamento. Com autorização, reinicie apenas o Spooler desta estação no Prompt de Comando (Administrador).',
      ],
      'Confira se o status volta para “Pronta” e imprima uma página de teste.',
      'Se o computador nem emitir o som de dispositivo conectado ao plugar o USB (nem aparecer em Gerenciador de Dispositivos), teste outro cabo USB; persistindo, acione Suporte de Hardware com modelo da impressora e do PC.',
      { command: 'net stop spooler && net start spooler', commandId: 'net-spooler-restart', visual: 'win-printer-queue' },
    ),
    redeImp: result(
      'Restabelecer comunicação ou mapear impressora de rede',
      'A impressora não estava mapeada neste perfil, mudou de IP, perdeu conexão de rede, ficou presa em porta WSD instável ou o serviço Spooler do Windows travou.',
      [
        'Se a impressora não aparecer, abra Windows + I › Bluetooth e dispositivos › Impressoras e scanners › Adicionar dispositivo. Use a fila oficial da empresa.',
        'Selecione a impressora e abra a fila de impressão. Anote o status e os erros antes de alterar qualquer trabalho.',
        'Descubra o IP da impressora (em Propriedades da impressora › Portas ou imprimindo o relatório de rede no painel dela) e rode ping <IP> no cmd para ver se ela responde na rede.',
        'Compare a mesma fila em outra estação. Se só esta estação falhar, confirme que não há impressões em andamento e, com autorização, reinicie apenas o Spooler local no Prompt de Comando (Administrador).',
      ],
      'Confirme se o status sai de Offline e se a página de teste imprime na impressora correta. Registre o ping como evidência complementar.',
      'Se o ping não responder (ou todos no setor estiverem sem imprimir), acione Redes/Infra de Impressão levando o IP da impressora, o nome da fila/servidor e se o problema afeta mais de um PC.',
      { command: 'net stop spooler && net start spooler', commandId: 'net-spooler-restart', visual: 'cmd-services' },
    ),
    travada: result(
      'Destravar a fila e reiniciar o Spooler de Impressão',
      'Um trabalho em erro ou preso em exclusão pode bloquear a fila. Confirme quem é o dono, qual é a fila e se o problema afeta outras pessoas.',
      [
        'Com o titular, selecione apenas o trabalho dele que está travado e escolha Cancelar. Na fila compartilhada, encaminhe trabalhos de terceiros à equipe de Impressão.',
        'Se ficar preso em “Excluindo...”, confirme se a falha é local. Em uma estação sem trabalhos em andamento, peça autorização e reinicie o Spooler local no Prompt de Comando (Administrador).',
        'Reabra a fila e confirme se o item saiu. Se ainda estiver preso, preserve os demais trabalhos e registre o estado para o suporte.',
        'Se o mesmo arquivo voltar a travar a fila ao reenviar, salve-o como PDF ou marque “Imprimir como imagem” nas opções avançadas do leitor de PDF.',
      ],
      'Envie uma página de teste ou um documento simples de 1 página e confirme se sai rápido sem ficar preso na fila.',
      'Se a fila ficar em um servidor compartilhado e o trabalho travado pertencer a outro usuário (sem permissão local para limpar), acione o N2/Infra de Impressão informando o nome do servidor, o nome da fila e o horário do travamento.',
      {
        command: 'net stop spooler && net start spooler',
        commandId: 'net-spooler-restart',
        visual: 'win-printer-queue',
      },
    ),
    programa: result(
      'Ajustar a impressão dentro do aplicativo',
      'A página de teste confirma que essa fila conseguiu imprimir uma vez. Confira se o aplicativo usa a mesma fila e se as opções ou o arquivo afetam o resultado.',
      [
        'Na tela de impressão do programa (Ctrl + P), confirme se a impressora selecionada no topo é realmente a correta — e não “Salvar como PDF” ou outra fila.',
        'Verifique o intervalo de páginas, o tamanho do papel (A4) e se não há caixas marcadas como “Imprimir em arquivo”.',
        'Se for um PDF travando no navegador, baixe o arquivo, abra no Adobe Reader/Edge e marque em Avançado a opção “Imprimir como imagem”.',
        'Feche e abra novamente o aplicativo (ou teste imprimir o mesmo conteúdo no Bloco de Notas/outro programa) para confirmar.',
      ],
      'Peça ao usuário para imprimir 1 página do documento original e confirme se sai completa na bandeja.',
      'Se apenas um sistema interno (ex.: ERP ou emissor fiscal) não envia para a impressora enquanto Word e navegador imprimem bem, acione o suporte do sistema levando o nome do módulo, o modelo da impressora e eventual código de erro.',
      { visual: 'win-printer-queue' },
    ),
    driver: result(
      'Corrigir porta, instalação, Spooler ou driver da impressora',
      'A fila está vazia ou ausente e nem a página de teste do Windows saiu — aponta para impressora não mapeada, driver corrompido/incompatível, porta trocada ou Spooler travado.',
      [
        'Se faltar a impressora, abra Windows + I › Bluetooth e dispositivos › Impressoras e scanners › Adicionar dispositivo. Selecione apenas a impressora autorizada.',
        'Confira se a falha ocorre só nesta estação. Sem impressões em andamento e com autorização, reinicie apenas o Spooler local no Prompt de Comando (Administrador).',
        'Em Propriedades da impressora › aba Portas, confira se a porta marcada bate com o IP atual ou a porta USB correta; desmarque “Ativar suporte bidirecional” se a impressão falhar de forma intermitente.',
        'Em Propriedades da impressora › aba Avançado, confira qual driver está selecionado e reinstale usando o driver oficial do fabricante se persistir.',
      ],
      'Envie novamente a página de teste do Windows e confirme se o texto sai limpo e legível.',
      'Se precisar de privilégio de administrador para trocar o driver ou se o erro acontecer em vários computadores com a mesma fila, acione o N2 levando o modelo da impressora, o driver listado na aba Avançado e a porta configurada.',
      { command: 'net stop spooler && net start spooler', commandId: 'net-spooler-restart', visual: 'win-printer-queue' },
    ),
  },
}

const slow: Flow = {
  id: 'lento',
  title: 'Computador lento',
  description: 'Travamentos, demora para abrir programas, disco ou memória em 100%.',
  keywords: 'cpu ram hd ssd desempenho login programa windows travando lento gerenciador tarefas disco 100',
  nodes: {
    start: q(
      'O PC está lento em todas as tarefas?',
      [
        'Durante a lentidão, abra o Bloco de Notas (Windows + R › notepad) e uma pasta (Windows + E).',
        'Marque a segunda opção se só ficar lento ao ligar ou em um programa.',
      ],
      'Separar lentidão geral do Windows de um atraso pontual evita investigar hardware e recursos quando o problema está só em um app ou no boot.',
      ['O Windows inteiro fica lento de forma contínua durante o uso.', 'disco'],
      ['Só demora nos primeiros minutos ao ligar ou só trava em um aplicativo.', 'inicio'],
      {
        visual: 'win-taskmgr',
        yesLabel: 'Sim, no sistema todo',
        noLabel: 'Não, é pontual (boot ou 1 app)',
        skipTo: 'disco',
      },
    ),
    inicio: q(
      'O PC fica lento ao ligar ou só em um programa?',
      [
        'Confirme com o usuário se o computador só demora 2–5 minutos após entrar na tela inicial e depois trabalha normal (excesso de programas no boot).',
        'Se o PC inicia rápido e só congela dentro de um único software/navegador, escolha a opção do programa.',
      ],
      'Excesso de programas na inicialização se resolve em Aplicativos de Inicialização; já um único aplicativo travando se isola sem mexer no resto do PC.',
      ['Só demora nos primeiros minutos ao ligar/entrar; depois normaliza.', 'login'],
      ['O PC inicia bem e trava apenas em um programa específico.', 'programa'],
      { visual: 'win-startup', yesLabel: 'Só ao ligar (boot)', noLabel: 'Só em um programa' },
    ),
    disco: q(
      'Em Processos, o uso de disco fica em 95–100%?',
      [
        'Pressione Ctrl + Shift + Esc › aba Processos e observe a coluna Disco durante ~30 segundos (ignore picos rápidos de 2 segundos).',
        'Se o Disco estiver baixo/normal, marque Disco normal para conferir a coluna Memória (RAM) logo ao lado.',
      ],
      'Disco cravado em 100% paralisa todo o sistema (HDD mecânico, Windows Update, antivírus ou espaço quase esgotado) e precisa ser isolado antes de mexer em RAM ou CPU.',
      ['Sim, a coluna Disco fica travada em 95%–100% contínuo.', 'io'],
      ['Não, o uso de Disco está baixo/normal.', 'memoria'],
      {
        visual: 'win-taskmgr',
        yesLabel: 'Disco em 95–100%',
        noLabel: 'Disco normal',
        skipTo: 'memoria',
        fallback: {
          title: 'Gerenciador de Tarefas bloqueado ou não abre?',
          steps: [
            'Abra Windows + E › Este Computador e verifique se a barra do Disco Local (C:) está vermelha (quase cheia).',
            'Observe se o LED de atividade do disco no gabinete/notebook fica aceso sem piscar e se janelas simples (como Explorador) congelam ao abrir.',
          ],
          note: 'Se C: estiver no vermelho ou o sistema travar ao abrir qualquer pasta, o gargalo de disco é o suspeito principal.',
        },
      },
    ),
    memoria: q(
      'A memória passa de 85% no Gerenciador de Tarefas?',
      [
        'Na mesma aba Processos, olhe o topo da coluna Memória ou abra Desempenho › Memória para ver quanto resta em “Disponível”.',
        'Se a RAM tiver folga, marque RAM normal para checar CPU, aquecimento ou outra causa.',
      ],
      'Quando a RAM passa de 85%–90%, o Windows começa a paginar no disco e qualquer troca de janela congela.',
      ['Sim, a Memória RAM está acima de 85%–90% (quase sem memória livre).', 'ram'],
      ['Não, a Memória RAM está com folga.', 'cpu'],
      {
        visual: 'win-taskmgr',
        yesLabel: 'RAM acima de 85%',
        noLabel: 'RAM normal',
        skipTo: 'cpu',
        fallback: {
          title: 'Sem acesso ao Gerenciador de Tarefas para ver RAM?',
          steps: [
            'Observe se há dezenas de abas abertas no Chrome/Edge junto com Teams, Outlook e planilhas pesadas.',
            'Se puder usar PowerShell, rode Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, WorkingSet64.',
          ],
          note: 'Se o uso de RAM não puder ser conferido agora, você também pode usar “Não se aplica · pular etapa” para checar CPU.',
        },
      },
    ),
    cpu: q(
      'O uso de CPU fica perto de 100%?',
      [
        'Volte à aba Processos no Gerenciador de Tarefas e clique no título da coluna “CPU” para deixar o maior consumidor no topo.',
        'Observe por 1 minuto durante a lentidão e anote o nome do processo no topo (ex.: navegador, antivírus, Windows Update ou algum app travado).',
      ],
      'Um único processo em loop ocupando 90%–100% da CPU rouba o processador de todo o resto do sistema e costuma fazer a ventoinha disparar.',
      ['CPU se mantém perto de 90%–100% durante a lentidão.', 'processo'],
      ['CPU, memória e disco ficam baixos mesmo com o PC lento.', 'geral'],
      {
        visual: 'win-taskmgr',
        fallback: {
          title: 'Não consegue abrir a aba Processos do Gerenciador?',
          steps: [
            'Observe se a ventoinha do notebook/gabinete está disparada no máximo e o equipamento aquecendo muito mesmo com poucos programas abertos.',
            'Se o PC estiver silencioso e frio mas ainda lento, volte acima e marque Não para investigar plano de energia e logs.',
          ],
        },
      },
    ),
    programa: result(
      'Destravar o aplicativo lento sem reiniciar o PC',
      'O aplicativo específico acumulou cache, abriu um processo travado em segundo plano ou está esperando resposta de um servidor lento.',
      [
        'Peça ao usuário para salvar o que puder e feche o programa normalmente; se não responder, abra o Gerenciador de Tarefas (Ctrl + Shift + Esc), selecione apenas esse aplicativo e clique em Finalizar tarefa.',
        'Se for navegador (Chrome/Edge), pressione Shift + Esc dentro dele para ver qual aba ou extensão está travada e feche só ela.',
        'Reabra o aplicativo e teste uma ação local simples (como abrir um documento vazio) separada de uma consulta na rede.',
        'Se o Explorador de Arquivos (janelas/barra de tarefas) for o único travado, selecione “Windows Explorer” no Gerenciador de Tarefas e clique em Reiniciar.',
      ],
      'Repita a tarefa no aplicativo e confirme se o tempo de resposta voltou ao normal.',
      'Se só esse programa continuar lento após fechar e reabrir (ou se apenas consultas de rede dentro dele demorarem), acione o suporte do sistema informando o nome do app, a tela exata e quanto tempo a operação leva.',
      { visual: 'win-taskmgr' },
    ),
    login: result(
      'Reduzir programas pesados na inicialização',
      'Vários aplicativos abrem automaticamente junto com o Windows e disputam disco e CPU ao mesmo tempo durante o login.',
      [
        'Ctrl + Shift + Esc › Aplicativos de inicialização.',
        'Ordene pela coluna “Impacto na inicialização” e identifique apps não essenciais marcados como Alto (ex.: utilitários de fabricante ou apps que o usuário não usa).',
        'Clique com o botão direito nos itens dispensáveis e escolha Desabilitar — mantenha habilitados o antivírus, agentes corporativos de segurança e drivers de áudio/touchpad.',
        'Combine com o usuário um teste usando Reiniciar após salvar os arquivos (evite só “Desligar”, pois a Inicialização Rápida do Windows não renova a sessão).',
      ],
      'Reinicie o computador e confirme se o carregamento da área de trabalho ficou claramente mais rápido.',
      'Se a demora acontecer antes mesmo da área de trabalho (preso em “Bem-vindo” ou “Aplicando configurações do usuário”), acione o N2 para checar políticas de domínio (GPO), perfil corrompido ou scripts de logon.',
      { visual: 'win-taskmgr' },
    ),
    io: result(
      'Aliviar disco em 100% e verificar espaço livre',
      'O disco está saturado por falta de espaço livre na unidade C:, atualizações/antivírus rodando juntos ou gargalo de HD mecânico antigo.',
      [
        'Abra o Explorador de Arquivos (Windows + E › Este Computador) e veja quanto espaço livre resta no Disco Local (C:): abaixo de 10%–15% livres o Windows perde muito desempenho.',
        'Abra Windows + I › Sistema › Armazenamento › Arquivos temporários (ou rode cleanmgr) para limpar apenas arquivos temporários e cache do Windows Update — nunca apague arquivos pessoais sem o usuário conferir.',
        'Verifique em Windows + I › Windows Update se há uma atualização grande baixando/instalando (nesse caso, aguarde concluir e reinicie fora do pico de trabalho).',
        'Em Gerenciador de Tarefas › Desempenho › Disco 0, confira se o tipo é HDD (HD mecânico) ou SSD e anote qual processo lidera o uso de disco.',
      ],
      'Acompanhe o Gerenciador de Tarefas por 2 minutos para confirmar se o uso de Disco cai abaixo de 40% e o PC destrava.',
      'Se o disco continuar cravado em 100% mesmo com espaço livre e sem updates rodando (ou se fizer estalos/erros de leitura), acione o N2/Hardware informando se é HDD ou SSD, o espaço livre em C: e o processo no topo.',
      {
        command: 'cleanmgr',
        commandId: 'cleanmgr',
        visual: 'win-taskmgr',
        danger: 'Nunca apague arquivos das pastas Documentos, Área de Trabalho ou Downloads sem confirmação expressa do usuário. Se houver suspeita de defeito físico no HD/SSD, priorize backup antes de rodar reparos.',
      },
    ),
    ram: result(
      'Liberar memória RAM ocupada',
      'Há muitos aplicativos ou abas de navegador abertas ao mesmo tempo para a quantidade de RAM instalada, obrigando o Windows a paginar no disco.',
      [
        'Peça ao usuário para salvar documentos abertos e feche programas que não estão sendo usados no momento.',
        'No navegador (Chrome/Edge), feche abas paradas há horas e ative o modo de economia de memória nas configurações de Desempenho do navegador.',
        'Verifique no Gerenciador de Tarefas › Desempenho › CPU quanto tempo o computador está ligado em “Tempo de atividade”: se passar de vários dias sem reiniciar, salve tudo e use Reiniciar (Desligar com Inicialização Rápida não limpa a memória de verdade).',
        'Anote a RAM total instalada (ex.: 4 GB ou 8 GB) e o consumo típico dos programas obrigatórios do setor.',
      ],
      'Confira em Desempenho › Memória se o uso caiu abaixo de 75% e se alternar entre janelas ficou fluido.',
      'Se mesmo recém-reiniciado apenas os sistemas obrigatórios do trabalho já estourarem 85%–90% da RAM, abra solicitação de upgrade de memória ao N2/Hardware informando a RAM instalada e os aplicativos necessários.',
      { visual: 'win-taskmgr' },
    ),
    processo: result(
      'Controlar processo consumindo 100% da CPU',
      'Um processo travado em loop, atualização pesada, varredura de antivírus ou queda de frequência por superaquecimento está consumindo todo o processador.',
      [
        'Veja o nome do processo no topo da coluna CPU: se for um aplicativo comum do usuário (navegador, Excel, Teams) travado, salve o trabalho e clique em Finalizar tarefa.',
        'Não finalize processos críticos do Windows nem o antivírus corporativo; se for Windows Update ou antivírus, confira se a tarefa está avançando e se o uso normaliza ao terminar.',
        'Na aba Desempenho › CPU, olhe a “Velocidade” atual em GHz: se estiver presa muito baixa (ex.: 0,40 GHz ou 0,79 GHz), confira se as saídas de ar estão desobstruídas, se o carregador está conectado e ajuste Windows + I › Sistema › Energia e bateria para “Equilibrado”.',
        'Salve os trabalhos e reinicie o computador para encerrar serviços presos em loop.',
      ],
      'Após reabrir o app ou reiniciar, confira se a CPU estabiliza abaixo de 30% em repouso e se a velocidade em GHz responde normalmente.',
      'Se um serviço do sistema ou antivírus mantiver a CPU em 100% após reiniciar, ou se a velocidade ficar travada abaixo de 0,80 GHz mesmo frio e na tomada, acione o N2/Hardware com o nome do processo, a velocidade em GHz e o modelo do equipamento.',
      { visual: 'win-taskmgr' },
    ),
    geral: result(
      'Investigar lentidão com CPU, RAM e disco baixos',
      'Quando os recursos locais estão com folga, a lentidão costuma vir de rede/VPN lenta, plano de energia em economia extrema, superaquecimento ou sistema aguardando servidor externo.',
      [
        'Compare uma ação 100% local (abrir pasta em C: e digitar no Bloco de Notas) com uma ação de rede (abrir site ou pasta compartilhada): se só a rede engasga, siga o roteiro Sem internet.',
        'Em Windows + I › Sistema › Energia e bateria, mude o modo de energia de “Melhor eficiência energética” para “Equilibrado” ou “Melhor desempenho” e confira se o carregador do notebook está conectado.',
        'Em Gerenciador de Tarefas › Desempenho › CPU, confira “Tempo de atividade”: se o PC estiver ligado há muitos dias, salve o trabalho e use Reiniciar.',
        'Abra o Visualizador de Eventos (Windows + R › eventvwr.msc › Logs do Windows › Sistema) e veja se há enxurrada de erros vermelhos recentes de disco ou rede.',
      ],
      'Repita a tarefa original após ajustar o plano de energia ou reiniciar e valide o tempo de resposta com o usuário.',
      'Se a lentidão continuar sem explicação aparente, encaminhe ao N2 levando o horário, a comparação entre tarefa local e de rede e eventuais erros críticos do Visualizador de Eventos.',
      { command: 'eventvwr.msc', visual: 'win-eventvwr' },
    ),
  },
}

const login: Flow = {
  id: 'login',
  title: 'Não consigo entrar',
  description: 'Senha recusada, conta bloqueada, teclado trocado ou acesso negado.',
  keywords: 'login usuário acesso senha expirada windows domínio conta bloqueio entrar autenticação mfa pin',
  danger:
    'Nunca peça, anote ou digite a senha ou código MFA (autenticação em dois fatores) do usuário. Deixe sempre o próprio titular digitar suas credenciais.',
  nodes: {
    start: q(
      'O aviso indica conta bloqueada, desabilitada ou senha expirada?',
      [
        'Peça apenas a mensagem de erro. Não peça a senha.',
        'Procure “conta bloqueada”, “desabilitada” ou “senha expirada”. Se houver bloqueio, pare as tentativas.',
      ],
      'Tentar digitar a senha de novo com a conta já bloqueada só renova o tempo de bloqueio ou gera alerta de segurança — nesses casos vamos direto para o fluxo de recuperação.',
      ['A mensagem menciona bloqueio, desativação ou senha expirada.', 'bloqueio'],
      ['A mensagem diz apenas usuário/senha incorretos ou é outro erro.', 'permissao'],
      { visual: 'win-cert-proxy-profile' },
    ),
    permissao: q(
      'O usuário entra, mas vê “Acesso negado” em uma tela específica?',
      [
        'Confirme se o login inicial já foi aceito e o nome do usuário aparece logado no canto da tela.',
        'Veja se o erro só aparece ao clicar em um menu, relatório, pasta ou módulo específico.',
      ],
      'Autenticar (provar quem você é) e ter autorização (permissão para abrir aquele módulo) são coisas diferentes. Redefinir senha nunca resolve falta de perfil de acesso.',
      ['Consegue logar, mas o recurso/módulo retorna acesso negado.', 'perfil'],
      ['O erro acontece logo na tela de login, antes de entrar.', 'teclado'],
      { visual: 'win-cert-proxy-profile' },
    ),
    teclado: q(
      'Usuário, método de entrada e layout do teclado estão corretos?',
      [
        'Confira no canto inferior direito da tela de login do Windows (ou na barra de tarefas) o idioma do teclado: deve estar em PTB / PTB2 (ABNT2), e não ENG (que troca símbolos como @, / e ?).',
        'Verifique as luzes de Caps Lock (maiúsculas) e Num Lock (teclado numérico), e confirme se está selecionada a conta certa e o método certo (PIN vs. Senha de rede).',
      ],
      'Grande parte das “senhas erradas” na bancada é Caps Lock ligado, teclado em inglês (ENG) trocando símbolos especiais ou o usuário digitando a senha no campo de PIN.',
      ['Conta, método (PIN/senha) e teclado (PTB2/Caps/Num Lock) estão certos.', 'conexao'],
      ['Havia teclado trocado, Caps Lock ativo, conta ou método errado.', 'ajuste'],
      { visual: 'hw-laptop-keys' },
    ),
    conexao: q(
      'O PC acessa a rede corporativa e tem data e hora corretas?',
      [
        'Na tela de login do Windows ou perto do relógio, veja se o ícone de rede (cabo ou Wi-Fi corporativo) está conectado — sem rede, uma senha recém-trocada ainda não sincroniza com o servidor.',
        'Confira se o relógio e a data estão corretos (diferença de mais de 5 minutos quebra login de domínio e códigos MFA/autenticador).',
      ],
      'Se o usuário trocou a senha em outro lugar (como no celular ou webmail) e o notebook está offline, o Windows só conhece a senha antiga em cache até reconectar à rede ou VPN.',
      ['Rede ativa e relógio correto, mas o login continua sendo recusado.', 'identidade'],
      ['Sem conexão com a rede/VPN ou relógio fora do horário.', 'relogioRede'],
      { visual: 'win-taskbar' },
    ),
    bloqueio: result(
      'Desbloquear conta ou renovar senha expirada',
      'A conta atingiu o limite de tentativas incorretas (bloqueio temporário/administrativo), foi desativada ou a senha venceu por política de segurança.',
      [
        'Interrompa imediatamente novas tentativas de login em todos os dispositivos — inclusive no celular com e-mail corporativo sincronizando em segundo plano, que costuma rebloquear a conta.',
        'Se a senha apenas expirou e a tela oferecer opção de criar uma nova, deixe o próprio usuário definir a nova senha seguindo as regras de complexidade.',
        'Se existir portal oficial de autoatendimento (SSPR / reset de senha), oriente o usuário a validar sua identidade lá para desbloquear ou trocar a senha.',
        'Caso não haja autoatendimento, valide a identidade do solicitante pelo procedimento da empresa antes de acionar o desbloqueio com a equipe de Acessos.',
      ],
      'Após a liberação ou troca, peça ao próprio usuário para testar o login uma vez no sistema oficial.',
      'Se a conta continuar bloqueando repetidamente ou não houver portal de autoatendimento, acione a equipe de Identidade/Acessos (N2) informando o login do usuário, o sistema afetado e a mensagem exata exibida.',
      {
        visual: 'cmd-net-dsreg',
        danger: 'Nunca solicite a senha atual, a nova senha nem códigos temporários de MFA do usuário, e nunca registre credenciais no chamado.',
      },
    ),
    perfil: result(
      'Ajustar permissão ou perfil de acesso ao módulo',
      'A senha do usuário está correta, mas a conta não faz parte do grupo de permissão necessário para abrir aquela funcionalidade ou pasta.',
      [
        'Confirme com o usuário se ele já acessava esse módulo antes ou se mudou de setor/função recentemente.',
        'Peça para sair da conta (Logoff) e entrar novamente caso a permissão tenha acabado de ser concedida — muitos sistemas só atualizam grupos após novo login.',
        'Anote o nome exato do sistema, o menu/módulo bloqueado, a mensagem de erro e um colega de referência que tenha o mesmo cargo/acesso.',
      ],
      'Após a aprovação e atualização do perfil pelo gestor/N2, peça ao usuário para fazer logoff/login e testar o módulo.',
      'Encaminhe a solicitação ao gestor da área ou equipe de Acessos levando o usuário, o sistema/módulo exato, o erro exibido e o usuário espelho se aplicável.',
      { visual: 'win-cert-proxy-profile' },
    ),
    ajuste: result(
      'Corrigir teclado, conta ou método de entrada',
      'A senha estava sendo rejeitada porque o teclado digitava caracteres diferentes (Caps Lock, Num Lock ou idioma ENG) ou o campo esperava PIN em vez de senha.',
      [
        'Ajuste o idioma do teclado para Português (ABNT2 / PTB2) clicando no indicador do canto da tela ou pressionando Windows + Barra de Espaço.',
        'Desative o Caps Lock e confira o Num Lock; se suspeitar de tecla física falhando, peça ao usuário para digitar um texto neutro (nunca a senha) no campo de usuário ou Bloco de Notas.',
        'Em “Opções de entrada” na tela de bloqueio do Windows, clique no ícone certo (Chave para Senha, Teclado numérico para PIN) e confirme se a conta exibida é a correta.',
        'Peça ao usuário para digitar a credencial com calma uma única vez (sem insistir em caso de nova falha para não bloquear a conta).',
      ],
      'Confirme se o usuário consegue entrar normalmente na área de trabalho ou sistema.',
      'Se mesmo com teclado, conta e método conferidos a senha falhar novamente, pare as tentativas para evitar bloqueio e acione Acessos/Identidade com o login e o sistema afetado.',
      {
        visual: 'hw-laptop-keys',
        danger: 'Deixe sempre o próprio usuário digitar sua senha e nunca peça para digitá-la em campo visível (como Bloco de Notas) para testar.',
      },
    ),
    relogioRede: result(
      'Corrigir rede ou relógio antes de autenticar',
      'Sem conexão com a rede/domínio, o Windows não valida uma senha recém-trocada; e com data/hora erradas, tokens MFA e autenticação corporativa são rejeitados.',
      [
        'Conecte o cabo de rede ou o Wi-Fi corporativo direto pelo ícone de rede na tela de login (em home office, use o ícone de VPN pré-logon se disponível).',
        'Se o usuário trocou a senha recentemente fora da empresa e está offline, oriente-o a entrar no Windows com a senha antiga em cache, conectar a VPN e depois bloquear/desbloquear (Windows + L) para sincronizar a senha nova.',
        'Se já estiver no Windows e o erro for em site/MFA com horário errado, abra Windows + I › Hora e idioma › Data e hora, ative “Definir horário automaticamente” e clique em “Sincronizar agora” (ou rode o comando abaixo).',
      ],
      'Confirme se o relógio bate com a hora oficial, se a rede está conectada e peça ao usuário para testar o acesso.',
      'Se o computador continuar exibindo “Não há servidores de logon disponíveis” mesmo na rede corporativa, acione Infra/N2 informando o nome da máquina (hostname), o usuário e se o problema ocorre na rede cabeada ou VPN.',
      { command: 'w32tm /resync', visual: 'cmd-w32tm' },
    ),
    identidade: result(
      'Validar conta e autenticação na equipe de Acessos',
      'Com teclado, rede e relógio conferidos, a recusa de login indica divergência de senha, problema no método MFA (autenticador) ou inconsistência no cadastro da conta.',
      [
        'Confirme em qual serviço o login falha (Windows, webmail, sistema interno) e teste se a mesma conta entra em outro portal oficial (ex.: webmail) — isso mostra se a senha global está válida.',
        'Se for erro no aplicativo autenticador (MFA), confira se o celular do usuário também está com data e hora automáticas ativadas.',
        'Evite novas tentativas repetidas para não disparar bloqueio automático da conta.',
      ],
      'Após a orientação ou reset oficial pela equipe de Acessos, confirme o login bem-sucedido com o próprio usuário.',
      'Acione o suporte de Identidade/Acessos (N2) levando o login/e-mail afetado, o sistema onde falha, o horário e o texto exato da mensagem de erro — sem incluir senhas ou códigos.',
      {
        visual: 'cmd-net-dsreg',
        danger: 'Não peça senhas, códigos SMS nem números do aplicativo autenticador ao usuário.',
      },
    ),
  },
}

const email: Flow = {
  id: 'email',
  title: 'E-mail e Outlook',
  description: 'Outlook travado, não sincroniza, caixa cheia ou erro de envio/recebimento.',
  keywords: 'email outlook anexos correio caixa sincronização e-mail receber enviar webmail ost pst',
  nodes: {
    start: q(
      'O problema também ocorre no webmail?',
      [
        'Peça ao usuário que acesse o webmail oficial com a própria conta.',
        'Teste o envio ou procure a mensagem ausente. Sem webmail, escolha “Não se aplica”.',
      ],
      'O webmail fala direto com o servidor de e-mail. Se lá funciona e no Outlook do PC não, sabemos na hora que o defeito é local no aplicativo — não na conta nem no servidor.',
      ['A mesma falha de envio ou recebimento ocorre no webmail também.', 'cota'],
      ['No webmail tudo funciona; o problema é só no Outlook instalado.', 'cliente'],
      { visual: 'win-outlook-office' },
    ),
    cliente: q(
      'O Outlook abre e mostra as pastas?',
      [
        'Abra o Outlook pelo menu Iniciar e aguarde alguns segundos até carregar a janela principal.',
        'Veja se aparecem as pastas (Caixa de Entrada, Itens Enviados) e olhe a barra inferior direita da janela (ex.: “Conectado”, “Trabalhando Offline” ou “Senha necessária”).',
      ],
      'Um Outlook que abre mas não atualiza pede ajuste de sincronização ou modo offline; um Outlook que trava na tela de carregamento pede teste em Modo de Segurança ou reparo de perfil.',
      ['Abre e exibe as pastas, mas não atualiza ou não envia.', 'sync'],
      ['Trava carregando, fecha sozinho ou mostra erro logo ao abrir.', 'abrir'],
      { visual: 'win-outlook-office' },
    ),
    cota: q(
      'Há aviso de caixa cheia ou limite de armazenamento?',
      [
        'Peça ao usuário para verificar alertas no topo da caixa de entrada ou o texto da mensagem de devolução.',
        'Procure avisos como “Armazenamento cheio”, “Mailbox full”, “Quota exceeded” ou barra de cota perto de 100%.',
      ],
      'Quando a caixa bate o teto de armazenamento, o servidor bloqueia primeiro o envio e depois passa a devolver e-mails recebidos.',
      ['Há aviso claro de caixa cheia ou cota excedida na própria conta.', 'cheia'],
      ['Há espaço disponível e nenhum aviso de cota na conta.', 'envio'],
      { visual: 'win-outlook-office' },
    ),
    envio: q(
      'A falha é no envio ou no recebimento?',
      [
        'Peça ao usuário para checar a Caixa de Saída, Itens Enviados e se recebeu algum e-mail de retorno automático (NDR / Delivery failed).',
        'Confirme se a queixa principal é mandar mensagens que não saem/voltam ou esperar mensagens que não chegam.',
      ],
      'Falha de envio costuma ser anexo grande, destinatário errado ou bloqueio antispam; falha de recebimento costuma ser filtro, Lixo Eletrônico ou bloqueio de remetente.',
      ['A mensagem não sai, fica na Caixa de Saída ou volta com erro.', 'saida'],
      ['As mensagens esperadas não chegam na Caixa de Entrada.', 'entrada'],
      { visual: 'win-outlook-office', yesLabel: 'Enviar e-mails', noLabel: 'Receber e-mails' },
    ),
    sync: result(
      'Destravar sincronização do Outlook',
      'O Outlook ficou em modo “Trabalhar Offline”, perdeu a renovação do login da conta ou está com um filtro de exibição escondendo mensagens novas.',
      [
        'Olhe a barra de status no canto inferior direito do Outlook: se aparecer “Trabalhando Offline”, vá na aba Enviar/Receber e clique em “Trabalhar Offline” para desativar.',
        'Se aparecer “Senha necessária” ou “Desconectado” na barra inferior, clique sobre o aviso para o usuário refazer a autenticação da conta.',
        'Clique em Enviar/Receber › Atualizar pasta e verifique no topo da lista de e-mails se a ordenação está por Data (mais recentes no topo) e se o filtro “Não lidos” não está ativo.',
        'Se o Outlook clássico continuar sem baixar novos e-mails, feche-o completamente (confira no Gerenciador de Tarefas se OUTLOOK.EXE encerrou) e abra novamente.',
      ],
      'Compare a última mensagem visível na Caixa de Entrada do Outlook com o webmail para confirmar que voltou a sincronizar.',
      'Se continuar sem sincronizar mesmo online e autenticado (possível arquivo OST corrompido ou perfil quebrado), acione o N2 informando a versão do Outlook (Clássico ou Novo), o status exibido no rodapé e eventual código de erro de Enviar/Receber.',
      { visual: 'win-outlook-office' },
    ),
    abrir: result(
      'Abrir o Outlook em Modo de Segurança e destravar carregamento',
      'Um suplemento (add-in) com defeito, processo preso em segundo plano ou cache do perfil está impedindo o Outlook de iniciar.',
      [
        'Abra o Gerenciador de Tarefas (Ctrl + Shift + Esc), procure qualquer processo do Outlook (OUTLOOK.EXE) preso em segundo plano e clique em Finalizar tarefa.',
        'Pressione Windows + R e execute o comando abaixo para abrir o Outlook Clássico em Modo de Segurança (sem suplementos).',
        'Se abrir normalmente em Modo de Segurança, vá em Arquivo › Opções › Suplementos › Suplementos de COM (Ir...) e desmarque suplementos adicionados recentemente; depois reabra o Outlook normal.',
        'Enquanto resolve, oriente o usuário a usar o webmail no navegador para não ficar sem atender e-mails urgentes.',
      ],
      'Feche o Modo de Segurança e abra o Outlook normalmente pelo menu Iniciar para confirmar se carrega a Caixa de Entrada.',
      'Se nem em Modo de Segurança abrir (ou travar em “Carregando perfil”), acione o N2 para recriar o perfil de e-mail ou reparar o Office, informando a tela exata em que para e se há mensagem de erro de arquivo OST/PST.',
      { command: 'outlook /safe', visual: 'win-outlook-office' },
    ),
    cheia: result(
      'Liberar espaço na caixa de e-mail com segurança',
      'A caixa atingiu o limite máximo de armazenamento (incluindo Itens Excluídos e Itens Recuperáveis), bloqueando o fluxo normal de mensagens.',
      [
        'Abra as configurações de Armazenamento no webmail ou em Arquivo › Ferramentas › Limpeza de Caixa de Correio no Outlook para ver quais pastas ocupam mais espaço.',
        'Com o acompanhamento do usuário, ordene as pastas por Tamanho (maior para o menor) para localizar e-mails antigos com anexos muito pesados que possam ser salvos em local corporativo antes de remover.',
        'Peça aprovação do usuário antes de esvaziar a pasta “Itens Excluídos” e a “Lixeira / Itens Recuperáveis” — apagar da Caixa de Entrada só libera cota depois de limpar a lixeira.',
        'Aguarde de 5 a 15 minutos após a limpeza para o servidor recalcular a cota.',
      ],
      'Confira se o percentual de uso caiu abaixo de 95% e peça ao usuário para testar enviar e receber uma mensagem.',
      'Se o usuário não puder excluir nada por política de retenção ou a caixa continuar bloqueada mesmo após liberar espaço, acione a equipe de Mensageria/N2 levando o percentual ocupado e o endereço da conta.',
      {
        visual: 'win-outlook-office',
        danger: 'Nunca exclua mensagens, anexos nem esvazie a Lixeira/Itens Excluídos sem a revisão e aprovação direta do dono da conta.',
      },
    ),
    saida: result(
      'Corrigir falha no envio de e-mails',
      'O servidor recusou a mensagem por endereço digitado errado, anexo acima do limite (geralmente 20–25 MB), arquivo bloqueado (.exe/.zip) ou bloqueio do destinatário.',
      [
        'Peça ao usuário para conferir letra por letra o endereço do destinatário (especialmente erro de domínio) e o tamanho total dos anexos.',
        'Se houver anexo grande (acima de 20 MB), oriente a salvar o arquivo no OneDrive/SharePoint corporativo e enviar apenas o link no corpo do e-mail.',
        'Se a mensagem estiver travada na Caixa de Saída, mova-a para Rascunhos, revise o anexo e tente enviar novamente (evite duplicar se já aparecer em Itens Enviados).',
        'Leia o código numérico do e-mail de devolução (ex.: 550 5.1.1 destinatário inexistente, 552 anexo grande, 550 5.7.x bloqueio de política/spam) — ele aponta exatamente o motivo.',
      ],
      'Confirme se a nova mensagem aparece em “Itens Enviados” e não gera retorno de erro em 2 minutos.',
      'Se o envio falhar para vários destinatários ou trouxer código de bloqueio de reputação/SPF/DMARC (ex.: 550 5.7.x), acione o suporte de E-mail/Infra levando o código exato da devolução, o domínio de destino e o horário (sem copiar o conteúdo privado da mensagem).',
      { visual: 'win-outlook-office' },
    ),
    entrada: result(
      'Localizar e-mails que não estão chegando',
      'As mensagens podem estar caindo no Lixo Eletrônico/Quarentena, sendo movidas por uma regra automática ou bloqueadas antes de entrar no servidor.',
      [
        'Peça ao usuário para pesquisar pelo nome do remetente usando o filtro “Todas as pastas” (ou “Caixa de correio atual”) e conferir Lixo Eletrônico, Outros (Caixa de Entrada Destaques) e Arquivo Morto.',
        'Verifique em Configurações › E-mail › Regras (no webmail) ou Gerenciar Regras no Outlook se existe alguma regra movendo ou excluindo mensagens automaticamente.',
        'Confira também a lista de Remetentes Bloqueados e pergunte se o problema ocorre com todos os remetentes ou apenas com um domínio externo específico.',
        'Peça ao usuário para enviar um e-mail interno de teste para si mesmo ou um colega para ver se a entrega interna está ativa.',
      ],
      'Confirme se o e-mail de teste chega na Caixa de Entrada em até 2 minutos e se as mensagens antigas foram localizadas.',
      'Se o teste interno funcionar mas e-mails de um remetente externo não chegarem (nem no Lixo Eletrônico), acione a equipe de E-mail/Segurança para rastrear nos logs/quarentena levando o endereço do remetente, do destinatário e o horário aproximado do envio.',
      { visual: 'win-outlook-office' },
    ),
  },
}

const system: Flow = {
  id: 'sistema',
  title: 'Sistema não abre',
  description: 'Site interno fora, erro no navegador ou aplicativo instalado travado.',
  keywords: 'software navegador programa interno site web erro tela branca aplicativo erp chrome edge',
  nodes: {
    start: q(
      'Outro colega do setor vê o mesmo erro agora?',
      [
        'Peça a um colega para abrir a mesma tela no próprio PC e com a própria conta.',
        'Compare os erros. Sem alguém para testar, escolha “Não consegui verificar”.',
      ],
      'Se o sistema caiu para duas ou mais estações ao mesmo tempo, o servidor da aplicação está fora — não adianta limpar cache nem mexer no computador do usuário.',
      ['O mesmo sistema falha em outro computador do setor.', 'coletiva'],
      ['No computador do colega o sistema abre normalmente.', 'tipo'],
      { visual: 'win-browser-cache' },
    ),
    tipo: q(
      'O sistema é um site ou programa instalado?',
      [
        'Observe se o sistema abre dentro do Edge, Chrome ou Firefox (com barra de endereço e abas) ou em uma janela própria de aplicativo desktop.',
        'Atenção: alguns ícones na Área de Trabalho são apenas atalhos que abrem uma página da web — veja se abre no navegador.',
      ],
      'Sistemas web se resolvem comparando navegadores, aba anônima e cache; programas instalados exigem checar processos presos, janelas ocultas e serviços locais.',
      ['Sistema acessado por navegador (página web).', 'outro'],
      ['Aplicativo instalado no Windows (desktop).', 'app'],
      { visual: 'win-explorer', yesLabel: 'No navegador (web)', noLabel: 'Programa instalado' },
    ),
    outro: q(
      'O endereço oficial abre em aba anônima ou em outro navegador?',
      [
        'Copie o link oficial do sistema e abra em janela anônima (Ctrl + Shift + N) ou em outro navegador (ex.: testar no Edge se falhou no Chrome).',
        'Se aparecer aviso vermelho de certificado HTTPS inseguro, pare e não clique em ignorar.',
      ],
      'Se o site abre limpo na aba anônima ou no segundo navegador, você provou que o servidor e a rede estão normais — o culpado é cache, cookie expirado ou extensão no primeiro navegador.',
      ['A tela carrega normalmente na aba anônima ou no outro navegador.', 'browser'],
      ['Dá o mesmo erro na aba anônima e no outro navegador deste PC.', 'local'],
      { visual: 'win-browser-cache' },
    ),
    coletiva: result(
      'Indisponibilidade coletiva do sistema',
      'O servidor do sistema, banco de dados ou link de comunicação está instável ou fora do ar para mais de uma pessoa.',
      [
        'Confira nos canais internos de TI/comunicados se já existe janela de manutenção ou incidente aberto para esse sistema.',
        'Anote a mensagem exata ou código HTTP (ex.: 500, 502, 503, 504), o horário de início e quantas pessoas/setores estão impactados.',
        'Oriente os usuários a não recarregarem a tela repetidamente nem refazerem transações pendentes (como pagamentos ou cadastros) para evitar duplicidade quando o serviço voltar.',
      ],
      'Quando a equipe responsável informar a normalização, teste a abertura em duas estações diferentes.',
      'Acione imediatamente o suporte do sistema ou N2/Infra levando o nome do módulo, o erro/print exato, o horário e o número de estações afetadas.',
      { visual: 'win-browser-cache' },
    ),
    browser: result(
      'Limpar cache e corrigir atalho no navegador',
      'Cookies antigos, cache corrompido, extensão bloqueadora ou um favorito desatualizado no navegador principal estão travando o carregamento da página.',
      [
        'No navegador que deu erro, pressione Ctrl + Shift + Del, selecione “Últimas 24 horas” (ou “Todo o período”) e marque apenas “Cookies e outros dados do site” e “Imagens e arquivos armazenados em cache” — deixe “Senhas” desmarcado.',
        'Desative temporariamente extensões recém-instaladas (bloqueadores de pop-up ou anúncio costumam quebrar telas de sistemas corporativos).',
        'Atualize o favorito ou atalho da área de trabalho caso ele aponte para um link antigo que redireciona errado.',
        'Feche todas as janelas do navegador, abra novamente e entre pelo endereço oficial.',
      ],
      'Acesse o sistema pelo navegador principal e confirme se as telas e botões respondem normalmente.',
      'Se após limpar cache e desativar extensões o erro continuar exclusivo de um navegador (enquanto o outro abre bem), mantenha o navegador homologado que funcionou e acione o suporte do sistema informando o nome e a versão dos dois navegadores.',
      { visual: 'win-browser-cache' },
    ),
    local: result(
      'Isolar bloqueio local na estação (rede, DNS ou relógio)',
      'Como o sistema funciona no PC do colega mas falha em todos os navegadores desta máquina, há um bloqueio local de DNS, proxy, VPN, certificado ou relógio errado.',
      [
        'Teste abrir outro site ou sistema interno neste mesmo PC: se nada abrir, siga o roteiro Sem internet.',
        'Limpe o cache DNS do Windows executando o comando abaixo no Prompt de Comando (Windows + R › cmd) e confirme se a data e a hora do relógio estão certas.',
        'Confira em Windows + I › Rede e Internet › Proxy se há configuração diferente da máquina do colega e se a VPN está no estado correto.',
        'Se aparecer erro de certificado digital/HTTPS ou token, confira se o leitor/certificado está conectado e dentro da validade.',
      ],
      'Recarregue a página com Ctrl + F5 após limpar o DNS e conferir rede e relógio.',
      'Se outros sistemas abrirem normalmente mas só este continuar bloqueado nesta máquina, acione o N2 levando a URL exata, o print do erro, a saída do nslookup do domínio e a confirmação de que no PC vizinho abre.',
      { command: 'ipconfig /flushdns', visual: 'cmd-ipconfig-renew' },
    ),
    app: result(
      'Destravar aplicativo instalado no Windows',
      'O aplicativo congelou por processo travado em segundo plano, caixa de diálogo escondida atrás de outra janela ou serviço local parado.',
      [
        'Pressione Alt + Tab (ou Windows + Tab) para checar se existe uma janelinha de aviso ou confirmação escondida atrás da tela principal bloqueando cliques.',
        'Salve o trabalho se ainda responder; se estiver totalmente congelado, pressione Ctrl + Shift + Esc, localize o processo do aplicativo na aba Processos e clique em Finalizar tarefa.',
        'Aguarde 5 segundos e abra o programa novamente pelo atalho oficial no menu Iniciar (tente também clicar com o botão direito › Executar como administrador, se o app exigir).',
        'Se fechar sozinho ao abrir, consulte o Visualizador de Eventos (eventvwr.msc › Logs do Windows › Aplicativo) para capturar o erro exato.',
      ],
      'Confirme se o aplicativo abre até a tela inicial e executa uma consulta simples sem travar.',
      'Se o aplicativo fechar sozinho ao abrir ou exibir erro de DLL/banco de dados após reiniciar, acione o suporte do aplicativo/N2 informando o nome e versão do software, o erro exato e o evento registrado em Aplicativo no Visualizador de Eventos.',
      { command: 'eventvwr.msc', visual: 'win-eventvwr' },
    ),
  },
}

const folder: Flow = {
  id: 'pasta',
  title: 'Pasta de rede',
  description: 'Unidade mapeada com X vermelho, caminho não encontrado ou acesso negado.',
  keywords: 'compartilhada arquivo servidor mapeamento acesso negado vpn pasta de rede smb unc unidade',
  nodes: {
    start: q(
      'A mensagem diz “Acesso negado” ou “Sem permissão”?',
      [
        'Windows + E › Este Computador. Abra a unidade de rede ou o atalho da pasta.',
        'Diferencie “Acesso negado” de “Caminho de rede não encontrado” (0x80070035).',
      ],
      '“Acesso negado” significa que o PC encontrou o servidor perfeitamente, mas o servidor barrou a conta do usuário. Já “Caminho não encontrado” aponta para rede, VPN ou mapeamento quebrado.',
      ['O erro fala em acesso negado ou falta de permissão.', 'acesso'],
      ['A unidade sumiu, tem X vermelho ou diz caminho de rede não encontrado.', 'rede'],
      { visual: 'win-explorer' },
    ),
    rede: q(
      'O PC está na rede interna ou na VPN?',
      [
        'Abra Windows + I › Rede e Internet e confira se a máquina está na rede corporativa (e não no Wi-Fi de visitantes ou roteando celular).',
        'Se a pessoa estiver em home office ou rede externa, verifique na bandeja do relógio se o cliente de VPN oficial está conectado.',
      ],
      'Pastas compartilhadas via SMB (protocolo de compartilhamento de arquivos do Windows) só ficam acessíveis dentro da rede corporativa ou por túnel VPN, mesmo quando a internet comum funciona.',
      ['Está na rede corporativa correta ou com a VPN conectada.', 'atalho'],
      ['Está em rede de visitantes, sem rede interna ou com a VPN desconectada.', 'conexao'],
      { visual: 'win-network' },
    ),
    atalho: q(
      'A pasta abre quando você digita o caminho direto (\\\\servidor\\pasta) no Explorador?',
      [
        'Pressione Windows + R (ou Alt + D no Explorador de Arquivos), digite o caminho UNC (endereço direto de rede no formato \\\\servidor\\pasta) › Enter.',
        'Veja se os arquivos aparecem direto pelo caminho, sem usar a letra mapeada nem o atalho antigo da área de trabalho.',
      ],
      'Testar o caminho direto separa na hora um simples atalho/mapeamento desatualizado de uma queda real no servidor de arquivos ou falha de DNS.',
      ['Abre normalmente digitando \\\\servidor\\pasta.', 'mapa'],
      ['Também dá erro ou não encontra pelo caminho direto.', 'servidor'],
      { visual: 'win-explorer' },
    ),
    acesso: result(
      'Revisar permissão ou renovar sessão do usuário',
      'O servidor de arquivos respondeu, mas o grupo de permissão da conta não libera aquela pasta (ou a permissão foi concedida agora e a sessão do Windows ainda não atualizou).',
      [
        'Pergunte se o usuário já acessava a pasta antes ou se a liberação acabou de ser feita hoje.',
        'Se a permissão acabou de ser liberada, peça ao usuário para salvar os arquivos, fazer Logoff (Sair) do Windows e entrar novamente — o Windows só carrega novos grupos de segurança após novo logon.',
        'Se o Windows pedir credenciais de rede e continuar recusando, abra o Gerenciador de Credenciais com o comando abaixo › Credenciais do Windows e remova apenas entradas antigas salvas para esse servidor de arquivos.',
        'Confirme o caminho completo da pasta (ex.: \\\\servidor\\setor\\subpasta) e se o usuário precisa de leitura ou edição.',
      ],
      'Após novo logon ou ajuste de permissão, abra a pasta pelo Explorador com a conta do usuário e confirme o acesso.',
      'Se o usuário nunca teve acesso ou continua bloqueado após logoff/login, solicite aprovação do gestor da pasta e encaminhe à equipe de Acessos/Arquivos levando o login do usuário, o caminho UNC exato e o tipo de acesso (leitura ou gravação).',
      { command: 'control /name Microsoft.CredentialManager', visual: 'win-credman' },
    ),
    conexao: result(
      'Conectar na rede corporativa ou VPN antes de abrir a pasta',
      'A máquina está fora da rede interna (em Wi-Fi de visitantes ou internet doméstica sem VPN), onde o servidor de arquivos não fica exposto.',
      [
        'No escritório, troque para o Wi-Fi corporativo ou conecte o cabo de rede na estação.',
        'Em trabalho remoto, abra o cliente de VPN oficial e deixe o usuário autenticar até aparecer o status “Conectado”.',
        'Aguarde 10 segundos após a conexão subir, abra o Explorador de Arquivos (Windows + E) e dê duplo clique na unidade mapeada (mesmo com X vermelho — o X some ao reconectar).',
      ],
      'Confirme se o X vermelho desaparece da unidade e se os arquivos da pasta abrem normalmente.',
      'Se a VPN ou o Wi-Fi corporativo não conectar, siga o roteiro de VPN ou Sem internet, ou acione Redes levando a mensagem exata do cliente VPN.',
      { visual: 'win-network' },
    ),
    mapa: result(
      'Remapear a unidade de rede ou corrigir o atalho',
      'O servidor e a permissão estão corretos, mas o atalho da área de trabalho aponta para um caminho velho ou a letra da unidade mapeada travou/desmapeou.',
      [
        'Rode net use no Prompt de Comando (Windows + R › cmd) para conferir qual letra e qual caminho estão mapeados atualmente.',
        'Se o atalho da Área de Trabalho estiver quebrado, clique com o botão direito nele › Propriedades e compare o campo Destino com o caminho \\\\servidor\\pasta que funcionou; corrija ou crie um novo atalho.',
        'Windows + E › Este Computador › Mais (…) › Mapear unidade de rede. Escolha a letra do setor, informe \\\\servidor\\pasta e selecione a reconexão ao entrar, conforme a política da empresa.',
        'Se a letra antiga estiver presa, clique com o botão direito na unidade antiga › Desconectar e mapeie novamente.',
      ],
      'Feche e reabra o Explorador de Arquivos e confirme se a letra mapeada abre os arquivos sem erro.',
      'Se o mapeamento for gerenciado automaticamente por script de logon/GPO e sumir a cada reinicialização, acione o N2 levando a saída do comando net use e o caminho oficial da pasta.',
      { command: 'net use', visual: 'cmd-netuse' },
    ),
    servidor: result(
      'Testar alcance do servidor de arquivos (DNS e porta SMB)',
      'O computador não consegue alcançar o servidor de arquivos — pode ser DNS desatualizado, bloqueio da porta SMB (445) ou servidor fora do ar.',
      [
        'Verifique em outro computador do mesmo setor se a pasta também caiu — se caiu para todos, o servidor de arquivos está fora.',
        'No cmd, rode ipconfig /flushdns e depois teste no PowerShell se o nome do servidor resolve e responde na porta SMB 445 usando o comando abaixo (trocando servidor-arquivos pelo nome real do servidor).',
        'Se o nome não resolver mas você souber o IP do servidor, teste acessar \\\\<IP-do-servidor>\\pasta no Explorador para ver se a falha é apenas no DNS.',
        'Se aparecer erro de credenciais após troca de senha, limpe o cache desse servidor no Gerenciador de Credenciais e tente de novo.',
      ],
      'Confirme se TcpTestSucceeded retorna True e se \\\\servidor\\pasta abre no Explorador de Arquivos.',
      'Se TcpTestSucceeded for False ou se mais de um PC do setor não alcançar o servidor, acione Infra/Servidores de Arquivos levando o caminho UNC, o código de erro (ex.: 0x80070035), a saída do Test-NetConnection e se afeta outros colegas.',
      {
        command: 'Test-NetConnection -ComputerName servidor-arquivos -Port 445',
        commandId: 'test-netconnection-smb-445',
        visual: 'cmd-tnc',
      },
    ),
  },
}

const display: Flow = {
  id: 'video',
  title: 'Monitor sem imagem',
  description: 'Tela preta, aviso “Sem sinal”, cabo solto ou segundo monitor não aparece.',
  keywords: 'tela hdmi vga displayport projetor vídeo imagem monitor sem sinal segunda tela estender',
  nodes: {
    start: q(
      'O botão Menu abre o menu do monitor?',
      [
        'Pressione Menu ou o joystick na lateral ou embaixo do monitor externo.',
        'Procure o menu ou “Sem sinal”. Para tela de notebook, use “Não se aplica” e siga “Computador não liga”.',
      ],
      'O menu OSD (tela de ajustes internos) é gerado pelo próprio monitor sem depender do PC. Se ele aparece, sabemos que o monitor tem energia e o painel está bom.',
      ['Aparece o menu interno do monitor ou a mensagem “Sem sinal”.', 'pc'],
      ['A tela continua totalmente preta, nem o menu nem o LED aparecem.', 'energia'],
      { visual: 'hw-monitor-back' },
    ),
    pc: q(
      'O PC ou notebook está ligado?',
      [
        'Confira o LED de energia no gabinete/notebook, o barulho da ventoinha ou se o LED do Caps Lock acende e apaga quando você aperta a tecla no teclado.',
        'Se for notebook com tela interna funcionando normalmente, marque Sim. Não segure o botão Power sem necessidade para não fechar arquivos abertos.',
      ],
      'Se o computador estiver desligado, hibernando ou travado antes do vídeo, o monitor vai ficar em “Sem sinal” mesmo com cabos e entradas perfeitos.',
      ['O computador está ligado (LEDs ativos, Caps Lock responde ou outra tela mostra imagem).', 'fonte'],
      ['O computador parece desligado ou não dá nenhum sinal de atividade.', 'estacao'],
      { visual: 'hw-status-leds' },
    ),
    fonte: q(
      'A entrada selecionada no monitor corresponde à porta do cabo?',
      [
        'Olhe atrás/embaixo do monitor e leia a etiqueta ao lado da porta onde o cabo de vídeo está encaixado (ex.: HDMI 1, HDMI 2, DisplayPort ou VGA).',
        'Aperte o botão Input/Source do monitor e compare se a entrada marcada na tela é exatamente a mesma porta usada pelo cabo.',
      ],
      'É super comum alguém ligar o cabo na porta HDMI 2 enquanto o monitor está procurando sinal na DisplayPort ou HDMI 1.',
      ['A entrada escolhida no monitor corresponde à porta do cabo.', 'segundaTela'],
      ['O monitor está selecionado em outra entrada de vídeo.', 'entrada'],
      { visual: 'hw-video-connectors' },
    ),
    segundaTela: q(
      'Outra tela mostra o Windows?',
      [
        'Confira se o Windows já aparece normalmente em outra tela ligada a este mesmo computador.',
        'Se sim, conseguimos ajustar a projeção (Windows + P) e a detecção de vídeo direto no Windows; se não há imagem em tela nenhuma, o foco é cabo, adaptador e saída de vídeo.',
      ],
      'Com uma tela ativa dá para reativar o segundo monitor pelo Windows em segundos; sem nenhuma tela ativa precisamos atacar cabo, saída da placa de vídeo e driver.',
      ['Há outra tela exibindo o Windows normalmente.', 'projecao'],
      ['É o único monitor e não há imagem em tela nenhuma.', 'sinal'],
      { visual: 'win-project' },
    ),
    energia: result(
      'Restabelecer energia do monitor',
      'O monitor está desligado no botão, com o cabo de força frouxo na traseira/fonte externa ou ligado em uma tomada/filtro sem energia.',
      [
        'Aperte brevemente o botão Power do monitor e observe se o LED de energia acende.',
        'Empurre com firmeza o cabo de força atrás do monitor (em modelos com fonte externa tipo tijolinho, confira também o encaixe no meio do cabo) e na tomada.',
        'Teste ligar o monitor diretamente em outra tomada que você sabe que tem energia (evitando filtros de linha desligados).',
        'Se tiver outro cabo de força padrão sobrando na bancada, faça uma troca rápida para descartar cabo rompido.',
      ],
      'Pressione o botão Menu do monitor e confirme se o LED acende e aparece o logotipo ou menu na tela.',
      'Se o monitor não acender nem o LED em outra tomada boa e com outro cabo de força, acione a manutenção/hardware informando modelo, patrimônio e que o aparelho não energiza.',
      { visual: 'hw-monitor-back' },
    ),
    estacao: result(
      'Ligar ou despertar o computador',
      'O monitor está bom e esperando sinal, mas o computador está desligado, em suspensão profunda ou sem iniciar.',
      [
        'Mexa o mouse e pressione uma tecla (como Espaço ou Enter) para acordar o computador caso esteja em suspensão.',
        'Se continuar apagado, pressione brevemente (1 toque) o botão Power do gabinete ou notebook e aguarde 15 segundos.',
        'Se for notebook fechado ligado em uma dock station, abra a tampa e aperte o botão Power do próprio notebook.',
        'Se o PC não der nenhum sinal elétrico (sem LEDs nem ventoinha), troque para o roteiro Computador não liga.',
      ],
      'Confirme se os LEDs do computador acendem e se o logotipo de inicialização ou a tela de login aparece no monitor.',
      'Se o computador ligar (LEDs e ventoinha) mas continuar sem imagem nem resposta de Caps Lock no teclado, acione Suporte de Hardware informando modelo, patrimônio e se há bipes ou LEDs piscando.',
      { visual: 'hw-safety-dock' },
    ),
    entrada: result(
      'Trocar a entrada de vídeo (Input/Source) no monitor',
      'O monitor está procurando imagem em uma porta vazia diferente daquela onde o cabo foi conectado.',
      [
        'Aperte o botão Input/Source no monitor para abrir a lista de entradas.',
        'Selecione exatamente a entrada correspondente ao cabo conectado (ex.: HDMI 1, HDMI 2, DisplayPort ou VGA) e aguarde 5 segundos para sincronizar.',
        'Se ainda mostrar “Sem sinal”, pressione Windows + P (caso o Windows esteja rodando em outra tela) ou mexa o mouse para acordar o vídeo.',
      ],
      'Confirme se a área de trabalho aparece estável e na resolução correta no monitor.',
      'Se continuar exibindo “Sem sinal” mesmo na entrada certa, teste outro cabo/porta e, persistindo, acione Suporte de Hardware informando modelo do monitor, tipo de cabo e se usa adaptador ou dock.',
      { visual: 'hw-monitor-back' },
    ),
    projecao: result(
      'Ativar e detectar o segundo monitor no Windows',
      'O Windows está configurado em “Somente tela do computador”, o driver de vídeo travou a saída secundária ou o cabo/dock perdeu contato.',
      [
        'Pressione Windows + P e selecione “Estender” ou “Duplicar” (evite “Somente tela do computador”).',
        'Windows + I › Sistema › Tela. Expanda a seção de vários monitores e selecione Detectar.',
        'Reinicie o driver de vídeo sem fechar arquivos usando o atalho Windows + Ctrl + Shift + B (a tela pisca e emite um bipe rápido).',
        'Desplugue e reconecte o cabo de vídeo (e o cabo USB-C da dock, se usar); evite adaptadores empilhados (ex.: DisplayPort › HDMI › VGA).',
      ],
      'Confirme se o segundo monitor aparece numerado em Sistema › Tela e exibe a área de trabalho sem piscar.',
      'Se não detectar mesmo com outro cabo bom direto no notebook (fora da dock), acione o N2/Hardware informando o modelo do notebook, da dock/adaptador e do monitor.',
      { visual: 'win-project' },
    ),
    sinal: result(
      'Restabelecer o sinal de vídeo entre PC e monitor',
      'O cabo de vídeo está frouxo, ligado na saída errada do gabinete (placa-mãe vs. placa de vídeo), o adaptador falhou ou o driver de vídeo travou.',
      [
        'Com o PC ligado, pressione Windows + Ctrl + Shift + B para reiniciar o driver de vídeo (se o Windows estiver vivo, você ouvirá um bipe rápido).',
        'Desplugue e reconecte o cabo de vídeo com firmeza nas duas pontas; em desktops com placa de vídeo dedicada (saídas horizontais mais embaixo no gabinete), ligue o cabo nela e não nas portas de cima da placa-mãe.',
        'Se estiver usando dock station ou adaptador (HDMI/VGA/USB-C), retire-os e teste o cabo direto no computador, ou troque por um cabo de vídeo sabidamente funcional.',
        'Se o Caps Lock também não responder e o sistema travou por completo, confirme com o usuário antes de reiniciar o computador.',
      ],
      'Confirme se a tela exibe o logotipo da fabricante ao ligar e chega estável à área de trabalho.',
      'Se continuar “Sem sinal” com cabo reserva e outro monitor testado na mesma máquina, acione Suporte de Hardware levando o patrimônio, o tipo de conexão usada e se o Caps Lock responde.',
      { visual: 'hw-pc-backpanel' },
    ),
  },
}

const power: Flow = {
  id: 'energia',
  title: 'Computador não liga',
  description: 'Equipamento sem energia, sem luzes ou travado na tela inicial de boot.',
  keywords: 'pc boot notebook bateria desligado liga fonte carregador energia nao liga tela preta',
  danger:
    'Se houver cheiro de queimado, fumaça, líquido derramado, bateria estufada, faísca ou cabo descascado, NÃO ligue na tomada nem aperte o botão Power — isole o equipamento e acione a manutenção.',
  nodes: {
    start: q(
      'O PC acende algum LED, gira a ventoinha ou emite bipe?',
      [
        'Se houver cheiro de queimado, líquido ou cabo danificado, pare e marque “Não consegui verificar”.',
        'Aperte Power uma vez. Observe LEDs, ventoinha e bipes do PC, não do monitor.',
      ],
      'Se há luz ou ventoinha, a energia está chegando e o defeito está na imagem ou na inicialização (boot). Se não acende nada, o foco é tomada, carregador, bateria ou fonte.',
      ['Algum LED acende, a ventoinha gira ou o equipamento emite bipes.', 'tela'],
      ['Completamente morto: nenhum LED, som ou movimento.', 'tipo'],
      { visual: 'hw-status-leds' },
    ),
    tela: q(
      'Ao ligar, aparece imagem, logotipo ou erro?',
      [
        'Observe a tela por 20 segundos após apertar o botão Power: veja se aparece o logo da fabricante (Dell, Lenovo, HP etc.), tela de BIOS ou mensagem de erro do Windows.',
        'Lembre: o aviso “Sem sinal / No Signal” é gerado pelo monitor, não pelo PC — se só aparecer isso ou tela preta total, marque Não.',
      ],
      'Ver o logotipo inicial prova que placa-mãe, memória e vídeo funcionam; o travamento passou a ser no disco ou no Windows (boot). Tela preta total aponta para vídeo ou falha no POST/memória.',
      ['Aparece logotipo do fabricante, erro de disco ou reparo do Windows.', 'boot'],
      ['A tela fica totalmente preta ou mostra só “Sem sinal”.', 'video'],
      { visual: 'win-bsod' },
    ),
    tipo: q(
      'Qual equipamento está sem energia?',
      [
        'Confirme se o equipamento é um notebook com carregador e bateria ou um desktop de mesa (torre, mini PC ou All-in-One) ligado direto na rede elétrica.',
        'No notebook, já olhe se o LED perto do conector do carregador acende quando a fonte está plugada.',
      ],
      'No notebook conseguimos testar carregador, porta USB-C correta e drenagem de carga estática; no desktop checamos tomada, cabo de força, filtro de linha e chave da fonte.',
      ['É um notebook (usa carregador e bateria).', 'portatil'],
      ['É um desktop ou computador integrado ao monitor.', 'mesa'],
      { visual: 'hw-power-supply-cables', yesLabel: 'Notebook (portátil)', noLabel: 'Desktop / All-in-One' },
    ),
    boot: result(
      'Tratar falha durante a inicialização (boot)',
      'O computador energiza e dá vídeo, mas trava ao tentar carregar o Windows — geralmente por mídia USB conectada, disco não encontrado ou arquivos de inicialização corrompidos.',
      [
        'Desconecte todos os pendrives, HDs externos, cartões SD e docks USB que possam estar mudando a ordem de boot (ou disparando recuperação do BitLocker).',
        'Anote ou fotografe a mensagem exata na tela (ex.: “No Bootable Device”, “Preparando Reparo Automático”, código de Tela Azul ou pedido de chave BitLocker).',
        'Se apareceu “Preparando Reparo Automático” ou opções avançadas, teste primeiro clicar em Continuar para o Windows ou Reiniciar uma única vez.',
        'Se aparecer tela azul pedindo chave de recuperação do BitLocker, NÃO formate nem altere BIOS/TPM — siga o roteiro de BitLocker para obter a chave oficial.',
      ],
      'Confirme se o equipamento conclui a inicialização e chega até a tela de login do Windows.',
      'Se continuar em loop de reparo ou exibindo “No Bootable Device / Boot Device Not Found”, acione o N2/Hardware levando a foto/texto exato do erro, o modelo e o patrimônio — evite reinstalar o sistema antes de avaliar backup dos dados.',
      {
        visual: 'win-bsod',
        danger: 'Nunca formate o disco nem acione “Restaurar o PC removendo tudo” sem confirmação de backup dos arquivos do usuário.',
      },
    ),
    video: result(
      'Computador liga mas não exibe imagem',
      'O PC recebe energia, mas está sem saída de vídeo no monitor conectado, travou no autoteste de hardware (POST/memória) ou a tela interna está apagada/no brilho mínimo.',
      [
        'Se for notebook, aumente o brilho pelas teclas de função (Fn + tecla de sol), desconecte docks externas e teste ligar um monitor externo via HDMI para ver se dá imagem fora da tela interna.',
        'Se for desktop ou monitor externo, confira o cabo de vídeo e a entrada Input/Source (ou siga direto o roteiro Monitor sem imagem).',
        'Teste apertar Caps Lock no teclado: se o LED acender e apagar, o Windows está rodando (problema só de vídeo); se não responder e a tela ficar preta com ventoinha girando, segure Power por 10 segundos para desligar, aguarde 15 segundos e ligue novamente.',
        'Anote qualquer sequência de bipes ou padrão de piscadas no LED Power/Bateria (ex.: 2 âmbar e 4 brancos) — eles indicam o código de diagnóstico de hardware.',
      ],
      'Confirme se o logotipo do fabricante aparece na tela e o Windows carrega até o login.',
      'Se após reiniciar continuar com LED aceso, tela totalmente preta (mesmo em monitor externo) e sem resposta de Caps Lock, acione Suporte de Hardware informando modelo, patrimônio e o padrão de bipes ou piscadas de LED.',
      { visual: 'hw-monitor-back' },
    ),
    portatil: result(
      'Reanimar notebook sem sinal de energia',
      'A bateria zerou totalmente, o carregador está com mau contato/queimado, foi plugado em uma porta USB-C que não carrega ou o circuito de energia travou com carga estática.',
      [
        'Confira o encaixe completo do carregador (tomada, cabo no meio da fonte e pino no notebook) e teste em outra tomada boa; em notebooks USB-C, confira se a porta usada tem o ícone de raio/tomada (nem toda USB-C carrega).',
        'Observe se o LED de carga ao lado do conector acende; se tiver um carregador compatível da mesma potência/marca na bancada, faça um teste com ele.',
        'Faça a drenagem de energia estática (power drain): desconecte carregador, dock e todos os cabos USB, segure o botão Power por 20 segundos sem soltar, reconecte apenas o carregador, aguarde 30 segundos e aperte Power uma vez.',
        'Se a bateria estava completamente zerada, deixe carregando por pelo menos 10 minutos antes de tentar ligar novamente.',
      ],
      'Confirme se o LED de energia/carga acende e se o notebook inicia até a tela de login.',
      'Se não acender nenhum LED mesmo após o power drain e teste com outro carregador compatível, acione a manutenção/hardware informando modelo, patrimônio, se houve queda/líquido e que o teste com fonte reserva falhou.',
      {
        visual: 'hw-safety-dock',
        danger: 'Nunca use carregador de voltagem incompatível nem tente abrir a tampa inferior se a bateria estiver estufada ou aquecendo demais.',
      },
    ),
    mesa: result(
      'Verificar alimentação de desktop sem energia',
      'O cabo de força soltou, o filtro de linha ou nobreak desligou, a tomada está sem energia ou a fonte interna do gabinete falhou.',
      [
        'Veja se o monitor ou outro equipamento ligado na mesma tomada/régua também perdeu energia (para descartar disjuntor ou filtro de linha desligado).',
        'Empurre firme o cabo de força atrás do gabinete e confira se existe chave liga/desliga (I / O) atrás da fonte de alimentação — ela precisa estar na posição “I”.',
        'Teste o computador com outro cabo de força bom em uma tomada direta que esteja funcionando (sem passar por benjamim ou régua suspeita).',
        'Faça uma drenagem rápida: tire o cabo de força da traseira do PC, segure o botão Power frontal por 15 segundos, reconecte o cabo de força e aperte Power normalmente.',
      ],
      'Confirme se os LEDs do gabinete acendem, a ventoinha gira e o sistema inicia até o login.',
      'Se continuar completamente sem sinal com cabo e tomada testados, acione Hardware/Manutenção levando o patrimônio e informando se outras máquinas da bancada estão energizadas.',
      {
        visual: 'hw-pc-backpanel',
        danger: 'Não abra o gabinete nem mexa em fontes de alimentação, chaves de voltagem 110/220V ou instalações elétricas — risco real de choque elétrico.',
      },
    ),
  },
}

const audio: Flow = {
  id: 'som',
  title: 'Sem som',
  description: 'Headset, caixas de som ou áudio de reuniões sem sair som.',
  keywords: 'headset alto falante volume reunião teams áudio fone som mudo caixa',
  nodes: {
    start: q(
      'O Windows usa o fone ou alto-falante certo?',
      [
        'Windows + I › Sistema › Som › Saída.',
        'Confira se a saída é o fone ou a caixa desejada. Veja se o HDMI do monitor está selecionado por engano.',
      ],
      'Nove em cada dez chamados de “PC sem som” são apenas o Windows mandando o áudio para a saída errada (como o monitor HDMI ou o alto-falante interno com o fone plugado).',
      ['O fone ou alto-falante correto está selecionado.', 'volume'],
      ['Outra saída estava marcada ou o fone nem aparece na lista.', 'saida'],
      {
        visual: 'win-sound',
        fallback: {
          title: 'Configurações de Som não abrem?',
          steps: [
            'Clique no ícone de alto-falante perto do relógio e toque na setinha ao lado da barra de volume para ver qual saída está selecionada.',
            'Ou pressione Windows + R, digite mmsys.cpl e verifique qual dispositivo tem o selo verde na aba Reprodução.',
          ],
        },
      },
    ),
    volume: q(
      'Windows e fone estão sem mudo e com volume acima de zero?',
      [
        'Olhe o ícone de alto-falante perto do relógio: se houver um “x” ao lado, o som está silenciado.',
        'Confira também o controle físico no cabo ou na concha do headset (rodinha de volume ou botão de mudo) e as teclas de volume (Fn) do notebook.',
      ],
      'O mudo do Windows e o controle físico do headset funcionam separados — o Windows pode mostrar 80% de volume enquanto a rodinha no fio do fone está zerada.',
      ['Volume acima de zero e nenhum mudo ativo.', 'teste'],
      ['Estava no mudo ou com volume zerado.', 'mudo'],
      { visual: 'win-sound' },
    ),
    teste: q(
      'O som de teste do Windows toca?',
      [
        'Deixe o volume baixo (20%–30%) para não assustar o usuário. Abra Windows + I › Sistema › Som e clique sobre o dispositivo de saída escolhido.',
        'Clique em “Testar” (ou clique e arraste a barra de volume perto do relógio para ouvir o “plim” do Windows).',
      ],
      'Se o Windows toca o som de teste no fone certo, o hardware e o driver estão perfeitos — o ajuste agora é só no Mixer de Volume ou dentro do aplicativo de reunião.',
      ['O som de teste é ouvido claramente no dispositivo esperado.', 'app'],
      ['Não sai som nenhum no teste do Windows.', 'dispositivo'],
      { visual: 'win-sound' },
    ),
    saida: result(
      'Selecionar ou reconectar a saída de áudio correta',
      'O Windows direcionou o áudio para outro dispositivo (como monitor HDMI/dock) ou o fone não foi reconhecido por mau encaixe na porta.',
      [
        'Se o dispositivo certo aparecer na lista em Windows + I › Sistema › Som › Saída, clique nele para torná-lo o padrão.',
        'Se o headset não aparecer na lista, desplugue e reconecte firme em outra porta USB (evite hubs) ou confira se o conector P2 (3,5 mm) está encaixado até o fim.',
        'Em Windows + I › Bluetooth e dispositivos, confirme se o fone está conectado. Só estar emparelhado não basta.',
        'Execute mmsys.cpl no Windows + R, aba Reprodução: clique com o botão direito em uma área vazia, marque “Mostrar dispositivos desabilitados” e reative o fone se estiver desabilitado.',
      ],
      'Clique na barra de volume perto do relógio (em volume baixo) e confirme se o “plim” sai no fone escolhido.',
      'Se o fone continuar sem aparecer mesmo em outra porta USB e funcionando em outro PC, acione o N2 para reinstalar o driver de áudio levando o modelo do fone e do computador.',
      { command: 'mmsys.cpl', visual: 'win-sound' },
    ),
    mudo: result(
      'Desativar o mudo e ajustar o volume',
      'O áudio estava silenciado no Windows, nas teclas de função do notebook ou no controle físico do próprio headset/caixa de som.',
      [
        'Clique no ícone de alto-falante com “x” perto do relógio (ou pressione a tecla Mudo/Fn no teclado) para reativar o som.',
        'Verifique o controle no cabo do headset ou na caixa de som (botão de mudo e rodinha de volume) e suba o volume aos poucos, começando em 25%.',
        'No navegador, olhe se a aba do vídeo ou reunião não está com ícone de alto-falante riscado (clique com o botão direito na aba › Ativar som do site).',
      ],
      'Toque o som de teste do Windows ou um áudio no aplicativo original e confirme se a pessoa ouve confortavelmente.',
      'Se o botão de mudo voltar a travar sozinho ou o volume zerar repetidamente, teste outro teclado/headset para descartar tecla presa e acione Hardware caso persista.',
      { visual: 'win-sound' },
    ),
    app: result(
      'Ajustar o áudio dentro do aplicativo ou Mixer de Volume',
      'O som do Windows está normal, mas o aplicativo específico (Teams, Meet, Zoom ou navegador) está silenciado no Mixer ou apontando para outra saída de áudio.',
      [
        'Windows + I › Sistema › Som › Mixer de volume. Confira se o aplicativo está no mudo ou com volume zero.',
        'No Teams/Zoom/Meet, abra as Configurações de Dispositivos dentro do próprio app e selecione manualmente o mesmo Alto-falante que funcionou no teste do Windows.',
        'Se for uma aba do navegador (Google Meet, YouTube, treinamento), clique com o botão direito na aba e veja se aparece “Ativar som do site”.',
        'Feche e reabra o aplicativo (ou saia e entre novamente na chamada) para aplicar a nova saída.',
      ],
      'Faça uma chamada de teste ou reproduza o áudio no aplicativo original e confirme se o som sai no fone.',
      'Se apenas um aplicativo corporativo continuar mudo após revisar o Mixer e as configurações internas dele, acione o suporte do aplicativo informando nome, versão e qual saída funciona no Windows.',
      { command: 'sndvol', commandId: 'sndvol', visual: 'win-sound' },
    ),
    dispositivo: result(
      'Reiniciar serviço de áudio e testar o fone',
      'O serviço de áudio do Windows travou, o driver de som falhou ou o próprio headset/caixa de som está com defeito físico.',
      [
        'Reinicie o serviço de áudio do Windows executando o comando abaixo no Prompt de Comando como Administrador.',
        'Se o fone for USB, troque de porta USB no computador; se for P2, confirme se não apareceu um pop-up da placa de som (Realtek/Waves) perguntando o que você conectou e selecione “Fone de ouvido / Headset”.',
        'Teste outro fone sabidamente funcional nesta máquina (ou teste este fone no celular/outro PC) para saber na hora se o defeito é no acessório ou no computador.',
        'Abra Gerenciador de Dispositivos (devmgmt.msc) › Controladores de som, vídeo e jogos e veja se há triângulo amarelo no driver de áudio.',
      ],
      'Rode novamente o botão “Testar” em Sistema › Som (com volume baixo) e confirme se o tom é ouvido.',
      'Se o segundo fone também não sair som após reiniciar o serviço de áudio (ou se o driver mostrar erro no Gerenciador de Dispositivos), acione o N2/Hardware levando o resultado do teste cruzado e o nome do driver listado em devmgmt.msc.',
      { command: 'net stop audiosrv && net start audiosrv', commandId: 'net-audiosrv-restart', visual: 'cmd-services' },
    ),
  },
}

const mic: Flow = {
  id: 'microfone',
  title: 'Microfone não funciona',
  description: 'Ninguém ouve a voz em reuniões no Teams, Meet ou Zoom.',
  keywords: 'teams meet headset áudio microfone reunião mudo voz chamada zoom entrada privacidade',
  nodes: {
    start: q(
      'O microfone está no mudo no app, fone ou notebook?',
      [
        'Na chamada, veja se o ícone do microfone está riscado.',
        'Confira o mudo no cabo, a posição da haste do fone e a tecla do microfone no notebook.',
      ],
      'O mudo físico do headset ou a tecla dedicada do notebook cortam a voz antes mesmo de chegar ao Windows, mesmo quando o Teams mostra o microfone aberto.',
      ['Algum botão físico, tecla ou controle da chamada está no mudo.', 'mudo'],
      ['Nenhum controle físico nem o aplicativo estão no mudo.', 'entrada'],
      { visual: 'hw-audio-webcam' },
    ),
    entrada: q(
      'O teste do microfone no Windows reproduz a voz?',
      [
        'Fora da reunião, abra Windows + I › Sistema › Som › Entrada e selecione o microfone.',
        'Escolha Iniciar teste. Diga uma frase neutra, selecione Parar teste e depois Reproduzir.',
      ],
      'O teste ajuda a separar uma falha do aplicativo de um problema de permissão, volume ou hardware.',
      ['A amostra reproduz a voz.', 'app'],
      ['Não há voz na amostra ou o microfone não aparece.', 'privacidade'],
      { visual: 'win-sound' },
    ),
    privacidade: q(
      'O Windows permite acesso ao microfone?',
      [
        'Windows + I › Privacidade e segurança › Microfone.',
        'Confira o acesso ao microfone no dispositivo e para apps. Para navegadores e outros apps de desktop, confira também a permissão de aplicativos da área de trabalho.',
      ],
      'É muito comum o Windows bloquear o microfone inteiro por configuração de privacidade — nesse caso o dispositivo aparece instalado, mas capta silêncio total.',
      ['As permissões de privacidade do microfone estão ativadas.', 'fone'],
      ['Alguma chave de acesso ao microfone estava desativada.', 'permissao'],
      { visual: 'win-sound' },
    ),
    mudo: result(
      'Desativar o mudo físico e do aplicativo',
      'O microfone estava silenciado pelo botão físico do headset, pela tecla de mudo do notebook ou dentro da própria reunião.',
      [
        'Desative o botão de mudo no cabo do headset (apague o LED vermelho) ou abaixe a haste do microfone para a posição de fala.',
        'Pressione a tecla de mudo do microfone no notebook (geralmente F4 ou Fn + F4) para apagar o LED de mudo na tecla.',
        'Clique no ícone de microfone na reunião (Teams/Meet/Zoom) para remover o risco e deixar o áudio ativo.',
      ],
      'Faça uma chamada de teste (ex.: “Fazer uma chamada de teste” no Teams) e confirme se a voz é ouvida com clareza.',
      'Se o botão de mudo físico do headset não responder ou voltar para o vermelho sozinho, teste outro headset e acione Hardware para troca do acessório.',
      { visual: 'hw-audio-webcam' },
    ),
    app: result(
      'Selecionar o microfone certo no aplicativo ou navegador',
      'O microfone capta voz perfeitamente no Windows, mas o aplicativo de reunião (ou o navegador) está usando outra entrada ou teve a permissão de microfone bloqueada no site.',
      [
        'Nas configurações de áudio da reunião, selecione o mesmo microfone que funcionou no teste do Windows.',
        'Se a reunião for no navegador (Google Meet, Teams Web), clique no ícone de cadeado/ajustes ao lado do endereço do site na barra superior, mude Microfone para “Permitir” e recarregue a página.',
        'Feche outros aplicativos de chamada abertos ao mesmo tempo (ex.: Zoom e Teams juntos disputando o mesmo headset) e entre novamente na sala.',
      ],
      'Use o teste de áudio do próprio aplicativo (ou uma chamada rápida com um colega) e confirme se a outra pessoa ouve normalmente.',
      'Se o aplicativo continuar sem listar o microfone mesmo com permissão liberada e funcionando no Windows, acione o suporte do aplicativo/N2 informando o nome do app, a versão e o modelo do headset.',
      { visual: 'win-sound' },
    ),
    permissao: result(
      'Liberar a permissão de microfone no Windows',
      'A configuração de Privacidade do Windows estava bloqueando o uso do microfone para os aplicativos da máquina.',
      [
        'Abra Windows + I › Privacidade e segurança › Microfone. Confira o acesso do microfone antes de revisar as permissões do aplicativo.',
        'Na mesma tela, ative “Permitir que os aplicativos acessem seu microfone” e role para baixo para ver se “Permitir que aplicativos da área de trabalho acessem seu microfone” também está ligado.',
        'Feche completamente o Teams/Zoom/navegador e abra novamente para que o aplicativo enxergue a nova permissão.',
      ],
      'Repita o teste em Sistema › Som › Entrada › microfone e confirme o áudio na chamada.',
      'Se as opções de privacidade estiverem cinzas com o aviso “Algumas configurações são gerenciadas pela sua organização”, acione o N2/Segurança informando o hostname do PC e a necessidade de uso em chamadas.',
      { visual: 'win-sound' },
    ),
    fone: result(
      'Corrigir captura do microfone no Windows e testar hardware',
      'O microfone está com ganho zerado/desabilitado no Windows, mal conectado na porta, com serviço de áudio travado ou defeito físico no headset.',
      [
        'Execute mmsys.cpl no Windows + R, abra a aba Gravação, clique com o botão direito em uma área vazia e marque “Mostrar dispositivos desabilitados”; se o microfone estiver desabilitado, clique em Habilitar.',
        'Dê duplo clique no microfone em Gravação › aba Níveis: confira se o volume está em 80%–100% e se o botão de alto-falante ao lado não está com ícone vermelho de mudo.',
        'Desplugue e reconecte o headset em outra porta USB direta do computador (se for P2 em desktop com duas entradas separadas, o plugue rosa é o de microfone).',
        'Teste outro headset sabidamente bom no PC (ou teste este headset em outro aparelho) e, se necessário, reinicie o serviço de áudio com o comando abaixo em Prompt de Comando (Administrador).',
      ],
      'Fale normalmente e confirme se as barrinhas verdes sobem ao lado do microfone na aba Gravação (mmsys.cpl) e no aplicativo de chamada.',
      'Se outro fone também não captar voz na máquina após checar mmsys.cpl e reiniciar o serviço de áudio, acione N2/Hardware com o modelo do PC, o modelo do headset e se o microfone interno do notebook também falhou.',
      { command: 'net stop audiosrv && net start audiosrv', commandId: 'net-audiosrv-restart', visual: 'cmd-services' },
    ),
  },
}

const input: Flow = {
  id: 'usb',
  title: 'Teclado ou mouse',
  description: 'Teclas não digitam, cursor parado, falha na porta USB ou acessório sem fio.',
  keywords: 'periférico bluetooth pilha digitação cursor teclado mouse usb touchpad receptor sem fio',
  nodes: {
    start: q(
      'O teclado ou mouse funciona em outro programa?',
      [
        'Abra o Bloco de Notas ou a busca do Windows com um controle que funcione.',
        'Digite letras aleatórias, nunca uma senha, ou teste o movimento e o clique do mouse.',
      ],
      'Se o periférico responde perfeitamente no Bloco de Notas e só trava dentro de um ERP ou janela específica, o defeito não é físico — é só aquele aplicativo travado.',
      ['Funciona bem no Bloco de Notas; só falha em um aplicativo.', 'app'],
      ['Não funciona no Bloco de Notas nem no Windows.', 'tipo'],
      { visual: 'win-explorer' },
    ),
    tipo: q(
      'Como o teclado ou mouse se conecta?',
      [
        'Olhe se existe um cabo USB saindo do periférico até o computador ou se ele funciona sem fio (com chave ON/OFF embaixo, pilhas ou pareamento Bluetooth).',
        'Se for o teclado ou touchpad embutido do próprio notebook, escolha “Com cabo USB (ou embutido)”.',
      ],
      'Acessórios sem fio quase sempre param por pilha fraca, chave desligada ou receptor perdido; modelos com fio ou embutidos dependem de porta USB, tecla de bloqueio ou driver.',
      ['Usa pilhas/bateria (Bluetooth ou receptor USB pequeno).', 'carga'],
      ['Conectado por cabo USB ou integrado ao notebook.', 'cabo'],
      {
        visual: 'hw-ports',
        yesLabel: 'Sem fio (Bluetooth / receptor)',
        noLabel: 'Com cabo USB (ou embutido)',
      },
    ),
    carga: q(
      'O dispositivo sem fio está ligado e com carga?',
      [
        'Vire o mouse/teclado e confira se a chave física está na posição ON e se o LED óptico/indicador acende ao clicar ou ligar.',
        'Para Bluetooth, abra Windows + I › Bluetooth e dispositivos. Confira a carga se o acessório informar o nível. Na dúvida, teste pilhas novas.',
      ],
      'Pilha no fim faz o mouse pular, atrasar ou morrer do nada — mesmo quando a luzinha ainda pisca fraco por um segundo.',
      ['Está ligado e com carga/pilhas novas confirmadas.', 'receptor'],
      ['Estava desligado, sem LED ou com pilhas/bateria descarregadas.', 'pilha'],
      { visual: 'hw-ports' },
    ),
    app: result(
      'Destravar o aplicativo que não aceita digitação ou cliques',
      'O teclado e o mouse estão normais, mas a janela do aplicativo congelou, perdeu o foco ou está bloqueada por uma caixa de diálogo oculta.',
      [
        'Pressione Alt + Tab para conferir se há um aviso ou janela pop-up escondida atrás do aplicativo aguardando clique.',
        'Se for o teclado numérico parado só no Excel ou sistema, aperte Num Lock uma vez e confira também se Scroll Lock não está ativado.',
        'Salve o trabalho se possível, feche o aplicativo (ou finalize apenas ele no Gerenciador de Tarefas com Ctrl + Shift + Esc) e abra novamente.',
      ],
      'Volte à tela original do aplicativo e confirme se a digitação e os cliques funcionam normalmente.',
      'Se o congelamento voltar a ocorrer apenas na mesma tela desse sistema, acione o suporte do aplicativo informando o módulo, a ação executada e a versão do programa.',
      { visual: 'win-taskmgr' },
    ),
    cabo: result(
      'Corrigir porta USB, bloqueio de touchpad ou driver do periférico',
      'A porta USB travou ou perdeu contato, o touchpad foi bloqueado por atalho do notebook, o filtro de teclas foi ativado ou o periférico está com defeito.',
      [
        'Se for periférico USB, desconecte e ligue diretamente em outra porta USB do computador (de preferência nas portas traseiras do desktop, sem passar por hub ou dock).',
        'Se for o touchpad do notebook que parou, pressione a tecla de bloqueio de touchpad (geralmente Fn + F5/F6/F7/F9 com ícone de retângulo riscado), dê dois toques no canto superior esquerdo do touchpad (em modelos HP) e confira em Windows + I › Bluetooth e dispositivos › Touchpad se está ativado.',
        'Se houver bipes sem digitação, abra Windows + I › Acessibilidade › Teclado. Só desative teclas de filtro ou de aderência se o usuário confirmar que não precisa delas.',
        'Abra Gerenciador de Dispositivos (devmgmt.msc), expanda Teclados / Mouse e outros dispositivos apontadores, veja se há ícone amarelo e teste outro teclado/mouse bom na mesma porta para isolar se a falha é no acessório ou no PC.',
      ],
      'Abra o Bloco de Notas e teste digitar letras/números ou mover o cursor e clicar com os dois botões.',
      'Se nem outro mouse/teclado bom funcionar em nenhuma porta USB (ou se o teclado interno do notebook falhar mesmo na tela da BIOS), acione Suporte de Hardware informando modelo, patrimônio e o resultado do teste cruzado.',
      { command: 'devmgmt.msc', visual: 'win-devmgmt' },
    ),
    receptor: result(
      'Reconectar o receptor USB ou emparelhamento Bluetooth',
      'O pequeno receptor USB (dongle) perdeu comunicação com a porta, está sofrendo interferência ou a conexão Bluetooth ficou travada.',
      [
        'Se o kit usa receptor USB (dongle), desconecte-o, aguarde 5 segundos e encaixe em uma porta USB frontal ou mais próxima do mouse/teclado (portas USB 3.0 traseiras às vezes causam interferência em receptores 2,4 GHz).',
        'Confira se o mouse/teclado com botão de canal (1 / 2 / 3) não foi trocado sem querer para outro canal de conexão.',
        'Se for Bluetooth, abra Windows + I › Bluetooth e dispositivos, desligue e ligue a chave do Bluetooth; se continuar como “Emparelhado” sem conectar, clique nos três pontos › Remover dispositivo, coloque o acessório em modo pareamento e adicione novamente.',
        'Teste o mesmo mouse/teclado em outro PC para ver se o acessório e o receptor estão íntegros.',
      ],
      'Mova o cursor e digite um texto curto no Bloco de Notas para confirmar resposta imediata sem travamentos.',
      'Se o receptor não for reconhecido em nenhum computador ou o Bluetooth do PC não ativar, acione Suporte de Hardware informando modelo do periférico, tipo de conexão e patrimônio do PC.',
      { visual: 'hw-ports' },
    ),
    pilha: result(
      'Ligar o periférico e trocar pilhas ou carregar a bateria',
      'O acessório sem fio estava desligado na chave ou com pilhas/bateria fracas demais para manter o sinal estável.',
      [
        'Deslize a chave inferior para a posição ON e observe se o LED de status acende.',
        'Troque as pilhas por pilhas novas (conferindo a polaridade + e - dentro do compartimento) ou conecte o cabo USB de carregamento por 10 minutos se for recarregável.',
        'Aguarde 5 segundos e clique algumas vezes no botão esquerdo do mouse ou aperte Espaço no teclado para acordar a conexão.',
      ],
      'Teste o cursor e a digitação no Bloco de Notas e confirme se responde sem atraso.',
      'Se não acender nenhum LED nem responder mesmo com pilhas novas confirmadas (ou após carregar no cabo), solicite a substituição do periférico ao Suporte de Hardware informando modelo e setor.',
      { visual: 'hw-ports' },
    ),
  },
}

export const flows: Flow[] = [
  internet,
  printer,
  slow,
  login,
  email,
  system,
  folder,
  display,
  power,
  audio,
  mic,
  input,
  ...additional,
  ...networkAccessFlows,
  ...printSystemFlows,
  ...hardwareMediaFlows,
  ...appsCloudFlows,
  ...corpNetworkFlows,
  ...networkInfraFlows,
  ...identityAdFlows,
  ...microsoft365Flows,
  ...multiVendorFlows,
  ...linuxSupportFlows,
  ...advancedN2Flows,
]
export const flowById = new Map<string, Flow>(flows.map((f) => [f.id, f]))
export const flowSearch = new Map<string, string>(
  flows.map((f) => [f.id, normalize([f.title, f.keywords, f.description].join(' '))]),
)
