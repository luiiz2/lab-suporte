# Lab de Suporte

**Guia operacional de suporte técnico presencial para estações Windows 10 e 11 — 100 roteiros diretos ao diagnóstico, 307 soluções práticas passo a passo, 64 guias visuais anotados com zoom (telas reais do Windows 11, 13 saídas de terminal e 11 fotos de partes físicas), PWA offline-first com carregamento dividido e sessão estritamente em memória.**

**App publicado:** https://luiiz2.github.io/lab-suporte/ · **Versão:** 3.1 · **Autor:** Luiz Artur

<p>
  <img src="lab-suporte/docs/telas/inicio.png" alt="Tela inicial no celular com 100 roteiros e filtros" width="245">
  <img src="lab-suporte/docs/telas/diagnostico.png" alt="Diagnóstico direto na Pergunta 1 com comando e guia visual" width="245">
  <img src="lab-suporte/docs/telas/solucao.png" alt="Tela de solução prática passo a passo" width="245">
</p>

## O problema que resolve

No atendimento presencial de suporte N1/N2, técnicos alternam entre anotações soltas, comandos de memória e jargões dispersos — aumentando o tempo de atendimento e favorecendo registrar suposições como causas confirmadas.

O **Lab de Suporte** organiza o atendimento direto no celular (Android ou iPhone) e no desktop, com **explicações simplificadas ao lado dos termos técnicos**, sem executar comandos nem coletar dados da estação atendida:

- **100 roteiros diretos ao ponto** (**212 perguntas**, **307 soluções práticas passo a passo**, **319 caminhos completos**, **149 exemplos reais na tela** sem fallback robótico e **64 guias visuais anotados `.webp`** com toque para ampliar), organizados em **7 filtros de categoria**:
  - **Rede e VPN (17):** Wi-Fi, cabo, instabilidade, IP/DHCP, DNS, proxy/407, sinal/roaming, portal cativo, MAC/802.1X, velocidade/link 100 Mbps, IPv6, VPN, split tunnel/rotas, perfil Público, ponto de parede, pasta de rede, SFTP/FTPS e certificado/HTTPS.
  - **Acesso e contas (13):** login/bloqueio, domínio/AD, MFA/autenticador, PIN/Windows Hello, senha expirada/remota, perfil temporário, UAC/admin, Entra ID/SSO, RDP, cache de credenciais, GPO, ativação do Windows e troca de usuário bloqueado.
  - **Impressão (10):** fila/offline, compartilhada, scanner/SMB, papel atolado, qualidade/toner, Spooler parando, impressora térmica/etiquetas, liberação por crachá/PIN, Print to PDF e frente e verso/cor/bandeja.
  - **Sistema (16):** lentidão, tela azul/BSOD, Windows Update, BitLocker, loop de reparo automático, inicialização lenta, Explorer/barra travada, menu Iniciar/busca, antivírus/Defender, relógio/NTP, unidade C: cheia, notificações/Foco, copiar/colar, teclado ABNT2, acessibilidade e aplicativos padrão.
  - **Equipamentos (18):** monitor sem imagem, não liga, superaquecimento, RAM, SSD/HD, drivers, Bluetooth, Dock/múltiplos monitores, teclado/mouse USB, bateria/carregador, touchpad, teclado de notebook, USB-C/energia, tela piscando, suspensão/hibernação, biometria, pendrive/DLP e ruídos/cooler.
  - **Áudio e vídeo (10):** sem som, microfone, reuniões (Teams/Zoom/Meet), webcam, eco/microfonia, headset P2/USB, projetor/TV de sala, compartilhamento de tela, som baixo/um lado e vídeo travando.
  - **Aplicativos (16):** e-mail/Outlook, sistema web, OneDrive, Excel, licença Office/365, navegador/cache, PDF/assinatura, Teams chat, SharePoint, anexos grandes/bloqueados, calendário, assinatura/Novo Outlook, app congelado, instalação/Portal da Empresa, arquivo em uso na rede e ZIP/RAR.
