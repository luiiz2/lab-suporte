# Lab de Suporte

**Versão 3.3 · Desenvolvido por Luiz Artur**

Guia de atendimento presencial para técnicos que usam o celular enquanto verificam estações Windows. Reúne diagnóstico, registro de evidências, inventário e treinamento. O objetivo é reduzir consultas dispersas, orientar decisões e evitar que uma sugestão seja registrada como procedimento executado.

<img src="docs/telas/inicio.png" alt="Lista de problemas no celular" width="245"> <img src="docs/telas/diagnostico.png" alt="Diagnóstico direto na pergunta com guia visual" width="245"> <img src="docs/telas/solucao.png" alt="Solução prática passo a passo" width="245">

[Ferramentas](docs/telas/ferramentas.png) · [Treino](docs/telas/treino.png) · [Desktop](docs/telas/desktop.png) · [Relatório de validação](docs/RELATORIO.md) · [Referências técnicas](docs/REFERENCIAS.md)

## Experimente

Para experimentar a distribuição portátil, abra **Lab-de-Suporte.html** em um navegador compatível com JavaScript. O arquivo é gerado pela compilação, acompanha o pacote de entrega e não precisa de servidor para as consultas locais. Para instalar no celular, use a publicação HTTPS descrita abaixo.

1. Em **Diagnóstico**, pesquise o sintoma ou filtre por uma das 7 categorias e toque no problema — o roteiro já abre **direto na Pergunta 1**, sem formulário inicial obrigatório.
2. Siga o passo a passo de verificação na estação atendida. Sempre que útil, abra o **Guia ilustrativo** (toque para ampliar) ou **Ver exemplo na tela** para comparar com segurança.
3. Responda clicando nos botões diretos (ou teclas `1` e `2`). Se não puder executar a etapa ou ela não se aplicar, use os botões de pulo. **Voltar** corrige o caminho e **Pausar** guarda o diagnóstico em memória enquanto você consulta **Ferramentas**.
4. Na tela de **Solução prática**, siga o passo a passo numerado (com comandos para copiar quando aplicáveis), confirme se voltou a funcionar e, se ainda falhar, veja exatamente o que levar para o N2/Redes/Infra.
5. Só se precisar registrar no sistema oficial, clique em **Gerar texto para chamado (opcional)**: o app não inventa número de protocolo; preencha apenas o que quiser (inclusive nº de chamado real) e copie em formato **Completo** ou **Compacto**.

O aplicativo não inventa números de protocolo, não transmite dados externos e não mantém histórico salvo.

## Recursos

