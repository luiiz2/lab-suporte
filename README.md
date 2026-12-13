# Lab de Suporte

**Guia operacional de suporte técnico presencial para estações Windows 10 e 11 — PWA offline-first com sessão estritamente em memória.**

**App publicado:** https://luiiz2.github.io/lab-suporte/ · **Versão:** 2.1 · **Autor:** Luiz Artur

<p>
  <img src="lab-suporte/docs/telas/inicio.png" alt="Tela inicial no celular" width="245">
  <img src="lab-suporte/docs/telas/diagnostico.png" alt="Fluxo guiado de diagnóstico" width="245">
  <img src="lab-suporte/docs/telas/historico.png" alt="Histórico da sessão com status" width="245">
</p>

## O problema que resolve

No atendimento presencial de suporte N1/N2, técnicos frequentemente alternam entre anotações soltas, comandos de memória e formulários inconsistentes — o que aumenta o tempo de atendimento e favorece registrar suposições como causas confirmadas.

O **Lab de Suporte** organiza o atendimento direto no celular (ou desktop) sem executar comandos nem coletar dados da estação atendida:

- **23 roteiros tipados de decisão** (73 verificações, 93 avaliações específicas e 102 caminhos completos de Sim/Não), cobrindo rede, IP/DNS/DHCP, VPN, domínio, impressão, login, Outlook/e-mail, pastas, energia, vídeo, áudio, disco, memória, temperatura, drivers e Windows Update.
- **Rigor de evidência:** distingue verificação não concluída ou fora de escopo (`Não consegui verificar` / `Não se aplica`) de evidência negativa, exige evidência escrita para declarar causa confirmada e separa ação aplicada do resultado de reteste.
- **Chamado pronto para colar:** gera texto padronizado com código local, trilha de testes, status (`Resolvido`, `Não resolvido`, `Pendente`, `Encaminhado`) e cópia em um toque para o sistema oficial de chamados.
- **Ferramentas de campo:** comandos CMD e PowerShell pesquisáveis, calculadora IPv4/sub-rede, conversor CIDR, portas/protocolos, faixas RFC 1918, pinagem T568A/T568B, hardware, glossário, checklists e inventário temporário da sessão.
- **Treinamento independente:** 9 cenários simulados em 3 níveis (Iniciante, Intermediário, Avançado) com justificativa técnica por alternativa.

## Privacidade e arquitetura sem persistência

Projetado para operar sob responsabilidade direta do técnico, sem deixar rastros de atendimentos no aparelho:

| Proteção | Como funciona |
| --- | --- |
| **Somente em memória (RAM)** | Chamados, inventário, rascunho e checklists existem apenas na aba aberta e são apagados ao fechar, recarregar ou sair da página (`pagehide`). |
| **Expiração por inatividade** | Barra de sessão com contagem regressiva; após **15 minutos** sem interação, todos os dados são apagados automaticamente. |
| **Encerramento imediato** | Botão **Encerrar sessão** no cabeçalho limpa dados, formulários e memória da sessão em um clique. |
| **Sem arquivos residuais** | Sem exportação CSV ou backup JSON. O único texto que sai do app é o chamado copiado manualmente para o sistema oficial. |
| **Limpeza automática de legado** | Chaves antigas de `localStorage` (`lab-suporte-dados-v2`, `lab-suporte-chamados`) são removidas automaticamente ao abrir. Apenas a preferência de tema claro/escuro é mantida. |
| **Endurecimento no navegador** | Política CSP bloqueando conexões externas, `referrer: no-referrer` e `autocomplete="off"` nos campos de entrada. |

## Stack e qualidade

- **Interface:** React 19, TypeScript, Vite 8, Lucide React e fontes empacotadas localmente (`@fontsource-variable/inter` e `plus-jakarta-sans`).
- **Offline e entrega portátil:** Service Worker com cache versionado por hash SHA-256 (`dist/`) e build de arquivo único autônomo (`Lab-de-Suporte.html`).
- **Verificação automatizada:** Oxlint (0 avisos/erros), Vitest (34 testes unitários cobrindo integridade dos 23 grafos, ciclos, alcançabilidade, sub-rede/CIDR, geração de chamados e isolamento de sessão) e Playwright no Chrome (10 larguras de 320 px a 1366 px, PWA offline, 102 caminhos + 158 saídas parciais, encerramento manual e expiração por inatividade).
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
