import { q, result as r, type Flow } from './model'
const cmd = 'Windows + R → cmd → Enter. Execute o comando indicado e localize o adaptador ativo.'
const printers =
  'Windows 11 › Configurações › Bluetooth e dispositivos › Impressoras e scanners. No Windows 10, abra Configurações › Dispositivos › Impressoras e scanners.'
const history =
  'Windows 11 › Configurações › Windows Update › Histórico de atualizações. No Windows 10, Configurações › Atualização e Segurança › Windows Update › Exibir histórico de atualizações.'
const events =
  'Pesquise por Visualizador de Eventos no menu Iniciar. Abra Logs do Windows › Sistema e confira o horário do incidente. Se o acesso estiver restrito, pare e solicite apoio.'
const device =
  'No menu Iniciar, pesquise Gerenciador de Dispositivos. Expanda a categoria e abra o item com dois cliques. Em Geral, leia o estado do dispositivo.'
const hold =
  'Não provoque nova falha. Só repita a tarefa quando a equipe responsável liberar a estação e os dados estiverem protegidos.'
export const additional: Flow[] = [
  {
    id: 'instavel',
    title: 'Internet lenta ou instável',
    description: 'Quedas, atrasos e alcance da falha.',
    keywords: 'wifi wi-fi sinal intermitente lentidão conexão latência',
    test: 'Compare o tempo e as quedas na mesma tarefa e no mesmo local por alguns minutos. Um único carregamento não comprova estabilidade.',
    nodes: {
      start: q(
        'Mais de um serviço fica lento ao mesmo tempo?',
        [
          'Repita uma consulta simples em dois serviços autorizados, sem efetuar transações.',
          'Anote os horários e compare com uma tarefa local, como abrir uma pasta com Windows + E. Se o próprio PC travar, consulte Computador lento.',
        ],
        'A comparação ajuda a separar uma indisponibilidade específica de atraso generalizado.',
        ['Dois serviços atrasam e a tarefa local responde.', 'setor'],
        ['O problema aparece em um único serviço.', 'site'],
      ),
      setor: q(
        'Outra estação próxima apresenta a mesma oscilação?',
        [
          'Peça ao colega para repetir a consulta com a própria conta na mesma rede.',
          'Compare os horários e o tipo de conexão. Sem outra estação, registre a limitação.',
        ],
        'Falhas simultâneas indicam que vale investigar infraestrutura compartilhada.',
        ['As duas estações oscilam juntas.', 'coletiva'],
        ['A outra permanece estável.', 'meio'],
      ),
      meio: q(
        'A rede Wi-Fi perde sinal durante a falha?',
        [
          'Em rede cabeada use Não se aplica e procure o roteiro Sem internet › cabo.',
          'No Windows 11 abra Windows + A › lista Wi-Fi. No 10, clique no ícone da rede na barra de tarefas. Compare a conexão antes e durante a queda.',
        ],
        'Queda de sinal simultânea ao problema orienta o teste de cobertura, sem provar a causa.',
        ['Há perda de sinal ou desconexão.', 'wifi'],
        ['A associação permanece estável.', 'individual'],
      ),
      site: r(
        'Lentidão em serviço específico',
        'Anote tela, horário e duração sem registrar conteúdo privado.',
        'Compare o comportamento em outro navegador homologado e acione a equipe do serviço.',
      ),
      coletiva: r(
        'Oscilação observada em várias estações',
        'Registre setor, intervalos e redes afetadas.',
        'Acione a equipe de redes com a amostra e o impacto.',
      ),
      wifi: r(
        'Oscilação associada ao sinal',
        'Se possível, compare o sinal de um portátil mais próximo do ponto de acesso autorizado.',
        'Solicite uma avaliação de cobertura.',
      ),
      individual: r(
        'Instabilidade individual a investigar',
        'Compare com outra aplicação e observe atividade no Gerenciador de Tarefas › Desempenho.',
        'Relate os horários e o adaptador ao suporte local.',
      ),
    },
  },
  {
    id: 'ip',
    title: 'Conflito de IP e DHCP',
    description: 'Endereço duplicado ou automático ausente.',
    keywords: 'rede endereço ip duplicado apipa dhcp conflito gateway cabo',
    test: 'Após correção autorizada pela rede, confira o endereço do adaptador e o acesso ao serviço original. Não escolha um IP por tentativa.',
    nodes: {
      start: q(
        'Há indicação explícita de endereço duplicado?',
        [
          'Verifique o alerta mostrado no Windows. Se possível, confira também o registro de Sistema referente ao horário da falha.',
          events,
          'Procure referência a conflito de endereço IP ou evento TCP/IP 4199. Anote o adaptador sem expor o endereço completo.',
        ],
        'O aviso merece investigação. Uma resposta da infraestrutura também pode acionar a detecção de duplicidade.',
        ['Existe alerta de conflito ou registro compatível.', 'duplicado'],
        ['Sem alerta, mas há falha na configuração de rede.', 'auto'],
        'eventvwr.msc',
      ),
      auto: q(
        'O adaptador em uso está com DHCP habilitado?',
        [
          cmd,
          'Leia o campo DHCP Habilitado no bloco correto. Ignore interfaces de VPN desconectadas. Não copie a saída completa para o chamado.',
        ],
        'Uma estação com IP estático não depende de uma concessão DHCP para esse endereço.',
        ['O campo indica Sim.', 'link'],
        ['O campo indica Não.', 'fixo'],
        'ipconfig /all',
      ),
      link: q(
        'O IPv4 está ausente ou começa com 169.254?',
        [
          'Confirme que a interface deveria usar IPv4 e aparece conectada. Se não houver link, verifique o cabo ou Wi-Fi primeiro.',
          'No mesmo bloco do ipconfig, leia IPv4 e, se disponível, a concessão.',
        ],
        'Um endereço local automático sugere que a configuração IPv4 esperada não foi obtida. Não identifica sozinho o motivo.',
        ['Sem IPv4 esperado ou aparece 169.254.x.x.', 'dhcp'],
        ['Outro IPv4 está configurado.', 'rota'],
        'ipconfig /all',
      ),
      duplicado: r(
        'Possível conflito de endereço',
        'Registre o horário e a origem do alerta. Não atribua outro endereço manualmente.',
        'Peça à equipe de rede que confira reservas, concessões e registros do segmento.',
      ),
      fixo: r(
        'Endereço configurado sem DHCP',
        'Compare com a documentação autorizada da estação, sem editar valores.',
        'Encaminhe divergências ao responsável pelo endereçamento.',
      ),
      dhcp: r(
        'Atribuição automática a verificar',
        'Confira em outra estação do setor se há conectividade. Preserve a configuração original.',
        'Solicite análise do enlace e do serviço DHCP.',
      ),
      rota: r(
        'Endereço presente, conectividade a verificar',
        'Confira se o gateway esperado está presente.',
        'Siga Sem internet para separar o acesso local do DNS e do serviço.',
      ),
    },
  },
  {
    id: 'compartilhada',
    title: 'Impressora compartilhada',
    description: 'Fila no servidor ou em outra estação.',
    keywords: 'host servidor compartilhamento impressão rede spooler',
    test: 'Com autorização, imprima uma única página de teste sem dados pessoais e recolha a folha no destino certo.',
    nodes: {
      start: q(
        'A fila compartilhada aparece com o nome esperado?',
        [
          printers,
          'Confirme o nome da fila e do computador que a compartilha com o suporte. Não tente adicionar destinos desconhecidos.',
        ],
        'O nome físico pode ser diferente do nome publicado na rede.',
        ['A fila publicada está na lista.', 'todos'],
        ['A fila correta não aparece.', 'ausente'],
      ),
      todos: q(
        'A mesma fila falha para outro usuário autorizado?',
        [
          'Peça ao colega para verificar a fila em outra estação e informar o estado atual.',
          'Compare se há bloqueio, aviso de offline ou trabalhos parados. Não envie cópias adicionais.',
        ],
        'Uma falha coletiva desloca a verificação para o servidor ou equipamento.',
        ['A falha se repete no mesmo destino.', 'host'],
        ['A mesma fila funciona para o colega.', 'local'],
      ),
      host: q(
        'A equipe confirmou que o computador que compartilha está disponível?',
        [
          'Identifique com a equipe qual é o anfitrião da fila. Confirme se ele está ligado e conectado.',
          'Para servidor gerenciado, use o estado informado pelo responsável. Não reinicie serviços.',
        ],
        'Uma impressora ligada pode ficar inacessível quando o computador anfitrião está desligado.',
        ['O responsável confirmou disponibilidade.', 'fila'],
        ['O anfitrião foi confirmado como indisponível.', 'indisponivel'],
      ),
      ausente: r(
        'Fila não encontrada na estação',
        'Verifique se o usuário tem liberação para a fila e qual é o nome oficial.',
        'Solicite o mapeamento pelo suporte. A instalação de driver pode exigir administrador.',
      ),
      local: r(
        'Falha restrita à estação',
        'Verifique o destino escolhido no aplicativo e o estado da fila local.',
        'Acione o responsável por permissões e driver se a fila continuar falhando.',
      ),
      fila: r(
        'Falha comum com anfitrião disponível',
        'Confira o painel físico e informe a mensagem observada.',
        'Acione impressão para conferir a fila no servidor.',
      ),
      indisponivel: r(
        'Anfitrião indisponível',
        'Informe o impacto e solicite a recuperação ao responsável.',
        'Aguarde o retorno antes de reenviar documentos.',
      ),
    },
  },
  {
    id: 'azul',
    title: 'Tela azul ou reinício inesperado',
    description: 'Código de parada e reincidência.',
    keywords: 'bsod stop code windows tela preta erro crítico reinicia',
    test: hold,
    nodes: {
      start: q(
        'A tela de parada mostrou um código?',
        [
          'Peça o texto exato exibido durante a reinicialização. Algumas versões usam fundo preto. Registre o código sem fotografar dados pessoais.',
          'Se já iniciou e não há código visível, consulte o histórico do incidente. ' + events,
        ],
        'O código é uma pista, não uma identificação definitiva de componente defeituoso.',
        ['Há um código de parada associado ao incidente.', 'repete'],
        ['Só houve reinício sem código observado.', 'sem'],
        'eventvwr.msc',
      ),
      repete: q(
        'O mesmo código apareceu mais de uma vez?',
        [
          'Compare códigos e horários de incidentes já registrados. Não provoque reinicializações.',
          'Confira se houve instalação ou atualização recente. ' + history,
        ],
        'Recorrência e cronologia ajudam a priorizar a análise, mas não provam que uma atualização causou a falha.',
        ['O mesmo código ocorreu em incidentes distintos.', 'recorrente'],
        ['Há apenas um evento com esse código.', 'unico'],
      ),
      sem: r(
        'Reinício sem código identificado',
        'Anote horário e sinais de aquecimento ou perda de energia.',
        'Se houver recorrência, encaminhe os dados ao suporte de hardware e Windows.',
      ),
      recorrente: r(
        'Falha de parada recorrente',
        'Preserve o trabalho e retire a estação instável de uso conforme o protocolo local.',
        'Peça análise dos registros e dos arquivos de despejo por equipe autorizada.',
      ),
      unico: r(
        'Evento de parada isolado',
        'Registre código, horário, operação e mudanças recentes.',
        'Peça análise caso volte a acontecer. Não remova drivers por suposição.',
      ),
    },
  },
  {
    id: 'ram',
    title: 'Suspeita de falha na memória RAM',
    description: 'Erros de memória ou pressão de uso.',
    keywords: 'ram memória diagnóstico mdsched travamento',
    test: hold,
    nodes: {
      start: q(
        'Há erro de memória registrado por diagnóstico anterior?',
        [
          events,
          'Procure uma entrada MemoryDiagnostics-Results e leia a mensagem na guia Geral. Se nenhum exame foi registrado, marque Não. Não inicie um teste que reinicia a máquina durante o atendimento.',
        ],
        'Ocupação alta não comprova defeito físico. Um teste anterior com erros merece análise de hardware.',
        ['O registro relata erro em um teste de memória.', 'erro'],
        ['Não há confirmação de erro.', 'uso'],
        'eventvwr.msc',
      ),
      uso: q(
        'A memória disponível fica baixa durante a falha?',
        [
          'Abra Ctrl + Shift + Esc › Desempenho › Memória. No Windows 10, expanda Mais detalhes, se necessário.',
          'Compare Disponível antes e durante a tarefa. Em Processos, ordene por Memória e observe por um minuto.',
        ],
        'Comparar uso e lentidão ajuda a distinguir capacidade limitada de uma possível falha.',
        ['A memória disponível cai e a máquina fica lenta.', 'pressao'],
        ['Não existe relação clara com o uso de memória.', 'outro'],
      ),
      erro: r(
        'Erro registrado no teste de memória',
        'Preserve o texto do evento, sem abrir o equipamento.',
        'Encaminhe para avaliação de memória, placa e configuração.',
      ),
      pressao: r(
        'Possível pressão de memória',
        'Com permissão, salve o trabalho e feche apenas aplicativos dispensáveis.',
        'Registre a capacidade instalada e o uso típico para análise.',
      ),
      outro: r(
        'Falha de memória sem confirmação',
        'Anote se há códigos de parada ou travamento de um único aplicativo.',
        'Se necessário, combine uma janela com o administrador para o Diagnóstico de Memória do Windows. Ele reinicia o PC.',
      ),
    },
  },
  {
    id: 'disco',
    title: 'SSD ou HD com falhas',
    description: 'Avisos do disco e erros de leitura.',
    keywords: 'ssd hd disco nvme armazenamento falha leitura gravacao',
    test: hold,
    nodes: {
      start: q(
        'Há alerta crítico do armazenamento ou sinais de perda de dados?',
        [
          'Pergunte sobre avisos do Windows, arquivos que deixaram de abrir, falhas repetidas de leitura ou ruído mecânico anormal. Não force a reprodução.',
          'Se já houver um aviso crítico, registre a mensagem. O monitoramento integrado de integridade cobre SSDs NVMe compatíveis, não todos os HDs ou SSDs SATA.',
        ],
        'Um disco em risco exige proteção dos dados antes de reparos ou novas gravações.',
        ['Existe aviso crítico, erro repetido de leitura ou ruído anormal.', 'risco'],
        ['Há lentidão sem esses sinais.', 'livre'],
      ),
      livre: q(
        'A unidade do sistema está quase sem espaço?',
        [
          'Windows + E › Este Computador. Confira espaço disponível na unidade do Windows.',
          'Compare com o tamanho da operação que falhou. Se necessário, clique com o botão direito na unidade e abra Propriedades.',
        ],
        'Capacidade insuficiente e falha física demandam ações diferentes.',
        ['O espaço não comporta a tarefa ou há aviso de pouco espaço.', 'cheio'],
        ['Há espaço suficiente para a operação.', 'uso'],
      ),
      risco: r(
        'Risco de perda de dados',
        'Suspenda o uso conforme o protocolo. Não formate, não execute reparos nem testes intensivos.',
        'Acione imediatamente a equipe de dados para avaliar recuperação e cópia segura.',
      ),
      cheio: r(
        'Espaço disponível insuficiente',
        'Verifique em Configurações › Sistema › Armazenamento as categorias que ocupam espaço.',
        'Combine a limpeza autorizada sem excluir arquivos do usuário.',
      ),
      uso: r(
        'Integridade do disco não determinada',
        'Confira a atividade em Ctrl + Shift + Esc › Desempenho › Disco.',
        'Se persistir, solicite diagnóstico do fabricante com proteção dos dados.',
      ),
    },
  },
  {
    id: 'calor',
    title: 'Superaquecimento',
    description: 'Ventilação, alertas e desligamentos.',
    keywords: 'temperatura aquecendo quente cooler calor ventoinha',
    test: 'Não repita a carga para provocar calor. Só observe o uso normal após liberação da manutenção.',
    nodes: {
      start: q(
        'Há sinal de risco ou desligamento associado ao calor?',
        [
          'Observe à distância. Diante de fumaça, cheiro de queimado ou bateria deformada, afaste-se e siga o protocolo de emergência local. Não toque no equipamento.',
          'Pergunte se houve alerta de temperatura ou desligamento espontâneo. Não ligue para conferir.',
        ],
        'Sinais de risco exigem intervenção da equipe responsável antes de qualquer teste.',
        ['Há sinal de risco, aviso térmico ou desligamento.', 'pare'],
        ['Só há aquecimento ou ruído leve durante o uso.', 'ar'],
      ),
      ar: q(
        'As aberturas de ventilação estão obstruídas?',
        [
          'Sem abrir o equipamento, observe se objetos ou uma superfície macia bloqueiam as saídas de ar.',
          'Identifique se há espaço livre ao redor das aberturas e se há fonte externa de calor.',
        ],
        'O fluxo de ar pode ser limitado mesmo com a ventoinha funcionando.',
        ['Há obstáculo visível.', 'bloqueio'],
        ['As aberturas externas estão livres.', 'carga'],
      ),
      pare: r(
        'Interrompa a verificação',
        'Mantenha distância se houver perigo e acione a equipe responsável. Não religue, não abra e não carregue o dispositivo.',
        'Informe o sinal observado e o local à manutenção.',
      ),
      bloqueio: r(
        'Ventilação externa limitada',
        'Sem sinal de perigo, oriente o uso em superfície rígida e ventilada conforme o fabricante.',
        'Se persistir, solicite avaliação técnica.',
      ),
      carga: r(
        'Aquecimento a investigar',
        'Somente se for seguro, observe CPU em Ctrl + Shift + Esc › Processos durante uso normal. O percentual não mede temperatura.',
        'Solicite diagnóstico térmico do fabricante se o aquecimento continuar.',
      ),
    },
  },
  {
    id: 'driver',
    title: 'Dispositivo ou driver com erro',
    description: 'Dispositivo ausente ou com aviso.',
    keywords: 'driver hardware dispositivo código dispositivo desconhecido usb',
    test: 'Após liberação do suporte, confira novamente o estado do dispositivo e teste sua função original.',
    nodes: {
      start: q(
        'O dispositivo aparece no Gerenciador de Dispositivos?',
        [
          device,
          'Compare o modelo com a identificação do equipamento. Observe também se há um item desconhecido, sem presumir que seja o mesmo.',
        ],
        'Um item ausente pode indicar falha de conexão ou detecção, antes de qualquer instalação.',
        ['O item correto aparece pelo nome.', 'aviso'],
        ['O item não aparece ou não pode ser identificado.', 'ausente'],
        'devmgmt.msc',
      ),
      aviso: q(
        'A guia Geral indica um problema?',
        [
          'Em Propriedades, leia a mensagem e anote o código se houver. Na guia Driver, confira fornecedor, versão e data.',
          'Exemplo fictício: o código 28 indica que os drivers do dispositivo não estão instalados. Registre só o código que estiver na tela.',
        ],
        'A mensagem do sistema é mais útil do que supor uma falha pelo ícone.',
        ['Há um código ou aviso de erro.', 'codigo'],
        ['O Windows informa funcionamento normal.', 'app'],
      ),
      ausente: r(
        'Dispositivo ainda não identificado',
        'Confira o modelo e o encaixe externo de periféricos autorizados.',
        'Peça verificação da detecção antes de instalar software.',
      ),
      codigo: r(
        'Erro informado pelo Windows',
        'Registre o código, a versão do Windows e o modelo. Não baixe drivers de fontes desconhecidas.',
        'Peça ao administrador que avalie o pacote homologado e uma janela de instalação.',
      ),
      app: r(
        'Sem erro de driver reportado',
        'Confira se o aplicativo usa o dispositivo correto.',
        'Compare outra aplicação antes de solicitar reinstalação.',
      ),
    },
  },
  {
    id: 'dominio',
    title: 'Conta de domínio e Active Directory',
    description: 'Entrada corporativa e relação de confiança.',
    keywords: 'AD domínio corporativo relação confiança windows logon controlador credenciais',
    test: 'Após orientação da equipe de identidade, peça que o próprio usuário teste a entrada uma vez. Nunca registre credenciais.',
    nodes: {
      start: q(
        'O aviso menciona falha na relação de confiança?',
        [
          'Leia a mensagem na tela de entrada com o titular. Confirme com a TI se a estação pertence ao domínio do Active Directory local.',
          'Se a conta for pessoal ou somente da nuvem, escolha Não se aplica. Não repita tentativas para reproduzir o erro.',
        ],
        'Um erro de confiança da estação exige análise da conta do computador. É diferente de uma senha expirada.',
        ['Há referência explícita a confiança entre estação e domínio.', 'trust'],
        ['É outra mensagem em estação de domínio.', 'servico'],
      ),
      servico: q(
        'O aviso indica domínio indisponível ou falta de servidor de logon?',
        [
          'Confira o texto e observe o ícone de rede no canto da tela de entrada.',
          'Pergunte se o computador está fora do escritório. Uma VPN disponível só após o login pode não estar ativa nesta etapa.',
        ],
        'A disponibilidade dos serviços de domínio depende da conectividade corporativa. O ícone da rede não confirma que o domínio está acessível.',
        ['O aviso indica domínio ou servidor de logon indisponível.', 'rede'],
        ['Há outra recusa de entrada.', 'conta'],
      ),
      trust: r(
        'Indício de falha na confiança da estação',
        'Registre patrimônio, texto do erro e última entrada bem-sucedida. Não remova o computador do domínio.',
        'Encaminhe ao administrador do domínio para validar a conta do computador e o vínculo.',
      ),
      rede: r(
        'Serviço de domínio possivelmente inacessível',
        'Verifique a conexão corporativa disponível antes da entrada conforme a política local.',
        'Peça à TI que confirme conectividade, DNS e disponibilidade do serviço.',
      ),
      conta: r(
        'Recusa de entrada a verificar',
        'Confira conta selecionada e linguagem do teclado. Interrompa tentativas repetidas.',
        'Consulte Não consigo entrar ou acione a equipe de identidade.',
      ),
    },
  },
  {
    id: 'vpn',
    title: 'VPN não conecta',
    description: 'Acesso remoto e recursos internos.',
    keywords: 'vpn túnel acesso remoto corporativo rede',
    test: 'Com o titular, confirme o estado da VPN e abra apenas o recurso autorizado que falhou.',
    nodes: {
      start: q(
        'A conexão de internet funciona fora da VPN?',
        [
          'Sem desconectar sessões, confira o estado de rede em Windows + I › Rede e Internet.',
          'Se a VPN já está desconectada, tente um site externo permitido. Em ambiente de VPN obrigatória, não contorne a política. Use Não se aplica.',
        ],
        'O cliente precisa de transporte de rede para alcançar o serviço de VPN.',
        ['O site autorizado abre.', 'estado'],
        ['Também há falhas de internet.', 'base'],
      ),
      estado: q(
        'O cliente de VPN mostra Conectado?',
        [
          'Para a VPN do Windows 10 ou 11, abra Configurações › Rede e Internet › VPN e confira o perfil corporativo.',
          'Se o setor usa outro cliente, abra o aplicativo oficial e confira o status. Não edite o perfil.',
        ],
        'Uma sessão conectada ainda pode ter uma falha de acesso a um recurso específico.',
        ['Aparece Conectado no perfil correto.', 'recurso'],
        ['Está desconectado, conectando ou há erro.', 'falha'],
      ),
      recurso: r(
        'Túnel indicado como ativo',
        'Compare o recurso com outro serviço interno permitido. Registre se há falha de nome ou de permissão.',
        'Acione o responsável pelo recurso ou pela rota da VPN conforme o alcance.',
      ),
      falha: r(
        'Sessão de VPN não estabelecida',
        'Anote a mensagem e o horário sem incluir códigos de autenticação. Pare após uma recusa.',
        'Peça revisão do perfil e do serviço pelo administrador da VPN.',
      ),
      base: r(
        'Conectividade de base a verificar',
        'Confira o tipo de conexão e se a rede é a esperada.',
        'Use Sem internet antes de alterar a VPN.',
      ),
    },
  },
  {
    id: 'atualizacao',
    title: 'Windows Update',
    description: 'Falha de instalação ou reinício pendente.',
    keywords: 'atualização update kb atualização pendente windows 10 11',
    test: 'Após uma janela autorizada, confira o estado no histórico e se a tarefa do usuário funciona.',
    nodes: {
      start: q(
        'O Windows Update solicita reinicialização?',
        [
          'Windows 11 › Configurações › Windows Update. Windows 10 › Configurações › Atualização e Segurança › Windows Update.',
          'Leia o estado exibido. Não reinicie sem verificar o trabalho aberto e a janela permitida. Se a atualização ainda está em andamento, aguarde.',
        ],
        'Um reinício pendente pode ser uma etapa esperada da instalação.',
        ['Há um pedido de reinício.', 'reinicio'],
        ['Não há reinício solicitado.', 'falha'],
      ),
      falha: q(
        'A atualização afetada registra falha no histórico?',
        [
          history,
          'Compare data, número KB e código do erro. Confira se há instalação bem-sucedida posterior da mesma atualização.',
        ],
        'Uma falha antiga não explica uma atualização que já foi instalada com sucesso.',
        ['A última tentativa dessa atualização falhou.', 'erro'],
        ['Não há falha atual registrada.', 'estado'],
      ),
      reinicio: r(
        'Reinício solicitado',
        'Peça para salvar o trabalho e combine um reinício normal com autorização.',
        'Confira o estado após o retorno, sem interromper a atualização.',
      ),
      erro: r(
        'Falha registrada no histórico',
        'Registre KB, horário, código e espaço disponível em Windows + E › Este Computador.',
        'Peça ao administrador a verificação da política e do pacote. Não remova atualizações por tentativa.',
      ),
      estado: r(
        'Sem falha atual no histórico',
        'Compare a atualização esperada com o calendário do setor.',
        'Acione a equipe de gestão do Windows se o pacote deveria estar disponível.',
      ),
    },
  },
  {
    id: 'bitlocker',
    title: 'BitLocker e chave de recuperação',
    description: 'Tela azul de recuperação, TPM e unidade protegida.',
    keywords: 'bitlocker chave recuperação tpm bios criptografia bloqueado',
    test: 'Após desbloqueio autorizado com a chave oficial, confirme que o Windows inicia normalmente sem pedir a chave novamente ao reiniciar.',
    nodes: {
      start: q(
        'Há algum dispositivo USB externo conectado ao computador agora?',
        [
          'Observe todas as portas USB, hubs e docas ligadas à estação. Pendrives, HDs externos ou docas podem alterar a ordem de inicialização.',
          'Não desconecte dispositivos desconhecidos de servidores ou equipamentos médicos. Em estações comuns, remova apenas mídia removível autorizada e teste uma reinicialização limpa.',
        ],
        'Alterações na ordem de boot ou dispositivos externos podem disparar o modo de recuperação do BitLocker sem indicar falha de disco.',
        ['Havia mídia USB externa conectada.', 'usb'],
        ['Não há mídia externa ou o pedido persiste sem USB.', 'id'],
      ),
      usb: q(
        'Sem o dispositivo USB, o Windows iniciou normalmente?',
        [
          'Desligue e ligue novamente a estação sem o pendrive ou HD externo.',
          'Observe se a tela de recuperação desaparece. Não altere configurações de BIOS ou TPM.',
        ],
        'Confirmar o boot limpo evita abrir solicitação desnecessária de chave de recuperação.',
        ['O sistema iniciou sem pedir a chave.', 'resolvido'],
        ['A tela de recuperação do BitLocker continua aparecendo.', 'id'],
      ),
      id: q(
        'A tela exibe o ID da chave de recuperação (8 caracteres iniciais)?',
        [
          'Leia o campo “ID da chave de recuperação” exibido na tela do BitLocker. Anote apenas os 8 primeiros caracteres e o patrimônio do equipamento.',
          'Não fotografe a chave completa quando recebida e nunca altere opções de TPM, Secure Boot ou modo de disco por tentativa.',
        ],
        'O ID da chave permite à equipe de identidade localizar a chave correta no Active Directory ou Microsoft Entra ID.',
        ['O ID da chave está visível na tela.', 'custodia'],
        ['Não há ID visível ou aparece erro de leitura da unidade.', 'disco'],
      ),
      resolvido: r(
        'Inicialização restaurada sem mídia externa',
        'Oriente o usuário a remover pendrives antes de reiniciar o equipamento.',
        'Se o aviso voltar sem dispositivos externos, solicite verificação do TPM e do firmware.',
      ),
      custodia: r(
        'Chave de recuperação necessária pelo canal autorizado',
        'Valide a identidade do titular, anote patrimônio, ID da chave (8 caracteres) e se houve atualização recente de BIOS ou Windows.',
        'Solicite a chave de recuperação no fluxo oficial (AD/Entra ID). Não formate a unidade.',
      ),
      disco: r(
        'Falha ao ler volume protegido pelo BitLocker',
        'Preserve a unidade intacta. Não tente reparar partições nem reinstalar o sistema.',
        'Encaminhe com urgência à equipe de infraestrutura/dados informando patrimônio e mensagem exata.',
      ),
    },
  },
  {
    id: 'onedrive',
    title: 'OneDrive ou nuvem não sincroniza',
    description: 'Arquivos pendentes, conflito ou conta desconectada.',
    keywords: 'onedrive sharepoint nuvem sincronização sync conflito pasta',
    test: 'Com o titular, crie ou edite um arquivo de teste simples na pasta sincronizada e confirme o ícone verde e a atualização no portal web.',
    nodes: {
      start: q(
        'Os arquivos abrem normalmente no portal web (OneDrive / SharePoint)?',
        [
          'Peça ao titular para abrir o portal corporativo da nuvem no navegador homologado.',
          'Verifique se consegue visualizar uma pasta recente sem erro de licença, acesso ou indisponibilidade.',
        ],
        'Testar no navegador separa um problema de conta/serviço em nuvem de uma falha do aplicativo local no Windows.',
        ['O portal web funciona normalmente.', 'app'],
        ['O portal web também apresenta erro ou não carrega.', 'web'],
      ),
      app: q(
        'O ícone do OneDrive na bandeja mostra erro, pausa ou conta desconectada?',
        [
          'Clique no ícone da nuvem ao lado do relógio do Windows e leia a mensagem no topo do painel.',
          'Observe se indica “Sincronização pausada”, “Entrar”, “Conflito de sincronização” ou “Sem espaço”. Não desvincule a conta sem conferir arquivos pendentes.',
        ],
        'A mensagem do próprio cliente indica diretamente se o bloqueio é pausa, autenticação, espaço ou nome/conflito de arquivo.',
        ['Há aviso explícito de pausa, autenticação, espaço ou erro de arquivo.', 'motivo'],
        ['O ícone desapareceu ou o aplicativo não abre.', 'fechado'],
      ),
      motivo: q(
        'O espaço em disco da estação e a cota na nuvem estão disponíveis?',
        [
          'Confira o espaço livre em Windows + E › Este Computador e o indicador de armazenamento no painel do OneDrive.',
          'Observe também se o aviso aponta um nome de arquivo muito longo ou caractere inválido (como *, :, ?, <, >).',
        ],
        'Falta de espaço local ou na nuvem impede o envio e o download de novos arquivos.',
        ['Há espaço livre local e na nuvem.', 'conflito'],
        ['O disco local ou a cota da nuvem está cheia.', 'espaco'],
      ),
      web: r(
        'Falha também no portal web',
        'Anote a mensagem exibida, horário e se outro colega sofre o mesmo bloqueio.',
        'Confira conectividade/VPN ou acione a equipe de colaboração e identidades.',
      ),
      fechado: r(
        'Cliente local de sincronização inativo',
        'Abra o aplicativo oficial OneDrive pelo menu Iniciar e aguarde a verificação de alterações sem reiniciar forçadamente.',
        'Se travar ou fechar sozinho, registre a versão e encaminhe para reparo autorizado do cliente.',
      ),
      conflito: r(
        'Ajuste pontual no cliente ou conflito de arquivo',
        'Retome a sincronização se estiver pausada, peça ao titular para reautenticar se solicitado ou revise o arquivo específico citado no aviso sem apagar dados.',
        'Se o erro persistir após a ação reversível, encaminhe com o texto do erro para análise da equipe de colaboração.',
      ),
      espaco: r(
        'Espaço insuficiente para sincronizar',
        'Identifique se o limite é no disco local (C:) ou na cota da nuvem. Não apague arquivos do usuário.',
        'Combine liberação de espaço autorizada (como arquivos sob demanda) ou revisão de cota.',
      ),
    },
  },
  {
    id: 'certificado',
    title: 'Certificado digital ou aviso HTTPS',
    description: 'Erro de segurança no navegador, token A3 ou relógio.',
    keywords: 'certificado tls ssl https token smartcard a3 relógio ntp segurança',
    test: 'Reabra a URL oficial ou o portal que usa o certificado e confirme o acesso sem alertas de segurança.',
    nodes: {
      start: q(
        'A data, a hora e o fuso horário do Windows estão corretos?',
        [
          'Observe o relógio na barra de tarefas ou execute Get-Date no PowerShell.',
          'Compare minutos, dia, ano e fuso horário com uma referência confiável. Desvios grandes invalidam certificados TLS e autenticação corporativa.',
        ],
        'Certificados digitais têm janela estrita de validade; um relógio errado faz certificados legítimos parecerem vencidos ou futuros.',
        ['Data, hora e fuso estão corretos.', 'tipo'],
        ['O relógio ou a data do computador está incorreto.', 'relogio'],
        'Get-Date',
      ),
      tipo: q(
        'O problema envolve token USB, cartão A3 ou certificado instalado do usuário?',
        [
          'Confirme se a tarefa exige assinatura digital/certificado cliente (A1/A3) ou se é um alerta de segurança de site HTTPS no navegador.',
          'Nunca clique em “Continuar mesmo assim” diante de um alerta de certificado em site corporativo ou bancário.',
        ],
        'Certificado de cliente (token/smartcard) e certificado de servidor HTTPS seguem caminhos de investigação diferentes.',
        ['Envolve token USB, leitora ou certificado do usuário.', 'token'],
        ['É alerta de certificado de site HTTPS no navegador.', 'site'],
      ),
      token: q(
        'O Windows reconhece o token/leitora e o certificado aparece válido?',
        [
          'Verifique o encaixe em porta USB nativa do computador (sem hub). No Gerenciador de Dispositivos, confira Leitores de cartão inteligente.',
          'Se autorizado, consulte Certificados do Usuário (certmgr.msc) e confira a data de validade. Não peça a senha PIN do token.',
        ],
        'Token não detectado indica porta/driver; certificado vencido ou revogado exige renovação junto à autoridade certificadora.',
        ['O dispositivo é reconhecido e o certificado está dentro da validade.', 'appcert'],
        ['O token não aparece ou o certificado está vencido/ausente.', 'tokenerro'],
        'certmgr.msc',
      ),
      relogio: r(
        'Relógio do sistema dessincronizado',
        'Registre a diferença de horário observada. Em estações do domínio, o horário segue o controlador/NTP corporativo.',
        'Acione a correção de sincronização NTP/domínio conforme a política local e reteste o acesso.',
      ),
      site: r(
        'Alerta de certificado em site HTTPS',
        'Confirme se o endereço digitado é oficial, compare em outro navegador homologado e em outra estação. Não ignore o alerta de segurança.',
        'Registre o domínio e o detalhe do erro (expirado, nome divergente ou emissor não confiável) e acione redes/segurança.',
      ),
      appcert: r(
        'Certificado válido não utilizado pelo aplicativo',
        'Confirme se o navegador/assinador homologado está atualizado e se há extensão ou serviço local exigido pelo portal.',
        'Encaminhe com o nome do portal e do assinador ao suporte de aplicativos.',
      ),
      tokenerro: r(
        'Token não reconhecido ou certificado vencido',
        'Teste outra porta USB traseira/nativa. Se o certificado estiver expirado, informe a data de vencimento ao titular.',
        'Para driver de leitora/token, solicite instalação do pacote homologado pela TI; para validade, oriente renovação oficial.',
      ),
    },
  },
]