- **100 roteiros práticos** organizados em **7 categorias** (*Rede e VPN*, *Acesso e contas*, *Impressão*, *Sistema*, *Equipamentos*, *Áudio e vídeo* e *Aplicativos*), com **212 perguntas** (100% com motivo estruturado, dica para iniciantes e exemplos **Normal vs. Anormal**), **307 soluções passo a passo**, **319 caminhos completos** e **74 guias visuais anotados (`.webp`)** — 39 telas de referência, **14 exemplos de terminal** e **21 imagens de hardware/componentes físicos** — com zoom (lightbox).
- **Modo iniciante (opcional):** ativável no cabeçalho ou em **Guia**, exibe explicações simplificadas, chips interativos do glossário na própria pergunta e uma trilha de primeiros passos para técnicos iniciantes.
- **Chamado 100% opcional (sem protocolo inventado e sem histórico):** na tela de solução, o botão **Gerar texto para chamado (opcional)** abre campos livres (incluindo nº de chamado real se já existir) e formata em **Completo** ou **Compacto** com **Copiar texto** e **Limpar cópia**. Ao concluir, o rascunho é limpo sem salvar histórico.
- **Ferramentas › Inventário** permite cadastrar, editar e iniciar **Novo atendimento** já vinculado ao equipamento durante a sessão. A foto serve só para transcrição manual e não é salva.
- **Treino** reúne **48 situações práticas** filtráveis por tema em três níveis (Iniciante, Intermediário e Avançado), incluindo interpretação de comandos e reconhecimento de hardware, além de **12 simulações corporativas multi-etapa** com avaliação em Triagem, Segurança e Resolução. A simulação não gera chamados.
- **Ferramentas** reúne 38 comandos de CMD e PowerShell com guia completo de interpretação de saída (e construtor seguro de destino/porta), calculadora IPv4 avançada, conversor CIDR, 16 portas/protocolos + 8 códigos HTTP, IPs privados + analisador de MAC, pinagem RJ-45 visual T568A/T568B, **Atlas Visual de Componentes Físicos** em Hardware + conversor Bytes/MB/GB/GiB, glossário didático (27 termos), guia de 22 códigos de erro e 4 checklists.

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
npm run audit:catalog -- --check
npm run build
npm run preview
```

A compilação cria **dist/** e **Lab-de-Suporte.html**. Para os testes de interface, use Google Chrome instalado e a porta local 4389 livre. O teste inicia e encerra o próprio servidor e gera capturas com dados de demonstração em `test-results/telas/`. A área de transferência é simulada. Para atualizar as capturas da documentação, defina `CAPTURE_DIR=docs/telas` no ambiente de teste.

```sh
npm run test:e2e
```

A aplicação não exige chave de API nem arquivo .env. A variável opcional BROWSER_CHANNEL substitui o canal chrome nos testes Playwright. Os testes de lógica usam Vitest. O lint usa Oxlint. Consulte o relatório para ver as verificações efetivamente realizadas.

## Publicação e instalação

Para hospedagem estática, publique **o conteúdo de dist/** com index.html e sw.js na raiz do endereço HTTPS do app. Use uma origem exclusiva para dados reais. Não publique backups, CSV, arquivos pessoais ou a pasta node_modules. O aplicativo usa caminhos relativos.

Para GitHub Pages, use o código-fonte com a pasta oculta .github incluída. No GitHub, abra Settings → Pages, selecione GitHub Actions como origem e execute o fluxo Publicar no GitHub Pages ou envie uma atualização para main. O fluxo instala dependências, verifica o código e o [relatório de cobertura](docs/COBERTURA.md), compila e testa a navegação no Chromium antes de enviar dist. Em pull requests, verifica o projeto sem publicar. A pasta do aplicativo possui um fluxo independente para quem publicar apenas seu conteúdo. Na organização com lab-suporte como subpasta, use o fluxo da raiz do repositório.

- **Android (Chrome ou Edge)** — abra o endereço HTTPS, toque no menu (**⋮**) e escolha **Instalar aplicativo** ou **Adicionar à tela inicial › Instalar**.
- **iPhone / iPad (Safari)** — abra o endereço HTTPS no Safari, toque em **Compartilhar** e escolha **Adicionar à Tela de Início**. Ative **Abrir como App da Web** se disponível e toque em **Adicionar**.
- **Computador (Chrome ou Edge)** — abra o site e clique no ícone de instalação na barra de endereços ou no menu do navegador.
- **Primeiro uso e atualizações** — abra pelo ícone ainda conectado. Aguarde **Offline disponível**, feche, desligue as conexões e reabra. Quando houver nova versão, o app exibe um aviso discreto e só permite atualizar quando a sessão estiver vazia.

O service worker de produção prepara apenas os arquivos do aplicativo durante a instalação. Roteiros, treinamento, consultas, inventário temporário e calculadoras funcionam sem conexão. Nenhum dado de atendimento é gravado em disco nem enviado pela rede. Instalação, atualizações, consultas a serviços externos e envio ao sistema da empresa exigem conexão. Os testes de rede são executados pelo técnico na estação atendida.

## Arquitetura e pastas

O React monta a interface responsiva a partir de perguntas e destinos tipados em TypeScript. Cada resposta altera o caminho atual. Ao final, os dados declarados pelo técnico alimentam o chamado. O aplicativo usa CSS, Lucide React e fontes locais do Fontsource. Vite e Node.js geram os arquivos de distribuição.

| Caminho | Responsabilidade |
| --- | --- |
| src/App.tsx, ErrorBoundary.tsx, App.css e index.css | Navegação, filtro sobre textos pré-normalizados, recuperação segura de erros, temas e apresentação |
| src/model.ts, flows.ts, additional.ts e catalog/ | Tipos, cálculo de profundidade com memoização, 100 trajetos em módulos por domínio e índices pré-normalizados |
| src/Session.tsx, VisualGuide.tsx, Examples.tsx e assets/visuals/ | Diagnóstico direto na Pergunta 1, 307 soluções práticas, 64 guias visuais WebP com zoom (14 de terminal e 11 de hardware), 149 exemplos e chamado opcional |
| src/tickets.ts, storage.ts e Inventory.tsx | Formatação do chamado (completo/compacto), inventário temporário e memória da sessão |
| src/Training.tsx | 18 simulações em 3 níveis, pontuação e revisão final |
| src/Tools.tsx, Guide.tsx, library.ts, subnet.ts e utils.ts | 11 ferramentas didáticas, códigos de erro/HTTP, MAC, comandos sanitizados e guia Android/iOS |
| public/ | Manifesto, ícones e modelo do service worker |
| pack.mjs | Cache versionado pelo conteúdo, arquivo portátil e licenças |
| src/*.test.ts, src/*.test.tsx e verify.cjs | Testes automatizados e navegação no Chrome |
| docs/ | Capturas, fontes e relatório |

## Privacidade, sessão temporária e limitações

A aplicação mantém os dados do atendimento na memória da página. O tema pode ser salvo em localStorage e o navegador guarda os recursos estáticos para uso offline.

- **Diagnóstico.** Concluir ou descartar remove o rascunho e mantém o inventário e os checklists da sessão.
- **Sessão.** Encerrar, recarregar ou sair da página limpa os dados do atendimento. O retorno pelo cache de navegação também redefine a sessão. A aplicação não inicia contagem regressiva ao trocar de aba.
- **Tela oculta.** Ocultar mantém a sessão ativa e esconde os dados da interface. Para finalizar o uso em um dispositivo compartilhado, use Encerrar sessão.
- **Limpeza de dados antigos:** ao abrir, o app remove automaticamente chaves gravadas no `localStorage` por versões anteriores (`lab-suporte-dados-v2` e `lab-suporte-chamados`). Apenas a preferência de tema (`lab-tema`) é mantida.
- **Área de transferência.** Limpar cópia substitui o conteúdo atual. O histórico do sistema operacional é independente. Não há exportação CSV ou backup JSON.
- **Proteções do navegador:** política de segurança de conteúdo (CSP) bloqueia conexões externas, `referrer` é `no-referrer` e os campos usam `autocomplete="off"` para evitar gravação no preenchimento automático.

Não há banco de dados, autenticação, acesso remoto, sincronização ou integração com o sistema oficial. Use somente dados autorizados. Nunca registre senhas, códigos de autenticação ou dados de pacientes. Proteja a área de transferência após colar o chamado no sistema oficial. Use dados fictícios para demonstração.

## Auditoria do catálogo

Execute `npm run audit:catalog` em lab-suporte para atualizar [a cobertura de cada roteiro](docs/COBERTURA.md). A opção `-- --check` compara o relatório com o código sem alterar arquivos. As verificações apontam etapas inacessíveis e referências divergentes. A revisão de um procedimento na estação continua a cargo do responsável técnico.

## Situação e próximas etapas

| Item | Situação | Próximo passo |
| --- | --- | --- |
| Privacidade (somente sessão em memória) | Implementado (v3.2) | Validar o comportamento de segundo plano em Android e iPhone físicos |
| Publicação no GitHub | Concluída | Repositório em https://github.com/luiiz2/lab-suporte |
| GitHub Pages | [Aplicação publicada](https://luiiz2.github.io/lab-suporte/) | Conferir a versão na aba Guia após o deploy da main |
| Teste em Android e iPhone físicos | Pendente | Seguir o [roteiro de homologação](docs/RELATORIO.md#roteiro-de-homologação) com o app instalado |
| Validação em equipamentos reais | Pendente | Executar os roteiros em estações Windows reais |
| Validação interna dos procedimentos da empresa | Pendente | Comparar os roteiros com os procedimentos aprovados, especialmente VPN, domínio, BitLocker, impressoras e privilégios |
| Exemplos, soluções e guias visuais | Ampliado (64 guias visuais, 149 exemplos, 307 soluções e 18 casos) | Expandir conforme novos incidentes anonimizados |
| Acessibilidade | Melhorias de foco, contraste e navegação por teclado | Testar navegação completa com NVDA e VoiceOver reais |
| Leitura automática de patrimônio por câmera | Futura melhoria | Definir o formato da etiqueta (código de barras, QR ou texto) |
| Integração com o sistema de chamados | Futura melhoria | Avaliar integração autorizada com o sistema oficial, sem persistência no aparelho |
