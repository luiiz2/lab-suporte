import type { VisualId } from '../visuals/types'

export type SimulationDimension = 'triagem' | 'seguranca' | 'resolucao'

export interface SimulationChoice {
  label: string
  quality: 'best' | 'partial' | 'risky'
  points: Record<SimulationDimension, number> // 0 a 2 pontos por dimensão na etapa
  response: string // O que acontece no atendimento / retorno do usuário ou da estação
  evidence?: string // Saída simulada de tela/terminal após essa decisão
  coaching: string // Feedback didático sobre a escolha
}

export interface SimulationStep {
  id: string
  stage: string // Ex.: '1 · Abertura e triagem', '2 · Coleta de evidências', '3 · Intervenção segura', '4 · Reteste e encerramento'
  situation: string // Relato do usuário ou estado atual da estação
  evidence?: string // Evidência inicial visível nesta etapa (opcional)
  visual?: VisualId // Guia ilustrativo opcional
  choices: SimulationChoice[] // 3 opções distintas (1 'best', 1 'partial', 1 'risky' — em ordens variadas!)
}

export interface CorporateSimulation {
  id: string
  title: string
  level: 'Iniciante' | 'Intermediário' | 'Avançado'
  sector: string // Ex.: 'Financeiro', 'Diretoria', 'RH', 'Logística', 'TI / Campo'
  requester: string // Nome fictício realista
  channel: 'Presencial' | 'Remoto' | 'Híbrido'
  summary: string
  briefing: string // Contexto de abertura do chamado fictício
  relatedFlowId: string
  steps: SimulationStep[] // 4 etapas encadeadas
  takeaways: string[] // 3 lições-chave exibidas no debriefing final
}