- **Fluxo direto Diagnóstico → Solução prática:** ao tocar em qualquer problema, o app abre direto na **Pergunta 1** (sem formulário inicial obrigatório). Botões com rótulos diretos (ex.: *Wi-Fi (sem fio)* vs *Cabo de rede*) eliminam perguntas ambíguas. Cada resultado entrega causa explicada, passo a passo executável no Windows 10/11, comando pronto para copiar, como confirmar se resolveu e quando escalar.
- **Texto para chamado 100% opcional (sem inventar protocolo):** o app não gera códigos fictícios (`LS-...`). Só se o técnico precisar registrar no sistema oficial, clica em **Gerar texto para chamado (opcional)** na tela de solução, preenche o que quiser (inclusive nº de chamado real) e copia no formato **Completo** ou **Compacto** com botão **Limpar cópia**.
- **64 guias visuais anotados (100% offline):** telas reais do Windows 10/11 (Configurações, MMC/Serviços, Painel de Controle, WinRE, Chrome, Teams, OneDrive), **13 saídas autênticas de CMD e PowerShell** (`ipconfig /all`, `ipconfig /release /renew /flushdns`, `netsh winsock/int ip reset`, `ping`, `nslookup`, `netsh wlan`, `Get-NetAdapter`, `Test-NetConnection`, `dsregcmd`, `Get-Service`/`Restart-Service`, `w32tm`, `DISM`/`sfc`, `gpupdate`/`gpresult` e `net use`) e **11 fotos reais anotadas de partes físicas** (portas e conectores, traseira do monitor e do gabinete desktop, conector RJ-45 T568B e LEDs da porta, peças internas RAM/SSD/CMOS/cooler, entradas e saídas de ar do notebook, teclado ABNT2, tampa física da webcam/headset P2/dongle USB, multifuncional, vidro do ADF/toner/roletes e sinais físicos de risco), todos com zoom (lightbox) e legenda numerada.
- **11 ferramentas de campo com linguagem acessível:** 27 comandos CMD/PowerShell + construtor seguro de destino/porta (sanitizado contra shell injection), calculadora IPv4 explicada + comparador de gateway, conversor CIDR com hosts, 16 portas + 8 códigos HTTP, IPs privados/especiais + **analisador de MAC** (detecção de MAC aleatório), pinagem RJ-45 visual T568A/T568B, hardware + conversor Bytes/MB/GB/GiB, 4 checklists, glossário didático (27 termos), guia de 22 códigos de erro com link ao roteiro e inventário temporário.
- **Treinamento independente:** 18 cenários corporativos em 3 níveis (Iniciante, Intermediário, Avançado) com correção explicada e revisão completa das condutas.

## Privacidade, resiliência e otimização

| Pilar | Como funciona |
| --- | --- |
| **Somente em memória (RAM), sem histórico** | Não existe aba de histórico nem gravação em disco. O atendimento em andamento, o inventário temporário e os checklists existem apenas na página aberta e só são apagados ao concluir/descartar, recarregar/fechar a página (`pagehide`) ou tocar em **Encerrar sessão** — sem exclusão automática por tempo. |
| **Tela oculta e área de transferência** | Botão **Ocultar** esconde instantaneamente o DOM e o título da aba (`Tela oculta`) durante o atendimento; **Encerrar sessão** limpa tudo em um toque; **Limpar cópia** apaga o texto copiado. Sem exportação CSV ou backup JSON. |
| **Limpeza de legado e CSP** | Remove chaves antigas do `localStorage` ao abrir, aplica política CSP sem conexões externas, `no-referrer`, `autocomplete="off"` e validação de segurança no build (`pack.mjs`). |
| **Resiliência e performance** | TypeScript `strict`, busca O(1) pré-normalizada com `useMemo`, `depth()` memoizado em DAG, `ErrorBoundary` com recuperação em memória e aviso seguro de atualização da PWA. |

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

Validação completa (**Oxlint**, **116 testes Vitest** incluindo coerência comando ↔ guia visual, build de produção com code-splitting + HTML portátil com 64 imagens `.webp` embutidas e **Playwright E2E** no Chrome em 10 larguras cobrindo 100 roteiros, 319 caminhos e 438 saídas parciais):

```sh
cd lab-suporte
npm run lint
npm test
npm run build
npm run test:e2e
```

## Estrutura e documentação

- [`lab-suporte/`](lab-suporte/) — código-fonte modular (`App.tsx`, `Session.tsx`, `VisualGuide.tsx`, `Inventory.tsx`, `Tools.tsx`, `Guide.tsx`, `Training.tsx`, `ErrorBoundary.tsx`, `flows.ts`, `additional.ts`, `catalog/*.ts`, `assets/visuals/*.webp`, `examplesData.ts`, `library.ts`, `subnet.ts`, `utils.ts`, `storage.ts`)
- [`lab-suporte/README.md`](lab-suporte/README.md) — guia detalhado de uso, arquitetura e situação do projeto
- [`lab-suporte/docs/RELATORIO.md`](lab-suporte/docs/RELATORIO.md) — relatório técnico de validação e roteiro de homologação
- [`lab-suporte/docs/REFERENCIAS.md`](lab-suporte/docs/REFERENCIAS.md) — referências técnicas utilizadas nos roteiros
- [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) — pipeline de verificação e deploy no GitHub Pages
