import type { QuestionLearningEntry } from './types'

export const learningBatch4: Record<string, QuestionLearningEntry> = {
  'touchpad.start': {
    learn: {
      purpose:
        'Verificar se o touchpad foi apenas desativado pelo atalho de teclado (Fn ou canto do pad) ou pelas Configurações do Windows antes de investigar driver ou hardware.',
      eliminates:
        'Quando o cursor volta ao destravar o atalho ou ativar a chave do Windows, elimina erro de driver I2C/HID e defeito físico; quando segue parado mesmo ativado, descarta bloqueio acidental.',
      riskIfSkipped:
        'Reinstalar drivers, reiniciar a máquina ou abrir chamado de hardware para um touchpad que estava apenas bloqueado pela tecla Fn ou desativado automaticamente ao plugar um mouse USB.',
      beginnerTip:
        'Sem o cursor funcionando, navegue pelo teclado usando Windows + I, Tab, setas e Barra de Espaço — ou plugue um mouse USB para conferir se a opção de manter o touchpad ligado com mouse está marcada.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Touchpad destravado e respondendo',
        output:
          'Fn + F6 (ícone de touchpad) acionado → aviso na tela: “Touchpad ativado”\nWin + I › Bluetooth e dispositivos › Touchpad: [Ativado]\n[✓] Deixar o touchpad ligado quando um mouse estiver conectado',
        cue: 'Cursor, cliques e rolagem com dois dedos voltam a responder, confirmando que a parada era apenas um bloqueio acidental ou desativação automática ao usar mouse externo.',
      },
      abnormal: {
        label: 'Ativado nas Configurações, mas sem resposta',
        output:
          'Win + I › Bluetooth e dispositivos › Touchpad: [Ativado]\nAtalho Fn alternado → cursor permanece imóvel no touchpad\nMouse USB externo conectado → movimenta o cursor normalmente',
        cue: 'Mesmo ativado no Windows e após testar o atalho físico, o pad não reage, indicando a necessidade de checar o controlador I2C/HID no Gerenciador de Dispositivos.',
      },
      tip: 'Em vários notebooks HP e ThinkPad existe um pontinho ou LED minúsculo no canto superior esquerdo do próprio touchpad: dois toques rápidos nele bloqueiam e desbloqueiam o pad.',
    },
  },
  'touchpad.driver': {
    learn: {
      purpose:
        'Inspecionar no Gerenciador de Dispositivos (devmgmt.msc) se o controlador I2C/HID do touchpad está desabilitado, com código de erro de driver ou se desapareceu do sistema.',
      eliminates:
        'Separar um driver I2C/HID travado ou desabilitado (corrigível em minutos no Windows) de um touchpad sem alerta ou ausente da lista, que aponta para reinício completo, BIOS ou falha física.',
      riskIfSkipped:
        'Enviar o notebook para troca de peça quando bastava reabilitar ou atualizar o Dispositivo I2C HID, ou insistir em reinstalar driver quando o cabo flat interno desconectou.',
      beginnerTip:
        'Expanda “Dispositivos de Interface Humana” (HID) além de “Mouses e outros dispositivos apontadores” — nos notebooks modernos o touchpad quase sempre aparece ali como Dispositivo I2C HID.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Listado sem alerta ou ausente da lista',
        output:
          'devmgmt.msc › Dispositivos de Interface Humana\n  Touchpad compatível com HID (sem alerta)\n  (ou o touchpad não consta em nenhuma categoria)',
        cue: 'Sem erro visível de driver (ou com o sensor ausente do barramento), o atendimento deixa o reparo rápido de driver e segue para reinício completo, teste fora do Windows ou análise física.',
      },
      abnormal: {
        label: 'Desabilitado ou com triângulo amarelo',
        output:
          'devmgmt.msc › Dispositivos de Interface Humana\n  ↓ Touchpad compatível com HID (desabilitado)\n  ⚠ Dispositivo I2C HID (triângulo amarelo — Código 10)',
        cue: 'A seta para baixo ou o triângulo amarelo confirma falha ou desabilitação do driver I2C/HID, permitindo reabilitar, atualizar o driver ou reiniciar o controlador no Windows.',
      },
      tip: 'Antes de encerrar a checagem física, passe a mão de leve sobre o touchpad: se ele estiver duro ou levantado para fora da carcaça, interrompa e avalie risco de bateria estufada por baixo.',
    },
  },
  'tecladonote.start': {
    learn: {
      purpose:
        'Conferir no Bloco de Notas se as teclas da metade direita (U, I, O, J, K, L e M) estão digitando números por causa do modo NumLock embutido em notebooks compactos.',
      eliminates:
        'Quando essas letras viram 4, 5, 6, 1, 2, 3 e 0, elimina defeito físico no teclado e problema de idioma; quando as letras saem normais e outras teclas falham, descarta o NumLock.',
      riskIfSkipped:
        'Solicitar substituição do teclado interno ou emprestar teclado USB à toa quando o problema se resolve desligando uma única tecla (NumLock / Fn + NumLock).',
      beginnerTip:
        'Peça ao usuário para digitar “julio” ou “olho” no Bloco de Notas: são palavras curtas que concentram exatamente as teclas afetadas pelo bloco numérico embutido e revelam o sintoma na hora.',
    },
    example: {
      normal: {
        label: 'Letras normais, mas outras teclas falham',
        output:
          'Bloco de Notas (Win + R › notepad):\nUsuário digita “julio” → sai “julio”\nMas teclas E, D e C não respondem ou a letra “a” repete “aaaaaa”',
        cue: 'O bloco direito continua digitando letras corretamente, descartando NumLock embutido e direcionando para o teste comparativo com teclado USB externo.',
      },
      abnormal: {
        label: 'Letras do bloco direito saem como números',
        output:
          'Bloco de Notas (Win + R › notepad):\nUsuário digita “julio” → sai “14356”\nUsuário digita “olho” → sai “63h6”',
        cue: 'A substituição fixa de U/I/O/J/K/L/M por 4/5/6/1/2/3/0 confirma NumLock embutido ligado, bastando desativá-lo pelo atalho do teclado ou pelo Teclado Virtual (osk).',
      },
      tip: 'Repare se existem numerais pequenos impressos no canto das teclas U, I, O, J, K, L e M — essa legenda indica justamente o teclado numérico integrado ativado pelo NumLock.',
    },
  },
  'tecladonote.externo': {
    learn: {
      purpose:
        'Usar um teclado USB externo comprovadamente bom no mesmo Windows para isolar se a falha pertence ao hardware do teclado interno ou às configurações do sistema operacional.',
      eliminates:
        'Se o teclado USB digita sem erro, elimina layout de idioma, Teclas de Filtro e travamento do Windows; se o USB repete exatamente o mesmo sintoma, elimina defeito físico no teclado do notebook.',
      riskIfSkipped:
        'Abrir chamado de troca de teclado quando o problema era apenas layout ENG no lugar de ABNT2 ou Teclas de Filtro ativas — ou mexer em idioma e drivers enquanto a membrana interna está danificada.',
      beginnerTip:
        'Plugue o teclado USB em uma porta direta do notebook (evitando hubs) e teste exatamente as mesmas teclas problemáticas no Bloco de Notas, sem nunca tentar arrancar teclas presas do notebook.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Teclado USB externo digita normalmente',
        output:
          'Bloco de Notas com teclado USB em porta nativa:\n“julio, atenção, ação 123” → todas as teclas funcionam\nTeclado interno do notebook → teclas E, D e C seguem sem resposta',
        cue: 'O funcionamento perfeito do teclado USB no mesmo sistema comprova que Windows e idioma estão corretos, isolando a falha física na membrana, nas teclas ou no cabo flat integrado.',
      },
      abnormal: {
        label: 'Teclado USB repete exatamente o mesmo erro',
        output:
          'Bloco de Notas com teclado USB em porta nativa:\nTecla “ç” digita “;” ou é preciso segurar cada tecla 1s para sair na tela\nSintoma idêntico nos dois teclados',
        cue: 'Reproduzir a mesma falha em um periférico saudável comprova origem no Windows — normalmente layout fora de ABNT2 (Windows + Espaço) ou Teclas de Filtro/Aderência ligadas.',
      },
      tip: 'Se uma tecla do teclado interno estiver fisicamente travada pressionada, ela pode interferir até na digitação do teclado USB; observe se o cursor dispara caracteres sozinho no Bloco de Notas.',
    },
  },
  'usbc.start': {
    learn: {
      purpose:
        'Confirmar se a porta USB-C utilizada suporta a função desejada (Power Delivery para carga ou Thunderbolt/DisplayPort Alt Mode para vídeo) e se fonte e cabo entregam potência compatível.',
      eliminates:
        'Descarta defeito na porta ou no notebook quando o usuário estava usando uma porta USB-C só de dados, um cabo simples de celular ou uma fonte de baixa potência.',
      riskIfSkipped:
        'Encaminhar notebook e carregador perfeitos para troca em bancada apenas porque o cabo estava ligado na porta USB-C errada ou em uma fonte de 20W de smartphone.',
      beginnerTip:
        'O formato físico do conector USB-C é idêntico para todas as funções; por isso, sempre procure o desenho ao lado da porta (raio, letra D ou ícone de tomada/bateria) e leia os Watts na etiqueta da fonte.',
    },
    example: {
      normal: {
        label: 'Porta, fonte e cabo compatíveis com a função',
        output:
          'Porta USB-C do notebook: marcada com ⚡ (Thunderbolt) ou D (DisplayPort)\nEtiqueta do carregador: 20V ⎓ 3,25A — 65W Power Delivery\nCabo USB-C homologado para energia/vídeo',
        cue: 'Os requisitos de porta, potência e cabo estão atendidos, eliminando incompatibilidade básica e liberando o teste cruzado para achar o componente com defeito.',
      },
      abnormal: {
        label: 'Porta só de dados ou fonte/cabo subdimensionados',
        output:
          'Porta usada: apenas símbolo USB comum (sem raio, D ou bateria)\nFonte conectada: carregador de celular 20W em notebook que exige 65W\nAdaptador HDMI ligado com cabo simples de carga de celular',
        cue: 'A porta ou o acessório não suporta carga de alta potência nem saída de vídeo, explicando o não reconhecimento sem indicar defeito de hardware.',
      },
      tip: 'Em alguns notebooks, apenas uma das portas USB-C aceita carregamento ou saída de vídeo; confira os dois lados do equipamento antes de concluir que ele não tem suporte.',
    },
  },
  'usbc.outro': {
    learn: {
      purpose:
        'Realizar teste cruzado do carregador, cabo ou adaptador em outra porta USB-C compatível ou em outro notebook para separar defeito do acessório de falha na porta do equipamento.',
      eliminates:
        'Se o acessório funciona em outro local, elimina defeito na fonte, cabo ou adaptador; se não responde em nenhum equipamento compatível, elimina falha no notebook atendido.',
      riskIfSkipped:
        'Recolher o notebook do usuário por dias para reparo de placa-mãe quando apenas o cabo USB-C ou o adaptador HDMI estava rompido — ou pedir outro carregador enquanto o controlador USB-C do notebook está travado.',
      beginnerTip:
        'Olhe com lanterna dentro da porta USB-C em busca de fiapos compactados ou pino torto, mas nunca enfie clipes, agulhas ou objetos metálicos no conector para evitar curto-circuito.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Acessório funciona em outra porta ou notebook',
        output:
          'Mesma fonte/adaptador em outro notebook compatível:\nÍcone de carregamento acende na hora · Monitor externo reconhecido\nNa porta USB-C original do primeiro notebook → nenhuma resposta',
        cue: 'O bom funcionamento em outro equipamento valida o carregador/adaptador e isola a causa no controlador USB-C (UCSI/Thunderbolt) ou no conector físico do notebook.',
      },
      abnormal: {
        label: 'Acessório falha em todos os equipamentos testados',
        output:
          'Testado na segunda porta USB-C compatível e em outro notebook:\nSem carga, sem LED na dock e sem sinal de vídeo em ambos',
        cue: 'Quando a falha acompanha o cabo, fonte ou adaptador em dois equipamentos saudáveis, o defeito está isolado no próprio acessório.',
      },
      tip: 'Ao testar adaptadores ou docks USB-C, desconecte, aguarde cerca de 10 segundos e plugue até o fim do encaixe para dar tempo de o controlador negociar energia e vídeo.',
    },
  },
  'telapis.start': {
    learn: {
      purpose:
        'Usar a janela do Gerenciador de Tarefas (taskmgr) como referência visual para descobrir se a piscada ocorre apenas em um aplicativo/Explorer ou em toda a saída de vídeo.',
      eliminates:
        'Se o Gerenciador de Tarefas fica firme enquanto só o fundo pisca, elimina defeito de painel, cabo de vídeo e driver gráfico; se ele pisca junto (ou o brilho trava), elimina erro restrito a um programa.',
      riskIfSkipped:
        'Reinstalar driver de vídeo ou condenar a tela do notebook quando apenas a aceleração gráfica do Chrome ou o processo do Windows Explorer estava em conflito.',
      beginnerTip:
        'Abra o Gerenciador com Ctrl + Shift + Esc, deixe-o na frente por 20 segundos sem clicar fora e observe exclusivamente as bordas e o texto dele; se o sintoma for só brilho travado sem piscar, siga direto para o ramo de vídeo.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Gerenciador firme; só um aplicativo ou fundo pisca',
        output:
          'Ctrl + Shift + Esc (taskmgr) observado por 20s:\nJanela do Gerenciador de Tarefas: completamente estável\nAtrás dela: janela do Chrome ou barra de tarefas piscando',
        cue: 'A estabilidade da janela do Gerenciador comprova que monitor, cabo e driver de vídeo estão íntegros, isolando a falha no aplicativo afetado ou no Windows Explorer.',
      },
      abnormal: {
        label: 'Tela inteira pisca junto ou controle de brilho travou',
        output:
          'Ctrl + Shift + Esc (taskmgr) observado por 20s:\nJanela do Gerenciador cintila/apaga junto com toda a imagem\n(ou controle de brilho em Win + A não altera a luminosidade)',
        cue: 'Quando o próprio Gerenciador pisca junto ou o brilho não responde, a causa está na camada de vídeo — cabo, painel, taxa de atualização (Hz) ou driver gráfico.',
      },
      tip: 'Se apenas a barra de tarefas e os ícones da área de trabalho piscarem enquanto o Gerenciador segue estável, reiniciar o processo “Windows Explorer” ali mesmo costuma resolver em segundos.',
    },
  },
  'telapis.tela': {
    learn: {
      purpose:
        'Avaliar se a piscada, os riscos ou o apagão reagem ao movimento físico da tampa do notebook ou do cabo HDMI/DisplayPort do monitor externo.',
      eliminates:
        'Alteração imediata ao mover tampa ou cabo descarta problema puramente de software e aponta mau contato físico; imagem piscando mesmo imóvel descarta folga mecânica óbvia e direciona para driver e taxa de atualização (Hz).',
      riskIfSkipped:
        'Perder tempo atualizando drivers de vídeo para um cabo HDMI frouxo ou cabo flat rompido na dobradiça — ou recolher o notebook por suspeita de tela queimada quando era apenas taxa de Hz incompatível ou driver genérico.',
      beginnerTip:
        'Movimente a tampa bem devagar poucos centímetros por vez e nunca force a dobradiça; em monitor externo, confira o encaixe firme nas duas pontas do cabo (PC e monitor).',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Sintoma ocorre mesmo com tampa e cabos parados',
        output:
          'Tampa aberta/fechada levemente e cabo HDMI conferido nas duas pontas:\nCintilação permanece igual (ou brilho continua travado)\nNenhuma linha colorida ou apagão disparado pelo movimento',
        cue: 'Sem reação ao movimento físico, o foco fica no software gráfico: reiniciar o driver com Windows + Ctrl + Shift + B, checar a taxa de atualização (60 Hz) e conferir o adaptador em devmgmt.msc.',
      },
      abnormal: {
        label: 'Imagem risca, cintila ou apaga ao mexer',
        output:
          'Ao inclinar a tampa do notebook 5 cm (ou tocar no conector HDMI):\nAparecem faixas horizontais, cintilação forte ou apagão momentâneo',
        cue: 'A resposta direta ao movimento denuncia mau contato físico no cabo HDMI/DisplayPort ou desgaste do cabo flat que passa pela dobradiça do notebook.',
      },
      tip: 'No notebook com suspeita de cabo flat, conectar um monitor externo via HDMI ajuda a confirmar se a placa de vídeo gera imagem limpa e permite ao usuário continuar trabalhando até o reparo.',
    },
  },
  'suspensao.start': {
    learn: {
      purpose:
        'Definir se o atendimento precisa destravar agora um notebook congelado em tela preta ao sair da suspensão ou corrigir um equipamento que entra em suspensão/hibernação fora de hora.',
      eliminates:
        'Separa imediatamente a rotina de recuperação de vídeo/sistema travado da revisão de plano de energia, ação da tampa e sensor magnético.',
      riskIfSkipped:
        'Mandar segurar o botão de energia em um notebook que na verdade está funcionando e apenas com tempo de tela curto, ou tentar abrir o Painel de Controle em uma máquina que não exibe imagem agora.',
      beginnerTip:
        'Antes de assumir que o notebook está desligado, observe os LEDs de energia, teclado e carregador: luz acesa ou piscando com tela escura confirma estado de suspensão/tela preta, não falta total de energia.',
    },
    example: {
      normal: {
        label: 'Equipamento opera, mas suspende ou hiberna sozinho',
        output:
          'Notebook liga e exibe o Windows normalmente\nDurante o uso ou ao fechar a tampa/apoiar perto de outro aparelho,\na tela apaga e o sistema suspende ou hiberna fora do esperado',
        cue: 'Como há controle do sistema agora, o diagnóstico segue direto para revisar tempos de suspensão, função do fechamento da tampa em powercfg.cpl e presença de ímãs próximos ao teclado.',
      },
      abnormal: {
        label: 'Travado agora em tela preta sem acordar',
        output:
          'Tampa aberta · LED de energia aceso ou piscando\nTela totalmente preta sem reagir ao mouse, touchpad ou teclado',
        cue: 'O equipamento está energizado porém sem retomar o vídeo, exigindo primeiro tentativas não destrutivas de despertar antes de considerar desligamento forçado.',
      },
      tip: 'Um detalhe curioso quando o notebook “dorme do nada” na mesa: celular com capa magnética, crachá com ímã ou outro notebook empilhado embaixo pode acionar o sensor magnético da tampa.',
    },
  },
  'suspensao.acordar': {
    learn: {
      purpose:
        'Testar se um toque curto no botão Power, o reinício do driver de vídeo (Windows + Ctrl + Shift + B) ou desconectar a dock/monitor externo recupera a imagem sem desligar o notebook à força.',
      eliminates:
        'Quando a imagem volta, elimina travamento completo do sistema operacional e isola falha no retorno de vídeo/dock; quando segue sem resposta, confirma congelamento real na transição de suspensão (Modern Standby).',
      riskIfSkipped:
        'Segurar o botão ligar por 10 segundos sem necessidade, fazendo o usuário perder documentos abertos não salvos quando o Windows já estava acordado e só o sinal de vídeo havia travado.',
      beginnerTip:
        'Dê apenas um toque rápido no botão ligar (sem segurar) e aguarde 10 segundos completos; depois teste Windows + Ctrl + Shift + B e solte o cabo da dock antes de pensar em forçar desligamento.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Imagem retomada sem reiniciar o computador',
        output:
          'Toque curto no botão Power / Win + Ctrl + Shift + B:\nTela pisca 1 vez, emite bipe curto e exibe a tela de bloqueio\n(ou o painel interno acende ao desconectar a dock/monitor externo)',
        cue: 'O Windows permaneceu ativo e apenas o driver gráfico ou a saída para dock/monitor deixou de retomar o sinal, preservando todos os arquivos abertos.',
      },
      abnormal: {
        label: 'Permanece sem imagem e sem nenhuma resposta',
        output:
          'Toque curto no Power + Win + Ctrl + Shift + B + dock desconectada:\nApós 15 segundos, tela segue preta e tecla Caps Lock não acende/apaga LED',
        cue: 'A ausência total de resposta indica congelamento do sistema durante o Modern Standby, exigindo desligamento controlado e posterior análise de logs em eventvwr.msc.',
      },
      tip: 'Testar a tecla Caps Lock é um ótimo termômetro: se o LED dela acende e apaga, o Windows está vivo e o problema é quase certamente só saída de vídeo; se não reage, o sistema congelou.',
    },
  },
  'biometria.start': {
    learn: {
      purpose:
        'Confirmar no Gerenciador de Dispositivos (devmgmt.msc) se o leitor de impressão digital ou a câmera infravermelho está reconhecido e sem alertas antes de mexer no Windows Hello.',
      eliminates:
        'Sensor listado sem erro descarta driver corrompido ou ausência física e direciona para políticas/recadastro; sensor com alerta, desabilitado ou ausente elimina erro de cadastro simples.',
      riskIfSkipped:
        'Orientar o usuário a remover e recadastrar digitais repetidamente quando o sensor está em Código 43 no Windows, ou abrir chamado de troca de peça sem verificar se a trava física da webcam está fechada.',
      beginnerTip:
        'Aproveite a mesma checagem para confirmar o básico físico: dedo e leitor limpos/secos para digital, e trava deslizante (shutter) da câmera aberta para reconhecimento facial infravermelho.',
      beginnerTerms: ['Driver', 'TPM'],
    },
    example: {
      normal: {
        label: 'Sensor biométrico listado sem erro',
        output:
          'devmgmt.msc › Dispositivos biométricos\n  Synaptics WBDI Fingerprint Sensor (sem alerta)\nCâmeras › Integrated IR Camera (funcionando normalmente)',
        cue: 'O hardware e o driver estão operacionais no Windows, permitindo avançar para conferir se o Windows Hello está liberado nas Opções de entrada.',
      },
      abnormal: {
        label: 'Sensor ausente, desabilitado ou com triângulo amarelo',
        output:
          'devmgmt.msc › Dispositivos biométricos\n  ⚠ Synaptics WBDI Fingerprint (triângulo amarelo — Código 43)\n  (ou o sensor desapareceu da lista)',
        cue: 'O erro ou sumiço no Gerenciador aponta falha de driver biométrico, desativação na BIOS ou perda de comunicação do sensor, exigindo tratamento antes de qualquer recadastro.',
      },
      tip: 'Para reconhecimento facial do Windows Hello, não basta existir uma webcam comum: o notebook precisa de uma câmera infravermelho (IR), geralmente listada separadamente em “Câmeras”.',
    },
  },
  'biometria.politica': {
    learn: {
      purpose:
        'Verificar em Configurações › Contas › Opções de entrada se o Windows Hello permite configurar ou remover biometria, ou se há bloqueio por política corporativa ou ausência de PIN.',
      eliminates:
        'Botões liberados descartam bloqueio de GPO/Intune e indicam limpeza e recadastro pelo titular; avisos de gerenciamento organizacional eliminam falha de leitura e impedem tentativas inúteis.',
      riskIfSkipped:
        'Insistir em recadastrar biometria em uma máquina bloqueada por política de segurança — ou pior, tentar contornar uma diretiva corporativa ou pedir o PIN/senha do usuário.',
      beginnerTip:
        'O Windows Hello exige um PIN configurado como pré-requisito para ativar digital ou rosto. Quando o sistema pedir confirmação de senha ou PIN, deixe sempre o próprio titular digitar.',
      beginnerTerms: ['GPO (Diretiva de Grupo)', 'TPM', 'Entra ID'],
    },
    example: {
      normal: {
        label: 'Opções de biometria liberadas ao titular',
        output:
          'Win + I › Contas › Opções de entrada › Impressão digital:\nBotões [Adicionar um dedo] e [Remover] ativos\nPIN (Windows Hello): Configurado',
        cue: 'Com política liberada e PIN ativo, a falha tende a ser leitura imprecisa por sujeira ou cadastro antigo, resolvida com limpeza do sensor e novo registro pelo titular.',
      },
      abnormal: {
        label: 'Bloqueado pela organização ou indisponível',
        output:
          'Win + I › Contas › Opções de entrada:\n“*Algumas dessas configurações são gerenciadas pela sua organização”\nImpressão digital: “Esta opção não está disponível no momento”',
        cue: 'A restrição vem de diretiva corporativa (GPO/Intune) ou da falta de PIN configurado; respeite a política e anote a mensagem exata caso o setor deva ter biometria liberada.',
      },
      tip: 'Nunca peça nem anote a senha ou o PIN do usuário durante o suporte; oriente os cliques e afaste a visualização enquanto o titular se autentica no Windows Hello.',
    },
  },
  'pendrive.start': {
    learn: {
      purpose:
        'Confirmar se o uso de pendrive ou HD externo é permitido pela política de segurança da estação (DLP/GPO) e se a mídia tem origem institucional confiável antes de realizar qualquer teste.',
      eliminates:
        'Quando há bloqueio corporativo DLP/GPO, elimina defeito na porta USB e na mídia; quando o uso é formalmente autorizado, libera os testes físicos e lógicos no Windows.',
      riskIfSkipped:
        'Desperdiçar tempo testando portas e drivers diante de um bloqueio proposital de segurança — ou expor a rede corporativa ao conectar pendrives pessoais ou desconhecidos.',
      beginnerTip:
        'Em ambientes corporativos, “Acesso negado” ao abrir a unidade removível quase sempre é proteção DLP funcionando corretamente, não porta USB quebrada.',
      beginnerTerms: ['GPO (Diretiva de Grupo)'],
    },
    example: {
      normal: {
        label: 'Mídia institucional e uso autorizado na estação',
        output:
          'Mídia USB corporativa confirmada e estação com política liberada\nSem aviso de bloqueio DLP ao conectar o dispositivo',
        cue: 'Confirmada a autorização de segurança, é seguro prosseguir para verificar se a mídia recebe energia e é detectada em uma porta USB direta do computador.',
      },
      abnormal: {
        label: 'Mídia não autorizada ou bloqueada por política DLP',
        output:
          'Explorador de Arquivos › Unidade F:\n“F:\\ não está acessível. Acesso negado.”\nNotificação DLP: “Acesso a armazenamento removível bloqueado”',
        cue: 'O bloqueio é intencional por política de prevenção contra vazamento de dados; não tente contornar em outra máquina e oriente o uso de OneDrive, SharePoint ou exceção formal.',
      },
      tip: 'Jamais plugue pendrives encontrados sem dono ou de origem duvidosa “só para ver o que tem dentro”: mídias desconhecidas são um vetor clássico de malware e ataques via USB.',
    },
  },
  'pendrive.porta': {
    learn: {
      purpose:
        'Testar a mídia em outra porta USB nativa do computador para verificar se há resposta elétrica/lógica (som de conexão, LED ou listagem no Windows) ou ausência total de detecção.',
      eliminates:
        'Detecção no Windows sem abrir no Explorador descarta porta morta e aponta falta de letra ou erro lógico (RAW); ausência total de sinal descarta letra ausente e isola porta sem energia, cabo ruim ou mídia queimada.',
      riskIfSkipped:
        'Condenar um pendrive recuperável apenas sem letra de unidade, ou clicar em “Formatar disco” por impulso e apagar definitivamente arquivos importantes do usuário.',
      beginnerTip:
        'Em desktops, prefira sempre as portas USB traseiras ligadas direto à placa-mãe (portas frontais e hubs sem fonte frequentemente não entregam corrente suficiente para HDs externos).',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Sistema detecta a mídia, mas ela não abre',
        output:
          'Som de conexão do Windows + LED da mídia aceso\ndevmgmt.msc › Unidades de disco: USB Mass Storage Device\nGet-Volume → DriveLetter: (vazio) | FileSystemType: RAW\n(ou pop-up: “Você precisa formatar o disco na unidade E:”)',
        cue: 'O computador enxerga o hardware, provando comunicação elétrica; a falha é lógica (falta de letra ou partição corrompida) — clique sempre em Cancelar se surgir pedido de formatação.',
      },
      abnormal: {
        label: 'Nenhum som, LED apagado e nada detectado',
        output:
          'Conectado em duas portas USB traseiras nativas:\nSem som de detecção, LED do pendrive/HD totalmente apagado\ndevmgmt.msc › nenhuma entrada nova em Unidades de disco ou USB',
        cue: 'A ausência completa de sinal elétrico em portas diretas separa problema físico (cabo rompido, falta de alimentação ou mídia danificada), exigindo testar a porta com outro periférico.',
      },
      tip: 'Se surgir a mensagem “Você precisa formatar o disco antes de usá-lo”, clique imediatamente em Cancelar: formatar destrói a tabela de arquivos e dificulta qualquer recuperação de dados.',
    },
  },
  'ruido.start': {
    learn: {
      purpose:
        'Descartar imediatamente sinais de risco elétrico ou térmico grave (cheiro de queimado, fumaça, faísca ou chiado elétrico) antes de qualquer manipulação ou diagnóstico no sistema.',
      eliminates:
        'Descartado o risco elétrico, libera a avaliação segura do tipo de ruído mecânico ou da ventoinha; diante de qualquer sinal elétrico, encerra testes de software na hora para preservar a segurança física.',
      riskIfSkipped:
        'Manter um equipamento em curto-circuito energizado ou tentar “ligar só mais uma vez”, expondo técnico, usuário e ambiente a choque elétrico, dano permanente ou princípio de incêndio.',
      beginnerTip:
        'Faça essa triagem olhando e escutando a uma distância segura, sem abrir o gabinete e sem encostar em partes metálicas ou na fonte; nunca confunda cheiro de componente queimado com poeira aquecida comum.',
    },
    example: {
      normal: {
        label: 'Sem odor de queimado nem sinal elétrico',
        output:
          'Verificação visual e auditiva a distância segura:\nSem cheiro de queimado, sem fumaça, sem faísca\nSom perceptível apenas de ventoinha forte ou clique mecânico',
        cue: 'A ausência de indícios elétricos permite avançar com segurança para distinguir ruído de HD/cooler desgastado de ventilação acelerada por carga de CPU.',
      },
      abnormal: {
        label: 'Cheiro de queimado, fumaça ou chiado elétrico',
        output:
          'Odor forte de plástico/componente queimado vindo da fonte\nou chiado elétrico / faísca ao movimentar o cabo de energia',
        cue: 'Sinal de falha elétrica grave: interrompa o diagnóstico na hora, desligue a energia na tomada/filtro se for seguro, afaste inflamáveis e sinalize o equipamento como fora de uso.',
      },
      tip: 'Em caso de risco elétrico, corte a energia pelo interruptor do filtro de linha ou puxando o plugue da parede somente se for seguro — jamais encoste na carcaça metálica ou abra a fonte.',
    },
  },
  'ruido.tipo': {
    learn: {
      purpose:
        'Diferenciar um estalo metálico rítmico (“tec-tec”) ou raspado contínuo de um som uniforme de vento forte causado pela ventoinha em alta rotação, cruzando com a carga no Gerenciador de Tarefas (taskmgr).',
      eliminates:
        'Som uniforme de ar com CPU alta ou saída obstruída descarta falha mecânica imediata no disco; estalos repetitivos ou raspado contínuo eliminam simples ajuste de energia e exigem retirada de serviço.',
      riskIfSkipped:
        'Deixar um usuário trabalhando (ou rodar chkdsk) em um HD mecânico estalando, acelerando a perda irreversível de dados — ou recolher um notebook saudável que só precisava liberar a saída de ar e fechar apps pesados.',
      beginnerTip:
        'Observe se o som acompanha travamentos ao abrir pastas (típico de HD mecânico com cabeça batendo) ou se varia exatamente conforme a porcentagem de CPU no Gerenciador de Tarefas (típico de ventoinha).',
      beginnerTerms: ['SMART', 'SSD'],
    },
    example: {
      normal: {
        label: 'Apenas som constante de ar forte da ventoinha',
        output:
          'Ruído uniforme de vento saindo pelas grades de ventilação\ntaskmgr › Processos: CPU 90% (atualização + navegador + vídeo)\nSem cliques metálicos nem barulho de hélice raspando',
        cue: 'O som constante de fluxo de ar alinhado a alto uso de CPU indica o cooler trabalhando para resfriar o equipamento; verifique saídas de ar desobstruídas, modo Equilibrado e processos pesados.',
      },
      abnormal: {
        label: 'Estalos rítmicos (“tec-tec”) ou raspado contínuo',
        output:
          'Cliques metálicos repetitivos (“tec-tec”) a cada 2s enquanto pastas congelam\nou ruído metálico de hélice raspando na carcaça mesmo com CPU baixa',
        cue: 'Estalos rítmicos apontam falha mecânica grave em HD e raspado contínuo indica desgaste do cooler; suspenda o uso para bancada e jamais rode testes pesados no disco estalando.',
      },
      tip: 'Se o equipamento possui apenas SSD (sem peças móveis), um ruído metálico raspando geralmente vem do rolamento da ventoinha, não do disco — ainda assim, retire de uso se houver aquecimento.',
    },
  },
  'webcam.start': {
    learn: {
      purpose:
        'Testar a webcam no aplicativo nativo “Câmera” do Windows (com outros apps de chamada fechados) para separar falha no hardware/sistema de configuração específica do Teams, Zoom ou navegador.',
      eliminates:
        'Imagem nítida no app Câmera elimina defeito físico, trava fechada, privacidade do Windows e erro de driver; tela preta ou erro (como 0xA00F4244) no app nativo elimina problema restrito ao app de reunião.',
      riskIfSkipped:
        'Mexer em permissões do Windows ou reinstalar drivers quando apenas o Teams estava selecionado com uma câmera virtual, ou tentar configurar o Zoom enquanto a trava deslizante física tampava a lente.',
      beginnerTip:
        'Sempre peça consentimento ao usuário antes de abrir a câmera, confira primeiro a trava deslizante sobre a lente e a tecla Fn de câmera, e feche o Teams/navegador para não haver disputa exclusiva pela lente.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'App Câmera do Windows exibe imagem normalmente',
        output:
          'Menu Iniciar › Câmera (após fechar Teams/Zoom):\nLED branco ao lado da lente acende · vídeo nítido na prévia\nApenas no Teams ou Meet a câmera continua preta',
        cue: 'O funcionamento no app nativo prova que lente, privacidade e driver do Windows estão íntegros, direcionando o ajuste para a seleção de câmera e permissão dentro do app ou navegador.',
      },
      abnormal: {
        label: 'App Câmera fica preto ou exibe código de erro',
        output:
          'Menu Iniciar › Câmera:\n“Não conseguimos encontrar sua câmera (0xA00F4244)”\nou tela preta / ícone de câmera cortada mesmo com a trava física aberta',
        cue: 'Quando a câmera falha até no aplicativo nativo, o bloqueio está no Windows ou no hardware, exigindo checar primeiro Privacidade e depois o Gerenciador de Dispositivos.',
      },
      tip: 'O código 0xA00F4243 no app Câmera costuma indicar outro aplicativo segurando a lente em segundo plano, enquanto 0xA00F4244 indica que o Windows não encontrou a câmera ativa.',
    },
  },
  'webcam.privacidade': {
    learn: {
      purpose:
        'Verificar nas Configurações de Privacidade do Windows se o acesso global à câmera e a permissão para aplicativos da área de trabalho estão habilitados.',
      eliminates:
        'Com todas as chaves ligadas, elimina bloqueio de privacidade do Windows e leva à inspeção em devmgmt.msc; encontrando chave desligada ou travada pela organização, explica o bloqueio sem mexer em drivers.',
      riskIfSkipped:
        'Desinstalar drivers ou abrir chamado de hardware quando uma única chave desligada em Privacidade impedia o Windows de entregar a imagem a qualquer programa.',
      beginnerTip:
        'Não olhe só a primeira chave no topo: role a tela até “Permitir que aplicativos da área de trabalho acessem sua câmera”, pois Chrome, Edge, Zoom e Teams dependem especificamente dela.',
      beginnerTerms: ['GPO (Diretiva de Grupo)'],
    },
    example: {
      normal: {
        label: 'Todas as chaves de privacidade ativadas',
        output:
          'Win + I › Privacidade e segurança › Câmera:\nAcesso à câmera: [Ativado]\nPermitir que aplicativos acessem sua câmera: [Ativado]\nPermitir que aplicativos da área de trabalho acessem: [Ativado]',
        cue: 'As permissões nativas do Windows estão liberadas, descartando bloqueio de privacidade e levando o diagnóstico para verificar o dispositivo em devmgmt.msc.',
      },
      abnormal: {
        label: 'Permissão desligada ou bloqueada pela organização',
        output:
          'Win + I › Privacidade e segurança › Câmera:\nPermitir que aplicativos da área de trabalho acessem: [Desativado]\n(ou aviso: “Algumas configurações são gerenciadas pela sua organização”)',
        cue: 'Uma chave desligada impede os programas de abrir a lente; se estiver acinzentada pela organização, trata-se de política corporativa (GPO/Intune) que exige tratamento via N2/Segurança.',
      },
      tip: 'Depois de reativar qualquer permissão nessa tela, feche completamente e reabra o app Câmera e o Teams/Zoom — programas já abertos nem sempre percebem a liberação na hora.',
    },
  },
  'webcam.dispositivo': {
    learn: {
      purpose:
        'Confirmar no Gerenciador de Dispositivos (devmgmt.msc) se a webcam integrada ou USB está listada sem triângulo amarelo nem seta de desabilitado.',
      eliminates:
        'Câmera listada sem erro elimina falta de driver ou desconexão física e aponta conflito de software/antivírus (EDR); ausência ou alerta elimina conflito apenas de app e isola driver, tecla elétrica ou defeito físico.',
      riskIfSkipped:
        'Ficar reparando o app Câmera ou investigando antivírus quando o Windows nem detectou a webcam no barramento, ou encaminhar para troca física quando o sensor está saudável e apenas bloqueado por software.',
      beginnerTip:
        'Se a categoria “Câmeras” não aparecer de primeira, procure também em “Dispositivos de imagem” e clique em Exibir › Mostrar dispositivos ocultos para ver se a webcam aparece esmaecida.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Webcam listada normalmente sem alertas',
        output:
          'devmgmt.msc › Câmeras:\n  Integrated Webcam (sem triângulo amarelo e sem seta para baixo)\nPropriedades › Geral: “Este dispositivo está funcionando corretamente.”',
        cue: 'O hardware e o driver respondem ao Windows, indicando que a tela preta decorre de conflito de aplicativo, modo privacidade do fabricante (ex.: Lenovo Vantage) ou proteção de webcam do antivírus/EDR.',
      },
      abnormal: {
        label: 'Webcam sumiu, está desabilitada ou com erro',
        output:
          'devmgmt.msc › Câmeras:\n  ⚠ Integrated Camera (triângulo amarelo — Código 10/43)\n  (ou categoria “Câmeras” ausente mesmo após Verificar alterações)',
        cue: 'Ausência da câmera ou ícone de alerta comprova perda de comunicação ou erro de driver, direcionando para checar chave elétrica/Fn, testar outra porta USB ou reparar o driver.',
      },
      tip: 'Em alguns notebooks corporativos, existe um botão lateral físico ou tecla Fn que desliga eletricamente a câmera — quando acionado, a webcam literalmente some do devmgmt.msc até ser religada.',
    },
  },
  'eco.start': {
    learn: {
      purpose:
        'Verificar rapidamente se existe mais de um dispositivo no mesmo ambiente físico (outro notebook, celular ou caixa da sala) conectado com áudio aberto na mesma reunião.',
      eliminates:
        'Identificar um segundo aparelho na sala explica imediatamente eco e apito agudo de microfonia, descartando defeito de microfone ou configuração do Windows.',
      riskIfSkipped:
        'Perder minutos ajustando driver de som, supressão de ruído ou trocando headset enquanto o notebook do colega ao lado está retransmitindo o som da mesma reunião.',
      beginnerTip:
        'Em salas de reunião, apenas clicar em “Mudo” no microfone do segundo notebook não elimina o eco se o alto-falante dele continuar tocando: o aparelho extra precisa sair do áudio da chamada (“Não usar áudio”).',
    },
    example: {
      normal: {
        label: 'Apenas um equipamento com áudio na sala',
        output:
          'Ambiente verificado: somente 1 notebook conectado na reunião\nNenhum celular, TV ou segundo PC na sala com áudio ligado',
        cue: 'Sem outro aparelho formando ciclo acústico no ambiente, o diagnóstico segue para testar se o retorno vem do alto-falante do próprio equipamento ou persiste no fone.',
      },
      abnormal: {
        label: 'Mais de um dispositivo com áudio aberto na sala',
        output:
          'Sala de reunião: notebook do apresentador + notebook de colega\nAmbos na mesma chamada do Teams com alto-falante e microfone ativos',
        cue: 'O som sai de um aparelho e entra pelo microfone do outro, criando eco e microfonia imediatos — resolvido mantendo apenas um dispositivo responsável pelo áudio da sala.',
      },
      tip: 'Quando o notebook estiver ligado à TV da sala por HDMI, confira se a reunião não está usando o áudio interno do notebook ao mesmo tempo que o sistema de som dedicado da sala.',
    },
  },
  'eco.altofalante': {
    learn: {
      purpose:
        'Comparar o comportamento do áudio no alto-falante versus em um fone de ouvido/headset para distinguir retorno acústico do ambiente de chiado elétrico ou ganho excessivo do microfone.',
      eliminates:
        'Se o eco desaparece ao colocar o fone, elimina defeito elétrico e driver de áudio, confirmando vazamento acústico do alto-falante; se o ruído continua no fone, elimina eco de sala e isola cabo, porta ou sensibilidade (Boost).',
      riskIfSkipped:
        'Trocar o headset sem necessidade quando o usuário estava na verdade no alto-falante do notebook, ou orientar reduzir volume do monitor quando o problema é um plugue P2 com mau contato.',
      beginnerTip:
        'Ao plugar o fone de ouvido para o teste, confira em Configurações › Sistema › Som se tanto a Saída quanto a Entrada realmente mudaram para o headset antes de avaliar o resultado.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Eco só no alto-falante; some ao usar fone',
        output:
          'Win + I › Sistema › Som › Saída: Alto-falantes do notebook (85%)\nAo conectar fone de ouvido e testar voz → eco desaparece completamente',
        cue: 'O microfone interno estava captando o som alto das caixas; usar fone, reduzir o volume para 50%–65% e ativar cancelamento de eco resolve o retorno.',
      },
      abnormal: {
        label: 'Chiado, zumbido ou eco persiste mesmo de headset',
        output:
          'Headset selecionado em Saída e Entrada:\nÁudio de teste mantém chiado contínuo, zumbido elétrico ou retorno',
        cue: 'Persistir no headset descarta retorno das caixas do PC e aponta plugue mal encaixado, cabo desgastado, ganho de microfone (Boost) muito alto ou interferência elétrica da fonte.',
      },
      tip: 'Um vilão escondido do eco constante é a opção “Escutar o dispositivo” marcada em mmsys.cpl › Gravação › Propriedades do microfone › guia Escutar — vale conferir sempre que o usuário ouvir a própria voz.',
    },
  },
  'headset.start': {
    learn: {
      purpose:
        'Identificar se o usuário conectou um headset de plugue único P2 TRRS (fone e microfone juntos) em um desktop que separa saída de fone (verde) e entrada de microfone (rosa).',
      eliminates:
        'Detectar o conector único TRRS em desktop de duas portas elimina falha de driver, privacidade e defeito do headset; descartar esse cenário direciona para o teste de Saída e Entrada no Windows.',
      riskIfSkipped:
        'Reinstalar drivers de áudio e mexer em permissões do Teams por meia hora para um problema puramente físico que nenhum ajuste de software consegue contornar sem adaptador divisor.',
      beginnerTip:
        'Conte os anéis pretos na haste metálica do pino P2: 3 anéis pretos (4 segmentos) significam conector TRRS combinado (fone + microfone); desktops antigos/corporativos com porta verde e rosa esperam dois pinos separados.',
    },
    example: {
      normal: {
        label: 'Headset USB, Bluetooth ou notebook de entrada combinada',
        output:
          'Headset com plugue USB / conexão Bluetooth\nou plugue P2 TRRS em notebook com entrada única (ícone de headset)',
        cue: 'Não há incompatibilidade física de conector, permitindo avançar para validar Saída e Entrada diretamente nas Configurações de Som do Windows.',
      },
      abnormal: {
        label: 'Um pino P2 TRRS ligado em desktop de duas entradas',
        output:
          'Plugue do headset: 1 pino redondo P2 de 3,5 mm com 3 anéis (TRRS)\nDesktop: entrada verde (fone) separada da entrada rosa (microfone)',
        cue: 'Ligado na porta verde o desktop reproduz som mas deixa o microfone fisicamente desconectado, exigindo um adaptador divisor Y (1 fêmea TRRS para 2 machos P2) ou um headset USB.',
      },
      tip: 'Sempre que houver disponibilidade no estoque do setor, um headset USB homologado evita dores de cabeça com divisores P2 e perfis analógicos em desktops.',
    },
  },
  'headset.teste_win': {
    learn: {
      purpose:
        'Validar separadamente a Saída (botão Testar) e a Entrada (barra de volume do microfone) do headset em Configurações › Sistema › Som antes de mexer no aplicativo de reunião.',
      eliminates:
        'Se fone e microfone funcionam no Windows, elimina mudo físico, driver e cabo rompido, isolando configuração no Teams/Zoom/navegador; se falta uma das funções já no Windows, elimina erro exclusivo do app de chamada.',
      riskIfSkipped:
        'Reconfigurar o Teams enquanto o botão físico de mudo no cabo está aceso em vermelho, ou abrir chamado de troca do headset quando o problema era apenas o microfone interno selecionado no Zoom.',
      beginnerTip:
        'Antes de olhar a tela, passe os dedos pelo fio e pela concha do headset procurando chave de mudo com LED vermelho e verifique se a haste do microfone (boom) está abaixada — muitos modelos mutam ao levantá-la.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Fone e microfone respondem bem no Windows',
        output:
          'Win + I › Sistema › Som:\nSaída: Headset USB → [Testar] toca normalmente\nEntrada: Headset USB → barra oscila [██████░░░░] ao falar frase normal',
        cue: 'O headset está íntegro e reconhecido pelo sistema; o ajuste agora é selecionar explicitamente esse mesmo dispositivo em Alto-falante e Microfone dentro do app de reunião.',
      },
      abnormal: {
        label: 'No próprio Windows só o fone ou só o microfone responde',
        output:
          'Win + I › Sistema › Som:\nSaída toca normalmente, mas barra de Entrada fica parada [░░░░░░░░░░]\n(ou microfone oscila, mas Saída não emite som)',
        cue: 'A ausência de uma função já no nível do Windows aponta botão mudo físico, perfil incorreto no Realtek Audio Console/Bluetooth, permissão de microfone ou fio interno rompido.',
      },
      tip: 'Em notebooks com entrada P2 única, quando o Realtek pergunta “Qual dispositivo você conectou?”, escolher “Fones de ouvido” desativa o microfone — é preciso selecionar “Headset / Fone com microfone”.',
    },
  },
  'projetor.start': {
    learn: {
      purpose:
        'Confirmar primeiro as duas causas mais comuns em salas compartilhadas: a entrada HDMI selecionada na TV/projetor e o modo de projeção do Windows em Windows + P.',
      eliminates:
        'Quando a imagem surge ao alinhar a fonte HDMI e escolher Duplicar/Estender, elimina falha de cabo, adaptador e placa de vídeo; quando continua sem sinal, descarta erro básico de seleção.',
      riskIfSkipped:
        'Atrasar uma reunião trocando cabos, reiniciando o notebook ou acionando a infraestrutura audiovisual enquanto a TV estava apenas na entrada HDMI 2 com o cabo plugado na HDMI 1.',
      beginnerTip:
        'Siga o cabo fisicamente até a etiqueta atrás da TV ou no painel da mesa para ter certeza do número da porta (HDMI 1, HDMI 2) e aperte Windows + P aguardando 3 segundos após clicar em Duplicar ou Estender.',
    },
    example: {
      normal: {
        label: 'Imagem exibida após ajustar fonte HDMI e Windows + P',
        output:
          'TV da sala trocada de HDMI 2 para HDMI 1 (Source/Input)\nNotebook: Win + P › [Duplicar] ou [Estender]\nSlides aparecem nítidos na TV/projetor',
        cue: 'A projeção restabelecida comprova que cabo, porta e vídeo estão íntegros; basta conferir se o áudio também precisa ser direcionado para a saída HDMI em Windows + A.',
      },
      abnormal: {
        label: 'Entrada e Windows + P corretos, mas segue sem imagem',
        output:
          'TV/Projetor confirmado em HDMI 1 + Win + P em [Duplicar]\nTela da sala continua exibindo “Sem sinal / No Signal”',
        cue: 'Descartado o ajuste simples de entrada e projeção, o passo seguinte é verificar em Configurações › Sistema › Tela se o Windows enxerga a tela 2.',
      },
      tip: 'Se o apresentador usar adaptador USB-C para HDMI, confira se ele foi plugado em uma porta USB-C do notebook marcada com raio (Thunderbolt) ou letra D (DisplayPort Alt Mode).',
    },
  },
  'projetor.outro_pc': {
    learn: {
      purpose:
        'Conferir em Configurações › Sistema › Tela se o Windows detecta a TV ou o projetor como tela 2 (inclusive clicando em Vários monitores › Detectar).',
      eliminates:
        'Detectar a tela 2 descarta cabo totalmente rompido e isola resolução ou taxa de atualização (Hz) fora do suportado; exibir apenas a tela 1 elimina ajuste de resolução e aponta cabo HDMI, seletor da mesa ou adaptador sem vídeo.',
      riskIfSkipped:
        'Condenar o cabo da sala quando o Windows já estava enxergando o projetor porém enviando sinal 4K incompatível — ou tentar mudar resoluções sem que haja qualquer comunicação elétrica com a tela externa.',
      beginnerTip:
        'Projetores antigos de sala frequentemente aceitam no máximo 1920×1080 ou 1280×720 a 60 Hz; se a tela 2 aparecer no Windows mas o projetor mostrar “Fora de faixa”, baixar a resolução resolve na hora.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Windows detecta a tela 2, mas projetor não mostra imagem',
        output:
          'Win + I › Sistema › Tela:\nTopo exibe [ 1 ] [ 2 ] (tela 2 detectada em 3840×2160)\nProjetor exibe “Fora de faixa” ou permanece preto',
        cue: 'A detecção lógica prova que o cabo leva comunicação; o bloqueio está na resolução ou taxa de atualização (Hz) incompatível com o projetor ou com o comprimento do cabo HDMI.',
      },
      abnormal: {
        label: 'Windows exibe apenas a tela 1 mesmo após Detectar',
        output:
          'Win + I › Sistema › Tela › Vários monitores › [Detectar]:\nApenas retângulo [ 1 ] visível — “Não detectamos outro vídeo”',
        cue: 'A ausência total de tela 2 indica falta de sinal elétrico/vídeo no caminho: cabo HDMI danificado, seletor HDMI da mesa desligado ou adaptador/porta USB-C sem saída de vídeo.',
      },
      tip: 'Quando apenas a tela 1 aparece, testar rapidamente outro notebook no mesmo cabo da mesa separa em 30 segundos um defeito na infraestrutura da sala de uma falha no notebook do apresentador.',
    },
  },
  'compartilha.start': {
    learn: {
      purpose:
        'Verificar se o botão Compartilhar está desabilitado (cinza) ou exibindo restrição de perfil na própria reunião antes de executar qualquer procedimento técnico no computador.',
      eliminates:
        'Confirmar bloqueio por permissão de participante/webinar elimina defeito no navegador, aplicativo e driver de vídeo; confirmar que o botão permite clicar porém falha descarta bloqueio de perfil.',
      riskIfSkipped:
        'Reiniciar aplicativo, limpar cache ou mexer no driver de vídeo enquanto o usuário entrou como Participante/Convidado em uma reunião onde apenas o organizador pode apresentar.',
      beginnerTip:
        'Antes de qualquer teste real de compartilhamento durante o atendimento, lembre o usuário de minimizar ou fechar e-mails, chats internos e documentos confidenciais para não expor dados na chamada.',
    },
    example: {
      normal: {
        label: 'Botão Compartilhar liberado, mas apresentação falha',
        output:
          'Barra da chamada: ícone [Compartilhar] ativo e clicável\nAo selecionar a janela → tela fica preta, congela ou retorna erro',
        cue: 'O perfil na reunião tem permissão para apresentar, direcionando o atendimento para diagnosticar se a chamada roda no navegador ou no aplicativo desktop.',
      },
      abnormal: {
        label: 'Botão desabilitado (cinza) por permissão da reunião',
        output:
          'Teams / Zoom:\nÍcone [Compartilhar] acinzentado e bloqueado\nAviso: “Somente organizadores e apresentadores podem compartilhar”',
        cue: 'A trava é de política/perfil da chamada; nenhum ajuste local no Windows destrava o recurso até o organizador promover o usuário a Apresentador ou confirmar login corporativo.',
      },
      tip: 'Em reuniões externas, entrar pelo link sem fazer login na conta corporativa costuma colocar a pessoa como “Convidado”, perdendo permissões de apresentador automaticamente.',
    },
  },
  'compartilha.navegador': {
    learn: {
      purpose:
        'Identificar se a videoconferência está rodando dentro de uma aba do navegador (Chrome/Edge) ou no aplicativo desktop instalado (Microsoft Teams / Zoom Workplace).',
      eliminates:
        'Separar restrições de captura de tela, permissões de site e aceleração gráfica do navegador de falhas de renderização, driver de vídeo ou escala entre monitores no aplicativo desktop.',
      riskIfSkipped:
        'Aplicar ajustes de aplicativo desktop que não existem no navegador, ou esquecer de orientar a abertura no app oficial instalado — que costuma resolver falhas de compartilhamento web na hora.',
      beginnerTip:
        'Se o usuário estiver no navegador, olhe o ícone de cadeado ou ajustes ao lado da URL para checar permissões negadas e evite tentar compartilhar janelas que estejam minimizadas na barra de tarefas.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Reunião aberta no aplicativo desktop oficial',
        output:
          'Aplicativo instalado: Microsoft Teams ou Zoom Workplace\nBotão Compartilhar abre a lista, mas imagem compartilhada fica preta ou congela',
        cue: 'Já estando no cliente desktop, o diagnóstico foca em compartilhar janela específica, alinhar escala entre monitores, desativar aceleração de hardware ou reiniciar o driver de vídeo (Windows + Ctrl + Shift + B).',
      },
      abnormal: {
        label: 'Reunião aberta em aba do Chrome ou Edge',
        output:
          'Barra de endereços do navegador: https://teams.microsoft.com\nCaptura bloqueada, erro de permissão do site ou quadro preto na transmissão',
        cue: 'O navegador impõe restrições extras de captura de tela e conflitos de GPU; migrar a chamada para o app desktop ou desativar aceleração gráfica no navegador costuma estabilizar.',
      },
      tip: 'Vale lembrar que janelas de sistemas executados como Administrador e conteúdos protegidos por DRM aparecem propositalmente pretas ao compartilhar tela por segurança do Windows.',
    },
  },
  'audiobaixo.start': {
    learn: {
      purpose:
        'Comparar o volume individual de cada programa no Mixer de Volume com o teste de som nativo do Windows para saber se o áudio baixo está restrito a um único aplicativo.',
      eliminates:
        'Volume baixo só em um app elimina defeito no fone, no cabo e no balanço L/R do Windows; volume baixo ou unilateral até no teste do Windows elimina erro de um único programa.',
      riskIfSkipped:
        'Trocar fone ou mexer em drivers de som quando apenas o controle deslizante do Google Chrome ou do Teams estava em 6% dentro do Mixer de Volume.',
      beginnerTip:
        'Abra o Mixer de Volume clicando com o botão direito no alto-falante perto do relógio e confira também se a aba do navegador não está silenciada (ícone de som cortado) ou com volume baixo no próprio player.',
    },
    example: {
      normal: {
        label: 'Apenas um aplicativo baixo no Mixer de Volume',
        output:
          'Mixer de Volume:\nAlto-falantes (Sistema): 80% · Microsoft Teams: 75%\nGoogle Chrome: 6%  ← controle individual reduzido',
        cue: 'O volume geral e o teste do Windows tocam normalmente, confirmando que basta elevar a barra do programa afetado ou redefinir o Mixer de Volume.',
      },
      abnormal: {
        label: 'Som baixo ou unilateral em todo o computador',
        output:
          'Mixer de Volume: Sistema 90% · aplicativos entre 85% e 100%\nBotão [Testar] em Configurações › Sistema › Som sai muito fraco ou só de um lado',
        cue: 'Como o áudio nativo do Windows também apresenta a falha, o diagnóstico avança para conferir balanço Esquerdo/Direito, controle físico do cabo e encaixe do conector P2.',
      },
      tip: 'Se o volume de música ou navegador cai sozinho toda vez que o usuário entra em uma chamada, o culpado costuma ser mmsys.cpl › guia Comunicações (ajuste para “Não fazer nada”).',
    },
  },
  'audiobaixo.lado': {
    learn: {
      purpose:
        'Igualar os canais Esquerdo e Direito nas Configurações de Som do Windows, conferir o volume físico no fio/concha e garantir o encaixe completo do plugue P2.',
      eliminates:
        'Normalizar o áudio após esse ajuste elimina defeito físico no headset e falha de driver; manter o som abafado ou unilateral elimina desajuste simples de balanço ou plugue mal encaixado.',
      riskIfSkipped:
        'Solicitar a troca de um fone perfeitamente funcional apenas porque o Canal Direito estava em 10% no Windows ou porque o pino P2 ficou 2 milímetros para fora da entrada.',
      beginnerTip:
        'Em conectores P2 (3,5 mm), empurre até sentir o encaixe firme no fundo: um pino parcialmente inserido faz contato só em um anel metálico e joga o áudio para um único lado.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Áudio restaurado ao igualar balanço e encaixe',
        output:
          'Win + I › Sistema › Som › Dispositivo de saída:\nCanal Esquerdo: 100% | Canal Direito: 100% (estava em 15%)\nPlugue P2 encaixado até o fim → som limpo e igual nos dois lados',
        cue: 'O retorno imediato do áudio equilibrado confirma causa puramente de ajuste de balanço, volume físico no cabo ou encaixe parcial do plugue.',
      },
      abnormal: {
        label: 'Balanço igual e plugue firme, mas som continua falhando',
        output:
          'Canal Esquerdo: 100% | Canal Direito: 100% · conector P2 firme\nTeste do Windows segue abafado ou mudo em um dos lados',
        cue: 'Com balanço e encaixe conferidos, a causa aponta para Aprimoramentos de áudio, fone Bluetooth preso em perfil Hands-Free mono ou rompimento interno do cabo do fone.',
      },
      tip: 'Para tirar a dúvida entre cabo do fone partido e saída do notebook com defeito, basta comparar o áudio com outro fone ou com os alto-falantes internos do próprio notebook.',
    },
  },
  'video_trava.start': {
    learn: {
      purpose:
        'Medir no Gerenciador de Tarefas (taskmgr) se CPU ou Memória RAM estão acima de 85% durante a videoconferência antes de culpar a internet ou o Wi-Fi.',
      eliminates:
        'CPU e RAM folgadas eliminam gargalo de processamento local e direcionam para rede/GPU; uso sustentado acima de 85% explica cortes de voz e vídeo sem precisar alterar configurações de rede.',
      riskIfSkipped:
        'Trocar cabo de rede, reiniciar roteador ou abrir chamado para Infraestrutura de Redes enquanto o notebook está sufocado com 95% de memória RAM e dezenas de abas abertas.',
      beginnerTip:
        'Acompanhe a guia Desempenho por cerca de 30 segundos com a chamada aberta: picos rápidos de 2 segundos são normais, mas ficar preso acima de 85% trava a codificação de áudio e vídeo em tempo real.',
      beginnerTerms: ['RAM (Memória)'],
    },
    example: {
      normal: {
        label: 'CPU e Memória com folga durante a chamada',
        output:
          'taskmgr › Desempenho (30s com reunião aberta):\nCPU: 32%  |  Memória: 56% (9,0 / 16,0 GB)\nAinda assim a voz corta ou a imagem congela',
        cue: 'A folga de processamento e RAM descarta saturação da estação e leva o diagnóstico para o teste de sinal Wi-Fi, largura de banda e câmera.',
      },
      abnormal: {
        label: 'CPU ou Memória acima de 85% na chamada',
        output:
          'taskmgr › Desempenho (30s com reunião aberta):\nCPU: 95%  |  Memória: 92% (38 abas no navegador + fundo virtual HD)',
        cue: 'O equipamento está sem fôlego para processar vídeo em tempo real; feche programas e abas dispensáveis, desative desfoque/fundo virtual e conecte o carregador antes de testar rede.',
      },
      tip: 'Em notebooks fora da tomada, o modo “Economia de Bateria” reduz bastante o desempenho da CPU — plugar a fonte e mudar para o modo Equilibrado frequentemente devolve fluidez imediata à chamada.',
    },
  },
  'video_trava.rede_teste': {
    learn: {
      purpose:
        'Usar netsh wlan show interfaces e o teste de desligar a própria câmera por 30 segundos para separar instabilidade de Wi-Fi/largura de banda de travamento gráfico do aplicativo.',
      eliminates:
        'Sinal abaixo de 70% (ou melhora imediata da voz ao desligar a câmera) confirma gargalo de rede/Wi-Fi/VPN; rede cabeada ou Wi-Fi forte sem melhora ao cortar o vídeo descarta banda e isola aceleração de hardware/driver gráfico.',
      riskIfSkipped:
        'Acionar a equipe de Redes para uma estação cabeada cujo problema é aceleração de GPU no Teams, ou reinstalar drivers de vídeo enquanto o notebook tenta fazer videoconferência a 48% de sinal em 2,4 GHz.',
      beginnerTip:
        'No netsh wlan show interfaces, olhe duas linhas juntas: “Sinal” (procure acima de 70%–75%) e “Tipo de rádio” (802.11n/2,4 GHz sofre muito mais interferência em escritórios que 802.11ac/ax em 5 GHz).',
      beginnerTerms: ['Latência', 'VPN', 'Driver'],
    },
    example: {
      normal: {
        label: 'Rede estável/forte e desligar câmera não resolve',
        output:
          'netsh wlan show interfaces:\n  Tipo de rádio : 802.11ax (5 GHz)\n  Sinal         : 88% (ou conectado por cabo Ethernet)\nCâmera desligada por 30s → vídeo recebido segue congelando',
        cue: 'Link forte sem alívio ao poupar banda descarta falta de conexão e aponta conflito de aceleração de hardware (GPU), cache do aplicativo ou driver de vídeo desatualizado.',
      },
      abnormal: {
        label: 'Sinal Wi-Fi fraco ou voz estabiliza sem câmera',
        output:
          'netsh wlan show interfaces:\n  Tipo de rádio : 802.11n (2,4 GHz)\n  Sinal         : 48%\nAo desligar a própria câmera, a voz deixa de picotar na hora',
        cue: 'Sinal abaixo de 70%, interferência em 2,4 GHz ou alívio ao cortar o upload de vídeo evidencia gargalo de Wi-Fi, latência ou VPN congestionada — priorize cabo Ethernet ou 5 GHz e pause uploads.',
      },
      tip: 'Durante uma reunião crítica, desligar a própria câmera e ativar “Desativar vídeo de entrada” no Teams economiza muita banda na hora e garante áudio contínuo até migrar para cabo ou sinal melhor.',
    },
  },
  'excel.start': {
    learn: {
      purpose:
        'Comparar a abertura de uma Pasta de Trabalho em Branco com a planilha problemática para separar um defeito específico do arquivo de uma falha geral do aplicativo Excel.',
      eliminates:
        'Pasta em branco funcionando rápido elimina corrupção do Office e suplemento travando o Excel; travamento até em planilha vazia elimina defeito daquele arquivo e direciona para o Modo de Segurança (/safe).',
      riskIfSkipped:
        'Rodar Reparo do Microsoft 365 ou reinstalar o Office inteiro quando o problema era apenas uma planilha de 48 MB na pasta de rede ou bloqueada pelo Modo de Exibição Protegido.',
      beginnerTip:
        'Ao comparar, repare também onde o arquivo problemático está salvo: planilhas grandes abertas direto de compartilhamentos de rede (SMB) ou baixadas por e-mail são as campeãs de lentidão e travas.',
      beginnerTerms: ['SMB'],
    },
    example: {
      normal: {
        label: 'Excel em branco normal; falha só nesta planilha',
        output:
          'Pasta de Trabalho em Branco → abre e edita em 1 segundo\nFechamento_Mensal.xlsx (48 MB na rede) → congela por 2 minutos',
        cue: 'O aplicativo Excel está saudável; o diagnóstico concentra-se no arquivo específico para checar faixa de Modo Protegido, tamanho, vínculos externos ou corrupção.',
      },
      abnormal: {
        label: 'Qualquer planilha, até vazia, trava ou fecha o Excel',
        output:
          'Menu Iniciar › Excel › Pasta de Trabalho em Branco\nCongela em “(Não está respondendo)” ou fecha sozinho antes de digitar',
        cue: 'O problema afeta o programa como um todo e não um documento isolado, exigindo abrir o Excel limpo com excel /safe para testar suplementos.',
      },
      tip: 'Se a planilha com problema estiver em uma pasta de rede, teste copiar uma versão temporária para C:\\Temp mais adiante — nunca sobrescreva o original da equipe durante testes.',
    },
  },
  'excel.protegido': {
    learn: {
      purpose:
        'Verificar se o topo do Excel exibe a faixa amarela de Modo de Exibição Protegido ou barra vermelha de macros bloqueadas pela “Marca da Web” do Windows.',
      eliminates:
        'Presença da faixa de proteção descarta corrupção do arquivo e aponta bloqueio de origem externa; abertura sem faixa, porém lenta, em branco ou com erro, descarta bloqueio da Marca da Web e direciona para reparo/links da planilha.',
      riskIfSkipped:
        'Habilitar edição ou macros às cegas em uma planilha maliciosa recebida de desconhecido — ou tentar “Abrir e Reparar” uma planilha saudável que só estava bloqueada em Propriedades.',
      beginnerTip:
        'Antes de orientar “Desbloquear” em Propriedades ou clicar em “Habilitar Edição”, sempre confirme com o usuário quem enviou o arquivo e se ele realmente esperava essa planilha.',
      beginnerTerms: ['GPO (Diretiva de Grupo)'],
    },
    example: {
      normal: {
        label: 'Abre sem faixa de proteção, mas trava ou dá erro',
        output:
          'Sem barra amarela/vermelha abaixo do menu do Excel\nPlanilha abre lenta, tela cinza/em branco ou exibe erro de conteúdo corrompido',
        cue: 'Não há bloqueio por Modo Protegido; a causa tende a ser planilha pesada na rede, vínculos externos quebrados, janela oculta (Exibir › Reexibir) ou estrutura danificada.',
      },
      abnormal: {
        label: 'Faixa amarela de proteção ou macros bloqueadas',
        output:
          'Topo do Excel (faixa amarela):\n“MODO DE EXIBIÇÃO PROTEGIDO — Arquivos da Internet podem conter vírus. [Habilitar Edição]”\n(ou faixa vermelha bloqueando execução de macros)',
        cue: 'O Windows marcou o anexo/download como potencialmente inseguro; valide a autenticidade do remetente com o usuário antes de desbloquear o arquivo em Propriedades › Geral.',
      },
      tip: 'Se houver qualquer suspeita sobre o remetente ou sobre macros inesperadas na planilha, nunca desbloqueie — interrompa e encaminhe o arquivo para Segurança da Informação.',
    },
  },
  'excel.safe': {
    learn: {
      purpose:
        'Iniciar o Excel em Modo de Segurança (excel /safe), sem suplementos nem personalizações, para descobrir se algum complemento de terceiros está derrubando o programa.',
      eliminates:
        'Funcionar rápido em /safe elimina instalação corrompida do Office e aponta suplementos COM ou aceleração gráfica; continuar travando em /safe descarta suplementos como causa principal e direciona para impressora padrão e Reparo do Office.',
      riskIfSkipped:
        'Reinstalar o Microsoft 365 inteiro por causa de um suplemento de ERP/PDF incompatível, ou perder tempo desativando suplementos um por um quando o Office falha até em Modo de Segurança.',
      beginnerTip:
        'Feche todas as janelas abertas do Excel antes de rodar Windows + R › excel /safe e confirme se a barra de título realmente exibe “Excel (Modo de Segurança)” — caso contrário, o comando abriu no modo normal.',
    },
    example: {
      normal: {
        label: 'Excel funciona rápido e estável em /safe',
        output:
          'Win + R › excel /safe\nBarra de título: “Excel (Modo de Segurança)”\nAbre instantaneamente, permite digitar e salvar sem congelar',
        cue: 'A estabilidade sem complementos aponta fortemente para um suplemento COM de terceiros (ERP, PDF, BI) ou conflito de aceleração gráfica de hardware.',
      },
      abnormal: {
        label: 'Continua travando ou fechando mesmo em /safe',
        output:
          'Win + R › excel /safe\nBarra de título: “Excel (Modo de Segurança)”\nMesmo limpo, congela ao abrir ou fecha inesperadamente',
        cue: 'Falhar sem suplementos direciona o atendimento para verificar impressora padrão offline (que o Excel consulta ao abrir), espaço em disco C: e Reparo Rápido do Office.',
      },
      tip: 'Ao desabilitar suplementos COM para testar, anote exatamente quais estavam marcados antes — assim você reativa os conectores corporativos oficiais um a um sem perder a configuração do setor.',
    },
  },
  'officeativ.start': {
    learn: {
      purpose:
        'Conferir em Arquivo › Conta no Word ou Excel se a conta corporativa correta está autenticada e qual é o status exato exibido em Informações do Produto.',
      eliminates:
        'Encontrar o aplicativo desconectado ou logado com conta pessoal (Gmail/Outlook.com) elimina falta de licença corporativa; confirmar o e-mail corporativo correto conectado elimina erro de conta trocada.',
      riskIfSkipped:
        'Abrir chamado para compra ou revisão de licença Microsoft 365 quando o usuário estava apenas logado com um e-mail pessoal ou desconectado após troca de senha.',
      beginnerTip:
        'Olhe os dois lados da tela Arquivo › Conta: à esquerda aparece quem está logado (Informações do Usuário) e à direita aparece o plano ativo ou o aviso de “Produto Não Licenciado”.',
      beginnerTerms: ['Entra ID'],
    },
    example: {
      normal: {
        label: 'E-mail corporativo conectado, mas acusa sem licença',
        output:
          'Word › Arquivo › Conta:\nInformações do Usuário: ana.silva@empresa.com.br\nInformações do Produto: Produto Não Licenciado / Aviso de ativação',
        cue: 'A conta corporativa correta já está conectada, permitindo avançar para verificar se há alerta amarelo de sessão expirada ou falta real de licença desktop.',
      },
      abnormal: {
        label: 'Desconectado ou logado com conta pessoal',
        output:
          'Word › Arquivo › Conta:\nInformações do Usuário: joao.silva@gmail.com (ou botão [Entrar])\nFaixa vermelha: “Produto Não Licenciado — recursos desabilitados”',
        cue: 'O Office busca a assinatura na conta conectada; sair da conta pessoal e pedir ao titular para entrar com o e-mail corporativo (sem nunca pedir a senha dele) restaura a ativação.',
      },
      tip: 'Depois de o titular entrar com a conta corporativa e concluir o MFA, feche todos os aplicativos do Office abertos (Word, Excel, PowerPoint e Outlook) e reabra para recarregar o token de licença.',
    },
  },
  'officeativ.aviso': {
    learn: {
      purpose:
        'Distinguir um alerta amarelo de erro de conta / pedido repetido de login (token expirado) de uma mensagem direta de “Produto Não Licenciado” ou “Assinatura Expirada”.',
      eliminates:
        'Presença do alerta amarelo ou loop de senha elimina falta de licença no tenant e aponta credencial/token expirado no Windows; ausência de pedido de login elimina erro de sessão simples e aponta licenciamento Microsoft 365.',
      riskIfSkipped:
        'Escalar para Acessos/Licenciamento um caso que se resolvia renovando o token no Windows — ou ficar limpando credenciais em loop quando o usuário tem apenas licença Web (F1/E1) sem Office desktop.',
      beginnerTip:
        'Um bom teste rápido nessa tela é clicar em “Atualizar Licença”: se abrir uma janela pedindo login que fecha sem concluir ou repetir a solicitação de senha, o problema é sessão/token preso.',
      beginnerTerms: ['Entra ID'],
    },
    example: {
      normal: {
        label: 'Sem erro de conta; informa falta de licença',
        output:
          'Arquivo › Conta:\nConta corporativa autenticada sem triângulo amarelo\nInformações do Produto: “Produto Não Licenciado” ou “Assinatura expirada”',
        cue: 'A autenticação está limpa, indicando provável plano sem aplicativos desktop (ex.: F1/E1) ou licença removida; confira em portal.office.com › Assinaturas e use o Office Web como contingência.',
      },
      abnormal: {
        label: 'Alerta amarelo “Entrar para corrigir” ou loop de login',
        output:
          'Arquivo › Conta › Erro na conta:\n“⚠ Não conseguimos verificar sua assinatura. [Entrar para corrigir]”\nAtualizar Licença abre pop-up de senha que fecha sem autenticar',
        cue: 'Caracteriza token expirado no Entra ID ou credencial antiga do Office presa no Windows (muito comum após troca de senha), corrigível renovando o login e removendo entradas antigas do Office no Gerenciador de Credenciais.',
      },
      tip: 'Jamais utilize scripts KMS não oficiais, chaves da internet ou ativadores piratas para sumir com o aviso — além de violarem conformidade corporativa, costumam instalar malware.',
    },
  },
  'navegador.start': {
    learn: {
      purpose:
        'Testar o site afetado em uma janela anônima/InPrivate (Ctrl + Shift + N), que ignora cache acumulado, cookies antigos e quase todas as extensões do perfil.',
      eliminates:
        'Carregamento limpo na janela anônima elimina queda do servidor, bloqueio de rede/proxy e falha do Windows, isolando sujeira no perfil local; falha também na anônima elimina cache/cookies como causa única.',
      riskIfSkipped:
        'Abrir incidente de indisponibilidade de portal ou limpar senhas salvas do usuário sem necessidade quando apenas cookies antigos ou uma extensão travavam o carregamento.',
      beginnerTip:
        'Na janela anônima, digite o endereço oficial do sistema manualmente (em vez de copiar um link com parâmetros antigos) para garantir um teste limpo de sessão.',
      beginnerTerms: ['Proxy'],
    },
    example: {
      normal: {
        label: 'Site carrega rápido e sem erro na janela anônima',
        output:
          'Chrome normal → Portal interno fica girando ou em loop de login\nChrome Anônimo (Ctrl + Shift + N) → Portal abre completo em 2 segundos',
        cue: 'O bom funcionamento no modo anônimo prova que site e rede estão saudáveis, direcionando para limpar apenas cache e cookies (preservando senhas) e revisar extensões.',
      },
      abnormal: {
        label: 'Falha, lentidão ou abas estranhas persistem na anônima',
        output:
          'Chrome Anônimo (Ctrl + Shift + N):\nSite segue travando, navegador muito pesado ou novas abas estranhas abrem',
        cue: 'Como o sintoma sobrevive fora do perfil comum, é preciso checar primeiro indícios de adware/notificações abusivas e depois consumo de memória RAM ou aceleração gráfica.',
      },
      tip: 'Ao limpar dados de navegação com Ctrl + Shift + Del na janela normal, confirme sempre que “Senhas” e “Preenchimento automático” permanecem desmarcados para não apagar acessos salvos.',
    },
  },
  'navegador.popups': {
    learn: {
      purpose:
        'Distinguir comportamento suspeito de segurança (propagandas invasivas, redirecionamentos, alertas falsos de vírus e extensões estranhas) de lentidão comum por excesso de abas ou RAM.',
      eliminates:
        'Identificar pop-ups falsos e extensões não reconhecidas coloca segurança/contenção na frente de ajustes de desempenho; descartar sinais suspeitos libera otimização de memória e aceleração gráfica.',
      riskIfSkipped:
        'Tratar como simples lentidão um navegador com extensão maliciosa ou notificações fraudulentas, deixando o usuário exposto a clicar em falsos suportes técnicos ou páginas de phishing.',
      beginnerTip:
        'A maioria dos avisos “Seu PC tem 5 vírus!” no canto direito do Windows vem de sites aos quais o usuário clicou em “Permitir notificações” sem querer — confira Notificações do site e chrome://extensions / edge://extensions.',
      beginnerTerms: ['RAM (Memória)'],
    },
    example: {
      normal: {
        label: 'Sem anúncios suspeitos; apenas lentidão ou travamento',
        output:
          'chrome://extensions → apenas extensões corporativas conhecidas\nSem pop-ups ou troca de buscador · 42 abas abertas puxando 4,2 GB de RAM',
        cue: 'Descartado comprometimento por notificações ou adware, o foco passa para o Gerenciador de Tarefas do navegador (Shift + Esc), economia de memória e teste da aceleração gráfica.',
      },
      abnormal: {
        label: 'Pop-ups invasivos, redirecionamentos ou alertas falsos',
        output:
          'Nova aba aberta sozinha + aviso no canto da tela:\n“ALERTA: 5 vírus detectados! Clique aqui para limpar agora”\nBuscador padrão trocado e extensão desconhecida ativa',
        cue: 'Indício claro de notificação abusiva, extensão indesejada ou adware: não clique em nada dentro do pop-up, revogue notificações, remova extensões suspeitas e acione antivírus/Segurança se houve clique.',
      },
      tip: 'Se uma página fraudulenta travar a tela inteira impedindo fechar a aba, nunca clique nos botões dela — encerre o navegador com segurança pelo Gerenciador de Tarefas (Ctrl + Shift + Esc).',
    },
  },
  'pdf.start': {
    learn: {
      purpose:
        'Abrir um segundo arquivo PDF simples e conhecido no mesmo computador para separar defeito em um documento específico de falha no Adobe Reader ou na associação padrão do Windows.',
      eliminates:
        'Quando outros PDFs abrem bem, elimina problema no leitor instalado e na associação .pdf; quando nenhum PDF abre, elimina corrupção de um arquivo isolado e foca no leitor.',
      riskIfSkipped:
        'Reinstalar o Adobe Acrobat Reader inteiro por causa de uma única nota fiscal baixada incompleta (0 KB), ou pedir reenvio de vários arquivos enquanto o processo AcroRd32.exe estava travado.',
      beginnerTip:
        'Se nenhum PDF abrir no Adobe Reader e o usuário tiver urgência para ler o documento, clique com o botão direito › Abrir com › Microsoft Edge como contingência imediata enquanto resolve o leitor.',
    },
    example: {
      normal: {
        label: 'Outros PDFs abrem normalmente; só este falha',
        output:
          'Manual_Interno.pdf (1,2 MB) → abre rápido no Adobe Reader\nNota_Fiscal_402.pdf → erro ao abrir ou alerta de assinatura digital',
        cue: 'O leitor instalado funciona bem, isolando o diagnóstico nesse documento específico (validação de assinatura digital ou download/arquivo corrompido).',
      },
      abnormal: {
        label: 'Nenhum PDF abre ou o leitor trava para todos',
        output:
          'Testados 2 arquivos PDF conhecidos:\nAdobe Reader congela na tela inicial ou fecha sozinho para qualquer arquivo',
        cue: 'A falha generalizada aponta processo do leitor travado no Gerenciador de Tarefas, instalação danificada ou associação padrão de arquivos .pdf quebrada.',
      },
      tip: 'Mesmo após fechar a janela do Adobe Reader, um processo preso (AcroRd32.exe ou Acrobat.exe) pode continuar invisível no Gerenciador de Tarefas bloqueando todos os PDFs seguintes.',
    },
  },
  'pdf.assinatura': {
    learn: {
      purpose:
        'Separar um PDF que abre para leitura mas exibe alerta no selo de assinatura digital (“Validade desconhecida” ou X vermelho) de um arquivo que nem abre, fica em branco ou está corrompido.',
      eliminates:
        'Conteúdo legível com erro só no selo elimina download de 0 KB e foca na cadeia ICP-Brasil/Adobe Reader; arquivo que não abre elimina questão de certificado e aponta download quebrado, bloqueio ou senha.',
      riskIfSkipped:
        'Pedir novo arquivo sem necessidade quando o usuário apenas abriu o PDF no Chrome/Edge (que não valida cadeias ICP-Brasil), ou pior, marcar um certificado desconhecido como confiável para sumir com o alerta.',
      beginnerTip:
        'Sempre leia o motivo exato no Painel de Assinaturas do Adobe Reader: “Validade desconhecida” geralmente é cadeia de certificados ausente/relógio errado, enquanto “Documento alterado após assinatura” indica adulteração.',
    },
    example: {
      normal: {
        label: 'PDF abre legível; falha apenas na validação do selo',
        output:
          'Adobe Acrobat Reader › Painel de Assinaturas:\nTexto e páginas exibidos normalmente\nBarra: “⚠ Pelo menos uma assinatura tem problemas — Validade desconhecida”',
        cue: 'O arquivo está legível e o ajuste envolve validá-lo no Adobe Reader (não no navegador), conferir data/hora do Windows, integração com certificados do sistema ou portal oficial do ITI.',
      },
      abnormal: {
        label: 'Arquivo não abre, páginas em branco ou danificado',
        output:
          'Adobe Reader:\n“Não foi possível abrir o arquivo porque não é compatível ou está danificado”\nPropriedades › Tamanho: 0 KB (ou solicita senha para abrir)',
        cue: 'O próprio conteúdo do arquivo não pode ser lido, indicando download interrompido, Marca da Web bloqueada, erro na geração pelo sistema emissor ou proteção por senha.',
      },
      tip: 'Nunca desative o Modo Protegido do leitor nem adicione manualmente um certificado desconhecido à lista de confiáveis em contratos, procurações ou documentos fiscais.',
    },
  },
  'teamsmsg.start': {
    learn: {
      purpose:
        'Comparar as mensagens e o indicador de presença no Teams Web (teams.microsoft.com) com o aplicativo desktop instalado para isolar se a falha é local ou do serviço/conta.',
      eliminates:
        'Teams Web atualizado elimina queda da Microsoft, bloqueio de conta e problema de rede, isolando o aplicativo instalado; falha também na versão web elimina cache local do app como causa única.',
      riskIfSkipped:
        'Redefinir ou reinstalar o Teams desktop durante uma instabilidade geral do Microsoft 365 ou quando a conta estava com senha expirada/MFA pendente — perdendo tempo e mantendo o usuário sem contingência.',
      beginnerTip:
        'Peça ao próprio titular para autenticar em teams.microsoft.com; além de fechar o diagnóstico em menos de um minuto, o Teams Web já serve de contingência imediata se houver reunião prestes a começar.',
      beginnerTerms: ['Entra ID', 'VPN', 'Proxy'],
    },
    example: {
      normal: {
        label: 'Teams Web em dia; só o aplicativo desktop congelou',
        output:
          'teams.microsoft.com (Edge/Chrome) → 6 mensagens novas às 10:15 · Status: Disponível\nTeams Desktop → parado nas conversas de ontem · Status preso em Ausente',
        cue: 'A conta e o serviço estão sincronizando normalmente na nuvem; o tratamento se concentra em sair completamente do app pela bandeja do relógio, reparar ou redefinir o Teams conforme procedimento da TI.',
      },
      abnormal: {
        label: 'Teams Web também não atualiza ou dá erro de acesso',
        output:
          'teams.microsoft.com (Edge/Chrome) → erro de autenticação ou chats sem atualizar\nMesmo atraso observado no aplicativo desktop',
        cue: 'Quando a falha se repete no navegador, a origem está na sessão/MFA da conta, relógio fora de hora, bloqueio de rede/VPN/proxy ou incidente coletivo no Microsoft 365.',
      },
      tip: 'Antes de usar a opção “Redefinir” no Teams desktop, garanta que o usuário salvou rascunhos e consegue autenticar novamente com MFA, e confirme se o procedimento interno autoriza essa ação.',
    },
  },
  'sharepoint.start': {
    learn: {
      purpose:
        'Testar a edição ou criação de arquivo diretamente no site do SharePoint pelo navegador para separar falta de permissão na nuvem de travamento no sincronizador OneDrive do Windows.',
      eliminates:
        'Conseguir editar normalmente pelo navegador elimina erro de permissão, check-out e bloqueio do site, isolando o cliente OneDrive local; ver somente leitura ou acesso negado na web elimina o sincronizador local.',
      riskIfSkipped:
        'Redefinir o OneDrive do computador e forçar reindexação de gigabytes de arquivos quando o usuário na verdade só tinha permissão de Leitura na biblioteca do SharePoint.',
      beginnerTip:
        'Se o usuário conseguir editar no navegador, já oriente que ele pode trabalhar online ali mesmo enquanto você destrava a pasta sincronizada no Explorador, evitando atrasos na entrega.',
      beginnerTerms: ['Entra ID'],
    },
    example: {
      normal: {
        label: 'Edita normalmente pelo site no navegador',
        output:
          'SharePoint no Edge/Chrome:\nBotão [+ Novo] ativo · documento abre e salva online sem erro\nPasta sincronizada no Explorador do Windows → falha ao salvar/subir',
        cue: 'A permissão na biblioteca está válida; a causa está na sincronização local do OneDrive, cujo status deve ser verificado no ícone da nuvem perto do relógio.',
      },
      abnormal: {
        label: 'No navegador também está somente leitura ou negado',
        output:
          'SharePoint no Edge/Chrome:\nBarra superior: “Somente leitura” · ícone de cadeado ou “Acesso negado”\n(ou arquivo com seta verde de Check-out feito por outro colega)',
        cue: 'O bloqueio está na própria biblioteca ou em um arquivo reservado (check-out), exigindo ajuste de permissão pelo proprietário do site/equipe de Acessos em vez de mexer no PC.',
      },
      tip: 'Confira no canto superior direito do navegador se a pessoa está autenticada com a conta corporativa correta — navegadores com dois perfis às vezes abrem links do SharePoint na conta errada.',
    },
  },
  'sharepoint.icone': {
    learn: {
      purpose:
        'Ler os avisos exibidos no ícone azul da nuvem do OneDrive na bandeja do relógio para descobrir se há um bloqueio específico apontado pelo próprio sincronizador ou se o cliente travou/sumiu.',
      eliminates:
        'Alerta claro no OneDrive elimina necessidade de reset global e aponta exatamente o arquivo, pausa ou falta de espaço; ícone ausente ou preso em “Procurando alterações” indica serviço parado ou índice travado.',
      riskIfSkipped:
        'Apagar pastas locais ou rodar onedrive.exe /reset sem perceber que a sincronização estava apenas pausada ou bloqueada por um único arquivo com caractere inválido — arriscando perder alterações locais pendentes.',
      beginnerTip:
        'Antes de qualquer ação mais pesada no OneDrive, nunca apague manualmente a pasta sincronizada no Explorador sem confirmar que todas as alterações locais pendentes já foram preservadas.',
    },
    example: {
      normal: {
        label: 'Sem erro específico, ícone sumiu ou travado em “Procurando”',
        output:
          'Bandeja do relógio (^):\nNuvem azul do OneDrive ausente\nou presa há muito tempo em “Procurando alterações” sem listar conflito',
        cue: 'O sincronizador parou ou perdeu o vínculo/índice local; reabra o OneDrive pelo Menu Iniciar e, se precisar redefinir, preserve primeiro todas as alterações locais pendentes em local autorizado.',
      },
      abnormal: {
        label: 'Nuvem do OneDrive mostra erro, pausa ou conflito',
        output:
          'Bandeja do relógio › OneDrive (X vermelho):\n“Não é possível sincronizar — O nome do arquivo ou pasta é muito longo”\n(ou “Sincronização pausada” / “Espaço em disco insuficiente”)',
        cue: 'O próprio OneDrive apontou o gargalo na fila; retome a sincronização, libere espaço em C: ou alinhe com o dono do conteúdo antes de encurtar nomes em bibliotecas compartilhadas.',
      },
      tip: 'Em bibliotecas compartilhadas de equipe, nunca renomeie pastas por conta própria para encurtar caminho sem validar com o responsável — isso pode quebrar links usados por outros setores.',
    },
  },
  'anexo.start': {
    learn: {
      purpose:
        'Conferir a extensão real do arquivo anexado e o aviso do Outlook/NDR para identificar se ele foi barrado automaticamente por política antimalware (executáveis e scripts).',
      eliminates:
        'Identificar extensão executável (.exe, .bat, .js, .vbs, .iso) elimina erro de tamanho e falha do Outlook; confirmar arquivo comum (PDF, planilha, imagem) elimina bloqueio por tipo e direciona para checar tamanho.',
      riskIfSkipped:
        'Tentar reenviar o mesmo e-mail várias vezes ou — erro grave de segurança — renomear a extensão ou compactar com senha para driblar o antivírus do servidor de e-mail.',
      beginnerTip:
        'No Windows, extensões conhecidas costumam vir ocultas: ative Exibir › Mostrar › “Extensões de nomes de arquivos” no Explorador para enxergar casos enganosos como “Relatorio.pdf.exe”.',
    },
    example: {
      normal: {
        label: 'Arquivo comum de trabalho (PDF, Office, imagem)',
        output:
          'Propriedades › Tipo de arquivo: Documento PDF (.pdf) ou Planilha (.xlsx)\nSem aviso de anexo inseguro ou tipo bloqueado na NDR',
        cue: 'O formato é permitido pelas políticas de mensageria, descartando filtro de extensão perigosa e seguindo para conferir o tamanho total dos anexos em MB.',
      },
      abnormal: {
        label: 'Extensão executável, script ou barrada por segurança',
        output:
          'Propriedades › Nome: Instalador.exe (ou Script.bat / Imagem.iso)\nOutlook / NDR: “O Outlook bloqueou o acesso aos seguintes anexos potencialmente inseguros”',
        cue: 'Trata-se de bloqueio automático de segurança do servidor de e-mail; oriente usar o canal corporativo aprovado (SharePoint/repositório) sem jamais renomear a extensão para burlar o filtro.',
      },
      tip: 'Mesmo arquivos .zip podem ser bloqueados pelo filtro de e-mail se contiverem executáveis ou scripts lá dentro — leia sempre a mensagem de devolução (NDR) completa.',
    },
  },
  'anexo.tamanho': {
    learn: {
      purpose:
        'Somar o tamanho real de todos os anexos em Propriedades e checar se ultrapassam a faixa segura (~20 MB) ou o limite informado pelo servidor de e-mail.',
      eliminates:
        'Anexo acima do limite elimina defeito na conta ou no Outlook e aponta envio por link seguro na nuvem; anexo pequeno e comum que falha elimina estouro de tamanho e direciona para falha geral de envio.',
      riskIfSkipped:
        'Deixar uma mensagem de 35 MB presa tentando sair em loop na Caixa de Saída (travando até os e-mails comuns) ou culpar o Outlook por um limite rígido do Exchange/servidor destinatário.',
      beginnerTip:
        'Lembre da regra dos 30%: a codificação do protocolo de e-mail (Base64) aumenta o tamanho do anexo em cerca de um terço, então um arquivo de 19–20 MB já pode estourar um limite de 25 MB.',
    },
    example: {
      normal: {
        label: 'Anexo pequeno e comum, mas envio ainda falha',
        output:
          'Propriedades › Contrato.pdf — 1,2 MB\nMesmo bem abaixo do limite, e-mail fica preso na Caixa de Saída ou retorna erro',
        cue: 'O tamanho está dentro do permitido, descartando excesso de MB e levando a investigar modo Trabalhando Offline, cota de caixa cheia, destinatário inválido ou erro no servidor.',
      },
      abnormal: {
        label: 'Anexo ou soma ultrapassa 20 MB / limite do servidor',
        output:
          'Propriedades › Apresentacao_Diretoria.pptx — 34,8 MB\nErro Outlook: “O tamanho do anexo excede o limite permitido (25 MB)”',
        cue: 'O limite do servidor foi excedido; remova a mensagem travada da Caixa de Saída, suba o arquivo no OneDrive/SharePoint corporativo e compartilhe um link restrito a pessoas específicas.',
      },
      tip: 'Mesmo quando o servidor da sua empresa aceita até 35 MB, o servidor de e-mail de um cliente externo pode recusar acima de 10–20 MB — usar link seguro com permissão específica evita devolução.',
    },
  },
  'calendario.start': {
    learn: {
      purpose:
        'Comparar os horários e compromissos no Webmail (Outlook Web) com o Outlook instalado e verificar o fuso horário do Windows via tzutil /g.',
      eliminates:
        'Webmail correto elimina erro na caixa da nuvem e isola fuso horário local, modo Trabalhando Offline ou cache .ost do Outlook desktop; erro já presente no webmail elimina o cliente instalado como origem.',
      riskIfSkipped:
        'Recriar o perfil do Outlook ou o arquivo .ost inteiro quando o fuso horário estava errado na conta em nuvem (ou quando bastava corrigir o fuso do Windows visto no tzutil /g).',
      beginnerTip:
        'No terminal, tzutil /g mostra o identificador exato do fuso do Windows: na maior parte do Brasil o esperado é “E. South America Standard Time” (UTC-03:00 Brasília); divergências aí deslocam todas as reuniões.',
    },
    example: {
      normal: {
        label: 'Webmail correto; só o Outlook desktop diverge',
        output:
          'Webmail (navegador): Reunião de Alinhamento às 14:00 (correto)\nOutlook desktop: mesma reunião às 13:00 ou sem atualizar\ntzutil /g → Pacific Standard Time',
        cue: 'A agenda na nuvem está íntegra, isolando o ajuste no fuso horário do Windows/Outlook, no status Trabalhando Offline ou na sincronização local (F9 / cache .ost).',
      },
      abnormal: {
        label: 'No webmail o horário também diverge ou sala falha',
        output:
          'Webmail (navegador): Reunião aparece às 13:00 (errado)\n(ou agenda compartilhada / sala de reunião aparece indisponível também na web)',
        cue: 'Como o erro já existe diretamente no servidor/webmail, a correção deve ser feita no fuso salvo no Outlook Web, na permissão de delegação da agenda ou na política da sala de reunião.',
      },
      tip: 'No Outlook Clássico, confira também o rodapé direito da janela: se aparecer “Trabalhando Offline”, nenhum convite novo entra nem sai até desmarcar essa opção na guia Enviar/Receber.',
    },
  },
  'assinatura.start': {
    learn: {
      purpose:
        'Verificar se o aplicativo alternou recentemente do Outlook Clássico para o Novo Outlook (chave “Novo Outlook” no canto superior direito), cuja arquitetura de assinaturas e regras é diferente.',
      eliminates:
        'Confirmar a troca para o Novo Outlook explica o sumiço súbito de assinaturas locais, pastas .pst e regras de cliente; confirmar que a versão não mudou direciona para assinatura desmarcada, troca de PC ou regras no webmail.',
      riskIfSkipped:
        'Recriar assinaturas e regras manualmente ou procurar arquivos apagados quando desligar a chave do Novo Outlook (se o Clássico for o padrão da empresa) devolve tudo intacto na hora.',
      beginnerTip:
        'Compare o topo da janela: o Outlook Clássico tem a guia “Arquivo” azul à esquerda e guarda assinaturas em %appdata%\\Microsoft\\Signatures; o Novo Outlook tem visual de webmail e salva assinaturas na nuvem.',
    },
    example: {
      normal: {
        label: 'Mesma versão do Outlook de antes',
        output:
          'Outlook Clássico (guia Arquivo visível · chave “Novo Outlook” desligada)\nEm Opções › E-mail › Assinaturas: padrão voltou para “(nenhuma)”',
        cue: 'Sem troca de cliente, o foco é verificar se a assinatura ainda existe na lista para remarcar em Novas mensagens/Respostas, conferir backup de troca de PC ou revisar regras no Webmail.',
      },
      abnormal: {
        label: 'Aplicativo alternou para o Novo Outlook',
        output:
          'Canto superior direito do Outlook:\nChave [●] “Novo Outlook” ativada · barra superior sem guia Arquivo\nAssinaturas locais e regras antigas deixaram de aparecer',
        cue: 'O Novo Outlook não importa automaticamente assinaturas locais nem regras só de cliente; confirme o padrão homologado pela TI para retornar ao Clássico ou cadastrar a assinatura na nuvem.',
      },
      tip: 'Se o usuário relatar que regras desconhecidas apareceram encaminhando ou excluindo e-mails sem explicação, trate imediatamente como suspeita de comprometimento de conta e acione Segurança da Informação.',
    },
  },
  'apptrava.start': {
    learn: {
      purpose:
        'Testar Alt + Tab e o Gerenciador de Tarefas (taskmgr) para confirmar se apenas um aplicativo congelou enquanto o restante do Windows continua respondendo normalmente.',
      eliminates:
        'Windows responsivo elimina travamento geral de sistema operacional, disco em 100% ou falha de vídeo, isolando o problema em um único processo; congelamento total elimina tratamento isolado do aplicativo.',
      riskIfSkipped:
        'Reiniciar o computador inteiro à força por causa de um único programa travado, descartando planilhas, documentos e trabalhos não salvos em outros aplicativos que estavam funcionando bem.',
      beginnerTip:
        'Antes de finalizar um aplicativo marcado como “(Não está respondendo)”, observe por 1 minuto no Gerenciador se o uso de CPU ou Disco dele ainda está oscilando — às vezes ele está apenas terminando de salvar um arquivo grande.',
      beginnerTerms: ['RAM (Memória)'],
    },
    example: {
      normal: {
        label: 'Apenas um aplicativo congelou; Windows responde',
        output:
          'Ctrl + Shift + Esc (taskmgr) abre de imediato:\nSistema_Financeiro (Não está respondendo)\nMenu Iniciar, Explorador e navegador respondem normalmente',
        cue: 'O restante do sistema está saudável, permitindo avaliar se o travamento é pontual ou recorrente sem precisar reiniciar a estação inteira.',
      },
      abnormal: {
        label: 'Computador inteiro congelado ou sem resposta',
        output:
          'Menu Iniciar e Alt + Tab não respondem · mouse travado\ntaskmgr não abre ou exibe CPU/Memória/Disco cravados em 100%',
        cue: 'A paralisação é global do Windows, exigindo aguardar atividade de disco, testar Windows + Ctrl + Shift + B se a imagem congelou e investigar sobrecarga geral do sistema.',
      },
      tip: 'Ao encerrar um programa travado, peça sempre o aval do usuário (pois dados não salvos naquele app podem se perder) e nunca finalize processos críticos do Windows como System, lsass ou csrss.',
    },
  },
  'apptrava.recorrente': {
    learn: {
      purpose:
        'Descobrir se o travamento ou fechamento inesperado é uma ocorrência pontual de agora ou se já se repetiu hoje, cruzando com registros de erro no Visualizador de Eventos (eventvwr.msc).',
      eliminates:
        'Travamento isolado descarta defeito estrutural imediato e permite encerrar/reabrir o processo; quedas repetidas eliminam simples sobrecarga momentânea e apontam bug, módulo corrompido ou driver.',
      riskIfSkipped:
        'Apenas matar o processo e fechar o chamado em um aplicativo que cai a cada 30 minutos, gerando reabertura sem nenhuma evidência de erro coletada no eventvwr.msc para o N2.',
      beginnerTip:
        'Em eventvwr.msc › Logs do Windows › Aplicativo, clique no registro vermelho de “Erro” no minuto exato da queda e anote duas linhas ouro para o N2: “Nome do módulo com falha” e “Código de exceção”.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Travamento pontual e isolado agora na tela',
        output:
          'Primeira ocorrência no dia · usuário conseguiu usar o app normalmente antes\neventvwr.msc › Aplicativo: sem sequência repetida de Application Error',
        cue: 'Trata-se de congelamento momentâneo; após confirmar com o usuário, finalizar apenas esse processo no Gerenciador de Tarefas e reabrir o app costuma restabelecer o uso.',
      },
      abnormal: {
        label: 'Aplicativo trava ou fecha sozinho repetidamente',
        output:
          'eventvwr.msc › Logs do Windows › Aplicativo:\n10:05 · Erro · Application Error (ERP.exe — módulo ucrtbase.dll)\n10:42 · Erro · Application Error (ERP.exe — módulo ucrtbase.dll)',
        cue: 'Quedas repetidas evidenciam falha estrutural (instalação danificada, runtime, complemento ou driver); colete os detalhes do evento, teste com outro arquivo e avalie atualização/reparo.',
      },
      tip: 'Pergunte sempre qual ação exata dispara o fechamento (ex.: clicar em “Exportar PDF” ou abrir um cadastro específico) — essa informação acelera muito a correção pelo suporte de aplicativos.',
    },
  },
  'instalacao.start': {
    learn: {
      purpose:
        'Confirmar se o usuário está tentando instalar ou atualizar pelo catálogo corporativo oficial (Portal da Empresa / Intune ou Central de Software) ou executando um instalador avulso baixado da internet.',
      eliminates:
        'Tentativa por .exe/.msi externo elimina erro do Intune e revela bloqueio padrão de segurança (UAC/AppLocker); tentativa pelo catálogo oficial elimina falta de homologação e foca em espaço em disco, processo aberto ou sincronização.',
      riskIfSkipped:
        'Investigar erros do Intune para um instalador baixado de site aleatório — ou pior, ceder à pressão para rodar um executável não homologado fora da política de segurança da empresa.',
      beginnerTip:
        'Muitos usuários baixam um instalador da internet sem saber que a versão corporativa já existe pronta no Portal da Empresa (Intune) ou Central de Software, onde instala sem pedir senha de administrador.',
      beginnerTerms: ['GPO (Diretiva de Grupo)', 'Entra ID'],
    },
    example: {
      normal: {
        label: 'Pelo catálogo oficial, mas falha ou fica travado',
        output:
          'Portal da Empresa (Intune) › 7-Zip corporativo\nStatus: “Falha na instalação (0x80070643)”',
        cue: 'O software já é homologado e veio da fonte certa; feche processos abertos do próprio aplicativo, confira espaço livre em C: (Get-Volume), sincronize o Portal da Empresa e anote o código de erro.',
      },
      abnormal: {
        label: 'Instalador .exe/.msi avulso baixado de site externo',
        output:
          'Pasta Downloads › Instalador_Externo.exe\nPrompt UAC solicita credencial de administrador ou AppLocker bloqueia execução',
        cue: 'Contas corporativas padrão bloqueiam executáveis externos por segurança e licenciamento; procure o software no catálogo oficial ou abra solicitação formal de homologação.',
      },
      tip: 'Nunca desative antivírus ou SmartScreen nem baixe instaladores de portais de terceiros para contornar o bloqueio — se o software for necessário ao negócio, siga o fluxo de aprovação de TI.',
    },
  },
  'arquivoemuso.start': {
    learn: {
      purpose:
        'Ler o aviso completo de bloqueio do Excel, Word ou Windows para identificar se o nome exibido é de outro colega da equipe, do próprio usuário ou um genérico “outro usuário”.',
      eliminates:
        'Nome de outro colega elimina trava local no computador do usuário e dispensa mexer no servidor de imediato; próprio usuário ou “outro usuário” sem nome elimina uso simultâneo óbvio por colega conhecido.',
      riskIfSkipped:
        'Acionar a equipe de Servidores para derrubar uma sessão SMB ativa enquanto um colega do lado está realmente digitando na planilha — fazendo o colega perder alterações em andamento.',
      beginnerTip:
        'Peça para o usuário não fechar o pop-up antes de ler o nome exato entre aspas: essa única informação decide se o atendimento termina em 1 minuto falando com um colega ou segue para destravar processo/servidor.',
      beginnerTerms: ['SMB'],
    },
    example: {
      normal: {
        label: 'Aviso mostra o nome de outro colega da equipe',
        output:
          'Aviso do Excel:\n“Escala_Plantao.xlsx está bloqueado para edição por ‘Carlos Pereira’.\nDeseja abrir uma cópia somente leitura?”',
        cue: 'Em pastas de rede SMB apenas uma pessoa edita por vez; confirme com o colega citado se já fechou o arquivo e use “Notificar” para receber aviso assim que liberar.',
      },
      abnormal: {
        label: 'Cita o próprio usuário atual ou “outro usuário” sem nome',
        output:
          'Aviso do Excel/Word:\n“Relatorio.xlsx está bloqueado para edição por ‘Maria Souza’” (própria usuária)\nou “está bloqueado para edição por ‘outro usuário’”',
        cue: 'Sem outro colega identificado, o bloqueio tende a ser um processo/prévia local do próprio PC ou uma sessão SMB presa no servidor, exigindo diferenciar os dois casos na próxima etapa.',
      },
      tip: 'Para planilhas que várias pessoas precisam editar ao mesmo tempo todo dia, pastas de rede SMB não são ideais — oriente migrar o arquivo para SharePoint/OneDrive corporativo, que permite coautoria.',
    },
  },
  'arquivoemuso.proprio': {
    learn: {
      purpose:
        'Confirmar se a mensagem de arquivo bloqueado cita o nome do próprio titular que está tentando abri-lo agora ou se exibe “outro usuário” sem nome.',
      eliminates:
        'Nome do próprio usuário aponta trava local (Painel de Visualização do Explorador ou processo oculto do Office), eliminando chamado ao servidor na maioria dos casos; “outro usuário” sem nome com ninguém editando aponta sessão SMB órfã no servidor.',
      riskIfSkipped:
        'Escalar para Infraestrutura fechar arquivo aberto no servidor quando bastava apertar Alt + P no Explorador de Arquivos, ou apagar arquivos ocultos temporários (~$...) na rede com risco de corrupção.',
      beginnerTip:
        'O Painel de Visualização do Explorador (Alt + P) é o campeão de falsos bloqueios: só de deixar o arquivo selecionado com um clique na pasta, o Windows o abre em segundo plano e impede o Excel/Word de editar.',
      beginnerTerms: ['SMB'],
    },
    example: {
      normal: {
        label: 'Aviso cita o nome do próprio usuário logado',
        output:
          'Aviso do Word/Excel:\n“Relatorio.xlsx está bloqueado para edição por ‘Maria Souza’”\n(mesmo nome da usuária atual · Painel de Visualização ativo na pasta)',
        cue: 'Sinal clássico de bloqueio causado pela própria sessão: desative o Painel de Visualização com Alt + P, clique fora do arquivo e verifique processos presos do Excel/Word no Gerenciador de Tarefas.',
      },
      abnormal: {
        label: 'Diz “outro usuário” sem nome e ninguém está editando',
        output:
          'Aviso do Excel/Word:\n“Relatorio.xlsx está bloqueado para edição por ‘outro usuário’”\nConfirmado com a equipe que ninguém está com o arquivo aberto',
        cue: 'Indica trava órfã em Arquivos Abertos (sessão SMB) no servidor de arquivos após queda de rede ou travamento; anote o caminho UNC completo para fechamento controlado pela Infraestrutura.',
      },
      tip: 'Nunca exclua manualmente arquivos ocultos começando com “~$” dentro da pasta compartilhada para tentar destravar o documento — remover o arquivo errado pode corromper dados ou quebrar uma sessão ativa.',
    },
  },
  'zip.start': {
    learn: {
      purpose:
        'Verificar com as extensões de arquivo visíveis no Explorador se o compactado é .zip padrão ou outro formato (.rar, .7z, protegido por senha ou dividido em partes) e se o tamanho passa de 0 KB.',
      eliminates:
        'Confirmar formato .zip elimina falta de descompactador específico e direciona para caminho curto (C:\\Temp) ou novo download; identificar .rar/.7z ou partes elimina erro do extrator nativo do Windows e aponta uso do compactador homologado.',
      riskIfSkipped:
        'Insistir no “Extrair Tudo” do Windows para um arquivo .rar com senha ou dividido em partes, ou achar que um .zip bom está corrompido quando o único obstáculo era o caminho de pastas acima de 260 caracteres.',
      beginnerTip:
        'Ative Exibir › Mostrar › “Extensões de nomes de arquivos” e confira Propriedades › Tamanho antes de extrair: arquivos com 0 KB sempre indicam download interrompido, e caminhos profundos dentro de Downloads/OneDrive quebram o extrator nativo.',
    },
    example: {
      normal: {
        label: 'Formato .zip padrão com erro ao abrir ou extrair',
        output:
          'Explorador (extensões visíveis): Notas_Fiscais.zip — 14 MB\nAo abrir: “A Pasta Compactada (zipada) é inválida” ou erro de caminho longo',
        cue: 'Em .zip padrão, valide se o arquivo é confiável e maior que 0 KB, copie para um caminho curto como C:\\Temp para evitar o limite de 260 caracteres ou teste extrair no 7-Zip homologado.',
      },
      abnormal: {
        label: 'Formato .rar, .7z, protegido por senha ou em partes',
        output:
          'Explorador (extensões visíveis):\nBackup_Setor.rar · Documentos.7z (com senha)\nou Backup.part1.rar + Backup.part2.rar',
        cue: 'O extrator nativo do Windows não lida bem com .rar/.7z, senhas ou volumes divididos; reúna todas as partes na mesma pasta e use o compactador corporativo homologado (como 7-Zip via catálogo oficial).',
      },
      tip: 'Anexos .zip e .rar de remetentes desconhecidos são um dos principais vetores de malware — nunca extraia nem execute arquivos compactados inesperados sem confirmar a origem.',
    },
  },
}
