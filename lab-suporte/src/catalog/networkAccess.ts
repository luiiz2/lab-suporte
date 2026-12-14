import { q, result as r, type Flow } from '../model'

const netRisk =
  'Use somente destinos autorizados. Não altere IP, DNS, proxy ou perfis de rede sem permissão administrativa.'
const accessRisk =
  'Nunca peça nem anote senhas, PINs ou códigos MFA. Interrompa tentativas repetidas para evitar bloqueio de conta.'

export const networkAccessFlows: Flow[] = [
  {
    id: 'dns',
    title: 'Sites não abrem por nome (DNS)',
    description: 'Falha ao traduzir endereços de sites ou servidores internos.',
    keywords: 'dns nslookup nome servidor dominio resolver intranet site erro 1014',
    test: 'Abra novamente o site ou servidor pelo nome oficial e confirme o carregamento sem erros.',
    category: 1,
    icon: 'globe',
    risk: netRisk,
    nodes: {
      start: q(
        'O comando nslookup retorna um endereço IP para o nome consultado?',
        [
          'Abra Windows + R, digite cmd e tecle Enter.',
          'Execute o comando abaixo substituindo example.com pelo endereço autorizado que está falhando e leia a seção Nome/Address.',
        ],
        'Testar a consulta DNS direto separa falha de tradução de nomes de erro no navegador ou no servidor web.',
        ['Retorna um IP válido abaixo do nome consultado.', 'navegador'],
        ['Aparece erro, tempo limite (timeout) ou nome inexistente.', 'escopo'],
        'nslookup example.com',
      ),
      escopo: q(
        'A falha de nome acontece apenas em endereços internos ou também em sites externos?',
        [
          'Repita o nslookup com um site externo permitido e confira o servidor DNS exibido em ipconfig /all.',
          'Verifique se a VPN corporativa deveria estar ligada para resolver nomes internos.',
        ],
        'Falha só em nomes internos costuma envolver DNS interno ou VPN; falha total aponta o servidor DNS configurado.',
        ['Só nomes internos da empresa falham.', 'interno'],
        ['Nem nomes externos nem internos resolvem.', 'geral'],
        'ipconfig /all',
      ),
      navegador: r(
        'Resolução DNS funcionou no teste',
        'Anote o IP retornado e compare o acesso em outro navegador homologado ou com Test-NetConnection na porta 443.',
        'Se o site continuar falhando mesmo resolvendo nome, investigue proxy, certificado ou o próprio serviço.',
      ),
      interno: r(
        'Falha restrita a nomes internos',
        'Confirme se a VPN está conectada e se o adaptador ativo aponta para o servidor DNS da empresa.',
        'Encaminhe à equipe de redes informando o nome consultado e o servidor DNS exibido no teste.',
      ),
      geral: r(
        'Servidor DNS não responde às consultas',
        'Confira em outra estação do mesmo setor se o erro se repete. Não altere o DNS para servidores públicos sem autorização.',
        'Acione redes informando o servidor DNS configurado e eventuais eventos 1014 no log Sistema.',
      ),
    },
  },
  {
    id: 'proxy',
    title: 'Erro de proxy ou acesso web bloqueado',
    description: 'Pedido de autenticação 407, PAC ou bloqueio corporativo.',
    keywords: 'proxy 407 wpad pac navegador bloqueio filtro internet autenticacao',
    test: 'Reabra a página corporativa ou externa autorizada no navegador oficial sem pedidos repetidos de senha.',
    category: 1,
    icon: 'shieldalert',
    risk: netRisk,
    nodes: {
      start: q(
        'O navegador mostra erro 407, tela de bloqueio ou pede senha do proxy?',
        [
          'Leia exatamente a mensagem exibida na página (ex.: 407 Proxy Authentication Required ou aviso do filtro de conteúdo).',
          'Confira se o endereço acessado faz parte da lista permitida pela organização.',
        ],
        'Uma tela do próprio proxy prova que a rede local funciona e o impedimento é de autenticação ou política de acesso.',
        ['Há mensagem clara do proxy ou bloqueio de categoria.', 'config'],
        ['A página apenas não carrega sem aviso de proxy.', 'teste'],
      ),
      config: q(
        'A configuração de proxy do Windows está conforme o padrão do setor?',
        [
          'Abra Windows + I › Rede e Internet › Proxy.',
          'Observe se há script automático (PAC) ou endereço manual preenchido sem alterar valores não autorizados.',
        ],
        'Um endereço de proxy desativado, antigo ou divergente da política impede o tráfego web.',
        ['A configuração confere com o padrão esperado.', 'credencial'],
        ['Há configuração divergente ou vazia fora do padrão.', 'ajuste'],
      ),
      credencial: r(
        'Autenticação ou liberação de categoria no proxy',
        'Peça ao titular para verificar se trocou a senha recentemente e anote a URL exata e a categoria informada.',
        'Solicite revisão da política ou liberação da URL pela equipe de segurança/redes.',
      ),
      ajuste: r(
        'Configuração de proxy divergente',
        'Anote o estado atual da tela de Proxy e confira se a estação recebeu as políticas do domínio (gpresult /r).',
        'Solicite orientação ou correção autorizada da política de proxy.',
      ),
      teste: r(
        'Sem evidência direta de proxy',
        'Compare o acesso em outro navegador homologado e confira DNS e conectividade básica.',
        'Use Sem internet ou Sites não abrem por nome (DNS) para isolar a causa.',
      ),
    },
  },
  {
    id: 'wifisinal',
    title: 'Wi-Fi cai ao mudar de sala ou sinal fraco',
    description: 'Oscilação de cobertura, roaming ou banda 2,4/5 GHz.',
    keywords: 'wifi wi-fi sinal fraco roaming sala cobertura queda 5ghz 2.4ghz netsh',
    test: 'Observe o nível de sinal e a estabilidade de um serviço autorizado no ponto de trabalho por alguns minutos.',
    category: 1,
    icon: 'radio',
    risk: netRisk,
    nodes: {
      start: q(
        'O sinal mostrado em netsh wlan show interfaces está baixo (abaixo de 50%)?',
        [
          'Abra Windows + R, digite cmd e tecle Enter.',
          'Execute o comando abaixo e leia as linhas Sinal, Canal, Tipo de rádio e Velocidade de recepção/transmissão.',
        ],
        'Medir a porcentagem de sinal no local onde ocorre a falha dá dado objetivo para avaliar cobertura.',
        ['Sinal abaixo de 50% ou variando bruscamente.', 'local'],
        ['Sinal acima de 50% e estável no local.', 'adaptador'],
        'netsh wlan show interfaces',
      ),
      local: q(
        'Outro aparelho autorizado na mesma mesa também marca sinal fraco?',
        [
          'Compare o indicador de Wi-Fi em outro aparelho autorizado exatamente na mesma posição.',
          'Observe se há divisórias metálicas, vidro blindado ou distância grande até o ponto de acesso.',
        ],
        'Sinal fraco em dois aparelhos indica sombra de cobertura; falha em um só aponta antena ou driver da estação.',
        ['Os dois aparelhos têm sinal fraco no local.', 'cobertura'],
        ['O outro aparelho recebe sinal forte no mesmo ponto.', 'estacao'],
      ),
      cobertura: r(
        'Área com cobertura Wi-Fi limitada',
        'Registre sala, ponto aproximado, SSID e porcentagem de sinal medida.',
        'Encaminhe à equipe de redes para avaliação dos pontos de acesso (APs) do setor.',
      ),
      estacao: r(
        'Sinal fraco restrito a esta estação',
        'Registre modelo do notebook, adaptador Wi-Fi e versão do driver em Gerenciador de Dispositivos.',
        'Solicite avaliação do driver Wi-Fi homologado ou da antena interna pela manutenção.',
      ),
      adaptador: r(
        'Quedas mesmo com bom nível de sinal',
        'Anote os horários das quedas e confira se ocorrem durante troca de sala (roaming) ou suspensão.',
        'Encaminhe o log de eventos de rede/WLAN para análise de driver e controlador Wi-Fi.',
      ),
    },
  },
  {
    id: 'cativo',
    title: 'Wi-Fi sem tela de login (portal cativo)',
    description: 'Rede de visitantes ou hotel conectada sem abrir página de acesso.',
    keywords: 'portal cativo visitantes wifi login pagina redirecionamento navegador',
    test: 'Após concluir o acesso autorizado na página do portal, abra um site permitido e confirme navegação normal.',
    category: 1,
    icon: 'wifi',
    risk: netRisk,
    nodes: {
      start: q(
        'O aparelho está conectado à rede correta que exige portal de acesso?',
        [
          'Confira o nome da rede Wi-Fi conectada em Windows + A.',
          'Em ambientes corporativos, confirme se o equipamento não deveria estar na rede interna em vez de Visitantes.',
        ],
        'Conectar sem querer na rede de visitantes causa bloqueio de recursos internos e pedido de portal.',
        ['É realmente uma rede com portal cativo autorizado.', 'abrir'],
        ['Deveria estar na rede corporativa interna.', 'trocar'],
      ),
      abrir: q(
        'A página de autenticação abre ao acessar um endereço HTTP simples ou o portal oficial?',
        [
          'Abra o navegador em uma janela nova e teste abrir o endereço do portal informado pelo local (evite sites salvos com HSTS).',
          'Verifique se a VPN não está tentando conectar antes do portal liberar a internet.',
        ],
        'VPN ativa ou redirecionamento HTTPS rígido (HSTS) impede o navegador de exibir o portal cativo.',
        ['A página do portal abriu para o titular autenticar.', 'ok'],
        ['Mesmo sem VPN, o portal não abre.', 'dns'],
      ),
      trocar: r(
        'Conectado à rede de visitantes por engano',
        'Oriente a conectar na rede corporativa autorizada do setor.',
        'Se a rede corporativa não aparecer ou recusar, use Sem internet.',
      ),
      ok: r(
        'Portal exibido para liberação',
        'Peça ao titular para concluir o termo/cadastro no portal com as próprias credenciais.',
        'Só ative a VPN corporativa após a internet base estar liberada.',
      ),
      dns: r(
        'Portal cativo não carrega',
        'Confira em ipconfig se o IPv4 e o gateway foram atribuídos (não 169.254.x.x) e se não há DNS manual fixo.',
        'Encaminhe ao suporte da rede informando o nome do Wi-Fi e se outro aparelho consegue abrir o portal.',
      ),
    },
  },
  {
    id: 'macnac',
    title: 'Rede recusa conexão (MAC / 802.1X)',
    description: 'MAC aleatório do Windows 11 ou bloqueio de controle de acesso.',
    keywords: 'mac aleatorio randomico nac 802.1x filtro switch bloqueado autenticacao rede',
    test: 'Reconecte à rede autorizada e confirme obtenção de IP válido e acesso aos serviços internos.',
    category: 1,
    icon: 'network',
    risk: netRisk,
    nodes: {
      start: q(
        'A opção “Endereços de hardware aleatórios” está ativa na rede Wi-Fi?',
        [
          'No Windows 11, abra Windows + I › Rede e Internet › Wi-Fi › Propriedades da rede conectada.',
          'Observe o campo “Endereços de hardware aleatórios”. Você também pode validar o MAC em Ferramentas › IPs privados › Analisar MAC.',
        ],
        'Redes com filtro por MAC ou NAC bloqueiam estações quando o Windows altera o endereço físico automaticamente.',
        ['O endereço aleatório está ativado.', 'random'],
        ['Está desativado ou a conexão é por cabo de rede.', 'nac'],
      ),
      nac: q(
        'A rede exige autenticação 802.1X (certificado ou credencial na porta)?',
        [
          'Observe se aparece aviso de autenticação falhou na conexão Ethernet/Wi-Fi ou se a estação foi trocada de ponto de parede.',
          'Confirme com o setor se o ponto de rede é homologado para estações corporativas.',
        ],
        'Portas de switch com 802.1X ou port-security bloqueiam equipamentos não cadastrados ou com certificado expirado.',
        ['Há indicação de 802.1X ou controle na porta do switch.', 'seguranca'],
        ['Sem indicação de 802.1X; a porta não entrega rede.', 'outro'],
      ),
      random: r(
        'MAC aleatório incompatível com filtro de rede',
        'Com autorização da política de TI, ajuste a opção na rede corporativa conforme o padrão da empresa e reconecte.',
        'Se o bloqueio continuar com o MAC de fábrica, encaminhe o endereço físico à equipe de redes.',
      ),
      seguranca: r(
        'Bloqueio de controle de acesso à rede (NAC / 802.1X)',
        'Anote patrimônio, nome da estação, MAC de fábrica (ipconfig /all) e número do ponto de parede.',
        'Encaminhe à equipe de redes/segurança para validar cadastro da estação, certificado ou porta do switch.',
      ),
      outro: r(
        'Recusa de rede sem causa imediata',
        'Anote a mensagem exata do adaptador e teste se o mesmo cabo/ponto funciona conforme o protocolo local.',
        'Consulte Ponto de rede na parede ou Conflito de IP e DHCP.',
      ),
    },
  },
  {
    id: 'velocidade',
    title: 'Velocidade de rede muito baixa',
    description: 'Link negociado em 100 Mbps, cabo degradado ou gargalo.',
    keywords: 'velocidade lenta 100mbps gigabit cabo link get-netadapter download upload',
    test: 'Repita a transferência ou abertura do sistema autorizado e compare a fluidez com outra estação do setor.',
    category: 1,
    icon: 'activity',
    risk: netRisk,
    nodes: {
      start: q(
        'A velocidade negociada do adaptador em Get-NetAdapter está abaixo do padrão da rede (ex.: 100 Mbps em rede Gigabit)?',
        [
          'Abra Windows + R, digite powershell e tecle Enter.',
          'Execute o comando abaixo e leia a coluna LinkSpeed da interface ativa (Ethernet ou Wi-Fi).',
        ],
        'Um cabo de 4 pares com fio rompido ou tomada degradada derruba um link de 1 Gbps para 100 Mbps (ou 10 Mbps).',
        ['LinkSpeed está em 100 Mbps ou 10 Mbps em rede Gigabit.', 'cabo'],
        ['LinkSpeed está normal (ex.: 1 Gbps ou Wi-Fi rápido).', 'escopo'],
        'Get-NetAdapter',
      ),
      escopo: q(
        'A lentidão acontece só nesta estação ou em todo o setor?',
        [
          'Compare a mesma tarefa autorizada em outra máquina na mesma rede.',
          'Verifique no Gerenciador de Tarefas › Desempenho › Ethernet/Wi-Fi se algum processo local (como OneDrive ou Windows Update) já está saturando o link.',
        ],
        'Diferenciar saturação local (atualização/sincronização) de gargalo do link do setor evita diagnósticos errados.',
        ['Acontece em várias máquinas do setor.', 'setor'],
        ['Ocorre apenas nesta estação.', 'local'],
      ),
      cabo: r(
        'Enlace físico negociado abaixo do esperado',
        'Verifique o encaixe do cabo e, se autorizado, teste um patch cord Cat5e/Cat6 homologado para conferir se sobe para 1 Gbps.',
        'Se permanecer em 100 Mbps com cabo bom, solicite vistoria do ponto de parede e da porta do switch.',
      ),
      setor: r(
        'Lentidão compartilhada no setor',
        'Registre horário, sistemas lentos e estimativa de usuários impactados.',
        'Acione a equipe de redes para avaliar o link de internet ou tráfego do segmento.',
      ),
      local: r(
        'Consumo local ou limitação na estação',
        'Observe qual processo consome rede no Gerenciador de Tarefas (ex.: atualização do Windows ou sincronização em nuvem).',
        'Aguarde a conclusão de sincronizações autorizadas ou acione suporte se um processo desconhecido saturar o link.',
      ),
    },
  },
  {
    id: 'ipv6',
    title: 'Falha em rede com IPv6 ou DNS misto',
    description: 'Estação recebe só IPv6 ou serviço legado falha na resolução.',
    keywords: 'ipv6 fe80 ipv4 aaaa dns misto compatibilidade rede',
    test: 'Reabra o serviço afetado e confirme se o endereço responde de forma consistente.',
    category: 1,
    icon: 'network',
    risk: netRisk,
    nodes: {
      start: q(
        'O comando ipconfig mostra apenas endereço IPv6 (sem IPv4 válido)?',
        [
          'Abra Windows + R, digite cmd e tecle Enter.',
          'Execute ipconfig e observe se o adaptador ativo possui apenas Endereço IPv6 / fe80:: e nenhum IPv4 corporativo.',
        ],
        'Sistemas internos legados podem depender de IPv4 mesmo quando a navegação externa funciona em IPv6.',
        ['Há apenas IPv6, sem IPv4 esperado.', 'semv4'],
        ['A estação possui IPv4 e IPv6 ativos.', 'servico'],
        'ipconfig',
      ),
      semv4: r(
        'Ausência de endereço IPv4 na interface',
        'Confirme com a equipe de redes se o segmento deveria entregar IPv4 via DHCP.',
        'Não desative IPv6 manualmente sem política aprovada; encaminhe o bloco do adaptador para redes.',
      ),
      servico: r(
        'Possível preferência de protocolo em serviço específico',
        'Registre o nome do sistema afetado e execute Resolve-DnsName para observar se retorna registros A e AAAA.',
        'Encaminhe à equipe de redes/aplicação para validar a publicação IPv4/IPv6 do serviço.',
      ),
    },
  },
  {
    id: 'roteamento',
    title: 'VPN conectada mas intranet ou pasta falha',
    description: 'Túnel ativo sem rota para servidores internos ou DNS remoto.',
    keywords: 'vpn conectada intranet pasta rota split tunnel route dns interno',
    test: 'Com a VPN ativa, abra o servidor interno ou pasta corporativa autorizada e confirme resposta normal.',
    category: 1,
    icon: 'globe',
    risk: netRisk,
    nodes: {
      start: q(
        'Com a VPN conectada, o servidor interno responde ao nslookup pelo nome corporativo?',
        [
          'Confirme no cliente oficial que o túnel VPN está “Conectado”.',
          'No CMD, execute nslookup com o nome interno autorizado e confira se o servidor DNS consultado é o da empresa (e não o roteador doméstico).',
        ],
        'Quando a VPN não assume o DNS interno, o túnel fica ativo mas nenhum nome corporativo é encontrado.',
        ['O nome interno resolve para o IP interno esperado.', 'rota'],
        ['O nome interno falha ou consulta o DNS de casa.', 'dnsvpn'],
        'nslookup example.com',
      ),
      rota: q(
        'A rede doméstica usa a mesma faixa de IP da rede interna (ex.: 192.168.1.x)?',
        [
          'Execute route print -4 ou ipconfig e compare o IP do Wi-Fi de casa com a faixa da intranet.',
          'Sobreposição de faixa (ex.: casa e empresa usando 192.168.0.0/24) faz o Windows enviar o pacote para a rede doméstica em vez da VPN.',
        ],
        'Conflito de sub-rede entre roteador doméstico e rede corporativa impede o tráfego de entrar no túnel VPN.',
        ['As faixas de IP se sobrepõem.', 'conflito'],
        ['As faixas são diferentes, mas o servidor não alcança.', 'firewall'],
        'route print -4',
      ),
      dnsvpn: r(
        'DNS corporativo não aplicado pela VPN',
        'Anote o perfil de VPN usado e o servidor DNS exibido em ipconfig /all.',
        'Encaminhe ao administrador da VPN para revisar o perfil de DNS/sufixo da conexão.',
      ),
      conflito: r(
        'Sobreposição entre rede local e faixa da VPN',
        'Documente a faixa local e o serviço afetado. Se permitido, teste em outra rede (ex.: roteamento celular autorizado) para confirmar.',
        'Informe o conflito de sub-rede à equipe de redes/VPN para orientação segura.',
      ),
      firewall: r(
        'Rota ou permissão de acesso no túnel VPN',
        'Compare se outro serviço interno abre pela VPN e teste a porta específica com Test-NetConnection.',
        'Acione o responsável pela VPN/firewall informando usuário, perfil e destino bloqueado.',
      ),
    },
  },
  {
    id: 'redepublica',
    title: 'Rede classificada como Pública no Windows',
    description: 'Perfil de firewall bloqueando pastas locais ou impressoras.',
    keywords: 'rede publica privada dominio perfil firewall descoberta compartilhamento',
    test: 'Confira o perfil de rede em Configurações e teste novamente o acesso ao recurso local autorizado.',
    category: 1,
    icon: 'shield',
    risk: netRisk,
    nodes: {
      start: q(
        'O adaptador ativo aparece como “Rede pública” em Configurações › Rede e Internet?',
        [
          'Abra Windows + I › Rede e Internet › Ethernet (ou Wi-Fi › Propriedades da rede).',
          'Observe o campo “Tipo de perfil de rede”: em estações no domínio, deve indicar o nome do domínio corporativo.',
        ],
        'O perfil Público aplica regras mais restritas do Firewall do Windows, podendo bloquear impressão local e descoberta.',
        ['Aparece como Rede pública fora do padrão.', 'dominio'],
        ['Já mostra Domínio ou Privada corretamente.', 'outro'],
      ),
      dominio: r(
        'Perfil de rede fora do padrão esperado',
        'Em computador de domínio, verifique se há conectividade com o controlador de domínio (sem alterar regras de firewall manualmente).',
        'Encaminhe à TI se a estação permanecer como Pública mesmo conectada à rede interna.',
      ),
      outro: r(
        'Perfil de rede está correto',
        'O perfil de firewall não explica o bloqueio atual.',
        'Verifique permissões de acesso, SMB (porta 445) ou o roteiro específico do serviço.',
      ),
    },
  },
  {
    id: 'ponto',
    title: 'Ponto de rede na parede sem sinal',
    description: 'Tomada RJ-45 sem link, patch panel ou cabo danificado.',
    keywords: 'ponto parede tomada rj45 cabo desconectado switch patch panel rack',
    test: 'Após liberação do ponto ou troca do cabo, confirme link Ethernet ativo e IP válido em ipconfig.',
    category: 1,
    icon: 'network',
    risk: netRisk,
    nodes: {
      start: q(
        'A estação mostra link Ethernet quando ligada com outro cabo de rede homologado?',
        [
          'Confira se o conector RJ-45 está firme e com a trava intacta no PC e na tomada de parede.',
          'Se disponível e autorizado, troque apenas o cabo (patch cord) entre o computador e a parede e observe Configurações › Rede e Internet › Ethernet.',
        ],
        'Testar outro patch cord separa rapidamente um cabo partido de um ponto de parede desativado no rack.',
        ['Com outro cabo a rede funcionou.', 'cabo'],
        ['Continua “Cabo desconectado” mesmo com outro cabo.', 'tomada'],
      ),
      cabo: r(
        'Patch cord danificado',
        'Substitua pelo cabo homologado e descarte/identifique o cabo defeituoso para não voltar a uso.',
        'Confirme endereço IPv4 e acesso aos sistemas antes de encerrar.',
      ),
      tomada: r(
        'Ponto de parede inativo ou falha na porta do switch',
        'Anote a etiqueta/identificação da tomada na parede, sala e setor. Não abra o rack sem autorização.',
        'Solicite à equipe de infraestrutura/redes a verificação do patch panel e da porta do switch.',
      ),
    },
  },
  {
    id: 'mfa',
    title: 'Código MFA / autenticador não funciona',
    description: 'Notificação não chega, código rejeitado ou troca de celular.',
    keywords: 'mfa 2fa authenticator autenticador codigo sms dois fatores microsoft login',
    test: 'Peça ao titular para concluir um login completo usando o método MFA aprovado sem erros.',
    category: 2,
    icon: 'keyround',
    risk: accessRisk,
    nodes: {
      start: q(
        'O titular trocou de celular, formatou o aparelho ou removeu o app autenticador?',
        [
          'Confirme com a pessoa se o aplicativo autenticador ainda está no mesmo aparelho onde foi cadastrado.',
          'Nunca peça o código numérico gerado no celular do usuário.',
        ],
        'Um novo aparelho não recebe automaticamente as chaves MFA corporativas sem redefinição pela equipe de identidades.',
        ['Houve troca, perda ou reinstalação do aparelho/app.', 'redefinir'],
        ['É o mesmo aparelho já cadastrado anteriormente.', 'metodo'],
      ),
      metodo: q(
        'O aparelho tem internet e a data/hora automática do celular está correta?',
        [
          'Peça ao titular para verificar conexão (Wi-Fi/dados) e se “Data e hora automáticas” está ativada no celular.',
          'Códigos temporários (TOTP de 6 dígitos) falham se o relógio do celular estiver adiantado ou atrasado.',
        ],
        'Notificações push exigem internet e códigos de 6 dígitos dependem do relógio sincronizado.',
        ['Internet e hora automática estão corretas, mas o MFA falha.', 'alternativo'],
        ['Havia falta de conexão ou relógio desajustado no celular.', 'ajustar'],
      ),
      redefinir: r(
        'Necessário recadastro de MFA pela equipe de acessos',
        'Oriente o titular a acionar o canal oficial de identidade/service desk para validação presencial ou por protocolo de segurança.',
        'Encaminhe sem registrar códigos ou dados pessoais não autorizados.',
      ),
      ajustar: r(
        'Conectividade ou relógio do aparelho corrigido',
        'Peça ao titular para ativar data/hora automática, reconectar à rede e testar uma única nova solicitação.',
        'Se o código continuar inválido, acione a equipe de acessos.',
      ),
      alternativo: r(
        'Falha no método MFA atual',
        'Peça ao titular para tentar um segundo método já cadastrado (ex.: código do app em vez de notificação push) sem insistir em excesso.',
        'Se nenhum método responder, encaminhe à equipe de identidade informando o horário e a mensagem exata.',
      ),
    },
  },
  {
    id: 'hello',
    title: 'PIN ou Windows Hello não funciona',
    description: 'PIN indisponível, biometria falha ou bloqueio na entrada.',
    keywords: 'pin windows hello biometria digital rosto login entrada indisponivel',
    test: 'Peça ao titular para bloquear (Windows + L) e entrar novamente usando o método corporativo aprovado.',
    category: 2,
    icon: 'keyround',
    risk: accessRisk,
    nodes: {
      start: q(
        'A opção “Opções de entrada” permite entrar usando a senha corporativa?',
        [
          'Na tela de login, clique em “Opções de entrada” abaixo do campo do PIN e escolha o ícone de chave (senha).',
          'Peça ao próprio titular para digitar a senha, sem observar ou anotar.',
        ],
        'Validar a entrada com senha mostra se a conta está normal e o problema está restrito ao PIN/Hello.',
        ['O titular conseguiu entrar com a senha.', 'reconfig'],
        ['A entrada com senha também falha ou a opção não aparece.', 'conta'],
      ),
      reconfig: r(
        'Conta ativa; ajuste necessário apenas no PIN/Hello',
        'Dentro do Windows, oriente o titular a abrir Configurações › Contas › Opções de entrada para verificar avisos do PIN ou da biometria.',
        'Se aparecer erro de política ou TPM, encaminhe ao suporte de identidade/Windows.',
      ),
      conta: r(
        'Falha geral de autenticação na estação',
        'Interrompa tentativas repetidas para não bloquear a conta.',
        'Siga Não consigo entrar ou Conta de domínio e Active Directory.',
      ),
    },
  },
  {
    id: 'senhaexp',
    title: 'Senha expirada ou troca fora do escritório',
    description: 'Expiração no domínio, trabalho remoto ou erro de complexidade.',
    keywords: 'senha expirada trocar alterar remoto home office vpn dominio bloqueio',
    test: 'Peça ao titular para validar o novo acesso no Windows e em um serviço corporativo (como webmail).',
    category: 2,
    icon: 'keyround',
    risk: accessRisk,
    nodes: {
      start: q(
        'O computador está conectado à rede interna do escritório (ou com VPN ativa)?',
        [
          'Confirme se o usuário está presencialmente na rede corporativa ou em trabalho remoto.',
          'Em estações de domínio local fora do escritório, a troca de senha exige portal oficial ou VPN conectada.',
        ],
        'Sem comunicação com o controlador de domínio ou nuvem, a estação não consegue validar a nova senha.',
        ['Está na rede corporativa ou com VPN conectada.', 'troca'],
        ['Está fora da empresa sem VPN ativa.', 'remoto'],
      ),
      troca: r(
        'Troca de senha em ambiente conectado',
        'Peça ao titular para seguir os critérios oficiais de complexidade/histórico pelo método aprovado (Ctrl+Alt+Del ou portal oficial).',
        'Após alterar, oriente a atualizar a senha em apps no celular para evitar bloqueios automáticos.',
      ),
      remoto: r(
        'Troca de senha em trabalho remoto',
        'Se a organização possuir portal web de autoatendimento (SSPR), oriente o titular a usá-lo e depois conectar a VPN para sincronizar o cache local.',
        'Sem portal habilitado, encaminhe à equipe de acessos conforme o procedimento de validação remota.',
      ),
    },
  },
  {
    id: 'perfiltemp',
    title: 'Perfil temporário (arquivos sumiram da tela)',
    description: 'Windows abriu sessão temporária sem carregar o perfil do usuário.',
    keywords: 'perfil temporario arquivos sumiram area de trabalho desktop usuario corrompido',
    test: 'Após correção autorizada, confirme que o perfil original carregou sem aviso de perfil temporário.',
    category: 2,
    icon: 'shieldalert',
    risk: 'NUNCA peça ao usuário para salvar arquivos importantes em um perfil temporário — eles são apagados ao fazer logoff.',
    nodes: {
      start: q(
        'O Windows exibiu aviso de “Não podemos entrar na sua conta” ou perfil temporário?',
        [
          'Observe notificações no canto inferior direito e verifique se a pasta do usuário atual em C:\\Users começa com TEMP.',
          'Peça imediatamente para o usuário NÃO salvar arquivos novos na Área de Trabalho enquanto estiver nesse modo.',
        ],
        'Qualquer arquivo salvo dentro de um perfil temporário é descartado pelo Windows ao encerrar a sessão.',
        ['Confirmado que está em perfil temporário.', 'reinicio'],
        ['O perfil é o normal do usuário, mas pastas sumiram.', 'pasta'],
      ),
      reinicio: q(
        'Os arquivos originais ainda aparecem preservados na pasta do usuário em C:\\Users?',
        [
          'Abra Windows + E › Este Computador › C: › Usuários (sem mover ou apagar pastas) e confirme se a pasta original do titular existe.',
          'Um reinício limpo às vezes resolve um bloqueio temporário de carregamento; só reinicie se nada foi salvo na sessão temporária.',
        ],
        'Confirmar que a pasta original está intacta tranquiliza o usuário e orienta o reparo seguro pela TI.',
        ['A pasta original do usuário existe em C:\\Users.', 'reparo'],
        ['A pasta original não aparece ou há erro de leitura no disco.', 'urgente'],
      ),
      reparo: r(
        'Perfil temporário com dados originais preservados',
        'Oriente a encerrar sessão sem salvar arquivos no perfil temporário e teste um reinício normal. Se voltar em perfil temporário, pare.',
        'Encaminhe ao suporte N2/Windows para reparo autorizado do registro de perfil (ProfileList) ou migração segura.',
      ),
      urgente: r(
        'Risco aos dados do perfil',
        'Não execute limpezas nem recrie a conta manualmente.',
        'Acione imediatamente a equipe de infraestrutura/backup para verificar a unidade e o perfil.',
      ),
      pasta: r(
        'Perfil normal com arquivos ausentes ou movidos',
        'Verifique se o OneDrive redirecionou Área de Trabalho/Documentos ou se o usuário entrou com outra conta.',
        'Consulte OneDrive ou nuvem não sincroniza ou solicite verificação de backup.',
      ),
    },
  },
  {
    id: 'uac',
    title: 'Pedido de senha de administrador (UAC)',
    description: 'Bloqueio de elevação ao instalar ou alterar configurações.',
    keywords: 'uac administrador elevacao senha permissao instalar programa bloqueado',
    test: 'Após atendimento pela equipe autorizada, confirme que a tarefa necessária funciona normalmente na conta padrão.',
    category: 2,
    icon: 'lock',
    risk: 'Princípio do menor privilégio: nunca conceda acesso administrador permanente nem instale softwares fora do catálogo homologado.',
    nodes: {
      start: q(
        'A ação solicitada (instalação, atualização ou ajuste) é de um software homologado pela empresa?',
        [
          'Leia o nome do programa e do editor verificado na janela do Controle de Conta de Usuário (UAC).',
          'Confira se o aplicativo já está disponível no catálogo interno (Portal da Empresa / Central de Software) sem exigir senha de admin.',
        ],
        'Muitas instalações aprovadas já podem ser feitas direto pelo catálogo corporativo sem elevação manual.',
        ['É aplicativo/ajuste homologado pela organização.', 'catalogo'],
        ['É software de origem desconhecida ou não aprovado.', 'recusar'],
      ),
      catalogo: r(
        'Solicitar instalação via catálogo ou equipe autorizada',
        'Verifique primeiro o Portal da Empresa/Central de Software. Caso não conste, registre o nome, versão e justificativa de uso.',
        'Encaminhe à equipe com permissão administrativa para execução controlada.',
      ),
      recusar: r(
        'Ação fora do catálogo homologado',
        'Não digite credenciais administrativas em instaladores não verificados.',
        'Oriente o solicitante a abrir pedido formal de homologação junto à área de segurança/TI.',
      ),
    },
  },
  {
    id: 'entraid',
    title: 'Conta corporativa Microsoft (Entra ID) com erro',
    description: 'Erro de SSO, conta escolar/corporativa desconectada ou PRT.',
    keywords: 'entra id azure ad sso conta corporativa microsoft 365 dsregcmd token',
    test: 'Abra um aplicativo Microsoft 365 autorizado e confirme login automático sem novos pedidos de reparo de conta.',
    category: 2,
    icon: 'shield',
    risk: accessRisk,
    nodes: {
      start: q(
        'O comando dsregcmd /status indica vínculo ativo (AzureAdJoined ou WorkplaceJoined)?',
        [
          'Abra Windows + R, digite cmd e tecle Enter.',
          'Execute o comando abaixo e observe as seções Device State e SSO State (AzureAdPrt) sem copiar identificadores sensíveis para fora do chamado.',
        ],
        'O status do dsregcmd mostra objetivamente se a estação mantém confiança com o Entra ID e token SSO válido.',
        ['Dispositivo vinculado, mas SSO/conta pede atenção.', 'conta'],
        ['Dispositivo não vinculado ou com erro de registro.', 'registro'],
        'dsregcmd /status',
      ),
      conta: r(
        'Sessão corporativa requer reautenticação do titular',
        'Abra Configurações › Contas › Acessar trabalho ou escola, peça ao titular para validar o aviso de login (sem desconectar o dispositivo do domínio).',
        'Se o erro de token (ex.: 80090016 / TPM) persistir, encaminhe à equipe de identidade/Entra ID.',
      ),
      registro: r(
        'Vínculo do dispositivo no Entra ID ausente ou falho',
        'Anote o nome da estação, versão do Windows e estado exibido no Device State.',
        'Encaminhe ao administrador de identidade/Intune para regularizar o ingresso híbrido ou em nuvem.',
      ),
    },
  },
  {
    id: 'rdp',
    title: 'Área de Trabalho Remota (RDP) não conecta',
    description: 'Falha ao acessar servidor ou PC remoto na porta 3389.',
    keywords: 'rdp area de trabalho remota mstsc 3389 credssp acesso remoto conectar',
    test: 'Estabeleça uma nova sessão RDP autorizada com o titular e confirme abertura da tela remota.',
    category: 2,
    icon: 'monitor',
    risk: accessRisk,
    nodes: {
      start: q(
        'O computador de destino responde na porta TCP 3389 via Test-NetConnection?',
        [
          'Confirme se a VPN está conectada (se acesso remoto) e se o nome/IP do destino está correto.',
          'No PowerShell, substitua example.com pelo host autorizado e teste a porta 3389.',
        ],
        'Testar a porta 3389 separa máquina desligada/rede/firewall de erro de permissão ou credencial RDP.',
        ['TcpTestSucceeded indica True na porta 3389.', 'acesso'],
        ['TcpTestSucceeded indica False ou nome não resolve.', 'rede'],
        'Test-NetConnection -ComputerName example.com -Port 3389',
      ),
      acesso: r(
        'Porta RDP acessível; falha na autenticação ou permissão',
        'Anote a mensagem exata (ex.: usuário sem permissão de logon remoto, CredSSP ou sessão bloqueada). Não peça a senha do usuário.',
        'Encaminhe ao responsável pelo servidor/estação de destino para revisar o grupo Usuários da Área de Trabalho Remota e políticas.',
      ),
      rede: r(
        'Destino inacessível na porta 3389',
        'Confirme se a máquina de destino está ligada, se a VPN está conectada e se o firewall corporativo libera RDP para essa origem.',
        'Acione redes ou o responsável pelo equipamento remoto.',
      ),
    },
  },
  {
    id: 'cofre',
    title: 'Windows pede senha repetidamente (cache)',
    description: 'Credencial antiga salva após troca de senha travando acessos.',
    keywords: 'credencial cache senha antiga cofre windows gerenciador credenciais loop',
    test: 'Reabra a pasta de rede ou aplicativo afetado e confirme funcionamento sem novos pop-ups de senha.',
    category: 2,
    icon: 'keyround',
    risk: accessRisk,
    nodes: {
      start: q(
        'O usuário alterou a senha corporativa recentemente?',
        [
          'Pergunte se houve troca de senha nos últimos dias e se o pop-up aparece em pasta mapeada, Outlook ou navegador.',
          'Interrompa confirmações repetidas com senha antiga para evitar bloqueio no Active Directory.',
        ],
        'Credenciais antigas guardadas no Gerenciador de Credenciais continuam tentando autenticar em segundo plano.',
        ['Sim, houve troca de senha recente.', 'gerenciador'],
        ['Não houve troca de senha recente.', 'outro'],
      ),
      gerenciador: r(
        'Possível credencial desatualizada no Gerenciador de Credenciais',
        'Abra o Painel de Controle › Gerenciador de Credenciais › Credenciais do Windows, localize com o titular apenas a entrada antiga do recurso afetado e atualize conforme procedimento aprovado.',
        'Se o bloqueio voltar, verifique também aplicativos no celular corporativo conectados à mesma conta.',
      ),
      outro: r(
        'Solicitação repetida sem troca recente de senha',
        'Verifique se a conta está bloqueada ou se a permissão do recurso mudou.',
        'Consulte Não consigo entrar ou Conta corporativa Microsoft (Entra ID).',
      ),
    },
  },
  {
    id: 'gpo',
    title: 'Políticas da empresa não aplicaram (GPO)',
    description: 'Mapeamentos, impressoras ou regras corporativas ausentes.',
    keywords: 'gpo diretiva grupo gpresult gpupdate mapeamento politica dominio',
    test: 'Após a aplicação autorizada e novo logon, confirme que a configuração corporativa esperada está presente.',
    category: 2,
    icon: 'shield',
    risk: 'Não altere o registro local para imitar políticas corporativas; reporte divergências à administração de domínio.',
    nodes: {
      start: q(
        'O comando gpresult /r mostra o domínio e as diretivas aplicadas ao usuário?',
        [
          'Abra Windows + R, digite cmd e tecle Enter.',
          'Execute o comando abaixo e confira se há erro de conectividade com o controlador de domínio ou políticas filtradas.',
        ],
        'O resumo do gpresult mostra quais GPOs realmente chegaram à estação e se houve falha de acesso ao domínio.',
        ['Lista as GPOs normalmente, sem erro de domínio.', 'escopo'],
        ['Indica domínio inacessível ou erro ao consultar diretivas.', 'rede'],
        'gpresult /r',
      ),
      escopo: r(
        'GPOs ativas, mas regra esperada não aparece',
        'Confira com o administrador se o usuário/computador está na Unidade Organizacional (OU) e grupo corretos.',
        'Se autorizado após conexão à rede interna, agende novo logon para aplicar políticas de usuário.',
      ),
      rede: r(
        'Estação sem alcance ao controlador de domínio',
        'Confirme rede corporativa ou VPN ativa e resolução DNS do domínio.',
        'Encaminhe o resultado do teste à equipe de Active Directory/redes.',
      ),
    },
  },
  {
    id: 'licencawin',
    title: 'Aviso “Ativar o Windows” na tela',
    description: 'Marca d’água de ativação, KMS corporativo ou licença expirada.',
    keywords: 'ativar windows licenca kms marca dagua ativacao expirada',
    test: 'Abra Configurações › Sistema › Ativação e confirme estado “Ativo” após regularização pela TI.',
    category: 2,
    icon: 'shield',
    risk: 'Nunca utilize ativadores não oficiais ou chaves obtidas na internet — isso viola compliance e introduz malware.',
    nodes: {
      start: q(
        'O equipamento ficou muito tempo fora da rede corporativa ou sem VPN?',
        [
          'Abra Windows + I › Sistema › Ativação e leia a mensagem exibida (não clique em alterar chave por conta própria).',
          'Em empresas com servidor KMS interno, notebooks que passam meses sem VPN perdem a renovação periódica da licença.',
        ],
        'Muitos avisos de ativação em notebooks corporativos se resolvem automaticamente ao retomar contato com o servidor de licenças da empresa.',
        ['Ficou longo período fora da rede interna/VPN.', 'kms'],
        ['Usa a rede interna diariamente ou acabou de ser formatado.', 'ti'],
      ),
      kms: r(
        'Renovação pendente com servidor de ativação interno',
        'Conecte à rede corporativa ou VPN autorizada e aguarde o ciclo de contato com o servidor KMS conforme orientação da TI.',
        'Se o aviso permanecer após 24 horas conectado, encaminhe o patrimônio à equipe de licenciamento.',
      ),
      ti: r(
        'Regularização de licença pela administração',
        'Anote a edição do Windows (ex.: Pro/Enterprise), patrimônio e o código de erro mostrado em Ativação.',
        'Encaminhe à equipe de gestão de ativos/licenciamento da TI.',
      ),
    },
  },
  {
    id: 'contaoutro',
    title: 'Computador bloqueado por outro usuário',
    description: 'Estação compartilhada com sessão travada de outra pessoa.',
    keywords: 'trocar usuario bloqueado sessao compartilhada outro usuario logoff',
    test: 'Confirme que o novo usuário conseguiu entrar na própria sessão sem perda de dados de terceiros.',
    category: 2,
    icon: 'keyround',
    risk: 'Desligar à força uma estação com sessão aberta de outro colega pode destruir arquivos não salvos.',
    nodes: {
      start: q(
        'O botão “Outro usuário” aparece no canto inferior esquerdo da tela de bloqueio?',
        [
          'Clique na tela de bloqueio ou pressione Espaço e procure “Outro usuário” no canto inferior esquerdo.',
          'Não force o desligamento no botão físico se houver outra pessoa logada.',
        ],
        'Quando a opção está disponível, o novo usuário pode entrar em paralelo preservando o trabalho aberto da sessão anterior.',
        ['“Outro usuário” aparece disponível.', 'trocar'],
        ['A estação só mostra o usuário atual bloqueado.', 'politica'],
      ),
      trocar: r(
        'Troca rápida de usuário disponível',
        'Peça ao novo titular para clicar em “Outro usuário” e entrar com a própria conta corporativa.',
        'Oriente a equipe a sempre fazer logoff ao encerrar o turno em estações compartilhadas.',
      ),
      politica: r(
        'Troca rápida desabilitada por política ou sessão exclusiva',
        'Contate o titular da sessão bloqueada (ou a chefia do setor) para encerrar com segurança antes de reiniciar.',
        'Caso o titular esteja indisponível, siga o protocolo formal de liberação de estação da organização.',
      ),
    },
  },
  {
    id: 'ftp',
    title: 'Falha em SFTP / FTPS ou portal de transferência',
    description: 'Erro de porta 22/990, chave, permissão ou timeout no envio.',
    keywords: 'sftp ftp ftps filezilla winscp transferencia arquivo porta 22 timeout',
    test: 'Com o titular, conecte ao servidor autorizado e valide a listagem da pasta permitida.',
    category: 1,
    icon: 'folderopen',
    risk: netRisk,
    nodes: {
      start: q(
        'O servidor de destino responde na porta configurada (ex.: 22 para SFTP)?',
        [
          'Confirme protocolo (SFTP porta 22, FTPS 990/21), endereço oficial e se exige VPN ativa.',
          'No PowerShell, substitua example.com e a porta autorizada no comando abaixo.',
        ],
        'Verificar alcance na porta separa bloqueio de firewall/VPN de erro de credencial ou pasta.',
        ['A porta responde (TcpTestSucceeded: True).', 'auth'],
        ['A porta não responde ou dá timeout.', 'bloqueio'],
        'Test-NetConnection -ComputerName example.com -Port 22',
      ),
      auth: r(
        'Servidor acessível; falha na autenticação ou permissão de pasta',
        'Anote a mensagem exata do cliente (chave rejeitada, acesso negado ou modo passivo) sem registrar senhas ou chaves privadas.',
        'Encaminhe ao responsável pelo servidor de transferência para conferir conta, chave pública e permissões.',
      ),
      bloqueio: r(
        'Porta bloqueada ou VPN necessária',
        'Confirme se o acesso exige liberação de IP de origem ou conexão via VPN corporativa.',
        'Acione redes/segurança informando host, porta e justificativa do serviço.',
      ),
    },
  },
]