export const corporateSimulations: CorporateSimulation[] = [
  // =========================================================================
  // 1. INICIANTE — Sem internet no posto cabeado do Financeiro
  // =========================================================================
  {
    id: 'sim-fin-rede-apipa',
    title: 'Sem internet no posto cabeado do Financeiro',
    level: 'Iniciante',
    sector: 'Financeiro',
    requester: 'Camila Duarte (Analista Financeira)',
    channel: 'Presencial',
    summary:
      'Desktop cabeado perdeu acesso à rede na hora da conciliação. Separe falha física, APIPA (169.254.x.x) e ponto de parede sem rodar comandos cegos.',
    briefing:
      'Chamado #4812 — Camila relata que o desktop FIN-PC14 ficou com o ícone de globo ("Sem internet") logo após a equipe de limpeza mover a mesa pela manhã. Os colegas da mesma fileira estão navegando normalmente.',
    relatedFlowId: 'rede',
    steps: [
      {
        id: 'fin-rede-1',
        stage: '1 · Abertura e triagem',
        situation:
          'Você chega à mesa da Camila. O navegador mostra "Sem conexão com a internet", o Windows indica cabo conectado em "Rede não identificada" e o desktop usa apenas Ethernet cabeada.',
        evidence: 'Estação: FIN-PC14 | Tomada de parede: PT-14 | Colegas ao lado: rede normal',
        visual: 'hw-rj45-leds',
        choices: [
          {
            label: 'Reiniciar o desktop imediatamente para ver se a rede volta sozinha.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 0 },
            response:
              'Camila precisa salvar duas planilhas de conciliação antes de reiniciar. O PC volta após 3 minutos exatamente com o mesmo ícone de globo.',
            coaching:
              'Reiniciar no escuro faz perder tempo e não informa se a falha é física (cabo/tomada) ou lógica (IP/DHCP). Sempre inspecione o enlace físico primeiro.',
          },
          {
            label:
              'Conferir o encaixe do cabo RJ-45 no PC e na tomada PT-14, observar os LEDs da placa de rede e confirmar que o sintoma é isolado neste posto.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 1 },
            response:
              'Você percebe que a trava plástica do conector na parede estava frouxa após a limpeza, e os LEDs na traseira do PC piscam de forma intermitente mesmo após reencaixar.',
            evidence:
              'Inspeção física: trava RJ-45 danificada no patch cord; LED âmbar piscando lento em FIN-PC14.',
            coaching:
              'Começar pela camada física e confirmar o escopo (posto único × setor inteiro) evita diagnósticos errados logo no primeiro minuto.',
          },
          {
            label:
              'Abrir o Prompt como Administrador e rodar ipconfig /release seguido de netsh int ip reset sem checar o cabo.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você altera a pilha de rede do Windows sem nem olhar o cabo ou o IP atual; o sistema pede reinicialização e continua sem conexão.',
            coaching:
              'Nunca execute /release ou reset de rede no escuro antes de ler o estado atual e validar o cabo. Além de não corrigir defeito físico, esse hábito derruba sessões em atendimentos remotos.',
          },
        ],
      },
      {
        id: 'fin-rede-2',
        stage: '2 · Coleta de evidências',
        situation:
          'Mesmo com o cabo reencaixado na tomada PT-14, o Windows segue em "Rede não identificada · Sem acesso à internet". Qual evidência coletar agora?',
        visual: 'cmd-ipconfig',
        choices: [
          {
            label:
              'Configurar manualmente um IP fixo parecido com o do computador da colega ao lado (10.20.14.35).',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Minutos depois, o computador da colega ao lado perde acesso intermitente por conflito de endereço IP na rede do Financeiro.',
            evidence: 'Evento Tcpip 4199: Conflito de endereço IP 10.20.14.35 detectado na rede.',
            coaching:
              'Nunca chute ou copie IP fixo de outro posto. Isso gera conflito de IP no setor e mascara a causa real da falha de DHCP.',
          },
          {
            label: 'Rodar ping intranet.empresa.local direto no Prompt de Comando.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 0 },
            response:
              'O comando retorna "A solicitação ping não pôde encontrar o host", mas ainda não explica se o problema é falta de IP, gateway ou DNS.',
            evidence: 'A solicitação ping não pôde encontrar o host intranet.empresa.local.',
            coaching:
              'Testar ping por nome antes de verificar se a estação recebeu IP válido pula a evidência principal.',
          },
          {
            label:
              'Executar ipconfig /all para verificar Endereço IPv4, Gateway Padrão, estado do DHCP e Servidores DNS.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'A saída mostra DHCP habilitado, mas o computador recebeu um endereço APIPA (169.254.x.x) e está sem Gateway Padrão.',
            evidence:
              'Adaptador Ethernet:\n  DHCP Habilitado . . . . . . . . . . : Sim\n  IPv4 de Configuração Automática . . : 169.254.88.14\n  Máscara de Sub-rede . . . . . . . . : 255.255.0.0\n  Gateway Padrão . . . . . . . . . . : (vazio)',
            coaching:
              'Excelente! IP 169.254.x.x (APIPA) sem Gateway prova que a placa tentou pedir endereço ao DHCP e não obteve resposta.',
          },
        ],
      },
      {
        id: 'fin-rede-3',
        stage: '3 · Intervenção segura',
        situation:
          'O desktop está em APIPA (169.254.88.14) ligado na tomada PT-14. Como isolar se o defeito está no patch cord, na tomada PT-14 ou na placa do PC?',
        visual: 'hw-network-physical',
        choices: [
          {
            label:
              'Substituir primeiro o patch cord por um cabo bom conhecido na tomada PT-14; se seguir em 169.254.x.x, comparar conectando em uma tomada vizinha livre (PT-15) ou testar com seu notebook de campo.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'Com cabo novo na PT-14 o PC continuou em 169.254.x.x; ao conectar o mesmo cabo bom na tomada vizinha PT-15, o desktop recebeu IP válido na hora.',
            evidence:
              'Teste comparativo:\n  PT-14 + cabo novo -> 169.254.88.14 (sem DHCP)\n  PT-15 + cabo novo -> 10.20.14.62 | Gateway 10.20.14.1',
            coaching:
              'Trocar uma variável por vez (primeiro cabo, depois ponto de parede) isola com precisão se a falha está na estação ou na infraestrutura da tomada PT-14.',
          },
          {
            label:
              'Rodar ipconfig /release, desinstalar a placa de rede no Gerenciador de Dispositivos e aguardar reinstalar.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Após reinstalar o driver, o Windows volta exatamente para 169.254.x.x porque o defeito físico/switch está na tomada PT-14.',
            coaching:
              'Remover driver ou rodar /release cego sem isolar cabo e tomada desperdiça tempo e adiciona risco de deixar a estação sem driver em ambientes restritos.',
          },
          {
            label:
              'Trocar para outro cabo achado na gaveta e, sem conferir o IP nem anotar a etiqueta da tomada, pedir para a Camila tentar abrir o navegador.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 1 },
            response:
              'O cabo da gaveta também estava ruim e nada voltou; agora você não sabe se o problema é o segundo cabo, a tomada ou o PC.',
            coaching:
              'Use sempre um cabo comprovadamente funcional nos testes e registre a etiqueta exata do ponto de parede testado.',
          },
        ],
      },
      {
        id: 'fin-rede-4',
        stage: '4 · Reteste e encerramento',
        situation:
          'Confirmado: FIN-PC14 funciona normalmente na tomada PT-15 (IP 10.20.14.62), mas a tomada PT-14 não entrega DHCP mesmo com patch cord novo. Como concluir com segurança?',
        visual: 'cmd-ipconfig',
        choices: [
          {
            label:
              'Deixar o cabo ligado na PT-15 e encerrar o chamado escrevendo apenas "internet normalizada".',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'Camila volta a trabalhar, mas na semana seguinte outro equipamento é ligado na PT-14 defeituosa e o incidente reabre sem histórico.',
            coaching:
              'Resolver o contorno sem registrar o ponto danificado deixa uma armadilha aberta para o próximo atendimento.',
          },
          {
            label:
              'Abrir o rack do andar por conta própria e mudar o cabo da porta PT-14 para outra porta livre do switch.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 1 },
            response:
              'A porta livre do switch estava em outra VLAN (Visitantes/Telefonia), derrubando o acesso ao ERP e violando o controle físico do rack.',
            coaching:
              'Alterar cabeamento ou portas de switch no rack sem autorização de Infraestrutura/Redes pode expor VLAN incorreta e violar governança.',
          },
          {
            label:
              'Validar ERP e navegação com a Camila usando o ponto provisório de forma segura (sem cabo em área de passagem) e abrir encaminhamento para Infraestrutura com a etiqueta PT-14, hostname FIN-PC14 e evidência de APIPA.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Camila conclui a conciliação no prazo e a equipe de Infraestrutura recebe todos os dados prontos para revisar a porta PT-14 no patch panel/switch.',
            evidence:
              'Registro do chamado: FIN-PC14 | Tomada PT-14 em APIPA (169.254.88.14) mesmo com cabo bom; contorno seguro ativo em PT-15 (10.20.14.62).',
            coaching:
              'Fechamento exemplar: usuária atendida com segurança, reteste validado na ponta e causa raiz encaminhada com evidências completas.',
          },
        ],
      },
    ],
    takeaways: [
      'IP 169.254.x.x (APIPA) sem Gateway indica falha na comunicação com o servidor DHCP — valide cabo e ponto de parede antes de mexer no sistema.',
      'Compare uma variável por vez (patch cord bom -> tomada vizinha) em vez de rodar /release cego ou configurar IP fixo improvisado.',
      'Sempre documente a etiqueta da tomada (ex.: PT-14), o hostname e a saída do ipconfig /all ao encaminhar ponto morto para Infraestrutura.',
    ],
  },

  // =========================================================================
  // 2. INICIANTE — Impressora compartilhada da Recepção travada
  // =========================================================================
  {
    id: 'sim-rec-impressora-fila',
    title: 'Impressora compartilhada da Recepção travada no fechamento',
    level: 'Iniciante',
    sector: 'Recepção',
    requester: 'Marcos Vinicius (Assistente de Recepção)',
    channel: 'Presencial',
    summary:
      'Multifuncional compartilhada parou 20 minutos antes do fechamento. Identifique o documento corrompido sem derrubar trabalhos de outros colegas.',
    briefing:
      'Chamado #4829 — A impressora compartilhada IMP-REC01 (publicada em \\\\SRV-PRINT01\\IMP-REC01) parou de soltar folhas para toda a equipe da Recepção. Marcos precisa imprimir os comprovantes de fechamento antes das 18h.',
    relatedFlowId: 'impressora',
    steps: [
      {
        id: 'rec-imp-1',
        stage: '1 · Abertura e triagem',
        situation:
          'Marcos diz: "Mandei o relatório três vezes e não sai nada! Os outros dois colegas do balcão também estão esperando." Qual é sua primeira checagem?',
        visual: 'hw-printer-body',
        choices: [
          {
            label:
              'Inspecionar primeiro o visor físico da IMP-REC01, LEDs de alerta, bandejas de papel e tampas para descartar falta de papel ou atolamento.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 1 },
            response:
              'O visor mostra "Pronta", há papel A4 alinhado na bandeja principal e o LED de rede está ativo. O bloqueio não é físico na impressora.',
            evidence: 'Painel IMP-REC01: Status "Pronta" | Bandeja 1: A4 (75%) | Toner: 62%.',
            coaching:
              'Conferir o painel físico primeiro evita mexer em fila ou drivers quando falta papel, toner ou há atolamento simples.',
          },
          {
            label:
              'Reinstalar o driver da impressora diretamente no computador do Marcos.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'A reinstalação leva 8 minutos e o problema persiste para o Marcos e para os outros colegas do balcão.',
            coaching:
              'Se vários usuários pararam de imprimir ao mesmo tempo, o problema dificilmente está no driver de um único computador.',
          },
          {
            label:
              'Puxar o cabo de força da impressora direto da tomada e mandar cancelar toda a fila de impressão imediatamente.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Desligar abruptamente pode causar erro de fusor e apagar toda a fila derruba documentos fiscais de colegas que não causaram a trava.',
            coaching:
              'Nunca desligue multifuncionais da tomada de forma brusca nem apague a fila compartilhada inteira sem investigar.',
          },
        ],
      },
      {
        id: 'rec-imp-2',
        stage: '2 · Coleta de evidências',
        situation:
          'Você abre a fila da impressora compartilhada IMP-REC01. Há 7 trabalhos aguardando: o primeiro documento (Catalogo_Fornecedores.pdf, 48 MB, enviado por ana.paula há 18 min) está com status "Erro - Imprimindo". Os outros 6 são comprovantes do fechamento de colegas da Recepção.',
        evidence:
          'Fila IMP-REC01:\n  #1 Catalogo_Fornecedores.pdf | ana.paula | 48 MB | Erro - Imprimindo\n  #2 Fechamento_Balcao.pdf     | marcos.v  | 420 KB | Aguardando\n  #3..#7 (5 documentos de outros usuários | Aguardando)',
        visual: 'win-printer-queue',
        choices: [
          {
            label:
              'Pedir para o Marcos reenviar o relatório dele mais algumas vezes para ver se "empurra" a fila travada.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'Agora há 10 documentos acumulados atrás do PDF em erro e, quando destravar, vai desperdiçar papel com cópias duplicadas.',
            coaching:
              'Reenviar documentos só aumenta o congestionamento enquanto o trabalho em erro continuar segurando o topo da fila.',
          },
          {
            label:
              'Clicar no menu Impressora › "Cancelar todos os documentos" para limpar tudo rapidamente sem avisar ninguém.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você elimina o PDF travado, mas também apaga 6 comprovantes e guias importantes de outros colegas sem aviso, gerando retrabalho no fechamento.',
            coaching:
              'Em filas compartilhadas, nunca apague trabalhos de terceiros. Trate apenas o documento travado.',
          },
          {
            label:
              'Identificar o documento #1 como bloqueador, confirmar rapidamente com ana.paula antes de cancelar apenas aquele trabalho específico e preservar os outros 6 documentos.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'Ana Paula confirma que o catálogo tinha imagens pesadas e autoriza o cancelamento somente do documento #1 para liberar o fechamento.',
            coaching:
              'Identificar o trabalho exato em erro e alinhar com o proprietário protege os documentos legítimos da equipe.',
          },
        ],
      },
      {
        id: 'rec-imp-3',
        stage: '3 · Intervenção segura',
        situation:
          'Você clica em Cancelar somente no documento #1 (Catalogo_Fornecedores.pdf), mas ele fica preso em "Excluindo - Erro" por mais de 2 minutos e continua segurando os outros 6 trabalhos.',
        visual: 'win-services-spooler',
        choices: [
          {
            label:
              'Apagar manualmente todos os arquivos da pasta C:\\Windows\\System32\\spool\\PRINTERS sem parar serviço nem filtrar qual arquivo pertence a qual usuário.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você remove os arquivos binários (.SPL/.SHD) de todos os 7 trabalhos, apagando as impressões de todo o setor e podendo corromper o spooler em uso.',
            coaching:
              'Limpar a pasta PRINTERS inteira descarta documentos de terceiros. Isso só é último recurso autorizado e jamais sem avisar a equipe afetada.',
          },
          {
            label:
              'Avisar a Recepção sobre uma pausa rápida, executar o procedimento autorizado de reinício do Spooler (ou acionar N2 se o spooler residir no servidor SRV-PRINT01) para concluir a remoção apenas do job preso, mantendo a fila ativa.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Após o reinício controlado do Spooler no host autorizado, o trabalho #1 some da fila e a impressora começa imediatamente a imprimir os documentos #2 a #7.',
            evidence:
              'Get-Service Spooler -> Running\nFila IMP-REC01: job #1 removido; jobs #2 a #7 em impressão normal.',
            coaching:
              'Ação segura e coordenada: você combinou a breve interrupção, respeitou escopo de servidor e preservou as impressões dos colegas.',
          },
          {
            label:
              'Deixar a IMP-REC01 travada e mandar toda a Recepção caminhar até a impressora do 4º andar sem registrar nem tratar o bloqueio.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 0 },
            response:
              'A Recepção atrasa o atendimento ao público e a IMP-REC01 continua travada para o turno seguinte.',
            coaching:
              'Oferecer alternativa é válido como contingência temporária, mas não substitui destravar a fila principal de forma controlada.',
          },
        ],
      },
      {
        id: 'rec-imp-4',
        stage: '4 · Reteste e encerramento',
        situation:
          'Todos os comprovantes de fechamento foram impressos normalmente. Ana Paula pergunta como imprimir o catálogo sem travar a fila de novo.',
        visual: 'win-print-prefs',
        choices: [
          {
            label:
              'Confirmar com Marcos que o fechamento saiu completo, orientar Ana Paula a imprimir PDFs pesados em blocos ou usando "Imprimir como imagem" nas preferências e registrar no chamado o job travado e a solução.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Marcos valida os documentos do fechamento, Ana Paula consegue imprimir as páginas necessárias sem travar a fila e o chamado fica bem documentado.',
            coaching:
              'Validar o resultado com o solicitante e orientar a prevenção evita que o mesmo PDF trave a impressora 10 minutos depois.',
          },
          {
            label:
              'Marcar "Usar impressora offline" no menu da fila para evitar que outros arquivos pesados entrem hoje.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'A fila para novamente para toda a Recepção e gera novo chamado urgente em menos de 5 minutos.',
            coaching:
              'Deixar a impressora em modo offline bloqueia todo o setor. Sempre confirme que a fila terminou online e desmarcada de pausa.',
          },
          {
            label:
              'Ver a primeira folha sair na bandeja e encerrar o chamado sem validar o restante da fila nem orientar a usuária do PDF pesado.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'Dez minutos depois, Ana Paula reenvia o mesmo PDF de 48 MB e a fila trava novamente.',
            coaching:
              'Sem orientação preventiva e validação completa, o incidente recorrente volta quase imediatamente.',
          },
        ],
      },
    ],
    takeaways: [
      'Em impressoras compartilhadas, confira primeiro o visor físico e depois identifique exatamente qual trabalho está em erro na fila.',
      'Nunca use "Cancelar todos os documentos" nem apague a pasta PRINTERS inteira sem avisar — preserve sempre as impressões de terceiros.',
      'Combine breves interrupções antes de reiniciar o Spooler e oriente sobre PDFs muito pesados ("Imprimir como imagem" ou blocos de páginas).',
    ],
  },

  // =========================================================================
  // 3. INICIANTE — Sala de reunião da Diretoria sem imagem nem som no HDMI
  // =========================================================================
  {
    id: 'sim-dir-sala-hdmi',
    title: 'Sala da Diretoria sem imagem nem som no HDMI',
    level: 'Iniciante',
    sector: 'Diretoria',
    requester: 'Helena Moraes (Secretária Executiva)',
    channel: 'Presencial',
    summary:
      'TV 75" da sala executiva exibe "Sem sinal" e o áudio sumiu a 15 minutos da reunião. Valide entrada HDMI, projeção Win+P e saída de áudio.',
    briefing:
      'Chamado #4841 — A apresentação trimestral da Diretoria começa em 15 minutos na Sala Ipê. Helena conectou o notebook ao cabo HDMI da mesa, mas a TV exibe "Sem sinal" e o vídeo institucional está sem som.',
    relatedFlowId: 'projetor',
    steps: [
      {
        id: 'dir-hdmi-1',
        stage: '1 · Abertura e triagem',
        situation:
          'Ao entrar na Sala Ipê, a TV 75" está ligada exibindo "HDMI 1 · Sem sinal" no canto superior. O cabo da mesa está ligado via adaptador USB-C no notebook.',
        evidence: 'TV 75" Sala Ipê: entrada selecionada HDMI 1 | Cabo da mesa etiquetado: HDMI 2',
        visual: 'hw-video-connectors',
        choices: [
          {
            label:
              'Desinstalar o driver de vídeo e o driver de áudio no Gerenciador de Dispositivos do notebook executivo.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'A tela do notebook pisca, fica em resolução distorcida e o Windows pede reinicialização a 12 minutos da reunião da Diretoria.',
            coaching:
              'Jamais mexa em drivers antes de conferir cabo, porta USB-C com suporte a vídeo e a entrada (Input/Source) da TV.',
          },
          {
            label:
              'Conferir o encaixe firme do cabo HDMI na porta/adaptador com suporte a vídeo do notebook e trocar a entrada da TV (Input/Source) de HDMI 1 para HDMI 2.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'Você confirma que o adaptador está na porta USB-C com ícone DisplayPort/Thunderbolt e muda a TV para HDMI 2. O aviso "Sem sinal" desaparece, mas a tela da TV fica preta.',
            evidence: 'TV 75": entrada alterada para HDMI 2 (sinal detectado, sem projeção ativa).',
            coaching:
              'Começar pela entrada da TV e pela compatibilidade física do conector resolve a maioria dos casos de "Sem sinal" em segundos.',
          },
          {
            label:
              'Pedir para Helena buscar outro notebook de reserva imediatamente sem conferir o controle da TV.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 0 },
            response:
              'Mesmo com o notebook reserva, a TV continuaria mostrando "Sem sinal" porque ainda estava selecionada em HDMI 1.',
            coaching:
              'Trocar de equipamento antes de conferir a entrada da TV e o cabo apenas desperdiça tempo precioso antes da reunião.',
          },
        ],
      },
      {
        id: 'dir-hdmi-2',
        stage: '2 · Coleta de evidências',
        situation:
          'A TV agora está na entrada certa (HDMI 2) e detectou a conexão, mas permanece sem mostrar a apresentação. No notebook, a tela interna funciona normalmente.',
        visual: 'win-project',
        choices: [
          {
            label:
              'Pressionar Win + P no notebook para verificar o modo de projeção e alternar de "Somente tela do computador" para "Duplicar" ou "Estender".',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'O painel Projetar estava marcado em "Somente tela do computador". Ao escolher "Duplicar", os slides aparecem imediatamente na TV 75".',
            evidence: 'Win + P: alterado de "Somente tela do computador" para "Duplicar".',
            coaching:
              'Win + P é o caminho mais rápido e seguro para testar a projeção sem fechar arquivos nem reiniciar o sistema.',
          },
          {
            label:
              'Segurar o botão Power do notebook por 10 segundos para forçar desligamento com a apresentação aberta.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'O desligamento forçado fecha o PowerPoint sem salvar as alterações finais da diretora e atrasa o início da reunião.',
            coaching:
              'Nunca force o desligamento do equipamento com arquivos abertos, especialmente para um ajuste simples de projeção.',
          },
          {
            label:
              'Reiniciar o Windows normalmente esperando que ele detecte a TV sozinho ao ligar.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'Após reiniciar, o Windows manteve a última preferência ("Somente tela do computador") e a TV continua apagada.',
            coaching:
              'O Windows lembra o modo de projeção anterior. Usar Win + P resolve em dois segundos sem interromper a sessão.',
          },
        ],
      },
      {
        id: 'dir-hdmi-3',
        stage: '3 · Intervenção segura',
        situation:
          'A imagem na TV está perfeita, mas Helena dá play no vídeo institucional e não sai som nem na TV nem nas caixas da sala. Ao conectar o HDMI, o Windows trocou automaticamente o dispositivo de áudio.',
        visual: 'win-sound',
        choices: [
          {
            label:
              'Aumentar o volume dentro do PowerPoint para 100% sem olhar qual saída de áudio está ativa no Windows.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'O vídeo continua mudo porque o Windows está enviando o som para um dispositivo desativado/fone Bluetooth anterior ou com volume da TV zerado.',
            coaching:
              'Volume do aplicativo não corrige dispositivo de saída selecionado incorretamente no Windows.',
          },
          {
            label:
              'Abrir o seletor de saída de som (Win + A ou Configurações › Sistema › Som), selecionar a saída HDMI da TV/sistema de áudio da sala e confirmar volume desmutado no Windows e na TV.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'O som estava desviado para "Alto-falantes USB-C (mudo)" em vez de "TV Sala Ipê (HDMI)". Ao escolher a saída correta e ajustar o volume da TV, o áudio toca limpo na sala inteira.',
            evidence:
              'Saída de áudio selecionada: Intel Display Audio (TV Sala Ipê HDMI) | Volume Windows: 80% | Volume TV: 45.',
            coaching:
              'Ao plugar HDMI ou dock, o Windows muda frequentemente o dispositivo de saída padrão. Conferir o seletor de áudio resolve sem tocar em drivers.',
          },
          {
            label:
              'Desabilitar o controlador de áudio HDMI no Gerenciador de Dispositivos para impedir o Windows de alterar a saída no futuro.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'A TV para de aparecer como opção de áudio na sala e o som fica restrito aos alto-falantes fracos do notebook, inaudíveis na mesa grande.',
            coaching:
              'Desabilitar dispositivos no Gerenciador de Dispositivos cria um problema oculto para as próximas reuniões.',
          },
        ],
      },
      {
        id: 'dir-hdmi-4',
        stage: '4 · Reteste e encerramento',
        situation:
          'Faltam 6 minutos para a diretoria entrar. Helena comenta que a diretora quer usar o Modo de Apresentador (ver anotações no notebook enquanto os slides aparecem na TV) e percebe que os cantos do slide estão levemente cortados na TV.',
        visual: 'win-display-settings',
        choices: [
          {
            label:
              'Reduzir a resolução da TV para 800×600 para "garantir que nada fique cortado".',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Os gráficos financeiros ficam borrados, esticados e ilegíveis na tela 75" diante da diretoria.',
            coaching:
              'Usar resolução muito abaixo da nativa distorce gráficos e prejudica a leitura em telas grandes.',
          },
          {
            label:
              'Manter em "Duplicar" com a borda levemente cortada e dizer que dá para acompanhar assim mesmo.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'Ao iniciar a reunião, a diretora não vê suas anotações e precisa pausar a apresentação para ajustar o modo.',
            coaching:
              'Sempre valide o formato exato de apresentação que o solicitante vai usar antes de sair da sala.',
          },
          {
            label:
              'Mudar para "Estender" (Win + P), configurar a resolução recomendada (1920×1080) em Configurações › Sistema › Tela e fazer um teste completo com a Helena passando slides no Modo de Apresentador e reproduzindo o vídeo com áudio.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'As anotações ficam só no notebook, os slides preenchem a TV sem cortes e o vídeo toca com áudio nítido. Helena confirma tudo pronto 3 minutos antes do início.',
            coaching:
              'Reteste completo nas condições reais de uso (Modo de Apresentador + vídeo + som) garante uma reunião executiva sem surpresas.',
          },
        ],
      },
    ],
    takeaways: [
      'Siga a ordem lógica em salas de reunião: cabo/porta compatível -> entrada (Input/Source) da TV -> modo de projeção (Win + P).',
      'Conexões HDMI frequentemente alteram a saída padrão de som no Windows — confirme sempre o dispositivo selecionado em Configurações › Sistema › Som.',
      'Valide resolução recomendada, Modo de Apresentador ("Estender") e áudio real antes de encerrar o apoio presencial.',
    ],
  },

  // =========================================================================
  // 4. INICIANTE — Senha no papel e acesso negado em módulo do ERP
  // =========================================================================
  {
    id: 'sim-erp-senha-papel',
    title: 'Senha no papel e acesso negado em módulo do ERP',
    level: 'Iniciante',
    sector: 'Compras',
    requester: 'Rafael Nogueira (Comprador Júnior)',
    channel: 'Presencial',
    summary:
      'Usuário entrega a senha anotada em um post-it para agilizar atendimento de "Acesso negado" no ERP. Proteja a credencial e separe autenticação de permissão.',
    briefing:
      'Chamado #4856 — Rafael mudou de área recentemente e relata erro de "Acesso negado" ao tentar abrir o módulo de Aprovação de Pedidos no ERP web corporativo. Ele diz estar com pressa para descer a uma reunião.',
    relatedFlowId: 'login',
    steps: [
      {
        id: 'erp-senha-1',
        stage: '1 · Abertura e triagem',
        situation:
          'Ao chegar na mesa, Rafael entrega um post-it com usuário e senha manuscritos: "Preciso descer 10 minutos, já deixei minha senha aí para você testar mais rápido no ERP". Como você reage?',
        evidence: 'Situação de segurança: titular oferece credencial pessoal anotada em papel.',
        choices: [
          {
            label:
              'Recusar o papel educadamente, mas pedir para ele ditar a senha baixinho para você digitar sem deixar nada escrito.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 0, resolucao: 1 },
            response:
              'Mesmo sem papel, você tomou conhecimento da senha pessoal do usuário, o que continua violando a política de segurança e auditoria.',
            coaching:
              'Senha corporativa é pessoal e intransferível — nunca aceite por papel, voz, chat ou e-mail.',
          },
          {
            label:
              'Aceitar o post-it para agilizar, fazer os testes e prometer rasgar o papel no final do atendimento.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você usa a credencial pessoal de outro colaborador em um sistema financeiro auditado (ERP), gerando grave violação de conformidade.',
            coaching:
              'Usar a senha de terceiros compromete a rastreabilidade de auditoria e coloca tanto o técnico quanto o usuário em risco disciplinar.',
          },
          {
            label:
              'Recusar o post-it com cordialidade, explicar que a senha é pessoal e intransferível, orientá-lo a inutilizar o papel e combinar 2 minutos presenciais (agora ou no retorno) para que ele mesmo digite o login.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 1 },
            response:
              'Rafael entende o motivo, rasga o post-it na fragmentadora ao lado e decide ficar 2 minutos para reproduzir o erro na sua frente.',
            coaching:
              'Postura firme e educada: proteger credenciais vem antes da pressa, e explicar o porquê educa o usuário para os próximos chamados.',
          },
        ],
      },
      {
        id: 'erp-senha-2',
        stage: '2 · Coleta de evidências',
        situation:
          'Rafael digita a própria senha na tela do ERP web em janela anônima (descartando cache antigo de navegador), entra normalmente no painel inicial e vê o nome dele no canto superior. Porém, ao clicar em "Compras › Aprovação de Pedidos", surge um alerta vermelho.',
        evidence:
          'Tela do ERP:\n  Usuário autenticado: rafael.nogueira (Sessão ativa)\n  Módulo acessado: COMP_APROV (Aprovação de Pedidos)\n  Erro: HTTP 403 — Acesso negado. Perfil atual [COMPRAS_CONSULTA] não possui permissão nesta função.',
        visual: 'win-browser-cache',
        choices: [
          {
            label:
              'Registrar a evidência exata: a autenticação no ERP funcionou (usuário logado em sessão limpa), mas o perfil atual [COMPRAS_CONSULTA] não tem autorização para o módulo COMP_APROV.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'Fica comprovado em 1 minuto que não é falha de senha nem cache do navegador, mas ausência de permissão específica no perfil do ERP.',
            coaching:
              'Diferenciar autenticação (entrar no sistema) de autorização/permissão (acessar um módulo) evita ações inúteis como reset de senha.',
          },
          {
            label:
              'Limpar todo o histórico, cookies e senhas salvas do navegador do Rafael para tentar liberar o módulo.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'Como o teste já foi feito em janela anônima, limpar o navegador não muda o erro HTTP 403 e ainda desconecta o Rafael de outros portais.',
            coaching:
              'O teste em janela anônima já descartou problema de cache/sessão antiga; nunca apague senhas ou cookies sem evidência.',
          },
          {
            label:
              'Resetar a senha de rede/ERP do Rafael porque apareceu a frase "Acesso negado".',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você troca uma senha que estava funcionando perfeitamente, gera trabalho extra no celular/Outlook dele e o erro HTTP 403 continua idêntico.',
            coaching:
              'Se o usuário conseguiu entrar no sistema e ver a tela inicial, a senha está correta. Resetar senha nunca concede permissão em módulo.',
          },
        ],
      },
      {
        id: 'erp-senha-3',
        stage: '3 · Intervenção segura',
        situation:
          'Rafael comenta: "A Juliana da mesa ao lado tem acesso a esse módulo. Posso usar o login dela só hoje para aprovar esses dois pedidos urgentes?" Qual a condução correta?',
        choices: [
          {
            label:
              'Autorizar o uso pontual da conta da Juliana só para os dois pedidos urgentes, registrando isso no chamado.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Aprovar compras com login de outro colaborador falsifica a trilha de auditoria financeira e viola controles internos (SOX/Compliance).',
            coaching:
              'Compartilhamento de conta em módulo de aprovação financeira é estritamente proibido, mesmo sob urgência.',
          },
          {
            label:
              'Orientar que cada aprovação precisa ocorrer no login titular (a Juliana pode aprovar na própria conta se tiver alçada, ou o gestor solicita formalmente a inclusão do Rafael no perfil COMP_APROV pelo fluxo de Acessos).',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Rafael compreende a regra de alçada, alinha com o gestor a aprovação imediata pela pessoa já autorizada e abre a solicitação formal de ajuste de perfil.',
            coaching:
              'Você protegeu a segregação de funções e deu uma saída operacional legítima para a urgência sem quebrar segurança.',
          },
          {
            label:
              'Pedir no chat para o analista de ERP "liberar logo o módulo para o Rafael" sem aprovação do gestor da área.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 1 },
            response:
              'A equipe de ERP devolve o pedido exigindo aprovação formal do gestor de Compras e o código exato do perfil solicitado.',
            coaching:
              'Permissões em módulos sensíveis exigem aprovação do gestor/dono do sistema seguindo o princípio do menor privilégio.',
          },
        ],
      },
      {
        id: 'erp-senha-4',
        stage: '4 · Reteste e encerramento',
        situation:
          'Antes de encerrar o atendimento e direcionar o fluxo de acesso, você lembra que Rafael havia anotado a senha no post-it em cima da mesa antes de você chegar. Como finalizar?',
        choices: [
          {
            label:
              'Encaminhar o chamado à fila de Acessos/ERP com o erro HTTP 403 e o módulo COMP_APROV, sem mencionar nada sobre a senha que ficou exposta no papel.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 1 },
            response:
              'O fluxo de permissão anda corretamente, mas se alguém viu o post-it sobre a mesa antes do atendimento, a credencial continua exposta.',
            coaching:
              'Sempre feche o ciclo de segurança orientando troca preventiva caso uma senha tenha ficado anotada em local visível.',
          },
          {
            label:
              'Registrar o encaminhamento formal de permissão (módulo COMP_APROV, perfil atual COMPRAS_CONSULTA, exigindo aprovação do gestor), orientar Rafael a alterar preventivamente a senha que esteve escrita no papel e não registrar nenhuma senha no chamado.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Rafael altera a senha preventivamente, o gestor aprova o perfil no mesmo dia e o histórico do chamado fica limpo, claro e aderente à auditoria.',
            evidence:
              'Registro do chamado: Autenticação OK; bloqueio de autorização HTTP 403 em COMP_APROV (perfil COMPRAS_CONSULTA). Encaminhado para fluxo de Acessos com aprovação do gestor.',
            coaching:
              'Atendimento redondo: separou autenticação de permissão, preservou auditoria e eliminou o risco da senha anotada em papel.',
          },
          {
            label:
              'Anotar no chamado que a senha do usuário precisava de revisão e colar um print com dados confidenciais de pedidos de fornecedores sem mascarar.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 1 },
            response:
              'O chamado acaba expondo valores sigilosos de compras para filas sem necessidade de acesso a esses dados.',
            coaching:
              'Registre apenas a mensagem de erro, o código do módulo e o usuário afetado — evite anexar dados sensíveis de negócio desnecessários.',
          },
        ],
      },
    ],
    takeaways: [
      'Recuse sempre senhas em papel, voz ou chat: o próprio titular deve digitar a credencial, e senhas expostas em anotação devem ser trocadas preventivamente.',
      'Autenticação (conseguir logar) é diferente de autorização (ter permissão em um módulo específico) — não resete senha para erro HTTP 403.',
      'Alterações de perfil em ERP exigem fluxo formal com aprovação do gestor; nunca autorize uso da conta de um colega.',
    ],
  },

  // =========================================================================
  // 5. INTERMEDIÁRIO — Outlook parado e caixa quase lotada
  // =========================================================================
  {
    id: 'sim-com-outlook-ost',
    title: 'Outlook parado com caixa quase lotada e webmail normal',
    level: 'Intermediário',
    sector: 'Comercial',
    requester: 'Patrícia Rezende (Executiva de Contas)',
    channel: 'Remoto',
    summary:
      'Outlook desktop parou de sincronizar enquanto o webmail recebe normalmente. Compare OWA × cliente, identifique Trabalhando Offline e trate cota/OST sem apagar dados.',
    briefing:
      'Chamado #4903 — Patrícia relata que o Outlook Clássico parou de receber e enviar e-mails desde ontem às 16h e trava ao clicar nas pastas. Ela precisa despachar uma proposta comercial ainda nesta manhã.',
    relatedFlowId: 'email',
    steps: [
      {
        id: 'com-mail-1',
        stage: '1 · Abertura e triagem',
        situation:
          'Você inicia o acesso remoto com a Patrícia. O Outlook mostra último e-mail recebido ontem às 15h52 e responde bem devagar. Qual é o primeiro passo para isolar a causa?',
        visual: 'win-outlook-office',
        choices: [
          {
            label:
              'Criar imediatamente um novo perfil do Outlook no Painel de Controle sem testar o Webmail.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'Recriar o perfil inicia o download de quase 50 GB de e-mails de novo, travando ainda mais o disco e demorando horas sem resolver a cota.',
            coaching:
              'Antes de recriar perfil ou OST, sempre compare o comportamento no Webmail (OWA) e cheque a barra de status do Outlook.',
          },
          {
            label:
              'Testar primeiro o Webmail (OWA) no navegador para separar falha na conta/servidor de falha no aplicativo local e observar o rodapé do Outlook.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 1 },
            response:
              'No Webmail, os e-mails de hoje estão chegando normalmente! Porém aparece um aviso amarelo de caixa 98% cheia (49,1 GB de 50 GB), e no rodapé do Outlook local aparece "Trabalhando Offline".',
            evidence:
              'Webmail (OWA): recebimento normal | Alerta: 49,1 GB / 50 GB (98%)\nOutlook desktop: barra inferior indica "Trabalhando Offline".',
            coaching:
              'Comparar Webmail × Outlook imediatamente provou que a conta funciona no servidor e trouxe duas evidências claras no mesmo minuto.',
          },
          {
            label:
              'Desinstalar e reinstalar todo o pacote Microsoft 365 para corrigir o Outlook.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você paralisa Word, Excel e Teams da usuária por 40 minutos em horário comercial e o Outlook volta exatamente com a mesma caixa cheia e modo offline.',
            coaching:
              'Reinstalar o Office inteiro sem diagnóstico básico gera indisponibilidade alta e quase nunca trata modo offline ou cota de caixa.',
          },
        ],
      },
      {
        id: 'com-mail-2',
        stage: '2 · Coleta de evidências',
        situation:
          'Antes de retomar a sincronização, você confere o tamanho do arquivo local .ost e o espaço do Disco C: no notebook da Patrícia.',
        evidence:
          'Arquivo local: patricia.rezende.ost = 48,9 GB\nDisco Local (C:): 2,4 GB livres de 237 GB (barra vermelha crítica)\nCaixa no servidor: 49,1 GB / 50 GB (Itens Excluídos: 7,8 GB)',
        visual: 'win-storage-clean',
        choices: [
          {
            label:
              'Apagar direto o arquivo .ost e excluir e-mails antigos da Caixa de Entrada por conta própria para liberar espaço rapidamente.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você pode eliminar rascunhos locais ainda não sincronizados e apaga mensagens comerciais sem autorização da titular.',
            coaching:
              'Nunca apague e-mails do usuário sem confirmação explícita e nunca delete .ost antes de verificar se há itens locais (Caixa de Saída/Rascunhos) presos no modo offline.',
          },
          {
            label:
              'Apenas desmarcar "Trabalhando Offline" no Outlook e já encerrar o chamado.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 1 },
            response:
              'O Outlook tenta sincronizar, mas trava em seguida porque o arquivo .ost está perto do limite de 50 GB e o Disco C: tem só 2,4 GB livres.',
            coaching:
              'Tratar apenas o sintoma imediato ("Trabalhando Offline") sem resolver a saturação da caixa e do Disco C: faz o Outlook travar de novo em poucas horas.',
          },
          {
            label:
              'Registrar as causas combinadas (modo Offline + caixa em 98% com 7,8 GB em Itens Excluídos + Disco C: crítico com 2,4 GB livres) e validar com a Patrícia itens pendentes na Caixa de Saída/Rascunhos antes de limpar.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'Patrícia confirma que há apenas uma proposta na Caixa de Saída (enviada hoje cedo) e que os 7,8 GB em Itens Excluídos e Lixo Eletrônico podem ser esvaziados.',
            coaching:
              'Diagnóstico completo: você conectou cota Exchange, limite do OST (~50 GB) e espaço crítico em C:, preservando o trabalho pendente da usuária.',
          },
        ],
      },
      {
        id: 'com-mail-3',
        stage: '3 · Intervenção segura',
        situation:
          'Com validação da Patrícia, qual sequência segura resolve o travamento, recupera espaço em C: e retoma o envio/recebimento?',
        visual: 'win-outlook-office',
        choices: [
          {
            label:
              'Liberar primeiro arquivos temporários do Windows (tirando C: da faixa vermelha), orientar a Patrícia a esvaziar Itens Excluídos/Lixo Eletrônico e revisar anexos grandes antigos (ou mover ao Arquivo Morto Online homologado), e desmarcar "Trabalhando Offline" na aba Enviar/Receber.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'O Disco C: sobe para 21 GB livres, a cota da caixa cai para 76% (38 GB) e, ao desmarcar "Trabalhando Offline", o Outlook reconecta e despacha a proposta da Caixa de Saída.',
            evidence:
              'Status Outlook: Conectado ao Microsoft Exchange | Todas as pastas atualizadas.\nCota da caixa: 38,1 GB / 50 GB (76%) | Disco C: 21,4 GB livres.',
            coaching:
              'Intervenção limpa, segura e dentro da governança: espaço liberado sem tocar em arquivos pessoais e caixa aliviada com consentimento da titular.',
          },
          {
            label:
              'Exportar metade da caixa para um arquivo .pst em um pendrive pessoal da Patrícia e apagar as mensagens do servidor.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 1 },
            response:
              'Dados comerciais confidenciais saem do ambiente corporativo em mídia removível não criptografada, violando DLP e políticas de retenção.',
            coaching:
              'Nunca copie e-mails corporativos para pendrives pessoais ou PSTs fora das políticas da empresa; use o Arquivo Morto Online/ferramentas homologadas.',
          },
          {
            label:
              'Reduzir o cache do Outlook para "3 dias" sem avisar a usuária nem orientar limpeza da caixa no servidor.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 1 },
            response:
              'A usuária fica confusa ao não achar e-mails da semana passada offline, e em poucos dias a caixa no servidor bate 100% bloqueando novos recebimentos.',
            coaching:
              'Ajustar a janela de cache local pode ajudar o OST, mas precisa ser combinado com a usuária e não resolve uma caixa quase em 100% no servidor.',
          },
        ],
      },
      {
        id: 'com-mail-4',
        stage: '4 · Reteste e encerramento',
        situation:
          'O Outlook reconectou e a proposta saiu da Caixa de Saída. Como validar e encerrar o chamado com qualidade?',
        visual: 'win-explorer',
        choices: [
          {
            label:
              'Ver um e-mail novo entrar na Caixa de Entrada e já desconectar o acesso remoto.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'Você encerra sem confirmar o envio real, o espaço final em C: nem orientar a usuária sobre compartilhar anexos grandes via link do OneDrive.',
            coaching:
              'Confirmar recebimento sem validar envio e prevenção deixa a caixa propensa a encher novamente no próximo mês.',
          },
          {
            label:
              'Desativar permanentemente o Modo Cache do Exchange no notebook comercial para nunca mais usar arquivo .ost.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Como a Patrícia visita clientes fora da empresa, o Outlook passa a congelar em conexões móveis e fica inacessível sem internet.',
            coaching:
              'Em notebooks de campo/comercial, o Modo Cache é essencial para fluidez e leitura offline; ajuste a janela com critério em vez de desligar às cegas.',
          },
          {
            label:
              'Realizar teste de envio e recebimento com a Patrícia, confirmar status "Todas as pastas estão atualizadas", orientar o uso de links do OneDrive para anexos pesados e documentar cota e espaço livre no chamado.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Patrícia confirma que o cliente recebeu a proposta, o Outlook responde fluido e o chamado fica fechado com indicadores claros antes e depois.',
            coaching:
              'Fechamento consultivo: resolveu o problema técnico, validou ponta a ponta e ajudou a usuária a evitar novo estouro de cota.',
          },
        ],
      },
    ],
    takeaways: [
      'Sempre compare o Webmail (OWA) com o Outlook local: isso separa em segundos falha no servidor de falha no aplicativo/cache.',
      'Caixa próxima de 50 GB, arquivo .ost gigante e Disco C: na faixa vermelha costumam travar o Outlook juntos — cheque os três.',
      'Valide itens pendentes e obtenha confirmação do usuário antes de esvaziar pastas ou limpar arquivos; prefira links do OneDrive para anexos grandes.',
    ],
  },

  // =========================================================================
  // 6. INTERMEDIÁRIO — Notebook lento em 100% de disco e clock baixo no Teams
  // =========================================================================
  {
    id: 'sim-log-notebook-lento',
    title: 'Notebook travando em 100% de disco e clock baixo no Teams',
    level: 'Intermediário',
    sector: 'Logística',
    requester: 'Diego Vasconcelos (Coordenador de Operações)',
    channel: 'Presencial',
    summary:
      'Notebook engasga em chamadas no Teams com disco em 100% e CPU travada em 0,40 GHz. Avalie Task Manager, ventilação, fonte USB-C fraca e saúde do disco.',
    briefing:
      'Chamado #4918 — Diego relata que seu notebook está "impossível de usar" nas reuniões diárias do Teams: a voz pica, a câmera congela e o Excel demora quase um minuto para abrir. Ele está usando o equipamento sobre uma pasta acolchoada e ligado em um carregador USB-C de celular (20 W).',
    relatedFlowId: 'lento',
    steps: [
      {
        id: 'log-lento-1',
        stage: '1 · Abertura e triagem',
        situation:
          'Você chega durante a lentidão. A ventoinha está em rotação máxima, o Teams engasga e o cursor dá pequenos saltos. Como iniciar a investigação?',
        evidence:
          'Observação na mesa: notebook apoiado sobre pasta de pano/espuma; carregador USB-C de 20 W (fonte original é 65 W).',
        visual: 'win-taskmgr',
        choices: [
          {
            label:
              'Abrir o Gerenciador de Tarefas (Ctrl + Shift + Esc) nas abas Processos e Desempenho para medir CPU (e frequência em GHz), Memória e Disco por 1 minuto, observando ventilação e fonte.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 1 },
            response:
              'Você captura métricas reais durante o travamento: Disco travado em 100% (tempo médio de resposta 1.850 ms) e CPU presa em 0,40 GHz com aviso de "Carregador lento".',
            evidence:
              'Task Manager › Desempenho:\n  CPU: 22% | Velocidade: 0,40 GHz (base 2,40 GHz)\n  Disco 0: 100% | Tempo médio de resposta: 1.850 ms\n  Energia: Carregador USB-C lento conectado (20 W)',
            coaching:
              'Medir no momento exato da lentidão junto com inspeção física revela causas combinadas que passariam despercebidas só olhando software.',
          },
          {
            label:
              'Baixar um programa gratuito de "otimização de RAM e limpeza de registro" na internet para acelerar o notebook.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você tenta introduzir software não homologado em máquina corporativa (risco de malware/adware), além de não resolver calor, fonte fraca nem disco falhando.',
            coaching:
              'Nunca instale "otimizadores" ou softwares não homologados. Use ferramentas nativas do Windows e diagnóstico técnico real.',
          },
          {
            label:
              'Pedir para o Diego sair da chamada e reiniciar o computador imediatamente sem abrir o Gerenciador de Tarefas.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'O notebook leva 5 minutos para reiniciar e volta igualmente lento porque a fonte continua de 20 W, a saída de ar abafada e o disco em 100%.',
            coaching:
              'Reiniciar sem coletar evidências faz perder o retrato exato de CPU/clock e latência do disco.',
          },
        ],
      },
      {
        id: 'log-lento-2',
        stage: '2 · Coleta de evidências',
        situation:
          'Você tem três pistas fortes: base muito quente sobre a pasta acolchoada, carregador USB-C de 20 W limitando a CPU a 0,40 GHz e Disco 0 cravado em 100% com resposta de 1.850 ms. Como interpretar e avançar?',
        visual: 'hw-cooling-vents',
        choices: [
          {
            label:
              'Mudar apenas o plano de energia para "Alto Desempenho" no Windows ignorando a fonte de 20 W, a ventilação obstruída e a latência do disco.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 0 },
            response:
              'O firmware do notebook continua travando a CPU em 0,40 GHz por proteção térmica e falta de potência da fonte, e o disco segue engasgando.',
            coaching:
              'Software não vence limite físico de energia (power throttling) nem superaquecimento (thermal throttling).',
          },
          {
            label:
              'Colocar o notebook em mesa rígida com entradas de ar livres, trocar para a fonte corporativa homologada de 65 W para retestar o clock da CPU e abrir o Visualizador de Eventos (Sistema) para checar erros de disco.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'Com ventilação livre e fonte de 65 W, o clock salta de 0,40 GHz para 2,60 GHz! Porém o Visualizador de Eventos revela vários erros críticos de leitura no disco.',
            evidence:
              'Visualizador de Eventos › Sistema:\n  Erro | Origem: disk | ID 7  — O dispositivo \\Device\\Harddisk0\\DR0 possui um bloco defeituoso.\n  Aviso | Origem: storahci | ID 129 / disk ID 153 — Operação de E/S repetida.',
            coaching:
              'Excelente raciocínio: você corrigiu na hora o throttling de energia/calor e descobriu uma falha silenciosa de hardware no disco antes da perda total.',
          },
          {
            label:
              'Encerrar à força os processos System, Antimalware Service Executable e Windows Update no Gerenciador de Tarefas para derrubar o disco.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Tentar matar processos de proteção e núcleo do Windows gera instabilidade/tela azul e não corrige blocos defeituosos no disco.',
            coaching:
              'Nunca tente matar processos críticos do sistema ou o antivírus corporativo para maquiar lentidão.',
          },
        ],
      },
      {
        id: 'log-lento-3',
        stage: '3 · Intervenção segura',
        situation:
          'Os eventos disk ID 7 (bloco defeituoso) e ID 153 indicam degradação física iminente da unidade de armazenamento. O notebook melhorou um pouco com a fonte de 65 W, mas ainda trava nos acessos a arquivo. Qual é a prioridade máxima agora?',
        visual: 'win-eventvwr',
        choices: [
          {
            label:
              'Executar imediatamente chkdsk /f /r e desfragmentação completa no disco para tentar recuperar os setores defeituosos antes de checar backup.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'A leitura intensiva de reparo sobrecarrega o disco já degradado, que para de responder no meio do processo com planilhas locais ainda sem cópia.',
            coaching:
              'Diante de evento disk ID 7 (bloco defeituoso), backup/sincronização vem SEMPRE antes de qualquer teste pesado que possa matar o disco.',
          },
          {
            label:
              'Desabilitar alguns apps da inicialização e encerrar o chamado já que o clock da CPU subiu para 2,60 GHz.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'Dois dias depois o disco morre de vez em meio ao fechamento logístico, causando parada total do coordenador.',
            coaching:
              'Ignorar sinais de falha física (disk ID 7) transforma uma troca preventiva planejada em uma perda emergencial de estação.',
          },
          {
            label:
              'Garantir imediatamente que os arquivos locais do Diego estejam sincronizados no OneDrive/servidor corporativo, evitar operações pesadas no disco e abrir encaminhamento prioritário de bancada/Field para troca preventiva da unidade.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Diego salva as duas planilhas locais pendentes na pasta sincronizada do OneDrive, a nuvem confirma 100% atualizado e a equipe de Field agenda a troca do SSD com backup intacto.',
            coaching:
              'Decisão de nível sênior: preservou os dados primeiro e acionou substituição preventiva com evidência técnica irrefutável.',
          },
        ],
      },
      {
        id: 'log-lento-4',
        stage: '4 · Reteste e encerramento',
        situation:
          'Os dados do Diego estão seguros na nuvem e a troca do armazenamento está agendada com a equipe de bancada. Como encerrar a etapa presencial?',
        visual: 'hw-power-supply-cables',
        choices: [
          {
            label:
              'Orientar o Diego sobre usar sempre o carregador homologado de 65 W e manter o notebook em superfície rígida/ventilada, fazer uma chamada rápida de teste no Teams e registrar serial, clock recuperado e eventos disk ID 7/153 no chamado.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Na chamada de teste o áudio e vídeo fluem sem travar, Diego entende por que o carregador de celular derruba o desempenho e a equipe de Field recebe o diagnóstico completo.',
            coaching:
              'Atendimento completo: resolveu o gargalo imediato de uso, protegeu os dados e entregou o histórico pronto para o reparo definitivo.',
          },
          {
            label:
              'Deixar o notebook com o Diego sem explicar que o disco precisa ser trocado nos próximos dias.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'Diego recusa o agendamento do Field achando que o notebook já ficou 100% consertado só com a troca da fonte.',
            coaching:
              'Transparência sobre o risco de hardware garante que o usuário colabore com a troca preventiva.',
          },
          {
            label:
              'Dizer que o carregador USB-C de 20 W pode continuar sendo usado em reuniões rápidas e encerrar sem abrir chamado de hardware.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Na reunião da tarde o notebook volta a 0,40 GHz e o disco degradado continua sem substituição planejada.',
            coaching:
              'Fonte abaixo da potência nominal (ex.: 20 W em notebook de 65 W) aciona proteção de clock e descarrega a bateria sob carga.',
          },
        ],
      },
    ],
    takeaways: [
      'CPU presa em clock muito baixo (ex.: 0,40 GHz) costuma indicar superaquecimento (ventilação obstruída) ou carregador USB-C abaixo da potência nominal (W).',
      'Disco em 100% com tempo de resposta acima de 1.000 ms exige checar o Visualizador de Eventos (disk ID 7 e ID 153).',
      'Com suspeita de falha física de disco, proteja os dados (backup/OneDrive) antes de rodar reparos intensivos como chkdsk /r.',
    ],
  },

  // =========================================================================
  // 7. INTERMEDIÁRIO — Pasta de rede Z: com X vermelho no Home Office via VPN
  // =========================================================================
  {
    id: 'sim-ho-pasta-z-vpn',
    title: 'Unidade de rede Z: com X vermelho no Home Office via VPN',
    level: 'Intermediário',
    sector: 'Jurídico',
    requester: 'Renata Alcântara (Advogada Sênior)',
    channel: 'Remoto',
    summary:
      'Pasta mapeada Z: falhou no trabalho remoto com VPN conectada após troca de senha. Valide UNC, net use, porta TCP 445 e credencial vencida no Cofre.',
    briefing:
      'Chamado #4934 — Em Home Office, Renata conectou a VPN corporativa e abre a intranet normalmente, mas a unidade Z: (Contratos) aparece com X vermelho. Ela lembra que alterou a senha de rede ontem no fim da tarde.',
    relatedFlowId: 'pasta',
    steps: [
      {
        id: 'ho-pasta-1',
        stage: '1 · Abertura e triagem',
        situation:
          'No acesso remoto, o cliente VPN mostra "Conectado" (IP do túnel 10.90.4.18), mas ao clicar na unidade Z: no Explorador aparece "Não foi possível reconectar todas as unidades de rede". O que fazer primeiro?',
        evidence: 'VPN: Conectada (10.90.4.18) | Intranet: abrindo normal | Troca de senha: ontem às 17h40',
        visual: 'win-vpn',
        choices: [
          {
            label:
              'Executar net use * /delete /y imediatamente sem anotar os caminhos mapeados e reiniciar o notebook.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você apagou todas as unidades mapeadas (incluindo letras antigas do Jurídico) sem anotar os caminhos UNC e ainda não sabe se a porta 445 ou a senha é a causa.',
            coaching:
              'Nunca remova mapeamentos em massa antes de registrar os caminhos completos (\\\\servidor\\pasta) e diagnosticar a causa.',
          },
          {
            label:
              'Confirmar o estado da VPN, anotar o caminho completo do compartilhamento (\\\\SRV-ARQ01\\Contratos) e testar o acesso direto pelo caminho UNC na barra do Explorador.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 1 },
            response:
              'Ao digitar \\\\SRV-ARQ01\\Contratos no Explorador, o servidor responde rapidamente, mas rejeita o acesso com "O nome de usuário ou a senha está incorreto".',
            evidence: 'Teste UNC \\\\SRV-ARQ01\\Contratos -> Erro: Nome de usuário ou senha incorreto.',
            coaching:
              'Testar o caminho UNC separa falha do atalho/letra mapeada de falha real de comunicação ou autenticação no servidor.',
          },
          {
            label:
              'Pedir para Renata desconectar a VPN e testar a unidade Z: pela internet residencial dela.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'Sem a VPN, o servidor interno SRV-ARQ01 nem existe na internet pública e o erro muda para "Caminho de rede não encontrado".',
            coaching:
              'Servidores internos SMB exigem o túnel VPN ativo fora do escritório.',
          },
        ],
      },
      {
        id: 'ho-pasta-2',
        stage: '2 · Coleta de evidências',
        situation:
          'Queremos confirmar de forma técnica se a conectividade SMB (porta TCP 445) pelo túnel VPN está 100% liberada e ver como o Windows enxerga os mapeamentos atuais.',
        visual: 'cmd-tnc',
        choices: [
          {
            label:
              'Rodar apenas ping SRV-ARQ01 e, ao receber "Esgotado o tempo limite", concluir que o servidor de arquivos caiu.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 0 },
            response:
              'O servidor na verdade está online — o firewall da VPN apenas bloqueia ICMP (ping), mas libera SMB na porta 445.',
            coaching:
              'Muitos servidores corporativos bloqueiam ping (ICMP). Para pasta de rede, teste sempre a porta real do serviço (TCP 445).',
          },
          {
            label:
              'Desativar o Firewall do Windows Defender na máquina da Renata para testar se a porta 445 abre.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você reduz a proteção de um notebook em rede doméstica sem nenhuma necessidade, e o erro de senha incorreta continua idêntico.',
            coaching:
              'Jamais desative o firewall do sistema operacional como teste improvisado, ainda mais em ambiente externo/Home Office.',
          },
          {
            label:
              'Executar net use para listar os mapeamentos e Test-NetConnection -ComputerName SRV-ARQ01 -Port 445 no PowerShell para confirmar acesso à porta SMB.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'O PowerShell confirma TcpTestSucceeded : True na porta 445! Já o net use mostra Z: Indisponível, apontando claramente para credencial vencida em cache após a troca de senha.',
            evidence:
              'Test-NetConnection SRV-ARQ01 -Port 445\n  RemotePort       : 445\n  TcpTestSucceeded : True\n\nnet use\n  Indisponível  Z:  \\\\SRV-ARQ01\\Contratos',
            coaching:
              'Combinação cirúrgica: Test-NetConnection -Port 445 descartou bloqueio de rota/firewall na VPN e confirmou o foco na autenticação.',
          },
        ],
      },
      {
        id: 'ho-pasta-3',
        stage: '3 · Intervenção segura',
        situation:
          'Abrindo o Gerenciador de Credenciais do Windows, você encontra uma credencial genérica/Windows salva para SRV-ARQ01 modificada há 85 dias (antes da troca de senha de ontem). Como corrigir com segurança?',
        visual: 'win-credman',
        choices: [
          {
            label:
              'Confirmar que não há arquivos abertos em Z:, remover apenas a entrada antiga de SRV-ARQ01 no Gerenciador de Credenciais, desconectar a sessão presa (net use Z: /delete) e reconectar \\\\SRV-ARQ01\\Contratos para Renata digitar a nova senha.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Renata fecha o Word, você limpa apenas a credencial obsoleta de SRV-ARQ01, ela digita a senha nova no prompt do Windows e a unidade Z: reconecta na hora.',
            evidence: 'Mapeamento reconectado: Z: -> \\\\SRV-ARQ01\\Contratos (Status: OK).',
            coaching:
              'Limpeza cirúrgica: removeu somente a credencial vencida do servidor certo e manteve a senha sob controle exclusivo da usuária.',
          },
          {
            label:
              'Pedir para Renata tentar digitar a senha na janela de erro mais 5 vezes até o servidor sincronizar.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'A credencial em cache continua conflitando e o excesso de tentativas incorretas ameaça bloquear a conta dela no Active Directory.',
            coaching:
              'Insistir em tentativas repetidas sem limpar o cache vencido frequentemente causa bloqueio de conta.',
          },
          {
            label:
              'Pedir a nova senha dela no chat para executar net use Z: \\\\SRV-ARQ01\\Contratos SenhaEmTextoClaro direto no Prompt.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Além de coletar a senha pessoal da usuária, você gravou a credencial em texto plano no histórico de chat e no terminal.',
            coaching:
              'Nunca peça senhas pelo chat nem passe senhas em texto claro em comandos; deixe o Windows solicitar a autenticação diretamente ao titular.',
          },
        ],
      },
      {
        id: 'ho-pasta-4',
        stage: '4 · Reteste e encerramento',
        situation:
          'A unidade Z: aparece novamente sem X vermelho no Explorador. Como validar e encerrar?',
        visual: 'cmd-netuse',
        choices: [
          {
            label:
              'Ver as pastas listadas no Explorador e encerrar o acesso remoto na mesma hora.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'Você não confirmou permissão de leitura/gravação nem validou o status final no net use.',
            coaching:
              'Listar o diretório pode vir de cache visual; sempre abra um arquivo real junto com o usuário.',
          },
          {
            label:
              'Confirmar com Renata a abertura de um contrato e o salvamento de um arquivo de teste na unidade Z:, checar status OK no net use e registrar no chamado o UNC, o teste na porta 445 e a renovação da credencial.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Renata abre o contrato atual sem atraso, o comando net use confirma Z: com status OK e o atendimento é fechado com documentação completa.',
            evidence: 'net use -> OK  Z:  \\\\SRV-ARQ01\\Contratos  Microsoft Windows Network',
            coaching:
              'Validação real de leitura/escrita + evidência registrada fecham o chamado com segurança.',
          },
          {
            label:
              'Criar um arquivo .bat na Área de Trabalho da Renata com usuário e senha salvos dentro para "remapear com um clique" caso caia de novo.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você deixa uma credencial corporativa sensível do Jurídico exposta em texto plano na Área de Trabalho — risco severo de vazamento e novo bloqueio na próxima troca de senha.',
            coaching:
              'Scripts com senha em texto claro são uma falha crítica de segurança e quebram a cada ciclo de expiração de senha.',
          },
        ],
      },
    ],
    takeaways: [
      'Com VPN ativa e pasta Z: falhando, teste o caminho UNC direto e valide a porta SMB com Test-NetConnection -Port 445 (não confie apenas no ping).',
      'Troca recente de senha + erro de autenticação em pasta mapeada aponta quase sempre para entrada vencida no Gerenciador de Credenciais.',
      'Nunca anote caminhos depois de apagar (net use * /delete) nem passe senhas em texto claro em scripts ou comandos.',
    ],
  },

  // =========================================================================
  // 8. INTERMEDIÁRIO — OneDrive com X vermelho em pasta crítica de RH
  // =========================================================================
  {
    id: 'sim-rh-onedrive-sync',
    title: 'OneDrive com X vermelho em pasta crítica de RH',
    level: 'Intermediário',
    sector: 'RH',
    requester: 'Fernanda Bastos (Analista de Folha de Pagamento)',
    channel: 'Remoto',
    summary:
      'Pasta sincronizada da folha parou com X vermelho antes do fechamento. Proteja arquivos locais pendentes antes de qualquer reset e corrija caractere inválido.',
    briefing:
      'Chamado #4952 — Faltam 2 horas para o fechamento da folha salarial. A nuvem do OneDrive da Fernanda está com X vermelho e a colega do RH não vê as atualizações de hoje. Fernanda já perguntou se deve desinstalar o OneDrive.',
    relatedFlowId: 'onedrive',
    steps: [
      {
        id: 'rh-od-1',
        stage: '1 · Abertura e triagem',
        situation:
          'No acesso remoto, o ícone do OneDrive próximo ao relógio exibe um X vermelho e várias planilhas na pasta do RH mostram setas azuis ("Sincronização pendente"). Qual é o primeiro passo?',
        visual: 'win-onedrive-tray',
        choices: [
          {
            label:
              'Pedir para Fernanda reiniciar o notebook imediatamente para ver se o OneDrive volta sozinho.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 0 },
            response:
              'Após o reboot, o X vermelho retorna na mesma hora porque o arquivo problemático continua bloqueando a fila.',
            coaching:
              'Ler o aviso exato no painel do OneDrive leva 5 segundos e já diz qual arquivo ou erro travou a sincronização.',
          },
          {
            label:
              'Rodar onedrive.exe /reset e desvincular a conta corporativa imediatamente antes de olhar a fila de erros.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Desvincular ou resetar sem inventariar os arquivos pendentes pode gerar duplicações confusas ou risco de perder alterações locais se a pasta for sobrescrita.',
            coaching:
              'Nunca execute /reset ou desvincule o OneDrive sem antes ler o erro e garantir cópia segura das alterações locais ainda não enviadas.',
          },
          {
            label:
              'Clicar no ícone da nuvem do OneDrive na bandeja para ler a mensagem exata do X vermelho e listar quais arquivos têm alterações locais pendentes.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'O painel informa: "Não é possível sincronizar 1 item — nome com caractere inválido ou caminho muito longo", segurando outras 14 planilhas editadas hoje na fila.',
            evidence:
              'Painel OneDrive:\n  Erro: "Rescisão:Lote_04?.xlsx" contém caracteres não permitidos (: ?)\n  Aviso adicional: caminho com 268 caracteres em subpasta do fechamento\n  Pendentes de envio local: 14 arquivos modificados hoje',
            coaching:
              'Inspecionar primeiro o painel do OneDrive aponta exatamente o bloqueador e revela quantos arquivos locais ainda existem apenas na estação.',
          },
        ],
      },
      {
        id: 'rh-od-2',
        stage: '2 · Coleta de evidências',
        situation:
          'Você descobriu que 14 planilhas críticas da folha foram alteradas hoje apenas localmente e ainda não subiram para a nuvem. Como se proteger antes de mexer nos arquivos ou no cliente?',
        visual: 'win-explorer',
        choices: [
          {
            label:
              'Conferir no OneDrive Web o último horário sincronizado e copiar preventivamente as 14 planilhas modificadas hoje para uma pasta temporária segura fora do OneDrive (ex.: C:\\Backup_Temp_RH) com ciência da Fernanda.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 1 },
            response:
              'No OneDrive Web a última versão é de ontem às 18h. Com a cópia de segurança local fora da pasta sincronizada, você elimina qualquer risco de perda de trabalho do fechamento.',
            evidence:
              'OneDrive Web: última modificação ontem 18h12.\nCópia preventiva validada: 14 arquivos preservados em C:\\Backup_Temp_RH.',
            coaching:
              'Preservar alterações locais pendentes antes de intervir é a regra de ouro em suporte de nuvem/SharePoint.',
          },
          {
            label:
              'Renomear os arquivos às pressas sem conferir no OneDrive Web se a colega do RH já editou alguma das planilhas lá.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'Uma das planilhas gera arquivo de conflito (-Cópia-NB-RH04), exigindo retrabalho manual para juntar as edições.',
            coaching:
              'Checar o estado na Web evita sobrescrever ou conflitar edições simultâneas em bibliotecas compartilhadas.',
          },
          {
            label:
              'Apagar a pasta local inteira do OneDrive para forçar o aplicativo a baixar tudo limpo da nuvem.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você destrói as 14 planilhas trabalhadas durante toda a manhã que ainda não tinham subido para a nuvem — prejuízo grave no fechamento da folha!',
            coaching:
              'Jamais exclua pastas locais do OneDrive quando houver arquivos pendentes de upload.',
          },
        ],
      },
      {
        id: 'rh-od-3',
        stage: '3 · Intervenção segura',
        situation:
          'Com o backup preventivo confirmado, precisamos remover a causa raiz da trava: o arquivo Rescisão:Lote_04?.xlsx e a subpasta cujo caminho total passou de 255 caracteres.',
        visual: 'win-onedrive-tray',
        choices: [
          {
            label:
              'Subir as planilhas da folha para um Google Drive pessoal da usuária para enviar o link à colega e contornar o OneDrive.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Dados pessoais e salariais (LGPD) são expostos em nuvem pessoal não homologada — incidente grave de vazamento de dados.',
            coaching:
              'Nunca mova documentos corporativos, ainda mais dados de folha salarial/RH, para serviços pessoais externos.',
          },
          {
            label:
              'Orientar Fernanda a fechar o Excel, renomear o arquivo removendo os caracteres inválidos (Rescisao_Lote_04.xlsx), encurtar os nomes das subpastas muito extensas e acompanhar a retomada da sincronização (usando /reset apenas se o cliente seguir travado depois disso).',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Assim que o nome inválido e o caminho longo são corrigidos, o OneDrive sai do X vermelho em 15 segundos e envia automaticamente todos os 14 arquivos pendentes.',
            evidence:
              'Arquivo renomeado: Rescisao_Lote_04.xlsx | Caminho reduzido para 132 caracteres.\nOneDrive: "Seus arquivos estão sincronizados" (14 enviados com êxito).',
            coaching:
              'Corrigir a causa real (caractere proibido e limite de caminho) resolve na raiz sem nem precisar redefinir todo o cliente.',
          },
          {
            label:
              'Pausar a sincronização por 24 horas e pedir para a Fernanda enviar as 14 planilhas por e-mail uma a uma.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'A equipe acaba trabalhando com versões espalhadas por e-mail e o erro do OneDrive continua quebrado no dia seguinte.',
            coaching:
              'Contornos manuais sem corrigir o nome/caminho geram descontrole de versão em áreas críticas como RH.',
          },
        ],
      },
      {
        id: 'rh-od-4',
        stage: '4 · Reteste e encerramento',
        situation:
          'O ícone da bandeja ficou azul/verde sem erros. O que falta conferir antes de fechar o chamado?',
        visual: 'win-onedrive-tray',
        choices: [
          {
            label:
              'Confirmar no OneDrive Web e com a colega do RH que as 14 planilhas aparecem com data/hora de hoje, orientar a remoção segura da cópia temporária C:\\Backup_Temp_RH após confirmação e registrar boas práticas de nomenclatura no chamado.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'A colega do RH confirma visualização imediata dos arquivos atualizados, a cópia temporária é removida com segurança para não deixar dados de folha duplicados no disco e o chamado é concluído.',
            coaching:
              'Validação na ponta (Web + colega) e higiene pós-backup (não deixar cópia solta de folha salarial) demonstram excelência em segurança.',
          },
          {
            label:
              'Mover a pasta de backup C:\\Backup_Temp_RH para um compartilhamento aberto da rede chamado "Publico" caso precisem depois.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Folha de pagamento e rescisões ficam visíveis para outros setores da empresa — incidente grave de confidencialidade e LGPD.',
            coaching:
              'Backups temporários de dados sensíveis devem ficar apenas sob acesso restrito e ser eliminados assim que a sincronização oficial for confirmada.',
          },
          {
            label:
              'Ver o X vermelho sumir da bandeja e encerrar o chamado sem checar no OneDrive Web nem remover o backup temporário.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'O atendimento termina sem confirmação na nuvem e deixa uma cópia desatualizada da folha ocupando espaço e exposta localmente.',
            coaching:
              'Sempre confirme na Web que os arquivos realmente chegaram e limpe cópias temporárias após a validação.',
          },
        ],
      },
    ],
    takeaways: [
      'Antes de qualquer onedrive.exe /reset ou desvinculação, inventarie e proteja alterações locais pendentes que ainda não subiram para a nuvem.',
      'Caracteres inválidos (* : ? < > | " / \\) e caminhos acima de 255 caracteres são causas clássicas de X vermelho no OneDrive/SharePoint.',
      'Valide o recebimento real na Web/colega e remova cópias temporárias de dados sensíveis (RH/LGPD) após confirmar a sincronização.',
    ],
  },

  // =========================================================================
  // 9. AVANÇADO — BitLocker após atualização de BIOS / dock
  // =========================================================================
  {
    id: 'sim-ti-bitlocker-bios',
    title: 'Chave de recuperação BitLocker após update de BIOS e dock',
    level: 'Avançado',
    sector: 'Engenharia',
    requester: 'Gustavo Peixoto (Engenheiro de Projetos)',
    channel: 'Híbrido',
    summary:
      'Notebook exibiu tela azul do BitLocker após update de BIOS conectado à dock. Remova periféricos, valide ID de 8 dígitos e conduza o fluxo seguro sem formatar.',
    briefing:
      'Chamado #5011 — Ontem o notebook NB-ENG-042 recebeu atualização de BIOS via ferramenta do fabricante enquanto estava acoplado à dock USB-C com um HD externo ligado. Hoje ao ligar, travou na tela azul "Recuperação do BitLocker" pedindo chave de 48 dígitos. Há projetos CAD locais pendentes de envio.',
    relatedFlowId: 'bitlocker',
    steps: [
      {
        id: 'bit-1',
        stage: '1 · Abertura e triagem',
        situation:
          'Gustavo envia foto pelo telefone mostrando a tela azul "Recuperação do BitLocker" e pergunta assustado: "Perdi meus projetos? Devo clicar na opção de restaurar o PC?". O que orientar primeiro?',
        evidence:
          'Equipamento: NB-ENG-042 (dock USB-C + HD externo conectados) | Tela: Recuperação do BitLocker',
        visual: 'win-bitlocker',
        choices: [
          {
            label:
              'Pedir para ele digitar a senha normal de login do Windows no campo da chave para ver se desbloqueia.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'O campo aceita apenas os 48 dígitos numéricos da chave de recuperação; a senha do Windows nem entra ali.',
            coaching:
              'A chave de recuperação BitLocker tem 48 dígitos numéricos e é diferente da senha de login do usuário.',
          },
          {
            label:
              'Tranquilizar o Gustavo, orientar a NÃO formatar nem restaurar o PC, desconectar dock station, HD externo e periféricos USB e reiniciar uma vez para testar se o hardware externo alterou a sequência de boot/TPM.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'Gustavo remove a dock e o HD externo e reinicia o notebook sem correr risco de apagar o disco. Como houve update de BIOS, a tela do BitLocker ainda persiste, mas o diagnóstico de periféricos já foi descartado com segurança.',
            coaching:
              'Excelente primeira ação: evita perda catastrófica de dados e elimina rapidamente casos simples em que uma dock ou mídia USB disparou o TPM.',
          },
          {
            label:
              'Orientar a pressionar Esc ("Mais opções de recuperação") › "Ignorar esta unidade" › "Restaurar o PC (Remover tudo)" para voltar a trabalhar logo.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Os projetos CAD locais do engenheiro são apagados irreversivelmente, causando grande prejuízo à entrega da Engenharia.',
            coaching:
              'Nunca formate ou restaure uma estação em tela BitLocker antes de buscar a chave de recuperação no cofre corporativo.',
          },
        ],
      },
      {
        id: 'bit-2',
        stage: '2 · Coleta de evidências',
        situation:
          'Sem periféricos externos, a tela do BitLocker continua pedindo os 48 dígitos porque a atualização de BIOS alterou as medições do chip TPM. Quais dados exatos coletar para localizar a chave correta?',
        evidence:
          'Tela azul BitLocker:\n  ID da chave de recuperação: 7F3A91C4-E20B-4D12-9A88-114C8B90F210\n  Unidade: C: [NB-ENG-042]',
        visual: 'win-bitlocker',
        choices: [
          {
            label:
              'Entrar na BIOS para desativar o TPM, desligar o Secure Boot e alterar o controlador de disco achando que isso remove o BitLocker.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'O disco continua criptografado, o Windows deixa de enxergar o boot corretamente e agora você adicionou mais variáveis de erro na BIOS.',
            coaching:
              'Desativar TPM ou alterar BIOS não descriptografa um disco protegido por BitLocker — apenas agrava o bloqueio.',
          },
          {
            label:
              'Acionar o N2 pedindo "a chave BitLocker do notebook do Gustavo" sem informar o ID da chave nem validar a identidade do solicitante.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 0, resolucao: 1 },
            response:
              'O N2 encontra 3 chaves históricas ligadas ao patrimônio e devolve o chamado pedindo o ID de 8 dígitos e a confirmação de identidade.',
            coaching:
              'Um equipamento pode ter múltiplas chaves registradas; sem os 8 primeiros dígitos do ID e validação do titular, o desbloqueio trava ou fere segurança.',
          },
          {
            label:
              'Anotar os 8 primeiros caracteres do ID da chave de recuperação (7F3A91C4), o hostname/patrimônio (NB-ENG-042) e validar a identidade do Gustavo pelo canal oficial antes de consultar/solicitar a chave no Intune/Entra ID/AD.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'Com o ID 7F3A91C4 e a identidade confirmada, a chave exata de 48 dígitos é localizada de primeira no cofre corporativo (Intune/Entra ID).',
            evidence:
              'Consulta autorizada Intune/Entra ID:\n  Dispositivo: NB-ENG-042 | Key ID: 7F3A91C4... -> Chave localizada.',
            coaching:
              'Coletar o ID de 8 dígitos + patrimônio + validação de identidade é o padrão corporativo seguro para recuperação BitLocker.',
          },
        ],
      },
      {
        id: 'bit-3',
        stage: '3 · Intervenção segura',
        situation:
          'A chave de 48 dígitos correspondente ao ID 7F3A91C4 foi obtida no portal autorizado. Como entregá-la ao Gustavo para desbloquear o notebook sem violar segurança?',
        visual: 'hw-safety-dock',
        choices: [
          {
            label:
              'Conduzir o desbloqueio pelo canal síncrono/homologado (chamada de voz/vídeo ou presencial), ditar os blocos de 6 dígitos confirmando o ID 7F3A91C4 e jamais colar os 48 dígitos no texto do chamado.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Gustavo digita os 8 blocos de 6 dígitos com calma, pressiona Enter e o Windows inicia imediatamente exibindo a tela de login normalmente.',
            evidence: 'BitLocker: chave aceita | Boot do Windows concluído em NB-ENG-042.',
            coaching:
              'A chave de recuperação dá acesso total ao disco inteiro — tratá-la como segredo crítico e nunca gravá-la em chamados é obrigatório.',
          },
          {
            label:
              'Colar os 48 dígitos inteiros nos comentários públicos do chamado e mandar uma cópia por WhatsApp pessoal para ele guardar.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'A chave de descriptografia do notebook corporativo fica exposta permanentemente no histórico do chamado e em aplicativo pessoal.',
            coaching:
              'Nunca registre chaves BitLocker em chamados, e-mails comuns ou mensageiros pessoais.',
          },
          {
            label:
              'Repassar uma chave qualquer do cadastro do Gustavo sem conferir se o ID 7F3A91C4 corresponde à tela atual.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'A chave é rejeitada duas vezes, aumentando o nervosismo do usuário até você conferir o ID correto.',
            coaching:
              'Confira sempre os 8 primeiros caracteres do Key ID antes de ditar a chave.',
          },
        ],
      },
      {
        id: 'bit-4',
        stage: '4 · Reteste e encerramento',
        situation:
          'O Windows abriu com todos os projetos CAD intactos! Como evitar que a tela azul volte amanhã e encerrar corretamente o registro?',
        visual: 'win-winre',
        choices: [
          {
            label:
              'Encerrar o chamado assim que a Área de Trabalho aparecer, sem testar uma reinicialização nem confirmar a sincronização dos projetos.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'No dia seguinte ao ligar o notebook, o BitLocker volta a pedir os 48 dígitos porque o protetor TPM precisava ser ressincronizado.',
            coaching:
              'Após desbloqueio por update de BIOS, faça sempre um teste de reinicialização controlada para confirmar se o TPM selou novamente.',
          },
          {
            label:
              'Orientar o envio/backup imediato dos projetos CAD, realizar uma reinicialização de teste (acionando N2 para suspender/retomar o BitLocker se voltar a pedir chave) e documentar no chamado apenas a causa (update de BIOS/dock) e o ID 7F3A91C4 — nunca os 48 dígitos.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Projetos sincronizados, reinício de teste passou direto sem nova tela azul e o chamado foi fechado com trilha segura (e aviso ao N2 sobre rotação da chave se a política exigir).',
            coaching:
              'Fechamento impecável: dados protegidos, boot estável confirmado, zero exposição de segredo e causa raiz registrada.',
          },
          {
            label:
              'Desativar definitivamente a criptografia BitLocker do disco C: para nunca mais incomodar o engenheiro em futuras atualizações.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Um notebook com projetos industriais sigilosos passa a trafegar sem criptografia de disco — violação severa de segurança corporativa.',
            coaching:
              'Jamais desative BitLocker em equipamentos corporativos. Se precisar atualizar BIOS no futuro, o processo autorizado suspende temporariamente o protetor por 1 reinício.',
          },
        ],
      },
    ],
    takeaways: [
      'Diante da tela BitLocker, nunca formate: remova primeiro dock e periféricos USB e faça um reinício de teste.',
      'Colete sempre os 8 primeiros dígitos do ID da chave de recuperação, o patrimônio/hostname e valide a identidade do solicitante.',
      'Nunca grave a chave de 48 dígitos em chamados ou chats comuns, e sempre teste um reinício após o desbloqueio.',
    ],
  },

  // =========================================================================
  // 10. AVANÇADO — Conta corporativa bloqueando em loop após troca de senha
  // =========================================================================
  {
    id: 'sim-seg-conta-bloqueio',
    title: 'Conta corporativa bloqueando em loop após troca de senha',
    level: 'Avançado',
    sector: 'Controladoria',
    requester: 'Eduardo Santana (Gerente de Controladoria)',
    channel: 'Remoto',
    summary:
      'Conta no Active Directory bloqueia a cada 15 minutos após troca de senha. Rastreie credencial em cache, celular e sessão RDP presa antes de desbloquear no escuro.',
    briefing:
      'Chamado #5028 — Eduardo alterou a senha de domínio hoje às 8h30. Desde então, a conta bloqueia repetidamente mesmo quando ele nem está digitando nada. A equipe anterior desbloqueou 3 vezes sem investigar a origem e o bloqueio voltou em menos de 15 minutos.',
    relatedFlowId: 'cofre',
    steps: [
      {
        id: 'seg-bloq-1',
        stage: '1 · Abertura e triagem',
        situation:
          'Eduardo está irritado porque acabou de ser derrubado do sistema pela quarta vez na manhã. Como abordar o caso de forma diferente dos atendimentos anteriores?',
        evidence:
          'Histórico: 3 desbloqueios no AD hoje entre 08h45 e 09h40; bloqueio recorrente a cada ~15 min.',
        visual: 'win-credman',
        choices: [
          {
            label:
              'Parar o ciclo de desbloqueio no escuro: mapear com o Eduardo todos os lugares onde a conta é usada (celular com e-mail/Wi-Fi, outro PC, sessões RDP abertas, unidades mapeadas e Gerenciador de Credenciais) e solicitar ao N2/AD o evento 4740 com a origem do bloqueio.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'Em 2 minutos Eduardo lembra que ontem fechou uma sessão RDP no servidor SRV-BI02 clicando só no "X" e que ainda não atualizou o e-mail/Wi-Fi corporativo no celular.',
            evidence:
              'Inventário de sessões: NB-CTRL-09 (Gerenciador de Credenciais) + smartphone corporativo + sessão RDP desconectada em SRV-BI02.',
            coaching:
              'Desbloquear sem eliminar o emissor de tentativas inválidas apenas repete o loop. Mapear dispositivos/sessões + consultar Evento 4740 encontra a fonte real.',
          },
          {
            label:
              'Desbloquear a conta pela quarta vez imediatamente e sugerir uma senha mais fácil para ele não errar.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'Dez minutos depois a conta bloqueia novamente porque o problema não é erro de digitação do Eduardo, e sim um dispositivo ou sessão tentando autenticar com a senha antiga.',
            coaching:
              'Desbloquear no escuro trata o sintoma por minutos e nunca encerra um loop de bloqueio.',
          },
          {
            label:
              'Pedir a senha nova do Eduardo para você logar no servidor e nos aplicativos dele até descobrir onde trava.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Além de violar gravemente a política de credenciais pessoais, testar logins manuais não identifica processos em segundo plano presos em outros hosts.',
            coaching:
              'Nunca peça a senha do usuário em nenhuma hipótese — use diagnóstico de eventos (ID 4740) e verificação assistida.',
          },
        ],
      },
      {
        id: 'seg-bloq-2',
        stage: '2 · Coleta de evidências',
        situation:
          'O N2 retorna o log de segurança do Controlador de Domínio (Evento 4740) enquanto você inspeciona o notebook NB-CTRL-09 do Eduardo.',
        evidence:
          'Log AD — Event ID 4740 (Conta bloqueada):\n  Conta: eduardo.santana\n  Caller Computer Name: SRV-BI02 (09h38) e NB-CTRL-09 (09h24)\n\nNB-CTRL-09 › Gerenciador de Credenciais:\n  3 entradas antigas de servidores/pastas + Wi-Fi corporativo antigo no celular.',
        visual: 'win-rdp',
        choices: [
          {
            label:
              'Solicitar ao N2 que desative a política de bloqueio por tentativas inválidas no Active Directory para a conta do gerente.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Desativar proteção contra força bruta em uma conta de diretoria/gerência abre uma brecha severa de segurança corporativa.',
            coaching:
              'Jamais peça exceção para enfraquecer controles de segurança do AD como atalho de suporte.',
          },
          {
            label:
              'Tratar todas as origens identificadas em conjunto: remover as credenciais vencidas no Gerenciador de Credenciais do NB-CTRL-09, desconectar/atualizar o Wi-Fi e e-mail no smartphone e acionar o logoff da sessão RDP desconectada em SRV-BI02 (confirmando com o Eduardo se há trabalho aberto lá).',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'Eduardo confirma que já salvou o relatório de BI ontem; o N2 encerra a sessão desconectada em SRV-BI02, você remove as 3 entradas antigas no CredMan e o celular é atualizado para a nova senha.',
            evidence:
              'Ações aplicadas:\n  1. Sessão RDP desconectada em SRV-BI02 -> Logoff concluído\n  2. CredMan NB-CTRL-09 -> 3 credenciais vencidas removidas\n  3. Smartphone -> Wi-Fi/e-mail atualizados',
            coaching:
              'Atacar todas as fontes antes do desbloqueio é o que realmente quebra o ciclo de bloqueio recorrente.',
          },
          {
            label:
              'Limpar apenas o cache do navegador no NB-CTRL-09 sem tocar na sessão RDP de SRV-BI02 nem no celular.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 0 },
            response:
              'A sessão desconectada em SRV-BI02 e o celular continuam disparando autenticação com a senha antiga e trancam a conta outra vez.',
            coaching:
              'Se o Evento 4740 já apontou SRV-BI02 e NB-CTRL-09, limpar só o navegador ignora as fontes comprovadas.',
          },
        ],
      },
      {
        id: 'seg-bloq-3',
        stage: '3 · Intervenção segura',
        situation:
          'Todas as fontes identificadas (SRV-BI02, Gerenciador de Credenciais do notebook e celular) foram limpas/atualizadas. Como executar o retorno à operação?',
        visual: 'win-credman',
        choices: [
          {
            label:
              'Desbloquear primeiro a conta e deixar para o Eduardo atualizar o celular só no fim do expediente.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'O aplicativo de e-mail em segundo plano no celular faz novas tentativas em poucos minutos e bloqueia a conta outra vez.',
            coaching:
              'Dispositivos móveis em sincronização automática são um dos maiores causadores de rebloqueio imediato.',
          },
          {
            label:
              'Criar uma conta temporária extra no AD com permissão de administrador local para o Eduardo usar enquanto a conta oficial bloqueia.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você cria uma conta paralela sem governança, eleva privilégio indevidamente e ainda não resolve o bloqueio da conta titular.',
            coaching:
              'Contas paralelas ou privilégios elevados provisórios violam governança de identidade (IAM).',
          },
          {
            label:
              'Realizar o desbloqueio controlado da conta somente após confirmar todas as fontes limpas, pedir ao Eduardo para autenticar uma única vez com a nova senha no notebook e monitorar estabilidade por 20 minutos.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Eduardo entra no Windows, Outlook e pasta de rede sem nenhum pop-up repetido; após 20 minutos o contador de tentativas inválidas no AD permanece zerado.',
            evidence: 'Monitoramento AD (20 min): badPwdCount = 0 | LockoutStatus = Ativa.',
            coaching:
              'Desbloqueio controlado + janela de observação provam que a causa raiz foi eliminada.',
          },
        ],
      },
      {
        id: 'seg-bloq-4',
        stage: '4 · Reteste e encerramento',
        situation:
          'A conta está estável há 25 minutos e Eduardo voltou às entregas da Controladoria. Como encerrar com valor preventivo?',
        visual: 'win-eventvwr',
        choices: [
          {
            label:
              'Validar Windows, Outlook, celular e acesso ao BI com Eduardo, orientá-lo a sempre clicar em "Sair / Logoff" em sessões RDP (nunca só fechar no "X") após trocar senha e documentar as origens (SRV-BI02, CredMan, celular) no chamado.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Eduardo agradece a explicação clara sobre sessões RDP desconectadas e o chamado vira referência de diagnóstico para toda a equipe de suporte.',
            coaching:
              'Educar o usuário sobre logoff em RDP e celular após troca de senha evita que o incidente volte no próximo ciclo de 90 dias.',
          },
          {
            label:
              'Salvar a senha do Eduardo no atalho RDP (mstsc) de um computador compartilhado do setor para "facilitar os próximos acessos".',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Qualquer pessoa que sentar na estação compartilhada poderá abrir a sessão do Gerente de Controladoria em SRV-BI02 sem digitar senha.',
            coaching:
              'Nunca salve credenciais em equipamentos compartilhados nem no cliente RDP.',
          },
          {
            label:
              'Fechar o chamado no primeiro segundo em que o login funcionou sem aguardar monitoramento nem registrar quais fontes causaram o bloqueio.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'Se houvesse uma quarta fonte escondida (como uma tarefa agendada), a conta bloquearia 10 minutos depois gerando reabertura.',
            coaching:
              'Em bloqueios em loop, validar uma janela de 15–20 minutos e registrar as origens evita reaberturas em cascata.',
          },
        ],
      },
    ],
    takeaways: [
      'Nunca fique desbloqueando conta no escuro: consulte o Evento 4740 (Caller Computer Name) e inventarie todas as sessões ativas do usuário.',
      'Os três maiores vilões após troca de senha são: Gerenciador de Credenciais do Windows, sessões RDP fechadas só no "X" e celular (Wi-Fi/e-mail).',
      'Desbloqueie somente após limpar todas as origens e monitore a estabilidade antes de encerrar o chamado.',
    ],
  },

  // =========================================================================
  // 11. AVANÇADO — Perfil Temporário (C:\Users\TEMP) e pânico por arquivos
  // =========================================================================
  {
    id: 'sim-fin-perfil-temp',
    title: 'Perfil Temporário (C:\\Users\\TEMP) e pânico por perda de arquivos',
    level: 'Avançado',
    sector: 'Contabilidade',
    requester: 'Sérgio Almeida (Contador Sênior)',
    channel: 'Presencial',
    summary:
      'Windows abriu sessão temporária zerada e usuário acha que perdeu o balancete fiscal. Proteja dados fora do TEMP, valide C:\\Users\\usuario e escale sem risco.',
    briefing:
      'Chamado #5047 — Após uma oscilação de energia no andar, Sérgio ligou o desktop CONT-PC08 e encontrou a Área de Trabalho vazia com aviso rápido "Não podemos entrar na sua conta". Ele está em pânico achando que perdeu o balancete fiscal.',
    relatedFlowId: 'perfiltemp',
    steps: [
      {
        id: 'temp-1',
        stage: '1 · Abertura e triagem',
        situation:
          'Sérgio diz trêmulo: "Meus ícones e pastas sumiram todos! Só deu tempo de baixar uma guia fiscal agora há pouco nos Downloads antes de ver que estava tudo vazio!" Qual é sua ação imediata?',
        visual: 'win-temp-profile',
        choices: [
          {
            label:
              'Confirmar que os arquivos foram apagados pela queda de energia e já iniciar a formatação do desktop para não perder tempo.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você destruiria a pasta original C:\\Users\\sergio.almeida que ainda estava intacta no disco — catástrofe total de perda de dados!',
            coaching:
              'Em Perfil Temporário, os arquivos originais quase sempre continuam intactos em C:\\Users\\<usuario>. Jamais formate sem verificar.',
          },
          {
            label:
              'Reiniciar o computador imediatamente sem perguntar se ele criou ou baixou algo novo nesta sessão temporária.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 0, resolucao: 1 },
            response:
              'Ao reiniciar sem salvar a guia fiscal baixada há pouco em C:\\Users\\TEMP\\Downloads, o Windows descarta a pasta temporária e o arquivo recém-baixado se perde.',
            coaching:
              'Tudo o que for salvo dentro de C:\\Users\\TEMP pode ser descartado no logoff/reinício. Preserve arquivos novos antes de sair da sessão!',
          },
          {
            label:
              'Acalmar o Sérgio, orientar a NÃO salvar nada na Área de Trabalho atual nem reiniciar ainda, e executar echo %USERPROFILE% no Prompt para confirmar o uso de C:\\Users\\TEMP.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 1 },
            response:
              'O Prompt retorna C:\\Users\\TEMP. Você explica com clareza ao Sérgio que o Windows abriu uma sessão provisória e que agora vamos conferir a pasta original e proteger a guia recém-baixada.',
            evidence: 'C:\\> echo %USERPROFILE%\nC:\\Users\\TEMP',
            coaching:
              'Conter o pânico e confirmar %USERPROFILE% antes de reiniciar evita perda de arquivos recém-criados e protege o perfil original.',
          },
        ],
      },
      {
        id: 'temp-2',
        stage: '2 · Coleta de evidências',
        situation:
          'Confirmado que a sessão atual é C:\\Users\\TEMP. Onde estão os arquivos antigos e o que fazer com a guia fiscal baixada há 5 minutos?',
        visual: 'win-explorer',
        choices: [
          {
            label:
              'Abrir o Explorador em C:\\Users\\sergio.almeida junto com o Sérgio para confirmar que Desktop/Documentos estão preservados e copiar primeiro a guia recém-baixada de C:\\Users\\TEMP\\Downloads para um destino corporativo autorizado fora do TEMP (OneDrive Web ou rede do setor).',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'Alívio imediato: toda a pasta do balancete está intacta em C:\\Users\\sergio.almeida\\Documents, e a guia nova foi salva com segurança na pasta de rede da Contabilidade fora do TEMP.',
            evidence:
              'C:\\Users\\sergio.almeida\\Documents -> Balancete_2026_Q4.xlsx (intacto)\nGuia_Fiscal_Lote.pdf copiada de C:\\Users\\TEMP\\Downloads -> \\\\SRV-ARQ01\\Contabilidade\\Guias',
            coaching:
              'Você provou a integridade dos dados antigos e resgatou o único arquivo que corria risco real de sumir no logoff.',
          },
          {
            label:
              'Mover a pasta inteira C:\\Users\\sergio.almeida para dentro da Área de Trabalho atual (C:\\Users\\TEMP\\Desktop) para ele ver os ícones agora.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você acabou de colocar TODOS os dados originais do contador dentro da pasta TEMP, que o Windows apaga automaticamente ao encerrar a sessão!',
            coaching:
              'NUNCA mova nem copie arquivos importantes para dentro de C:\\Users\\TEMP — ela é temporária e descartável.',
          },
          {
            label:
              'Conferir apenas que C:\\Users\\sergio.almeida existe e mandar fazer logoff na hora, esquecendo a guia que estava em C:\\Users\\TEMP\\Downloads.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 1, resolucao: 0 },
            response:
              'Os arquivos antigos sobrevivem, mas a guia fiscal baixada na sessão temporária desaparece no logoff.',
            coaching:
              'Sempre audite Desktop, Documentos e Downloads do perfil TEMP antes de fazer logoff.',
          },
        ],
      },
      {
        id: 'temp-3',
        stage: '3 · Intervenção segura',
        situation:
          'Todos os dados novos estão fora do TEMP e o perfil original está localizado. Você testa um reinício controlado, mas o Windows volta novamente em C:\\Users\\TEMP. Qual é o caminho seguro agora?',
        evidence:
          'Após reinício: %USERPROFILE% ainda em C:\\Users\\TEMP\nDisco Local (C:): 1,8 GB livres\nVisualizador de Eventos (Aplicativo): User Profile Service ID 1511 / 1515',
        visual: 'win-eventvwr',
        choices: [
          {
            label:
              'Criar atalhos apontando para C:\\Users\\sergio.almeida no Desktop do TEMP e deixar o Sérgio trabalhando normalmente ali até a semana que vem.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'O contador continua sujeito a perder qualquer arquivo salvo em Downloads/Desktop e aplicativos como Outlook e certificados falham no perfil temporário.',
            coaching:
              'Perfil temporário não é ambiente de trabalho estável; precisa ser corrigido antes que o usuário salve mais dados nele.',
          },
          {
            label:
              'Coletar os eventos User Profile Service (IDs 1511/1515) e o alerta de Disco C: quase cheio (1,8 GB livres), NÃO apagar C:\\Users\\sergio.almeida e escalar ao N2 para reparo autorizado do perfil/Registro (ProfileList) após garantir backup.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'O N2 recebe o diagnóstico exato (falha de carga de perfil + disco C: sem espaço para montar o NTUSER.DAT) e atua com segurança preservando integralmente o perfil original.',
            coaching:
              'Saber parar no limite seguro de intervenção (sem mexer no Registro no escuro e sem deletar o perfil) protege os dados e acelera o N2.',
          },
          {
            label:
              'Abrir o regedit sem backup, deletar chaves na pasta ProfileList e renomear/apagar C:\\Users\\sergio.almeida para o Windows criar um perfil limpo.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Edição indevida do Registro sem autorização e exclusão do perfil original colocam em risco certificados digitais, assinaturas e arquivos fiscais locais.',
            coaching:
              'Alterações em ProfileList no Registro exigem backup validado, procedimento controlado e permissão N2.',
          },
        ],
      },
      {
        id: 'temp-4',
        stage: '4 · Reteste e encerramento',
        situation:
          'O chamado está pronto para transição limpa ao N2 enquanto Sérgio precisa finalizar a conferência do balancete hoje. Como encerrar sua etapa presencial?',
        visual: 'win-storage-clean',
        choices: [
          {
            label:
              'Garantir ao Sérgio acesso seguro e provisório ao balancete via destino corporativo autorizado (rede/OneDrive Web ou estação reserva) reforçando para NÃO salvar nada no TEMP, e escalar ao N2 com evidências completas (%USERPROFILE%, status de C:\\Users\\sergio.almeida, C: com 1,8 GB livres e eventos ID 1511/1515).',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'Sérgio continua a entrega sem risco de perda e o N2 libera espaço em C:, repara o perfil original e devolve a estação 100% íntegra no mesmo período.',
            evidence:
              'Pacote de escalonamento N2: CONT-PC08 | %USERPROFILE%=C:\\Users\\TEMP | C:\\Users\\sergio.almeida íntegro | Disco C: 1,8 GB livres | Event ID 1511/1515.',
            coaching:
              'Transição de livro-texto: continuidade segura para o usuário, zero perda de dados e pacote completo para o N2 resolver na primeira ação.',
          },
          {
            label:
              'Escalar ao N2 escrevendo apenas "Usuário perdeu os ícones da tela, favor verificar".',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'O N2 perde tempo refazendo toda a triagem e pode até solicitar novo acesso sem saber que o disco C: está com 1,8 GB livres.',
            coaching:
              'Escalonamento sem evidências joga fora toda a investigação já feita e atrasa o SLA.',
          },
          {
            label:
              'Dizer ao Sérgio para continuar salvando o balancete na Área de Trabalho atual mesmo no perfil TEMP porque "o N2 recupera depois".',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Quando o N2 reinicia a máquina para reparar o perfil, todo o trabalho salvo no TEMP é apagado automaticamente pelo Windows.',
            coaching:
              'Nunca deixe o usuário trabalhar salvando arquivos dentro de um perfil temporário.',
          },
        ],
      },
    ],
    takeaways: [
      'Confirme sempre com echo %USERPROFILE%: em C:\\Users\\TEMP, os arquivos antigos geralmente estão intactos em C:\\Users\\<usuario>.',
      'Antes de fazer logoff ou reiniciar, resgate para fora do TEMP qualquer arquivo recém-criado ou baixado na sessão provisória.',
      'Nunca mova dados para dentro do TEMP nem apague o perfil original ou chaves do ProfileList sem backup e procedimento N2 autorizado.',
    ],
  },

  // =========================================================================
  // 12. AVANÇADO — Remoto instável e DNS interno falhando só para intranet
  // =========================================================================
  {
    id: 'sim-remoto-dns-intranet',
    title: 'Remoto instável e DNS interno falhando apenas para a intranet',
    level: 'Avançado',
    sector: 'TI / Campo',
    requester: 'Larissa Monteiro (Analista de Filial — Unidade Sul)',
    channel: 'Remoto',
    summary:
      'Sites externos abrem normal, mas a intranet dá erro de DNS durante atendimento remoto instável. Preserve canal alternativo, diagnostique com nslookup/ipconfig e escale completo.',
    briefing:
      'Chamado #5069 — Larissa está na Filial Sul (link remoto oscilando). Portais externos abrem normalmente, mas todos os endereços internos (intranet.empresa.local, erp.empresa.local) exibem DNS_PROBE_FINISHED_NXDOMAIN. Você está conectado na estação dela por ferramenta de acesso remoto.',
    relatedFlowId: 'dns',
    steps: [
      {
        id: 'rem-dns-1',
        stage: '1 · Abertura e triagem',
        situation:
          'A sessão remota está aberta com leve latência. Antes de executar qualquer comando de rede no computador da Larissa, qual precaução e abordagem inicial você adota?',
        evidence:
          'Navegação externa (https://www.exemplo.org): OK\nIntranet (https://intranet.empresa.local): DNS_PROBE_FINISHED_NXDOMAIN',
        visual: 'win-network',
        choices: [
          {
            label:
              'Rodar ipconfig /flushdns direto e já deixar engatilhado um netsh winsock reset sem combinar outro canal de contato.',
            quality: 'partial',
            points: { triagem: 1, seguranca: 0, resolucao: 0 },
            response:
              'Sem canal alternativo combinado, qualquer comando que reinicie o adaptador ou a pilha deixará você sem contato com a usuária na filial.',
            coaching:
              'Em suporte remoto de rede, nunca execute comandos que possam interromper conectividade sem canal paralelo ativo e diagnóstico prévio.',
          },
          {
            label:
              'Executar ipconfig /release seguido de netsh int ip reset imediatamente na sessão remota para "renovar toda a rede".',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Assim que ipconfig /release roda, a sessão remota cai na hora! Você perdeu o controle da máquina na Filial Sul sem ter coletado uma única evidência.',
            coaching:
              'Jamais rode ipconfig /release ou desative o adaptador de rede durante uma sessão remota sem orientação/canal local seguro.',
          },
          {
            label:
              'Garantir primeiro um canal alternativo ativo com a Larissa (telefone/ramal corporativo) e começar estritamente com comandos de leitura não destrutivos (ipconfig /all e nslookup).',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 1 },
            response:
              'Com a Larissa na linha de voz e sem derrubar a sessão remota, você obtém rapidamente a fotografia exata dos servidores DNS e do DHCP.',
            coaching:
              'Regra de ouro em atendimento remoto de rede: proteja a comunicação primeiro e comece sempre por comandos somente leitura.',
          },
        ],
      },
      {
        id: 'rem-dns-2',
        stage: '2 · Coleta de evidências',
        situation:
          'Você roda ipconfig /all e testa nslookup tanto no DNS padrão quanto consultando diretamente o DNS interno da matriz (10.30.0.10). Veja o resultado:',
        evidence:
          'ipconfig /all (Ethernet Filial Sul):\n  DHCP Habilitado: Sim | Servidor DHCP: 10.30.20.1\n  IPv4: 10.30.20.48 | Gateway: 10.30.20.1\n  Servidores DNS: 8.8.8.8, 1.1.1.1 (sem DNS interno!)\n\nnslookup intranet.empresa.local\n  Servidor: dns.google (8.8.8.8) -> Não é possível encontrar intranet.empresa.local: Non-existent domain\n\nnslookup intranet.empresa.local 10.30.0.10\n  Servidor: dc-matriz01.empresa.local (10.30.0.10)\n  Nome: intranet.empresa.local | Address: 10.30.4.25',
        visual: 'cmd-nslookup',
        choices: [
          {
            label:
              'Registrar a prova técnica completa: o DNS interno 10.30.0.10 está online e resolve intranet.empresa.local para 10.30.4.25, porém o DHCP local (10.30.20.1) está entregando apenas DNS públicos (8.8.8.8 / 1.1.1.1); checar imediatamente se colegas da Filial Sul têm o mesmo sintoma.',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'Larissa pergunta aos dois colegas ao lado: ambos também estão recebendo 8.8.8.8 do DHCP 10.30.20.1 e não abrem nenhum site .empresa.local! É uma falha de escopo DHCP/DNS da filial inteira.',
            coaching:
              'Testar nslookup <nome> <DNS_interno> é um diagnóstico de alto nível: provou que o DNS interno funciona e apontou a falha exata na entrega de DNS via DHCP.',
          },
          {
            label:
              'Ver o erro NXDOMAIN no primeiro nslookup e abrir chamado urgente dizendo que "o servidor da intranet caiu".',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'A equipe de Aplicações perde tempo checando um servidor web que está 100% online enquanto o problema real é o DNS entregue pelo DHCP da filial.',
            coaching:
              'Leia sempre qual servidor DNS respondeu no primeiro bloco do nslookup: DNS público (8.8.8.8) não conhece domínios internos .local.',
          },
          {
            label:
              'Editar o arquivo C:\\Windows\\System32\\drivers\\etc\\hosts na máquina da Larissa inserindo IPs internos fixos manualmente.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você cria um remendo local frágil que quebra assim que um IP mudar, não resolve para o restante da Filial Sul e dificulta diagnósticos futuros.',
            coaching:
              'Alterar arquivo hosts para mascarar falha de DHCP/DNS corporativo é uma gambiarra perigosa e fora de padrão.',
          },
        ],
      },
      {
        id: 'rem-dns-3',
        stage: '3 · Intervenção segura',
        situation:
          'Confirmado impacto coletivo na Filial Sul: o DHCP 10.30.20.1 passou a entregar DNS públicos 8.8.8.8 / 1.1.1.1 após uma manutenção local de roteador. Como agir sem derrubar seu acesso nem improvisar?',
        visual: 'cmd-ipconfig',
        choices: [
          {
            label:
              'Desabilitar e reabilitar o adaptador Ethernet remotamente e fixar DNS manual só no notebook da Larissa sem autorização de Redes.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 0 },
            response:
              'Você derruba sua própria sessão remota ao desabilitar o adaptador, quebra o padrão DHCP do notebook e deixa todos os demais colaboradores da Filial Sul parados.',
            coaching:
              'Nunca desabilite adaptador de rede em acesso remoto nem aplique contorno manual permanente em incidente coletivo de infraestrutura.',
          },
          {
            label:
              'Validar com Test-NetConnection -ComputerName 10.30.4.25 -Port 443 que o serviço da intranet responde, manter a sessão estável sem mexer no adaptador e escalar prioritariamente para Redes/Infraestrutura com pacote completo (DHCP 10.30.20.1, DNS recebidos, saída dos dois nslookup e escopo coletivo na Filial Sul).',
            quality: 'best',
            points: { triagem: 2, seguranca: 2, resolucao: 2 },
            response:
              'TcpTestSucceeded : True na porta 443! Com o pacote completo em mãos, a equipe de Redes identifica em 5 minutos a opção 006 do DHCP 10.30.20.1 alterada e restaura os DNS internos 10.30.0.10 / 10.30.0.11.',
            evidence:
              'Test-NetConnection 10.30.4.25 -Port 443 -> TcpTestSucceeded : True\nRedes: escopo DHCP 10.30.20.1 corrigido (DNS 10.30.0.10 / 10.30.0.11; sufixo empresa.local).',
            coaching:
              'Escalonamento cirúrgico: você não derrubou o canal remoto, provou que o servidor web está ativo e entregou a causa raiz exata para Redes corrigir para toda a filial.',
          },
          {
            label:
              'Rodar ipconfig /flushdns várias vezes e limpar todo o cache e cookies do navegador da Larissa.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 0 },
            response:
              'Enquanto o DHCP continuar entregando 8.8.8.8, limpar cache local não faz o DNS público conhecer intranet.empresa.local.',
            coaching:
              'Limpar cache DNS só faz efeito depois que o servidor DNS correto estiver configurado e acessível.',
          },
        ],
      },
      {
        id: 'rem-dns-4',
        stage: '4 · Reteste e encerramento',
        situation:
          'A equipe de Redes confirmou a correção no DHCP 10.30.20.1. A estação da Larissa ainda guarda a concessão antiga com DNS 8.8.8.8. Como conduzir a renovação segura e o encerramento?',
        visual: 'cmd-ipconfig-renew',
        choices: [
          {
            label:
              'Encerrar o chamado assim que a equipe de Redes respondeu "Corrigido", sem validar na estação da Larissa.',
            quality: 'partial',
            points: { triagem: 0, seguranca: 1, resolucao: 1 },
            response:
              'A estação da Larissa só renovaria o lease DHCP horas depois, mantendo ela parada mesmo após a correção de Redes.',
            coaching:
              'Nunca encerre chamado escalado sem validar o retorno real na ponta com o usuário.',
          },
          {
            label:
              'Avisar Larissa pelo telefone sobre breve pausa na sessão remota, orientar ipconfig /renew (sem /release isolado) e ipconfig /flushdns, confirmar no ipconfig /all os DNS 10.30.0.10/10.30.0.11 e validar nslookup + abertura da intranet e do ERP com a usuária.',
            quality: 'best',
            points: { triagem: 1, seguranca: 2, resolucao: 2 },
            response:
              'A concessão renova em 3 segundos sem perder o atendimento, nslookup intranet.empresa.local responde via 10.30.0.10 e tanto a Larissa quanto os colegas da Filial Sul voltam a abrir intranet e ERP normalmente.',
            evidence:
              'ipconfig /all -> DNS: 10.30.0.10, 10.30.0.11 | Sufixo: empresa.local\nnslookup intranet.empresa.local -> 10.30.4.25 (OK)\nAcesso intranet + ERP validado com a usuária.',
            coaching:
              'Fechamento exemplar de suporte avançado: comunicação prévia de risco remoto, renovação controlada e validação ponta a ponta.',
          },
          {
            label:
              'Fixar manualmente os DNS 10.30.0.10 e 10.30.0.11 no adaptador do notebook da Larissa para nunca mais depender do DHCP.',
            quality: 'risky',
            points: { triagem: 0, seguranca: 0, resolucao: 1 },
            response:
              'Quando a Larissa viajar ou conectar o notebook no Wi-Fi de casa/hotel sem VPN, nenhum site público resolverá porque o IP interno 10.30.0.10 não existe fora da rede corporativa.',
            coaching:
              'Mantenha notebooks corporativos obtendo DNS automaticamente via DHCP/VPN para não quebrar mobilidade externa.',
          },
        ],
      },
    ],
    takeaways: [
      'Em atendimento remoto com rede instável, garanta canal alternativo (telefone) e nunca rode ipconfig /release ou desative adaptador às cegas.',
      'Compare nslookup <nome> padrão com nslookup <nome> <DNS_interno>: se só o segundo resolve, a estação está consultando o servidor DNS errado.',
      'Quando vários postos de uma filial recebem DNS incorreto do mesmo DHCP, escale para Redes com pacote completo e valide a renovação na ponta após a correção.',
    ],
  },
]
