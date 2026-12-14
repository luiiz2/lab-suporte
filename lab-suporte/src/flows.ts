import { q, result, type Flow } from './model'
import { additional } from './additional'
import { networkAccessFlows } from './catalog/networkAccess'
import { printSystemFlows } from './catalog/printSystem'
import { hardwareMediaFlows } from './catalog/hardwareMedia'
import { appsCloudFlows } from './catalog/appsCloud'
import { normalize } from './tickets'
export * from './model'
const prompt = 'Pressione Windows + R, digite cmd e tecle Enter.'
const tasks = 'Abra o Gerenciador de Tarefas com Ctrl + Shift + Esc e selecione Processos.'
const compare = 'Observe durante um minuto enquanto a lentidão acontece. Ignore picos rápidos.'
const settings =
  'Windows + I › Bluetooth e dispositivos no Windows 11 ou Dispositivos no 10 › Impressoras e scanners.'

const internet: Flow = {
  id: 'rede',
  title: 'Sem internet',
  description: 'Wi-Fi, cabo de rede, conexão e DNS.',
  keywords: 'gateway ip dhcp link ethernet navegador site roteador wifi wi-fi ping',
  test: 'Na mesma máquina e na rede de trabalho, abra novamente o serviço que falhou. Confirme com a pessoa se voltou a funcionar.',
  nodes: {
    start: q(
      'O computador usa Wi-Fi?',
      [
        'No computador atendido, pressione Windows + I e abra Rede e Internet.',
        'Veja o tipo de conexão no topo da tela. Se estiver desconectado, confirme com a pessoa se ela costuma usar uma rede sem fio ou um cabo.',
      ],
      'A primeira verificação muda de acordo com a conexão. No Wi-Fi, confira a rede escolhida. No cabo, confira o encaixe.',
      ['A conexão esperada é sem fio.', 'wifi'],
      ['A conexão esperada é por cabo de rede.', 'cabo'],
    ),
    wifi: q(
      'O Wi-Fi mostra “Conectado” na rede correta?',
      [
        'Windows 11: pressione Windows + A e abra a lista ao lado de Wi-Fi. Windows 10: clique no ícone de rede na barra de tarefas.',
        'Compare o nome da rede conectada com o nome autorizado para o setor. Não peça a senha do usuário.',
      ],
      'Estar conectado a uma rede diferente pode impedir o acesso aos serviços internos.',
      ['A rede correta está conectada, mesmo que apareça “Sem Internet”.', 'ip'],
      ['Está desconectado, em outra rede ou a rede sumiu.', 'alcance'],
    ),
    alcance: q(
      'Outro aparelho do setor encontra essa rede?',
      [
        'Peça a um colega próximo para abrir a lista de Wi-Fi em outro aparelho autorizado.',
        'Procure o mesmo nome de rede, sem se conectar. Se não houver outro aparelho, use “Não consegui verificar”.',
      ],
      'Uma comparação no mesmo local ajuda a separar uma falha individual de uma indisponibilidade do setor.',
      ['A rede aparece no outro aparelho.', 'adaptador'],
      ['A rede também não aparece no outro aparelho.', 'setor'],
    ),
    cabo: q(
      'O Windows reconhece o cabo de rede?',
      [
        'Confira se o cabo de rede está encaixado no computador ou na base e no ponto de parede. Observe sem desconectar.',
        'Em Configurações › Rede e Internet › Ethernet, procure o estado da conexão. Uma luz apagada sozinha não confirma defeito.',
      ],
      'Sem o enlace físico, os testes de endereço e de nomes ainda não ajudam.',
      ['Ethernet mostra uma rede ou indica conexão sem internet.', 'ip'],
      ['Aparece “Cabo desconectado” ou a Ethernet não é reconhecida.', 'fisico'],
    ),
    ip: q(
      'O IPv4 e o gateway aparecem como esperado?',
      [
        prompt,
        'Digite o comando abaixo. Procure o bloco Ethernet ou Wi-Fi em uso e ignore adaptadores desconectados.',
        'Leia “Endereço IPv4” e “Gateway Padrão”. Exemplo fictício de par válido para este teste: 192.168.1.20 e 192.168.1.1. Em rede apenas IPv6, escolha “Não se aplica”.',
      ],
      'O IPv4 identifica a máquina na rede. O gateway é a saída local. Um endereço 169.254.x.x pode indicar que o computador não recebeu configuração automática.',
      ['Há IPv4 diferente de 169.254.x.x e 0.0.0.0, e o gateway está preenchido.', 'gateway'],
      ['Falta um dos valores ou o IPv4 começa por 169.254 ou é 0.0.0.0.', 'dhcp'],
      'ipconfig',
    ),
    gateway: q(
      'O gateway responde ao ping?',
      [
        'Na janela do cmd, localize o Gateway Padrão exibido pelo ipconfig.',
        'Digite ping, um espaço e o número do gateway. Substitua o endereço do exemplo pelo valor real antes de executar.',
        'Aguarde as respostas e confira se o endereço de origem corresponde ao gateway.',
      ],
      'O ping testa a resposta de um destino. A rede pode bloquear esse tipo de mensagem, então uma ausência de resposta não prova queda.',
      ['Há resposta do gateway com tempo e TTL.', 'externo'],
      ['Só há tempo esgotado, erro ou destino inacessível.', 'comparar'],
      'ping 192.168.1.1',
    ),
    comparar: q(
      'Apesar do ping, o serviço original abre agora?',
      [
        'No navegador ou aplicativo autorizado, abra a tela solicitada sem repetir uma transação.',
        'Confira se aparece conteúdo atual. Não ignore alertas de certificado.',
      ],
      'O gateway pode não responder a ICMP mesmo quando o tráfego da aplicação passa.',
      ['O serviço está acessível.', 'app'],
      ['Continua indisponível.', 'local'],
    ),
    externo: q(
      'Um IP externo autorizado responde?',
      [
        'No cmd, use ping com um IP de teste permitido pela organização. O endereço abaixo é apenas um exemplo público.',
        'Confira se aparece uma resposta desse IP com tempo e TTL. Se o teste não for permitido, pule a verificação.',
      ],
      'O teste usa um endereço numérico e independe do DNS. Alguns ambientes bloqueiam ping mesmo com a internet funcionando.',
      ['Pelo menos uma resposta veio do destino.', 'dns'],
      ['Nenhuma resposta válida chegou.', 'web'],
      'ping 8.8.8.8',
    ),
    web: q(
      'Algum site de teste permitido abre normalmente?',
      [
        'Abra uma janela privada do navegador e acesse um site externo aprovado que costuma funcionar.',
        'Atualize a página. Não ignore avisos de certificado nem faça login para este teste.',
      ],
      'Um site funcionando mesmo sem ping indica que o acesso externo pode estar disponível.',
      ['A página carrega com conteúdo.', 'app'],
      ['A página não carrega ou mostra erro.', 'saida'],
    ),
    dns: q(
      'O DNS devolve um endereço para o site?',
      [
        'No cmd, consulte o nome de um site autorizado, sem https:// nem barras. Troque o nome do exemplo se necessário.',
        'Leia o bloco final, após a identificação do servidor. Procure o nome consultado e um ou mais endereços. O endereço do servidor no início não conta.',
      ],
      'DNS traduz nomes em endereços. Uma falha no navegador, sozinha, não comprova erro de DNS.',
      ['O bloco de resposta contém endereço para o nome consultado.', 'app'],
      ['Aparece tempo esgotado, falha ou domínio inexistente.', 'dnsFalha'],
      'nslookup example.com',
    ),
    adaptador: result(
      'Conexão Wi-Fi individual',
      'Confira o modo avião e selecione a rede autorizada com o usuário. Deixe que ele digite as próprias credenciais.',
      'Se continuar desconectado, registre o erro e encaminhe ao suporte de rede.',
    ),
    setor: result(
      'Rede Wi-Fi não vista em duas estações',
      'Registre o local, o horário e em quais aparelhos a rede não apareceu.',
      'Acione a equipe de redes para verificar a cobertura e o ponto de acesso.',
    ),
    fisico: result(
      'Conexão física não detectada',
      'Com autorização, reencaixe apenas o cabo da estação atendida. Confira novamente o estado de Ethernet.',
      'Se continuar desconectado, encaminhe o ponto e o patrimônio para a infraestrutura.',
    ),
    dhcp: result(
      'Configuração de rede incompleta',
      'Confira novamente o adaptador em uso e anote qual campo faltou. Preserve a configuração atual.',
      'Peça à equipe de rede que verifique a atribuição de endereços e a configuração esperada.',
    ),
    local: result(
      'Gateway sem resposta',
      'Compare o acesso ao mesmo serviço em outra estação autorizada do setor.',
      'Informe o resultado à equipe de rede para diferenciar bloqueio de ping e falha de acesso.',
    ),
    saida: result(
      'Acesso externo não confirmado',
      'Compare o mesmo site em outra máquina do setor e anote a mensagem de erro.',
      'Encaminhe à rede com horário, alcance da falha e resultado dos testes.',
    ),
    dnsFalha: result(
      'Possível falha na resolução de nomes',
      'Confira a digitação e consulte outro domínio conhecido e autorizado, sem alterar o DNS.',
      'Registre se a falha afeta um ou mais nomes e encaminhe à equipe de rede.',
    ),
    app: result(
      'Verificar o serviço específico',
      'Abra o mesmo endereço em outro navegador autorizado e compare com um segundo site permitido.',
      'Se apenas um serviço falhar, encaminhe ao responsável pelo sistema com o erro observado.',
    ),
  },
}