export const networkAccessExamples: Record<string, [string, string]> = {
  'dns.start': [
    'Servidor:  dns-interno.local\nAddress:   10.0.0.10\n\n*** dns-interno.local não encontrou portal.empresa: Non-existent domain',
    'Neste exemplo o nome não foi resolvido: marque Não. Se retornar um IP válido abaixo de “Nome:”, marque Sim.',
  ],
  'proxy.start': [
    'HTTP 407 — Proxy Authentication Required\nou\n“Acesso bloqueado pela política corporativa (Categoria: …)”',
    'Marque Sim diante de erro 407 ou aviso explícito de filtro/proxy. Se apenas der tempo limite sem aviso de proxy, marque Não.',
  ],
  'wifisinal.start': [
    'netsh wlan show interfaces\nSSID : Corp-WiFi\nBanda : 5 GHz\nSinal : 34%',
    'Marque Sim quando o sinal estiver abaixo de 50% no ponto onde o usuário trabalha. Acima de 50% estável, marque Não.',
  ],
  'cativo.start': [
    'Wi-Fi conectado: Visitantes-Empresa (Ação necessária)',
    'Marque Sim se a rede realmente for de visitantes/portal autorizado. Se o PC corporativo deveria estar na rede interna, marque Não.',
  ],
  'macnac.start': [
    'Wi-Fi › Corp-WiFi › Propriedades\nEndereços de hardware aleatórios: [Ativado]',
    'Marque Sim se a opção de endereço aleatório estiver ativa (ou se o analisador MAC indicar “Aleatório / local”).',
  ],
  'velocidade.start': [
    'Get-NetAdapter\nEthernet   Up   100 Mbps   (esperado: 1 Gbps)',
    'Marque Sim se o LinkSpeed estiver abaixo do padrão da rede cabeada (ex.: 100 Mbps em switch Gigabit).',
  ],
  'ipv6.start': [
    'Adaptador Ethernet\nEndereço IPv6 de vínculo local . . . fe80::1a2b:3c4d\n(sem linha Endereço IPv4)',
    'Marque Sim quando aparecer apenas IPv6 sem nenhum IPv4 corporativo.',
  ],
  'roteamento.start': [
    'VPN: Conectado\nnslookup intranet.local → Servidor: roteador-casa (192.168.1.1) · Falha',
    'Neste exemplo a consulta foi para o DNS de casa em vez da empresa: marque Não.',
  ],
  'redepublica.start': [
    'Configurações › Ethernet\nTipo de perfil de rede: (•) Rede pública (recomendado)',
    'Marque Sim se o computador corporativo estiver como Rede pública em vez de Domínio/Privada.',
  ],
  'ponto.start': [
    'Patch cord atual → Cabo de rede desconectado\nPatch cord homologado → Ethernet Conectado (1 Gbps)',
    'Marque Sim se a troca do cabo restabelecer o link físico na mesma tomada.',
  ],
  'mfa.start': [
    'Usuário: “Troquei de celular ontem e baixei o Authenticator de novo, mas não aparece a conta.”',
    'Marque Sim sempre que houve troca, perda ou formatação do celular usado para MFA.',
  ],
  'hello.start': [
    'Tela de entrada: “Seu PIN não está disponível”\nLink abaixo: Opções de entrada › [Chave] Senha',
    'Marque Sim se o titular conseguir entrar clicando em Opções de entrada e usando a senha.',
  ],
  'senhaexp.start': [
    'Home office sem VPN: “A senha do usuário deve ser alterada antes de entrar.”',
    'Marque Não quando o computador estiver fora da rede interna sem VPN ativa.',
  ],
  'perfiltemp.start': [
    'Notificação: “Você entrou com um perfil temporário”\nPasta ativa: C:\\Users\\TEMP',
    'Marque Sim imediatamente e oriente o usuário a não salvar documentos novos nessa sessão.',
  ],
  'uac.start': [
    'Controle de Conta de Usuário\nEditor verificado: Microsoft / Software do catálogo oficial',
    'Marque Sim apenas para softwares reconhecidos e homologados pela empresa.',
  ],
  'entraid.start': [
    'dsregcmd /status\nAzureAdJoined : YES\nAzureAdPrt    : NO',
    'Marque Sim se o dispositivo está vinculado (YES), mas o SSO/PRT ou a conta apresenta aviso.',
  ],
  'rdp.start': [
    'Test-NetConnection -ComputerName srv01 -Port 3389\nTcpTestSucceeded : True',
    'Marque Sim quando TcpTestSucceeded retornar True. False indica rede, VPN ou firewall bloqueando.',
  ],
  'cofre.start': [
    'Outlook / Pasta de rede solicita senha a cada 2 minutos logo após troca de senha ontem.',
    'Marque Sim quando o problema começou logo após uma alteração de senha da conta.',
  ],
  'gpo.start': [
    'gpresult /r\nINFO: O usuário não tem dados RSOP / Não foi possível contatar o domínio.',
    'Marque Não quando o comando indicar falta de contato com o controlador de domínio.',
  ],
  'licencawin.start': [
    'Configurações › Ativação\n“Não podemos ativar o Windows neste dispositivo porque não foi possível conectar ao servidor de ativação da organização.”',
    'Marque Sim se o notebook passou semanas/meses fora da rede corporativa ou sem VPN.',
  ],
  'contaoutro.start': [
    'Tela de bloqueio: Maria (Conectada)\nCanto inferior esquerdo: [ Outro usuário ]',
    'Marque Sim se o botão Outro usuário aparecer disponível para login paralelo.',
  ],
  'ftp.start': [
    'Test-NetConnection -ComputerName sftp.parceiro.test -Port 22\nTcpTestSucceeded : False',
    'Marque Não quando a porta de destino não responder (TcpTestSucceeded: False).',
  ],
}
