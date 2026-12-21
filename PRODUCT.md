# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** N1 and N2 IT support technicians performing live, on-site or deskside technical troubleshooting across Windows 11, Linux, macOS, corporate networks, Active Directory, and Microsoft 365 environments.
- **Secondary users:** Beginner IT support technicians learning structured troubleshooting workflows through the optional **Modo iniciante** (inline glossary chips, simplified explanations, and practice cases).
- **Situation & job:** Technicians open the app on a phone (often one-handed while standing next to a user's workstation) or desktop to isolate root causes step by step, verify commands and real screenshots, follow standard operating procedures (SOPs), and optionally copy a clean ticket summary into their official ticketing system.

## Product Purpose

Lab de Suporte replaces scattered notes and ad-hoc searches with a single, 100% offline guided troubleshooting and field reference web app (installable PWA plus portable single-file HTML `Lab-de-Suporte.html`). Success means a technician can complete triage faster, verify evidence accurately without guessing or running destructive commands, and leave zero sensitive user or ticket data behind on the device when the session ends.

## Positioning

Unlike generic IT wikis, cloud-dependent ticketing portals, or remote-execution tools, Lab de Suporte runs strictly offline with zero external network calls, executes nothing on the target machine, keeps all diagnostic drafts, checklists, and procedure progress strictly in page memory (wiped on exit or reload), and pairs every troubleshooting route with traceable official screenshots, Windows 11 captures, hardware references, or didactic diagrams.

## Operating Context

- **App root:** `lab-suporte/` (React + TypeScript + Vite PWA deployed at `https://lab-suporte.vercel.app/` and packaged into `lab-suporte/Lab-de-Suporte.html`).
- **Real usage environment:** Live deskside and field support on smartphones (320px+ viewports, fast one-handed operation) and desktop screens (up to 1366px+), frequently in restricted corporate networks or offline/airplane mode.
- **Core workflows:** 5 main tabs — **Diagnóstico** (150 guided flows: 106 N1 + 44 N2 across 12 categories, 358 questions with Normal vs. Abnormal examples, 504 solutions), **Procedimentos** (42 SOPs across 7 specialties, 19 N1 + 23 N2, 107 strict `commandId`-mapped commands), **Ferramentas** (11 field tools including 60 CMD/PowerShell/Bash commands with 148 interpretation guides, 47 glossary terms, IPv4/CIDR and MAC tools, hardware atlas, and multi-vendor matrix), **Treino** (83 cases: 33/25/25 + 18 multi-step corporate simulations), and **Guia**.

## Capabilities and Constraints

- **100% offline-first & zero external transmission:** Strict CSP (`connect-src 'self'`, `no-referrer`), service worker caching, and self-contained offline assets (121 bundled images).
- **Strict in-memory session privacy:** Diagnostic state, checklists, and procedure progress must never be written to `localStorage`, `sessionStorage`, or `IndexedDB`, and must clear on `pagehide`, `pageshow (persisted)`, or reload. Only neutral UI preferences (`lab-tema`, `lab-iniciante`) may persist locally.
- **One-handed mobile ergonomics:** Primary controls, choices, search, and session actions must stay fast and reachable one-handed on phones during live support.
- **Language:** Portuguese (`pt-BR`) throughout the UI, flows, tools, and copyable ticket output.
- **Operational safety & honesty:** Never invent ticket/protocol numbers; never include destructive commands (`ipconfig /release`, `netsh` resets, `rm -rf`, `chmod 777`, clearing print spooler folders); never simulate fake OS menus when real official captures, hardware references, or labeled didactic diagrams are required.
- **Dual distribution:** Must continue building cleanly both as a static PWA (`lab-suporte/dist/`) and as the single portable HTML file (`lab-suporte/Lab-de-Suporte.html`).

## Brand Commitments

- **Name:** Lab de Suporte (authored by Luiz Artur Conceição).
- **Voice:** Direct, calm, practical Brazilian Portuguese technical guidance — clear enough for N1/beginners without being verbose, and explicit about verification and escalation boundaries.
- **Existing assets:** Brand icons (`lab-suporte/public/icon.svg`, `icon-192.png`, `icon-512.png`), 121 bundled visual references under `lab-suporte/src/assets/` (`official/`, `support/`, `windows11/`, `visuals/`, `diagrams/`), and official manufacturer documentation links.

## Evidence on Hand

- 150 audited troubleshooting flows (`lab-suporte/src/flows.ts`, `additional.ts`, `src/catalog/`), 42 SOPs (`lab-suporte/src/procedures/data.ts`), 83 training cases and 18 simulations (`lab-suporte/src/training/`), 60 commands with 148 guides (`lab-suporte/src/commandGuides.ts`), 47 glossary terms (`lab-suporte/src/library.ts`), and 10 vendor profiles (`lab-suporte/src/vendorMatrix.ts`).
- Documented validation trails in `lab-suporte/docs/COBERTURA.md`, `VALIDACAO-WINDOWS.md`, `VALIDACAO-APPS.md`, `VALIDACAO-V5.md`, `VALIDACAO-IMAGENS-V5.md`, and `RELATORIO.md`.
- Automated validation suite: Oxlint (83 files), 207 Vitest tests (including strict `commandId` integrity across all 42 SOPs), catalog audit (`audit-catalog.mjs`), and Playwright E2E (`verify.cjs`) covering all 150 flows and 10 viewport widths (320px–1366px).
- **Absences not to fabricate:** Do not invent user testimonials, enterprise adoption metrics, SLA guarantees, or unverified device/model error codes.

## Product Principles

1. **Speed to accurate triage on a phone:** Every screen prioritizes quick scanning, low friction, and one-handed action during live support.
2. **Evidence before action:** Show what normal vs. abnormal looks like and require safe verification before recommending fixes or escalation.
3. **Zero data residue:** Session privacy in memory is a hard architectural guarantee, never an optional setting.
4. **Offline reliability everywhere:** All guidance, commands, and visual references work identically with zero connectivity.
5. **Traceable honesty over simulation:** Distinguish real manufacturer captures, hardware guides, and didactic diagrams clearly; never fabricate protocols, screenshots, or destructive shortcuts.

## Accessibility & Inclusion

- Keyboard navigation across tabs, categories (arrow keys, `Home`, `End`), shortcuts (`/`, `1`, `2`, `Esc`), and lightbox focus return (tested in `lab-suporte/src/accessibility.test.tsx` and `verify.cjs`).
- Responsive without horizontal overflow from 320px to 1366px, light and dark themes (`data-theme`), and screen-reader support (NVDA, VoiceOver, TalkBack as homologation targets).
