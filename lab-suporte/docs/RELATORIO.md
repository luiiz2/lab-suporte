# Relatório de validação · Lab de Suporte 3.0

13 de dezembro de 2026 · Ambiente Windows, Node.js 24, Chrome com Playwright e publicação verificada no GitHub Pages.

## Evolução e mudanças verificadas (v3.0)

| Área | Entrega verificada |
| --- | --- |
| Catálogo completo de 100 problemas | **100 roteiros tipados** organizados em **7 filtros técnicos** (*Rede e VPN*, *Acesso e contas*, *Impressão*, *Sistema*, *Equipamentos*, *Áudio e vídeo* e *Aplicativos*), totalizando **175 perguntas**, **270 avaliações específicas**, **282 caminhos completos de Sim/Não**, **364 saídas parciais** e **131 exemplos práticos cobrindo 100% dos roteiros** |
| Arquitetura modular | Catálogo expandido organizado por domínio em `src/catalog/` (`networkAccess.ts`, `printSystem.ts`, `hardwareMedia.ts`, `appsCloud.ts`), TypeScript `strict: true`, busca pré-normalizada O(1) + `useMemo`, `depth()` memoizado em `WeakMap`, `ErrorBoundary` com recuperação em memória e aviso seguro de atualização da PWA |
| Linguagem acessível e ferramentas | Explicações simplificadas ao lado dos termos técnicos em todas as 11 abas de Ferramentas e Glossário; guia de instalação dedicado para **Android, iPhone e desktop**; 27 comandos + construtor anti-injection; calculadora IPv4 + gateway; CIDR com hosts; 16 portas + 8 códigos HTTP; analisador MAC (detecção de MAC aleatório); pinagem RJ-45 visual; conversor Bytes/GB/GiB; 4 checklists; 22 códigos de erro; 18 casos de treino |
| Privacidade sem persistência e sem histórico | Sem aba de histórico; armazenamento estritamente em memória (RAM) sem exclusão automática por tempo (os dados só saem ao concluir/descartar, recarregar/fechar a página ou tocar em **Encerrar sessão**), **Tela oculta**, **Limpar cópia**, remoção automática de chaves antigas do `localStorage`, CSP + `no-referrer` validados no build (`pack.mjs`) e `autocomplete="off"` |

## Evidências de execução

- **npm run lint (`oxlint`)** — 0 avisos e 0 erros em 29 arquivos.
- **tsc -b (`strict: true`)** — 0 erros de tipo.
- **npm test (`vitest`)** — **117 testes passaram** em dois arquivos (`flows.test.ts` com 108 testes e `storage.test.ts` com 9 testes). Validam cada um dos **100 grafos** (zero ciclos, zero nós inalcançáveis, 100 títulos/IDs únicos, 100% de cobertura de exemplos sem órfãos), `depth()` memoizado, busca pré-normalizada, 22 códigos de erro, 8 códigos HTTP, analisador MAC, sanitização anti-injection, IPv4/sub-rede/CIDR, conversor Bytes/GB/GiB, formato compacto ITSM, prioridade, `begin()` com ativo, limpeza de legado e descarte completo da sessão.
- **npm run build** — `tsc -b`, `vite build` e `pack.mjs` concluídos sem avisos nem erros (`dist/` e `Lab-de-Suporte.html`).
- **npm run test:e2e (Playwright no Chrome)** — 10 larguras (320 a 1366 px) sem overflow horizontal; HTML portátil e PWA offline; validação de todos os **7 filtros de categoria** + `Todos (100)`; ausência da aba Histórico; conclusão sem salvar histórico; limpeza ao recarregar e ao tocar em **Encerrar sessão** (sem exclusão automática por tempo); limpeza de legado e zero gravação em disco; prioridade, formato compacto e limpeza de cópia; tela oculta; construtor sanitizado de comandos; IPv4 + gateway; códigos HTTP; analisador MAC; pinagem visual RJ-45; conversor de armazenamento; Novo atendimento pelo Inventário; atalhos `/` e `1`/`2`; guia Android e iPhone; 18 casos de treino; travessia completa de **todos os 100 roteiros (282 caminhos completos e 364 saídas parciais)**; zero erros de console ou exceções.
- **npm audit** — 0 vulnerabilidades conhecidas.

## Pendências e limitações

Pendentes de validação física: teste em aparelhos **Android e iPhone reais** instalados (incluindo comportamento em segundo plano), validação em estações Windows reais conforme políticas da organização e teste com leitores de tela reais (NVDA / VoiceOver / TalkBack).

## Roteiro de homologação

1. Abra https://luiiz2.github.io/lab-suporte/ no **Android (Chrome/Edge)** ou **iPhone (Safari)**, instale na Tela de Início e abra conectado até aparecer **Offline disponível**.
2. Em modo avião, reabra, teste os 7 filtros de categoria e a busca instantânea nos 100 roteiros, cadastre um ativo fictício e clique em **Novo atendimento**.
3. Valide o reteste, alterne **Completo / Compacto**, copie o chamado, teste **Limpar cópia**, **Ocultar** e toque em **Concluir atendimento** (confirmando que nada fica salvo em histórico).
4. Pause um atendimento, toque em **Encerrar sessão** e confirme limpeza total; recarregue a página e confirme zero persistência em disco.
5. Compare os roteiros com os procedimentos aprovados pela organização.
