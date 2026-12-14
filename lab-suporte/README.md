# Lab de Suporte

**Versão 2.3 · Desenvolvido por Luiz Artur**

Guia de atendimento presencial para técnicos que usam o celular enquanto verificam estações Windows. Reúne diagnóstico, registro de evidências, inventário e treinamento. O objetivo é reduzir consultas dispersas, orientar decisões e evitar que uma sugestão seja registrada como procedimento executado.

<img src="docs/telas/inicio.png" alt="Lista de problemas no celular" width="245"> <img src="docs/telas/diagnostico.png" alt="Guia de diagnóstico" width="245"> <img src="docs/telas/treino.png" alt="Treinamento simulado" width="245">

[Histórico](docs/telas/historico.png) · [Ferramentas](docs/telas/ferramentas.png) · [Desktop](docs/telas/desktop.png) · [Relatório de validação](docs/RELATORIO.md) · [Referências técnicas](docs/REFERENCIAS.md)

## Experimente

Para experimentar a distribuição portátil, abra **Lab-de-Suporte.html** em um navegador compatível com JavaScript. O arquivo é gerado pela compilação, acompanha o pacote de entrega e não precisa de servidor para as consultas locais. Para instalar no celular, use a publicação HTTPS descrita abaixo.

1. Em Diagnóstico, pesquise o sintoma, uma ferramenta ou um registro da sessão. Selecione uma categoria de atendimento.
2. Selecione um ativo cadastrado na sessão ou preencha os campos autorizados. Confirme o relato. Só o relato é obrigatório.
3. Siga o guia no computador atendido, anote o resultado observado e compare com as duas respostas. Os exemplos são fictícios. O aplicativo não executa comandos nem lê o computador.
4. Se não puder testar ou o teste não se aplicar, marque a opção correspondente. A investigação é interrompida sem atribuir causa. Voltar permite corrigir o caminho. Pausar mantém um rascunho em memória enquanto a sessão estiver aberta.
5. Registre a ação efetiva. Uma causa confirmada exige evidência escrita. Repita a tarefa original se for seguro. Revise o texto e copie para o sistema oficial antes de encerrar a sessão.

| Condição no encerramento | Status |
| --- | --- |
| Funcionou no reteste | Resolvido |
| Falhou no reteste | Não resolvido |
| Ainda não houve reteste | Pendente |
| Sem resolução, com encaminhamento confirmado e equipe preenchida | Encaminhado |

O código de identificação é gerado localmente. Salvar ou marcar Encaminhado não transmite dados a outra equipe.

## Recursos

- **29 roteiros** com 89 perguntas, 114 avaliações específicas, 125 caminhos completos de Sim ou Não e 60 exemplos práticos cobrindo todos os roteiros. Cobrem conectividade, IP, DNS, DHCP, VPN, domínio, impressão local e compartilhada, programas, login, e-mail, pastas, inicialização, vídeo, temperatura, áudio, armazenamento, memória, drivers, atualizações, BitLocker, OneDrive/nuvem, certificado digital/HTTPS, reuniões (Teams/Zoom/Meet), Bluetooth e dock station/múltiplos monitores.
- **Histórico da sessão** com filtros cumulativos (status, prioridade, categoria, equipamento e período), indicadores clicáveis por status, busca, edição, alternância de formato Completo/Compacto, resumo de passagem de turno (**Copiar resumo**), limpeza da área de transferência e exclusão confirmada. Nenhum arquivo é exportado e tudo é apagado ao encerrar a sessão.
- **Ferramentas › Inventário** permite cadastrar, editar, iniciar **Novo atendimento** já vinculado ao equipamento e consultar chamados por patrimônio durante a sessão. A foto serve só para transcrição manual e não é salva.
- **Treino** contém 18 situações corporativas fictícias em três níveis (Iniciante, Intermediário e Avançado), com justificativas, revisão completa ao final e registro da melhor marca na sessão. A simulação não gera chamados.
- **Ferramentas** reúne explicações simplificadas em todas as abas: 27 comandos de CMD e PowerShell (com filtro e construtor seguro de destino/porta), calculadora IPv4 avançada com explicação de cada campo e comparador de gateway, conversor CIDR com cálculo de hosts, 16 portas/protocolos + 8 códigos HTTP (401/403/407/500/502/503/504), IPs privados + endereços especiais IPv4/IPv6 + analisador de endereço MAC (incluindo detecção de MAC aleatório), pinagem RJ-45 visual T568A/T568B, hardware com conversor Bytes/MB/GB/GiB, glossário didático (27 termos), guia de 22 códigos de erro com link direto ao roteiro e 4 checklists (manutenção, configuração, troca/migração de computador e instalação de impressoras).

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

- **Android (Chrome ou Edge)** — abra o endereço HTTPS, toque no menu (**⋮**) e escolha **Instalar aplicativo** ou **Adicionar à tela inicial › Instalar**.
- **iPhone / iPad (Safari)** — abra o endereço HTTPS no Safari, toque em **Compartilhar** e escolha **Adicionar à Tela de Início**. Ative **Abrir como App da Web** se disponível e toque em **Adicionar**.
- **Computador (Chrome ou Edge)** — abra o site e clique no ícone de instalação na barra de endereços ou no menu do navegador.
- **Primeiro uso e atualizações** — abra pelo ícone ainda conectado. Aguarde **Offline disponível**, feche, desligue as conexões e reabra. Quando houver nova versão, o app exibe um aviso discreto e só permite atualizar quando a sessão estiver vazia.