const printer: Flow = {
  id: 'impressora',
  title: 'Impressora não imprime',
  description: 'Fila travada, erro no painel ou offline.',
  keywords: 'impressão papel toner spooler driver usb imprimir',
  test: 'Com autorização, peça uma impressão simples sem dados pessoais no aplicativo original. Confira se saiu completa na impressora correta.',
  nodes: {
    start: q(
      'A impressora está ligada e sem alertas?',
      [
        'Confirme o nome ou a etiqueta da impressora que deveria receber o documento.',
        'Olhe o visor e as luzes. Se estiver em repouso, toque no painel para acordar. Procure avisos de papel, tampa ou toner.',
      ],
      'Uma parada indicada no painel pode impedir a impressão antes mesmo de o Windows enviar o documento.',
      ['O painel está pronto ou em espera, sem erro.', 'instalada'],
      ['Está desligada ou há alerta impedindo a impressão.', 'painel'],
    ),
    instalada: q(
      'A impressora aparece no Windows?',
      [settings, 'Compare a lista com o nome ou etiqueta do equipamento. Ignore “Imprimir em PDF”.'],
      'Uma fila com nome parecido pode enviar documentos para outro local.',
      ['O nome correto aparece na lista.', 'online'],
      ['A impressora correta não está na lista.', 'ausente'],
    ),
    online: q(
      'O Windows mostra a impressora como offline?',
      [
        'Windows 11: selecione a impressora e Abra a fila de impressão. No 10, selecione a impressora e use Abrir fila.',
        'Leia o estado no topo da fila e na tela anterior. Procure “Offline” ou “Desconectada”.',
      ],
      'A fila pode existir mesmo quando o Windows perdeu a comunicação com o equipamento.',
      ['Aparece offline ou desconectada.', 'usb'],
      ['A impressora está disponível ou pronta.', 'fila'],
    ),
    usb: q(
      'O cabo USB liga a impressora diretamente ao PC?',
      [
        'Siga visualmente o cabo de dados até o computador ou a base, sem soltar os conectores.',
        'Se houver apenas rede, Wi-Fi ou uma fila compartilhada, confirme isso com o responsável pelo equipamento.',
      ],
      'Uma conexão USB depende da estação. Uma fila de rede também depende da infraestrutura ou de um servidor.',
      ['O cabo USB está ligado à estação.', 'usbImp'],
      ['A impressora usa rede ou fila compartilhada.', 'redeImp'],
    ),
    fila: q(
      'Há um documento parado na fila?',
      [
        'Na fila de impressão, compare os horários e o estado dos trabalhos, sem abrir os documentos.',
        'Observe se o primeiro trabalho permanece em erro ou sem progresso enquanto a impressora está pronta.',
      ],
      'Um trabalho parado pode bloquear os seguintes. Um documento grande ainda em progresso não é uma falha.',
      ['Há um trabalho em erro, pausado ou sem progresso.', 'travada'],
      ['A fila está vazia ou avança normalmente.', 'teste'],
    ),
    teste: q(
      'A página de teste do Windows sai no papel?',
      [
        'Com autorização, volte à impressora em Impressoras e scanners e abra Propriedades da impressora.',
        'Na aba Geral, escolha Imprimir página de teste uma única vez. Confira o equipamento e recolha a folha.',
      ],
      'Esse teste usa a fila do Windows sem depender do aplicativo que originou o problema.',
      ['A página saiu completa na impressora certa.', 'programa'],
      ['A página não saiu ou saiu incorreta.', 'driver'],
    ),
    painel: result(
      'Verificar o painel e a alimentação',
      'Anote o aviso. Se autorizado, siga a indicação simples do painel, como repor papel. Não force peças.',
      'Para erro persistente ou falta de energia, encaminhe à manutenção com modelo e código.',
    ),
    ausente: result(
      'Fila não localizada',
      'Confirme com o suporte o nome da fila corporativa e se ela está liberada para a estação.',
      'Solicite a instalação pelo processo aprovado, informando setor e equipamento.',
    ),
    usbImp: result(
      'Fila USB indicada como offline',
      'Com a fila ociosa e autorização, confira o encaixe do USB na estação atendida.',
      'Se continuar offline, peça verificação do cabo, da porta e do driver.',
    ),
    redeImp: result(
      'Fila de rede offline',
      'Compare o estado da mesma fila em outra estação autorizada.',
      'Informe à equipe de impressão se o problema é individual ou coletivo.',
    ),
    travada: result(
      'Possível bloqueio na fila',
      'Na fila, com permissão do dono, clique com o botão direito apenas no trabalho dele que parou e escolha Cancelar. Aguarde o item sair. Se houver outros trabalhos, preserve-os.',
      'Se o bloqueio persistir, acione o suporte de impressão com o estado e horário.',
    ),
    programa: result(
      'Verificar aplicativo e destino',
      'Na tela de impressão do aplicativo, selecione a fila correta e confira o intervalo de páginas.',
      'Se apenas um arquivo falhar, registre o formato e encaminhe ao suporte do aplicativo.',
    ),
    driver: result(
      'Falha também na página de teste',
      'Registre o estado da fila após o teste e o código exibido no equipamento.',
      'Solicite a verificação da fila, do serviço de impressão e do driver pela equipe responsável.',
    ),
  },
}
const slow: Flow = {
  id: 'lento',
  title: 'Computador lento',
  description: 'Demora para ligar ou travamentos.',
  keywords: 'cpu ram hd ssd desempenho login programa windows travando',
  test: 'Repita a tarefa que estava lenta nas mesmas condições. Se a falha era ao iniciar, combine um novo login com a pessoa após ela salvar o trabalho.',
  nodes: {
    start: q(
      'A lentidão acontece só em um programa?',
      [
        'Peça à pessoa que mostre a tarefa lenta e observe quanto tempo leva.',
        'Abra o Bloco de Notas e uma pasta no Explorador de Arquivos. Compare a resposta durante a falha.',
      ],
      'Quando só um programa demora, vale testar o aplicativo antes de mexer no computador.',
      ['Outros programas funcionam normalmente na mesma hora.', 'programa'],
      ['A lentidão afeta o sistema ou ocorre ao ligar.', 'inicio'],
    ),
    inicio: q(
      'A lentidão passa depois de entrar no Windows?',
      [
        'Pergunte em que momento o atraso começa e quanto tempo dura.',
        'Após a área de trabalho carregar, espere os programas iniciais abrirem e teste a mesma tarefa.',
      ],
      'A demora limitada ao login pode estar relacionada aos programas de inicialização, ao perfil ou à rede.',
      ['Depois de iniciar, o computador funciona normalmente.', 'login'],
      ['O computador continua lento durante o uso.', 'disco'],
    ),
    disco: q(
      'O uso do disco permanece perto de 100%?',
      [
        tasks,
        'Clique no título Disco para ordenar do maior para o menor. Leia a porcentagem no topo.',
        compare,
      ],
      'A porcentagem indica atividade. Ela não informa quanto espaço livre há na unidade.',
      ['O disco se mantém perto de 100% enquanto trava.', 'io'],
      ['O disco fica abaixo disso ou só tem picos.', 'memoria'],
    ),
    memoria: q(
      'A memória fica quase toda ocupada?',
      [
        'Em Processos, ordene pela coluna Memória e anote o programa que mais consome.',
        'Em Desempenho › Memória, compare Em uso e Disponível.',
        compare,
      ],
      'Pouca memória disponível durante o uso pode forçar o sistema a usar mais o disco.',
      ['O uso se mantém acima de 90% com pouca memória disponível.', 'ram'],
      ['Ainda há memória livre e o uso não é persistente.', 'cpu'],
    ),
    cpu: q(
      'A CPU permanece perto de 100%?',
      [
        'Volte a Processos, clique em CPU e deixe o maior valor no topo.',
        compare,
        'Anote qual processo aparece primeiro. Não finalize processos do sistema.',
      ],
      'CPU é o processador. Porcentagens altas indicam atividade e precisam ser comparadas com a tarefa em execução.',
      ['O uso total continua perto de 100% durante a falha.', 'processo'],
      ['O uso cai ou não acompanha a lentidão.', 'geral'],
    ),
    programa: result(
      'Lentidão concentrada no aplicativo',
      'Após salvar o trabalho, reabra o aplicativo com autorização e compare uma tarefa simples com a original.',
      'Registre o tempo, o programa e a ação lenta para o suporte do sistema.',
    ),
    login: result(
      'Demora na inicialização',
      'Abra Ctrl + Shift + Esc. No Windows 11, veja Aplicativos de inicialização. No Windows 10, veja Mais detalhes › Inicializar. Confira impacto sem alterar itens.',
      'Registre se o atraso ocorre antes ou depois da senha e peça análise do perfil e dos aplicativos.',
    ),
    io: result(
      'Atividade de disco elevada',
      'Identifique o processo com mais atividade e confira o espaço livre em Explorador › Este Computador.',
      'Informe duração, processo e espaço disponível ao suporte. Evite excluir arquivos do usuário.',
    ),
    ram: result(
      'Possível pressão de memória',
      'Com o trabalho salvo e permissão, peça ao usuário que feche aplicativos dispensáveis, um por vez.',
      'Anote a memória instalada e os programas necessários para avaliar capacidade.',
    ),
    processo: result(
      'Processamento intenso',
      'Identifique o processo e acompanhe se o uso cai ao concluir a tarefa. Preserve serviços do sistema e de proteção.',
      'Registre nome, duração e percentual para análise técnica.',
    ),
    geral: result(
      'Lentidão sem causa evidente',
      'Compare uma tarefa local com outra que depende da rede e registre os tempos.',
      'Encaminhe os passos para reproduzir a falha, o horário e os recursos observados.',
    ),
  },
}
const display: Flow = {
  id: 'video',
  title: 'Monitor sem imagem',
  description: 'Tela preta, sem sinal ou saída incorreta.',
  keywords: 'tela hdmi vga displayport projetor vídeo imagem computador não liga',
  test: 'Confira se a área de trabalho aparece e permanece estável no monitor que estava sem imagem.',
  nodes: {
    start: q(
      'O menu do próprio monitor aparece?',
      [
        'Localize o botão Menu na lateral ou embaixo da tela externa. Pressione uma vez.',
        'Procure um menu de brilho ou entrada, mesmo que apareça “Sem sinal”. Para tela interna de notebook, pule esta verificação.',
      ],
      'O menu é gerado pelo monitor e pode aparecer sem sinal do computador.',
      ['O monitor exibe o menu ou a mensagem “Sem sinal”.', 'pc'],
      ['A tela não mostra nada, nem o menu.', 'energia'],
    ),
    pc: q(
      'O computador dá sinais de estar ligado?',
      [
        'Confira o indicador de energia do gabinete ou notebook e observe se outra tela funciona.',
        'Se houver dúvida, evite segurar o botão de ligar. Isso pode interromper o trabalho aberto.',
      ],
      'Um monitor funcional depende de uma fonte de vídeo ativa.',
      ['Há indicação de funcionamento na estação.', 'fonte'],
      ['A estação também parece desligada.', 'estacao'],
    ),
    fonte: q(
      'A entrada selecionada corresponde ao cabo?',
      [
        'Observe o nome junto à porta do monitor, como HDMI 1 ou DisplayPort.',
        'Abra Input ou Source no monitor e compare o nome selecionado com a porta usada.',
      ],
      'O monitor pode estar procurando imagem em outra entrada.',
      ['A entrada corresponde à porta em uso.', 'sinal'],
      ['Está selecionada outra entrada.', 'entrada'],
    ),
    energia: result(
      'Monitor sem resposta visível',
      'Confira o indicador de energia e, se o monitor estiver desligado, pressione brevemente o botão de ligar.',
      'Sem resposta, informe o modelo e o estado da luz à manutenção.',
    ),
    estacao: result(
      'Estação possivelmente desligada',
      'Confirme com o usuário se a estação estava desligada e siga a rotina normal de inicialização autorizada.',
      'Se não iniciar, encaminhe à equipe de hardware sem abrir o gabinete.',
    ),
    sinal: result(
      'Verificar o sinal de vídeo',
      'Confira o encaixe do cabo de vídeo nas duas pontas. Se houver outra tela ativa, confira o modo escolhido em Windows + P.',
      'Registre o tipo de cabo, a base e o aviso exibido para o suporte de hardware.',
    ),
    entrada: result(
      'Entrada de vídeo divergente',
      'Com autorização, selecione em Source a mesma entrada indicada na porta conectada.',
      'Se o aviso persistir, peça um teste com cabo e monitor conhecidos.',
    ),
  },
}
const audio: Flow = {
  id: 'som',
  title: 'Sem som',
  description: 'Fones, caixas de som e chamadas.',
  keywords: 'headset alto falante volume reunião teams áudio',
  test: 'Repita o áudio no aplicativo original com volume baixo e confirme se a pessoa ouve pelo dispositivo esperado.',
  nodes: {
    start: q(
      'A saída de som correta está selecionada?',
      [
        'Pressione Windows + I. Abra Sistema › Som › Saída.',
        'Compare o dispositivo marcado com o fone ou caixa que a pessoa quer usar. Um monitor HDMI também pode aparecer.',
      ],
      'O Windows pode enviar o áudio para outra saída mesmo com o volume alto.',
      ['A saída desejada aparece selecionada.', 'volume'],
      ['Outra saída está marcada ou o dispositivo não aparece.', 'saida'],
    ),
    volume: q(
      'O volume está acima de zero e sem mudo?',
      [
        'Veja o controle de volume em Sistema › Som e o ícone de alto-falante.',
        'Confira também se o fone tem roda de volume ou botão físico de mudo.',
      ],
      'O controle do dispositivo e o do Windows podem silenciar a saída separadamente.',
      ['Os controles permitem ouvir áudio.', 'teste'],
      ['Há mudo ativo ou volume zerado.', 'mudo'],
    ),
    teste: q(
      'O teste de som do Windows é audível?',
      [
        'Avise a pessoa e deixe o volume baixo. Em Sistema › Som, abra as propriedades da saída.',
        'Clique em Testar e ouça o tom. Se a opção não existir, escolha “Não consegui verificar”.',
      ],
      'Um tom audível indica que o Windows consegue reproduzir som fora do aplicativo.',
      ['O tom é ouvido na saída correta.', 'app'],
      ['O teste é executado, mas não há som.', 'dispositivo'],
    ),
    saida: result(
      'Saída de áudio incorreta ou ausente',
      'Confirme o encaixe do fone e selecione a saída correta se estiver disponível.',
      'Se a saída não aparecer, informe ao suporte o modelo e o tipo de conexão.',
    ),
    mudo: result(
      'Volume silenciado',
      'Com permissão, retire o mudo e ajuste o volume aos poucos, começando baixo.',
      'Se continuar sem som, verifique a saída e o teste de som do Windows.',
    ),
    app: result(
      'Verificar áudio do aplicativo',
      'No 11, veja Sistema › Som › Mixer de volume. No 10, clique com o botão direito no alto-falante e abra o Mixer de Volume. Confira a saída na chamada.',
      'Se o problema ocorrer apenas no aplicativo, informe nome e versão ao suporte.',
    ),
    dispositivo: result(
      'Falha de reprodução no dispositivo',
      'Compare o teste com outro fone autorizado em volume baixo.',
      'Informe ao suporte se o segundo dispositivo funcionou.',
    ),
  },
}
const input: Flow = {
  id: 'usb',
  title: 'Teclado ou mouse',
  description: 'Falha no USB ou na conexão sem fio.',
  keywords: 'periférico bluetooth pilha digitação cursor',
  test: 'Na tarefa original, confirme a digitação ou o movimento e os cliques. Use texto fictício para testar o teclado.',
  nodes: {
    start: q(
      'O dispositivo funciona fora do programa aberto?',
      [
        'Com outro controle disponível, abra o Bloco de Notas pelo menu Iniciar.',
        'Digite algumas letras de teste ou mova e clique com o mouse na janela. Não use um campo de senha.',
      ],
      'Se o controle funciona em outra janela, pode haver um bloqueio apenas no programa original.',
      ['Funciona normalmente no Bloco de Notas.', 'app'],
      ['Também não funciona nessa janela.', 'tipo'],
    ),
    tipo: q(
      'O teclado ou mouse é sem fio?',
      [
        'Veja se há um cabo de dados ligando o dispositivo ao computador.',
        'Procure uma chave de ligar, símbolo Bluetooth ou pequeno receptor USB associado.',
      ],
      'Dispositivos sem fio dependem de carga e de um receptor ou pareamento.',
      ['Usa Bluetooth ou receptor sem fio.', 'carga'],
      ['Usa um cabo de dados.', 'cabo'],
    ),
    carga: q(
      'O dispositivo está ligado e com carga?',
      [
        'Confira a posição da chave e o indicador de bateria, se disponível.',
        'Em Configurações, abra Bluetooth e dispositivos no 11 ou Dispositivos › Bluetooth e outros dispositivos no 10. Veja se há nível de bateria. Sem indicação confiável, pule a verificação.',
      ],
      'Falta de carga pode imitar uma desconexão.',
      ['Está ligado e há carga confirmada.', 'receptor'],
      ['Está desligado ou com bateria fraca.', 'pilha'],
    ),
    app: result(
      'Resposta limitada a uma janela',
      'Salve o trabalho e, com autorização, reabra apenas o aplicativo que não responde.',
      'Se persistir, registre a tela e a operação para o suporte do sistema.',
    ),
    cabo: result(
      'Verificar conexão do periférico',
      'Com autorização, teste apenas o cabo desse periférico em outra porta USB liberada da estação.',
      'Se persistir, solicite comparação com outro periférico conhecido.',
    ),
    receptor: result(
      'Verificar conexão sem fio',
      'Confira o encaixe do receptor correto ou o estado de conexão Bluetooth, sem apagar pareamentos.',
      'Informe modelo e tipo de conexão ao suporte de hardware.',
    ),
    pilha: result(
      'Verificar alimentação do periférico',
      'Ligue o dispositivo ou providencie carga conforme o modelo e a autorização do setor.',
      'Se não houver resposta com carga, encaminhe para avaliação do periférico.',
    ),
  },
}

