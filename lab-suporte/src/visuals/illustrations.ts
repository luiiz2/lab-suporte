// Dados fictícios e estáticos. As linhas de terminal não são executadas.
type Example = [title: string, ...lines: string[]]
const illustrations: Record<string, Example> = {
  'email.cliente': ['Outlook · Pastas', 'Caixa de Entrada        3', 'Itens Enviados', 'Status: Trabalhando Offline'],
  'sistema.coletiva': ['Falha no mesmo sistema', 'PC 01  →  HTTP 503  às 09:10', 'PC 02  →  HTTP 503  às 09:11', 'Informe o impacto e o horário'],
  'sistema.browser': ['Ctrl + Shift + Del', '☑  Cookies e dados do site', '☑  Imagens e arquivos em cache', '☐  Senhas'],
  'certificado.site': ['Certificado do site', 'Nome: portal.exemplo.test', 'Validade: expirada', 'Não avance pelo alerta'],
  'hello.conta': ['Opções de entrada', 'PIN       →  Falhou', 'Senha     →  Falhou', 'Evite novas tentativas'],
  'licencawin.ti': ['Registro para a TI', 'Ativo: PC-01', 'Edição: Windows 11 Pro', 'Ativação: inativa', 'Não inclua a chave do produto'],
  'menupesq.teclado': ['Tecla Windows', 'Win Lock  →  Tecla bloqueada', 'Ctrl + Esc  →  Menu Iniciar', 'Compare com outro teclado'],
  'ruido.eletrico': ['Risco elétrico', 'Fumaça ou cheiro de queimado', 'Pare o atendimento técnico', 'Não religue o equipamento'],
  'navegador.cache': ['Teste no mesmo site', 'Janela normal    →  Falha', 'Janela privada   →  Abre', 'Confira os dados do site e extensões'],
  'navegador.desempenho': ['Gerenciador de tarefas', 'Processo         CPU    Memória', 'Navegador        68%    3,2 GB', 'Editor            1%    120 MB'],
  'outlook_novo_classico.novo_outlook_compat': ['Qual Outlook está aberto?', 'Novo       →  Configurações', 'Clássico   →  Arquivo › Opções', 'Confira se o recurso é compatível'],
  'teams_corporativo.portas_udp_midia': ['Chamada no Teams', 'Estação  →  VPN  →  Rede externa', 'Sinalização      Conectada', 'Mídia UDP        Sem resposta', 'Informe a rota à equipe de Redes'],
  'diagnostico_fabricante.diag_uefi': ['Diagnóstico do fabricante', 'Memória          Aprovado', 'Armazenamento    Falhou', 'Código           TESTE-001'],
  'diagnostico_fabricante.falha_hardware_garantia': ['Registro para garantia', 'Modelo e número de série', 'Componente com falha', 'Código de erro e validação', 'Preserve os lacres'],
  'n2_winre_boot.ponto_restauracao': ['WinRE · Opções avançadas', 'Restauração do Sistema', '  →  Verificar pontos disponíveis', 'Configurações de Inicialização', '  →  Modo de Segurança'],
  'n2_handoff_n3.completar_escopo': ['Chamado para N3', 'Impacto     8 estações do setor', 'Ambiente    Windows 11 · App 3.2', 'Reprodução  Abrir › Exportar', 'Resultado   Erro às 14:30'],
  'rede.dhcp': ['Renovação DHCP', '> ipconfig /renew "Ethernet"', 'Adaptador Ethernet Ethernet:', 'Endereço IPv4    : 192.168.1.20', 'Gateway Padrão   : 192.168.1.1'],
  'mfa.redefinir': ['Troca de celular', 'Aparelho antigo indisponível', 'Identidade confirmada pela TI', 'Novo método cadastrado'],
  'senhaexp.troca': ['Alterar senha no Windows', 'Ctrl + Alt + Delete', 'Alterar uma senha', 'O titular informa as senhas'],
  'defender.incidente': ['Alerta de segurança', 'Ameaça detectada', 'Ação necessária', 'Acionar Segurança'],
  'defender.falso': ['Histórico de proteção', 'Item bloqueado', 'Registrar horário e aplicativo', 'Análise pela equipe de segurança'],
  'notificacao.ajustar': ['Windows 11', 'Sistema  ›  Notificações', 'Não incomodar              Ativado', 'Aplicativos  ›  Teams'],
  'area_transf.local': ['Teste de cópia local', 'Bloco de Notas     Texto de teste', 'Ctrl + C     →     Ctrl + V', 'Nova janela        Texto de teste'],
  'officeativ.aviso': ['Office  ›  Conta', 'Informações do produto', 'Ativação necessária', 'Entrar com a conta corporativa'],
  'officeativ.licenca': ['Tipos de licença', 'Plano web     →     Navegador', 'Plano desktop →     Aplicativos', 'Conferir atribuição com a TI'],
  'officeativ.entrar': ['Conta conectada', 'Atual      Pessoal', 'Esperada   Corporativa', 'Conferir domínio da organização'],
  'pdf.selo': ['Assinatura do PDF', 'Painel de assinaturas', 'Propriedades da assinatura', 'Certificado do assinante'],
  'assinatura.versao': ['Onde procurar a assinatura', 'Clássico   Arquivo › Opções', '           Email › Assinaturas', 'Novo       Configurações › Contas'],
  'assinatura.config': ['Assinaturas de email', 'Conta                Trabalho', 'Novas mensagens      Padrão', 'Respostas            Nenhuma'],
  'zip.errozip': ['Caminho do arquivo', 'Downloads › Pasta › … › Projeto', '             ↓', 'Pasta curta › Projeto'],
  'zip.formato': ['Tipo de arquivo', 'Relatório.zip      ZIP', 'Planilhas.7z       7-Zip', 'Documentos.rar     RAR'],
  'mac_corporativo.smb_impressao': ['Recursos no Mac', 'Pasta  ›  Finder  ›  ⌘ K', 'Impressora  ›  Ajustes do Sistema', '               Impressoras e Scanners'],
  'mac_corporativo.corrigir_smb_mac': ['Conectar ao servidor', 'Finder  ›  Ir  ›  Conectar', 'smb://servidor/setor', 'Usuário registrado'],
  'mac_corporativo.filevault_ou_wifi': ['Momento da falha', 'Antes da sessão     FileVault', '         ↓', 'Após o login        Rede Wi-Fi'],
  'mac_corporativo.recuperar_filevault': ['Recuperação do FileVault', 'Identificar o Mac', 'Validar titular com a equipe de TI', 'Recuperação pelo canal oficial'],
  'linux_permissoes.start': ['Permissões', '$ ls -l rotina.sh', '-rw-r----- 1 ana ti 128 dez 1 09:00 rotina.sh', ' rw-   r--   ---'],
  'linux_permissoes.dono_grupo': ['Identidade e grupo', '$ id -un', 'ana', '$ id -Gn', 'ana ti suporte'],
  'linux_permissoes.bit_execucao': ['Execução de arquivo', '$ stat -c %A rotina.sh', '-rw-r-----', '   ↑', '   Sem x para o proprietário'],
  'linux_permissoes.sudo_restrito': ['Autorização', '$ sudo -l', 'Sorry, user ana may not run sudo', 'on suporte01.'],
  'linux_permissoes.ajuste_minimo': ['Bits de permissão', '$ stat -c %A rotina.sh', '-rwxr-x---', ' rwx  r-x  ---', ' dono grupo outros'],
  'linux_permissoes.acl_selinux': ['ACL de arquivo', '$ getfacl dados.txt', 'user::rw-', 'user:ana:r--', 'mask::r--'],
  'linux_permissoes.dono_externo': ['Proprietário e grupo', '$ stat -c "%U %G" dados.txt', 'ana financeiro', '$ whoami', 'luiz'],
  'linux_desempenho.cpu_alto': ['Carga da CPU', '$ ps -eo pid,comm,%cpu --sort=-%cpu', '  PID COMMAND            %CPU', ' 5281 navegador          97.5', ' 3240 editor              1.2'],
  'linux_desempenho.memoria': ['Memória disponível', '$ free -m', '       total  used  free  shared  buff/cache  available', 'Mem:    8000  7600   120      40         280        195', 'Swap:   2048  1800   248'],
  'linux_desempenho.ram_alta': ['Consumo por processo', '$ ps -eo pid,comm,%mem --sort=-%mem', '  PID COMMAND            %MEM', ' 4702 navegador          68.2', ' 9145 editor              9.3'],
  'linux_servicos.unidade': ['Log da unidade', '$ journalctl -u exemplo.service', 'exemplo: invalid configuration', 'exemplo.service: Failed with result', "‘exit-code’."],
  'linux_servicos.config_recurso': ['Falha de configuração', '$ systemctl status exemplo', 'Active: failed (Result: exit-code)', 'exemplo: config file not found'],
  'linux_servicos.boot_critico': ['Falha no início do sistema', '$ systemctl --failed', 'UNIT        LOAD   ACTIVE SUB', 'data.mount  loaded failed failed'],
  'linux_servicos.servico_especifico': ['Estado atual', '$ systemctl is-active exemplo', 'active', '$ systemctl is-enabled exemplo', 'enabled'],
  'linux_servicos.inativo_desabilitado': ['Serviço parado', '$ systemctl is-active exemplo', 'inactive', '$ systemctl is-enabled exemplo', 'disabled'],
  'linux_pacotes.sem_espaco_pkg': ['Espaço para pacotes', '$ df -h /var', 'Filesystem  Size Used Avail Use% Mounted on', '/dev/sda3    10G  10G     0 100% /var'],
  'linux_disco.inodes_cheios': ['Inodes esgotados', '$ df -i /var', 'Filesystem Inodes IUsed IFree IUse% Mounted on', '/dev/sda3   65536 65536     0  100% /var'],
  'linux_disco.espaco_cheio': ['Partição cheia', '$ df -h /', 'Filesystem  Size Used Avail Use% Mounted on', '/dev/sda2    40G  40G     0 100% /'],
  'linux_impressao.fila': ['Fila do CUPS', '$ lpstat -p -d', 'printer setor is idle. enabled since ...', 'system default destination: setor'],
  'linux_ssh_desktop.ssh_diag': ['Conexão SSH', '$ ssh -v servidor', 'debug1: Connection established.', 'debug1: identity file ...'],
  'linux_ssh_desktop.ssh_rede_porta': ['Tempo esgotado', '$ ssh -v servidor', 'ssh: connect to host servidor port 22:', 'Connection timed out'],
  'linux_rede.app_proxy': ['Caminho da aplicação', 'Estação Linux', 'Proxy ou firewall', 'Aplicação de destino'],
  'linux_pacotes.rede_proxy_repo': ['Acesso ao repositório', 'Gerenciador de pacotes', 'DNS  ›  Proxy  ›  HTTPS', 'Repositório autorizado'],
  'email.cota': ['Armazenamento da caixa', 'Uso                     49,9 GB', 'Limite                  50,0 GB', 'Espaço restante          0,1 GB'],
  'excel.safe': ['Executar', 'Windows + R', 'Abrir    excel /safe', 'Enter    Excel em modo seguro'],
  'excel.protegido': ['Documento do Excel', 'Exibição Protegida', 'Origem do arquivo desconhecida', 'Manter conteúdo bloqueado'],
  'excel.suplemento': ['Suplementos do Excel', 'Arquivo  ›  Opções', 'Suplementos', 'Gerenciar  ›  Suplementos COM'],
  'caixa_compartilhada.automap': ['Pastas no Outlook', '▾ Minha conta', '     Caixa de Entrada', '▾ Atendimento', '     Caixa de Entrada'],
  'caixa_compartilhada.permissao_web': ['Outlook na Web', 'Menu do perfil', 'Abrir outra caixa de correio', 'atendimento@example.com'],
  'caixa_compartilhada.permissao_ausente': ['Permissões do Exchange', 'Full Access       Abrir a caixa', 'Send As           Enviar como', 'Send on Behalf    Enviar em nome'],
  'entraid.conta': ['Estado do SSO', '> dsregcmd /status', 'SSO State', '  AzureAdPrt : NO'],
  'entra_hibrido.prt_estado': ['Sessão corporativa', '> dsregcmd /status', 'Device State   AzureAdJoined : YES', 'SSO State         AzureAdPrt : NO'],
  'bitlocker.id': ['Recuperação do BitLocker', 'ID da chave     ABCD1234…', 'Chave           ••••••-••••••-…', 'Informe apenas o ID à TI'],
  'impressora.fila': ['Fila de impressão', '01   Relatório.pdf       Erro', '02   Pedido.pdf          Na fila', '03   Etiqueta.pdf        Na fila'],
  'login.permissao': ['Acesso à aplicação', 'Login             Concluído', 'Tela inicial      Disponível', 'Módulo            Acesso negado'],
  'uac.recusar': ['Aplicativo não homologado', 'Origem não confirmada', 'Cancelar instalação', 'Encaminhar solicitação à TI'],
  'certificado_adcs.cadeia_aplicacao': ['Caminho de certificação', 'Autoridade raiz', '   └─ Autoridade intermediária', '       └─ Certificado do serviço'],
}