O service worker de produção prepara apenas os arquivos do aplicativo durante a instalação. Roteiros, treinamento, consultas, inventário da sessão, histórico da sessão e calculadoras funcionam sem conexão. Nenhum dado de atendimento é gravado em disco nem enviado pela rede. Instalação, atualizações, consultas a serviços externos e envio ao sistema da empresa exigem conexão. Os testes de rede são executados pelo técnico na estação atendida.

## Arquitetura e pastas

O React monta a interface responsiva a partir de perguntas e destinos tipados em TypeScript. Cada resposta altera o caminho atual. Ao final, os dados declarados pelo técnico alimentam o chamado. O aplicativo usa CSS, Lucide React e fontes locais do Fontsource. Vite e Node.js geram os arquivos de distribuição.

| Caminho | Responsabilidade |
| --- | --- |
| src/App.tsx, ErrorBoundary.tsx, App.css e index.css | Navegação, busca O(1), recuperação segura de erros, temas e apresentação |
| src/model.ts, flows.ts e additional.ts | Tipos, decisões com depth() O(1), 29 trajetos e índices pré-normalizados |
| src/Session.tsx, Examples.tsx e examplesData.ts | Atendimento, 60 exemplos práticos, cronômetro, atalhos 1/2, prioridade e revisão |
| src/tickets.ts, storage.ts e Records.tsx | Geração (completo/compacto), histórico, resumo de turno, inventário e memória |
| src/Training.tsx | 18 simulações em 3 níveis, pontuação e revisão final |
| src/Tools.tsx, Guide.tsx, library.ts, subnet.ts e utils.ts | 11 ferramentas didáticas, códigos de erro/HTTP, MAC, comandos sanitizados e guia Android/iOS |
| public/ | Manifesto, ícones e modelo do service worker |
| pack.mjs | Cache versionado pelo conteúdo, arquivo portátil e licenças |
| src/*.test.ts e verify.cjs | Testes automatizados e navegação no Chrome |
| docs/ | Capturas, fontes e relatório |

## Privacidade, sessão temporária e limitações

Por segurança e responsabilidade sobre os dados atendidos, **nenhuma informação de chamado, inventário, rascunho ou checklist é gravada no aparelho nem enviada pela rede**:

- **Apenas em memória:** tudo existe somente na memória da aba aberta e some ao fechar ou recarregar a página. No iPhone, se o sistema suspender o aplicativo em segundo plano por muito tempo, os dados da sessão podem ser descartados.
- **Limpeza automática por inatividade:** uma barra discreta indica os dados em memória e o tempo restante; após **15 minutos** sem interação, a sessão é encerrada e todos os dados são apagados.
- **Encerramento manual e tela oculta:** o botão **Encerrar sessão** no cabeçalho limpa tudo imediatamente; o botão **Ocultar** na barra de sessão cobre a interface e oculta o título da aba temporariamente sem encerrar o atendimento em curso. Após copiar um chamado ou resumo, **Limpar cópia** apaga o texto da área de transferência.
- **Limpeza de dados antigos:** ao abrir, o app remove automaticamente chaves gravadas no `localStorage` por versões anteriores (`lab-suporte-dados-v2` e `lab-suporte-chamados`). Apenas a preferência de tema (`lab-tema`) é mantida.
- **Sem arquivos exportados:** exportações CSV e backup JSON foram removidas para evitar arquivos residuais no aparelho. O único registro que sai do app é o texto copiado pelo técnico para o sistema oficial.
- **Proteções do navegador:** política de segurança de conteúdo (CSP) bloqueia conexões externas, `referrer` é `no-referrer` e os campos usam `autocomplete="off"` para evitar gravação no preenchimento automático.

Não há banco de dados, autenticação, acesso remoto, sincronização ou integração com o sistema oficial. Use somente dados autorizados. Nunca registre senhas, códigos de autenticação ou dados de pacientes. Proteja a área de transferência após colar o chamado no sistema oficial. Use dados fictícios para demonstração.

## Situação e próximas etapas

| Item | Situação | Próximo passo |
| --- | --- | --- |
| Privacidade (somente sessão em memória) | Implementado (v2.3) | Validar o comportamento de segundo plano em Android e iPhone físicos |
| Publicação no GitHub | Concluída | Repositório em https://github.com/luiiz2/lab-suporte |
| GitHub Pages | Publicado | App ativo em https://luiiz2.github.io/lab-suporte/ (atualização automática no push para `main`) |
| Teste em Android e iPhone físicos | Pendente | Seguir o [roteiro de homologação](docs/RELATORIO.md#roteiro-de-homologação) com o app instalado |
| Validação em equipamentos reais | Pendente | Executar os roteiros em estações Windows reais |
| Validação interna dos procedimentos da empresa | Pendente | Comparar os roteiros com os procedimentos aprovados, especialmente VPN, domínio, BitLocker, impressoras e privilégios |
| Exemplos e cenários de treino | Ampliado (57 exemplos e 15 casos) | Expandir conforme novos incidentes anonimizados |
| Acessibilidade | Melhorias WCAG AA aplicadas | Testar navegação completa com NVDA e VoiceOver reais |
| Leitura automática de patrimônio por câmera | Futura melhoria | Definir o formato da etiqueta (código de barras, QR ou texto) |
| Integração com o sistema de chamados | Futura melhoria | Avaliar integração autorizada com o sistema oficial, sem persistência no aparelho |
