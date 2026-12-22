<div align="center">

<img src="lab-suporte/public/og-image.png" alt="Lab de Suporte — Guia offline de suporte técnico N1 e N2" width="760">

# Lab de Suporte

**Guia 100% offline para técnicos de suporte N1 e N2** em estações Windows 11, Linux, macOS, Redes corporativas, Active Directory e Microsoft 365.

[![Validar projeto](https://github.com/luiiz2/lab-suporte/actions/workflows/ci.yml/badge.svg)](https://github.com/luiiz2/lab-suporte/actions/workflows/ci.yml)
[![Versão](https://img.shields.io/badge/vers%C3%A3o-6.0.0-2563eb)](CHANGELOG.md)
[![App Online](https://img.shields.io/badge/Vercel-lab--suporte.vercel.app-0f172a?logo=vercel)](https://lab-suporte.vercel.app/)
[![Offline-First](https://img.shields.io/badge/offline--first-PWA%20%2B%20HTML%20port%C3%A1til-16a34a)](#uso-e-instala%C3%A7%C3%A3o)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-64748b)](LICENSE)

[Abrir aplicativo](https://lab-suporte.vercel.app/) · [Recursos](#recursos) · [Capturas](#capturas) · [Uso e instalação](#uso-e-instalação) · [Desenvolvimento](#desenvolvimento-e-validação) · [Documentação](#documentação) · [Changelog](CHANGELOG.md)

</div>

---

O **Lab de Suporte** substitui anotações dispersas e buscas improvisadas durante o atendimento presencial ou remoto. Escolha um sintoma, valide evidências com referências visuais reais, interprete comandos passo a passo e copie um resumo limpo das verificações para o sistema oficial de chamados.

> **Importante:** o aplicativo apenas orienta o técnico e **não executa comandos na estação**, **não envia dados externos** e **não armazena histórico de atendimento no aparelho**.

## Pilares do projeto

- **100% offline-first:** todos os textos, comandos, tabelas e **121 referências visuais** funcionam sem internet via PWA (Service Worker) ou arquivo portátil único (`Lab-de-Suporte.html`).
- **Privacidade estritamente em memória:** diagnósticos pausados, anotações, checklists, progresso de procedimentos e treino são apagados automaticamente ao encerrar, recarregar ou sair da aba.
- **Segurança operacional:** nenhum comando destrutivo sem guarda, alertas explícitos antes da cópia de comandos administrativos/sensíveis e zero números de protocolo inventados.
- **Referências rastreáveis:** prioriza capturas oficiais (Microsoft/WinSCP), recortes reais do Windows 11 em português, guias físicos de hardware e diagramas didáticos — sem simular menus falsos.

## Capturas

<p align="center">
  <img src="lab-suporte/docs/telas/inicio.png" alt="Tela inicial com busca e lista de sintomas no celular" width="250">
  <img src="lab-suporte/docs/telas/diagnostico.png" alt="Pergunta de diagnóstico com comando copiável e guia visual" width="250">
  <img src="lab-suporte/docs/telas/procedimentos.png" alt="Biblioteca de procedimentos (SOPs) por especialidade" width="250">
</p>

<details>
<summary>Ver mais capturas (Solução prática, Ferramentas, Treino e Desktop)</summary>

<p align="center">
  <img src="lab-suporte/docs/telas/solucao.png" alt="Tela de solução prática com verificação e resumo copiável" width="250">
  <img src="lab-suporte/docs/telas/ferramentas.png" alt="Aba de ferramentas com comandos Windows e Linux" width="250">
  <img src="lab-suporte/docs/telas/treino.png" alt="Aba de treinamento com situações práticas e simulações" width="250">
</p>

<p align="center">
  <img src="lab-suporte/docs/telas/desktop.png" alt="Visualização em desktop com navegação superior e grade de sintomas" width="760">
</p>

</details>

## Recursos

| Aba | O que inclui na v6.0.0 |
| --- | --- |
| **Diagnóstico** | **150 roteiros** (106 N1 + 44 N2) em 12 categorias, **358 perguntas** com explicação estruturada e comparativo **Normal vs. Anormal**, **504 soluções**, Plano B em *Não consegui verificar*, **121 referências visuais offline com zoom** e resumo copiável limpo. |
| **Procedimentos** | **42 SOPs** (19 N1 + 23 N2) em 7 especialidades, etapas em acordeão com avanço automático, **109 comandos** com vínculo estrito por `commandId`, busca ranqueada por relevância/sinônimos, dicas de `<placeholders>`, validação, rollback e resumo copiável ao concluir `N/N`. |
| **Ferramentas** | **11 abas:** **60 comandos** (CMD, PowerShell e Bash) com **151 guias de interpretação**, calculadora IPv4/CIDR (com suporte a `/31` RFC 3021 e `/32`), analisador de MAC, Portas/HTTP (RFC 9110), Infraestrutura (RJ-45, PoE, Wi-Fi, OSI), Atlas Visual de Hardware, Matriz Multi-fabricante (10 perfis), **47 termos** no Glossário, **36 códigos de erro** e checklists operacionais. |
| **Treino** | **83 situações práticas** (33 Iniciante, 25 Intermediário, 25 Avançado) + **18 simulações corporativas multi-etapa** (12 N1 + 6 N2) com debriefing por competência, atalhos `1`–`3`/`Enter` e estado preservado em memória ao trocar de aba. |
| **Guia e Modo iniciante** | Mapa rápido das 5 abas, trilha de primeiros passos, **Modo iniciante** opcional com chips interativos do glossário inline em Diagnóstico, Procedimentos e Treino, além de guias de abertura de terminal e conferência de versão/build. |

### Cobertura do catálogo (150 roteiros)

Consulte o detalhamento completo por roteiro, caminhos e imagens em [lab-suporte/docs/COBERTURA.md](lab-suporte/docs/COBERTURA.md).

| Categoria | Roteiros | Categoria | Roteiros |
| --- | ---: | --- | ---: |
| Rede e VPN | 25 | Aplicativos | 16 |
| Equipamentos | 22 | Acesso e contas | 13 |
| Sistema | 16 | Impressão | 10 |
| Áudio e vídeo | 10 | AD e Identidade | 8 |
| Microsoft 365 | 8 | Linux | 8 |
| Avançado N2 | 8 | Infra de Redes | 6 |

### Destaques da v6.0.0

A versão **6.0.0** consolidou o vínculo estrito por `commandId` nos **109 comandos** dos procedimentos e **151 guias de interpretação**, alertas pré-cópia unificados em comandos administrativos/sensíveis, proteção centralizada de sessão ativa contra recarregamentos do Service Worker (`isSessionDirty`), busca ranqueada tolerante à linguagem real, **Modo iniciante** integrado a todas as abas operacionais e precache resiliente. Veja a lista completa em [CHANGELOG.md](CHANGELOG.md).

## Uso e instalação

### 1. Aplicativo Web (PWA na Vercel)

1. Acesse **[lab-suporte.vercel.app](https://lab-suporte.vercel.app/)** e confira a versão em **Guia**.
2. Instale no aparelho:
   - **Android (Chrome / Edge):** menu **⋮ → Instalar aplicativo** (ou *Adicionar à tela inicial*).
   - **iPhone / iPad (Safari):** **Compartilhar → Adicionar à Tela de Início**.
   - **Computador (Chrome / Edge):** ícone de instalação na barra de endereços.
3. Ainda conectado, aguarde o selo **Offline disponível** e teste a reabertura em modo avião antes de depender do app em campo.

### 2. Arquivo portátil único (`Lab-de-Suporte.html`)

Para estações isoladas ou uso sem servidor, compile o projeto (`npm run build`) ou baixe o artefato `Lab-de-Suporte.html` nas [Releases do GitHub](https://github.com/luiiz2/lab-suporte/releases) (quando publicado com checksum SHA-256) e abra diretamente no navegador.

## Privacidade e segurança

- **Sessão volátil:** diagnósticos, anotações, marcações de procedimentos, checklists e treino permanecem apenas na memória da aba e são limpos automaticamente ao sair (`pagehide`, `pageshow persisted`), recarregar ou clicar em **Encerrar**.
- **Preferências locais neutras:** o navegador guarda apenas preferências de interface (`lab-tema`, `lab-iniciante`, `lab-onboarding-visto`) e o cache estático offline.
- **Cabeçalhos restritivos:** CSP (`connect-src 'self'`, `frame-ancestors 'none'`), `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff` e `Permissions-Policy` configurados em [vercel.json](vercel.json).
- **Resumo seguro:** ao usar **Copiar resumo das verificações**, não inclua senhas, chaves ou dados pessoais desnecessários.

Detalhes completos na [Política de Segurança](SECURITY.md).

## Arquitetura e stack

- **Frontend:** React 19, TypeScript, Vite 8, Lucide Icons, CSS modularizado com suporte a tema claro/escuro (`320 px` a `1366 px+`).
- **Qualidade:** Oxlint, Vitest + Testing Library, auditoria automática de catálogo (`audit-catalog.mjs`) e suíte E2E em Playwright (`verify.cjs`).
- **Hospedagem e CI:** Vercel ([vercel.json](vercel.json)) + GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)).

```text
.
├── .github/                  # Workflows (CI e Release), Dependabot e templates de Issue/PR
├── lab-suporte/              # Código-fonte da aplicação React/Vite, testes e empacotamento
│   ├── docs/                 # Cobertura, validações documentais, referências e capturas
│   ├── public/               # Manifesto PWA, ícones, Service Worker, robots.txt e og-image.png
│   ├── scripts/              # Geradores auxiliares (diagramas didáticos)
│   └── src/                  # Interface, 150 roteiros, 42 SOPs, 11 ferramentas, treino e testes
├── CHANGELOG.md              # Histórico resumido de versões (SemVer)
├── CONTRIBUTING.md           # Guia de contribuição e diretrizes editoriais
├── SECURITY.md               # Política de segurança e privacidade
└── vercel.json               # Configuração de build, rewrites SPA e headers HTTP de segurança
```

## Desenvolvimento e validação

Requisitos: **Node.js 24+**, **npm** e **Google Chrome** (para testes E2E locais na porta `4389`).

```sh
cd lab-suporte
npm ci
npm run dev
```

Para executar a suíte completa de validação (idêntica ao CI):

```sh
cd lab-suporte
npm run lint
npm test
npm run audit:catalog -- --check
npm run build
npm run test:e2e
```

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Inicia o servidor local do Vite |
| `npm run sync:catalog` | Sincroniza `src/catalogIndex.ts` após alterar metadados de roteiros |
| `npm run audit:catalog` | Regenera `docs/COBERTURA.md` (`-- --check` apenas valida sem alterar) |
| `npm run build` | Compila a PWA em `dist/` e empacota o portátil `Lab-de-Suporte.html` |
| `npm run test:e2e` | Percorre os 150 roteiros, privacidade, offline e layout responsivo via Playwright |

## Documentação

| Documento | Conteúdo |
| --- | --- |
| [lab-suporte/README.md](lab-suporte/README.md) | Guia técnico detalhado, arquitetura de módulos e instalação |
| [lab-suporte/docs/README.md](lab-suporte/docs/README.md) | Índice completo da pasta `docs/` |
| [CHANGELOG.md](CHANGELOG.md) | Resumo de versões em formato Keep a Changelog |
| [lab-suporte/docs/MUDANCAS.md](lab-suporte/docs/MUDANCAS.md) | Histórico técnico completo por módulo (v3.2 → v6.0.0) |
| [lab-suporte/docs/COBERTURA.md](lab-suporte/docs/COBERTURA.md) | Cobertura automatizada de roteiros, caminhos e imagens |
| [lab-suporte/docs/RELATORIO.md](lab-suporte/docs/RELATORIO.md) | Evidências de validação e roteiro de homologação física |
| [lab-suporte/docs/REFERENCIAS.md](lab-suporte/docs/REFERENCIAS.md) | Fontes oficiais utilizadas na revisão técnica |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Como contribuir, padrões de código e regras editoriais |
| [SECURITY.md](SECURITY.md) | Arquitetura de privacidade e reporte de vulnerabilidades |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Código de conduta da comunidade |

## Licença e autoria

Distribuído sob a licença **[MIT](LICENSE)**.  
Desenvolvido por **Luiz Artur Conceição** ([@luiiz2](https://github.com/luiiz2)).
