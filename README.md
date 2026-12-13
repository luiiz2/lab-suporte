# Lab de Suporte

**Guia operacional de suporte técnico presencial para estações Windows 10 e 11 — PWA offline-first com sessão estritamente em memória.**

**App publicado:** https://luiiz2.github.io/lab-suporte/ · **Versão:** 2.2 · **Autor:** Luiz Artur

<p>
  <img src="lab-suporte/docs/telas/inicio.png" alt="Tela inicial no celular" width="245">
  <img src="lab-suporte/docs/telas/diagnostico.png" alt="Fluxo guiado de diagnóstico" width="245">
  <img src="lab-suporte/docs/telas/historico.png" alt="Histórico da sessão com status e prioridade" width="245">
</p>

## O problema que resolve

No atendimento presencial de suporte N1/N2, técnicos frequentemente alternam entre anotações soltas, comandos de memória e formulários inconsistentes — aumentando o tempo de atendimento e favorecendo registrar suposições como causas confirmadas.

O **Lab de Suporte** organiza o atendimento direto no celular (ou desktop) sem executar comandos nem coletar dados da estação atendida:

- **26 roteiros tipados de decisão** (82 verificações, 104 avaliações específicas, 115 caminhos completos de Sim/Não e 57 exemplos práticos cobrindo 100% dos roteiros): rede, IP/DNS/DHCP, VPN, domínio/AD, impressão local e compartilhada, login, Outlook/e-mail, pastas, energia, vídeo, áudio, disco, RAM, temperatura, drivers, Windows Update, **BitLocker**, **OneDrive/nuvem** e **Certificado digital / HTTPS**.
- **Rigor de evidência e triagem ITIL:** distingue verificação não concluída ou fora de escopo (`Não consegui verificar` / `Não se aplica`) de evidência negativa, exige evidência escrita para causa confirmada, separa ação aplicada do reteste e classifica prioridade (`Normal`, `Alta`, `Crítica`).
- **Chamado pronto para colar (ITSM):** alternância entre formato **Completo** e **Compacto** com contador de caracteres, além de **Copiar resumo** da sessão no Histórico para passagem de turno — sem gravar nenhum arquivo em disco.
- **11 ferramentas de campo:** 27 comandos CMD e PowerShell com filtro e **construtor seguro de destino/porta** (sanitizado contra shell injection), calculadora IPv4 avançada (rede, broadcast, faixa de hosts, `/31` RFC 3021, `/32`, wildcard, classificação RFC e comparador de gateway na mesma sub-rede), conversor CIDR, 16 portas corporativas, blocos RFC 1918 + endereços especiais IPv4/IPv6, **pinagem RJ-45 visual T568A/T568B**, hardware + **conversor Bytes/MB/GB/GiB**, 4 checklists (incluindo migração/troca de estação), glossário (27 termos), **guia de 22 códigos de erro** (Event Viewer, impressão, AD, dispositivos, Windows Update e BSOD) com link direto ao roteiro, e inventário temporário da sessão.
- **Treinamento independente:** 15 cenários corporativos em 3 níveis (Iniciante, Intermediário, Avançado) com correção explicada, revisão completa ao final e melhor marca na sessão.

## Privacidade e arquitetura sem persistência

Projetado para operar sob responsabilidade direta do técnico, sem deixar rastros de atendimentos no aparelho:

| Proteção | Como funciona |
| --- | --- |
| **Somente em memória (RAM)** | Chamados, inventário, rascunho e checklists existem apenas na aba aberta e são apagados ao fechar, recarregar ou sair da página (`pagehide`). |
| **Expiração por inatividade** | Barra discreta de sessão com contagem regressiva; após **15 minutos** sem interação, todos os dados são apagados automaticamente. |
| **Tela oculta (Privacy Shield)** | Botão **Ocultar** esconde instantaneamente toda a interface e o título da aba (`Tela oculta`), mantendo o atendimento em memória enquanto alguém está próximo. |
| **Encerramento e área de transferência** | Botão **Encerrar sessão** limpa tudo em um toque; após copiar um chamado ou resumo, **Limpar cópia** apaga o texto da área de transferência. |
| **Sem arquivos residuais** | Sem exportação CSV ou backup JSON. O único texto que sai do app é o que o técnico copia manualmente para o sistema oficial. |
| **Limpeza automática de legado** | Chaves antigas de `localStorage` (`lab-suporte-dados-v2`, `lab-suporte-chamados`) são removidas automaticamente ao abrir. Apenas a preferência de tema claro/escuro é mantida. |
| **Endurecimento no navegador** | Política CSP bloqueando conexões externas, `referrer: no-referrer`, `autocomplete="off"` nos campos e sanitização estrita de host/porta no gerador de comandos. |

## Stack e qualidade

- **Interface:** React 19, TypeScript, Vite 8, Lucide React, fontes empacotadas localmente (`@fontsource-variable/inter` e `plus-jakarta-sans`), tema claro neutro e tema escuro grafite, atalho `/` para busca, skip-link WCAG AA e `@media print` limpo.
- **Offline e entrega portátil:** Service Worker com cache versionado por hash SHA-256 (`dist/`) e build de arquivo único autônomo (`Lab-de-Suporte.html`).
- **Verificação automatizada:** Oxlint (0 avisos/erros), Vitest (**42 testes unitários** cobrindo integridade dos 26 grafos, 100% de cobertura de exemplos, sanitização anti-injection, IPv4/sub-rede/CIDR, conversor de armazenamento, chamados completo/compacto, resumo da sessão e isolamento de memória) e Playwright no Chrome (10 larguras de 320 px a 1366 px, PWA offline, 115 caminhos + 178 saídas parciais, tela oculta, encerramento manual e expiração por inatividade).
- **CI/CD:** publicação automática no GitHub Pages via [GitHub Actions](.github/workflows/deploy.yml) a cada push em `main`.

## Execução local

Requer **Node.js 24+** e `npm`.

```sh
cd lab-suporte
npm ci
npm run dev
```

Validação completa (lint, testes unitários, build de produção e E2E no Chrome):

```sh
cd lab-suporte
npm run lint
npm test
npm run build
npm run test:e2e
```

## Estrutura e documentação

- [`lab-suporte/`](lab-suporte/) — código-fonte, testes, build e documentação completa da aplicação
- [`lab-suporte/README.md`](lab-suporte/README.md) — guia detalhado de uso, instalação no iPhone/Android e situação do projeto
- [`lab-suporte/docs/RELATORIO.md`](lab-suporte/docs/RELATORIO.md) — relatório técnico de validação e roteiro de homologação
- [`lab-suporte/docs/REFERENCIAS.md`](lab-suporte/docs/REFERENCIAS.md) — referências técnicas utilizadas nos roteiros
- [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) — pipeline de verificação e deploy no GitHub Pages
