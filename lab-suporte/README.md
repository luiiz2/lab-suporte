# Lab de Suporte

**Versão 2.0 · Desenvolvido por Luiz Artur**

Guia de atendimento presencial para técnicos que usam o celular enquanto verificam estações Windows. Reúne diagnóstico, registro de evidências, inventário e treinamento. O objetivo é reduzir consultas dispersas, orientar decisões e evitar que uma sugestão seja registrada como procedimento executado.

<img src="docs/telas/inicio.png" alt="Lista de problemas no celular" width="245"> <img src="docs/telas/diagnostico.png" alt="Guia de diagnóstico" width="245"> <img src="docs/telas/treino.png" alt="Treinamento simulado" width="245">

[Histórico](docs/telas/historico.png) · [Ferramentas](docs/telas/ferramentas.png) · [Desktop](docs/telas/desktop.png) · [Relatório de validação](docs/RELATORIO.md) · [Referências técnicas](docs/REFERENCIAS.md)

## Experimente

Para experimentar a distribuição portátil, abra **Lab-de-Suporte.html** em um navegador compatível com JavaScript. O arquivo é gerado pela compilação, acompanha o pacote de entrega e não precisa de servidor para as consultas locais. Para instalar no celular, use a publicação HTTPS descrita abaixo.

1. Em Diagnóstico, pesquise o sintoma, uma ferramenta ou um registro local. Selecione uma categoria de atendimento.
2. Selecione um ativo cadastrado ou preencha os campos autorizados. Confirme o relato. Só o relato é obrigatório.
3. Siga o guia no computador atendido, anote o resultado observado e compare com as duas respostas. Os exemplos são fictícios. O aplicativo não executa comandos nem lê o computador.
4. Se não puder testar ou o teste não se aplicar, marque a opção correspondente. A investigação é interrompida sem atribuir causa. Voltar permite corrigir o caminho. Pausar mantém um rascunho local por vez.
5. Registre a ação efetiva. Uma causa confirmada exige evidência escrita. Repita a tarefa original se for seguro. Revise o texto antes de salvar ou copiar para o sistema oficial.

| Condição no encerramento | Status |
| --- | --- |
| Funcionou no reteste | Resolvido |
| Falhou no reteste | Não resolvido |
| Ainda não houve reteste | Pendente |
| Sem resolução, com encaminhamento confirmado e equipe preenchida | Encaminhado |

O código de identificação é gerado localmente. Salvar ou marcar Encaminhado não transmite dados a outra equipe.

## Recursos

- **23 roteiros** com 73 perguntas, 93 avaliações específicas e 102 caminhos completos de Sim ou Não. Cobrem conectividade, IP, DNS, DHCP, VPN, domínio, impressão, programas, login, e-mail, pastas, inicialização, vídeo, temperatura, áudio, armazenamento, memória, drivers e atualizações.
- **Histórico** com filtros cumulativos, contagens por status, busca, edição, exclusão confirmada e exportação CSV individual ou filtrada. No Excel, importe como UTF-8 separado por ponto e vírgula. Defina patrimônio como texto para manter zeros à esquerda.
- **Ferramentas › Inventário** permite cadastrar, editar e consultar ativos por patrimônio. Use Ver chamados para abrir o histórico vinculado. A foto serve para transcrição manual e não entra no backup.
- **Treino** contém nove situações fictícias em três níveis. Você recebe justificativas e a pontuação da sessão. A simulação não gera chamados.
- **Ferramentas** reúne comandos de CMD e PowerShell, IPv4, conversão de máscara e CIDR, portas, protocolos, IPs privados, T568A e T568B, hardware, glossário e checklists de manutenção, configuração de computadores e instalação de impressoras.

## Execução a partir do código

Use Node.js 24 e npm. Na raiz que contém package.json, execute os comandos a seguir. Se o repositório incluir a pasta lab-suporte, entre nela primeiro.

```sh
npm ci
npm run dev
```

Abra a URL local exibida pelo Vite. Para verificar a distribuição, encerre o servidor de desenvolvimento e execute os comandos abaixo.

```sh
npm run lint
npm test
npm run build
npm run preview
```

