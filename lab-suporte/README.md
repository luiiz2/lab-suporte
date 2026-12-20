# Lab de Suporte

**Versão 5.0.1 · Desenvolvido por Luiz Artur** · [Abrir na Vercel](https://lab-suporte.vercel.app/)

Guia offline de atendimento para técnicos de suporte **N1 e N2** em estações Windows, Linux, macOS, Redes corporativas, Active Directory e Microsoft 365. Reúne diagnóstico guiado, biblioteca de procedimentos (SOPs), ferramentas de campo, inventário em memória e treinamento intensivo. O objetivo é reduzir consultas dispersas, orientar decisões técnicas e evitar que uma sugestão seja registrada como procedimento executado.

<img src="docs/telas/inicio.png" alt="Lista de problemas no celular" width="245"> <img src="docs/telas/diagnostico.png" alt="Diagnóstico direto na pergunta com guia visual" width="245"> <img src="docs/telas/procedimentos.png" alt="Biblioteca de procedimentos por especialidade" width="245">

[Solução prática](docs/telas/solucao.png) · [Ferramentas](docs/telas/ferramentas.png) · [Treino](docs/telas/treino.png) · [Desktop](docs/telas/desktop.png) · [Relatório de validação](docs/RELATORIO.md) · [Referências técnicas](docs/REFERENCIAS.md)

## Experimente

Para experimentar a distribuição portátil, abra **Lab-de-Suporte.html** em um navegador compatível com JavaScript. O arquivo é gerado pela compilação, acompanha o pacote de entrega e não precisa de servidor para consultas locais. Para instalar no celular, use a publicação HTTPS descrita abaixo.

1. Em **Diagnóstico**, escolha um dos 12 problemas comuns ou pesquise o sintoma. Abra **Filtros** para escolher categoria, nível ou plataforma.
2. Siga as instruções e compare a tela com o equipamento. Use os botões acima da imagem para trocar de referência e **Ampliar** para ver os detalhes.
3. Escolha uma resposta ou use as teclas `1` e `2`. Se faltar evidência, escolha **Não consegui verificar**. Use **Voltar** para corrigir a resposta ou **Pausar** para consultar outra aba.
4. Na solução, siga os passos autorizados e confirme o resultado com o usuário. **Entender a causa** abre a explicação. Para registrar o atendimento, gere e copie o texto do chamado.
5. Em **Procedimentos**, confira os pré-requisitos antes de começar. Marque cada etapa concluída para abrir a próxima. Toque no título para rever as instruções.

O aplicativo prioriza imagens da documentação do fabricante e recortes reais do Windows 11 em português. Na ampliação, use **Fonte oficial** ou **Documentação oficial** para conferir a origem. Os guias físicos são identificados como referências de hardware e os diagramas conceituais como ilustrações didáticas. Veja os caminhos conferidos na [revisão da v5](docs/VALIDACAO-V5.md) e na [ampliação das referências visuais](docs/VALIDACAO-IMAGENS-V5.md).

O aplicativo não inventa números de protocolo, não transmite dados externos e não mantém histórico salvo.

## Recursos

- **150 roteiros práticos (106 N1 + 44 N2)** organizados em **12 categorias** (*Rede e VPN*, *Acesso e contas*, *Impressão*, *Sistema*, *Equipamentos*, *Áudio e vídeo*, *Aplicativos*, *AD e Identidade*, *Microsoft 365*, *Infra de Redes*, *Linux* e *Avançado N2*), com **358 perguntas otimizadas** (100% com motivo estruturado, dica para iniciantes e exemplos **Normal vs. Anormal**), **504 soluções passo a passo**, **514 caminhos completos** e **111 referências visuais offline com zoom (lightbox)** — 60 capturas oficiais (Microsoft/WinSCP), 21 recortes reais do Windows 11 em português, 11 referências físicas de hardware e 19 ilustrações didáticas cobrindo todos os 150 roteiros.
- **Biblioteca de Procedimentos (42 SOPs em 7 especialidades):** runbooks completos (6 por especialidade) para *Redes e Infraestrutura*, *Active Directory e Identidade*, *Microsoft 365 e Colaboração*, *Windows Avançado (N2)*, *Hardware e Multi-fabricante*, *Linux Corporativo* e *Segurança e Operações*, com pré-requisitos, privilégios, risco, progresso em memória, validação e rollback.
- **Modo iniciante (opcional):** ativável no cabeçalho ou em **Guia**, exibe explicações simplificadas, chips interativos do glossário na própria pergunta e uma trilha de primeiros passos para técnicos iniciantes.
- **Chamado 100% opcional (sem protocolo inventado e sem histórico):** na tela de solução, o botão **Gerar texto para chamado (opcional)** abre campos livres (incluindo nº de chamado real e seleção de sistema Windows/Linux/macOS/M365/Infra) e formata em **Completo** ou **Compacto** com **Copiar texto** e **Limpar cópia**.
- **Ferramentas › Inventário** permite cadastrar, editar e iniciar **Novo atendimento** já vinculado ao equipamento durante a sessão. A foto serve só para transcrição manual e não é salva.
- **Treino intensivo** reúne **75 situações práticas exigentes** (25 por nível: Iniciante, Intermediário e Avançado) focadas em ocorrências cotidianas reais sem alternativas óbvias — com saídas de terminal e diagramas — além de **18 simulações corporativas multi-etapa** (12 N1 + 6 N2) com avaliação em Triagem, Segurança e Resolução.
- **Ferramentas (12 abas)** reúne **60 comandos** de CMD, PowerShell e Bash (Linux) com **71 guias de interpretação** (cobrindo também os 131 comandos distintos dos roteiros), calculadora IPv4 avançada, conversor CIDR, 16 portas/protocolos + 8 códigos HTTP, IPs privados + analisador de MAC, **Cabeamento e Infra** (pinagem RJ-45 T568A/T568B, categorias Cat5e/6/6A, PoE 802.3af/at/bt, Wi-Fi e modelo OSI), **Atlas Visual de Componentes Físicos** em Hardware + conversor Bytes/MB/GB/GiB, **Multi-fabricante** (10 perfis de computadores e impressoras), glossário didático (37 termos), guia de **36 códigos de erro** e checklists operacionais.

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

A hospedagem principal usa **Vercel** em origem exclusiva ([lab-suporte.vercel.app](https://lab-suporte.vercel.app/)), configurada via `vercel.json` na raiz do repositório (`installCommand`, `buildCommand`, `outputDirectory: lab-suporte/dist`, headers HTTP de segurança e `Cache-Control` dedicado para `/`, `/sw.js`, `/manifest.webmanifest` e `/assets/*`). A publicação ocorre automaticamente a cada atualização na branch `main` (ou via `npx vercel deploy --prod`). No GitHub, o workflow `.github/workflows/deploy.yml` executa a validação contínua completa (lint, testes unitários, build, conferência de [COBERTURA.md](docs/COBERTURA.md) e Playwright E2E).

- **Android (Chrome ou Edge)** — abra o endereço HTTPS, toque no menu (**⋮**) e escolha **Instalar aplicativo** ou **Adicionar à tela inicial › Instalar**.
- **iPhone / iPad (Safari)** — abra o endereço HTTPS no Safari, toque em **Compartilhar** e escolha **Adicionar à Tela de Início**. Ative **Abrir como App da Web** se disponível e toque em **Adicionar**.
- **Computador (Chrome ou Edge)** — abra o site e clique no ícone de instalação na barra de endereços ou no menu do navegador.
- **Primeiro uso e atualizações** — abra pelo ícone ainda conectado. Aguarde **Offline disponível**, feche, desligue as conexões e reabra. Quando houver nova versão, o app exibe um aviso discreto e só permite atualizar quando a sessão estiver vazia.

## Arquitetura e pastas

| Caminho | Responsabilidade |
| --- | --- |
| src/App.tsx, ErrorBoundary.tsx, App.css, Home.css e index.css | Navegação de 5 abas, diretório em problemas comuns + categorias, filtros retráteis, recuperação segura de erros, temas e modo iniciante |
| src/model.ts, flows.ts, additional.ts, catalog/ e catalogIndex.ts | 150 roteiros (N1/N2 Windows 11, Redes, Infra, AD, M365, Multi-fabricante e Linux) e índice sincronizado (`sync-catalog.mjs`) |
| src/learning/, Examples.tsx, commandGuides.ts e CommandInterpreter.tsx | Explicações didáticas (358/358), exemplos Normal vs. Anormal, Modo Iniciante e 71 guias de interpretação de comandos |
| src/Session.tsx, StepImages.tsx, StepText.tsx, VisualGuide.tsx, sessionLayout.css, stepImages.css, visuals/ e assets/ | Diagnóstico em 2 colunas, destaque de atalhos `<kbd>`, 504 soluções práticas, capturas oficiais, recortes Windows 11, referências de hardware, diagramas didáticos e chamado opcional |
| src/procedures/data.ts, Procedures.tsx e reference.css | Biblioteca com 42 procedimentos (SOPs) em 7 especialidades, etapas em acordeão com referências visuais contextuais e progresso apenas em memória |
| src/tickets.ts, storage.ts e Inventory.tsx | Busca tolerante a hifens Unicode, formatação do chamado (completo/compacto), inventário temporário e memória da sessão |
| src/Training.tsx e src/training/ | 75 situações práticas (25/25/25) com filtro por tema e explicações recolhíveis + 18 simulações corporativas multi-etapa (12 N1 + 6 N2) |
| src/Tools.tsx, Guide.tsx, library.ts, hardwareVisuals.ts, vendorMatrix.ts, subnet.ts e utils.ts | 12 ferramentas didáticas com seletor visual em Infra, Atlas de Hardware, Matriz Multi-fabricante com links oficiais e guia rápido recolhível |
| public/, pack.mjs e scripts/render-diagrams.cjs | Manifesto PWA, ícones, service worker versionado por hash, empacotamento portátil `Lab-de-Suporte.html` e gerador de diagramas didáticos |
| src/*.test.ts, src/*.test.tsx, verify.cjs e audit-catalog.mjs | 192 testes unitários/integração em 9 arquivos, auditoria do catálogo e suíte Playwright E2E |
| docs/ | Capturas, cobertura, histórico de mudanças, validações documentais (Windows 11, Apps/AD/Linux, revisão v5 e imagens), referências técnicas e relatório |

## Privacidade, sessão temporária e limitações

A aplicação mantém os dados do atendimento apenas na memória da página. Somente as preferências neutras de interface (`lab-tema` e `lab-iniciante`) podem ser salvas em `localStorage`, e o navegador guarda os recursos estáticos para uso offline.

- **Diagnóstico.** Concluir ou descartar remove o rascunho e mantém o inventário e os checklists da sessão.
- **Sessão.** Encerrar, recarregar ou sair da página limpa os dados do atendimento (incluindo progresso de procedimentos). O retorno pelo cache de navegação (`pageshow persisted`) também redefine a sessão. Não há expiração por inatividade.
- **Tela oculta.** Ocultar mantém a sessão ativa e esconde os dados da interface. Para finalizar o uso em um dispositivo compartilhado, use Encerrar sessão.
- **Limpeza de dados antigos:** ao abrir, o app remove automaticamente chaves gravadas no `localStorage` por versões anteriores (`lab-suporte-dados-v2` e `lab-suporte-chamados`).
- **Proteções do navegador:** política de segurança de conteúdo (CSP `connect-src 'self'`) bloqueia conexões externas, `referrer` é `no-referrer` e os campos usam `autocomplete="off"`.

## Auditoria do catálogo

Execute `npm run sync:catalog` após alterar metadados de roteiros e `npm run audit:catalog` em `lab-suporte` para atualizar [a cobertura de cada roteiro](docs/COBERTURA.md). A opção `-- --check` compara o relatório com o código sem alterar arquivos.

## Situação e próximas etapas

| Item | Situação | Próximo passo |
| --- | --- | --- |
| Privacidade (somente sessão em memória) | Implementado (v3.2+) | Validar comportamento de segundo plano em Android e iPhone físicos |
| Aprendizado técnico (v3.3) | Concluído | Expandir conforme dúvidas reais de onboarding N1 |
| Expansão profissional N2, AD, M365, Infra, Linux e SOPs (v4.0) | Concluído | Revisar aderência às políticas específicas de cada organização |
| Interface, imagens por etapa e revisão documental Windows 11 e aplicativos (v5.0) | Concluído e validado (build + E2E) | Homologação em equipamentos e celulares físicos |
| Teste em Android e iPhone físicos | Pendente | Seguir o [roteiro de homologação](docs/RELATORIO.md#roteiro-de-homologação) com o app instalado |
| Validação em equipamentos reais | Pendente | Executar os roteiros em estações Windows/Linux/macOS reais |
| Acessibilidade | Foco, contraste e navegação por teclado validados | Testar navegação completa com NVDA, VoiceOver e TalkBack reais |
