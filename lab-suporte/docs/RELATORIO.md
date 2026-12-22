# Relatório de Validação — Lab de Suporte

Este documento reúne o resumo das validações automatizadas da série atual (`v6.0.0`) e preserva o histórico da série `v5.0` / `v5.0.1`, além do roteiro de homologação física.

## Validação v6.0.0 (20 de dezembro de 2026)

| Verificação | Resultado |
| --- | --- |
| Publicação e CI | Hospedagem principal na **Vercel** ([lab-suporte.vercel.app](https://lab-suporte.vercel.app/)) via `vercel.json` + validação contínua no GitHub Actions ([`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)). |
| Oxlint e TypeScript | **0 warnings, 0 errors** em 83 arquivos e compilação `tsc -b` limpa. |
| Vitest | **207/207 testes passando** em 8 arquivos (validando grafos dos 150 roteiros, 100% dos 109 comandos de procedimentos com `commandId` estrito, 151 guias, bloqueio de comandos destrutivos, busca tolerante, ciclo de vida da sessão em memória e acessibilidade). |
| Auditoria do catálogo | `npm run audit:catalog -- --check` validou 150 roteiros, 504 soluções e 86 guias sem divergências com [COBERTURA.md](COBERTURA.md). |
| Build e otimização | PWA com code splitting e precache resiliente + `Lab-de-Suporte.html` portátil com **121/121 imagens** embutidas. |
| Playwright E2E | 150 roteiros percorridos integralmente (514 caminhos completos, 728 saídas parciais), zero SVG simulado, validação de privacidade em memória e funcionamento offline aprovados no CI (`bb783aa`). |

---

## Histórico — Atualização v5.0.1 (20 de dezembro de 2026)

A [revisão da v5](VALIDACAO-V5.md) e a [ampliação das referências visuais](VALIDACAO-IMAGENS-V5.md) registram o acervo visual e as instruções consolidados na `v5.0.1`.

| Verificação | Resultado |
| --- | --- |
| Publicação e CI | Hospedagem principal na **Vercel** ([lab-suporte.vercel.app](https://lab-suporte.vercel.app/)) via `vercel.json` + validação contínua no GitHub Actions. |
| Oxlint e TypeScript | **0 warnings, 0 errors** em 81 arquivos e compilação `tsc -b` sem erros. |
| Vitest | **192/192 testes passando** em 9 arquivos, garantindo referência visual pertinente nos 150 roteiros, fontes oficiais rastreáveis e bloqueio de telas Windows em Linux/macOS. |
| Build e otimização | PWA (12 chunks JS) + `Lab-de-Suporte.html` (**6,83 MB**) com **111/111 imagens** embutidas (89 WebP + 22 PNG, após conversão WebP das 42 imagens pesadas). |
| Playwright E2E | 150 roteiros percorridos integralmente (514 caminhos, 728 saídas parciais), zero SVG simulado, cache PWA offline validado e capturas de `docs/telas/` regeneradas. |

---

## Registro original da versão 5.0.0

19 de dezembro de 2026 · Windows · Node.js 24 · Chrome em modo de teste

A versão 5.0.0 consolida, sobre a base da versão 4.0.2 (`04ee68e`), o redesign de interface das cinco abas, o sistema de imagens contextuais por etapa (**86 guias `.webp` + 43 capturas oficiais Microsoft `.webp` + 72 exemplos SVG ilustrativos** sem repetição consecutiva), os visuais e o modo acordeão nos 42 procedimentos, a normalização de hifens Unicode na busca e as revisões documentais de Windows 11 ([VALIDACAO-WINDOWS.md](VALIDACAO-WINDOWS.md)) e de Aplicativos/M365/AD/Linux ([VALIDACAO-APPS.md](VALIDACAO-APPS.md)). Mantém execução 100% offline, privacidade estritamente em memória e acessibilidade por teclado.

## Cobertura e mudanças

| Área | Evidência |
| --- | --- |
| Catálogo N1/N2 | 150 roteiros (106 N1 + 44 N2) em 12 categorias, 358 perguntas otimizadas (100% com motivo estruturado, Modo Iniciante e exemplo Normal vs. Anormal), 504 soluções práticas, 514 caminhos completos e 728 saídas parciais. [Ver contagens e referências por roteiro](COBERTURA.md). |
| Novos domínios v4.0 | +50 roteiros cobrindo Redes corporativas avançadas (8), Infraestrutura de redes (6), Active Directory e Identidade (8), Microsoft 365 (8), Multi-fabricante (4), Suporte Linux (8) e Cenários avançados N2 (8), além de filtros por nível (N1/N2) e plataforma. |
| Biblioteca de Procedimentos | Aba **Procedimentos** com 42 SOPs em 7 especialidades (6 por área), filtros recolhíveis, etapas em acordeão com avanço automático, progresso apenas em memória, validação, rollback e referências visuais em 100% dos procedimentos (`ProcedureVisual.tsx` + `VisualGuide.tsx`). |
| Guias visuais offline | **129 imagens `.webp`** (86 guias anotados + 43 capturas oficiais Microsoft convertidas de 4,24 MB PNG para 1,08 MB WebP) + **72 exemplos SVG ilustrativos** por etapa (`StepImages.tsx`, `stepImages.ts`, `illustrations.ts`, `official.ts`, `support.ts`), com alternância automática sem repetição consecutiva, botão **Oficial** no diagnóstico e nos procedimentos e bloqueio de telas Windows em roteiros Linux/macOS. |
| Revisão documental (v5.0) | Conferência por função registrada em [VALIDACAO-WINDOWS.md](VALIDACAO-WINDOWS.md) (5 módulos, 87 roteiros, 186 perguntas alinhados ao Windows 11) e [VALIDACAO-APPS.md](VALIDACAO-APPS.md) (Office, Outlook, Teams, OneDrive, M365/Intune, AD/Entra, Linux/CUPS, navegadores/PDF e instalação). |
| Comandos e Ferramentas | 12 abas de ferramentas, 60 comandos (CMD, PowerShell e Bash Linux) e 71 guias de interpretação em `src/commandGuides.ts` cobrindo 100% da biblioteca e dos 131 comandos distintos usados nos roteiros; novas tabelas de Infraestrutura (Cat/PoE/Wi-Fi/OSI) e Matriz Multi-fabricante (10 perfis). |
| Treino e Simulador | 75 situações práticas exigentes (25 por nível, focadas em ocorrências cotidianas reais sem alternativas óbvias) + 18 simulações corporativas multi-etapa (12 N1 + 6 N2) com debriefing em Triagem, Segurança e Resolução. |
| Privacidade e acessibilidade | Preferências neutras (`lab-tema`, `lab-iniciante`) isoladas da sessão em memória; progresso de procedimentos, inventário e rascunhos limpos no `pagehide`, `pageshow (persisted)` e `Encerrar sessão`. |

## O que o técnico deve conferir

- **Conexão instável, DHCP, VPN e 802.1X.** Os comandos copiáveis evitam ações destrutivas (`ipconfig /release`, resets globais de pilha TCP/IP). Renovações e trocas de rede em acesso remoto exigem canal alternativo.
- **Active Directory, GPO e Kerberos.** Nunca remover estação do domínio sem validar conta local/LAPS e alcance ao DC; novos grupos exigem novo logon para entrar no token (`whoami /groups`).
- **Microsoft 365, OneDrive e SharePoint.** Preserve sempre alterações locais pendentes antes de redefinir sincronização ou recriar perfis MAPI/OST.
- **Linux e servidores.** Comandos de diagnóstico são não destrutivos (`rm -rf` e `chmod 777` são barrados por teste automatizado); alterações de serviço e permissões seguem privilégio mínimo.
- **Hardware, BitLocker e fila compartilhada.** Confirme custódia da chave BitLocker antes de intervenções em BIOS/CMOS/WinRE e nunca cancele trabalhos de terceiros em filas compartilhadas.

## Verificações locais

| Verificação | Resultado |
| --- | --- |
| Oxlint e TypeScript | Lint sem diagnósticos (0 warnings, 0 errors em 78 arquivos) e compilação `tsc -b` concluída sem erros. |
| Vitest | **193/193 testes passando** em 9 arquivos (incluindo `stepImages.test.ts` e `search.test.ts`). Valida 150 grafos de decisão, 358/358 conteúdos didáticos, 100% dos comandos com guia, 42 SOPs com visuais, não-repetição de imagem por etapa, alcance 100% dos 43 WebPs oficiais sem arquivos sobrando, busca com hifens Unicode, 10 perfis multi-fabricante, 75 situações de treino, 18 simulações, armazenamento, ciclo de vida da sessão, acessibilidade e vínculo 1:1 de 86 WebPs anotados. |
| Relatório do catálogo | `npm run audit:catalog -- --check` validou sem divergências (150 roteiros, 504 soluções, 86 guias). |
| Build | PWA com 12 chunks JS e HTML portátil (`Lab-de-Suporte.html`, **8,02 MB**) com **129/129 imagens WebP** incorporadas (86 guias + 43 oficiais). |
| Playwright E2E | **150 roteiros percorridos integralmente** (514 caminhos completos, 728 saídas parciais e 72 exemplos SVG decodificados). Zero transbordamento horizontal em dez larguras de 320 a 1366 px. Capturas de `docs/telas/` regeneradas. |
| Conteúdo offline | Decodificação real das **129 imagens WebP** no HTML portátil (`file://`) e das **129 imagens WebP** no cache PWA em modo offline, além da alternância interativa para captura **Oficial**. |
| Privacidade e interação | Retorno real pelo histórico do Chrome, `pagehide`/`pageshow (persisted)`, limpeza de progresso de procedimentos, perda de foco, encerramento manual, filtros retráteis, zoom/Esc/retorno de foco, abas por teclado, 12 abas de Ferramentas, 75 casos de treino + 18 simulações e chamado opcional — 0 erros de console ou página. |

Os testes usam dados fictícios. A área de transferência é simulada para preservar o conteúdo do computador. As capturas de teste ficam em `test-results/telas/`.

## Como reproduzir

Na pasta `lab-suporte/`, use Node.js 24 e Google Chrome instalado. A porta local 4389 deve estar livre.

```sh
npm ci
npm run lint
npm test
npm run audit:catalog -- --check
npm run build
npm run test:e2e
```

Após alterar os roteiros, execute `npm run sync:catalog` e `npm run audit:catalog` e examine as diferenças em [COBERTURA.md](COBERTURA.md). A instalação do Chromium para o fluxo automatizado está no [workflow de CI](../../.github/workflows/ci.yml).

## Roteiro de homologação

Pendências para validação física e operacional, com dados fictícios e autorização da equipe responsável.

1. **Android e iPhone.** Instale a versão atual (`6.0.0`) a partir de um endereço HTTPS. Confira a versão em **Guia**. Aguarde “Offline disponível” e reabra pelo ícone em modo avião. Teste filtros retráteis, Procedimentos com etapas visuais, alternância de referências, zoom e uma solução completa.
2. **Privacidade.** Marque etapas em um procedimento, faça uma questão no Treino e pause um diagnóstico. Alterne entre aplicativos. Navegue para outra página e volte. A pesquisa, as marcações, o progresso do treino e o rascunho devem estar vazios. Repita após recarregar e encerrar a sessão.
3. **Área de transferência.** Copie um resumo fictício, cole em um editor de teste e verifique o texto sem campos `N/A`.
4. **Acessibilidade.** Use NVDA, VoiceOver e TalkBack para percorrer pergunta, resposta, procedimentos, guia ampliado, ferramentas e treino.
5. **Windows, Linux e macOS.** Em máquinas de teste, compare os passos com as políticas internas de AD, M365, VPN, 802.1X, impressão, BitLocker e Linux.
6. **Entrega.** Após o deploy, confira o resultado do GitHub Actions e atualize uma instalação anterior. Termine o atendimento antes de aceitar a atualização e confira o funcionamento offline da nova versão.