A compilação cria **dist/** e **Lab-de-Suporte.html**. Para os testes de interface, use Google Chrome instalado e a porta local 4389 livre. O teste inicia e encerra o próprio servidor e gera capturas com dados de demonstração em docs/telas.

```sh
npm run test:e2e
```

A aplicação não exige chave de API nem arquivo .env. A variável opcional BROWSER_CHANNEL substitui o canal chrome nos testes Playwright. Os testes de lógica usam Vitest. O lint usa Oxlint. Consulte o relatório para ver as verificações efetivamente realizadas.

## Publicação e instalação

Para hospedagem estática, publique **o conteúdo de dist/** com index.html e sw.js na raiz do endereço HTTPS do app. Use uma origem exclusiva para dados reais. Não publique backups, CSV, arquivos pessoais ou a pasta node_modules. O aplicativo usa caminhos relativos.

Para GitHub Pages, use o código-fonte com a pasta oculta .github incluída. No GitHub, abra Settings → Pages, selecione GitHub Actions como origem e execute o fluxo Publicar no GitHub Pages ou envie uma atualização para main. O fluxo instala dependências, executa lint, testes e compilação antes de enviar dist. O teste de navegador é executado localmente. A pasta do aplicativo possui um fluxo independente para quem publicar apenas seu conteúdo. Na organização com lab-suporte como subpasta, use o fluxo da raiz do repositório.

- **iPhone** — no Safari, abra o endereço HTTPS, toque em Compartilhar e escolha Adicionar à Tela de Início. Ative Abrir como App da Web se disponível e toque em Adicionar.
- **Computador ou Android** — no Chrome ou Edge, abra o site e use a opção de instalar quando disponível.
- **Primeiro uso** — abra pelo ícone ainda conectado. Aguarde Offline disponível. Feche, desligue as conexões e reabra. Confira um roteiro e um chamado fictício antes do trabalho. Para receber atualizações, volte à rede e feche as abas antigas.

O service worker de produção prepara os recursos locais durante a instalação. Roteiros, treinamento, consultas, inventário, histórico, backup e calculadoras usam dados locais. Instalação, atualizações, consultas a serviços externos e envio ao sistema da empresa exigem conexão. Os testes de rede são executados pelo técnico na estação atendida.

## Arquitetura e pastas

O React monta a interface responsiva a partir de perguntas e destinos tipados em TypeScript. Cada resposta altera o caminho atual. Ao final, os dados declarados pelo técnico alimentam o chamado. O aplicativo usa CSS, Lucide React e fontes locais do Fontsource. Vite e Node.js geram os arquivos de distribuição.

| Caminho | Responsabilidade |
| --- | --- |
| src/App.tsx, App.css e index.css | Navegação, busca, temas e apresentação |
| src/model.ts, flows.ts e additional.ts | Tipos, decisões, trajetos originais e complementares |
| src/Session.tsx e Examples.tsx | Atendimento, exemplos, instruções e revisão |
| src/tickets.ts, storage.ts e Records.tsx | Geração, histórico, inventário, migração e recuperação |
| src/Training.tsx | Simulações e pontuação |
| src/Extras.tsx, library.ts e subnet.ts | Consultas, guia, checklists e cálculos |
| public/ | Manifesto, ícones e modelo do service worker |
| pack.mjs | Cache versionado pelo conteúdo, arquivo portátil e licenças |
| src/*.test.ts e verify.cjs | Testes automatizados e navegação no Chrome |
| docs/ | Capturas, fontes e relatório |

## Armazenamento e limitações

O localStorage fica no perfil e na origem do navegador. A versão 2 lê chamados locais antigos no mesmo endereço e os migra ao gravar. O histórico antigo preserva o texto original e permite edição textual. Arquivos movidos, perfis diferentes, Safari e aplicativo instalado podem manter dados separados. Há verificação de revisão para reduzir conflitos. Evite edição simultânea entre abas.

Em **Histórico → Backup e restauração**, baixe o JSON antes de mudar de aparelho, limpar dados ou atualizar. Restaurar exige confirmação e substitui o conjunto local, sem mesclar. O arquivo inclui chamados, inventário, rascunho e checklists. Os dados e as exportações não têm criptografia própria. Limpeza do perfil, falta de espaço ou políticas do sistema podem afetar a persistência.

Não há autenticação própria, acesso remoto, sincronização ou integração com o sistema oficial. Use somente dados autorizados. Nunca registre senhas, códigos de autenticação ou dados de pacientes. Proteja a área de transferência e os arquivos exportados. Use dados fictícios para demonstração.

## Situação e próximas etapas

| Item | Situação | Próximo passo |
| --- | --- | --- |
| Publicação no GitHub | Preparada, sem publicação externa | Criar o repositório remoto e enviar o branch main |
| GitHub Pages | Fluxo de publicação configurado | Selecionar GitHub Actions em Settings → Pages após o primeiro envio |
| Teste em iPhone físico | Pendente | Seguir o [roteiro de homologação](docs/RELATORIO.md#roteiro-de-homologação) com o app instalado |
| Validação em equipamentos reais | Pendente | Executar os roteiros em estações Windows reais |
| Validação interna dos procedimentos da empresa | Pendente | Comparar os roteiros com os procedimentos aprovados, especialmente VPN, domínio, impressoras e privilégios |
| Exemplos e cenários de treino | Contínuo | Ampliar a partir de incidentes anonimizados |
| Acessibilidade e recuperação de backup | Futura melhoria | Avaliar leitores de tela e versões anteriores de backup |
| Leitura automática de patrimônio por câmera | Futura melhoria | Definir o formato da etiqueta (código de barras, QR ou texto) |
| Banco de dados centralizado | Futura melhoria | Avaliar armazenamento transacional para volumes maiores |
| Autenticação e sincronização entre aparelhos | Futura melhoria | Depende do banco centralizado, com controle de acesso e rastreabilidade |
| Integração com o sistema de chamados | Futura melhoria | Avaliar integração autorizada com o sistema oficial |