const login: Flow = {
  id: 'login',
  title: 'Não consigo entrar',
  description: 'Senha, bloqueio ou acesso negado.',
  keywords: 'login usuário acesso senha expirada windows domínio conta bloqueio entrar autenticação mfa',
  test: 'Peça ao próprio usuário que confirme o acesso pelo canal oficial. Se houver bloqueio, aguarde a liberação antes de tentar.',
  nodes: {
    start: q(
      'A mensagem indica conta bloqueada ou senha expirada?',
      [
        'Peça à pessoa que mostre somente o aviso na tela de entrada, sem exibir a senha.',
        'Leia o texto exato. Procure termos como “bloqueada”, “desabilitada” ou “expirou”. Evite repetir tentativas.',
      ],
      'Um bloqueio explícito exige o processo de recuperação da organização.',
      ['O aviso menciona bloqueio, desativação ou expiração.', 'bloqueio'],
      ['O aviso é diferente ou não há mensagem.', 'permissao'],
    ),
    permissao: q(
      'O acesso é negado depois que a pessoa entra?',
      [
        'Pergunte se ela já chegou à tela inicial do sistema com a própria conta.',
        'Observe se o erro aparece só ao escolher um módulo ou abrir um recurso.',
      ],
      'Entrar no sistema e ter permissão para uma função são verificações diferentes.',
      ['Ela entra, mas o recurso exibe acesso negado.', 'perfil'],
      ['A falha ocorre na própria entrada.', 'teclado'],
    ),
    teclado: q(
      'A conta e o teclado estão como esperado?',
      [
        'Peça ao usuário que confira a conta exibida e a opção de entrada, como PIN ou senha.',
        'Confira o idioma do teclado no canto da tela e a luz de Caps Lock. Não solicite senha nem código.',
      ],
      'Mudança de idioma altera símbolos, e PIN e senha são métodos diferentes.',
      ['Conta, método e teclado parecem corretos.', 'identidade'],
      ['A conta, o método ou o teclado está diferente.', 'ajuste'],
    ),
    bloqueio: result(
      'Aviso de restrição da conta',
      'Interrompa novas tentativas e oriente a pessoa a seguir a recuperação oficial, com a validação de identidade exigida.',
      'Encaminhe o tipo de aviso à equipe de acessos. Não registre códigos nem senhas.',
    ),
    perfil: result(
      'Possível falta de permissão',
      'Anote o nome da função e em qual etapa o acesso foi negado.',
      'Solicite revisão do perfil ao gestor do sistema pelo processo do setor.',
    ),
    ajuste: result(
      'Opção de entrada divergente',
      'Peça à pessoa que selecione a própria conta, o método e o idioma corretos antes de tentar novamente.',
      'Se houver outra falha, suspenda as tentativas e solicite suporte de acessos.',
    ),
    identidade: result(
      'Falha de entrada a esclarecer',
      'Registre o tipo de acesso, o horário e o erro sem incluir credenciais.',
      'Encaminhe ao suporte de identidade para validar a situação da conta.',
    ),
  },
}
const email: Flow = {
  id: 'email',
  title: 'E-mail e Outlook',
  description: 'Falha ao enviar ou receber e-mails.',
  keywords: 'email outlook anexos correio caixa sincronização e-mail receber enviar',
  test: 'Confirme com a pessoa se a mensagem esperada aparece ou se o envio original foi concluído. Evite reenviar mensagens em duplicidade.',
  nodes: {
    start: q(
      'O mesmo problema acontece no webmail?',
      [
        'Peça ao usuário que abra o portal oficial de e-mail no navegador e entre com a própria conta.',
        'Compare o envio ou recebimento no portal e no Outlook. Se não houver webmail autorizado, pule este teste.',
      ],
      'A comparação ajuda a separar o aplicativo local de falhas da conta ou do serviço.',
      ['A mesma falha ocorre nos dois.', 'cota'],
      ['O e-mail funciona no navegador.', 'cliente'],
    ),
    cliente: q(
      'O Outlook abre e mostra as pastas?',
      [
        'Abra o Outlook pelo menu Iniciar e aguarde a tela principal.',
        'Confira se aparecem Caixa de Entrada e a conta esperada. Não abra mensagens particulares.',
      ],
      'Um aplicativo que não inicia exige um atendimento diferente de uma pasta sem atualização.',
      ['A tela e as pastas aparecem.', 'sync'],
      ['O aplicativo trava, fecha ou não carrega.', 'abrir'],
    ),
    cota: q(
      'Há um aviso de caixa cheia ou cota excedida?',
      [
        'Peça à pessoa que leia os avisos da caixa ou a mensagem de devolução.',
        'Procure “armazenamento cheio”, “mailbox full” ou “quota exceeded”. Confira se o aviso se refere à própria caixa.',
      ],
      'Uma caixa cheia pode impedir o envio e o recebimento.',
      ['A própria caixa mostra limite de armazenamento atingido.', 'cheia'],
      ['Não há aviso de limite na própria caixa.', 'envio'],
    ),
    envio: q(
      'O problema é enviar mensagens?',
      [
        'Peça à pessoa que confira a Caixa de Saída, Itens Enviados e eventuais devoluções.',
        'Compare com a queixa inicial sem reenviar o e-mail. Se o portal não abre ou o problema não envolve envio ou recebimento, selecione Não se aplica e consulte Sistema não abre.',
      ],
      'O caminho de uma mensagem enviada é diferente do de uma recebida.',
      ['Há envio parado ou devolvido.', 'saida'],
      ['A pessoa aguarda um e-mail que não chegou.', 'entrada'],
    ),
    sync: result(
      'Diferença entre Outlook e webmail',
      'Confira a conta escolhida e os filtros de exibição. No Outlook clássico, verifique em Enviar/Receber se Trabalhar Offline está ativo.',
      'Se continuar, informe ao suporte a versão do Outlook e a última atualização visível.',
    ),
    abrir: result(
      'Outlook não inicia corretamente',
      'Com permissão e trabalho salvo, feche a janela normalmente e reabra pelo menu Iniciar. Use o webmail aprovado se necessário.',
      'Registre em que tela parou e acione o suporte de aplicativos.',
    ),
    cheia: result(
      'Limite de armazenamento informado',
      'Verifique o indicador de armazenamento com o usuário. Preserve mensagens e anexos.',
      'Solicite orientação sobre cota e retenção ao administrador de e-mail.',
    ),
    saida: result(
      'Falha de envio',
      'Peça ao usuário que confira destinatário e tamanho dos anexos. Registre apenas o código da devolução.',
      'Encaminhe código e horário ao suporte de e-mail, sem copiar a mensagem.',
    ),
    entrada: result(
      'Mensagem não localizada',
      'Peça ao usuário que pesquise em todas as pastas e confira Lixo Eletrônico e filtros. Não abra anexos suspeitos.',
      'Se continuar ausente, informe o horário aproximado ao suporte de e-mail.',
    ),
  },
}
const system: Flow = {
  id: 'sistema',
  title: 'Sistema não abre',
  description: 'Página com erro ou aplicativo travado.',
  keywords: 'software navegador programa interno site web erro tela branca aplicativo',
  test: 'Reabra pelo atalho oficial e confirme se a tela original carrega. Não repita operações que possam criar registros duplicados.',
  nodes: {
    start: q(
      'Outro colega tem a mesma falha agora?',
      [
        'Peça a um colega autorizado do mesmo setor para abrir a mesma tela com a própria conta e estação.',
        'Compare somente o erro e o horário. Não peça acesso ao conteúdo da tela.',
      ],
      'Se mais pessoas forem afetadas, o problema pode estar no serviço ou em um recurso compartilhado.',
      ['A mesma etapa falha em outra estação.', 'coletiva'],
      ['O colega consegue abrir a tela.', 'web'],
    ),
    web: q(
      'O sistema é aberto no navegador?',
      [
        'Observe se há uma barra de endereço e abas do Edge, Chrome ou outro navegador.',
        'Confirme como a pessoa inicia o sistema. Alguns atalhos da área de trabalho também abrem páginas.',
      ],
      'Uma página permite comparar navegadores. Um programa instalado depende do ambiente local.',
      ['O sistema abre em uma página da web.', 'outro'],
      ['É um aplicativo instalado.', 'app'],
    ),
    outro: q(
      'O endereço oficial abre em outro navegador aprovado?',
      [
        'Use o mesmo link oficial em outro navegador permitido. Se não houver outro, pule o teste.',
        'Confira se a tela esperada aparece. Não contorne avisos de segurança.',
      ],
      'A comparação reduz a chance de confundir um erro local de navegador com indisponibilidade geral.',
      ['A tela carrega corretamente no segundo navegador.', 'browser'],
      ['A falha se repete nesse computador.', 'local'],
    ),
    coletiva: result(
      'Indícios de falha compartilhada',
      'Registre módulo, horário e quantidade de estações testadas. Verifique o canal interno de avisos.',
      'Acione o responsável pelo sistema de acordo com o impacto no atendimento.',
    ),
    browser: result(
      'Falha restrita ao navegador',
      'Use o navegador homologado que funcionou e confira se o atalho anterior aponta para o endereço oficial.',
      'Informe as versões e a diferença observada ao suporte.',
    ),
    local: result(
      'Falha de acesso na estação',
      'Compare o acesso a outro serviço autorizado da organização e anote o erro.',
      'Se vários serviços falharem, siga o roteiro Sem internet. Caso contrário, acione o suporte do sistema.',
    ),
    app: result(
      'Aplicativo local sem resposta',
      'Verifique se há uma janela de aviso atrás da atual com Alt + Tab. Salve o trabalho antes de fechar o aplicativo normalmente.',
      'Registre a tela, a versão e o erro para a equipe do aplicativo.',
    ),
  },
}
const folder: Flow = {
  id: 'pasta',
  title: 'Pasta de rede',
  description: 'Unidade ausente, caminho ou permissão.',
  keywords: 'compartilhada arquivo servidor mapeamento acesso negado vpn pasta de rede',
  test: 'Com a conta do usuário, confirme se ele abre a pasta esperada pelo Explorador sem alterar nenhum arquivo.',
  nodes: {
    start: q(
      'Aparece uma mensagem de acesso negado?',
      [
        'Pressione Windows + E. Em Este Computador, peça à pessoa para abrir a unidade habitual.',
        'Leia a mensagem. Diferencie “Acesso negado” de “Caminho de rede não encontrado”.',
      ],
      'Uma recusa de permissão precisa de revisão de acesso. Um caminho não localizado pode depender da conexão.',
      ['Há recusa explícita de permissão.', 'acesso'],
      ['A unidade está ausente ou há outro erro.', 'rede'],
    ),
    rede: q(
      'O computador está na rede corporativa esperada?',
      [
        'Em Configurações › Rede e Internet, confira a rede ativa com a pessoa.',
        'Em acesso remoto, confira o estado do cliente de VPN oficial, se exigido pela organização.',
      ],
      'Pastas internas podem depender da rede da empresa mesmo com a internet funcionando.',
      ['A rede ou VPN necessária está conectada.', 'atalho'],
      ['A conexão necessária está ausente.', 'conexao'],
    ),
    atalho: q(
      'O caminho oficial abre pelo Explorador?',
      [
        'Obtenha o caminho aprovado junto ao suporte. Sem essa referência, pule o teste.',
        'No Explorador, pressione Alt + D, cole o caminho autorizado e tecle Enter. Não use credenciais de terceiros.',
      ],
      'O acesso direto ajuda a identificar se o problema se limita ao atalho.',
      ['A pasta abre pelo caminho oficial.', 'mapa'],
      ['O caminho oficial também falha.', 'servidor'],
    ),
    acesso: result(
      'Permissão a revisar',
      'Registre o nome do recurso e o tipo de acesso necessário sem listar o conteúdo.',
      'Solicite validação ao gestor da pasta pelo canal autorizado.',
    ),
    conexao: result(
      'Conexão corporativa ausente',
      'Oriente a pessoa a usar a conexão oficial conforme o procedimento do setor.',
      'Se a rede não conectar, registre o erro e acione o suporte de rede.',
    ),
    mapa: result(
      'Possível divergência no atalho ou mapeamento',
      'Compare o destino do atalho em Propriedades com o caminho oficial que funcionou.',
      'Peça a correção do mapeamento sem excluir a unidade atual.',
    ),
    servidor: result(
      'Caminho indisponível',
      'Verifique com um colega autorizado se a mesma pasta abre na estação dele.',
      'Encaminhe o alcance da falha e a mensagem à equipe de arquivos.',
    ),
  },
}
const power: Flow = {
  id: 'energia',
  title: 'Computador não liga',
  description: 'Sem energia, luzes ou inicialização.',
  keywords: 'pc boot notebook bateria desligado liga fonte carregador',
  test: 'Confira se o computador chega à tela de entrada e permanece ligado. Se houver dano, calor incomum ou cheiro de queimado, não faça reteste.',
  nodes: {
    start: q(
      'Há luz, som ou movimento de ventoinha?',
      [
        'Se houver líquido, dano, cheiro de queimado ou calor incomum, pare e acione a manutenção. Marque “Não consegui verificar” e não faça reteste.',
        'Observe a estação, sem abrir o gabinete. Confirme se a luz que acendeu é do computador e não apenas do monitor.',
      ],
      'Sinais de energia direcionam a análise para vídeo ou inicialização.',
      ['Há algum sinal de funcionamento no computador.', 'tela'],
      ['Não há nenhum sinal de energia.', 'tipo'],
    ),
    tela: q(
      'Aparece algo na tela ao iniciar?',
      [
        'Pergunte se aparece a marca do computador ou uma mensagem antes de parar.',
        'Observe a tela sem forçar um desligamento. “Sem sinal” do monitor não conta como tela de início.',
      ],
      'Uma tela de início visível mostra que houve saída de vídeo em algum momento.',
      ['Aparece um logotipo ou erro de inicialização.', 'boot'],
      ['A tela continua preta ou sem sinal.', 'video'],
    ),
    tipo: q(
      'É um notebook?',
      [
        'Confira se o computador possui tela e teclado integrados e usa carregador.',
        'Identifique a estação conectada ao monitor sem mexer em cabos.',
      ],
      'Um notebook pode depender de bateria e carregador. Um desktop depende da alimentação da estação.',
      ['É um computador portátil.', 'portatil'],
      ['É um desktop ou computador integrado ao monitor.', 'mesa'],
    ),
    boot: result(
      'Interrupção durante a inicialização',
      'Anote a última mensagem exibida sem mudar configurações de inicialização.',
      'Envie o código de erro e o modelo à equipe de suporte.',
    ),
    video: result(
      'Computador com energia e sem imagem',
      'Em monitor externo, confira a entrada selecionada pelo botão Source.',
      'Consulte o roteiro Monitor sem imagem ou solicite avaliação da tela interna.',
    ),
    portatil: result(
      'Notebook sem sinais de energia',
      'Observe o indicador de carga e confira visualmente se usa o carregador aprovado e íntegro.',
      'Se não houver resposta, solicite avaliação do equipamento e carregador pela manutenção.',
    ),
    mesa: result(
      'Estação sem sinais de energia',
      'Verifique visualmente se há falta de energia no setor e se o cabo parece solto, sem manipular instalações elétricas.',
      'Acione a manutenção e informe se outras estações também foram afetadas.',
    ),
  },
}
const mic: Flow = {
  id: 'microfone',
  title: 'Microfone não funciona',
  description: 'Voz ausente em chamadas ou reuniões.',
  keywords: 'teams meet headset áudio microfone reunião mudo',
  test: 'Em uma chamada de teste autorizada, diga uma frase neutra e confirme se a outra pessoa ouve. Não grave conversas.',
  nodes: {
    start: q(
      'O microfone está no mudo?',
      [
        'Veja o ícone de microfone na chamada. Um risco sobre ele geralmente indica mudo.',
        'Confira também o botão físico do headset sem ativar o áudio durante uma reunião.',
      ],
      'O mudo físico e o controle do aplicativo funcionam separadamente.',
      ['Algum dos controles está silenciado.', 'mudo'],
      ['Nenhum controle está silenciado.', 'entrada'],
    ),
    entrada: q(
      'O indicador de entrada reage à voz?',
      [
        'Fora da reunião, pressione Windows + I e abra Sistema › Som › Entrada.',
        'Confira qual microfone está selecionado e peça que a pessoa diga uma palavra neutra. Observe a barra de entrada.',
      ],
      'O indicador permite comparar a captura do Windows com a do aplicativo.',
      ['A barra se move com a voz.', 'app'],
      ['A barra não reage ou o microfone está ausente.', 'fone'],
    ),
    mudo: result(
      'Microfone silenciado',
      'Com consentimento e em uma chamada de teste, peça ao usuário para retirar o mudo do fone e do aplicativo.',
      'Se continuar, confira a entrada em Sistema › Som.',
    ),
    app: result(
      'Verificar dispositivo no aplicativo',
      'Abra as configurações de áudio da chamada e compare a entrada selecionada com a que funcionou no Windows.',
      'Solicite verificação da permissão do aplicativo, sem liberar acesso global.',
    ),
    fone: result(
      'Entrada sem resposta no Windows',
      'Confira a conexão do headset e se a entrada desejada aparece em Sistema › Som.',
      'Se não houver sinal, peça um teste com outro fone autorizado.',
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
]
export const flowById = new Map<string, Flow>(flows.map((f) => [f.id, f]))
export const flowSearch = new Map<string, string>(
  flows.map((f) => [f.id, normalize([f.title, f.keywords, f.description].join(' '))]),
)
