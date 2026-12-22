# Histórico de Mudanças — Lab de Suporte (v3.2 → v3.3 → v4.0 → v5.0 → v5.0.1 → v5.1 → v6.0.0)

**Data:** 20 de dezembro de 2026  
**Projeto:** Lab de Suporte (PWA 100% offline na [Vercel](https://lab-suporte.vercel.app/) + HTML portátil `Lab-de-Suporte.html`)  
**Commits de referência:** `1b6da24` (v3.2.0) → `779b2a4` (v3.3.0) → `43b6632` (v4.0.0) → `5ae96df` (v4.0.1) → `04ee68e` (v4.0.2) → `d3f2b6c` (v5.0.0) → `1a19efb` (v5.0.1) → `bb88500` (v5.1.0) → `6443a2c` → `5e1db24` → **v6.0.0**

---

## 1. Visão geral da evolução

O aplicativo evoluiu de um guia de atendimento N1 focado em Windows para uma **plataforma completa de diagnóstico, aprendizado técnico e operação N1/N2**, mantendo execução **100% offline**, **privacidade estritamente em memória** e **zero dependência externa**.

| Indicador | v3.2.0 | v3.3.0 | v4.0.2 | v5.0.1 | v6.0.0 | Evolução até v6.0.0 |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Roteiros de diagnóstico | 100 | 100 | 150 | 150 | **150** | 106 N1 + 44 N2 com busca leiga e Plano B |
| Categorias de problemas | 7 | 7 | 12 | 12 | **12** | 12 categorias + Problemas comuns + legenda de filtros |
| Perguntas de diagnóstico | 212 | 212 | 358 | 358 | **358** | 100% com explicação, dica e Normal vs. Anormal |
| Soluções práticas | 307 | 307 | 504 | 504 | **504** | Comando por `commandId` exato e resumo limpo |
| Caminhos completos / Saídas parciais | 319 / 438 | 319 / 438 | 514 / 728 | 514 / 728 | **514 / 728** | 100% dos 150 roteiros com referência visual |
| Explicações estruturadas + Normal vs. Anormal | 149 exemplos | 212 / 212 | 358 / 358 | 358 / 358 | **358 / 358** | 100% de cobertura em todas as perguntas |
| Imagens ativas no bundle offline | 64 | 74 | 86 | 111 | **121** | +`cmd-ipconfig-renew.webp`, `cmd-nslookup.webp` e diagramas físicos |
| Biblioteca de procedimentos (SOPs) | — | — | 42 | 42 | **42** | 19 N1 + 23 N2; 109/109 comandos com `commandId` estrito |
| Abas na aba Ferramentas | 11 | 11 | 12 | 11 | **11** | Inventário sem persistência removido na v5.1 |
| Comandos na biblioteca (CMD / PS / Bash) | 38 | 38 | 60 | 60 | **60** | Avisos antes de `Copiar` + bloqueio em host/porta inválidos |
| Guias de interpretação de comandos | — | 38+ | 71 | 71 | **151** | +80 guias dedicados (todos os SOPs e fluxos sem fallback genérico) |
| Códigos de erro / Glossário | 22 / 27 | 22 / 27 | 36 / 37 | 36 / 37 | **36 / 47** | +10 termos básicos N1 + `eventvwr.msc` em Códigos de erro |
| Perfis de fabricantes (PCs + Impressoras) | — | — | 10 | 10 | **10** | Dell, Lenovo, HP, Acer, Apple, Brother, Epson, Ricoh, Kyocera |
| Situações práticas no Treinamento | 18 | 48 | 75 | 75 | **83** | 33 Iniciante, 25 Intermediário, 25 Avançado |
| Simulações corporativas multi-etapa | — | 12 | 18 | 18 | **18** | 12 N1 + 6 N2 com debriefing por competência |
| Testes automatizados (Vitest) | 128 | 133 | 187 | 192 | **207** | 8 arquivos · 0 avisos no Oxlint (83 arquivos) |
| Arquivo portátil `Lab-de-Suporte.html` | ~4,8 MB | 5,24 MB | 6,55 MB | 6,83 MB | **7,47 MB** | 121/121 imagens embutidas e otimizadas |

---

## 2. Versão 3.3.0 — Aprendizado técnico (`779b2a4`)

Foco em transformar cada atendimento em um momento de aprendizagem prática para técnicos em formação e N1:

1. **Explicação detalhada do motivo de cada verificação**
   - Criada a camada didática estruturada em `src/learning/` (`types.ts`, `batch1.ts` a `batch4.ts`, `index.ts`) cobrindo **100% das perguntas**.
   - Cada etapa explica explicitamente: **Objetivo da verificação**, **O que confirma ou elimina** e **Risco de pular esta etapa**.

2. **Exemplos de resultados normais e anormais**
   - Reformulado `src/Examples.tsx` para apresentar sempre o comparativo lado a lado de **Saída / sinal normal** versus **Saída / sinal anormal**, com leitura objetiva e dica de campo — sem induzir respostas mecânicas.

3. **Orientação sobre como interpretar comandos**
   - Criados `src/commandGuides.ts` e `src/CommandInterpreter.tsx`, integrados inline tanto durante o diagnóstico (`Session.tsx`) quanto na aba **Ferramentas › Comandos** (`Tools.tsx`) e nos **Procedimentos** (`Procedures.tsx`).
   - Cada comando exibe privilégio necessário, anatomia de flags, o que observar na saída, exemplo normal vs. erro e pegadinhas comuns.

4. **Modo Iniciante e explicações dedicadas**
   - Adicionado o botão de **Modo iniciante** no cabeçalho (`App.tsx`) e na aba **Guia** (`Guide.tsx`), salvo apenas como preferência neutra (`lab-iniciante`).
   - Exibe dicas diretas na própria pergunta, chips clicáveis do glossário inline (sem perder o progresso do atendimento) e a trilha **Primeiros passos para técnicos iniciantes**.

5. **Identificação visual de componentes físicos (Atlas Visual de Hardware)**
   - Criado `src/hardwareVisuals.ts` com **11 fichas interativas** na aba **Ferramentas › Hardware**, incluindo como identificar cada componente, com o que não confundir, cuidados de segurança e link direto para os roteiros relacionados.
   - Adicionados **10 novos diagramas físicos `.webp`** (303,6 KB no total):
     - `hw-video-connectors` (HDMI, DisplayPort, VGA, DVI, USB-C DP)
     - `hw-usb-power-ports` (USB-A, USB-C dados vs. PD/Thunderbolt)
     - `hw-ram-modules` (DIMM vs. SO-DIMM, chanfros DDR4/DDR5)
     - `hw-storage-drives` (HDD 3,5", SSD 2,5" SATA, M.2 SATA B+M vs. NVMe M)
     - `hw-motherboard-map` (slots RAM, M.2, PCIe, pilha CMOS CR2032, conectores)
     - `hw-power-supply-cables` (etiqueta `V × A = W`, fontes e cabos)
     - `hw-status-leds` (LED Power fixo/piscando, Caps Lock, disco, RJ-45)
     - `hw-network-physical` (RJ-45, patch cord, keystone/tomada etiquetada, patch panel)
     - `hw-laptop-bottom-ports` (entradas de ar, Service Tag/Serial, pinhole de bateria)
     - `hw-printer-sensors-rollers` (bandeja, guias, roletes, unidade fusora quente)

6. **Simulador de atendimentos corporativos**
   - Criados `src/training/Simulator.tsx` e `src/training/simulations.ts` com simulações multi-etapa (4+ decisões encadeadas por chamado), consequências imediatas por escolha (*Conduta recomendada*, *Aceitável com ressalvas*, *Arriscada*) e debriefing final em **Triagem**, **Segurança** e **Resolução**.

---

## 3. Versão 4.0.0 — Expansão profissional (`43b6632`)

Foco em elevar o aplicativo para suporte corporativo **N1/N2**, infraestrutura, identidade, nuvem, Linux e padronização operacional:

### 3.1. Navegação, filtros e modelo de dados
- Navegação expandida para **5 abas**: **Diagnóstico · Procedimentos · Ferramentas · Treino · Guia** (layout responsivo validado em 10 larguras de `320 px` a `1366 px`).
- Tela inicial com **12 categorias** + novos filtros por **Nível (`N1 + N2`, `N1`, `N2`)** e por **Plataforma (`Windows`, `Linux`, `Rede/Infra`, `Nuvem/M365`, `Multiplataforma`)**.
- Gerador automático `sync-catalog.mjs` (`npm run sync:catalog`) para sincronizar `src/catalogIndex.ts` com todos os metadados dos 150 roteiros.
- Seletor de sistema no gerador opcional de chamado (`Session.tsx`) ampliado para Linux (Ubuntu/Debian/RHEL/Fedora), macOS, Microsoft 365 e Rede/Infra.

### 3.2. 50 novos roteiros profissionais em 7 novos módulos

1. **Redes corporativas avançadas (`src/catalog/corpNetwork.ts` — 8 roteiros N2)**
   - Autenticação 802.1X / NAC bloqueada
   - VLAN incorreta ou sem acesso entre segmentos
   - DNS corporativo (split-horizon, sufixos e SRV)
   - Proxy corporativo, PAC e inspeção SSL/TLS
   - VPN avançada (split-tunnel, conflito de faixa e DNS)
   - Alta latência, jitter e perda de pacotes (ERP/Voz)
   - Conflito de IP, escopo DHCP esgotado e Relay
   - Sistemas travam só em anexos ou telas grandes (MTU)

2. **Infraestrutura de redes (`src/catalog/networkInfra.ts` — 6 roteiros N2)**
   - Ponto de rede morto, patch panel e cabeamento
   - Switch de acesso, porta err-disable e PoE
   - Wi-Fi corporativo, Access Points e roaming
   - Bloqueio de firewall corporativo, NAT e portas
   - Nobreak (UPS), energia de rack e contingência de link
   - Telefone IP / VoIP sem registro ou voz picotada

3. **Active Directory e identidade corporativa (`src/catalog/identityAd.ts` — 8 roteiros N2)**
   - Relação de confiança quebrada com o domínio
   - Falha de autenticação Kerberos / NTLM
   - Bloqueio recorrente de conta no Active Directory
   - GPO não aplicada ou conflito de políticas
   - Entra ID, Hybrid Join e Primary Refresh Token (SSO)
   - Bloqueio por Acesso Condicional ou MFA corporativo
   - Alteração de grupo ou senha não reflete na estação
   - Certificado corporativo (AD CS / autoenrollment) ausente ou expirado

4. **Microsoft 365 e colaboração (`src/catalog/microsoft365.ts` — 8 roteiros N1/N2)**
   - E-mail devolvido (NDR) e fluxo Exchange Online
   - Caixa compartilhada ou calendário delegado não sincroniza
   - Novo Outlook vs. Outlook Clássico: perfil, OST e suplementos
   - Teams corporativo: tenant, presença, políticas e chamadas
   - OneDrive/SharePoint: caminho longo, limites e conflitos
   - Acesso negado ou compartilhamento no SharePoint Online
   - Produto não licenciado e ativação Microsoft 365
   - Microsoft Intune / Portal da Empresa não sincroniza

5. **Equipamentos multi-fabricante (`src/catalog/multiVendor.ts` + `src/vendorMatrix.ts` — 4 roteiros N2 + 10 perfis)**
   - Diagnóstico embarcado e códigos de LED/bipe (Dell/Lenovo/HP)
   - Dock USB-C / Thunderbolt corporativa (Dell, Lenovo, HP)
   - Suporte básico a Mac (macOS) em rede corporativa
   - Triagem avançada em impressoras (HP, Brother, Epson, Ricoh, Kyocera)
   - Nova aba **Ferramentas › Multi-fabricante** com teclas de BIOS/Boot, diagnósticos embarcados (ePSA, Lenovo Diagnostics, HP UEFI, Apple Diagnostics), utilitários oficiais e códigos de LED/erro de 5 marcas de computadores e 5 marcas de impressoras.

6. **Introdução ao suporte Linux (`src/catalog/linuxSupport.ts` — 8 roteiros N1/N2)**
   - Sem rede, Wi-Fi ou DNS no Linux
   - Estação Linux lenta (CPU, RAM ou disco)
   - Serviço parado ou falha no boot (systemd)
   - Permissão negada em arquivos, pastas ou sudo no Linux
   - Erro ao instalar ou atualizar pacotes (apt / dnf)
   - Disco cheio, pendrive ou pasta de rede SMB/NFS no Linux
   - Impressora não imprime no Linux (CUPS)
   - Acesso SSH, áudio (PipeWire) e vídeo (Wayland/X11) no Linux

7. **Cenários avançados de atendimento N2 (`src/catalog/advancedN2.ts` — 8 roteiros N2)**
   - Análise estruturada de causa raiz no Visualizador de Eventos
   - Investigação N2 de Tela Azul (BSOD) e coleta de Minidump
   - Perfil corrompido e migração segura de estação
   - Conflito de EDR/Antivírus ou controle de aplicativos
   - Gargalo intermitente de I/O, disco e vazamento de memória
   - Recuperação avançada de inicialização (WinRE) sem perder dados
   - Gestão de problema: falha recorrente em múltiplos usuários
   - Pacote de escalonamento técnico N2 → N3 / Fornecedor

### 3.3. Nova Biblioteca de Procedimentos — 42 SOPs em 7 especialidades
Implementada em `src/Procedures.tsx` e `src/procedures/data.ts`, com busca, filtro por especialidade e nível, pré-requisitos, privilégios, risco, comandos com interpretador, marcação de progresso somente em memória, critérios de validação, plano de reversão (rollback) e link direto para os diagnósticos relacionados:

- **Redes e Infraestrutura (6):** Diagnóstico em camadas (L1→L7); Renovação controlada de IP/DNS; Triagem de ponto/patch/PoE; Coleta de evidências para firewall/proxy; Diagnóstico de VPN split-tunnel e rotas; **Diagnóstico de Wi-Fi corporativo instável, banda 5/6 GHz e roaming (`netsh wlan`)**.
- **Active Directory e Identidade (6):** Investigação de bloqueio recorrente de conta AD; Auditoria de GPOs (`gpresult`/SYSVOL); Validação de relação de confiança; Diagnóstico de Entra ID híbrido e SSO (`dsregcmd /status`); Sincronização NTP/Kerberos; **Pós-troca de senha em home office/VPN e renovação de grupos (`whoami /groups`)**.
- **Microsoft 365 e Colaboração (6):** Recriação controlada de perfil Outlook; Limpeza segura de cache/dispositivos do Teams; Recuperação de sincronização OneDrive/SharePoint; Triagem de NDR e quarentena Exchange Online; Validação de conformidade Intune; **Alternância e recuperação entre Outlook Clássico e Novo Outlook**.
- **Windows Avançado N2 (6):** Coleta correlacionada no Event Viewer por timestamp; Integridade com DISM e SFC; Triagem N2 de BSOD e Minidump; Migração segura de estação (backup + BitLocker); Recuperação controlada no WinRE; **Recuperação segura de Perfil Temporário (`C:\Users\TEMP`) preservando dados**.
- **Hardware e Multi-fabricante (6):** Diagnóstico embarcado e Service Tag; Inspeção física de portas, dock e potência de fonte; Triagem segura de RAM e SSD M.2/SATA; Manutenção e desatolamento seguro em impressora laser; Integração básica de Mac corporativo; **Correção de impressora Offline (porta WSD → TCP/IP) e Spooler**.
- **Linux Corporativo (6):** Triagem de rede, rota e DNS (`nmcli`/`ip`/`resolvectl`); Diagnóstico `systemd`/`journalctl`; Análise de lentidão e disco (`df`/`du`/`free`); Revisão segura de permissões e grupos (`ls -la`/`id`); Diagnóstico de impressão CUPS (`lpstat`); **Diagnóstico e reparo seguro de pacotes Linux (`apt` / `dnf`)**.
- **Segurança e Operações (6):** Triagem de phishing/malware sem apagar evidências; Protocolo de privacidade em atendimento presencial; Tratamento seguro de alerta BitLocker/TPM; Coleta de evidências em conflito legítimo com EDR; Protocolo de escalonamento N1 → N2 → N3; **Validação de identidade e prevenção de engenharia social em reset de senha/MFA**.

### 3.4. Ferramentas ampliadas (12 abas)
- **Comandos:** ampliado para **60 comandos** com novo filtro **Bash (Linux)** ao lado de CMD e PowerShell, todos com guia de interpretação.
- **Cabeamento e Infra:** ganhou tabelas de referência para categorias de cabo (Cat5e, Cat6, Cat6A), padrões PoE (`802.3af/at/bt`), canais Wi-Fi (2,4 / 5 / 6 GHz) e modelo OSI aplicado ao suporte.
- **Multi-fabricante:** nova aba com os 10 perfis de PCs e impressoras + guias visuais dedicados.
- **Códigos de erro e Glossário:** ampliados para 36 códigos de erro (AD, M365, Linux, 802.1X) e 37 termos técnicos.

---

## 4. Otimização de perguntas e +12 novos guias visuais

A partir do feedback de uso direto no aplicativo, todos os 150 roteiros passaram por revisão semântica e visual:

- **Eliminação de perguntas repetitivas ou óbvias:**
  - `Sem internet`: unificada a checagem de saída externa por IP e navegação limpa, removendo etapa redundante (`rede.web`).
  - `Impressora não imprime`: unificada verificação de instalação + status Online/Offline (`impressora.online` removida), separada claramente a conexão (USB vs. Rede) e eliminada a repetição entre verificação da fila e página de teste.
  - `Computador lento`: eliminada a dupla pergunta sobre boot vs. programa específico e a dupla leitura de Disco vs. RAM no Gerenciador de Tarefas; cada pergunta agora valida um sinal objetivo único.
  - `Unidade C: sem espaço livre` (`c_cheio`): removida etapa óbvia perguntando se o disco está cheio dentro do próprio roteiro de disco cheio — já inicia mapeando onde está o consumo.
  - `Rede classificada como Pública` (`redepublica`): removida etapa redundante confirmando se é Pública — já inicia separando Domínio AD vs. Workgroup.
  - `Acessibilidade`, `Suspensão`, `Atolamento`, `Portal cativo`, `Ponto de rede`, `USB-C`, `E-mail devolvido (NDR)` e `OneDrive/SharePoint (limites)`: perguntas reescritas para evitar reformular a mesma escolha em duas etapas seguidas.
  - **Zero perguntas extensas (>135 caracteres) e botões de escolha claros:** todas as 22 perguntas muito longas foram reescritas para leitura rápida no celular, e perguntas de escolha A vs. B (`acesso_condicional`, `proxy_ssl`, `firewall_nat`, `nobreak_rack`, `teams_corporativo`, `sharepoint_permissoes`, `linux_pacotes`, `defender`) passaram a exibir botões descritivos diretos no lugar de `Sim` / `Não`.
  - **Soluções mais acionáveis (+12 comandos copiáveis, total 296):** todas as 12 soluções que mencionavam comandos sem botão Copiar (`devmgmt.msc`, `eventvwr.msc`, `services.msc`, `Get-NetConnectionProfile`, `netsh wlan show interfaces`, `tracert`, `Test-ComputerSecureChannel`, `klist`) agora oferecem cópia em 1 toque + guia de interpretação inline, e `bitlocker.resolvido` foi expandida para 4 passos completos com prevenção.
  - Auditoria automatizada confirmou **0 perguntas duplicadas**, **0 perguntas > 135 caracteres**, **0 soluções com 2 ou menos passos**, **0 soluções citando comando sem botão Copiar**, **0 chaves órfãs** no conteúdo didático e **0 etapas sem guia visual** em todos os 150 roteiros.

- **12 novos guias visuais `.webp` dedicados (285,2 KB no total, elevando o acervo para 86 imagens):**
  - `win-onedrive-web` — Comparativo OneDrive Web vs. cliente sincronizado
  - `n2-network-osi-vlan` — Segmentação de VLANs, 802.1X e camadas OSI
  - `n2-infra-rack-switch` — Rack corporativo, patch panel, switch PoE e UPS
  - `n2-ad-kerberos` — Diagnóstico AD (`klist`, `nltest`, `whoami /groups`, canal seguro)
  - `n2-m365-ndr` — Anatomia de NDR Exchange Online (5.1.1 / 5.2.2 / 5.7.1)
  - `n2-intune-compliance` — Portal da Empresa, conformidade Intune e Acesso Condicional
  - `n2-vendor-bios-epsa` — Diagnóstico embarcado multi-fabricante (ePSA / Lenovo / HP)
  - `n2-macos-network` — Suporte de rede, SMB e impressão em macOS corporativo
  - `n2-resmon-minidump` — Monitor de Recursos (I/O e RAM) e coleta de Minidump BSOD
  - `n2-linux-network` — Terminal Linux de rede (`ip`, `nmcli`, `resolvectl`, `ping`)
  - `n2-linux-systemd` — Terminal Linux de serviços e logs (`systemctl`, `journalctl`)
  - `n2-linux-cups-perm` — Terminal Linux de permissões e impressão (`ls -la`, `lpstat`, `df`)

---

## 5. Reformulação do Treinamento (mais volume e maior dificuldade)

Atendendo ao pedido de aumentar a quantidade e o nível de desafio das situações de treino — inclusive no nível Iniciante — sempre priorizando ocorrências reais mais frequentes:

- **75 situações práticas** (25 Iniciante, 25 Intermediário e 25 Avançado), modularizadas em `src/training/casesIniciante.ts`, `casesIntermediario.ts` e `casesAvancado.ts`.
- **Fim das alternativas “entregues”:** respostas absurdas foram substituídas por erros comuns que técnicos realmente cometem em produção (ex.: rodar `ipconfig /flushdns` com mídia desconectada/APIPA, resetar senha quando o problema é cache offline fora da VPN ou desvio de relógio Kerberos, recriar perfil do Outlook antes de checar “Trabalhar Offline” ou chave “Novo Outlook”, reinstalar driver quando só um PC vê a fila como Offline/WSD, rodar `chkdsk /r` em SSD com `Predictive Failure`).
- **6 novas simulações corporativas N2** adicionadas às 12 de N1 (**18 simulações no total**):
  1. Relação de confiança AD / Kerberos
  2. E-mail devolvido (NDR) no Exchange Online
  3. Switch PoE, VLAN e telefonia VoIP
  4. Estação Linux sem espaço por inodes / CUPS
  5. Dock USB-C/Thunderbolt multi-fabricante
  6. Tela azul recorrente (BSOD) e coleta de Minidump

---

## 6. Revisão editorial e textual completa dos 100 casos base (v4.0.2)

Revisão linha a linha de todos os textos dos 100 casos base (`#1 rede` a `#100 zip`), além dos roteiros Microsoft 365 e explicações didáticas (`src/learning/`), eliminando inconsistências visuais e tipográficas:

- **Fim do Markdown bruto na interface e nos chamados copiados (225 ocorrências removidas):**
  - Removidos todos os `**negrito**` e `` `código` `` literais que vazavam como texto cru em 13 casos base de `src/catalog/appsCloud.ts` (86 textos), nos 8 roteiros de `src/catalog/microsoft365.ts` (143 textos) e em `src/learning/batch2..4.ts` (16 textos).
- **Padronização tipográfica, ortográfica e de atalhos:**
  - Substituídas aspas retas (`"..."`) por aspas tipográficas (`“...”`) em 102 strings de `src/additional.ts` e 51 de `src/learning/batch2.ts`.
  - Uniformizados atalhos (`Windows + ` em 100% dos 262 casos, eliminando `Win + `; `Ctrl + C / Ctrl + V` espaçado), grafias (`e-mail`, `Rede e Internet`, `> 260`, `HDMI vs. DisplayPort`, `172.16–31.x`) e concordância/clareza em textos de justificativa e causa (`rede.externo`, `rede.saida`, `redepublica.start`, `c_cheio.start`, `projetor.ok`, `sistema.outro`, `pasta.mapa`, `som.app`).
- **Renderização segura de trechos de código no Treinamento (`InlineText`):**
  - Adicionado o componente seguro `InlineText` em `src/Training.tsx` (com estilo `.inline-code` em `src/App.css`, sem injeção de HTML) para que os 223 destaques `` `código` `` das 75 situações práticas renderizem como pílulas tipográficas limpas em vez de crases literais.
- **Proteção permanente em testes automatizados:**
  - `src/flows.test.ts` e `src/learning.test.ts` agora falham automaticamente caso qualquer texto dos 150 roteiros ou das 358 entradas didáticas reintroduza `**` ou crases brutas.

---

## 7. Versão 5.0.0 — Redesign UX/UI, Imagens Contextuais por Etapa e Revisão Documental

Evolução estrutural de interface, navegação visual e aderência documental sobre a base `v4.0.2` (`04ee68e`):

### 7.1. Redesign das 5 abas e experiência de campo
- **Início (`src/App.tsx`, `src/Home.css`, `src/App.css`):**
  - Organização do diretório em **Problemas comuns** (12 atalhos principais) seguidos pelas demais categorias sem duplicação.
  - Filtros de categoria, nível e plataforma ocultos sob o botão retrátil **Filtros** (`#home-filters`) com resumo dos filtros aplicados e ação **Limpar filtros**; **Ferramentas relacionadas** recolhível durante a busca.
  - Barra de sessão e abas principais otimizadas para telas estreitas (`<= 650 px`).
- **Diagnóstico (`src/Session.tsx`, `src/sessionLayout.css`, `src/StepText.tsx`):**
  - Layout em duas colunas no desktop (`>= 820 px`): instruções, comando copiável e botões de resposta à esquerda, referência visual dedicada à direita.
  - Componente `StepText` destaca automaticamente combinações de atalhos (`Windows + R`, `Ctrl + Shift + Esc`, etc.) em elementos `<kbd>` sem alterar comandos ou texto copiado.
  - Bloco **Entender a causa** recolhível na tela de solução e **Resumo do diagnóstico** compactado em `<details>` no rodapé da sessão.
- **Procedimentos (`src/Procedures.tsx`, `src/procedures/data.ts`, `src/ProcedureVisual.tsx`, `src/reference.css`):**
  - Filtros de especialidade e nível recolhíveis; etapas dos 42 SOPs exibidas em acordeão com abertura automática da próxima etapa ao concluir o checkbox.
  - Referências visuais adicionadas aos passos dos 42 procedimentos, incluindo visuais dedicados em `ProcedureVisual.tsx` para uso de disco (`/`, `/var`, `/boot`) e fluxos operacionais (`privacy`, `identity`, `handoff`).
- **Ferramentas, Inventário, Treino e Guia (`src/Tools.tsx`, `src/Inventory.tsx`, `src/Training.tsx`, `src/Guide.tsx`):**
  - Abas de ferramentas com rolagem horizontal limpa; seletor unificado `CableViews` em **Cabeamento e Infra** e visual contextual único em **Multi-fabricante**; campo de foto de etiqueta no **Inventário** recolhido em `<details>`.
  - No **Treino**, filtro de tema simplificado para `<select>`, feedback inicial focado na escolha feita e na resposta correta (com demais alternativas em **Ver outras explicações**) e ações de repetição no topo do resultado.
  - **Guia** condensado em 4 passos diretos, aviso de segurança destacado e seções complementares recolhíveis.
- **Busca tolerante a hifens Unicode (`src/tickets.ts`, `src/search.test.ts`):**
  - `normalize()` passa a tratar hifens e travessões Unicode (`\u2010`–`\u2014`), permitindo encontrar `Wi-Fi` ou `Test-NetConnection` mesmo ao colar `Wi‑Fi` ou `Test–NetConnection`.

### 7.2. Sistema de imagens contextuais sem repetição (`StepImages`)
- Criados `src/StepImages.tsx`, `src/stepImages.css`, `src/visuals/stepImages.ts`, `src/visuals/illustrations.ts` e `src/stepImages.test.ts`, além de suporte a modo compacto e cabeçalho customizado em `src/VisualGuide.tsx`.
- **72 exemplos SVG ilustrativos** (com dados fictícios, terminais e telas esquemáticas) somados ao pareamento de 2 referências por etapa garantem que nenhuma etapa exiba a mesma imagem da etapa anterior, com abas compactas (`Exemplo` + guias `.webp`) acima da figura.
- Guardas explícitas evitam exibir telas Windows para comandos Unix/Linux/macOS e evitam sugerir `ipconfig /release` na etapa `rede.dhcp`.
- Suíte E2E (`verify.cjs`) ampliada para validar filtros retráteis, troca de imagem nos procedimentos, não-repetição visual em todos os 150 roteiros e decodificação dos 72+ SVGs de exemplo; capturas de `docs/telas/` atualizadas.

### 7.3. Revisão documental (Windows 11, Aplicativos, M365, AD/Entra e Linux/CUPS)
- **Windows 11 (`docs/VALIDACAO-WINDOWS.md`):** revisão por função em `flows.ts`, `additional.ts`, `networkAccess.ts`, `printSystem.ts`, `hardwareMedia.ts` e `catalogIndex.ts` (87 roteiros, 186 perguntas), removendo referências ao Windows 10 e atualizando fluxos de fila de impressão, Obter Ajuda, `SearchHost.exe`, teste de microfone gravando amostra, associação por extensão e MAC aleatório por perfil Wi-Fi.
- **Aplicativos, M365, AD/Entra, Linux/CUPS e Instalação (`docs/VALIDACAO-APPS.md`):** refinamentos em `appsCloud.ts`, `microsoft365.ts`, `identityAd.ts`, `linuxSupport.ts` e `Guide.tsx` (macros vs. exibição protegida no Excel, fuso/assinaturas no Outlook, cache e saúde da chamada no Teams, recomendação de 300 mil itens no OneDrive, ativação M365/Intune, `Test-ComputerSecureChannel`, `ActivityID` de GPO, separação de estado/aceitação/fila no CUPS, notificações Chrome/Edge, validação PDF no Acrobat e passos de instalação Android/Safari/Edge).
- **Enxugamento editorial:** perguntas mais diretas nos módulos de catálogo e atualização de `lab-suporte/README.md`.
- **Integração de 43 capturas oficiais Microsoft em `.webp` (`src/visuals/official.ts`, `src/visuals/support.ts`, `src/assets/official/`, `src/assets/support/`):**
  - Convertidos os 45 PNGs brutos (4,24 MB) em **43 arquivos `.webp` únicos** (1,08 MB — redução de ~74,5% eliminando 2 duplicatas idênticas entre `official` e `support`).
  - Integrados via botão **Oficial** em `StepImages.tsx` (mapeamento específico por etapa em `supportByStep` + fallback pelos 25 `VisualId`s em `officialByVisual`) e em `ProcedureVisual.tsx`, respeitando o filtro de plataforma (sem telas Windows em roteiros Linux/macOS) e `assetsInlineLimit: 0` em `vite.config.ts`.
  - Protegidos por teste automatizado em `src/stepImages.test.ts` (100% dos 43 WebPs oficiais alcançáveis, zero sobras em disco) e validados em `verify.cjs` (129/129 WebPs decodificados no portátil e no cache PWA offline + alternância interativa para **Oficial**).

---

## 8. Versão 5.0.1 — Imagens reais e rastreáveis, diagramas didáticos, WebP e publicação na Vercel

Revisão consolidada sobre a `v5.0.0` (`ac5feb5`, `3ddf870`, `dfde2b7` e fechamento da `v5.0.1`):

- **Substituição das telas simuladas por referências reais (`src/visuals/stepReferences.ts`, `src/visuals/hardware.ts`, `src/visuals/windowsScreens.ts`, `src/visuals/diagramReferences.ts`):**
  - Removidas as 72 telas SVG simuladas (`src/visuals/illustrations.ts`, `src/ProcedureVisual.tsx` e os templates antigos em `src/VisualGuide.tsx`); o E2E falha caso qualquer `data:image/svg+xml` apareça.
  - Incorporadas **21 capturas reais do Windows 11 em português** (`src/assets/windows11/`), **+24 novas capturas oficiais** Microsoft e WinSCP (`src/assets/support/`), **11 referências físicas de hardware** (`src/visuals/hardware.ts`) e **18 diagramas didáticos** gerados por `scripts/render-diagrams.cjs` a partir de `src/visuals/diagramCatalog.json`, mais a ilustração do leitor de crachá (`securePrintReader.webp`).
  - Garantida ao menos uma referência visual pertinente em **100% dos 150 roteiros** (`src/stepImages.test.ts`), sem exibir telas Windows em roteiros Linux ou macOS.
- **Revisão de instruções Windows 11 e fabricantes:**
  - Removida a opção `Windows 10` em `Session.tsx`; refinados os caminhos de menu em `flows.ts`, `additional.ts`, módulos de `src/catalog/`, `procedures/data.ts`, `training/` e `vendorMatrix.ts` (agora com links oficiais **Suporte do fabricante** exibidos em `Tools.tsx`).
  - Documentação das verificações registrada em [VALIDACAO-V5.md](VALIDACAO-V5.md) e [VALIDACAO-IMAGENS-V5.md](VALIDACAO-IMAGENS-V5.md).
- **Otimização WebP, Vercel e CI no GitHub:**
  - Convertidas 42 capturas/ilustrações PNG pesadas para WebP em alta nitidez (redução de 5,32 MB para 1,40 MB, −74%), mantendo o PNG original nos 4 casos em que já era menor e nos 18 diagramas vetoriais leves; `Lab-de-Suporte.html` reduziu para **6,83 MB** com **111/111 imagens** embutidas.
  - Publicação principal migrada para a **Vercel** ([lab-suporte.vercel.app](https://lab-suporte.vercel.app/)) via `vercel.json` e `.vercelignore`; `.github/workflows/deploy.yml` atualizado para validação contínua (`Validar projeto`) com lint, testes unitários, auditoria do catálogo, build e Playwright E2E, e capturas de `docs/telas/` regeneradas.

---

## 9. Versão 6.0.0 — Consolidação operacional N1/N2, integridade estrita de comandos e Modo iniciante completo

Consolida as evoluções da v5.1 (`bb88500`), Diagnóstico (`6443a2c`), Guia e Treino (`5e1db24`) e as auditorias completas de **Ferramentas** e **Procedimentos**:

### 9.1. Ferramentas (11 abas) e proteção de sessão
- **Proteção centralizada na atualização (`src/trainingState.ts`, `src/App.tsx`):** `isSessionDirty({ draft, checksCount, training })` protege `beforeunload`, o rodapé `Sessão em memória` e o banner `waitingSw` (ocultando **Atualizar agora** sempre que há diagnóstico pausado/ativo, marcações de checklist/procedimento ou progresso no treino).
- **Sub-rede e Comandos (`src/subnet.ts`, `src/utils.ts`, `src/shared.tsx`, `src/Tools.tsx`):** `compareSubnetPeer` alerta quando o IP comparado é endereço de rede ou broadcast (preservando `/31` RFC 3021 e `/32`) e acrescenta próximo passo prático quando fora da sub-rede; `CopyButton` aceita `disabled` e bloqueia cópia com `<porta-inválida>` / `<destino-inválido>` quando porta ou host estão inválidos (sem fallback silencioso para `443`).
- **Segurança antes de copiar e buscas leigas (`src/commandGuides.ts`, `src/beginnerGuides.ts`, `src/library.ts`):** `gpupdate /force` atualizado para `Depende da política`; `commandCopyWarning` exibe faixa de aviso antes do botão **Copiar** em `sfc /scannow`, `gpupdate /force`, comandos sensíveis e comandos `Administrador`; adicionados **10 novos termos N1** ao Glossário (`Administrador`, `Backup`, `BIOS`, `Bluetooth`, `Firewall`, `N1 / N2`, `Ping`, `SSID`, `UEFI`, `WAN` — total **47 termos**); aliases leigos (`"lento"`, `"reiniciar"`, `"internet"`, `"impressora"` incluindo `Get-Service Spooler`, `"senha"`) e chips clicáveis em `0` resultados.
- **Modo iniciante, Códigos de erro e Checklists (`src/Tools.tsx`, `src/Guide.tsx`):** orientação `eventvwr.msc` no topo de **Códigos de erro**; tooltips `title` nas 11 sub-abas; **Redes e Avançado** recolhido por padrão no Modo iniciante; link **Abrir Glossário completo** nos popups inline (`Session`, `Examples`, `BeginnerTermsBar`, `Procedures`); linhas **Quando usar:** em **Glossário** e **Hardware**; nota sobre camadas OSI `1, 2, 3, 4 e 7` em **Cabeamento e Infra**; placeholder mobile em **Comandos**; confirmação em **Limpar marcações** e persistência em memória dos itens **Como conferir**.

### 9.2. Procedimentos (42 SOPs em 7 especialidades)
- **Integridade estrita por `commandId` (`src/commandGuides.ts`, `src/procedures/data.ts`, `src/Procedures.tsx`, `src/v4.test.ts`):** ampliação para **151 guias de interpretação**; `mdmdiagnosticstool` corrigido para PowerShell Admin com aspas em `-area`; **109/109 etapas com comando** vinculadas por `commandId` exato e validadas por teste automatizado com regras semânticas (`Security` `4740` Admin, `DISM` próprio, `systemctl --failed`, porta `9100`, `sudo` Admin, separação de `Test-NetConnection -Port 445` / `-TraceRoute` e `journalctl --disk-usage` / `--vacuum-time=14d`).
- **Privilégio, risco e clareza operacional:** `sudo systemctl restart` promovido para bloco copiável com aviso âmbar; `risk: 'Moderado'` + `riskNote` em impressora offline, `systemd`, CUPS e quarentena Exchange; terminal, elevação e contexto de sessão explicitados em 109/109 passos com comando (incluindo os passos na sessão do usuário); `placeholderHint` nos 24 passos com `<...>`; caminho completo WSD → TCP/IP e `query user` / `services.msc` / `taskschd.msc` no bloqueio AD.
- **Busca ranqueada, atalho `/`, conclusão `N/N` e Modo iniciante interno (`src/procedures/search.ts`, `src/shared.tsx`, `src/Procedures.tsx`):** `filterAndRankProcedures` com pesos por campo e sinônimos; suporte a `AltGr + Q` (ABNT2) no atalho `/` da `SearchBox`; card de conclusão ao marcar `N/N` etapas com **Copiar resumo para chamado** e confirmação ao limpar; banner **Procedimento N2** e `<BeginnerTermsBar />` (+9 termos técnicos: `FQDN`, `ICMP`, `EWS`, `Pull Print`, `PDC Emulator`, `badPwdCount`, `sAMAccountName`, `PST / OST`, `OWA`); selo de plataforma nos cartões fechados; persistência do acordeão aberto em memória; e linha de fronteira com **Ferramentas › Checklists**.
- **Mídia e consistência (`src/visuals/official.ts`, `windowsScreens.ts`, `stepReferences.ts`, `data.ts`):** registradas `cmd-ipconfig-renew.webp` e `cmd-nslookup.webp` em `didacticByVisual` (total **121 imagens offline**); `hw-printer-body` no passo 5 da impressora laser (sem falso positivo `Microsoft Print to PDF`); Evento 4740 (`n2-ad-kerberos`) no passo 2 do bloqueio AD; `cmd-tnc` na porta 9100; `flowId: 'mac_corporativo'` evitando tela Windows no macOS; falso positivo `Sistema · Recuperação` removido; espaço mínimo de **15 GB** unificado entre DISM/SFC e `get-psdrive`; especialidade renomeada para **Windows e Sistema** (6 itens em cada especialidade, 19 N1 + 23 N2).

---

## 10. Segurança, privacidade e validação técnica

- **Privacidade em memória preservada:** nenhuma informação de atendimento, busca, treino ou progresso de procedimentos/checklists é gravada em `localStorage`/`sessionStorage`/`IndexedDB`; apenas preferências neutras (`lab-tema`, `lab-iniciante`, `lab-onboarding-visto`) podem ser persistidas, e toda a sessão é limpa em `pagehide`, `pageshow (persisted)` ou recarga (`F5`).
- **Segurança operacional garantida por testes:** comandos destrutivos (`ipconfig /release`, `rm -rf`, `chmod 777`) são proibidos por teste automatizado em roteiros e procedimentos; `v4.test.ts` garante `commandId` estrito e privilégio coerente nos 42 SOPs.
- **Resultado da suíte completa de validação na v6.0.0:**
  - `npm run lint` (Oxlint): **0 warnings, 0 errors** em 83 arquivos (116 regras).
  - `npm test` (Vitest): **207/207 testes passando** em 8 arquivos.
  - `npm run audit:catalog -- --check`: **150 roteiros, 504 soluções, 86 guias** sem divergências (`docs/COBERTURA.md`).
  - `npm run build`: PWA (12 chunks JS) + `Lab-de-Suporte.html` (**7,47 MB**, **121/121 imagens** embutidas).
  - `npm run test:e2e` (Playwright): **150 roteiros percorridos** (`514` caminhos, `728` saídas parciais, `104` referências, zero erros).
