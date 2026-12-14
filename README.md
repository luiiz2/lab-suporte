# Lab de Suporte

**Guia operacional de suporte técnico presencial para estações Windows 10 e 11 — PWA offline-first (Android, iPhone e desktop) com sessão estritamente em memória.**

**App publicado:** https://luiiz2.github.io/lab-suporte/ · **Versão:** 2.3 · **Autor:** Luiz Artur

<p>
  <img src="lab-suporte/docs/telas/inicio.png" alt="Tela inicial no celular" width="245">
  <img src="lab-suporte/docs/telas/diagnostico.png" alt="Fluxo guiado de diagnóstico" width="245">
  <img src="lab-suporte/docs/telas/historico.png" alt="Histórico da sessão com status e prioridade" width="245">
</p>

## O problema que resolve

No atendimento presencial de suporte N1/N2, técnicos alternam entre anotações soltas, comandos de memória e jargões dispersos — o que aumenta o tempo de atendimento e favorece registrar suposições como causas confirmadas.

O **Lab de Suporte** organiza o atendimento direto no celular (Android ou iPhone) e no desktop, com **explicações simplificadas ao lado dos termos técnicos**, sem executar comandos nem coletar dados da estação atendida:

- **29 roteiros tipados de decisão** (89 verificações, 114 avaliações específicas, 125 caminhos completos de Sim/Não e 60 exemplos práticos cobrindo 100% dos roteiros): rede, IP/DNS/DHCP, VPN, domínio/AD, impressão local e compartilhada, login, Outlook/e-mail, pastas, energia, vídeo, áudio, disco, RAM, temperatura, drivers, Windows Update, BitLocker, OneDrive/nuvem, Certificado digital/HTTPS, **Reuniões (Teams/Zoom/Meet)**, **Bluetooth** e **Dock Station / múltiplos monitores**.
- **Produtividade em campo:** acesso rápido a **Usados nesta sessão**, botão **Novo atendimento** direto do equipamento no Inventário, cronômetro de duração na sessão, atalho `/` para busca e teclas `1` (Sim) / `2` (Não) no diagnóstico desktop.
- **Rigor de evidência e ITSM:** distingue `Não consegui verificar` e `Não se aplica` de evidência negativa, exige evidência escrita para causa confirmada, inclui prioridade ITIL (`Normal`, `Alta`, `Crítica`), alternância **Completo / Compacto** com contador de caracteres e **Copiar resumo** para passagem de turno.
- **11 ferramentas de campo com linguagem acessível:** 27 comandos CMD e PowerShell com explicação clara e **construtor seguro de destino/porta** (sanitizado contra shell injection), calculadora IPv4 avançada (com explicação de cada termo + comparador de gateway), conversor CIDR com cálculo de hosts, 16 portas corporativas + **8 códigos HTTP** (401/403/407/500/502/503/504), blocos RFC 1918 + endereços especiais IPv4/IPv6 + **analisador de endereço MAC** (detecção de MAC aleatório / privacidade de Wi-Fi), pinagem RJ-45 visual T568A/T568B, hardware + conversor Bytes/MB/GB/GiB, 4 checklists, glossário didático (27 termos), guia de 22 códigos de erro com link ao roteiro e inventário da sessão.
- **Treinamento independente:** 18 cenários corporativos em 3 níveis (Iniciante, Intermediário, Avançado) com correção explicada e revisão completa das condutas ao final.

## Privacidade, resiliência e otimização

| Pilar | Como funciona |
| --- | --- |
| **Somente em memória (RAM)** | Chamados, inventário, rascunho, recentes e checklists existem apenas na aba aberta e são apagados ao fechar, recarregar ou sair da página (`pagehide`). |
| **Expiração e Tela oculta** | Barra de sessão com contagem regressiva de **15 min**; botão **Ocultar** esconde instantaneamente o DOM e o título da aba (`Tela oculta`), mantendo o atendimento protegido. |
| **Encerramento e área de transferência** | Botão **Encerrar sessão** limpa tudo em um toque; **Limpar cópia** apaga o texto copiado da área de transferência. Sem exportação CSV ou backup JSON. |
| **Limpeza de legado e CSP** | Remove automaticamente chaves antigas do `localStorage` (`lab-suporte-dados-v2`, `lab-suporte-chamados`), aplica política CSP sem conexões externas, `no-referrer` e `autocomplete="off"`. |
| **Resiliência e performance** | TypeScript `strict`, busca O(1) pré-normalizada com `useMemo`, `depth()` memoizado em DAG, `ErrorBoundary` com recuperação do texto em memória e aviso seguro de atualização da PWA (nunca recarrega com sessão ativa). |

## Instalação (Android, iPhone e Computador)

- **Android (Chrome ou Edge):** abra https://luiiz2.github.io/lab-suporte/, toque no menu (**⋮**) → **Instalar aplicativo** (ou **Adicionar à tela inicial › Instalar**).
- **iPhone / iPad (Safari):** abra o endereço no Safari, toque em **Compartilhar** → **Adicionar à Tela de Início** → ative **Abrir como App da Web** e toque em **Adicionar**.
- **Computador (Chrome ou Edge):** clique no ícone de instalação na barra de endereços.
- **Uso offline:** abra pelo ícone conectado até aparecer **Offline disponível** no topo e valide a reabertura em modo avião.

## Execução local e testes

Requer **Node.js 24+** e `npm`.

```sh
cd lab-suporte
npm ci
npm run dev
```

Validação completa (**Oxlint**, **46 testes Vitest**, build de produção + HTML portátil e **Playwright E2E** no Chrome em 10 larguras cobrindo 29 roteiros, 125 caminhos e 192 saídas parciais):

```sh
cd lab-suporte
npm run lint
npm test
npm run build
npm run test:e2e
```

## Estrutura e documentação

- [`lab-suporte/`](lab-suporte/) — código-fonte modular (`App.tsx`, `Session.tsx`, `Records.tsx`, `Tools.tsx`, `Guide.tsx`, `Training.tsx`, `ErrorBoundary.tsx`, `subnet.ts`, `utils.ts`, `storage.ts`, `flows.ts`, `additional.ts`, `library.ts`, `examplesData.ts`)
- [`lab-suporte/README.md`](lab-suporte/README.md) — guia detalhado de uso, arquitetura e situação do projeto
- [`lab-suporte/docs/RELATORIO.md`](lab-suporte/docs/RELATORIO.md) — relatório técnico de validação e roteiro de homologação
- [`lab-suporte/docs/REFERENCIAS.md`](lab-suporte/docs/REFERENCIAS.md) — referências técnicas utilizadas nos roteiros
- [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) — pipeline de verificação e deploy no GitHub Pages