export function illustration(flowId: string, nodeId: string) {
  const example = illustrations[flowId + '.' + nodeId]
  if (!example) return
  const [title, ...lines] = example
  const terminal = /^[>$]/.test(lines[0])
  const size = Math.min(29, Math.floor(1100 / Math.max(...lines.map(l => l.length))))
  const rows = lines.map((line, i) => {
    const y = 90 + i * 64
    const color = terminal ? (/^[>$]/.test(line) ? '#86e5cb' : '#fff') : '#19354c'
    const field = terminal ? '' : `<rect x="24" y="${y}" width="720" height="56" fill="#fff" rx="6"/><rect x="24" y="${y}" width="6" height="56" fill="#2876b5"/>`
    return `${field}<text x="42" y="${y+37}" font-size="${size}" fill="${color}" xml:space="preserve">${line}</text>`
  }).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="432" font-family="monospace">
    <rect width="768" height="432" fill="${terminal ? '#14212e' : '#ebf2f8'}"/>
    <rect width="768" height="70" fill="#214866"/>
    <text x="32" y="46" font-family="sans-serif" font-size="30" fill="white">${title}</text>
    <text x="729" y="44" text-anchor="end" font-size="21" fill="#b3dbfa">EXEMPLO</text>
    ${rows}</svg>`
  return {
    title, alt: [title, ...lines].join('. '),
    caption: flowId === 'rede' ? 'Confirme DHCP ativo e um canal alternativo ou atendimento presencial. Use o nome real do adaptador.' : 'Exemplo ilustrativo. Os nomes e valores podem variar.',
    src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg),
    points: [],
  }
}
