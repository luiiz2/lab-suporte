import type { QuestionLearningEntry } from './types'

export const learningBatch3: Record<string, QuestionLearningEntry> = {
  'roteamento.rota': {
    learn: {
      purpose:
        'Verificar se a sub-rede IPv4 do roteador doméstico coincide com a faixa onde está o servidor corporativo, impedindo que o Windows encaminhe o tráfego pelo túnel da VPN.',
      eliminates:
        'Descarta falha de autenticação da VPN, queda do servidor interno ou bloqueio de firewall quando o pacote nem chega a sair pela interface do túnel.',
      riskIfSkipped:
        'Pular essa checagem leva a reinstalar o cliente VPN, trocar DNS ou abrir chamado para a equipe de servidores sem perceber que o conflito de faixa ocorre no Wi-Fi de casa.',
      beginnerTip:
        'Com máscara 255.255.255.0 (/24), compare os três primeiros números do IP do Wi-Fi de casa no ipconfig com os três primeiros números do servidor interno. Quando são iguais (como 192.168.1.x), o Windows prioriza a rede local.',
      beginnerTerms: ['VPN', 'IP (Endereço IP)', 'Máscara de sub-rede', 'CIDR', 'Gateway', 'DNS'],
    },
    example: {
      normal: {
        label: 'Faixas distintas — tráfego encaminhado pela VPN',
        output:
          'Wi-Fi de casa (ipconfig): 192.168.0.24 / 255.255.255.0\nServidor interno (nslookup): 10.20.4.50\nroute print -4 → 10.20.0.0   255.255.0.0   10.250.0.1   (Interface VPN)',
        cue: 'Os prefixos de rede são diferentes (192.168.0.x na residência e 10.20.4.x na empresa) e a rota ativa envia o tráfego interno para o gateway da VPN, descartando sobreposição.',
      },
      abnormal: {
        label: 'Sobreposição de sub-rede — pacote retido na rede doméstica',
        output:
          'Wi-Fi de casa (ipconfig): 192.168.1.24 / 255.255.255.0\nServidor interno (nslookup): 192.168.1.50\nroute print -4 → 192.168.1.0   255.255.255.0   No vínculo   192.168.1.24 (Wi-Fi)',
        cue: 'Ambas as redes usam 192.168.1.0/24; a rota local "No vínculo" na placa Wi-Fi tem prioridade sobre o túnel VPN, fazendo o Windows procurar o servidor dentro da casa.',
      },
      tip: 'Roteadores residenciais costumam vir de fábrica em 192.168.0.x ou 192.168.1.x. Confirmar a tabela com route print -4 evita confundir erro de roteamento com queda do servidor.',
    },
  },

  'redepublica.start': {
    learn: {
      purpose:
        'Confirmar se o Windows aplicou o perfil de firewall “Rede pública” ao adaptador ativo em vez de “Rede de domínio” ou “Rede privada”.',
      eliminates:
        'Separa bloqueios causados pelas regras restritivas do Firewall do Windows no perfil Público de falhas reais na placa de rede, no switch ou no servidor de destino.',
      riskIfSkipped:
        'Sem conferir o perfil de rede, o técnico pode perder tempo revisando permissões de pasta, drivers de impressora ou cabeamento enquanto o próprio Firewall do Windows bloqueia as portas locais.',
      beginnerTip:
        'Em Windows + I › Rede e Internet, clique exatamente na conexão em uso (Ethernet ou no nome do Wi-Fi conectado) para ver o campo “Tipo de perfil de rede”. Em PCs no domínio corporativo, o esperado é aparecer o domínio e não “Rede pública”.',
      beginnerTerms: ['LAN', 'Active Directory (AD)'],
    },
    example: {
      normal: {
        label: 'Perfil de Domínio ou Rede privada ativo',
        output:
          'Configurações › Rede e Internet › Ethernet\nStatus: Conectado\nTipo de perfil de rede: Rede de domínio (empresa.local)',
        cue: 'O Windows reconheceu a rede corporativa (ou uma LAN confiável em perfil Privada), mantendo liberadas as regras internas de compartilhamento e descoberta.',
      },
      abnormal: {
        label: 'Adaptador classificado como Rede pública',
        output:
          'Configurações › Rede e Internet › Ethernet\nStatus: Conectado\nTipo de perfil de rede: (•) Rede pública (recomendado)',
        cue: 'Mesmo conectado na rede do trabalho, o adaptador caiu no perfil Público, no qual o Firewall fecha descoberta de rede, compartilhamento de arquivos e portas locais.',
      },
      tip: 'Note que o próprio Windows exibe “(recomendado)” ao lado de Rede pública por precaução para locais abertos — na rede interna do escritório, porém, essa classificação costuma ser o motivo do bloqueio.',
    },
  },

  'redepublica.dominio': {
    learn: {
      purpose:
        'Identificar se o computador pertence a um domínio do Active Directory ou a um grupo de trabalho (WORKGROUP) antes de alterar o perfil de firewall.',
      eliminates:
        'Separa falha de reconhecimento do controlador de domínio (serviço NLA sem contato com o AD) de uma estação fora do domínio que apenas precisa do perfil Privada em rede local confiável.',
      riskIfSkipped:
        'Forçar manualmente o perfil para Privada em uma máquina que deveria autenticar no domínio mascara problemas de DNS ou comunicação com o AD, além de poder violar políticas de segurança do local.',
      beginnerTip:
        'Ingresso no domínio (visto em sysdm.cpl › Nome do Computador) e perfil atual da conexão (visto em Get-NetConnectionProfile) são coisas diferentes: um PC de domínio pode cair temporariamente em NetworkCategory: Public quando não alcança o controlador de domínio.',
      beginnerTerms: ['Active Directory (AD)', 'DNS', 'LAN'],
    },
    example: {
      normal: {
        label: 'Estação ingressada em domínio corporativo (AD)',
        output:
          'sysdm.cpl › Nome do Computador → Domínio: empresa.local\nPS C:\\> Get-NetConnectionProfile\nName: Rede 2 | InterfaceAlias: Ethernet | NetworkCategory: Public',
        cue: 'A máquina pertence ao domínio empresa.local, mas o perfil caiu para Public — sinal de que o Windows não conseguiu validar o controlador de domínio ao subir a rede.',
      },
      abnormal: {
        label: 'Estação em grupo de trabalho (WORKGROUP)',
        output:
          'sysdm.cpl › Nome do Computador → Grupo de trabalho: WORKGROUP\nPS C:\\> Get-NetConnectionProfile\nName: Rede Escritório | InterfaceAlias: Ethernet | NetworkCategory: Public',
        cue: 'O computador não participa do Active Directory (está em WORKGROUP); nesse cenário, o perfil só alterna entre Público e Privada conforme a política da rede local.',
      },
      tip: 'Registre o campo InterfaceAlias e NetworkCategory do Get-NetConnectionProfile no atendimento para deixar claro qual adaptador ficou em Public antes de qualquer ajuste autorizado.',
    },
  },

  'ponto.start': {
    learn: {
      purpose:
        'Testar se a falta de sinal Ethernet na estação é causada por um cabo de mesa (patch cord) rompido ou com conector folgado.',
      eliminates:
        'Descarta imediatamente defeito no cabeamento estruturado da parede, no switch do rack e na placa de rede quando um segundo patch cord restabelece o link.',
      riskIfSkipped:
        'Acionar a equipe de cabeamento ou abrir chamado de infraestrutura para um ponto de parede quando o problema está apenas no cabo da mesa gera atraso desnecessário e deslocamento improdutivo.',
      beginnerTip:
        'Ao encaixar o RJ-45 na parede e no PC (ou dock), sinta o clique da trava plástica e aguarde até 10 segundos para o Windows negociar o link no Get-NetAdapter. Observe também os LEDs junto à porta Ethernet.',
      beginnerTerms: ['LAN', 'MAC (Endereço físico)'],
    },
    example: {
      normal: {
        label: 'Link Ethernet restabelecido com patch cord bom',
        output:
          'PS C:\\> Get-NetAdapter\nName       Status   LinkSpeed\nEthernet   Up       1 Gbps\n(LED verde aceso e âmbar piscando na porta RJ-45)',
        cue: 'A coluna Status mudou para Up com velocidade negociada (100 Mbps ou 1 Gbps) após trocar o cabo, confirmando que o defeito estava no patch cord anterior.',
      },
      abnormal: {
        label: 'Continua sem enlace físico mesmo com cabo testado',
        output:
          'PS C:\\> Get-NetAdapter\nName       Status         LinkSpeed\nEthernet   Disconnected   0 bps\n(LEDs da porta RJ-45 completamente apagados)',
        cue: 'Mesmo com um patch cord comprovadamente bom, o adaptador permanece em Disconnected (0 bps), indicando falha na tomada da parede, na porta do switch ou na própria placa/dock.',
      },
      tip: 'Get-NetAdapter mede a negociação física entre a placa de rede e a porta do switch — ele confirma se há sinal elétrico no cabo, independentemente de o PC já ter recebido IP.',
    },
  },

  'ponto.placa': {
    learn: {
      purpose:
        'Isolar por teste cruzado se a ausência de link físico pertence ao ponto de parede/cabeamento estruturado ou à placa de rede (ou dock) do computador atendido.',
      eliminates:
        'Evita culpar a infraestrutura do prédio quando a placa Ethernet do PC está desabilitada/danificada, ou condenar o notebook quando a tomada da parede está sem patch no rack.',
      riskIfSkipped:
        'Sem o teste cruzado entre PC e tomada vizinha, o chamado corre o risco de ir para a fila errada (infraestrutura de rede vs. manutenção de hardware/N2), dobrando o tempo de parada do usuário.',
      beginnerTip:
        'Antes de condenar a placa do PC, abra ncpa.cpl (Windows + R) e verifique se o ícone Ethernet não está cinza com o status “Desabilitado” — um adaptador desligado no Windows também não sobe link em nenhuma tomada.',
      beginnerTerms: ['LAN', 'Driver'],
    },
    example: {
      normal: {
        label: 'Defeito acompanha a tomada da parede (PC saudável)',
        output:
          'PC atendido na tomada P2-014 → Ethernet: Cabo de rede desconectado\nMesmo PC na tomada vizinha P2-015 → Ethernet: Up (1 Gbps)',
        cue: 'O computador negocia link normalmente em outra tomada ativa (ou outro notebook também falha na P2-014), provando que a falha está no ponto de parede ou na porta do switch.',
      },
      abnormal: {
        label: 'Defeito acompanha este computador (placa, dock ou adaptador)',
        output:
          'Notebook de teste na tomada P2-014 → Ethernet: Up (1 Gbps)\nPC atendido em P2-014 e P2-015 → Ethernet: Disconnected (ou Desabilitado em ncpa.cpl)',
        cue: 'A tomada entrega sinal para outro equipamento, mas este PC não reconhece cabo em nenhum ponto funcional, isolando o defeito à interface Ethernet, dock USB-C ou driver local.',
      },
      tip: 'Quando a falha acompanha a tomada, anote sempre a etiqueta física gravada no espelho da parede (ex.: P2-014) — sem essa identificação a equipe de redes não localiza a porta no patch panel.',
    },
  },

  'mfa.start': {
    learn: {
      purpose:
        'Confirmar se o titular ainda possui o mesmo celular com a conta corporativa cadastrada no aplicativo autenticador antes de investigar erros de código ou notificação.',
      eliminates:
        'Descarta perda de sincronismo de relógio, falha de internet ou bloqueio de notificação push quando as chaves criptográficas do MFA simplesmente não existem no aparelho atual.',
      riskIfSkipped:
        'Tentar reenviar códigos ou notificações para um celular formatado ou trocado não funciona e pode gerar múltiplas tentativas falhas que bloqueiam temporariamente a conta do usuário.',
      beginnerTip:
        'Reinstalar o Microsoft Authenticator em um celular novo não transfere automaticamente as chaves corporativas de MFA. Pergunte diretamente se houve troca, restauração de fábrica ou remoção do app.',
      beginnerTerms: ['Entra ID'],
    },
    example: {
      normal: {
        label: 'Mesmo aparelho com conta corporativa listada no app',
        output:
          'Microsoft Authenticator (aparelho original)\nConta listada: ana.silva@empresa.com.br\nCódigo único de 6 dígitos ativo (renovação a cada 30s)',
        cue: 'A conta permanece vinculada no mesmo telefone onde o segundo fator foi registrado, permitindo investigar conectividade, notificações ou relógio do aparelho.',
      },
      abnormal: {
        label: 'Aparelho trocado, formatado ou conta ausente do autenticador',
        output:
          'Microsoft Authenticator (celular novo)\nContas cadastradas: (nenhuma conta corporativa)\nRelato: “Troquei de celular ontem e baixei o app de novo.”',
        cue: 'Sem a chave cadastrada no dispositivo atual, o usuário precisará autenticar por um método alternativo já cadastrado ou passar por redefinição de MFA seguindo a validação de identidade da TI.',
      },
      tip: 'Nunca aceite validar identidade por meios informais ao encaminhar redefinição de MFA: o time de acessos exige o procedimento oficial da empresa para evitar engenharia social.',
    },
  },

  'mfa.metodo': {
    learn: {
      purpose:
        'Verificar se o celular tem acesso real à internet, notificações liberadas e relógio automático sincronizado para que notificações push e códigos TOTP de 6 dígitos sejam aceitos.',
      eliminates:
        'Separa falhas simples no smartphone (Modo Avião, Wi-Fi sem saída, Não Perturbe ou hora manual desajustada) de bloqueios ou erros no serviço de identidade corporativo.',
      riskIfSkipped:
        'Solicitar reset de MFA ou abrir chamado de identidade sem checar o relógio automático e a conexão do celular faz o mesmo erro continuar acontecendo até após recadastrar o autenticador.',
      beginnerTip:
        'Códigos de 6 dígitos (TOTP) são gerados matematicamente a partir do horário exato do aparelho e mudam a cada 30 segundos. Um atraso de apenas 1 minuto no relógio manual já faz o servidor rejeitar o código como inválido.',
      beginnerTerms: ['Entra ID'],
    },
    example: {
      normal: {
        label: 'Internet ativa e data/hora automáticas corretas',
        output:
          'Celular: 4G/Wi-Fi com internet ativa · Modo Avião: Desligado\nConfigurações › Data e hora: Definir automaticamente (Ativado)\nHorário do aparelho confere no segundo com o horário oficial',
        cue: 'O telefone tem conectividade, notificações livres e relógio sincronizado — se o MFA ainda recusa aprovação ou código, o problema está no registro do método ou na política de acesso.',
      },
      abnormal: {
        label: 'Sem internet real, push silenciado ou relógio desajustado',
        output:
          'Celular: Wi-Fi sem internet ou Não Perturbe ligado (push não chega)\nConfigurações › Data e hora: Automático desativado (relógio 2 min atrasado)\nLogin retorna: “O código inserido está incorreto”',
        cue: 'Notificações push não alcançam o aparelho sem dados ativos, e o relógio defasado invalida os códigos de 6 dígitos gerados localmente.',
      },
      tip: 'Peça ao titular para alternar brevemente entre Wi-Fi e dados móveis (4G/5G) e ativar o ajuste automático de data, hora e fuso antes de gerar um novo código.',
    },
  },

  'hello.start': {
    learn: {
      purpose:
        'Testar se o titular consegue entrar no Windows usando a senha corporativa em “Opções de entrada”, separando falha do Windows Hello (PIN/biometria) de problema na conta.',
      eliminates:
        'Descarta conta bloqueada, senha expirada ou falha geral de autenticação no domínio quando a entrada com senha abre normalmente a área de trabalho.',
      riskIfSkipped:
        'Redefinir a senha do usuário ou mexer na conta no Active Directory/Entra ID quando o problema é apenas o PIN corrompido ou o chip TPM travado não corrige o Windows Hello e pode gerar loops de credencial em outros apps.',
      beginnerTip:
        'Abaixo do campo do PIN há um link discreto chamado “Opções de entrada” com um ícone de chave (Senha). Sempre peça para o próprio titular digitar a senha — nunca peça para ditar, anotar nem enviar a senha.',
      beginnerTerms: ['TPM', 'Active Directory (AD)', 'Entra ID'],
    },
    example: {
      normal: {
        label: 'Login concluído com a senha corporativa',
        output:
          'Tela de entrada: “Algo aconteceu e seu PIN não está disponível (0x80090016)”\nOpções de entrada › [Chave] Senha → Área de trabalho carregada normalmente',
        cue: 'A conta corporativa está ativa e válida; o defeito está isolado ao contêiner do Windows Hello (PIN, digital, rosto ou comunicação com o chip TPM).',
      },
      abnormal: {
        label: 'Senha também falha ou opção não aparece',
        output:
          'Opções de entrada › [Chave] Senha → “Nome de usuário ou senha incorretos” / “Conta bloqueada”\n(ou o ícone de senha não aparece disponível na tela de entrada)',
        cue: 'A falha vai além do PIN: pode envolver senha incorreta/expirada, bloqueio de conta, falta de acesso ao controlador de domínio ou política que restringe métodos de entrada.',
      },
      tip: 'Anote o código exato exibido na mensagem do PIN (como 0x80090016 ou 0x8009002d), pois ele indica rapidamente ao N2 se o chip TPM perdeu a chave do Windows Hello.',
    },
  },

  'senhaexp.start': {
    learn: {
      purpose:
        'Confirmar se o notebook alcança a rede interna corporativa (escritório ou túnel VPN) para gravar a alteração de senha no controlador de domínio.',
      eliminates:
        'Separa a limitação normal de troca de senha offline em home office de falhas reais de política de senha ou erro de autenticação dentro da rede corporativa.',
      riskIfSkipped:
        'Orientar o usuário em home office sem VPN a tentar trocar a senha repetidamente na tela de login só gera erros de “domínio indisponível” e pode deixar o cache local dessincronizado.',
      beginnerTip:
        'Computadores no domínio do Active Directory precisam conversar com o servidor da empresa para validar e atualizar a senha. Fora do escritório, isso só acontece com VPN conectada (inclusive VPN pré-logon na tela de entrada) ou via portal web de autoatendimento (SSPR), quando habilitado.',
      beginnerTerms: ['Active Directory (AD)', 'VPN'],
    },
    example: {
      normal: {
        label: 'Conectado à rede interna do escritório ou via VPN',
        output:
          'Estação no cabo/Wi-Fi interno da empresa (ou túnel VPN pré-logon conectado)\nAviso: “A senha do usuário deve ser alterada antes de entrar.”',
        cue: 'Há caminho direto até o controlador de domínio, permitindo realizar a troca de senha diretamente pela tela do Windows (Ctrl + Alt + Del) respeitando as regras de complexidade.',
      },
      abnormal: {
        label: 'Em home office sem VPN ativa',
        output:
          'Wi-Fi residencial conectado · VPN: Desconectada\nTentativa de troca na tela de entrada → “Não há servidores de logon disponíveis”',
        cue: 'Sem alcance ao controlador de domínio, o Windows não consegue efetivar a nova senha localmente; é necessário usar VPN pré-logon (se houver) ou o portal corporativo de redefinição/troca de senha.',
      },
      tip: 'Sempre oriente o titular a digitar a nova senha diretamente — nunca solicite nem cadastre senhas pessoais pelo telefone ou chat.',
    },
  },

  'perfiltemp.start': {
    learn: {
      purpose:
        'Confirmar objetivamente pela variável %USERPROFILE% se o Windows carregou um Perfil Temporário (C:\\Users\\TEMP) em vez do perfil real do usuário.',
      eliminates:
        'Separa rapidamente um carregamento em perfil temporário — onde os arquivos originais continuam preservados na pasta verdadeira — de exclusão acidental, erro de sincronização do OneDrive ou redirecionamento de pasta.',
      riskIfSkipped:
        'Não identificar o perfil temporário logo no início coloca em risco todo trabalho novo feito durante a sessão, pois o Windows descarta automaticamente a pasta TEMP ao reiniciar ou fazer logoff.',
      beginnerTip:
        'Assim que confirmar que %USERPROFILE% termina em TEMP, avise o usuário imediatamente para NÃO salvar nem criar arquivos na Área de Trabalho ou Documentos até o perfil original voltar.',
    },
    example: {
      normal: {
        label: 'Perfil nominal do usuário carregado',
        output:
          'C:\\> echo %USERPROFILE%\nC:\\Users\\ana.silva\n(Sem notificação de perfil temporário na barra de tarefas)',
        cue: 'O Windows abriu a pasta verdadeira da conta; se arquivos sumiram, a investigação segue para Lixeira, OneDrive, pasta de rede ou movimentação acidental.',
      },
      abnormal: {
        label: 'Sessão aberta em Perfil Temporário (TEMP)',
        output:
          'C:\\> echo %USERPROFILE%\nC:\\Users\\TEMP.EMPRESA.001\nNotificação: “Não podemos entrar na sua conta”',
        cue: 'O caminho apontando para TEMP confirma o perfil temporário — a tela vazia não significa que os arquivos foram apagados, mas nada salvo nessa sessão será mantido.',
      },
      tip: 'O sufixo pode aparecer como TEMP, TEMP.DOMINIO ou TEMP.DOMINIO.001; qualquer um deles indica perfil temporário.',
    },
  },

  'perfiltemp.reinicio': {
    learn: {
      purpose:
        'Confirmar de forma somente leitura se a pasta original do usuário em C:\\Users e os arquivos locais continuam íntegros antes de tentar reiniciar ou escalar reparo de perfil.',
      eliminates:
        'Separa um travamento temporário no carregamento do registro do perfil (NTUSER.DAT) de perda real da pasta, corrupção severa do sistema de arquivos ou falha de disco.',
      riskIfSkipped:
        'Reiniciar, recriar perfil ou rodar ferramentas de limpeza sem conferir se a pasta original existe e se há backup/OneDrive sincronizado pode agravar a perda de dados caso o disco esteja com erro de leitura.',
      beginnerTip:
        'Abra C:\\Users apenas para visualizar e conferir se Documentos e Área de Trabalho estão lá dentro. Nunca mova, renomeie nem apague pastas de usuário manualmente sem backup e procedimento aprovado.',
    },
    example: {
      normal: {
        label: 'Pasta original preservada e legível em C:\\Users',
        output:
          'C:\\Users\\ana.silva\\Desktop (14 itens legíveis)\nC:\\Users\\ana.silva\\Documents (82 itens legíveis)\nPasta TEMP presente apenas para a sessão atual',
        cue: 'Os dados do usuário seguem íntegros na pasta original, dando segurança para verificar o backup/OneDrive e seguir o procedimento controlado de reinício ou reparo.',
      },
      abnormal: {
        label: 'Pasta original ausente ou ilegível',
        output:
          'C:\\Users\\ → Pasta ana.silva ausente ou vazia\n(ou ao abrir exibe: “O local não está disponível / erro de dados (verificação cíclica de redundância)”)',
        cue: 'A ausência da pasta ou erro de leitura aponta corrupção do volume, perfil excluído ou falha física de armazenamento — exige contenção e acionamento do N2 antes de tentar reiniciar várias vezes.',
      },
      tip: 'Antes de reiniciar, confirme se o usuário salvou algo por engano dentro da sessão TEMP atual e copie esse item para local seguro (como nuvem corporativa ou pasta temporária autorizada).',
    },
  },

  'uac.start': {
    learn: {
      purpose:
        'Validar a procedência, o editor verificado e a homologação corporativa do executável antes de aprovar qualquer elevação de privilégio no Controle de Conta de Usuário (UAC).',
      eliminates:
        'Bloqueia a instalação inadvertida de softwares piratas, sem licença, adware ou malwares disfarçados que solicitam privilégios administrativos.',
      riskIfSkipped:
        'Digitar credenciais de administrador sem conferir “Mostrar mais detalhes” entrega controle total do sistema operacional a um arquivo não autorizado, criando risco direto de incidente de segurança.',
      beginnerTip:
        'Sempre clique em “Mostrar mais detalhes” na janela do UAC para conferir o caminho real do arquivo e o campo “Editor verificado”. Janela com faixa amarela e “Editor: Desconhecido” exige atenção redobrada e nunca deve ser aprovada sem validação formal.',
    },
    example: {
      normal: {
        label: 'Software homologado com editor verificado',
        output:
          'Controle de Conta de Usuário (faixa azul)\nPrograma: FortiClient VPN Setup\nEditor verificado: Fortinet Inc.\nOrigem: pacote homologado pela TI corporativa',
        cue: 'O aplicativo é reconhecido, assinado digitalmente pelo fabricante legítimo e alinhado a uma necessidade de trabalho aprovada pela empresa.',
      },
      abnormal: {
        label: 'Executável não aprovado ou de editor desconhecido',
        output:
          'Controle de Conta de Usuário (faixa amarela)\nPrograma: conversor_pdf_gratis_setup.exe\nEditor: Desconhecido\nLocal: C:\\Users\\ana.silva\\Downloads',
        cue: 'Instalador baixado fora dos canais oficiais e sem assinatura verificada; a elevação deve ser recusada e o usuário orientado sobre alternativas homologadas.',
      },
      tip: 'Mesmo quando o editor é verificado, confirme se o software está na lista aprovada da organização — aplicativos legítimos ainda podem exigir licença ou aprovação de segurança.',
    },
  },

  'uac.catalogo': {
    learn: {
      purpose:
        'Verificar se o software homologado já está publicado no Portal da Empresa (Intune) ou Central de Software (SCCM) para instalação automatizada sem elevação manual.',
      eliminates:
        'Evita uso desnecessário de credenciais administrativas na estação do usuário quando a própria loja corporativa entrega a versão padronizada e segura do programa.',
      riskIfSkipped:
        'Instalar executáveis baixados da internet com senha de administrador foge do gerenciamento centralizado de versões, quebra atualizações automáticas e expõe a credencial privilegiada sem necessidade.',
      beginnerTip:
        'Programas publicados no Portal da Empresa ou na Central de Software já foram empacotados pela TI e instalam em segundo plano com permissão gerenciada, sem pedir senha de administrador ao usuário.',
      beginnerTerms: ['Entra ID', 'Driver'],
    },
    example: {
      normal: {
        label: 'Aplicativo disponível no catálogo corporativo',
        output:
          'Portal da Empresa / Central de Software\nBusca: “Adobe Acrobat Reader” → Encontrado (Versão corporativa)\nAção disponível: [ Instalar ]',
        cue: 'O software consta na loja interna da organização e pode ser instalado diretamente pelo usuário com a configuração oficial, sem precisar de UAC.',
      },
      abnormal: {
        label: 'Não listado no catálogo ou necessidade de ajuste/driver',
        output:
          'Portal da Empresa / Central de Software\nBusca: “Driver Leitor Biométrico X200” → Nenhum resultado encontrado',
        cue: 'O item não está publicado no autoatendimento (ou o pedido de UAC se refere a um driver/ajuste técnico específico), exigindo atendimento com procedimento administrativo autorizado.',
      },
      tip: 'Se o Portal da Empresa não abrir ou não listar nada, vale conferir se o computador está com vínculo saudável no Entra ID antes de concluir que o software não existe no catálogo.',
    },
  },

  'entraid.start': {
    learn: {
      purpose:
        'Verificar pelo comando dsregcmd /status se o computador mantém o registro de dispositivo ativo no Microsoft Entra ID (AzureAdJoined ou WorkplaceJoined = YES).',
      eliminates:
        'Separa um dispositivo que perdeu totalmente o vínculo com a nuvem corporativa (ou nunca foi registrado) de um PC registrado cuja falha está apenas no token de sessão (SSO/PRT).',
      riskIfSkipped:
        'Reinstalar Office, limpar cache do Teams ou recriar perfil do Outlook sem validar o vínculo do dispositivo no Entra ID não resolve o loop de login se a máquina estiver desvinculada.',
      beginnerTip:
        'O comando dsregcmd /status gera um relatório longo, mas nesta etapa olhe apenas o primeiro bloco (“Device State”): confira se AzureAdJoined ou WorkplaceJoined aparece como YES.',
      beginnerTerms: ['Entra ID', 'Active Directory (AD)'],
    },
    example: {
      normal: {
        label: 'Dispositivo vinculado ao Entra ID (YES)',
        output:
          'C:\\> dsregcmd /status\n| Device State |\nAzureAdJoined   : YES\nDomainJoined    : YES\nWorkplaceJoined : NO',
        cue: 'Ao menos um dos vínculos (AzureAdJoined ou WorkplaceJoined) está como YES, provando que o registro do dispositivo existe — o passo seguinte é avaliar o token SSO (AzureAdPrt).',
      },
      abnormal: {
        label: 'Dispositivo sem vínculo ativo (NO)',
        output:
          'C:\\> dsregcmd /status\n| Device State |\nAzureAdJoined   : NO\nEnterpriseJoined: NO\nWorkplaceJoined : NO',
        cue: 'Ambos os estados de vínculo estão como NO (ou há erro no registro do dispositivo), impedindo que o Windows autentique o equipamento nas políticas de Acesso Condicional.',
      },
      tip: 'Em ambientes híbridos (AD local + Entra ID), o comum é ver DomainJoined : YES junto com AzureAdJoined : YES; em estações pessoais autorizadas (BYOD), costuma aparecer WorkplaceJoined : YES.',
    },
  },

  'entraid.conta': {
    learn: {
      purpose:
        'Checar na seção SSO State do dsregcmd /status se o Windows possui um Primary Refresh Token válido (AzureAdPrt : YES) ou se há falha no broker de autenticação/TPM.',
      eliminates:
        'Separa uma simples solicitação de reautenticação de conta (com PRT íntegro) de quebra no token SSO ou falha no chip TPM (códigos 80090016 / 80090030) que afeta todos os apps Microsoft 365 ao mesmo tempo.',
      riskIfSkipped:
        'Mandar o usuário digitar a senha repetidamente no Outlook, Teams e OneDrive quando AzureAdPrt está NO ou o TPM retornou 80090016 só gera loops infinitos de erro sem renovar o token.',
      beginnerTip:
        'Role a saída do dsregcmd /status até encontrar o bloco “SSO State”. O campo AzureAdPrt é o “crachá digital” do Windows para entrar automaticamente nos apps Microsoft; se estiver NO, o login único quebrou.',
      beginnerTerms: ['Entra ID', 'TPM'],
    },
    example: {
      normal: {
        label: 'Token SSO ativo e sem erros de TPM',
        output:
          '| SSO State |\nAzureAdPrt           : YES\nAzureAdPrtUpdateTime : 2026-12-15 08:14:22 UTC\nApps M365: sem código 80090016 / 80090030',
        cue: 'O Windows possui token SSO válido e atualizado; se um aplicativo pede atenção na conta, a correção tende a ser reautenticar a conta em Configurações ou no próprio app.',
      },
      abnormal: {
        label: 'Token SSO ausente (NO) ou erro de TPM/broker',
        output:
          '| SSO State |\nAzureAdPrt : NO\nOutlook/Teams: “Seu computador apresentou mau funcionamento do TPM (80090016)”',
        cue: 'Com AzureAdPrt em NO ou códigos 80090016/80090030, o Windows não consegue emitir credenciais SSO para os aplicativos Microsoft — exigindo reparo do vínculo/broker ou ação de N2 no TPM.',
      },
      tip: 'Confirme também a data e hora do computador se AzureAdPrt estiver NO: relógio muito defasado impede a renovação dos tokens do Entra ID.',
    },
  },

  'rdp.start': {
    learn: {
      purpose:
        'Testar diretamente a conectividade TCP na porta 3389 do destino via Test-NetConnection para confirmar se a Área de Trabalho Remota está acessível pela rede.',
      eliminates:
        'Separa bloqueios de infraestrutura (PC remoto desligado, VPN fora do ar, DNS errado ou firewall fechando a porta 3389) de problemas internos no servidor (credencial, licença RDS ou usuário sem permissão de acesso remoto).',
      riskIfSkipped:
        'Revisar grupo “Usuários da Área de Trabalho Remota” ou redefinir senha quando a porta 3389 nem responde na rede desperdiça tempo na camada errada.',
      beginnerTip:
        'Diferente do ping comum (que muitos firewalls bloqueiam), Test-NetConnection -Port 3389 testa exatamente a porta usada pelo RDP. Olhe a última linha: TcpTestSucceeded : True significa caminho de rede liberado.',
      beginnerTerms: ['VPN', 'DNS', 'IP (Endereço IP)', 'ICMP'],
    },
    example: {
      normal: {
        label: 'Porta TCP 3389 acessível no destino',
        output:
          'PS C:\\> Test-NetConnection -ComputerName srv-fin01 -Port 3389\nRemoteAddress    : 10.20.4.18\nRemotePort       : 3389\nTcpTestSucceeded : True',
        cue: 'O DNS resolveu o nome e a porta 3389 respondeu (True); se o mstsc ainda falha, o foco passa a ser autenticação (NLA), permissão de grupo ou certificado/política RDP.',
      },
      abnormal: {
        label: 'Porta 3389 fechada, timeout ou falha de DNS',
        output:
          'PS C:\\> Test-NetConnection -ComputerName srv-fin01 -Port 3389\nWARNING: TCP connect to (10.20.4.18 : 3389) failed\nTcpTestSucceeded : False',
        cue: 'A conexão TCP não completou na porta 3389 (ou houve erro de resolução de nome), apontando VPN desconectada, equipamento de destino desligado, RDP desativado ou bloqueio de firewall.',
      },
      tip: 'Mesmo quando PingSucceeded aparece como False na saída, confie em TcpTestSucceeded : True — servidores frequentemente bloqueiam ICMP (ping) mas mantêm o RDP aberto.',
    },
  },

  'cofre.start': {
    learn: {
      purpose:
        'Identificar se o loop de pedidos de credenciais começou logo após uma alteração recente da senha corporativa, sinalizando credenciais antigas salvas em cache.',
      eliminates:
        'Separa conflito de cache no Gerenciador de Credenciais do Windows de bloqueio ativo da conta, perda de permissão na pasta/caixa postal ou falha no servidor de autenticação.',
      riskIfSkipped:
        'Ignorar senhas antigas gravadas no cofre do Windows faz aplicativos em segundo plano (Outlook, unidade mapeada, impressora) tentarem autenticar repetidamente com a senha velha, bloqueando a conta no Active Directory em minutos.',
      beginnerTip:
        'Sempre pergunte “Você trocou sua senha nos últimos dias?” quando vir a janela “Segurança do Windows” voltando sem parar. Trocar a senha no login não atualiza automaticamente entradas salvas manualmente no Gerenciador de Credenciais.',
      beginnerTerms: ['Active Directory (AD)', 'SMB'],
    },
    example: {
      normal: {
        label: 'Sem troca recente de senha',
        output:
          'Histórico do titular: última troca de senha há 2 meses\nSintoma: pedido repentino de senha apenas ao abrir uma pasta específica (\\\\srv-arq\\RH)',
        cue: 'Como a senha não mudou recentemente, o foco sai do cache antigo e vai para alteração de permissão no recurso, expiração de token ou problema pontual na conta/servidor.',
      },
      abnormal: {
        label: 'Pedidos repetidos iniciados após troca de senha',
        output:
          'Histórico do titular: senha corporativa alterada ontem\nPop-up recorrente: “Segurança do Windows — Insira as credenciais de rede” no Outlook e na unidade Z:',
        cue: 'O início imediato após a troca de senha é sinal clássico de credenciais obsoletas no Gerenciador de Credenciais tentando autenticar em segundo plano com a senha antiga.',
      },
      tip: 'Se a conta já estiver bloqueando repetidamente após troca de senha, lembre também de conferir celulares e tablets do usuário que ainda possam ter a senha antiga salva no e-mail ou Wi-Fi corporativo.',
    },
  },

  'gpo.start': {
    learn: {
      purpose:
        'Verificar com gpresult /r se o computador consegue contatar o domínio e quais Diretivas de Grupo (GPOs) estão sendo efetivamente aplicadas ao usuário.',
      eliminates:
        'Separa falta de comunicação com o controlador de domínio (sem rede interna/VPN ou perfil sem RSOP) de um cenário em que o domínio responde, mas uma GPO específica não está vinculada ou foi filtrada.',
      riskIfSkipped:
        'Rodar gpupdate /force às cegas sem conferir gpresult /r não revela se o computador realmente alcança o domínio nem mostra se a política desejada foi negada por filtro de segurança ou OU errada.',
      beginnerTip:
        'No Prompt de Comando comum (sem precisar ser administrador), gpresult /r já mostra o bloco “CONFIGURAÇÕES DO USUÁRIO” com o nome do domínio e a lista de “Objetos de Diretiva de Grupo Aplicados”.',
      beginnerTerms: ['GPO (Diretiva de Grupo)', 'Active Directory (AD)', 'DNS', 'VPN'],
    },
    example: {
      normal: {
        label: 'Domínio alcançado e GPOs aplicadas listadas',
        output:
          'C:\\> gpresult /r\nNome do domínio: EMPRESA\nObjetos de Diretiva de Grupo Aplicados:\n  Default Domain Policy\n  GPO-Mapeamento-Financeiro',
        cue: 'O computador mantém contato com o AD e lista as diretivas aplicadas; se um mapeamento ou regra esperada faltou, verifica-se o nome da GPO, os filtros ou a atualização de sessão.',
      },
      abnormal: {
        label: 'Sem contato com o domínio ou sem dados RSOP',
        output:
          'C:\\> gpresult /r\nINFO: O usuário “EMPRESA\\ana.silva” não tem dados RSOP.\n(ou: ERRO: Não foi possível contatar o domínio)',
        cue: 'O Windows não obteve dados de política do domínio — normalmente por estar fora da rede corporativa sem VPN, falha de DNS interno ou quebra na relação de confiança.',
      },
      tip: 'Lembre que para enxergar também as GPOs de Computador no gpresult /r é necessário privilégio administrativo; no N1 sem elevação, a seção de Usuário já confirma o contato com o domínio.',
    },
  },

  'licencawin.start': {
    learn: {
      purpose:
        'Identificar se o aviso “Ativar o Windows” decorre de longo período sem contato com o servidor corporativo KMS (home office prolongado sem VPN) ou de problema real de licença.',
      eliminates:
        'Evita abrir chamado de compra/troca de chave ou suspeitar de cópia irregular quando o notebook apenas ultrapassou a janela de renovação periódica do servidor KMS.',
      riskIfSkipped:
        'Tentar alterar a chave de produto manualmente ou usar soluções não oficiais quebra o licenciamento por volume da empresa e viola conformidade de software.',
      beginnerTip:
        'Empresas usam servidores KMS internos que renovam a ativação do Windows automaticamente a cada poucos meses. Se um notebook fica semanas ou meses longe do escritório sem ligar a VPN, aparece a marca d’água e o erro 0xC004F074 — basta retomar contato com a rede interna.',
      beginnerTerms: ['VPN', 'Active Directory (AD)', 'DNS'],
    },
    example: {
      normal: {
        label: 'Uso diário na rede interna (não é ausência de KMS)',
        output:
          'Estação ligada todos os dias na LAN do escritório (ou recém-formatada / placa-mãe trocada)\nConfigurações › Ativação: código de erro diferente de ausência de servidor KMS',
        cue: 'Como o equipamento já tem contato regular com a rede da empresa, o problema envolve imagem/chave incorreta, registro DNS do KMS ou troca de hardware que exige atuação da TI.',
      },
      abnormal: {
        label: 'Longo tempo fora da rede corporativa / VPN',
        output:
          'Notebook em trabalho remoto há 4 meses sem conectar a VPN\nConfigurações › Ativação: “Não foi possível conectar ao servidor de ativação da organização (0xC004F074).”',
        cue: 'A mensagem 0xC004F074 somada ao longo tempo offline aponta renovação KMS pendente, que costuma normalizar após manter o PC conectado à rede interna ou VPN.',
      },
      tip: 'Anote sempre o código hexadecimal exibido em Configurações › Sistema › Ativação sem clicar em “Alterar chave do produto” por conta própria.',
    },
  },

  'contaoutro.start': {
    learn: {
      purpose:
        'Verificar se a troca rápida de usuário (“Outro usuário”) está disponível na tela de bloqueio para permitir novo login sem derrubar a sessão do colega anterior.',
      eliminates:
        'Evita desligamento forçado ou perda de arquivos não salvos de outro colaborador quando basta alternar de conta na mesma máquina.',
      riskIfSkipped:
        'Segurar o botão físico de energia para “liberar o PC” pode destruir planilhas, e-mails e documentos abertos na sessão bloqueada do colega, além de corromper arquivos do Windows.',
      beginnerTip:
        'O botão “Outro usuário” costuma aparecer discreto no canto inferior esquerdo da tela de entrada (depois de clicar ou pressionar Espaço na imagem de bloqueio). Ele mantém a sessão anterior protegida em segundo plano.',
      beginnerTerms: ['GPO (Diretiva de Grupo)'],
    },
    example: {
      normal: {
        label: 'Opção “Outro usuário” disponível na tela',
        output:
          'Tela de entrada: carlos.souza (Conectado)\nCanto inferior esquerdo: [ Outro usuário ]',
        cue: 'A troca rápida de usuário está habilitada, permitindo que o novo colaborador clique em “Outro usuário” e faça login na própria conta sem fechar nada do colega.',
      },
      abnormal: {
        label: 'Apenas o usuário bloqueado visível (sem troca rápida)',
        output:
          'Tela de entrada: carlos.souza (Bloqueado — Insira a senha)\nCanto inferior esquerdo: nenhuma opção de “Outro usuário”',
        cue: 'A troca rápida foi ocultada por política corporativa (GPO) ou o PC exige que o titular desbloqueie/encerre a sessão antes de liberar o equipamento para outra pessoa.',
      },
      tip: 'Nunca desligue a máquina no botão físico nem peça a senha do colega ausente: se não houver “Outro usuário”, siga o procedimento corporativo de contato com o titular ou liberação autorizada.',
    },
  },

  'ftp.start': {
    learn: {
      purpose:
        'Testar diretamente a porta TCP configurada (22 para SFTP, 990 ou 21 para FTPS) com Test-NetConnection para confirmar se há alcance de rede até o servidor de transferência.',
      eliminates:
        'Separa bloqueio de firewall, falta de VPN, proxy ou erro de DNS de falhas dentro da aplicação (usuário/senha incorretos, chave SSH recusada, modo passivo/ativo ou permissão na pasta remota).',
      riskIfSkipped:
        'Ficar alterando configurações do cliente (FileZilla/WinSCP) ou redefinindo credenciais no parceiro enquanto o firewall da empresa bloqueia a porta 22/990 não resolve a transferência.',
      beginnerTip:
        'Antes de rodar o teste, confirme qual protocolo o parceiro exige: SFTP roda sobre SSH na porta 22 (diferente de FTP comum/FTPS nas portas 21 ou 990). Troque example.com pelo endereço oficial informado.',
      beginnerTerms: ['VPN', 'DNS', 'Proxy'],
    },
    example: {
      normal: {
        label: 'Porta TCP do servidor de transferência aberta',
        output:
          'PS C:\\> Test-NetConnection -ComputerName sftp.parceiro.com.br -Port 22\nRemoteAddress    : 203.0.113.25\nRemotePort       : 22\nTcpTestSucceeded : True',
        cue: 'O nome resolveu corretamente e a porta 22 aceitou conexão TCP — o foco segue para credenciais, chave SSH, lista de IPs liberados no parceiro ou permissão de pasta.',
      },
      abnormal: {
        label: 'Porta inacessível, timeout ou falha de DNS',
        output:
          'PS C:\\> Test-NetConnection -ComputerName sftp.parceiro.com.br -Port 22\nWARNING: TCP connect to (203.0.113.25 : 22) failed\nTcpTestSucceeded : False',
        cue: 'O pacote não completou o handshake TCP na porta configurada, indicando VPN desligada, bloqueio no firewall de saída, exigência de proxy ou endereço incorreto.',
      },
      tip: 'No FTPS (porta 21), mesmo que a porta inicial responda True, a listagem de pastas pode falhar depois se o firewall bloquear a faixa de portas do modo passivo — anote o passo exato onde o cliente trava.',
    },
  },

  'scanner.start': {
    learn: {
      purpose:
        'Distinguir se a digitalização que falha é disparada no painel físico da multifuncional (rede SMB/SMTP) ou a partir de um aplicativo instalado no computador.',
      eliminates:
        'Direciona imediatamente o diagnóstico para a arquitetura correta: rede/credenciais cadastradas na impressora vs. cabo USB, driver de scanner e serviço WIA no Windows.',
      riskIfSkipped:
        'Reinstalar drivers de scanner no Windows do usuário quando ele digitaliza direto pelo visor da multifuncional para uma pasta de rede não tem nenhum efeito sobre a falha.',
      beginnerTip:
        'Digitalizar pelo painel (“Scan to Folder” ou “Scan to Email”) não usa o computador do usuário na hora do envio — quem autentica no servidor é a própria impressora. Já no app do Windows, a comunicação depende do driver e do serviço WIA.',
      beginnerTerms: ['SMB', 'Driver'],
    },
    example: {
      normal: {
        label: 'Digitalização iniciada no painel da multifuncional',
        output:
          'Visor da multifuncional: [ Digitalizar › Pasta Financeiro ]\nErro no visor: “Falha de autenticação SMB ao enviar para \\\\srv-arq\\Digitalizados”',
        cue: 'A ação parte da própria multifuncional enviando arquivos pela rede (SMB ou e-mail SMTP), exigindo checar conectividade da impressora e credenciais/permissões configuradas nela.',
      },
      abnormal: {
        label: 'Digitalização iniciada em aplicativo no Windows',
        output:
          'Windows › Aplicativo Fax e Scanner / app do fabricante\nErro no PC: “Nenhum scanner detectado” ou “Não é possível comunicar-se com o scanner”',
        cue: 'A ação parte da estação Windows via USB ou rede local, exigindo verificar cabo, reconhecimento no Gerenciador de Dispositivos, driver e serviço WIA.',
      },
      tip: 'Aproveite para confirmar também se o usuário colocou a folha no vidro plano ou no alimentador superior (ADF) — às vezes a folha no ADF não aciona o sensor de papel e gera erro de leitura.',
    },
  },

  'scanner.painel': {
    learn: {
      purpose:
        'Confirmar se a multifuncional está saudável e acessível na rede (imprimindo normalmente e respondendo ao IP) quando apenas a digitalização pelo painel falha.',
      eliminates:
        'Separa queda de rede, cabo desconectado ou equipamento travado/offline de problemas específicos do fluxo de digitalização (conta de serviço SMB/SMTP expirada ou pasta de destino inacessível).',
      riskIfSkipped:
        'Investigar permissões de pasta ou senha da conta de scanner enquanto a multifuncional está sem cabo de rede ou travada em erro físico atrasa o reparo básico de conectividade.',
      beginnerTip:
        'Se colegas conseguem imprimir nessa multifuncional agora e o ping no IP real dela responde, a rede da impressora está viva. A causa mais comum de “Scan to Folder” parar de repente é troca de senha da conta de serviço SMB ou mudança na pasta de destino.',
      beginnerTerms: ['IP (Endereço IP)', 'ICMP', 'SMB', 'LAN'],
    },
    example: {
      normal: {
        label: 'Multifuncional responde na rede e imprime normalmente',
        output:
          'C:\\> ping 10.20.4.55\nResposta de 10.20.4.55: bytes=32 tempo=3ms TTL=64\nImpressão em rede: OK · Scan to Folder no painel: Falha',
        cue: 'A conectividade básica e o hardware de impressão estão operacionais, concentrando a investigação na conta SMB/SMTP, certificado ou permissão da pasta compartilhada.',
      },
      abnormal: {
        label: 'Multifuncional offline, sem resposta ou com alerta no visor',
        output:
          'C:\\> ping 10.20.4.55\nEsgotado o tempo limite do pedido.\nVisor: alerta de erro físico ou fila de impressão também parada',
        cue: 'A impressora está inacessível na rede ou bloqueada por erro físico; é preciso restabelecer o funcionamento e a conectividade básica antes de testar o scanner.',
      },
      tip: 'Lembre de trocar 192.168.1.1 pelo IP real exibido no visor da multifuncional (ou na porta da fila de impressão) antes de rodar o ping.',
    },
  },

  'scanner.pc': {
    learn: {
      purpose:
        'Verificar no Gerenciador de Dispositivos (devmgmt.msc) se o Windows reconhece o scanner sem alertas de driver, desabilitação ou falha USB.',
      eliminates:
        'Separa problemas físicos/de driver (cabo USB frouxo, porta com mau contato ou driver ausente) de falhas de software no Windows (serviço WIA travado ou configuração do programa de digitalização).',
      riskIfSkipped:
        'Reiniciar o serviço WIA ou trocar o programa de digitalização não surtirá efeito se o sistema operacional nem detecta o hardware do scanner.',
      beginnerTip:
        'No devmgmt.msc, procure em “Dispositivos de imagem” e também em “Impressoras” (multifuncionais costumam aparecer nas duas seções) e em “Outros dispositivos” caso falte o driver.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Scanner reconhecido sem alertas no Gerenciador de Dispositivos',
        output:
          'devmgmt.msc › Dispositivos de imagem\n  Brother ADS-1700W (ícone normal, sem triângulo amarelo nem seta para baixo)',
        cue: 'O Windows enxerga o equipamento com driver funcional; o travamento tende a estar no serviço Aquisição de Imagens do Windows (WIA) ou no aplicativo usado.',
      },
      abnormal: {
        label: 'Ausente da lista, desabilitado ou com triângulo amarelo',
        output:
          'devmgmt.msc › Outros dispositivos\n  ⚠ Dispositivo desconhecido (ou scanner ausente em Dispositivos de imagem)',
        cue: 'O sistema não carregou o hardware corretamente, apontando cabo USB/rede desconectado, porta USB defeituosa ou ausência/corrupção do driver do fabricante.',
      },
      tip: 'Se o scanner for USB, desconectar e testar em outra porta traseira do gabinete (evitando hubs USB sem energia) costuma fazer o dispositivo reaparecer na hora no devmgmt.msc.',
    },
  },

  'atolamento.start': {
    learn: {
      purpose:
        'Confirmar visualmente e com segurança se a folha atolada está inteira e acessível na tampa indicada pelo painel antes de tentar puxá-la.',
      eliminates:
        'Evita desmontagens indevidas, queimaduras no conjunto fusor e pedaços de papel esquecidos nos sensores internos que exigem manutenção técnica especializada.',
      riskIfSkipped:
        'Tentar alcançar papel escondido usando tesoura, pinça metálica ou força excessiva rasga a película do fusor, danifica sensores ópticos e pode causar queimaduras graves.',
      beginnerTip:
        'O fusor (geralmente atrás da tampa traseira em impressoras a laser) trabalha em temperaturas muito altas para fixar o toner. Se o papel estiver ali perto, desligue a impressora e espere alguns minutos esfriar antes de colocar as mãos.',
    },
    example: {
      normal: {
        label: 'Folha inteira, visível e alcançável com as mãos',
        output:
          'Visor: “Atolamento na tampa traseira — Abra a porta B”\nInspeção visual: folha inteira visível logo na entrada da porta B, longe de áreas quentes',
        cue: 'A folha pode ser segura com as duas mãos e puxada devagar no sentido de saída do papel sem risco ao equipamento nem ao técnico.',
      },
      abnormal: {
        label: 'Folha rasgada, oculta ou enrolada no fusor',
        output:
          'Visor: “Atolamento interno — Área do fusor”\nInspeção visual: apenas uma ponta rasgada presa ao fundo do rolo quente (ou nenhuma folha visível)',
        cue: 'Puxar à força ou usar ferramentas improvisadas pode danificar o fusor ou deixar fragmentos sobre o sensor; o equipamento deve ser encaminhado para manutenção técnica.',
      },
      tip: 'Siga exatamente a letra/número da porta exibida no diagrama do visor da impressora — abrir a tampa errada faz parecer que “não há papel nenhum lá dentro”.',
    },
  },

  'atolamento.retirar': {
    learn: {
      purpose:
        'Validar após a remoção cuidadosa da folha e o realinhamento da bandeja se o atolamento foi pontual ou se o problema se repete por desgaste mecânico ou resíduo interno.',
      eliminates:
        'Separa atolamentos comuns por papel úmido, amassado, com grampo ou guias folgadas de falhas mecânicas nos roletes tracionadores, separador de folhas ou fragmento oculto.',
      riskIfSkipped:
        'Concluir o atendimento sem folhear o papel, ajustar as guias e imprimir duas páginas de teste deixa a impressora travando novamente no próximo documento do setor.',
      beginnerTip:
        'Ao retirar a folha presa, confira os quatro cantos dela: se faltar um pedaço rasgado, provavelmente ficou preso dentro do trajeto. Na bandeja, encoste as guias azuis/cinzas na borda da pilha sem dobrar as folhas.',
    },
    example: {
      normal: {
        label: 'Páginas de teste passam sem enroscar',
        output:
          'Folha retirada inteira · Pilha folheada e guias ajustadas · Tampas travadas\nReteste: 2 páginas de teste impressas normalmente, sem alertas no visor',
        cue: 'O trajeto do papel está livre e a alimentação foi normalizada; o incidente era pontual de mídia ou alinhamento da bandeja.',
      },
      abnormal: {
        label: 'Novo atolamento ou puxando várias folhas juntas',
        output:
          'Papel seco e novo na bandeja com guias alinhadas\nReteste: puxa 3 folhas de uma vez e trava novamente na primeira página',
        cue: 'A recorrência mesmo com papel íntegro aponta rolete tracionador/separador gasto, sensor travado ou pedaço de papel oculto, exigindo manutenção preventiva do equipamento.',
      },
      tip: 'Resmas abertas há semanas em ambientes úmidos grudam com facilidade — testar com folhas secas de um pacote recém-aberto é um ótimo tira-teima para dupla alimentação.',
    },
  },

  'qualidade.start': {
    learn: {
      purpose:
        'Imprimir um relatório interno diretamente pelo painel da impressora para isolar se a mancha, listra ou clareamento nasce no hardware da impressora ou no computador/driver.',
      eliminates:
        'Elimina completamente Windows, aplicativo, arquivo PDF e driver de impressão da equação quando o defeito aparece até na página gerada pela própria máquina.',
      riskIfSkipped:
        'Reinstalar drivers, mexer em perfil de cor ou converter o arquivo do usuário não corrige absolutamente nada quando o problema é toner acabando, cilindro riscado ou sujeira no fusor.',
      beginnerTip:
        'Toda impressora corporativa tem no menu físico opções como “Relatórios › Status de suprimentos” ou “Página de configuração”. Além de testar a qualidade sem PC, essa folha imprime a porcentagem restante do toner e da unidade de imagem (cilindro).',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Relatório interno limpo e bem contrastado',
        output:
          'Página de configuração impressa pelo painel → Texto nítido, sem manchas nem listras\nDocumento do usuário pelo PC → Sai claro ou com cor distorcida',
        cue: 'O mecanismo físico e os suprimentos estão saudáveis; a falha está no modo rascunho/economia de toner, driver incorreto ou formatação do documento no computador.',
      },
      abnormal: {
        label: 'Mesma mancha, listra ou falha no relatório interno',
        output:
          'Relatório de suprimentos impresso pelo painel → Listra preta vertical fixa à direita\nStatus no relatório: Toner Preto 42% · Unidade de imagem (cilindro): 3%',
        cue: 'O defeito acompanha o próprio equipamento, indicando necessidade de substituir suprimento vencido (toner, cilindro, kit de manutenção) ou limpeza técnica do fusor.',
      },
      tip: 'Repare no padrão visual: listra vertical contínua costuma indicar risco no cilindro ou sujeira no laser; mancha repetida a intervalos regulares geralmente vem de marca no rolo fusor ou cilindro.',
    },
  },

  'spooler.start': {
    learn: {
      purpose:
        'Checar rapidamente pelo PowerShell (Get-Service Spooler) se o serviço Spooler de Impressão do Windows está parado, causando o desaparecimento das impressoras.',
      eliminates:
        'Separa queda do serviço local de impressão de problemas de rede com uma impressora específica, falta de papel ou fila pausada.',
      riskIfSkipped:
        'Tentar reinstalar a impressora ou checar cabo de rede quando o Spooler está parado gera erros como “O spooler de impressão local não está em execução” e impede qualquer instalação.',
      beginnerTip:
        'O Spooler é o gerente das filas de impressão no Windows. Quando ele cai (Status: Stopped), TODAS as impressoras — inclusive Microsoft Print to PDF — somem ou dão erro imediato ao imprimir.',
      beginnerTerms: ['Spooler'],
    },
    example: {
      normal: {
        label: 'Serviço Spooler em execução (Running)',
        output:
          'PS C:\\> Get-Service Spooler\nStatus   Name     DisplayName\nRunning  Spooler  Spooler de Impressão',
        cue: 'O serviço está ativo; se a impressão falha, o problema está concentrado em uma fila específica, porta, driver ou conectividade com a impressora.',
      },
      abnormal: {
        label: 'Serviço Spooler parado (Stopped)',
        output:
          'PS C:\\> Get-Service Spooler\nStatus   Name     DisplayName\nStopped  Spooler  Spooler de Impressão',
        cue: 'O serviço de impressão foi interrompido, bloqueando todas as impressoras locais e de rede na estação até que seja iniciado e estabilizado.',
      },
      tip: 'Execute Get-Service Spooler sem precisar de elevação: o comando é somente leitura e serve como primeiro termômetro antes de abrir services.msc.',
    },
  },

  'spooler.travado': {
    learn: {
      purpose:
        'Verificar se o serviço Spooler permanece estável em execução após ser iniciado manualmente ou se volta a cair em poucos segundos.',
      eliminates:
        'Separa uma parada eventual e isolada do serviço de um travamento recorrente causado por arquivo preso corrompido na fila, driver defeituoso, dependência quebrada ou política corporativa.',
      riskIfSkipped:
        'Apenas clicar em “Iniciar” e encerrar o chamado sem aguardar 15 segundos e revalidar com Get-Service Spooler deixa o usuário novamente sem impressoras assim que tenta imprimir.',
      beginnerTip:
        'Só inicie o serviço na estação local se o procedimento da TI autorizar; em servidores de impressão compartilhados, nunca reinicie o Spooler sem o responsável, pois isso derruba filas de vários setores. Se voltar para Stopped, anote o horário exato para o Visualizador de Eventos.',
      beginnerTerms: ['Spooler', 'Driver'],
    },
    example: {
      normal: {
        label: 'Spooler estável em Running após 15 segundos',
        output:
          'services.msc › Spooler de Impressão › Iniciar\nApós 15s → Get-Service Spooler\nStatus: Running  |  Impressoras voltaram a aparecer normalmente',
        cue: 'O serviço manteve estabilidade e restaurou a comunicação com as filas, indicando uma interrupção pontual já superada.',
      },
      abnormal: {
        label: 'Spooler volta a parar logo após iniciar',
        output:
          'services.msc › Spooler de Impressão › Iniciar\nApós 10s → Get-Service Spooler → Status: Stopped\nVisualizador de Eventos: falha no spoolsv.exe registrada no mesmo horário',
        cue: 'A queda imediata denuncia trabalho corrompido na pasta da fila, driver incompatível (como drivers antigos de terceiros) ou política bloqueando o serviço — não apague arquivos do sistema sem autorização e escale com o horário do log.',
      },
      tip: 'Antes de limpar qualquer fila ou acionar N2, observe se o Spooler cai sozinho no momento de iniciar ou apenas no instante em que um documento específico é enviado.',
    },
  },

  'etiqueta.start': {
    learn: {
      purpose:
        'Classificar o sintoma na impressora térmica de etiquetas entre erro de alinhamento/avanço e ausência total de impressão/erro físico.',
      eliminates:
        'Separa imediatamente problemas de medida no driver e calibração do sensor de lacuna (gap) de falhas físicas de suprimento (rolo invertido, falta de ribbon ou tampa destravada).',
      riskIfSkipped:
        'Calibrar o sensor repetidamente quando falta ribbon ou o rolo térmico direto está ao contrário desperdiça metros de etiquetas sem imprimir uma única letra.',
      beginnerTip:
        'Impressoras térmicas diretas queimam o papel especial (risque a etiqueta com a unha: se marcar preto, é térmica direta e o lado sensível precisa ficar virado para a cabeça de impressão). Modelos de transferência térmica precisam da fita preta (ribbon) bem encaixada.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Desalinhada, cortada ou pulando etiquetas em branco',
        output:
          'Etiqueta 1: metade superior do código de barras impressa na borda inferior\nEtiqueta 2: restante no topo seguida de 1 etiqueta completamente em branco',
        cue: 'A cabeça térmica está imprimindo normalmente, mas as dimensões no driver/sistema não batem com o rolo ou o sensor de espaço entre etiquetas precisa de calibração.',
      },
      abnormal: {
        label: 'Sai totalmente em branco ou LED vermelho aceso/piscando',
        output:
          'Etiqueta avança totalmente em branco (sem nenhum traço)\nPainel: LED vermelho piscando após fechar a tampa',
        cue: 'Não há transferência de calor/tinta ou há alerta físico — verifique se a tampa travou nos dois lados, se o ribbon acabou/rompeu ou se o rolo está invertido ou fora do modo térmico correto.',
      },
      tip: 'Ao abrir a tampa para conferir rolo e ribbon, evite encostar os dedos diretamente na cabeça térmica (barra quente e sensível) para não manchar nem queimar.',
    },
  },

  'liberacao.start': {
    learn: {
      purpose:
        'Confirmar se o leitor de crachá ou teclado de PIN da multifuncional autentica o usuário e abre o menu da conta na tela.',
      eliminates:
        'Separa problemas de leitura física do cartão/cadastro de crachá de problemas na fila de impressão segura (documento enviado para fila errada, expirado ou ainda não recebido pelo servidor).',
      riskIfSkipped:
        'Recriar filas de impressão no computador do usuário quando o crachá dele nem está vinculado ao sistema de bilhetagem não resolve o bloqueio no painel.',
      beginnerTip:
        'Peça sempre para o próprio titular digitar o PIN no visor sem observar o código. Se a tela abrir com o nome dele — mesmo mostrando “0 trabalhos” — a autenticação do crachá/PIN já está funcionando.',
      beginnerTerms: ['Spooler'],
    },
    example: {
      normal: {
        label: 'Crachá ou PIN reconhecido e conta aberta no visor',
        output:
          'Crachá aproximado → Bipe curto\nVisor: “Olá, Marina” › Impressão Segura › Lista: (0 trabalhos pendentes)',
        cue: 'O leitor e o cadastro do usuário funcionam corretamente; o foco passa para conferir em qual fila do Windows o arquivo foi enviado e se o trabalho chegou ao servidor de impressão.',
      },
      abnormal: {
        label: 'Leitor não responde ou recusa o crachá/PIN',
        output:
          'Crachá aproximado → Nenhum bipe (ou visor exibe: “Cartão não cadastrado” / “Falha de login”)',
        cue: 'O bloqueio ocorre antes mesmo de listar documentos, apontando crachá sem vínculo, cartão danificado, leitor travado ou falha de comunicação com o servidor de bilhetagem.',
      },
      tip: 'Se o usuário trocou de crachá recentemente (segunda via ou novo setor), o número interno do novo cartão quase sempre precisa ser vinculado novamente na primeira aproximação ou pela equipe de acessos.',
    },
  },

  'liberacao.cracha': {
    learn: {
      purpose:
        'Realizar o teste comparativo com o crachá de outro colega no mesmo leitor (ou o crachá do usuário em outra impressora) para isolar se a falha é do cartão ou do equipamento.',
      eliminates:
        'Separa em segundos um cartão desvinculado/danificado de um leitor USB desconectado na multifuncional ou de indisponibilidade geral do servidor de bilhetagem.',
      riskIfSkipped:
        'Abrir chamado de manutenção física do leitor da impressora quando apenas o crachá de um usuário perdeu vínculo (ou pedir recadastro do crachá quando o servidor de bilhetagem caiu para todos) gera retrabalho.',
      beginnerTip:
        'Ao pedir para um colega encostar o crachá no mesmo leitor, basta ver se a conta abre no visor e tocar imediatamente em “Sair/Logoff” — sem imprimir nem acessar nada do colega.',
    },
    example: {
      normal: {
        label: 'Crachá de colega autentica normalmente no mesmo leitor',
        output:
          'Crachá de Marina → “Cartão não cadastrado”\nCrachá de colega no mesmo leitor → Bipa e abre a conta normalmente (logoff em seguida)',
        cue: 'O leitor físico e o servidor de bilhetagem estão operacionais; a pendência é exclusiva do crachá ou do vínculo cadastral do usuário atendido.',
      },
      abnormal: {
        label: 'Nenhum crachá funciona no leitor ou erro de servidor',
        output:
          'Crachá de Marina → Sem resposta / “Erro de conexão com o servidor”\nCrachá de colega no mesmo leitor → Também não autentica',
        cue: 'O problema afeta todos os usuários naquela multifuncional (leitor físico travado/desconectado ou falha de rede/servidor de bilhetagem).',
      },
      tip: 'Se você tiver acesso a outra multifuncional próxima, testar o crachá do usuário nela confirma rapidamente se o problema acompanha o cartão ou apenas uma impressora específica.',
    },
  },

  'pdfprint.start': {
    learn: {
      purpose:
        'Testar a geração de um PDF pela impressora virtual Microsoft Print to PDF salvando localmente na pasta Documentos com nome simples (teste.pdf), sem caracteres especiais nem caminho de rede.',
      eliminates:
        'Separa restrições de nome de arquivo (vírgulas, símbolos), caminhos de rede muito longos ou falta de permissão na pasta de destino de uma falha real na impressora virtual do Windows.',
      riskIfSkipped:
        'Reinstalar o recurso Microsoft Print to PDF ou reparar o Office sem fazer o teste local em Documentos ignora a causa mais comum de PDFs gerados com 0 KB: vírgula no nome do arquivo ou pasta de rede bloqueada.',
      beginnerTip:
        'O Microsoft Print to PDF tem uma peculiaridade clássica: basta uma vírgula no nome do arquivo (como “Relatório,Abril.pdf”) ou salvar direto em pasta de rede longa para ele gerar silenciosamente um arquivo vazio de 0 KB.',
      beginnerTerms: ['Spooler', 'SMB'],
    },
    example: {
      normal: {
        label: 'PDF salvo localmente em Documentos com conteúdo íntegro',
        output:
          'Destino: C:\\Users\\ana.silva\\Documents\\teste.pdf\nTamanho: 142 KB · Abre normalmente com todas as páginas visíveis',
        cue: 'A impressora virtual do Windows está funcional; a falha original estava no nome do arquivo (vírgulas/símbolos), no tamanho do caminho ou na permissão da pasta de rede escolhida.',
      },
      abnormal: {
        label: 'Erro ou arquivo de 0 KB mesmo salvando localmente',
        output:
          'Destino: C:\\Users\\ana.silva\\Documents\\teste.pdf\nTamanho: 0 KB (ou erro: “Não foi possível concluir a impressão”)',
        cue: 'Mesmo eliminando rede e caracteres especiais, o recurso falha — apontando problema no recurso Microsoft Print to PDF, na fila/Spooler ou no próprio programa de origem.',
      },
      tip: 'Sempre confira o tamanho do arquivo teste.pdf em KB e abra-o de verdade: um arquivo de 0 KB aparece criado na pasta, mas falha ao abrir.',
    },
  },

  'configprint.start': {
    learn: {
      purpose:
        'Comparar a impressão entre o aplicativo afetado e outro programa simples (como Bloco de Notas ou Word) para saber se a configuração errada de duplex, cor ou bandeja é local do app ou global do Windows.',
      eliminates:
        'Separa preferências próprias guardadas em navegadores (Chrome/Edge) e leitores de PDF de padrões alterados nas Preferências de Impressão do Windows ou impostos por GPO/servidor.',
      riskIfSkipped:
        'Alterar as Preferências de Impressão no Painel de Controle não resolve quando o Google Chrome ou Adobe Reader está sobrescrevendo o tamanho do papel ou frente e verso em suas próprias opções internas.',
      beginnerTip:
        'Navegadores lembram a última configuração usada (como “Carta” ou “Preto e branco”) dentro de “Mais definições”. Fazer uma página simples pelo Bloco de Notas mostra em segundos qual é o padrão real entregue pelo Windows.',
      beginnerTerms: ['Driver', 'GPO (Diretiva de Grupo)'],
    },
    example: {
      normal: {
        label: 'Divergência restrita a um único aplicativo',
        output:
          'Bloco de Notas e Word → Imprimem A4 frente e verso conforme esperado\nChrome → Insiste em tamanho Carta e impressão só de um lado',
        cue: 'A fila do Windows está correta; o ajuste deve ser feito exclusivamente na caixa de impressão interna do programa afetado (como “Mais definições” no navegador).',
      },
      abnormal: {
        label: 'Divergência ocorre em todos os programas do PC',
        output:
          'Bloco de Notas, Word e Adobe Reader → Todos imprimem fora do padrão (ex.: sempre preto e branco ou bandeja errada)',
        cue: 'Como nenhum programa segue a opção desejada, o padrão está configurado nas Preferências de Impressão da fila do Windows ou travado por diretiva corporativa no servidor de impressão.',
      },
      tip: 'Lembre que muitas empresas aplicam por política impressão padrão em preto e branco e frente e verso (duplex) para economia — confirme se o usuário realmente tem permissão para mudar a opção.',
    },
  },

  'bootloop.start': {
    learn: {
      purpose:
        'Verificar se a remoção de dispositivos USB externos (pendrives, HDs, cartões e docks) e uma reinicialização limpa resolvem o travamento em “Preparando Reparo Automático”.',
      eliminates:
        'Descarta conflitos simples de ordem de boot ou travamento de driver de dock/periférico USB antes de entrar em procedimentos de recuperação do sistema operacional.',
      riskIfSkipped:
        'Tentar reverter atualizações ou restaurar o Windows enquanto um pendrive corrompido ou dock USB-C trava a inicialização pode causar alterações desnecessárias no sistema.',
      beginnerTip:
        'Olhe todas as portas — inclusive atrás do desktop e leitores de cartão SD na lateral do notebook. Depois de clicar uma vez em “Reiniciar”, aguarde com paciência sem forçar o desligamento no botão de energia.',
      beginnerTerms: ['Driver'],
    },
    example: {
      normal: {
        label: 'Windows inicia normalmente sem acessórios externos',
        output:
          'Pendrive e dock USB desconectados → Clique em “Reiniciar”\nResultado: logotipo do Windows carrega e chega à tela de login',
        cue: 'Um periférico ou dock estava interferindo na inicialização; depois do login, reconecte os acessórios um por um para identificar o causador.',
      },
      abnormal: {
        label: 'Retorna para Reparo Automático mesmo sem periféricos',
        output:
          'Todas as portas USB livres → Reinício concluído\nTela azul: “Reparo Automático — O computador não foi iniciado corretamente”',
        cue: 'A falha está no próprio sistema operacional, atualização recente, driver interno ou disco, exigindo avançar para a tela de Opções avançadas (WinRE).',
      },
      tip: 'Evite desligar à força durante a tela “Preparando Reparo Automático”, pois cortes repetidos de energia durante o boot agravam a corrupção de arquivos do sistema.',
    },
  },

  'bootloop.winre': {
    learn: {
      purpose:
        'Confirmar se o Ambiente de Recuperação do Windows (WinRE › Opções avançadas) abre livremente ou se a criptografia BitLocker exige chave de recuperação de 48 dígitos.',
      eliminates:
        'Separa máquinas prontas para diagnóstico seguro no WinRE (como desinstalar atualização recente ou Modo de Segurança) de equipamentos protegidos por BitLocker que exigem resgate formal da chave antes de qualquer ação.',
      riskIfSkipped:
        'Prosseguir no WinRE sem o processo corporativo do BitLocker (ou tentar alterações na BIOS/TPM) bloqueia o acesso ao disco e pode exigir formatação se a chave não estiver resgatada primeiro.',
      beginnerTip:
        'Se aparecer a tela azul pedindo a chave de recuperação de 48 dígitos, anote o “ID da chave” exibido na tela e siga o procedimento oficial da TI (AD/Entra ID/Intune) — nunca peça ao usuário para adivinhar números nem mexa em configurações de TPM/BIOS.',
      beginnerTerms: ['BitLocker', 'TPM'],
    },
    example: {
      normal: {
        label: 'Opções avançadas (WinRE) acessíveis sem bloqueio',
        output:
          'Solução de problemas › Opções avançadas\nOpções visíveis: [Desinstalar atualizações] [Configurações de Inicialização] [Restauração do Sistema]',
        cue: 'O ambiente de recuperação abriu sem exigir chave, permitindo seguir com reversão de atualização recente ou inicialização diagnóstica conforme autorizado.',
      },
      abnormal: {
        label: 'Solicita chave de recuperação do BitLocker ou não abre',
        output:
          'Tela azul: “BitLocker — Insira a chave de recuperação para esta unidade”\nID da chave: A1B2C3D4-...\n(ou trava antes de exibir Opções avançadas)',
        cue: 'O volume está protegido por criptografia ou o WinRE não carrega; interrompa ações locais, registre o ID da chave e siga o fluxo corporativo de recuperação com o N2.',
      },
      tip: 'Jamais registre a chave de recuperação de 48 dígitos no texto público do chamado nem no chat — consulte e digite-a apenas pelo procedimento seguro da organização.',
    },
  },

  'iniciolento.start': {
    learn: {
      purpose:
        'Inspecionar a guia Aplicativos de Inicialização no Gerenciador de Tarefas para identificar excesso de programas dispensáveis com impacto Alto abrindo junto com o Windows.',
      eliminates:
        'Separa lentidão pós-login causada por sobrecarga de aplicativos de inicialização de gargalos de hardware (HD mecânico/disco a 100%) ou demora no logon de rede/domínio.',
      riskIfSkipped:
        'Trocar peças ou abrir chamado de hardware quando seis aplicativos pesados disputam CPU e disco ao mesmo tempo no login gera custos e atrasos evitáveis.',
      beginnerTip:
        'No Gerenciador de Tarefas (taskmgr), ordene pela coluna “Impacto na inicialização”. Foque apenas em softwares dispensáveis (players, atualizadores pessoais, ferramentas fora de uso) — nunca desabilite antivírus, VPN ou agentes corporativos da TI.',
      beginnerTerms: ['RAM (Memória)'],
    },
    example: {
      normal: {
        label: 'Inicialização enxuta apenas com itens essenciais',
        output:
          'Gerenciador de Tarefas › Aplicativos de Inicialização\nHabilitados: Segurança do Windows, Cliente VPN, Driver de Áudio\n(Nenhum app dispensável com Impacto: Alto)',
        cue: 'A demora ao ligar não vem de excesso de programas no login; o próximo passo é checar o tipo e o uso do disco principal e o tempo de logon na rede.',
      },
      abnormal: {
        label: 'Vários programas dispensáveis com Impacto Alto',
        output:
          'Gerenciador de Tarefas › Aplicativos de Inicialização\n6 aplicativos pessoais/atualizadores com Status: Habilitado · Impacto: Alto',
        cue: 'Múltiplos processos disputam disco, CPU e RAM logo ao entrar no Windows, explicando o travamento nos primeiros minutos de uso.',
      },
      tip: 'Desabilitar um aplicativo na inicialização NÃO desinstala o programa — ele apenas deixa de abrir sozinho quando o computador liga e continua funcionando normalmente quando o usuário precisar abri-lo.',
    },
  },

  'iniciolento.disco': {
    learn: {
      purpose:
        'Conferir na guia Desempenho do Gerenciador de Tarefas se o disco principal (C:) é um HD mecânico (HDD) ou se permanece saturado perto de 100% mesmo sem carga pesada.',
      eliminates:
        'Separa gargalo físico de armazenamento (HDD antigo, disco degradado ou saturação de leitura/escrita) de atraso ocorrido na tela “Bem-vindo” por GPO, perfil grande ou rede corporativa.',
      riskIfSkipped:
        'Ficar ajustando programas ou reiniciando serviços de rede em uma máquina com HDD mecânico cravado em 100% nunca trará fluidez real e pode adiar a detecção de um disco próximo de falhar.',
      beginnerTip:
        'Em Gerenciador de Tarefas › Desempenho › Disco 0 (C:), olhe dois pontos: o campo “Tipo” no canto inferior direito (HDD vs. SSD) e o gráfico “Tempo de atividade”. Em um SSD saudável sem tarefas pesadas, o uso costuma ficar baixo.',
      beginnerTerms: ['SSD', 'SMART', 'Active Directory (AD)'],
    },
    example: {
      normal: {
        label: 'SSD com uso baixo em repouso',
        output:
          'Desempenho › Disco 0 (C:)\nTipo: SSD · Tempo de atividade: 4% · Tempo médio de resposta: 1,2 ms',
        cue: 'O armazenamento responde rápido e está folgado; se a máquina demora na tela “Bem-vindo” ou carregando ícones, o foco migra para logon no AD, GPOs ou perfil carregado.',
      },
      abnormal: {
        label: 'HD mecânico (HDD) ou uso cravado em 95%–100%',
        output:
          'Desempenho › Disco 0 (C:)\nTipo: HDD · Tempo de atividade: 100% constante · Tempo médio de resposta: 480 ms',
        cue: 'O disco é o gargalo principal da estação (seja por limitação de HDD no Windows 10/11, disco cheio, atualização intensa ou início de degradação física).',
      },
      tip: 'Se o uso em 100% acontecer em um SSD, confira também o espaço livre em C: e se o Windows Update ou o antivírus não estão no meio de uma varredura agendada antes de suspeitar de defeito físico.',
    },
  },

  'explorer.start': {
    learn: {
      purpose:
        'Testar se o Gerenciador de Tarefas (Ctrl + Shift + Esc) abre para diferenciar um travamento restrito à interface gráfica (explorer.exe) de um congelamento total do Windows.',
      eliminates:
        'Evita desligar a máquina no botão físico e perder arquivos abertos quando apenas o processo do Explorador de Arquivos congelou e pode ser reiniciado em segundos.',
      riskIfSkipped:
        'Forçar desligamento no botão de energia sem testar Ctrl + Shift + Esc faz o usuário perder documentos não salvos que ainda estavam abertos e saudáveis na memória.',
      beginnerTip:
        'Mesmo com a barra de tarefas congelada, teste Alt + Tab para salvar arquivos abertos e use Ctrl + Shift + Esc (ou Ctrl + Alt + Del › Gerenciador de Tarefas). Se abrir, o sistema continua vivo por baixo.',
    },
    example: {
      normal: {
        label: 'Gerenciador de Tarefas abre normalmente',
        output:
          'Barra de tarefas sem resposta ao clique · Mouse se move\nCtrl + Shift + Esc → Gerenciador de Tarefas abre e lista “Windows Explorer”',
        cue: 'Apenas a casca gráfica (explorer.exe) travou; reiniciar o processo Windows Explorer pelo Gerenciador de Tarefas devolve a barra e as janelas sem perder os apps abertos.',
      },
      abnormal: {
        label: 'Nenhum atalho responde (congelamento total)',
        output:
          'Ctrl + Shift + Esc: sem resposta · Ctrl + Alt + Del: sem resposta\nPonteiro do mouse imóvel e LED Caps Lock do teclado não alterna',
        cue: 'O congelamento atingiu o sistema operacional ou hardware (CPU/driver de vídeo/disco), saindo do escopo de simples reinício do explorer.exe.',
      },
      tip: 'No Gerenciador de Tarefas, use sempre o botão “Reiniciar” sobre o processo “Windows Explorer” — se clicar em “Finalizar tarefa”, a barra de tarefas some até você iniciar explorer.exe manualmente em Executar nova tarefa.',
    },
  },

  'menupesq.start': {
    learn: {
      purpose:
        'Testar outros atalhos da tecla Windows (como Windows + E e Windows + R) e o clique do mouse no botão Iniciar para separar falha física de teclado de travamento do sistema.',
      eliminates:
        'Descarta rapidamente tecla Windows travada, quebrada ou modo “Win Lock” ativado no teclado antes de reiniciar serviços ou reparar componentes do Windows.',
      riskIfSkipped:
        'Rodar reparos no Menu Iniciar ou no perfil do usuário quando o teclado está simplesmente com o modo Win Lock ativado desperdiça tempo e não devolve a tecla.',
      beginnerTip:
        'Muitos teclados de notebook e teclados USB têm uma trava da tecla Windows (Fn + tecla Windows) que desativa a tecla sem avisar. Testar o clique do mouse no botão Iniciar junto com Windows + E tira essa dúvida na hora.',
    },
    example: {
      normal: {
        label: 'Atalhos Windows + E e Windows + R funcionam',
        output:
          'Windows + E → Abre o Explorador de Arquivos\nWindows + R → Abre a janela Executar\nClique no botão Iniciar ou busca → Não responde',
        cue: 'A tecla física Windows funciona normalmente; o travamento está no serviço de pesquisa ou na interface do Menu Iniciar dentro do sistema operacional.',
      },
      abnormal: {
        label: 'Nenhum atalho com a tecla Windows funciona',
        output:
          'Windows + E → Nada acontece · Windows + R → Nada acontece\nClique com o mouse no botão Iniciar → Abre normalmente (ou trava só via teclado)',
        cue: 'A tecla física Windows está desativada (Win Lock / Fn), presa ou com defeito no teclado — o foco vai para o teclado e não para os serviços do Windows.',
      },
      tip: 'Se o clique do mouse no ícone Iniciar abrir o menu mas nenhum atalho Win+* funcionar, o culpado quase sempre é o bloqueio de tecla (Fn + Win) ou defeito físico no teclado.',
    },
  },

  'menupesq.busca': {
    learn: {
      purpose:
        'Separar se o Menu Iniciar continua abrindo (com falha isolada na caixa de pesquisa) ou se tanto o Iniciar quanto a busca deixaram de responder.',
      eliminates:
        'Permite aplicar correção rápida direcionada ao serviço Windows Search / processo de pesquisa quando só a busca travou, em vez de tratar falha mais ampla do Explorer ou do perfil.',
      riskIfSkipped:
        'Tratar uma trava simples da pesquisa como corrupção de perfil ou, ao contrário, reiniciar só a busca quando todo o Menu Iniciar parou atrasa a normalização da estação.',
      beginnerTip:
        'Primeiro clique no ícone do Menu Iniciar e veja se a grade de aplicativos aparece. Só depois clique na lupa e digite “calc”: se o menu abriu mas o cursor não digita na busca, o travamento é isolado na pesquisa.',
    },
    example: {
      normal: {
        label: 'Menu Iniciar abre; apenas a pesquisa não responde',
        output:
          'Clique no botão Iniciar → Lista de aplicativos abre normalmente\nClique na lupa / digitar “calc” → Campo não aceita texto ou fica em branco',
        cue: 'A falha está restrita ao componente de pesquisa (SearchHost / serviço Windows Search), normalmente resolvida reiniciando o processo de busca ou o serviço.',
      },
      abnormal: {
        label: 'Nem o Menu Iniciar nem a busca respondem',
        output:
          'Clique no botão Iniciar → Nenhuma janela abre\nClique na lupa / barra de pesquisa → Também sem reação',
        cue: 'O bloqueio atinge a interface principal do shell (Windows Explorer, StartMenuExperienceHost ou perfil do usuário), exigindo reiniciar o Explorer ou investigar erros do sistema/perfil.',
      },
      tip: 'Teste também se o usuário consegue digitar normalmente no Bloco de Notas para garantir que não existe travamento de teclado influenciando a caixa de busca.',
    },
  },

  'defender.start': {
    learn: {
      purpose:
        'Triar imediatamente a origem do arquivo bloqueado pelo antivírus e observar indícios de comprometimento para diferenciar um possível incidente real de segurança de um falso positivo interno.',
      eliminates:
        'Evita tratar um malware ativo (phishing, anexo externo, pendrive desconhecido) como bloqueio comum, garantindo contenção rápida antes de possível propagação na rede.',
      riskIfSkipped:
        'Ignorar um alerta de origem externa, fechar a notificação sem anotar os dados ou pedir para o usuário abrir o arquivo novamente pode permitir execução de ransomware ou roubo de credenciais.',
      beginnerTip:
        'Nunca crie exceção no antivírus nem clique em “Permitir no dispositivo” por conta própria. Peça ao usuário para não clicar em mais nada e anote exatamente o nome da ameaça, o caminho completo do arquivo e o que estava sendo aberto.',
    },
    example: {
      normal: {
        label: 'Bloqueio em arquivo ou ferramenta interna conhecida',
        output:
          'Segurança do Windows: bloqueio ao abrir planilha corporativa interna com macro homologada\nSem origem externa e sem comportamento estranho na estação',
        cue: 'Indício de possível falso positivo em recurso corporativo conhecido — ainda assim exige validação formal pela equipe de segurança/TI antes de qualquer liberação.',
      },
      abnormal: {
        label: 'Origem externa/suspeita ou comportamento anormal',
        output:
          'Segurança do Windows: “Ameaça encontrada: TrojanDownloader”\nContexto: surgiu logo após abrir anexo .zip de e-mail externo (ou janelas pretas piscando na tela)',
        cue: 'Cenário de suspeita de incidente real de segurança; priorize contenção conforme protocolo corporativo (como isolar da rede se orientado) e acione imediatamente o time de Segurança/SOC.',
      },
      tip: 'Tirar foto ou registrar textualmente o nome completo da detecção e o caminho do arquivo em Histórico de proteção agiliza muito a análise da equipe de segurança.',
    },
  },

  'relogio.start': {
    learn: {
      purpose:
        'Conferir se o fuso horário do Windows corresponde à localidade real do computador antes de tentar resincronizar a data e a hora.',
      eliminates:
        'Separa erro simples de fuso horário (deslocamento em horas exatas, comum após conectar VPN internacional) de perda de sincronização NTP ou bateria CMOS fraca (desvio em minutos ou data antiga).',
      riskIfSkipped:
        'Forçar sincronização com o servidor de hora (w32tm) mantendo o fuso errado deixa o relógio ainda deslocado em horas exatas, mantendo reuniões erradas no Outlook/Teams e erros em certificados ou Kerberos.',
      beginnerTip:
        'Olhe os minutos: se o relógio está errado em horas exatas (ex.: 14:22 em vez de 10:22), o culpado costuma ser o fuso horário (muitas vezes mudado por “Definir fuso horário automaticamente” com VPN ligada). Se os minutos ou o dia estão errados, é falta de sincronização de hora.',
      beginnerTerms: ['Active Directory (AD)', 'VPN'],
    },
    example: {
      normal: {
        label: 'Fuso horário correto — desvio apenas em minutos ou data',
        output:
          'Configurações › Hora e idioma → Fuso horário: (UTC-03:00) Brasília\nPS C:\\> Get-Date → 13/12/2026 10:04:18 (horário oficial: 10:22)',
        cue: 'O fuso está correto para a região, mas o relógio perdeu sincronismo em minutos/data — o foco passa para sincronização com o servidor de hora (NTP/AD) ou checagem da bateria CMOS se zerar ao desligar.',
      },
      abnormal: {
        label: 'Fuso horário divergente da localidade real',
        output:
          'Configurações › Hora e idioma → Fuso horário: (UTC-08:00) Hora do Pacífico\nPS C:\\> Get-Date → 13/12/2026 05:22:00 (horário oficial em Brasília: 10:22)',
        cue: 'Os minutos batem, mas a hora está deslocada em horas inteiras por causa do fuso incorreto (frequentemente alterado por detecção automática ao usar VPN).',
      },
      tip: 'Desvios maiores que 5 minutos em relação ao controlador de domínio podem quebrar autenticação Kerberos no AD e gerar erro de certificado em sites HTTPS — por isso corrigir relógio tem impacto direto em acessos.',
    },
  },

  'c_cheio.start': {
    learn: {
      purpose:
        'Confirmar pelo Explorador de Arquivos ou pelo comando Get-Volume se o espaço crítico está de fato na unidade do sistema (C:) com menos de 10 GB livres.',
      eliminates:
        'Separa lotação real do disco local C: (que trava Windows Update, caches e memória virtual) de falta de espaço em unidade secundária (D:), pasta de rede ou cota de nuvem (OneDrive/SharePoint).',
      riskIfSkipped:
        'Executar limpeza na unidade C: quando o alerta de “espaço insuficiente” veio de um servidor de arquivos mapeado (Z:) ou da cota do OneDrive não resolve o erro do usuário.',
      beginnerTip:
        'Get-Volume lista todas as partições com SizeRemaining (espaço livre) e Size (tamanho total). Fique atento à unidade da letra C: — abaixo de 10 GB (ou barra vermelha), o Windows começa a apresentar lentidão e falhas ao salvar arquivos.',
      beginnerTerms: ['SMART'],
    },
    example: {
      normal: {
        label: 'Unidade C: com folga saudável de espaço',
        output:
          'PS C:\\> Get-Volume\nDriveLetter  FileSystem  HealthStatus  SizeRemaining  Size\nC            NTFS        Healthy       68.4 GB        237 GB',
        cue: 'A unidade C: tem boa margem livre (barra azul no Explorador); o aviso de falta de espaço está ocorrendo em outra unidade local, pasta mapeada ou armazenamento em nuvem.',
      },
      abnormal: {
        label: 'Unidade C: em nível crítico (barra vermelha / < 10 GB)',
        output:
          'PS C:\\> Get-Volume\nDriveLetter  FileSystem  HealthStatus  SizeRemaining  Size\nC            NTFS        Healthy       840 MB         237 GB',
        cue: 'Com menos de 1 GB livre em C:, o sistema operacional fica sem margem para paginação, atualizações e arquivos temporários de aplicativos, exigindo liberação segura de espaço.',
      },
      tip: 'Note que HealthStatus: Healthy no Get-Volume indica apenas integridade lógica do sistema de arquivos, não espaço livre nem saúde física (SMART) do disco.',
    },
  },

  'c_cheio.categoria': {
    learn: {
      purpose:
        'Mapear em Configurações › Sistema › Armazenamento se o maior consumo de C: está em itens seguros de limpar (temporários, Lixeira, Downloads ou arquivos locais do OneDrive) ou em áreas administrativas/sistema.',
      eliminates:
        'Evita perder tempo esvaziando temporários irrisórios quando o disco está tomado por perfis antigos de outros usuários, logs administrativos ou aplicativos pesados.',
      riskIfSkipped:
        'Apagar arquivos às cegas sem ver o peso de cada categoria pode excluir documentos importantes em Downloads/Lixeira ou mexer em pastas do sistema que quebram o Windows.',
      beginnerTip:
        'Aguarde o Windows terminar de calcular os tamanhos em Configurações › Armazenamento. Mesmo que Lixeira ou Downloads estejam gigantes, SEMPRE confirme com o usuário antes de apagar qualquer arquivo pessoal dele.',
    },
    example: {
      normal: {
        label: 'Maior consumo em áreas limpáveis com segurança',
        output:
          'Configurações › Sistema › Armazenamento\nArquivos temporários: 18,4 GB (Lixeira: 11 GB · Downloads: 6,2 GB · Cache Update: 1,2 GB)\nOneDrive local: 24 GB baixados',
        cue: 'Grande parte do volume está em itens que podem ser liberados com segurança (com consentimento do usuário para Downloads/Lixeira e usando “Liberar espaço” do OneDrive sob demanda).',
      },
      abnormal: {
        label: 'Consumo concentrado em Sistema, programas ou outros perfis',
        output:
          'Configurações › Sistema › Armazenamento\nArquivos temporários: 620 MB\nSistema e reservado: 78 GB · Outras pessoas / Apps instalados: 142 GB',
        cue: 'Limpar temporários quase não muda o cenário; será necessária análise técnica autorizada de perfis antigos, pacotes de aplicativos ou arquivos de sistema.',
      },
      tip: 'No OneDrive corporativo, usar “Liberar espaço” mantém o arquivo salvo na nuvem e remove apenas a cópia pesada do disco local — confirme sempre o ícone de nuvem verde/sincronizado antes.',
    },
  },

  'notificacao.start': {
    learn: {
      purpose:
        'Checar se o modo “Não perturbe” (Assistente de Foco) está silenciando os alertas do Windows ou se as notificações do aplicativo específico foram desligadas nas Configurações.',
      eliminates:
        'Separa um simples silenciamento do sistema operacional (frequentemente ativado sozinho ao projetar tela) de configurações internas do aplicativo (ex.: Teams em “Ocupado” ou regra do Outlook).',
      riskIfSkipped:
        'Reinstalar o Teams ou recriar o perfil do Outlook enquanto o ícone “Zz” de Não perturbe está ativo na barra de tarefas não faz nenhum pop-up reaparecer.',
      beginnerTip:
        'Ao duplicar tela ou compartilhar monitor em reunião, o Windows costuma ligar o “Não perturbe” automaticamente. Olhe primeiro o canto inferior direito: o sino com “Zz” entrega o motivo na hora.',
    },
    example: {
      normal: {
        label: 'Notificações liberadas no sistema operacional',
        output:
          'Barra de tarefas: sem ícone “Zz” (Não perturbe desligado)\nConfigurações › Sistema › Notificações: Geral (Ativado) · Microsoft Teams (Ativado)',
        cue: 'O Windows está permitindo alertas normalmente; a ausência de aviso está nas configurações internas do aplicativo (status Não incomodar, canal silenciado ou som interno).',
      },
      abnormal: {
        label: 'Não perturbe ativo ou aplicativo silenciado no Windows',
        output:
          'Barra de tarefas: ícone de sino com “Zz” (Não perturbe ligado)\nConfigurações › Sistema › Notificações › Outlook: Desativado',
        cue: 'O próprio Windows está retendo os banners e sons das notificações, bastando desativar o Não perturbe/regras automáticas ou religar a chave do aplicativo.',
      },
      tip: 'Em Configurações › Sistema › Notificações › Ativar o modo não perturbe automaticamente, confira se regras como “Ao duplicar a tela” não estão reativando o silêncio toda vez que o usuário usa dois monitores.',
    },
  },

  'area_transf.start': {
    learn: {
      purpose:
        'Testar Ctrl + C / Ctrl + V (e clique direito › Copiar/Colar) no Bloco de Notas local para separar travamento local da área de transferência de bloqueio em sessão remota (RDP) ou política de segurança (DLP).',
      eliminates:
        'Descarta defeito na tecla Ctrl ou travamento do Windows quando o Bloco de Notas cola normalmente e a restrição aparece apenas dentro de um sistema corporativo ou conexão remota.',
      riskIfSkipped:
        'Trocar teclado ou reiniciar o computador do usuário quando o bloqueio de copiar/colar é uma política intencional de segurança (DLP) ou redirecionamento desativado no servidor RDP não resolve o caso.',
      beginnerTip:
        'Faça dois testes rápidos no Bloco de Notas: primeiro com Ctrl + C / Ctrl + V e depois com botão direito › Copiar e Colar. Se só o botão direito funciona, o problema está na tecla Ctrl do teclado, não na área de transferência.',
      beginnerTerms: ['GPO (Diretiva de Grupo)'],
    },
    example: {
      normal: {
        label: 'Funciona no Bloco de Notas local (restrição pontual)',
        output:
          'Bloco de Notas local: Ctrl + C e Ctrl + V colam texto normalmente\nSessão RDP ou sistema web corporativo: opção Colar bloqueada ou sem efeito',
        cue: 'A área de transferência local e o teclado estão saudáveis; a falha está no redirecionamento da sessão remota (rdpclip) ou em política corporativa (GPO/DLP) do sistema específico.',
      },
      abnormal: {
        label: 'Não funciona nem no Bloco de Notas local',
        output:
          'Bloco de Notas local: Ctrl + C / Ctrl + V não colam nada\nBotão direito › Colar permanece inativo ou sem efeito após Copiar',
        cue: 'O problema é local na estação — pode envolver travamento do serviço de área de transferência do Windows, processo preso ou defeito físico na tecla Ctrl (caso apenas o atalho falhe).',
      },
      tip: 'Se copiar/colar parar de funcionar apenas entre o PC local e um servidor RDP onde antes funcionava, o processo rdpclip.exe dentro da sessão remota é um suspeito clássico.',
    },
  },

  'idioma.start': {
    learn: {
      purpose:
        'Comparar a sigla do layout de teclado perto do relógio (POR/PTB2 vs. ENG) com o padrão físico das teclas do equipamento (presença ou ausência da tecla dedicada Ç).',
      eliminates:
        'Separa uma troca acidental de idioma/layout no Windows (muito comum via Windows + Espaço ou Alt + Shift) de defeito físico no teclado, tecla presa ou Num Lock embarcado.',
      riskIfSkipped:
        'Trocar o teclado físico ou abrir chamado de hardware quando o Windows apenas mudou de PTB2 para ENG desperdiça peça boa e mantém os acentos errados mesmo no teclado novo.',
      beginnerTip:
        'Regra visual simples: se o teclado tem a tecla física “Ç” ao lado do L, o layout certo é Português (Brasil ABNT2 — PTB2). Se NÃO tem tecla Ç (teclado padrão americano), o layout certo é Estados Unidos (Internacional).',
    },
    example: {
      normal: {
        label: 'Layout selecionado bate com o teclado físico',
        output:
          'Teclado físico: brasileiro com tecla Ç\nIndicador perto do relógio: POR / PTB2 (Português Brasil ABNT2)\n(Mesmo assim teclas saem erradas ou trocadas por números)',
        cue: 'O idioma configurado está correto; a causa passa a ser Fn/Num Lock ativado em notebook compacto, defeito na membrana do teclado ou problema em um software específico.',
      },
      abnormal: {
        label: 'Indicador de idioma diverge do teclado físico',
        output:
          'Teclado físico: brasileiro com tecla Ç\nIndicador perto do relógio: ENG (Inglês EUA)\nSintoma: apertar Ç digita “;” e acentos saem fora de lugar',
        cue: 'O Windows está interpretando o teclado brasileiro com mapa americano; voltar para POR (ABNT2) ou remover layouts extras corrige imediatamente a digitação.',
      },
      tip: 'Se a sigla de idioma nem aparecer perto do relógio, abra Configurações › Hora e idioma › Idioma e região › Português (Brasil) › Opções de idioma para conferir quais teclados estão instalados.',
    },
  },

  'acessibilidade.start': {
    learn: {
      purpose:
        'Confirmar com o usuário se recursos como Lupa, Narrador, Alto Contraste ou Teclas de Filtro foram ativados por atalho acidental antes de desativar qualquer opção.',
      eliminates:
        'Evita confundir recursos nativos de acessibilidade do Windows com defeito de monitor (zoom/cores invertidas) ou defeito de teclado (atraso e bipes ao digitar).',
      riskIfSkipped:
        'Desativar um recurso sem perguntar primeiro pode prejudicar um colaborador que realmente depende daquela ferramenta de acessibilidade; já não reconhecê-lo leva a diagnósticos errados de vídeo ou teclado.',
      beginnerTip:
        'Atalhos fáceis de esbarrar explicam quase todos os sustos: Windows + “+” abre a Lupa, Ctrl + Windows + Enter liga o Narrador, e segurar Shift direito por 8 segundos ativa Teclas de Filtro (dando bipes e atrasando a digitação). Sempre pergunte antes de desligar.',
    },
    example: {
      normal: {
        label: 'Recurso intencional do usuário ou já desativado',
        output:
          'Configurações › Acessibilidade: Lupa, Narrador, Contraste e Teclas de Filtro todos desligados\n(ou usuário informa que utiliza intencionalmente o recurso ativo)',
        cue: 'Se o usuário utiliza o recurso, ele deve ser preservado; se tudo já está desligado e o sintoma continua (como zoom ou atraso no teclado), a investigação segue para vídeo, driver ou teclado.',
      },
      abnormal: {
        label: 'Recurso de acessibilidade acionado sem querer',
        output:
          'Tela ampliada em 200% seguindo o cursor (Lupa) ou bipes ao segurar teclas (Teclas de Filtro)\nUsuário confirma: “Apertei algo sem querer e quero voltar ao normal.”',
        cue: 'Confirmado o acionamento acidental, basta desativar o recurso correspondente em Configurações › Acessibilidade e, se desejado, desmarcar o atalho de teclado que o aciona por engano.',
      },
      tip: 'Nunca presuma que um recurso de acessibilidade foi ligado por acidente — uma pergunta curta e respeitosa evita qualquer transtorno ao usuário.',
    },
  },

  'apppadrao.start': {
    learn: {
      purpose:
        'Confirmar se o aplicativo corporativo desejado (como Adobe Reader, Outlook ou Chrome) está realmente instalado e abrindo normalmente antes de alterar a associação de arquivos.',
      eliminates:
        'Separa uma simples troca de aplicativo padrão (comum após atualizações do Windows ou do Edge reassumirem arquivos .pdf) de software desinstalado, corrompido ou bloqueado.',
      riskIfSkipped:
        'Tentar mudar o “Abrir com” ou “Aplicativos padrão” quando o programa nem está instalado — ou fecha com erro ao abrir — gera frustração e não resolve o acesso do usuário ao arquivo.',
      beginnerTip:
        'Abra o programa desejado primeiro pelo Menu Iniciar. Se ele carregar sem erro, o aplicativo está íntegro e o trabalho será apenas reassociar a extensão (como .pdf) nas propriedades do arquivo ou em Aplicativos padrão.',
    },
    example: {
      normal: {
        label: 'Programa desejado instalado e abrindo normalmente',
        output:
          'Menu Iniciar › Adobe Acrobat Reader → Abre normalmente sem erros\nExplorador de Arquivos: documentos .pdf aparecem com ícone do Microsoft Edge',
        cue: 'O aplicativo corporativo está funcional; basta redefinir a associação de extensão (.pdf) ou protocolo (mailto) para o programa desejado.',
      },
      abnormal: {
        label: 'Programa ausente ou apresentando erro ao abrir',
        output:
          'Menu Iniciar › busca por “Adobe Acrobat Reader” → Não encontrado\n(ou exibe erro de DLL / falha ao iniciar manualmente)',
        cue: 'Não adianta alterar associações antes de instalar o aplicativo pelo catálogo corporativo ou reparar a instalação corrompida.',
      },
      tip: 'Em ambientes gerenciados, algumas associações de arquivo podem ser redefinidas por política da TI no logon — se voltar a mudar sozinho no dia seguinte, registre isso para o N2.',
    },
  },

  'bateria.start': {
    learn: {
      purpose:
        'Realizar triagem visual e térmica de segurança física na carcaça e na fonte do notebook antes de executar qualquer teste elétrico ou de carregamento.',
      eliminates:
        'Previne acidentes graves (vazamento químico, rompimento ou combustão de célula de íon-lítio) interrompendo imediatamente o uso quando há indício físico de perigo.',
      riskIfSkipped:
        'Conectar na tomada ou continuar usando um notebook com bateria estufada, touchpad levantado ou fonte superaquecida expõe o usuário e o técnico a risco real de incêndio e queimadura.',
      beginnerTip:
        'Olhe o notebook de perfil sobre a mesa para ver se a base está torta ou se há fresta abrindo perto do touchpad/teclado. Para sentir calor anormal, aproxime as costas da mão sem encostar nem pressionar a carcaça.',
    },
    example: {
      normal: {
        label: 'Equipamento íntegro e sem sinais físicos de risco',
        output:
          'Inspeção visual: base reta, touchpad alinhado, sem frestas na carcaça\nTemperatura e cheiro: normais (fonte apenas morna, sem odor de queimado)',
        cue: 'Ausência de risco físico aparente, liberando com segurança o avanço para os testes de tomada, carregador e saúde da bateria.',
      },
      abnormal: {
        label: 'Sinal físico de perigo na bateria ou carregador',
        output:
          'Inspeção visual: carcaça estufada levantando o touchpad/teclado\n(ou cheiro forte de plástico queimado / fonte fervendo)',
        cue: 'Emergência de segurança física: interrompa o uso na hora, retire da tomada com segurança (sem tocar na região quente), não pressione nem perfure o equipamento e encaminhe imediatamente para descarte/manutenção segura.',
      },
      tip: 'Mesmo que o notebook ainda ligue normalmente, bateria inchada nunca deve continuar em uso ou em carregamento — o estufamento indica acúmulo interno de gás nas células de lítio.',
    },
  },

  'bateria.fonte': {
    learn: {
      purpose:
        'Testar o carregador diretamente em outra tomada comprovadamente boa (e na porta USB-C correta, quando aplicável) para confirmar se o Windows detecta energia externa.',
      eliminates:
        'Separa falha na tomada da mesa, régua com mau contato, cabo de força solto no bloco da fonte ou porta USB-C sem Power Delivery de defeito no carregador, conector interno ou placa-mãe.',
      riskIfSkipped:
        'Solicitar troca de bateria ou de carregador sem testar outra tomada e o encaixe do cabo de força no tijolo da fonte resulta em devolução de peças boas.',
      beginnerTip:
        'Em notebooks com várias portas USB-C, nem todas carregam o aparelho: procure a porta com ícone de raio, tomada ou sigla PD (Power Delivery). Confira também se o cabo tripolar está totalmente encaixado no bloco da fonte.',
    },
    example: {
      normal: {
        label: 'Carregador reconhecido normalmente em tomada boa',
        output:
          'Tomada testada (direto na parede) · LED ao lado do conector aceso\nBarra de tarefas › ícone da bateria: raio visível — “Conectado”',
        cue: 'A alimentação externa chegou ao notebook; se a carga não sobe ou acaba rápido, o diagnóstico segue para limite de conservação e saúde/desgaste da bateria.',
      },
      abnormal: {
        label: 'Notebook não detecta o carregador mesmo em tomada funcional',
        output:
          'Tomada funcional confirmada · Cabo firme no bloco da fonte\nLED de carga apagado · Windows indica apenas “em bateria” (sem ícone de raio)',
        cue: 'A energia não está chegando ao circuito de carga — a investigação foca em testar outro carregador compatível do mesmo padrão ou inspecionar dano no conector de carga.',
      },
      tip: 'Ao testar outro carregador compatível, confira a potência (W) na etiqueta: fontes USB-C de celular (15 W–25 W) não conseguem carregar notebooks corporativos que exigem 45 W ou 65 W.',
    },
  },

  'bateria.modo': {
    learn: {
      purpose:
        'Diferenciar um teto intencional de conservação de bateria (como 80% “conectada, sem carregar”) de desgaste real das células usando o relatório powercfg /batteryreport.',
      eliminates:
        'Evita condenar uma bateria saudável que apenas tem modo de proteção ativo no utilitário do fabricante (Dell Power Manager, Lenovo Vantage, HP BIOS) — ou deixar passar uma bateria severamente degradada.',
      riskIfSkipped:
        'Trocar uma bateria boa por causa do aviso “80% conectada, sem carregar” gera custo desnecessário; ignorar o batteryreport quando a bateria já perdeu mais de 40% da capacidade deixa o usuário sem autonomia em reuniões.',
      beginnerTip:
        'Rode powercfg /batteryreport no Prompt de Comando e abra o arquivo battery-report.html criado na pasta do usuário. Compare duas linhas em Installed batteries: DESIGN CAPACITY (capacidade de fábrica) e FULL CHARGE CAPACITY (quanto ela ainda aguenta carregar hoje).',
    },
    example: {
      normal: {
        label: 'Limite intencional de conservação (bateria saudável)',
        output:
          'Barra de tarefas: “80% disponível (conectada, sem carregar)” sempre no mesmo teto\npowercfg /batteryreport → DESIGN CAPACITY: 54.000 mWh | FULL CHARGE CAPACITY: 48.200 mWh (89%)',
        cue: 'A carga para propositalmente em 80% para prolongar a vida útil enquanto o notebook fica na tomada, e a capacidade real segue alta perto do valor de fábrica.',
      },
      abnormal: {
        label: 'Desgaste acentuado ou queda rápida de autonomia',
        output:
          'Sem limite fixo; autonomia cai em menos de 1 hora fora da tomada\npowercfg /batteryreport → DESIGN CAPACITY: 54.000 mWh | FULL CHARGE CAPACITY: 24.100 mWh (45%)',
        cue: 'A capacidade máxima real (Full Charge) caiu bem abaixo da capacidade de projeto (Design), evidenciando fim de vida útil da bateria e necessidade de avaliação para substituição.',
      },
      tip: 'O comando powercfg /batteryreport é somente leitura, não altera nenhuma configuração do Windows e imprime no próprio Prompt o caminho exato onde salvou o arquivo battery-report.html.',
    },
  },
}
