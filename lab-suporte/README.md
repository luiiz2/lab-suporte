# Lab de Suporte

**Versão 6.0.0 · Desenvolvido por Luiz Artur Conceição** · [Abrir na Vercel](https://lab-suporte.vercel.app/)

Guia offline de atendimento para técnicos de suporte **N1 e N2** em estações Windows, Linux, macOS, Redes corporativas, Active Directory e Microsoft 365. Reúne diagnóstico guiado, biblioteca de procedimentos (SOPs), ferramentas de campo e treinamento intensivo. O objetivo é reduzir consultas dispersas, orientar decisões técnicas e evitar que uma sugestão seja registrada como procedimento executado.

<img src="docs/telas/inicio.png" alt="Lista de problemas no celular" width="245"> <img src="docs/telas/diagnostico.png" alt="Diagnóstico direto na pergunta com guia visual" width="245"> <img src="docs/telas/procedimentos.png" alt="Biblioteca de procedimentos por especialidade" width="245">

[Solução prática](docs/telas/solucao.png) · [Ferramentas](docs/telas/ferramentas.png) · [Treino](docs/telas/treino.png) · [Desktop](docs/telas/desktop.png) · [Índice de docs](docs/README.md) · [Changelog](../CHANGELOG.md) · [Contribuindo](../CONTRIBUTING.md)

## Experimente

Para experimentar a distribuição portátil, abra **Lab-de-Suporte.html** em um navegador compatível com JavaScript. O arquivo é gerado pela compilação, acompanha o pacote de entrega e não precisa de servidor para consultas locais. Para instalar no celular, use a publicação HTTPS descrita abaixo.

1. Em **Diagnóstico**, escolha um dos 12 problemas comuns ou pesquise o sintoma. Abra **Filtros** para escolher categoria, nível ou plataforma.
2. Siga as instruções e compare a tela com o equipamento. Use os botões acima da imagem para trocar de referência e **Ampliar** para ver os detalhes.
3. Escolha uma resposta ou use as teclas `1` e `2`. Se faltar evidência, escolha **Não consegui verificar**. Use **Voltar** para corrigir a resposta ou **Pausar** para consultar outra aba.
4. Na solução, siga os passos autorizados e confirme o resultado com o usuário. **Entender a causa** abre a explicação. Para registrar o atendimento, use **Copiar resumo das verificações**.
5. Em **Procedimentos**, confira os pré-requisitos antes de começar. Marque cada etapa concluída para abrir a próxima. Toque no título para rever as instruções.

O aplicativo prioriza imagens da documentação do fabricante e recortes reais do Windows 11 em português. Na ampliação, use **Fonte oficial** ou **Documentação oficial** para conferir a origem. Os guias físicos são identificados como referências de hardware e os diagramas conceituais como ilustrações didáticas. Veja os caminhos conferidos na [revisão da v5](docs/VALIDACAO-V5.md) e na [ampliação das referências visuais](docs/VALIDACAO-IMAGENS-V5.md).

O aplicativo não inventa números de protocolo, não transmite dados externos e não mantém histórico salvo.

## Recursos

- **150 roteiros práticos (106 N1 + 44 N2)** organizados em **12 categorias** (*Rede e VPN*, *Acesso e contas*, *Impressão*, *Sistema*, *Equipamentos*, *Áudio e vídeo*, *Aplicativos*, *AD e Identidade*, *Microsoft 365*, *Infra de Redes*, *Linux* e *Avançado N2*), com **358 perguntas otimizadas** (100% com motivo estruturado, dica para iniciantes e exemplos **Normal vs. Anormal**), **504 soluções passo a passo**, **514 caminhos completos** e **121 referências visuais offline com zoom (lightbox)** — incluindo capturas oficiais (Microsoft/WinSCP), recortes reais do Windows 11 em português, referências físicas de hardware e ilustrações didáticas (`cmd-ipconfig-renew.webp`, `cmd-nslookup.webp`, diagramas e leitor de crachá) cobrindo todos os 150 roteiros.
- **Biblioteca de Procedimentos (42 SOPs em 7 especialidades — 19 N1 + 23 N2):** runbooks completos (6 por especialidade) para *Redes e Infraestrutura*, *Active Directory e Identidade*, *Microsoft 365 e Colaboração*, *Windows e Sistema*, *Hardware e Multi-fabricante*, *Linux Corporativo* e *Segurança e Operações*, com pré-requisitos, privilégios, risco contextual (`riskNote`), vínculo estrito por `commandId` nos 109 comandos, busca ranqueada por relevância e sinônimos, dicas de `<placeholders>`, resumo copiável ao concluir `N/N` etapas, progresso e acordeão preservados em memória, validação e rollback.
- **Modo iniciante (opcional):** ativável no cabeçalho ou no topo do **Guia**, filtra casos N1 com opção de expandir N2, recolhe *Redes e Avançado* em **Ferramentas**, exibe banner N2 em roteiros/procedimentos avançados, chips interativos do glossário inline (com link **Abrir Glossário completo**) em **Diagnóstico**, **Procedimentos** e **Treino**, e guias práticos retráteis de terminal.
- **Resumo copiável (sem protocolo inventado e sem histórico):** na tela de solução do **Diagnóstico** (**Copiar resumo das verificações**) e ao concluir todas as etapas de um **Procedimento** (**Copiar resumo para chamado**), copia um texto limpo sem campos `N/A`.
- **Treino intensivo** reúne **83 situações práticas** (33 Iniciante, 25 Intermediário e 25 Avançado) focadas em ocorrências cotidianas reais sem alternativas óbvias — com saídas de terminal, diagramas e progresso salvo em memória ao trocar de aba — além de **18 simulações corporativas multi-etapa** (12 N1 + 6 N2) com debriefing transparente por competência e badge `Concluída · XX%`.
- **Ferramentas (11 abas)** reúne **60 comandos** de CMD, PowerShell e Bash (Linux) com **151 guias de interpretação**, faixas de aviso antes de **Copiar**, bloqueio de cópia em host/porta inválidos (incluindo rejeição de IPv4 fora de `0–255`), calculadora IPv4 avançada (validando rede/broadcast, `/31` RFC 3021 e `/32`), conversor CIDR, 16 portas/protocolos + 8 códigos HTTP (RFC 9110), IPs privados + analisador de MAC (Unicast, Multicast e Broadcast), **Cabeamento e Infra** (pinagem RJ-45 T568A/T568B, categorias Cat5e/6/6A, PoE 802.3af/at/bt, Wi-Fi e modelo OSI), **Atlas Visual de Componentes Físicos** em Hardware + conversor Bytes/MB/GB/GiB, **Multi-fabricante** (10 perfis de computadores e impressoras), glossário didático (**47 termos**), guia de **36 códigos de erro** (com orientação `eventvwr.msc`) e checklists operacionais com **Como conferir** persistido em memória.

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

A hospedagem principal usa **Vercel** em origem exclusiva ([lab-suporte.vercel.app](https://lab-suporte.vercel.app/)), configurada via `vercel.json` na raiz do repositório (`installCommand`, `buildCommand`, `outputDirectory: lab-suporte/dist`, headers HTTP de segurança e `Cache-Control` dedicado para `/`, `/sw.js`, `/manifest.webmanifest` e `/assets/*`). A publicação ocorre automaticamente a cada atualização na branch `main` (ou via `npx vercel deploy --prod`). No GitHub, o workflow [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) executa a validação contínua completa (lint, testes unitários, auditoria de [COBERTURA.md](docs/COBERTURA.md), build e Playwright E2E) e [`.github/workflows/release.yml`](../.github/workflows/release.yml) gera automaticamente a Release portátil em tags `v*.*.*`.

- **Android (Chrome ou Edge)** — abra o endereço HTTPS, toque no menu (**⋮**) e escolha **Instalar aplicativo** ou **Adicionar à tela inicial › Instalar**.
- **iPhone / iPad (Safari)** — abra o endereço HTTPS no Safari, toque em **Compartilhar** e escolha **Adicionar à Tela de Início**. Ative **Abrir como App da Web** se disponível e toque em **Adicionar**.
- **Computador (Chrome ou Edge)** — abra o site e clique no ícone de instalação na barra de endereços ou no menu do navegador.
- **Primeiro uso e atualizações** — abra pelo ícone ainda conectado. Aguarde **Offline disponível**, feche, desligue as conexões e reabra. Quando houver nova versão, o app exibe um aviso discreto e só permite atualizar quando a sessão estiver vazia.

## Arquitetura e pastas

| Caminho | Responsabilidade |
| --- | --- |
| src/App.tsx, ErrorBoundary.tsx, App.css, Home.css e index.css | Navegação de 5 abas, diretório em problemas comuns + categorias, filtros retráteis, recuperação segura de erros, temas e modo iniciante |
| src/model.ts, flows.ts, additional.ts, catalog/ e catalogIndex.ts | 150 roteiros (N1/N2 Windows 11, Redes, Infra, AD, M365, Multi-fabricante e Linux) e índice sincronizado (`sync-catalog.mjs`) |
| src/learning/, Examples.tsx, BeginnerTermsBar.tsx, commandGuides.ts e CommandInterpreter.tsx | Explicações didáticas (358/358), exemplos Normal vs. Anormal, glossário inline reutilizável e 151 guias de interpretação de comandos |
| src/Session.tsx, StepImages.tsx, StepText.tsx, VisualGuide.tsx, sessionLayout.css, stepImages.css, visuals/ e assets/ | Diagnóstico em 2 colunas, destaque de atalhos `<kbd>`, 504 soluções práticas, capturas oficiais, recortes Windows 11, referências de hardware e ilustrações didáticas (125 imagens offline) |
| src/procedures/data.ts, src/procedures/search.ts, Procedures.tsx e reference.css | Biblioteca com 42 procedimentos (SOPs) em 7 especialidades, `commandId` estrito nos 109 comandos, busca ranqueada por peso/sinônimos, acordeão persistido em memória e conclusão `N/N` copiável |
| src/tickets.ts | Busca tolerante a acentos/hifens Unicode, estado do rascunho de diagnóstico e resumo copiável das verificações |
| src/Training.tsx, src/trainingState.ts e src/training/ | 83 situações práticas (33/25/25) com estado em memória (`isSessionDirty`), filtro por tema, atalhos `1`–`3`/`Enter` e 18 simulações corporativas multi-etapa (12 N1 + 6 N2) |
| src/Tools.tsx, Guide.tsx, library.ts, hardwareVisuals.ts, vendorMatrix.ts, subnet.ts e utils.ts | 11 ferramentas didáticas (47 termos no glossário, proteção de cópia/gateway, `eventvwr.msc`), Atlas de Hardware, Matriz Multi-fabricante com links oficiais e Guia v6.0 |
| public/, pack.mjs e scripts/render-diagrams.cjs | Manifesto PWA, ícones, service worker versionado por hash, empacotamento portátil `Lab-de-Suporte.html` e gerador de diagramas didáticos |
| src/*.test.ts, src/*.test.tsx, verify.cjs e audit-catalog.mjs | 207 testes unitários/integração em 8 arquivos (incluindo integridade estrita `commandId` nos 42 SOPs), auditoria do catálogo e suíte Playwright E2E |
| docs/ | Capturas, cobertura, histórico de mudanças, validações documentais (Windows 11, Apps/AD/Linux, revisão v5 e imagens), referências técnicas e relatório |

## Privacidade, sessão temporária e limitações

A aplicação mantém os dados do atendimento apenas na memória da página. Somente as preferências neutras de interface (`lab-tema` e `lab-iniciante`) podem ser salvas em `localStorage`, e o navegador guarda os recursos estáticos para uso offline.

- **Diagnóstico.** Concluir ou descartar remove o rascunho e mantém os checklists da sessão.
- **Sessão.** Sair da página, recarregar ou fechar a aba limpa automaticamente o diagnóstico pausado e as marcações de listas. O retorno pelo cache de navegação (`pageshow persisted`) também redefine a sessão. Não há expiração por inatividade.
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
| Interface, imagens por etapa e revisão documental Windows 11 e aplicativos (v5.0 → v5.1) | Concluído | Base consolidada para a v6.0 |
| Integridade estrita `commandId`, Ferramentas, Procedimentos, Treino e Guia (v6.0.0) | Concluído e validado (207 testes + build + E2E) | Homologação em equipamentos e celulares físicos |
| Teste em Android e iPhone físicos | Pendente | Seguir o [roteiro de homologação](docs/RELATORIO.md#roteiro-de-homologação) com o app instalado |
| Validação em equipamentos reais | Pendente | Executar os roteiros em estações Windows/Linux/macOS reais |
| Acessibilidade | Foco, contraste e navegação por teclado validados | Testar navegação completa com NVDA, VoiceOver e TalkBack reais |
