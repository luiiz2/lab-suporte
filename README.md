# Lab de Suporte

Guia offline para técnicos de suporte **N1 e N2** em atendimento a estações Windows 11, Linux, macOS, Redes corporativas, Active Directory e Microsoft 365. Escolha um sintoma, confira as evidências com guias visuais e interprete os comandos passo a passo até chegar à solução ou ao escalonamento estruturado. O aplicativo orienta o técnico e não executa comandos na estação.

**Versão do código 6.0.0** · Luiz Artur Conceição · [Abrir a versão publicada na Vercel](https://lab-suporte.vercel.app/) · [Histórico de validações](https://github.com/luiiz2/lab-suporte/actions)

<p>
  <img src="lab-suporte/docs/telas/inicio.png" alt="Lista de sintomas no celular" width="245">
  <img src="lab-suporte/docs/telas/diagnostico.png" alt="Pergunta com orientações para verificar a conexão" width="245">
  <img src="lab-suporte/docs/telas/procedimentos.png" alt="Biblioteca de procedimentos por especialidade" width="245">
</p>

## O que mudou na versão 6.0

- **Diagnóstico mais seguro e tolerante à linguagem real:** vínculo estrito de comandos por identificador exato (`commandId`) com **151 guias de interpretação**, busca tolerante a acentos, cedilha e sinônimos cotidianos, selo e aviso **N2** visíveis dentro do roteiro aberto, **Plano B** em *Não consegui verificar*, avanço opcional em *Não se aplica*, reidratação da anotação ao clicar em **Voltar**, resumo limpo copiável com **Orientação sugerida** e **Status: Aguardando validação** (sem campos `N/A`), ilustrações PT-BR e link **Abrir Glossário completo** nos popups inline.
- **Procedimentos (42 SOPs em 7 especialidades) auditados de ponta a ponta:** vínculo estrito por `commandId` em **100% dos 109 comandos** protegido por teste automatizado em `v4.test.ts`; privilégios e riscos corrigidos (`Security` Evento `4740` como `Administrador`, `Moderado` com nota de contexto em impressora offline, `systemd`, CUPS e quarentena); `sudo systemctl restart` promovido para bloco copiável com aviso âmbar; terminal, elevação e aviso de `<placeholders>` explícitos nos 24 passos com parâmetros; busca ranqueada por relevância e sinônimos; card de conclusão `N/N` com **Copiar resumo para chamado**; confirmação ao limpar marcações; **Modo iniciante** interno (banner N2 + glossário inline); selo de plataforma nos cartões fechados; persistência do acordeão aberto em memória; especialidade **Windows e Sistema**; e referências visuais corrigidas (`cmd-ipconfig-renew.webp`, `cmd-nslookup.webp`, `hw-printer-body`, Evento 4740 e fim de falsos positivos).
- **Ferramentas (11 abas) mais precisas e protegidas:** checagem centralizada de sessão ativa (`isSessionDirty`) que bloqueia **Atualizar agora** quando há diagnóstico, checklist ou treino em andamento; validação rigorosa de gateway em **Sub-rede** (avisando quando o IP é rede ou broadcast, preservando `/31` RFC 3021); bloqueio de cópia em porta/host inválidos em **Comandos** (sem fallback silencioso para `443`); faixa de aviso antes do botão **Copiar** em `sfc /scannow`, `gpupdate /force` (`Depende da política`) e comandos `Administrador`; buscas tolerantes a linguagem leiga com chips clicáveis em `0` resultados; **47 termos** no Glossário (+10 básicos N1); guia `eventvwr.msc` no topo de **Códigos de erro**; **Modo iniciante** recolhendo *Redes e Avançado* com tooltips nas 11 sub-abas; confirmação em **Limpar marcações**; e persistência de **Como conferir** nos Checklists.
- **Treino e Guia integrados:** estado do **Treino** preservado em memória ao trocar de aba com confirmação ao sair; **83 situações práticas** (33 Iniciante, 25 Intermediário, 25 Avançado) e **18 simulações corporativas** com debriefing transparente por competência e badge `Concluída · XX%`; glossário inline no Treino; atalhos `1`–`3` + `Enter`; atalho `/` reforçado (inclusive `AltGr + Q` em teclados ABNT2 compactos); e **Guia** atualizado com mapa das 5 abas, destaque de **Ativar Modo iniciante** fora do acordeão e menção ao bloco **Como abrir o terminal certo**.

## O que mudou na versão 5.0

- **Redesign de interface nas 5 abas.** Tela inicial reorganizada em **Problemas comuns** (12 atalhos) + categorias sem repetição, com painel retrátil **Filtros** e **Ferramentas relacionadas** recolhíveis. Diagnóstico em duas colunas em telas largas (instruções e resposta à esquerda, referência visual à direita), atalhos destacados como teclas (`<kbd>`), causa recolhível (**Entender a causa**) e resumo da sessão discreto no rodapé.
- **Imagens rastreáveis por etapa em 100% dos roteiros (111 imagens offline otimizadas).** O aplicativo removeu as telas SVG simuladas e passou a reunir **60 capturas oficiais** (Microsoft e WinSCP), **21 recortes reais do Windows 11 em português**, **11 referências físicas de hardware** e **19 ilustrações didáticas** (18 diagramas + leitor de crachá), todas disponíveis offline com zoom e link para a fonte oficial quando aplicável. Veja os detalhes em [VALIDACAO-V5.md](lab-suporte/docs/VALIDACAO-V5.md) e [VALIDACAO-IMAGENS-V5.md](lab-suporte/docs/VALIDACAO-IMAGENS-V5.md).
- **Procedimentos guiados com visuais e acordeão.** Os **42 SOPs** agora abrem uma etapa por vez com avanço automático ao concluir cada item, filtros recolhíveis e referências visuais contextuais por etapa.
- **Ferramentas, Treino e Guia mais objetivos.** Abas de ferramentas roláveis com seletor unificado de imagens em Infraestrutura e links oficiais (**Suporte do fabricante**) em Multi-fabricante; filtro por `<select>` e explicações extras recolhíveis no Treino; Guia condensado em 4 passos + seções em acordeão; busca tolerante a hifens Unicode (`Wi‑Fi`, `Test–NetConnection`).
- **Revisão documental de Windows 11, Aplicativos, M365, AD/Entra e Linux/CUPS.** Enxugamento das perguntas dos roteiros e conferência documental registrada em [VALIDACAO-WINDOWS.md](lab-suporte/docs/VALIDACAO-WINDOWS.md), [VALIDACAO-APPS.md](lab-suporte/docs/VALIDACAO-APPS.md) e [VALIDACAO-V5.md](lab-suporte/docs/VALIDACAO-V5.md), alinhando menus ao Windows 11 e refinando orientações de Office, Outlook, Teams, OneDrive, Intune, AD, CUPS, navegadores e instalação.
- **Publicação na Vercel e bundle otimizado.** Hospedagem principal em origem exclusiva ([lab-suporte.vercel.app](https://lab-suporte.vercel.app/)) via [vercel.json](vercel.json), imagens convertidas para WebP quando mais leves (reduzindo o `Lab-de-Suporte.html` para **6,83 MB**) e CI dedicado no GitHub Actions.

## Destaques da base N1/N2 (v4.0 → v5.0)

- **Expansão profissional N1/N2 (+50 novos roteiros, total 150).** Novos módulos completos de **Redes corporativas avançadas** (802.1X/NAC, VLAN, DNS split-horizon, proxy/SSL, VPN split-tunnel, latência/jitter, DHCP/Relay, MTU), **Infraestrutura de redes** (rack/patch panel, switch PoE, Wi-Fi/roaming, firewall/NAT, UPS/link, VoIP), **Active Directory e Identidade** (relação de confiança, Kerberos/NTLM, bloqueio recorrente, GPO/RSOP, Entra ID Hybrid/PRT, Acesso Condicional, replicação DC, AD CS), **Microsoft 365** (Exchange NDR, caixa compartilhada, Novo vs. Clássico Outlook, Teams, limites OneDrive/SharePoint, permissões, licenciamento, Intune), **Multi-fabricante** (Dell/Lenovo/HP/Acer/Apple + impressoras HP/Brother/Epson/Ricoh/Kyocera), **Suporte Linux** (rede, desempenho, systemd, permissões, apt/dnf, disco/inodes, CUPS, SSH/PipeWire) e **Cenários avançados N2** (Event Viewer, BSOD/Minidump, migração de perfil, conflito EDR, gargalo I/O, WinRE, gestão de problema e handoff N2→N3).
- **Nova aba Procedimentos (42 SOPs em 7 especialidades).** Runbooks padronizados (6 por especialidade) com pré-requisitos, privilégios, risco, comandos com guia de interpretação, checklist apenas em memória, critérios de validação e plano de reversão (rollback).
- **Perguntas otimizadas e referências visuais em 100% dos 150 roteiros.** Eliminação de etapas repetitivas nos roteiros de maior volume e cobertura visual completa combinando capturas oficiais, recortes reais do Windows 11 em português, referências físicas de hardware e diagramas didáticos sem simular menus.
- **Treinamento mais exigente e ampliado.** **75 situações práticas** (25 Iniciante, 25 Intermediário e 25 Avançado) priorizando ocorrências cotidianas reais sem alternativas óbvias, somadas a **18 simulações corporativas multi-etapa** (12 N1 + 6 N2).
- **Ferramentas (histórico v4.0 → v6.0):** introduzida na v4.0 com Comandos Windows e **Bash (Linux)**, tabelas de Infraestrutura (Cat5e/6/6A, PoE 802.3af/at/bt, Wi-Fi, modelo OSI) e matriz **Multi-fabricante** (10 perfis de PCs e impressoras). Na **v6.0**, consolidada em **11 abas** (após remoção do antigo Inventário em memória), **60 comandos** e **151 guias de interpretação**.

## Conteúdo

São **150 roteiros** (106 N1 e 44 N2) em 12 categorias, filtráveis por nível e plataforma, com **358 perguntas**, **504 soluções práticas**, 514 caminhos completos e 728 saídas parciais. Todas as 358 perguntas incluem explicação estruturada, dica do **Modo iniciante** e exemplos **Normal vs. Anormal**. Consulte a [cobertura por roteiro e imagem](lab-suporte/docs/COBERTURA.md).

| Categoria | Roteiros | Categoria | Roteiros |
| --- | ---: | --- | ---: |
| Rede e VPN | 25 | Aplicativos | 16 |
| Acesso e contas | 13 | AD e Identidade | 8 |
| Impressão | 10 | Microsoft 365 | 8 |
| Sistema | 16 | Infra de Redes | 6 |
| Equipamentos | 22 | Linux | 8 |
| Áudio e vídeo | 10 | Avançado N2 | 8 |

O catálogo inclui **358 pares de exemplos Normal vs. Anormal** e **121 referências visuais offline com zoom** (60 capturas oficiais Microsoft/WinSCP, 21 recortes do Windows 11 em português, 11 referências físicas de hardware e ilustrações didáticas incluindo `cmd-ipconfig-renew.webp` e `cmd-nslookup.webp`), garantindo ao menos uma referência visual em cada um dos 150 roteiros. Etapas específicas sem captura adicional apresentam as instruções em texto.

As **11 ferramentas** incluem **60 comandos** (CMD, PowerShell e Bash) com **151 guias de interpretação**, calculadora IPv4/CIDR (com suporte correto a `/31` RFC 3021 e `/32`), analisador de MAC (Unicast, Multicast e Broadcast), cabeamento e infraestrutura (PoE/Wi-Fi/OSI), Atlas Visual de Hardware, Matriz Multi-fabricante (10 perfis), checklists, **47 termos** no glossário e **36 códigos de erro**. A aba **Procedimentos** reúne **42 SOPs** (19 N1 + 23 N2) em 7 especialidades (incluindo *Windows e Sistema*), e a aba **Treino** reúne **83 situações** em três níveis (33 Iniciante, 25 Intermediário, 25 Avançado) e **18 simulações corporativas** multi-etapa.

## Uso e privacidade

1. Abra o [aplicativo](https://lab-suporte.vercel.app/) e confira a versão em **Guia**. No Android, instale pelo menu do navegador. No iPhone, use **Compartilhar → Adicionar à Tela de Início** no Safari.
2. Com internet, aguarde **Offline disponível**. Teste a reabertura em modo avião antes de depender do aplicativo em campo.
3. Escolha um sintoma (ou filtre por categoria, nível N1/N2 ou plataforma), verifique cada etapa na estação e siga os procedimentos autorizados. Use **Não consegui verificar** quando faltar evidência.
4. Para registrar o resultado no sistema oficial, use **Copiar resumo das verificações** na solução. Não inclua senhas, chaves ou informações pessoais desnecessárias.

O diagnóstico pausado, o progresso de procedimentos e os checklists ficam apenas na memória da aba. Concluir ou descartar remove o diagnóstico. Sair da página, recarregar ou fechar a aba apaga tudo automaticamente. O navegador pode guardar o tema (`lab-tema`), a preferência de modo iniciante (`lab-iniciante`) e os recursos offline.

## Desenvolvimento e validação

Use Node.js 24, npm e Google Chrome para a suíte local.

```sh
cd lab-suporte
npm ci
npm run lint
npm test
npm run audit:catalog -- --check
npm run build
npm run test:e2e
```

Use `npm run dev` para desenvolver, `npm run sync:catalog` após alterar metadados dos roteiros e `npm run audit:catalog` para regenerar o relatório de cobertura. O build produz a PWA em `dist/` e o arquivo portátil `Lab-de-Suporte.html`. Os testes de navegador usam a porta 4389 e gravam capturas em `test-results/telas/`.

- [Guia técnico, arquitetura e instalação](lab-suporte/README.md)
- [Histórico de mudanças (v3.2 → v3.3 → v4.0 → v5.0.1 → v6.0.0)](lab-suporte/docs/MUDANCAS.md)
- [Resultados e roteiro de homologação em aparelhos físicos](lab-suporte/docs/RELATORIO.md)
- [Revisão da v5](lab-suporte/docs/VALIDACAO-V5.md) · [Ampliação das referências visuais](lab-suporte/docs/VALIDACAO-IMAGENS-V5.md)
- [Revisão documental · Windows 11](lab-suporte/docs/VALIDACAO-WINDOWS.md) · [Aplicativos, M365, AD e Linux](lab-suporte/docs/VALIDACAO-APPS.md)
- [Referências técnicas](lab-suporte/docs/REFERENCIAS.md)
- [Fluxo de validação contínua (GitHub Actions)](.github/workflows/deploy.yml)
