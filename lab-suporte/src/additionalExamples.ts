export const additionalExamples: Record<string, [string, string]> = {
  'instavel.meio': [
    'SSID                   : Rede-Corporativa\nTipo de rádio          : 802.11ax (5 GHz)\nSinal                  : 42%',
    'Neste exemplo, o sinal está em 42% (abaixo de 50%), o que explica quedas e travamentos em chamadas. Acima de 70% costuma indicar boa cobertura.',
  ],
  'ip.start': [
    'Logs do Windows › Sistema\nNível: Erro | Origem: Tcpip | ID do Evento: 4199\n"O sistema detectou um conflito de endereço IP 192.168.1.45..."',
    'Procure especificamente a origem Tcpip com ID 4199 no horário da queda. O endereço MAC citado na descrição identifica qual outro equipamento está com o mesmo IP.',
  ],
  'ip.auto': [
    'Adaptador Ethernet Ethernet:\n   DHCP Habilitado . . . . . . . . . : Sim\n   Endereço IPv4 . . . . . . . . . . : 192.168.1.20',
    'Leia apenas o bloco do adaptador em uso (ignore os que mostram "Mídia desconectada"). DHCP = Sim significa IP automático; Não indica IP fixo manual.',
  ],
  'ip.link': [
    'Endereço IPv4 de Configuração Automática : 169.254.42.19\nMáscara de Sub-rede . . . . . . . . . . . : 255.255.0.0\nGateway Padrão . . . . . . . . . . . . . . :',
    'Todo IP iniciado por 169.254 (APIPA) com Gateway em branco significa que o Windows não recebeu resposta do servidor DHCP.',
  ],
  'compartilhada.start': [
    'Impressoras e scanners:\n• HP_Recepcao em srv-print01  (Pronta)\n• HP_Recepcao_ANTIGA          (Offline)',
    'Confirme se a fila usada é a publicada no servidor atual (em srv-print01) e não um atalho antigo que ficou na máquina.',
  ],
  'azul.start': [
    'Código de parada: DRIVER_IRQL_NOT_LESS_OR_EQUAL\nO que falhou: Netwtw10.sys',
    'Anote sempre as duas linhas: o Código de parada mostra o tipo de erro e o arquivo .sys (quando aparece) aponta o driver envolvido — aqui, placa Wi-Fi Intel.',
  ],
  'ram.start': [
    'Logs do Windows › Sistema\nOrigem: MemoryDiagnostics-Results\n"O Diagnóstico de Memória do Windows detectou um erro de hardware"',
    'Só considere falha física confirmada quando existir uma entrada explícita de erro gerada pelo Diagnóstico de Memória.',
  ],
  'ram.uso': [
    'Gerenciador de Tarefas › Processos\nMemória: 94% (7,5 / 8,0 GB)\n• Google Chrome (18 abas) — 3.420 MB\n• Microsoft Teams — 1.180 MB',
    'Quando o total passa de 85–90% continuamente, o PC fica lento por falta de RAM livre — não necessariamente por defeito físico.',
  ],
  'disco.start': [
    'Logs do Windows › Sistema\nOrigem: disk | ID do Evento: 7\n"O dispositivo \\Device\\Harddisk0\\DR0 possui um bloco defeituoso."',
    'Erros repetidos com Origem "disk" (IDs 7, 11, 51 ou 153) indicam falha iminente de leitura/gravação e pedem backup imediato.',
  ],
  'disco.livre': [
    'Disco Local (C:)\n[███████████████████░] Vermelho\n1,4 GB livres de 237 GB',
    'Quando a barra de C: fica vermelha (menos de 10% livre), o Windows trava para criar arquivos temporários, atualizar ou sincronizar.',
  ],
  'driver.aviso': [
    'Propriedades › Guia Geral › Status do dispositivo:\n"Os drivers para este dispositivo não estão instalados. (Código 28)"',
    'Códigos comuns: 22 = desabilitado (basta habilitar); 28 = falta driver; 10 ou 43 = dispositivo travou ou com falha de driver/hardware.',
  ],
  'dominio.start': [
    'Falha na relação de confiança entre esta estação de trabalho e o domínio primário.',
    'Essa mensagem é da conta do computador no Active Directory, não da senha do usuário — trocar a senha do usuário não resolve.',
  ],
  'vpn.estado': [
    'Cliente VPN Corporativo:\nStatus: Conectado · IP do túnel: 10.200.14.8\nvs.\nStatus: Conectando... (erro de tempo limite / MFA)',
    'Se aparece IP do túnel e "Conectado", o foco passa a ser DNS/rota interna; se fica preso em "Conectando...", investigue MFA, hora do PC ou bloqueio da rede local.',
  ],
  'atualizacao.falha': [
    'Histórico de atualizações:\nKB5034441 — Falha na instalação em 13/12/2026 (0x80070643)',
    'Confira sempre a data mais recente do mesmo KB: se depois da falha aparece "Instalada com êxito", o pacote já foi corrigido.',
  ],
  'bitlocker.id': [
    'Recuperação do BitLocker\nID da chave de recuperação:\nA1B2C3D4-E5F6-7890-1234-567890ABCDEF',
    'Basta anotar os 8 primeiros caracteres (ex.: A1B2C3D4) junto com o patrimônio para localizar a chave de 48 dígitos no AD ou Entra ID.',
  ],
  'onedrive.app': [
    'OneDrive — Empresa\n[!] 1 problema de sincronização:\n"O nome do arquivo contém caracteres inválidos (Relatorio:2026.xlsx)"',
    'O próprio painel da nuvem mostra exatamente qual arquivo ou aviso (Pausado, Entrar, Sem espaço) está travando a fila.',
  ],
  'certificado.start': [
    'PowerShell › Get-Date\nsegunda-feira, 14 de dezembro de 2026 09:15:22',
    'Compare com o relógio de um celular atualizado: diferenças de vários minutos, dia ou ano quebram certificados HTTPS e login corporativo.',
  ],
  'certificado.token': [
    'certmgr.msc › Pessoal › Certificados\nEmitido para: NOME DO TITULAR | Data de Validade: 10/11/2027',
    'Se o nome não aparece, o token/driver não foi reconhecido; se a Data de Validade já passou, o certificado venceu e precisa ser renovado.',
  ],
  'reuniao.selecao': [
    'Configurações › Sistema › Som\nSaída: Headset USB (não Monitor HDMI)\nEntrada: Microfone (Headset USB) — barra oscila ao falar',
    'Se a barra de voz se move aqui mas ninguém ouve na reunião, o ajuste está nas configurações internas do Teams/Zoom ou na permissão do navegador.',
  ],
  'bluetooth.pareado': [
    'Bluetooth e dispositivos:\n• Headset Corp — Conectado (voz, música)\n• Mouse Sem Fio — Emparelhado (desconectado)',
    '"Emparelhado" significa apenas salvo no PC, mas desligado ou conectado a outro aparelho (como o celular do usuário).',
  ],
  'dock.start': [
    'Configurações › Sistema › Tela\n[  1  ] [  2  ]  ·  Modo: Estender estes vídeos',
    'Se aparecer apenas o quadrado [ 1 ], o Windows não detectou o monitor externo; se aparecer [ 1 ] [ 2 ], ajuste com Windows + P.',
  ],
}
