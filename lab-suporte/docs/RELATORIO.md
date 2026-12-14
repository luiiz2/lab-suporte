# Relatório de validação · Lab de Suporte 2.3

13 de dezembro de 2026 · Ambiente Windows, Node.js 24, Chrome com Playwright e publicação verificada no GitHub Pages.

## Evolução e mudanças verificadas

| Área | Melhoria entregue (v2.3) |
| --- | --- |
| Privacidade e segurança | Armazenamento estritamente em memória (RAM), expiração em 15 min com contagem regressiva, **Tela oculta** (oculta DOM e título da aba), **Encerrar sessão**, **Limpar cópia** na área de transferência, remoção automática de legado do `localStorage`, CSP + `no-referrer` validados no build (`pack.mjs`), limites de tamanho em `parseData()`, `autocomplete="off"` e sanitização contra shell injection no construtor de comandos |
| Otimização e arquitetura | TypeScript `"strict": true` + `noImplicitReturns`, lookup de roteiros `flowById` O(1), busca pré-normalizada O(1) + `useMemo`, `depth()` memoizado em `WeakMap`, modularização de `Tools.tsx` e `Guide.tsx`, zero classes CSS não utilizadas (auditoria automatizada), zero inline styles, `ErrorBoundary` com recuperação de texto em memória e aviso seguro de atualização da PWA (`SKIP_WAITING`) |
| Cobertura técnica e linguagem acessível | **29 roteiros** (+ BitLocker, OneDrive, Certificado/HTTPS, Reuniões Teams/Zoom/Meet, Bluetooth e Dock/múltiplos monitores), 89 perguntas, 114 avaliações específicas, 125 caminhos completos, **60 exemplos práticos cobrindo 100% dos roteiros** e **explicações simplificadas** ao lado dos termos técnicos em todas as abas de Ferramentas e Glossário |
| Ferramentas e produtividade | 11 abas didáticas (27 comandos + construtor seguro, calculadora IPv4 explicada + gateway, CIDR com contagem de hosts, 16 portas + 8 códigos HTTP, IPs privados/especiais + **analisador de endereço MAC**, pinagem RJ-45 visual, hardware + conversor Bytes/MB/GB/GiB, 4 checklists, glossário, 22 códigos de erro e inventário com **Novo atendimento** direto), atalho `/`, teclas `1`/`2` no diagnóstico, **Usados nesta sessão**, cronômetro de atendimento e guia dedicado para **Android, iPhone e desktop** |
| Treinamento | **18 cenários corporativos** (6 por nível) com feedback semântico, progresso, melhor marca da sessão e revisão completa das condutas |

## Evidências de execução

- **npm run lint (`oxlint`)** — 0 avisos e 0 erros em 25 arquivos.
- **tsc -b (`strict: true`)** — 0 erros de tipo.
- **npm test (`vitest`)** — **46 testes passaram** em dois arquivos (`flows.test.ts` e `storage.test.ts`). Cobrem integridade dos 29 grafos, 100% de cobertura de exemplos, `depth()` memoizado, busca pré-normalizada, 22 códigos de erro, 8 códigos HTTP, analisador MAC (unicast/multicast/broadcast/aleatório e formatos), sanitização anti-injection, IPv4/sub-rede/CIDR, conversor Bytes/GB/GiB, formato compacto ITSM, resumo de turno, prioridade, `begin()` com ativo, limpeza de legado e descarte de sessão.
- **npm run build** — `tsc -b`, `vite build` e `pack.mjs` (com verificação de CSP, `no-referrer` e ausência de scripts externos no `Lab-de-Suporte.html`).
- **npm run test:e2e (Playwright no Chrome)** — 10 larguras (320 a 1366 px) sem overflow horizontal; HTML portátil e PWA offline; limpeza de chaves antigas; zero gravação em disco; prioridade, formato compacto, resumo da sessão e limpeza de cópia; tela oculta; construtor sanitizado de comandos; IPv4 + gateway; códigos HTTP; analisador MAC; 16 amostras visuais RJ-45; conversor de armazenamento; Usados nesta sessão; Novo atendimento pelo inventário; atalhos `/` e `1`/`2`; guia Android e iPhone; 18 casos de treino; encerramento manual; expiração em 15 min; travessia completa dos **29 roteiros (125 caminhos completos e 192 saídas parciais)**; zero erros de console ou exceções.
- **npm audit** — 0 vulnerabilidades conhecidas.

## Pendências e limitações

Pendentes de validação física: teste em aparelhos **Android e iPhone reais** instalados (incluindo comportamento em segundo plano), validação em estações Windows reais conforme políticas da organização e teste com leitores de tela reais (NVDA / VoiceOver / TalkBack).

## Roteiro de homologação

1. Abra https://luiiz2.github.io/lab-suporte/ no **Android (Chrome/Edge)** ou **iPhone (Safari)**, instale na Tela de Início e abra conectado até aparecer **Offline disponível**.
2. Em modo avião, reabra, cadastre um ativo fictício, clique em **Novo atendimento**, escolha um roteiro com prioridade `Alta` e teste **Ocultar** / **Voltar à sessão**.
3. Valide o reteste, alterne **Completo / Compacto**, copie o chamado, teste **Limpar cópia** e teste **Copiar resumo** no Histórico.
4. Toque em **Encerrar sessão** e confirme que tudo foi apagado; feche e reabra o app para confirmar zero persistência em disco.
5. Compare os 29 roteiros com os procedimentos aprovados pela organização.
