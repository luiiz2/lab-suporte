# Relatório de validação · Lab de Suporte 2.2

13 de dezembro de 2026 · Ambiente Windows, Node.js 24, Chrome com Playwright e publicação verificada no GitHub Pages.

## Evolução e mudanças verificadas

| Área | Situação anterior | Melhoria entregue (v2.2) |
| --- | --- | --- |
| Persistência e privacidade | Dados salvos em `localStorage`, exportações CSV/JSON e sem proteção visual | Armazenamento estritamente em memória (RAM), expiração automática em 15 min com barra de contagem regressiva, botão **Encerrar sessão**, **Tela oculta** (oculta DOM e título da aba), **Limpar cópia** na área de transferência, remoção automática de chaves antigas do `localStorage`, CSP, `referrer: no-referrer` e `autocomplete="off"` |
| Identidade visual e UX | Hero estilo landing page com ilustração 3D, paleta azul-marinho escura genérica e cabeçalho mobile apertado | Interface operacional neutra (claro limpo e grafite escuro real), 12+ roteiros visíveis na dobra desktop, barra de sessão enxuta, filtros clicáveis por status com selos semânticos, atalho `/` na busca, skip-link WCAG AA e `@media print` |
| Cobertura técnica de roteiros | 23 roteiros e 21 exemplos de tela | **26 roteiros** (+ BitLocker, OneDrive/nuvem e Certificado digital/HTTPS), 82 perguntas, 104 avaliações específicas, 115 caminhos completos e **57 exemplos práticos cobrindo 100% dos roteiros** |
| Documentação de chamados | Formato único sem triagem de prioridade ou resumo de turno | Triagem de prioridade ITIL (`Normal`, `Alta`, `Crítica`), alternância **Completo / Compacto** com contador de caracteres e **Copiar resumo** da sessão para passagem de plantão |
| Ferramentas de campo | 10 abas com 12 comandos fixos, calculadora IPv4 básica e pinagem só em texto | **11 abas**: 27 comandos CMD/PowerShell com filtro e construtor de destino/porta sanitizado contra shell injection, calculadora IPv4 avançada (wildcard, hosts, `/31` RFC 3021, `/32`, escopo RFC e comparador de gateway), 16 portas, blocos RFC especiais IPv4/IPv6, pinagem RJ-45 visual com cores reais, conversor Bytes/MB/GB/GiB, 4 checklists, guia de **22 códigos de erro** com link direto ao roteiro e tabela de atalhos Windows 10/11 |
| Treinamento | 9 casos sem revisão consolidada | **15 casos corporativos** em 3 níveis, barra de progresso, feedback semântico e revisão completa das condutas ao final |

## Evidências de execução

- **npm run lint (`oxlint`)** — 0 avisos e 0 erros em 23 arquivos.
- **npm test (`vitest`)** — **42 testes passaram** em dois arquivos (`flows.test.ts` e `storage.test.ts`). Cobertura inclui integridade dos 26 grafos (ciclos, alcançabilidade, destinos), 100% de cobertura de exemplos sem órfãos, 22 códigos de erro, sanitização anti-injeção de comandos, calculadora IPv4 avançada (`/0` a `/32`, RFC 3021, `/32`, wildcard, `sameSubnet`), conversor Bytes/MB/GB/GiB, formato compacto ITSM, resumo da sessão, validação de prioridade, limpeza de legado do `localStorage`, descarte completo da sessão e controle de revisão.
- **npm run build** — `tsc -b`, `vite build` e `pack.mjs` concluídos sem erros, gerando `dist/` e `Lab-de-Suporte.html`.
- **npm run test:e2e (Playwright no Chrome)** — 10 larguras (320, 360, 375, 390, 412, 430, 768, 900, 1024 e 1366 px) sem overflow horizontal; HTML portátil e PWA offline; limpeza automática de chaves antigas do `localStorage`; ausência de gravação em disco (`localStorage`/`sessionStorage`) e de exportações; prioridade, formato compacto, limpeza da área de transferência e resumo da sessão; tela oculta com alteração de título da aba; construtor sanitizado de comandos; calculadora IPv4 + comparador de gateway; 16 amostras visuais RJ-45; conversor de armazenamento; 15 cenários de treinamento; atalho `/`; encerramento manual; expiração após 15 min; travessia completa dos **26 roteiros (115 caminhos completos e 178 saídas parciais)**; zero erros de console, violações de CSP ou exceções de página.
- **npm audit** — 0 vulnerabilidades conhecidas (produção e desenvolvimento).
- **Publicação GitHub Pages** — fluxo [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) validado com build, testes e deploy ativo em https://luiiz2.github.io/lab-suporte/.

## Pendências e limitações

Não houve teste físico em iOS, testes com leitores de tela reais (NVDA/VoiceOver), homologação dos menus em todas as versões do Windows nem validação em estações corporativas reais. A foto de patrimônio exige transcrição manual e existe apenas temporariamente na memória da sessão. Por não haver gravação no aparelho, fechar ou recarregar o app (ou o iOS suspender o app em segundo plano por muito tempo) apaga os dados da sessão; copie cada chamado para o sistema oficial antes de encerrar.

## Roteiro de homologação

1. Abra https://luiiz2.github.io/lab-suporte/ no iPhone (Safari) ou Android (Chrome), instale na Tela de Início e abra conectado até aparecer **Offline disponível**.
2. Em modo avião, reabra, cadastre um ativo fictício, inicie um roteiro com prioridade `Alta`, pause e retome na mesma sessão. Teste **Ocultar** e **Voltar à sessão**.
3. Valide o reteste, alterne entre **Completo** e **Compacto**, copie o chamado, teste **Limpar cópia**, confira o Histórico e teste **Copiar resumo**.
4. Toque em **Encerrar sessão** e confirme que histórico, inventário, rascunho e listas ficaram vazios. Feche e reabra o app para confirmar zero persistência em disco.
5. Compare os 26 roteiros com os procedimentos aprovados pela organização (VPN, domínio, BitLocker, impressoras, certificados e privilégios).
