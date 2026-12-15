import { q, result, type Flow } from '../model'

export const multiVendorFlows: Flow[] = [
  {
    id: 'diagnostico_fabricante',
    title: 'Diagnóstico embarcado e códigos de LED/bipe (Dell/Lenovo/HP)',
    description:
      'Anotar sequência de LEDs/bipes, rodar ePSA/Lenovo/HP Diagnostics e coletar Service Tag sem violar garantia.',
    keywords:
      'dell lenovo hp epsa uefi diagnostico embarcado led bipe piscando post service tag serial number garantia warranty failure id validation code',
    category: 5,
    icon: 'cpu',
    tier: 'N2',
    platform: 'Multiplataforma',
    specialty: 'hardware-fabricantes',
    nodes: {
      start: q(
        'O equipamento conclui o POST inicial (exibe o logo do fabricante ou abre o menu UEFI/Boot) sem travar em código de LED ou bipe?',
        [
          'Antes de forçar o desligamento, observe os LEDs de energia, carga ou Caps Lock e ouça eventuais bipes curtos/musicais logo após pressionar o botão Power.',
          'Se houver padrão repetitivo (ex.: Dell 2 âmbar + 4 brancos; HP Caps Lock piscando longas + curtas; Lenovo melodia de bipe), anote a contagem exata e o Service Tag/Serial da etiqueta externa.',
          'Se a tela acender e exibir o logo, teste a tecla de diagnóstico/boot do fabricante: Dell F12 (ou Fn + Power), Lenovo F10 (ou Enter › F10) e HP F2 (ou Esc › F2).',
        ],
        'Separar falha de POST antes do vídeo (placa-mãe, RAM, fonte ou BIOS) de falhas que permitem abrir o diagnóstico UEFI evita abrir a carcaça ou trocar peça sem evidência.',
        ['Exibe o logo e permite entrar no menu UEFI ou diagnóstico embarcado.', 'diag_uefi'],
        ['Permanece em tela preta piscando LEDs ou emitindo bipes sem passar do POST.', 'led_post'],
        {
          visual: 'n2-vendor-bios-epsa',
          yesLabel: 'Sim, passa do POST',
          noLabel: 'Não, trava em LED / bipe',
          learn: {
            purpose:
              'Diferencia uma máquina capaz de iniciar o firmware UEFI de um equipamento bloqueado ainda no autoteste de energia e placa-mãe (POST).',
            eliminates:
              'Quando o logo e o menu UEFI abrem, descarta morte elétrica total e direciona direto para o diagnóstico embarcado do fabricante; quando trava em LED/bipe, elimina o sistema operacional como causa.',
            riskIfSkipped:
              'Desligar a máquina às pressas sem contar a sequência de piscadas ou tentar reinstalar o Windows em um PC com erro de RAM no POST faz perder o diagnóstico mais preciso do fabricante.',
            beginnerTip:
              'No POST, o Windows ainda nem começou a carregar. Conte as piscadas por 2 ou 3 ciclos seguidos (ex.: 2 âmbar, pausa, 4 brancas) e anote exatamente o padrão antes de desligar.',
            beginnerTerms: ['RAM (Memória)', 'TPM'],
          },
          example: {
            normal: {
              label: 'POST concluído e acesso ao menu UEFI',
              output:
                'Logo Dell / Lenovo / HP exibido na tela\nF12 (Dell) › Diagnostics  |  F10 (Lenovo) › Diagnostics  |  Esc › F2 (HP) › Hardware Diagnostics',
              cue: 'A tela inicializa, o teclado responde às teclas de função e o ambiente de diagnóstico embarcado pode ser iniciado.',
            },
            abnormal: {
              label: 'Bloqueio no POST com código de LED ou bipe',
              output:
                'Tela permanece preta sem logo\nDell: LED frontal 2 âmbar + 4 brancos  |  HP: Caps Lock 3 longas + 2 curtas  |  Lenovo: melodia de bipe',
              cue: 'O hardware interrompe a inicialização antes do vídeo e sinaliza o componente suspeito pela cadência de luzes ou bipes.',
            },
            tip: 'Em notebooks Lenovo modernos, o bipe musical pode ser lido pelo aplicativo oficial Lenovo PC Diagnostics no celular, revelando o código exato sem precisar abrir o equipamento.',
          },
        },
      ),
      diag_uefi: q(
        'O diagnóstico embarcado do fabricante (ePSA, Lenovo Diagnostics ou HP Hardware Diagnostics) apontou alguma falha com código de erro?',
        [
          'Execute o teste rápido (Quick Test) de memória RAM, SSD/NVMe, bateria e placa-mãe dentro do diagnóstico UEFI do fabricante com o carregador conectado.',
          'Se um componente falhar, fotografe ou anote o código completo exibido na tela: Error Code + Validation Code (Dell), Result Code (Lenovo) ou Failure ID de 24 dígitos (HP).',
          'Anote também o Service Tag / Serial Number mostrado na tela de resumo do diagnóstico ou da BIOS sem abrir tampas nem romper lacres.',
        ],
        'O diagnóstico embarcado roda fora do Windows com testes oficiais do fabricante e gera o código de validação exigido para aprovar troca de peça ou garantia sem retrabalho.',
        ['Um ou mais componentes falharam no teste embarcado com código oficial.', 'falha_hardware_garantia'],
        ['Todos os testes de hardware passaram sem erros (Passed / 0 falhas).', 'so_firmware'],
        {
          visual: 'n2-vendor-bios-epsa',
          yesLabel: 'Sim, acusou falha no teste',
          noLabel: 'Não, hardware aprovado',
          learn: {
            purpose:
              'Valida memória, armazenamento, ventoinha, bateria e placa-mãe fora do sistema operacional usando a ferramenta oficial embarcada na placa.',
            eliminates:
              'Separa defeito físico comprovado (que vai direto para garantia/troca) de corrupção do Windows, driver ruim ou firmware desatualizado quando todos os testes passam.',
            riskIfSkipped:
              'Acionar garantia Dell, Lenovo ou HP sem o código gerado pelo diagnóstico oficial costuma devolver o chamado pedindo que o teste seja executado antes da troca.',
            beginnerTip:
              'Mantenha o carregador plugado durante o teste para evitar falsos alertas de bateria. O teste de SSD consulta os contadores internos SMART e detecta blocos ruins mesmo quando o Windows ainda liga.',
            beginnerTerms: ['RAM (Memória)', 'SSD', 'SMART'],
          },
          example: {
            normal: {
              label: 'Hardware aprovado no diagnóstico UEFI',
              output:
                'ePSA / Lenovo / HP Diagnostics: All tests passed (0 errors)\nMemory: Passed  |  NVMe SSD SMART: Passed  |  Battery/AC: Passed',
              cue: 'Nenhum componente apresentou erro físico no autoteste fora do sistema operacional.',
            },
            abnormal: {
              label: 'Falha confirmada com código oficial de garantia',
              output:
                'Dell ePSA: Error 2000-0151 (Hard Drive/SSD) · Validation: 98412\nHP UEFI: Failure ID 94C2X1-... (24 dígitos)  |  Lenovo: UME00V000-...',
              cue: 'O diagnóstico interrompe ou sinaliza erro em peça específica e fornece um código oficial rastreável pelo fabricante.',
            },
            tip: 'Sempre confira o Service Tag ou Serial Number exibido na própria tela do diagnóstico para garantir que a etiqueta externa não esteja ilegível ou divergente do inventário.',
          },
        },
      ),
      led_post: q(
        'Após drenagem elétrica segura (sem fonte) e teste apenas com o carregador original, o código de LED/bipe continua bloqueando a inicialização?',
        [
          'Desconecte dock, monitores externos, pendrives e cabo de rede; retire o carregador da tomada e faça o reset elétrico sem abrir a carcaça (Dell/HP: segure Power por 25–30s; Lenovo/Acer com pinhole na base: pressione 5–10s com clipe).',
          'Conecte apenas o carregador original compatível diretamente na tomada da parede e ligue o equipamento observando se o padrão de LED/bipe mudou ou se o logo apareceu.',
          'Se continuar sem vídeo, registre o código de piscadas/bipe e o Service Tag / Serial Number da etiqueta na tampa inferior.',
        ],
        'Cargas estáticas retidas no circuito de energia ou periféricos USB-C em curto podem travar o POST e simular placa-mãe queimada; a drenagem elétrica resolve esse falso positivo sem abrir o equipamento.',
        ['Continua com LED/bipe de erro ou sem vídeo após drenagem elétrica.', 'post_bloqueado'],
        ['O equipamento voltou a exibir o logo do fabricante e completou o POST.', 'energia_recuperada'],
        {
          visual: 'hw-power-supply-cables',
          yesLabel: 'Sim, bloqueio persiste',
          noLabel: 'Não, voltou a dar vídeo',
          learn: {
            purpose:
              'Descarta travamento elétrico temporário (flea power / RTC) e interferência de dock ou periféricos antes de classificar falha física de placa ou memória.',
            eliminates:
              'Elimina descarga estática, controlador embarcado (EC) travado e periférico externo travando o barramento USB/energia durante o POST.',
            riskIfSkipped:
              'Enviar para reparo um notebook que apenas precisava de reset elétrico ou desconexão de uma dock em curto gera parada desnecessária de dias para o usuário.',
            beginnerTip:
              'Nunca use objetos metálicos dentro de entradas USB ou de vídeo; o clipe só vai no furo dedicado de reset de bateria (pinhole) identificado na tampa inferior em modelos Lenovo/Acer.',
            beginnerTerms: ['RAM (Memória)', 'TPM'],
          },
          example: {
            normal: {
              label: 'Equipamento recuperado após drenagem elétrica',
              output:
                'Sem periféricos + reset elétrico (25–30s ou pinhole)\nAo religar: LED Power branco fixo, logo do fabricante aparece e inicia normalmente',
              cue: 'O padrão de piscadas de erro desaparece e o equipamento volta a exibir vídeo no POST.',
            },
            abnormal: {
              label: 'Código de LED/bipe persistente após reset',
              output:
                'Somente carregador original ligado · reset elétrico realizado\nContinua: 2 âmbar + 4 brancos (Dell) ou Caps Lock 3 longas + 2 curtas (HP), tela preta',
              cue: 'Mesmo isolado de periféricos e sem carga residual, o hardware repete exatamente o mesmo código de falha.',
            },
            tip: 'Em notebooks HP com Sure Start, uma recuperação automática de BIOS pode reiniciar a máquina 2 ou 3 vezes com a tela escura por até 2 minutos — aguarde antes de cortar a energia.',
          },
        },
      ),
      falha_hardware_garantia: result(
        'Falha física comprovada — acionar garantia ou bancada com código oficial',
        'O diagnóstico embarcado do fabricante detectou defeito em componente interno (RAM, SSD, bateria, ventoinha ou placa-mãe) com código de erro rastreável.',
        [
          'Não abra a carcaça nem remova lacres ou peças se o equipamento estiver em garantia corporativa ou contrato de locação.',
          'Registre o modelo exato, o Service Tag / Serial Number (pode confirmar no Windows com Get-CimInstance Win32_BIOS quando o sistema ainda inicia) e o código completo (Error + Validation Code / Failure ID / Result Code).',
          'Se o equipamento ainda subir o sistema e o erro for em SSD/armazenamento, priorize sincronizar ou copiar arquivos corporativos pendentes para OneDrive/rede autorizada antes que o disco pare de vez.',
          'Abra o chamado na garantia do fabricante ou na equipe de manutenção de hardware anexando foto legível da tela do diagnóstico.',
        ],
        'Confirme que o chamado de garantia ou bancada contém Service Tag/Serial, código oficial do diagnóstico e status do backup dos dados do usuário.',
        'Encaminhe para Hardware / Garantia do Fabricante informando fabricante, modelo, Service Tag/Serial, componente reprovado e o código oficial (Validation Code / Failure ID / Result Code).',
        {
          command: 'Get-CimInstance Win32_BIOS | Select-Object Manufacturer, SMBIOSBIOSVersion, SerialNumber',
          visual: 'n2-vendor-bios-epsa',
        },
      ),
      so_firmware: result(
        'Hardware aprovado no UEFI — investigar sistema, drivers ou firmware homologado',
        'Os testes embarcados aprovaram memória, disco e placa-mãe, indicando que o sintoma provavelmente está no Windows, em driver/firmware desatualizado ou em configuração de energia/armazenamento.',
        [
          'Coleta rápida no Windows: verifique a saúde do disco reportada pelo SO com Get-PhysicalDisk e cheque eventos críticos recentes no Visualizador de Eventos.',
          'Verifique pendências de BIOS, chipset e drivers apenas pela ferramenta corporativa homologada (Dell Command Update, Lenovo Commercial Vantage ou HP Image Assistant).',
          'Antes de aplicar atualização de BIOS/firmware, garanta carregador conectado e confirme que a chave de recuperação do BitLocker está custodiada no AD/Entra ID.',
          'Se o sintoma original for tela azul, lentidão ou falha de inicialização do Windows, siga pelo roteiro específico de Sistema/Windows.',
        ],
        'Reinicie após aplicar atualizações aprovadas e confirme operação estável sem alertas no sistema ou no diagnóstico do fabricante.',
        'Se o problema recorrer mesmo com hardware aprovado no UEFI, encaminhe ao N2 de Sistemas levando modelo, versão da BIOS e evidência de “All tests passed”.',
        {
          command: 'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus',
          visual: 'hw-storage-drives',
        },
      ),
      post_bloqueado: result(
        'Falha de POST confirmada por código de LED/bipe — encaminhar para garantia/bancada',
        'O equipamento não passa do autoteste de hardware mesmo após drenagem elétrica segura e remoção de todos os periféricos, apontando falha física de RAM, placa-mãe, tela ou circuito de energia.',
        [
          'Não tente abrir o notebook em campo se estiver coberto por garantia, seguro ou locação — isso pode anular o atendimento do fabricante.',
          'Teste com outro carregador original de potência compatível (se disponível no setor) apenas para descartar fonte com queda de tensão.',
          'Anote o fabricante, modelo, Service Tag / Serial Number da tampa inferior e a sequência exata de LEDs/bipes (cor, quantidade de piscadas longas e curtas).',
          'Identifique o equipamento para recolhimento e providencie máquina reserva conforme o procedimento do setor.',
        ],
        'Confirme que Service Tag/Serial, padrão de LED/bipe e teste com carregador original estão documentados no chamado antes de entregar à manutenção.',
        'Encaminhe para Manutenção de Hardware / Garantia informando fabricante, modelo, Service Tag/Serial, código exato de LED/bipe e que a drenagem elétrica já foi executada sem sucesso.',
        { visual: 'n2-vendor-bios-epsa' },
      ),
      energia_recuperada: result(
        'Travamento elétrico eliminado — validar estabilidade e saúde do hardware',
        'O equipamento havia ficado preso em estado elétrico/EC travado (flea power) ou bloqueado por periférico externo conectado durante a inicialização.',
        [
          'Aproveite que o equipamento voltou a dar vídeo para rodar um teste rápido no diagnóstico embarcado (ePSA / Lenovo / HP Diagnostics) e descartar falha intermitente de bateria ou memória.',
          'No Windows, consulte versão da BIOS e Serial com Get-CimInstance Win32_BIOS para verificar se há atualização homologada de BIOS/EC que corrija travamentos de suspensão/energia.',
          'Reconecte dock, monitores e periféricos USB um por vez para identificar se algum acessório específico volta a provocar o travamento.',
          'Oriente o usuário a evitar desligamento brusco durante atualizações e a usar apenas carregador/dock com potência homologada.',
        ],
        'Reinicie o equipamento duas vezes com os periféricos habituais conectados e confirme inicialização limpa sem códigos de LED/bipe.',
        'Se o travamento elétrico voltar a acontecer na mesma semana, encaminhe a Hardware/N2 com Serial, versão da BIOS e lista de periféricos/dock ligados no momento da falha.',
        {
          command: 'Get-CimInstance Win32_BIOS | Select-Object Manufacturer, SMBIOSBIOSVersion, SerialNumber',
          visual: 'n2-vendor-bios-epsa',
        },
      ),
    },
  },
  {
    id: 'dock_multifabricante',
    title: 'Dock USB-C / Thunderbolt corporativa (Dell, Lenovo, HP)',
    description:
      'Conferir porta PD/Thunderbolt, potência da fonte da dock, drenagem elétrica e firmware/driver homologado.',
    keywords:
      'dock station usb-c thunderbolt dell wd19 wd22 lenovo thinkpad hp g5 g4 power delivery pd firmware driver video carregador energia monitor',
    category: 5,
    icon: 'monitorsmartphone',
    tier: 'N2',
    platform: 'Multiplataforma',
    specialty: 'hardware-fabricantes',
    nodes: {
      start: q(
        'O cabo da dock está conectado em uma porta USB-C compatível (ícone de raio Thunderbolt ou DisplayPort/PD) e a dock usa a fonte de potência correta?',
        [
          'Observe os ícones ao lado das portas USB-C do notebook: a dock precisa estar na porta marcada com raio (Thunderbolt) ou símbolo DisplayPort/energia (PD) — portas só de dados não entregam vídeo nem carga.',
          'Confira a etiqueta da fonte ligada à própria dock: modelos corporativos (Dell WD19/WD22, Lenovo USB-C/TB, HP G5/G4) exigem fonte dedicada de alta potência (ex.: 90W, 130W ou 180W) e não operam corretamente com carregadores fracos.',
          'Verifique se o LED indicador da dock/cabo acende e se não há pino torto, dobra severa no cabo cativo ou adaptador intermediário fora do padrão.',
        ],
        'Conectar a dock em porta USB-C somente dados ou alimentar a estação com carregador de baixa potência é a causa mais frequente de monitor apagado, USB oscilando e aviso de carregamento lento.',
        ['Porta USB-C compatível (Thunderbolt/DP/PD) e fonte nominal da dock confirmadas.', 'drenagem'],
        ['Cabo estava em porta só-dados, fonte errada/fraca ou dock sem energia.', 'porta_fonte'],
        {
          visual: 'hw-usb-power-ports',
          yesLabel: 'Sim, porta e fonte corretas',
          noLabel: 'Não, porta ou fonte errada',
          learn: {
            purpose:
              'Confirma os dois pré-requisitos físicos obrigatórios de qualquer dock USB-C/Thunderbolt: capacidade da porta do notebook e potência elétrica da fonte da dock.',
            eliminates:
              'Descarta de imediato erro de conexão física (porta USB-C sem vídeo/PD) e subalimentação elétrica antes de mexer em drivers ou firmware.',
            riskIfSkipped:
              'Atualizar drivers de vídeo e reinstalar controladores por horas nunca fará a imagem subir se a dock estiver ligada em uma porta USB-C que só transfere dados.',
            beginnerTip:
              'Nem toda porta USB-C faz tudo: procure o raio (Thunderbolt) ou o ícone “D”/tomada ao lado do conector. Além disso, a fonte da dock precisa ser mais forte que a do notebook porque alimenta o notebook e a própria dock ao mesmo tempo.',
            beginnerTerms: ['Driver'],
          },
          example: {
            normal: {
              label: 'Porta compatível e fonte nominal da dock',
              output:
                'Notebook: conectado na porta USB-C com ícone de raio (Thunderbolt / PD)\nDock Dell WD19 / Lenovo TB / HP G5: fonte original 130W–180W na tomada, LED aceso fixo',
              cue: 'Tanto a porta do computador quanto a alimentação da dock atendem às especificações de vídeo, dados e carregamento.',
            },
            abnormal: {
              label: 'Porta só-dados ou fonte subdimensionada',
              output:
                'Cabo plugado em porta USB-C com ícone simples de tridente (apenas dados)\nou Dock ligada com carregador de 45W/65W, LED piscando ou aviso “Carregador lento”',
              cue: 'Falta suporte de vídeo/energia na porta escolhida ou falta potência elétrica na fonte da dock para sustentar monitores e periféricos.',
            },
            tip: 'Algumas docks HP Thunderbolt G2/G4 para workstations ZBook usam cabo combinado (USB-C + pino redondo) para entregar 200W+; confira se o modelo exige essa conexão dupla.',
          },
        },
      ),
      drenagem: q(
        'Após desconectar a dock e drenar a energia (dock fora da tomada por 30s + reinício completo do notebook), os monitores e periféricos voltam a funcionar?',
        [
          'Desconecte o cabo USB-C do notebook, retire a fonte da dock da tomada por 30 segundos e pressione o botão Power da dock (quando houver) por 10 segundos para resetar o controlador USB-C/PD.',
          'Desligue completamente o notebook (evite apenas suspender/fechar a tampa) e aguarde 15 segundos antes de religar.',
          'Ligue a fonte da dock novamente na tomada, reconecte o cabo USB-C na porta Thunderbolt/PD do notebook e pressione Win + P para conferir detecção dos monitores, teclado/mouse e rede Ethernet.',
        ],
        'O controlador Power Delivery (PD) das docks USB-C costuma travar após quedas rápidas de energia ou ciclos repetidos de suspensão, bloqueando vídeo ou rede até passar por drenagem completa.',
        ['Monitores, USB, rede e carregamento normalizaram após o reset elétrico.', 'travamento_pd'],
        ['Continua sem imagem, sem rede cabeada ou desconectando periféricos.', 'firmware_driver'],
        {
          visual: 'hw-safety-dock',
          yesLabel: 'Sim, normalizou após reset',
          noLabel: 'Não, continua falhando',
          learn: {
            purpose:
              'Reinicializa o controlador interno USB-C/Power Delivery da dock e renegocia energia, vídeo DisplayPort e dados com o notebook a partir do zero.',
            eliminates:
              'Resolve travamentos transitórios de negociação USB-C/PD causados por modo de suspensão ou troca rápida entre estações de trabalho compartilhadas (hot-desking).',
            riskIfSkipped:
              'Condenar a dock ou iniciar flash de firmware quando o controlador estava apenas travado eletricamente desperdiça tempo e aumenta risco de erro durante a atualização.',
            beginnerTip:
              'Só desconectar o cabo USB-C do notebook não reinicia a dock porque ela continua energizada pela própria fonte. Tirar a fonte da dock da tomada por 30 segundos é a parte decisiva do reset.',
            beginnerTerms: ['Driver', 'LAN'],
          },
          example: {
            normal: {
              label: 'Negociação USB-C/PD restabelecida',
              output:
                'Dock ligada após 30s fora da tomada · cabo reconectado\nNotebook mostra “Conectado (carregando)”, Ethernet sobe e monitores aparecem em Win + P',
              cue: 'Energia, vídeo e rede passam a responder juntos assim que a dock renegocia o link com o notebook.',
            },
            abnormal: {
              label: 'Falha persiste mesmo após reset elétrico',
              output:
                'Monitores seguem em “Sem sinal”, porta Ethernet da dock não sobe ou periféricos USB conectam e desconectam em loop',
              cue: 'A drenagem elétrica não destravou a comunicação, apontando para driver/firmware desatualizado, bloqueio Thunderbolt ou defeito físico.',
            },
            tip: 'Em estações compartilhadas onde vários modelos de notebooks (Dell, Lenovo, HP) usam a mesma dock, a renegociação após suspensão falha com mais frequência — o reset de 30s da dock costuma resolver na hora.',
          },
        },
      ),
      firmware_driver: q(
        'No Gerenciador de Dispositivos ou no utilitário do fabricante, há alerta de driver, bloqueio Thunderbolt/USB4 ou atualização de firmware pendente para a dock?',
        [
          'Abra o Gerenciador de Dispositivos (devmgmt.msc) e confira Adaptadores de rede (Realtek/Intel USB GbE), Dispositivos do sistema (Thunderbolt/USB4) e Controladores USB em busca de triângulo amarelo ou Código 43.',
          'Consulte o utilitário corporativo homologado do fabricante (Dell Command Update, Lenovo Commercial Vantage / Dock Manager ou HP Image Assistant) para checar pendências de BIOS, vídeo, Thunderbolt e firmware da dock.',
          'Se houver outro notebook corporativo próximo, faça um teste cruzado rápido da dock na outra máquina para diferenciar falha de software deste PC de defeito físico da dock.',
        ],
        'Conferir Gerenciador de Dispositivos, firmware pendente e teste cruzado separa com precisão um erro de driver/autorização Thunderbolt de uma dock com cabo ou placa danificada.',
        ['Há erro de driver/Thunderbolt ou firmware da dock desatualizado.', 'atualizar_firmware'],
        ['Drivers e firmware estão em dia, ou a dock apresenta a mesma falha em outro notebook.', 'defeito_fisico_dock'],
        {
          command: 'devmgmt.msc',
          visual: 'win-devmgmt',
          yesLabel: 'Sim, driver ou firmware',
          noLabel: 'Não, falha física / cruzado',
          learn: {
            purpose:
              'Verifica se o sistema operacional reconhece corretamente o controlador Thunderbolt/USB4, o vídeo e a placa Ethernet interna da dock e se existe firmware oficial pendente.',
            eliminates:
              'Distingue incompatibilidade de software/firmware (corrigível em campo com pacote homologado) de dano físico no cabo USB-C da dock ou no conector do notebook.',
            riskIfSkipped:
              'Trocar a dock por outra igual sem atualizar o driver Thunderbolt/vídeo ou liberar a política de segurança PCIe/DMA fará a dock nova repetir exatamente o mesmo defeito.',
            beginnerTip:
              'Uma dock corporativa tem vários chips lá dentro (placa de rede, placa de som, hub USB e divisor de vídeo). Se apenas a rede da dock falha enquanto os monitores funcionam, olhe “Adaptadores de rede” em devmgmt.msc.',
            beginnerTerms: ['Driver', 'LAN', 'BitLocker'],
          },
          example: {
            normal: {
              label: 'Alerta de driver ou firmware pendente identificado',
              output:
                'devmgmt.msc: “Dispositivo USB desconhecido (Código 43)” ou Realtek USB GbE com triângulo amarelo\nDell Command Update / Lenovo Vantage / HPIA lista atualização crítica de Thunderbolt/Dock Firmware',
              cue: 'O sistema enxerga o hardware da dock com erro lógico ou o gerenciador oficial indica versão desatualizada.',
            },
            abnormal: {
              label: 'Sistema íntegro ou falha reproduzida em outro PC',
              output:
                'devmgmt.msc sem alertas · BIOS/drivers atualizados\nTeste cruzado: a mesma dock também não dá vídeo nem carrega em outro notebook comprovadamente bom',
              cue: 'O defeito acompanha fisicamente a dock (ou a porta do notebook não responde com nenhuma dock boa).',
            },
            tip: 'Em ambientes com segurança rígida na BIOS (Thunderbolt Security Level / Kernel DMA Protection), uma dock nova pode exigir aprovação no software Thunderbolt ou política de TI antes de liberar rede e PCIe.',
          },
        },
      ),
      porta_fonte: result(
        'Corrigir porta USB-C (PD/Thunderbolt) ou fonte de alimentação da dock',
        'A dock estava conectada a uma porta USB-C sem suporte a vídeo/carregamento ou alimentada por fonte com potência insuficiente para sustentar notebook e periféricos.',
        [
          'Desconecte o cabo da dock e ligue-o exclusivamente na porta USB-C do notebook marcada com ícone de raio (Thunderbolt) ou DisplayPort/energia (PD).',
          'Substitua qualquer carregador genérico ou de baixa potência pela fonte oficial da dock (ex.: 130W/180W para Dell WD19/WD22, 90W/135W/230W para Lenovo ThinkPad Dock, 120W/230W para HP G5/G4).',
          'Remova extensores USB-C ou adaptadores intermediários não homologados entre o cabo da dock e o notebook.',
          'Se o modelo do notebook não possuir porta USB-C com vídeo/PD (comum em linhas de entrada), use dock DisplayLink homologada ou cabos dedicados (HDMI + carregador próprio).',
        ],
        'Confirme ícone de carregamento normal no Windows, detecção dos monitores em Win + P e rede cabeada estável na dock.',
        'Se a fonte original da dock estiver faltando ou com defeito, solicite reposição ao estoque/Hardware informando modelo exato da dock, potência requerida (W) e modelo do notebook.',
        { visual: 'hw-usb-power-ports' },
      ),
      travamento_pd: result(
        'Controlador USB-C/Power Delivery recuperado com drenagem elétrica',
        'O controlador interno da dock havia entrado em estado travado durante negociação USB-C/PD após suspensão, desconexão abrupta ou oscilação elétrica.',
        [
          'Verifique se todos os subsistemas da dock voltaram juntos: carregamento do notebook, monitores externos (resolução e taxa de atualização), teclado/mouse USB e placa Ethernet.',
          'Confirme em janela de manutenção se o firmware da dock e a BIOS do notebook estão na versão homologada pela TI para reduzir recorrências após suspensão.',
          'Oriente o usuário a evitar desconectar a dock no meio de atualizações ou puxar o conector USB-C em ângulo forçado.',
          'Se o posto for compartilhado (hot-desking), registre o modelo da dock e do notebook para acompanhar compatibilidade multi-fabricante.',
        ],
        'Teste bloquear/desbloquear a sessão e movimentar janelas entre os monitores externos confirmando ausência de piscadas ou quedas da rede.',
        'Se o travamento voltar a ocorrer com frequência diária na mesma estação, encaminhe ao N2 para atualizar firmware da dock/BIOS ou testar substituição preventiva.',
        { visual: 'hw-safety-dock' },
      ),
      atualizar_firmware: result(
        'Atualizar drivers Thunderbolt/vídeo e firmware homologado da dock',
        'A comunicação entre o notebook e a dock está degradada por driver de vídeo/USB/Ethernet corrompido, controlador Thunderbolt sem atualização ou firmware antigo da dock.',
        [
          'Antes de iniciar qualquer atualização de BIOS ou firmware, confirme que a chave de recuperação do BitLocker está salva no AD/Entra ID e mantenha a dock e o notebook ligados na energia.',
          'Use exclusivamente o gerenciador homologado do fabricante (Dell Command Update, Lenovo Commercial Vantage / Dock Manager ou HP Image Assistant) para atualizar nesta ordem: driver de vídeo/Thunderbolt, driver Ethernet da dock e pacote de firmware da dock.',
          'Se houver erro Código 43 em devmgmt.msc, desinstale apenas o dispositivo com erro (com permissão N2), reinicie o Windows e reconecte a dock.',
          'Após o fim da gravação de firmware, execute um ciclo completo de energia (desligar notebook + tirar a dock da tomada por 15s) para ativar o novo firmware.',
        ],
        'Reabra devmgmt.msc confirmando ausência de alertas amarelos e valide vídeo nos monitores, áudio e Ethernet cabeada da dock.',
        'Se a atualização for bloqueada por política/permissão ou falhar na gravação do firmware, encaminhe ao N2 informando modelo do notebook, modelo exato da dock, versão atual do firmware e código de erro.',
        {
          command: 'devmgmt.msc',
          visual: 'win-devmgmt',
          danger:
            'Nunca desconecte o cabo USB-C nem tire a energia durante a atualização de firmware da dock ou BIOS — interrupção no meio pode inutilizar a dock ou disparar a tela de recuperação do BitLocker.',
        },
      ),
      defeito_fisico_dock: result(
        'Suspeita de defeito físico na dock, no cabo cativo ou na porta USB-C',
        'Os drivers e o firmware estão íntegros, mas a falha persistiu após drenagem elétrica e/ou foi reproduzida no teste cruzado, indicando dano físico no cabo USB-C, na placa da dock ou na porta do notebook.',
        [
          'Compare o resultado do teste cruzado: se a dock falha em outro notebook bom, o defeito está na dock/cabo cativo; se outra dock boa também falha neste notebook, o defeito está na porta USB-C do notebook.',
          'Inspecione visualmente o conector USB-C da dock e do notebook quanto a folga mecânica, pinos amassados ou marcas de aquecimento (sem inserir objetos metálicos).',
          'Em caso de falha exclusiva de vídeo (rede e USB funcionando), teste um cabo HDMI/DisplayPort diferente diretamente no monitor para descartar cabo de vídeo rompido.',
          'Isole e etiquete a peça defeituosa com patrimônio/serial e sintoma observado para evitar que volte a ser instalada em outra mesa.',
        ],
        'Com uma dock substituta (ou conexão direta temporária), confirme que o usuário voltou a trabalhar com energia, rede e monitor externo estáveis.',
        'Encaminhe a Hardware / Estoque informando patrimônio e serial da dock e do notebook, resultado do teste cruzado e quais portas/funções falharam (vídeo, carga, USB ou Ethernet).',
        { visual: 'hw-video-connectors' },
      ),
    },
  },
  {
    id: 'mac_corporativo',
    title: 'Suporte básico a Mac (macOS) em rede corporativa',
    description:
      'Wi-Fi e certificado corporativo, pastas SMB (smb://), impressora IPP/AirPrint e FileVault sem formatar.',
    keywords:
      'mac macos macbook apple rede corporativa wifi certificado mdm smb pasta finder airprint ipp impressora filevault chave recuperacao prk keychain',
    category: 5,
    icon: 'settings',
    tier: 'N2',
    platform: 'Multiplataforma',
    specialty: 'hardware-fabricantes',
    danger:
      'Em Macs com FileVault ativo, nunca apague nem reformate o disco no Utilitário de Disco sem antes confirmar backup e custódia da Chave de Recuperação (PRK) no MDM (Intune/Jamf).',
    nodes: {
      start: q(
        'O Mac inicia a sessão do usuário normalmente e conecta à rede corporativa com IP válido e resolução de nomes (DNS)?',
        [
          'Se o Mac estiver travado antes da mesa pedindo senha recusada no FileVault ou Chave de Recuperação, não abra o Utilitário de Disco para apagar o volume — trate como bloqueio de acesso/FileVault.',
          'Com o macOS aberto, vá em Ajustes do Sistema › Rede (Wi-Fi ou Ethernet) › Detalhes e confirme endereço IPv4 da faixa corporativa (não 169.254.x.x), roteador/gateway e DNS interno.',
          'Verifique também em Ajustes do Sistema › Geral › Gerenciamento de Dispositivos (Perfis) se o perfil Wi-Fi/certificado corporativo do MDM está instalado e sem aviso de expiração.',
        ],
        'Validar primeiro se o Mac passa do desbloqueio FileVault e se tem conectividade corporativa real evita perder tempo testando pastas SMB ou impressoras quando falta rede, certificado ou acesso ao disco.',
        ['Sessão aberta e rede corporativa ativa com IP e DNS internos válidos.', 'smb_impressao'],
        ['Bloqueio no FileVault/login ou falha no Wi-Fi, certificado MDM ou DNS.', 'filevault_ou_wifi'],
        {
          visual: 'n2-macos-network',
          yesLabel: 'Sim, sessão e rede ok',
          noLabel: 'Não, FileVault ou rede',
          learn: {
            purpose:
              'Estabelece rapidamente se o incidente no Mac está na camada de desbloqueio/rede corporativa ou já na camada de recursos internos (pastas SMB e impressoras).',
            eliminates:
              'Quando o Mac já possui sessão aberta, IP corporativo e DNS resolvendo nomes internos, descarta FileVault, Wi-Fi 802.1X e certificado MDM e foca em SMB ou impressão.',
            riskIfSkipped:
              'Tentar mapear pasta smb:// ou adicionar impressora IPP com o Mac na rede de visitantes, sem VPN ou com certificado 802.1X expirado gera erros genéricos difíceis de interpretar.',
            beginnerTip:
              'No macOS, o equivalente ao ipconfig básico fica em Ajustes do Sistema › Rede › Detalhes (ou no Terminal com ifconfig / scutil --dns). Um IP 169.254.x.x (APIPA) indica falha de DHCP igual ao Windows.',
            beginnerTerms: ['IP (Endereço IP)', 'APIPA', 'DNS', 'Gateway', 'VPN'],
          },
          example: {
            normal: {
              label: 'Sessão ativa e rede corporativa funcional',
              output:
                'Ajustes › Rede › Wi-Fi (Corp-WiFi): Conectado\nIP: 10.20.8.44 · Roteador: 10.20.8.1 · DNS: 10.20.1.10 · Perfil MDM: Verificado',
              cue: 'O Mac desbloqueou normalmente e recebeu endereçamento e DNS internos da empresa.',
            },
            abnormal: {
              label: 'Bloqueio FileVault ou rede corporativa sem acesso',
              output:
                'Tela de desbloqueio FileVault recusando senha / pedindo Chave de Recuperação\nou Wi-Fi: “Endereço IP auto-atribuído 169.254.x.x” / certificado 802.1X não confiável',
              cue: 'O usuário não consegue entrar no sistema ou o Mac não fechou autenticação/endereçamento na rede interna.',
            },
            tip: 'Se o usuário estiver em home office, lembre de confirmar se o cliente VPN corporativo está conectado antes de considerar que o DNS interno falhou.',
          },
        },
      ),
      filevault_ou_wifi: q(
        'O bloqueio acontece antes de carregar o macOS (senha recusada no FileVault ou pedido de Chave de Recuperação)?',
        [
          'Observe se o equipamento exibe a tela inicial de desbloqueio de disco FileVault, pede a Chave de Recuperação (sequência de blocos de 4 caracteres) ou cai no Recovery sem aceitar a senha.',
          'Antes de esgotar tentativas, confira o indicador de teclado no canto superior direito da tela (ex.: Brasileiro vs. EUA) e se o Caps Lock não está ligado.',
          'Se o usuário consegue abrir a mesa do macOS normalmente e a falha está apenas no Wi-Fi corporativo, certificado, proxy ou DNS, responda Não.',
        ],
        'Separar bloqueio de criptografia de disco (FileVault) de problemas de Wi-Fi/certificado protege os dados do usuário contra formatação indevida e aciona o fluxo certo de custódia no MDM.',
        ['Está bloqueado no FileVault / recuperação de disco antes de abrir o sistema.', 'recuperar_filevault'],
        ['Consegue entrar no macOS, mas falha ao conectar no Wi-Fi/certificado/DNS.', 'corrigir_rede_cert'],
        {
          visual: 'n2-macos-network',
          yesLabel: 'Sim, bloqueio FileVault',
          noLabel: 'Não, erro de Wi-Fi / cert',
          learn: {
            purpose:
              'Identifica imediatamente cenários de criptografia de disco FileVault para acionar a Chave de Recuperação no MDM sem colocar arquivos locais em risco.',
            eliminates:
              'Separa incidentes de custódia de chave criptográfica (MDM/Intune/Jamf) de falhas de autenticação Wi-Fi 802.1X, proxy ou certificado de rede.',
            riskIfSkipped:
              'Tratar uma tela de FileVault como “sistema corrompido” e formatar o Mac apaga permanentemente arquivos locais não sincronizados na nuvem.',
            beginnerTip:
              'O FileVault no macOS desempenha o mesmo papel que o BitLocker no Windows: protege o disco inteiro com criptografia e guarda uma chave de recuperação no gerenciador corporativo (MDM).',
            beginnerTerms: ['BitLocker', 'DNS', 'Proxy', 'VLAN'],
          },
          example: {
            normal: {
              label: 'Tela de bloqueio FileVault / recuperação',
              output:
                'Tela de boot macOS: “Digite a chave de recuperação para desbloquear o volume Macintosh HD”\nou senha corporativa recusada após troca recente de senha sem sincronizar no login local',
              cue: 'O volume criptografado exige desbloqueio com senha anterior ou Chave de Recuperação (PRK) custodiada no MDM.',
            },
            abnormal: {
              label: 'macOS aberto com erro de Wi-Fi ou certificado',
              output:
                'Mesa do macOS aberta · Wi-Fi pede autenticação em loop\nAviso: “Não foi possível verificar a identidade do servidor” ou sem acesso a sites/sistemas internos',
              cue: 'O sistema inicia normalmente, mas falta confiança de certificado, perfil 802.1X válido ou DNS/proxy correto.',
            },
            tip: 'Quando o usuário troca a senha corporativa na web, o login do FileVault ainda pode esperar a senha antiga na primeira inicialização até sincronizar com a conta.',
          },
        },
      ),
      smb_impressao: q(
        'O problema relatado no Mac é acesso a pastas compartilhadas na rede (SMB) em vez de configuração ou impressão em impressora corporativa (IPP/AirPrint)?',
        [
          'Para pasta compartilhada: no Finder, use Ir › Conectar ao Servidor (Command + K) e confirme se o endereço segue o padrão smb://servidor.empresa.local/pasta (sempre com barras / e nunca \\).',
          'Verifique se o Mac resolve o nome completo (FQDN) do servidor de arquivos e se não há credencial antiga presa no aplicativo Acesso às Chaves (Keychain Access).',
          'Se as pastas SMB funcionam bem e a dificuldade é adicionar fila ou imprimir em impressora corporativa (AirPrint, IPP ou código de usuário), selecione a trilha de impressão.',
        ],
        'No macOS, pastas SMB dependem de sintaxe smb://, DNS/FQDN e Acesso às Chaves, enquanto impressão corporativa depende de AirPrint/IPP (porta 631) ou driver oficial — trilhas totalmente distintas.',
        ['Falha ao conectar, autenticar ou abrir pasta de rede SMB (smb://).', 'corrigir_smb_mac'],
        ['Falha ao instalar ou imprimir em impressora corporativa (IPP / AirPrint).', 'corrigir_impressora_mac'],
        {
          visual: 'n2-macos-network',
          yesLabel: 'Sim, pasta SMB (smb://)',
          noLabel: 'Não, impressora IPP/AirPrint',
          learn: {
            purpose:
              'Direciona o atendimento no macOS para o protocolo exato com falha: compartilhamento de arquivos SMB ou fila de impressão IPP/AirPrint.',
            eliminates:
              'Separa erros de montagem de volume de rede (SMB/credencial/DNS) de erros de descoberta, protocolo IPP ou driver de impressora no macOS.',
            riskIfSkipped:
              'Tentar conectar pastas usando o formato Windows (\\\\servidor\\pasta) ou adicionar impressora com protocolo errado gera falhas repetitivas e frustração do usuário.',
            beginnerTip:
              'O macOS usa barras normais (smb://servidor/pasta) em vez das barras invertidas do Windows (\\\\servidor\\pasta). Além disso, informar o nome completo (FQDN, como srv01.empresa.local) evita falhas de busca de sufixo DNS.',
            beginnerTerms: ['SMB', 'FQDN', 'DNS', 'VPN'],
          },
          example: {
            normal: {
              label: 'Sintoma focado em pasta de rede SMB',
              output:
                'Finder (Command + K): smb://srv-arquivos.empresa.local/financeiro\nErro: “Houve um problema ao conectar ao servidor” ou janela de login rejeita usuário/senha',
              cue: 'O Finder não consegue localizar o servidor SMB ou a autenticação falha por credencial expirada no Acesso às Chaves.',
            },
            abnormal: {
              label: 'Sintoma focado em impressora corporativa',
              output:
                'Ajustes › Impressoras e Scanners: impressora não aparece via AirPrint, fila pausa em “Retida para autenticação” ou sai sem frente e verso/código de conta',
              cue: 'O bloqueio está na fila de impressão (IPP/AirPrint, driver do fabricante ou autenticação na impressora).',
            },
            tip: 'Se o usuário usa pastas SMB via VPN, confirme se a VPN permite tráfego na porta TCP 445 e se o usuário está digitando DOMINIO\\usuario ou usuario@empresa.com conforme o padrão da empresa.',
          },
        },
      ),
      recuperar_filevault: result(
        'Desbloquear FileVault via Chave de Recuperação no MDM (sem formatar)',
        'O disco está protegido pela criptografia FileVault e exige a senha anterior sincronizada ou a Chave de Recuperação Pessoal (PRK) custodiada pela TI.',
        [
          'Confirme layout do teclado e Caps Lock e teste se o volume aceita a senha anterior do usuário (comum logo após troca de senha corporativa fora do Mac).',
          'NÃO apague o volume no Utilitário de Disco. Localize o número de série do Mac (etiqueta na tampa inferior) para consultar a Personal Recovery Key (PRK) no console MDM corporativo (Intune, Jamf ou Kandji).',
          'Siga o procedimento oficial da empresa para validar a identidade do usuário e digitar a PRK na tela de recuperação do FileVault, redefinindo a senha local com segurança.',
          'Após abrir o macOS, confirme o status da criptografia (fdesetup status no Terminal) e valide se os arquivos corporativos estão sincronizando na nuvem autorizada.',
        ],
        'Reinicie o Mac e confirme login normal do usuário na tela do FileVault e na mesa do macOS sem perda de arquivos.',
        'Se o técnico N1/N2 não tiver acesso à custódia de chaves no MDM ou se a PRK não constar no inventário, encaminhe imediatamente para Administração de MDM / Segurança informando Serial Number, patrimônio e usuário titular.',
        {
          visual: 'n2-macos-network',
          danger:
            'Nunca apague o volume Macintosh HD no Utilitário de Disco sem aprovação formal e confirmação de backup. Sem a senha válida ou a Chave de Recuperação (PRK), os dados criptografados pelo FileVault ficam irrecuperáveis.',
        },
      ),
      corrigir_rede_cert: result(
        'Corrigir Wi-Fi corporativo, certificado MDM e DNS no macOS',
        'A conexão corporativa está sendo recusada ou degradada por certificado raiz/802.1X não confiável, perfil MDM ausente/expirado, proxy divergente ou DNS incorreto.',
        [
          'Abra Ajustes do Sistema › Rede › Wi-Fi › Detalhes e confirme que o Mac está na rede corporativa certa (não em rede Visitantes) e que Endereço Wi-Fi Privado está configurado conforme a política de NAC/802.1X da empresa.',
          'Confira em Ajustes do Sistema › Geral › Gerenciamento de Dispositivos (Perfis) se os perfis de Wi-Fi, proxy e certificado raiz da empresa estão presentes; se expirados, sincronize o app do MDM (Portal da Empresa / Jamf Self Service).',
          'No Terminal, teste a tradução de nomes internos com nslookup (trocando example.com pelo FQDN interno da empresa) e confirme se o servidor DNS respondendo é o interno.',
          'No aplicativo Acesso às Chaves (Keychain Access), verifique se o certificado corporativo não aparece com “X” vermelho ou duplicado vencido — remova apenas credenciais expiradas sob orientação de TI.',
        ],
        'Reconecte ao Wi-Fi corporativo, confirme recebimento de IP válido (não 169.254.x.x) e abertura de um sistema interno e de um site HTTPS sem alertas de certificado.',
        'Se o perfil MDM não renovar o certificado ou o RADIUS/802.1X continuar recusando o Mac, encaminhe para Redes / MDM com Serial Number, endereço MAC da interface Wi-Fi e horário exato da tentativa.',
        { command: 'nslookup example.com', visual: 'cmd-nslookup' },
      ),
      corrigir_smb_mac: result(
        'Conectar pasta SMB (smb://) e atualizar credenciais no Acesso às Chaves',
        'O acesso ao compartilhamento de arquivos falhou por sintaxe incorreta (uso de \\\\ em vez de smb://), falta de FQDN/DNS, VPN desligada ou credencial antiga em cache no Keychain.',
        [
          'No Finder, pressione Command (⌘) + K (Ir › Conectar ao Servidor) e informe o caminho completo com FQDN: smb://servidor.empresa.local/nome-da-pasta (nunca use barras invertidas \\).',
          'Quando solicitado login, escolha “Usuário Registrado” e informe as credenciais corporativas no formato aceito pelo servidor (ex.: usuario@empresa.com ou DOMINIO\\usuario).',
          'Se a autenticação falhar em loop após troca de senha, abra o aplicativo Acesso às Chaves (Keychain Access), pesquise o nome do servidor de arquivos e remova apenas a entrada antiga de senha de rede daquele servidor.',
          'Se o usuário estiver remoto, confirme VPN conectada e teste resolução do FQDN no Terminal antes de remontar o volume no Finder.',
        ],
        'Abra um arquivo de leitura na pasta montada em Locais no Finder e confirme que o acesso se mantém estável após fechar e reabrir a janela.',
        'Se continuar retornando erro de conexão ou permissão mesmo com FQDN e credencial atualizada, encaminhe a Infra/Sistemas informando caminho smb:// exato, usuário, IP do Mac e se ocorre na LAN ou via VPN.',
        { visual: 'n2-macos-network' },
      ),
      corrigir_impressora_mac: result(
        'Configurar impressora corporativa no Mac via AirPrint / IPP ou driver oficial',
        'A fila no macOS está usando descoberta instável, protocolo incompatível ou carece de driver homologado do fabricante para recursos corporativos (frente e verso, bandeja ou código de usuário).',
        [
          'Obtenha o IP fixo ou FQDN da impressora (pela Página de Configuração ou catálogo de TI) e abra Ajustes do Sistema › Impressoras e Scanners › Adicionar Impressora.',
          'Na aba IP (ícone globo), informe o IP/FQDN, selecione o protocolo IPP (Internet Printing Protocol — porta 631) ou AirPrint e deixe o macOS detectar o modelo; para Ricoh/Kyocera/HP com código de conta ou acabamento avançado, selecione o driver oficial do fabricante homologado para a versão do macOS.',
          'Se a fila mostrar “Retida para autenticação” (Hold for Authentication), atualize a credencial corporativa salva para a fila no Acesso às Chaves (Keychain Access) em vez de recriar várias filas duplicadas.',
          'Remova filas antigas duplicadas da mesma impressora para evitar que o usuário envie documentos para um IP desativado.',
        ],
        'Imprima uma página de teste direto de um PDF ou navegador no Mac e confirme saída correta na bandeja (inclusive frente e verso ou liberação por crachá, se aplicável).',
        'Se o servidor de impressão corporativo exigir autenticação Kerberos/PaperCut não configurada no Mac ou a VLAN bloquear a porta 631/9100, encaminhe ao N2 de Impressão/MDM com IP da impressora, modelo e versão do macOS.',
        { visual: 'win-printer-queue' },
      ),
    },
  },
  {
    id: 'impressora_fabricante',
    title: 'Triagem avançada em impressoras (HP, Brother, Epson, Ricoh, Kyocera)',
    description:
      'Página de configuração pelo painel, diferenciar WSD vs IP fixo/IPP, checar fusor/cilindro/resíduo e painel Web EWS.',
    keywords:
      'impressora hp laserjet brother epson ecotank workforce ricoh kyocera ecosys ews wsd ipp tcp ip 9100 631 fusor cilindro residuo contador painel web',
    category: 5,
    icon: 'printer',
    tier: 'N2',
    platform: 'Multiplataforma',
    specialty: 'hardware-fabricantes',
    nodes: {
      start: q(
        'A impressora consegue imprimir a própria Página de Configuração / Status de Rede pelo painel físico sem exibir erro crítico ou código de serviço (50.xx / SC / Cxxxx)?',
        [
          'Verifique o visor e os LEDs no corpo da impressora em busca de alertas bloqueantes: HP 49.xx/50.xx, Ricoh SC 54x/3xx, Kyocera C6000/WT cheia, Epson Maintenance Box cheia ou Brother “Substituir Cilindro/Fusor”.',
          'Imprima o relatório interno pelo painel físico (HP: Relatórios › Configuração; Brother: Configuração de Rede ou 3× botão Go; Epson: Folha de Status de Rede; Ricoh: Página de Configuração; Kyocera: Menu Sistema › Página de Status).',
          'Na folha impressa, localize e anote o endereço IPv4 atual, o endereço MAC, o status do link de rede e o percentual/contador de toner, cilindro, fusor ou caixa de resíduos.',
        ],
        'Imprimir a página interna pelo próprio painel prova na hora se o mecanismo físico (papel, fusor, cilindro, cabeça de impressão) está operacional e entrega o IP real configurado no equipamento.',
        ['Imprimiu a página de configuração normalmente e exibiu os dados de rede.', 'rede_ews'],
        ['Não imprimiu internamente ou apresentou código de serviço/trava física no painel.', 'alerta_consumivel'],
        {
          visual: 'hw-printer-body',
          yesLabel: 'Sim, imprimiu página interna',
          noLabel: 'Não, erro físico / painel',
          learn: {
            purpose:
              'Separa defeito físico/mecânico ou trava de consumível na própria impressora de problemas de rede, fila ou driver nos computadores.',
            eliminates:
              'Quando o relatório sai limpo pelo painel, elimina atolamento, falha de fusor, cilindro esgotado e erro de hardware interno como causa principal.',
            riskIfSkipped:
              'Reinstalar drivers no Windows e reiniciar o Spooler enquanto a impressora está parada com código SC 541 (Ricoh), C6000 (Kyocera) ou caixa de resíduos cheia nunca fará nenhuma página sair.',
            beginnerTip:
              'A Página de Configuração é o “raio-X” da impressora: sai direto da memória dela sem depender de cabo USB, rede ou computador, e ainda revela o IP exato caso o DHCP tenha mudado.',
            beginnerTerms: ['IP (Endereço IP)', 'MAC (Endereço físico)', 'LAN'],
          },
          example: {
            normal: {
              label: 'Relatório interno impresso e legível',
              output:
                'Página de Configuração / Status impressa pelo painel\nIPv4: 10.20.15.50 · Máscara: 255.255.255.0 · Link: 100/1000 Mbps · Suprimentos: OK',
              cue: 'O mecanismo imprime fisicamente sem falhas e fornece o IP real e o estado dos consumíveis.',
            },
            abnormal: {
              label: 'Erro de serviço ou trava de consumível no painel',
              output:
                'Visor exibe: HP “50.2 Erro de Fusor”  |  Ricoh “SC 542”  |  Kyocera “C6000 / Caixa WT cheia”\nEpson: LEDs Papel + Tinta piscando (Maintenance Box cheia)  |  Brother: “Substituir Cilindro”',
              cue: 'O equipamento está bloqueado localmente por falha térmica/mecânica ou consumível de manutenção esgotado.',
            },
            tip: 'Em impressoras jato de tinta Epson EcoTank/WorkForce com faixas brancas ou cores falhando, imprima também a “Verificação de Jatos” (Nozzle Check) antes de acionar limpeza de cabeçote.',
          },
        },
      ),
      rede_ews: q(
        'O endereço IP mostrado na página de configuração abre o painel Web da impressora (EWS / Web Config / WIM / Command Center RX) e responde na porta de impressão?',
        [
          'Confira na folha impressa se o IP é da faixa corporativa válida (se aparecer 169.254.x.x ou 0.0.0.0, a impressora perdeu o DHCP ou está sem enlace de rede).',
          'No navegador da estação afetada, acesse https://<IP-da-impressora> (HP EWS, Brother Web UI, Epson Web Config, Ricoh WIM ou Kyocera Command Center RX) para checar status online, fila interna e contadores.',
          'No PowerShell, execute Test-NetConnection trocando 192.168.1.50 pelo IP real da impressora na porta 9100 (RAW) ou 631 (IPP) para confirmar que não há bloqueio de firewall/VLAN.',
        ],
        'Testar o painel Web (EWS) e a porta TCP 9100/631 a partir do computador do usuário prova se existe rota de rede real até a impressora antes de mexer no Spooler ou nos drivers.',
        ['Painel Web abre normalmente e TcpTestSucceeded retorna True na porta 9100/631.', 'porta_wsd'],
        ['Impressora com IP APIPA/0.0.0.0, painel Web não abre ou porta TCP bloqueada.', 'rede_impressora'],
        {
          command: 'Test-NetConnection -ComputerName 192.168.1.50 -Port 9100',
          visual: 'cmd-tnc',
          yesLabel: 'Sim, EWS e porta 9100 ok',
          noLabel: 'Não alcança IP / EWS',
          learn: {
            purpose:
              'Valida a comunicação ponta a ponta entre a estação afetada e a interface de rede/serviço de impressão (TCP 9100 ou 631) no IP real da impressora.',
            eliminates:
              'Quando o EWS abre e a porta 9100/631 responde, descarta cabo solto, falha de DHCP na impressora e isolamento de VLAN; quando falha, elimina driver e Spooler do PC.',
            riskIfSkipped:
              'Recriar filas de impressão apontando para um IP que está inacessível por VLAN bloqueada ou cabo de rede desconectado faz a fila voltar imediatamente para “Offline”.',
            beginnerTip:
              'O painel Web (EWS) é uma página hospedada dentro da própria impressora. Se o EWS abre no navegador do PC, a rede até a impressora está funcionando — e lá dentro você ainda consulta toner, cilindro, fusor e log de erros.',
            beginnerTerms: ['IP (Endereço IP)', 'DHCP', 'APIPA', 'VLAN'],
          },
          example: {
            normal: {
              label: 'Painel Web acessível e porta de impressão aberta',
              output:
                'Navegador em https://10.20.15.50 exibe HP EWS / WIM / Command Center RX: Estado “Pronta”\nTest-NetConnection -ComputerName 10.20.15.50 -Port 9100 → TcpTestSucceeded : True',
              cue: 'A estação conversa com a impressora tanto pela interface administrativa Web quanto pela porta de impressão.',
            },
            abnormal: {
              label: 'Sem IP válido ou porta inacessível pela rede',
              output:
                'Folha de status mostra IP 169.254.24.11 (APIPA) ou 0.0.0.0\nou Test-NetConnection retorna TcpTestSucceeded : False (timeout / rota bloqueada)',
              cue: 'A impressora perdeu concessão DHCP, está sem enlace físico ou há bloqueio de rede/VLAN entre a estação e o equipamento.',
            },
            tip: 'Troque 192.168.1.50 pelo IP exato impresso na folha de configuração. Se a empresa usa impressão somente via IPP/IPPS, teste também a porta 631.',
          },
        },
      ),
      porta_wsd: q(
        'A fila instalada no computador está usando porta WSD, IP antigo diferente da página de status ou driver genérico sem código de usuário/bilhetagem?',
        [
          'Execute Get-Printer | Select-Object Name, PrinterStatus, PortName no PowerShell (ou abra Propriedades da Impressora › Portas) e veja se PortName começa com “WSD-” ou aponta para um IP diferente do impresso na folha de configuração.',
          'Na aba Avançado das propriedades da fila, confirme se o driver é o pacote universal homologado (HP UPD PCL6, Brother Universal, Ricoh PCL6 Universal ou Kyocera KX) em vez de um Class Driver genérico.',
          'Em multifuncionais Ricoh e Kyocera com controle de cotas/outsourcing, confira também se o Código de Usuário (User Code / Job Accounting) está preenchido nas Preferências de Impressão.',
        ],
        'Portas WSD perdem referência facilmente quando o IP muda ou a impressora entra em economia de energia, e filas Ricoh/Kyocera sem User Code descartam trabalhos silenciosamente sem gerar erro visível.',
        ['Usa porta WSD, IP divergente, Class Driver genérico ou falta código de usuário.', 'corrigir_porta_driver'],
        ['Porta Standard TCP/IP (ou IPP/servidor), IP atual e driver homologado conferem.', 'spooler_servidor'],
        {
          command: 'Get-Printer | Select-Object Name, PrinterStatus, PortName',
          visual: 'win-printer-queue',
          yesLabel: 'Sim, WSD / IP ou driver',
          noLabel: 'Não, porta e driver ok',
          learn: {
            purpose:
              'Audita o mapeamento lógico da fila instalada no sistema operacional (tipo de porta, endereço de destino, driver universal e código de bilhetagem).',
            eliminates:
              'Identifica imediatamente filas frágeis criadas por descoberta automática WSD, filas apontando para IP antigo após troca de DHCP e trabalhos descartados por ausência de User Code.',
            riskIfSkipped:
              'Reiniciar o Spooler ou a impressora repetidas vezes apenas mascara uma porta WSD quebrada ou um IP desatualizado, fazendo o chamado reabrir no dia seguinte.',
            beginnerTip:
              'WSD (Web Services for Devices) é uma descoberta automática que funciona bem em casa, mas em empresas costuma travar a impressora como “Offline”. Sempre prefira porta Standard TCP/IP com IP fixo/reservado ou fila oficial do servidor de impressão.',
            beginnerTerms: ['Spooler', 'Driver', 'IP (Endereço IP)'],
          },
          example: {
            normal: {
              label: 'Porta WSD, IP antigo ou driver incorreto detectado',
              output:
                'Name                 PrinterStatus  PortName\nHP_Financeiro        Offline        WSD-8a4c21f0-...\nKyocera_RH           Normal         10.20.15.22 (IP real na folha é 10.20.15.50)',
              cue: 'A fila usa porta WSD instável, aponta para um IP desatualizado ou está sem o driver/código de conta exigido.',
            },
            abnormal: {
              label: 'Porta TCP/IP ou servidor alinhada com a página de status',
              output:
                'Name                 PrinterStatus  PortName\nRicoh_Comercial      Normal         IP_10.20.15.50 (ou \\\\srv-print01\\Ricoh_Comercial)\nDriver: Ricoh PCL6 Universal · User Code configurado',
              cue: 'O endereçamento da porta e o driver local batem com a configuração real do equipamento.',
            },
            tip: 'Em ambientes com servidor de impressão (\\\\srv-print01\\fila), nunca troque o usuário para IP direto sem autorização — isso burla bilhetagem, cotas e auditoria de impressão.',
          },
        },
      ),
      alerta_consumivel: result(
        'Tratar consumíveis substituíveis ou acionar assistência para fusor/códigos de serviço',
        'A impressora está bloqueada localmente por consumível esgotado (toner, cilindro, caixa de resíduos/Maintenance Box) ou falha interna reportada por código de serviço (50.xx, SC, Cxxxx).',
        [
          'Diferencie item substituível pelo setor (papel, toner, caixa de resíduos WT da Kyocera, Maintenance Box da Epson WorkForce, cilindro DR da Brother) de falha mecânica/térmica interna.',
          'Em erros de código de serviço térmico ou mecânico (HP 50.xx, Ricoh SC 54x, Kyocera C6000), desligue o equipamento no botão Power, confirme se está em tomada direta compatível (nunca em nobreak subdimensionado) e não tente resetar contadores ou menus técnicos.',
          'Para HP 49.xx (erro de firmware/trabalho corrompido), pause/cancele o documento problemático com autorização antes de religar e avalie atualização de firmware homologada se recorrer.',
          'Anote fabricante, modelo exato, número de série, código de erro no visor e contador total de páginas para o chamado de manutenção ou outsourcing.',
        ],
        'Após reposição do consumível autorizado (ou retorno da manutenção), imprima uma nova Página de Configuração pelo painel confirmando estado “Pronta” e impressão limpa.',
        'Encaminhe para Assistência Técnica / Outsourcing de Impressão informando modelo, número de série, código exato do visor (50.xx / SC / Cxxxx), contador total e se houve troca recente de suprimento.',
        {
          visual: 'hw-printer-consumables',
          danger:
            'Nunca abra o conjunto fusor quente nem entre em menus secretos de serviço (Ricoh SP / Kyocera) para limpar códigos térmicos (50.xx, SC 54x, C6000): há risco de queimadura, dano permanente e quebra de contrato de outsourcing.',
        },
      ),
      rede_impressora: result(
        'Corrigir enlace de rede, IP fixo/DHCP ou acesso entre VLANs da impressora',
        'A impressora está fisicamente saudável, mas sem endereço IP corporativo válido (APIPA/0.0.0.0) ou sem conectividade entre a sub-rede da estação e a VLAN de impressão.',
        [
          'Inspecione o cabo Ethernet RJ-45 na traseira da impressora e no ponto de parede (LED de link deve acender); se estiver no Wi-Fi, confirme o SSID corporativo correto na Folha de Status.',
          'Se a página de configuração mostrar 169.254.x.x ou 0.0.0.0, reinicie a impressora e confira com a equipe de Redes se há reserva DHCP ativa para o MAC impresso na folha ou se o ponto de rede está na VLAN de impressoras.',
          'A partir da estação afetada, teste alcance com ping (trocando 192.168.1.50 pelo IP real) e verifique se outra estação do mesmo setor também não alcança o painel Web (EWS).',
          'Não faça reset de fábrica na impressora sem autorização: isso apaga IP fixo, certificados e livros de endereços de digitalização (Scan to Folder/Email).',
        ],
        'Imprima nova Página de Configuração confirmando IP corporativo válido e abra o painel Web (EWS) no navegador da estação.',
        'Encaminhe para Redes / Infraestrutura informando modelo da impressora, MAC físico, ponto de rede/switch (se identificado), IP exibido na folha de status e VLAN da estação afetada.',
        { command: 'ping 192.168.1.50', visual: 'cmd-ping' },
      ),
      corrigir_porta_driver: result(
        'Migrar de porta WSD para TCP/IP ou IPP com driver universal e código de conta',
        'A fila do computador estava apontando para porta WSD instável, IP antigo após mudança no DHCP, driver genérico limitado ou sem o código de usuário exigido pela bilhetagem.',
        [
          'Confirme primeiro se a política da empresa usa servidor de impressão central (\\\\servidor\\fila) ou impressão direta por IP. Se houver servidor de impressão, remova a fila WSD local e reconecte pela fila oficial publicada.',
          'Para impressão direta autorizada, crie/altere a porta para Standard TCP/IP Port (porta 9100) ou IPP (porta 631) usando o IP fixo/reservado confirmado na Página de Configuração.',
          'Instale o driver universal homologado do fabricante (HP UPD PCL6, Brother Universal, Epson Universal, Ricoh PCL6 Universal ou Kyocera KX) em vez de Class Driver genérico.',
          'Em Ricoh (User Code) e Kyocera (Job Accounting), preencha o código de usuário/departamento nas Preferências de Impressão; na HP, se ficar Offline mesmo respondendo ao EWS, valide a opção “Status SNMP Habilitado” na porta com aprovação N2.',
        ],
        'Execute Get-Printer confirmando PortName em IP_/TCP-IP ou fila oficial e imprima uma página de teste direto do aplicativo do usuário.',
        'Se a instalação do driver exigir privilégio administrativo não disponível ou se a impressora precisar de reserva DHCP fixa para parar de trocar de IP, acione N2 / Redes informando MAC e modelo.',
        {
          command: 'Get-Printer | Select-Object Name, PrinterStatus, PortName',
          visual: 'win-print-prefs',
        },
      ),
      spooler_servidor: result(
        'Auditar painel Web EWS, bilhetagem/contadores e serviço Spooler ou servidor',
        'A impressora imprime internamente, responde na rede e a fila local aponta para a porta/driver corretos — o bloqueio está no Spooler local, na fila do servidor de impressão ou em retenção/bilhetagem no equipamento.',
        [
          'No painel Web da impressora (HP EWS, Brother Web UI, Epson Web Config, Ricoh WIM ou Kyocera Command Center RX), verifique o Log de Trabalhos: trabalhos listados como “Cancelado/Erro de Autenticação” apontam para cota/User Code ou formato de papel incompatível na bandeja.',
          'No Windows, verifique o estado do Spooler com Get-Service Spooler e confirme se não há um documento corrompido travando a fila (cancele apenas trabalhos do usuário solicitante e nunca apague filas compartilhadas sem autorização).',
          'Se a fila estiver publicada em servidor de impressão (\\\\srv-print\\fila), teste a partir de outro computador do setor para confirmar se o problema é coletivo no servidor ou isolado nesta estação.',
          'Registre também no painel Web os contadores totais e percentuais de fusor/cilindro/resíduo caso haja degradação de qualidade ou lentidão intermitente.',
        ],
        'Envie um documento simples de 1 página (PDF ou texto) e confirme que ele sai do Spooler, aparece como concluído no log do EWS e é impresso sem retenção.',
        'Encaminhe ao N2 de Impressão/Servidores informando nome exato da fila/servidor, IP da impressora, status observado no painel Web (EWS/WIM/Command Center RX) e se outros usuários do setor também são afetados.',
        { command: 'Get-Service Spooler', visual: 'win-services-spooler' },
      ),
    },
  },
]
