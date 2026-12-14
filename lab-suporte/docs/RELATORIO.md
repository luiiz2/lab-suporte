# Relatório de validação · Lab de Suporte 3.1

14 de dezembro de 2026 · Ambiente Windows, Node.js 24, Chrome com Playwright e publicação verificada no GitHub Pages.

## Evolução e mudanças verificadas (v3.1)

| Área | Entrega verificada |
| --- | --- |
| Fluxo direto ao diagnóstico | Ao clicar em qualquer um dos **100 problemas**, o app abre direto na **Pergunta 1** (sem formulário inicial obrigatório) e vai direto para **2/2 · Solução prática**. Sem geração de códigos inventados (`LS-...`); o texto para chamado é **100% opcional** via botão dedicado na tela de solução. |
| 307 soluções práticas acionáveis | Todos os **100 roteiros** reescritos em português direto e natural (**212 perguntas** sem ambiguidade, com botões rotulados quando há escolha A/B; **307 soluções** com causa simples, passo a passo numerado real no Windows 10/11, comando pronto para copiar, confirmação de reteste e critério de escalonamento; **319 caminhos completos** e **438 saídas parciais**). |
| 50 guias visuais anotados (`.webp`) | Biblioteca com **50 imagens anotadas** em 960×540 WebP (12 fotos/telas fotorealistas + 38 telas Windows 11, Office/Teams, Navegador e Terminal escuro), com **toque para ampliar (lightbox)** e legenda numerada acessível — **50/50** vinculadas nos 100 roteiros e Ferramentas, **50/50** embutidas em `Lab-de-Suporte.html` (3,48 MB) e **50/50** em cache offline no `sw.js`. |
| Exemplos reais sem fallback robótico | **149 exemplos práticos reais** de tela/terminal/erro (`baseExamples`, `additionalExamples` e `catalog/*.ts`), eliminando definitivamente o fallback genérico em `Examples.tsx`. |
| Privacidade sem persistência e sem histórico | Sem aba de histórico; armazenamento estritamente em memória (RAM) sem exclusão automática por tempo (os dados só saem ao concluir/descartar, recarregar/fechar a página ou tocar em **Encerrar sessão**), **Tela oculta**, **Limpar cópia**, remoção automática de chaves antigas do `localStorage`, CSP + `no-referrer` validados no build (`pack.mjs`) e `autocomplete="off"`. |

## Evidências de execução

- **`npm run lint` (`oxlint`)** — **0 avisos e 0 erros** em 33 arquivos.
- **`tsc -b` (`strict: true`)** — **0 erros** de tipo.
- **`npm test` (`vitest`)** — **115 testes passaram** em dois arquivos (`flows.test.ts` com 107 testes e `storage.test.ts` com 8 testes). Validam os **100 grafos** (zero ciclos, zero nós inalcançáveis, 100 títulos/IDs únicos, todas as 307 soluções com causa + passo a passo + confirmação + escalonamento, **50/50** guias visuais ativos sem IDs inválidos, 149 exemplos sem órfãos nem fallback robótico), busca pré-normalizada, ausência de códigos `LS-`, texto opcional com e sem nº de chamado real, sanitização anti-injection, IPv4/sub-rede/CIDR, analisador MAC, limpeza de legado e descarte completo da sessão.
- **`npm run build`** — `tsc -b`, `vite build` e `pack.mjs` concluídos sem avisos nem erros (`dist/` com 50 `.webp` no `sw.js` e `Lab-de-Suporte.html` com 50/50 `.webp` embutidos em base64, 3,48 MB).
- **`npm run test:e2e` (Playwright no Chrome)** — 10 larguras (320 a 1366 px) sem overflow horizontal; HTML portátil (`file://`) e PWA offline com carregamento verificado das imagens (`naturalWidth > 0`) e lightbox (`Ampliar` / `Fechar`); abertura direta na Pergunta 1 sem formulário inicial; solução prática com passo a passo e chamado opcional sem protocolo inventado; 7 filtros + `Todos (100)`; ausência da aba Histórico; limpeza ao recarregar e ao tocar em **Encerrar sessão** (sem exclusão automática por tempo); 11 abas de Ferramentas (incluindo guias visuais em Hardware e Cabeamento); 18 casos de treino; guia Android e iPhone; travessia completa dos **100 roteiros (319 caminhos completos e 438 saídas parciais)**; zero erros de console ou exceções.

## Pendências e limitações

Pendentes de validação física: teste em aparelhos **Android e iPhone reais** instalados (incluindo comportamento em segundo plano), validação em estações Windows reais conforme políticas da organização e teste com leitores de tela reais (NVDA / VoiceOver / TalkBack).

## Roteiro de homologação

1. Abra https://luiiz2.github.io/lab-suporte/ no **Android (Chrome/Edge)** ou **iPhone (Safari)**, instale na Tela de Início e abra conectado até aparecer **Offline disponível**.
2. Em modo avião, reabra, teste os 7 filtros de categoria e clique em um problema para confirmar a abertura direta na **Pergunta 1** com o guia visual anotado (toque em **Ampliar** para testar o zoom).
3. Chegue à **Solução prática**, confira o passo a passo e abra **Gerar texto para chamado (opcional)** para testar Completo/Compacto, **Copiar texto** e **Limpar cópia**.
4. Pause um diagnóstico, toque em **Encerrar sessão** e confirme limpeza total; recarregue a página e confirme zero persistência em disco.
5. Compare os roteiros com os procedimentos aprovados pela organização.
