# Changelog

Todas as mudanças relevantes do **Lab de Suporte** são registradas neste arquivo.

O formato segue as diretrizes do [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e este projeto adota o [Versionamento Semântico](https://semver.org/lang/pt-BR/). Para o detalhamento técnico completo por módulo e commit, consulte [lab-suporte/docs/MUDANCAS.md](lab-suporte/docs/MUDANCAS.md).

## [6.0.0] - 2026-12-20

### Adicionado
- **Vínculo estrito por `commandId`:** cobertura completa nos **109 comandos** dos 42 procedimentos e ampliação para **151 guias de interpretação** (CMD, PowerShell e Bash), protegidos por testes de integridade semântica em `v4.test.ts`.
- **Alertas pré-cópia unificados (`commandCopyWarning`):** faixa de atenção antes do botão **Copiar** em comandos `Administrador`, sensíveis ou dependentes de política (`sfc /scannow`, `gpupdate /force`, `sudo journalctl --vacuum-time=14d`, `sudo systemctl restart`) nas abas Diagnóstico, Procedimentos e Ferramentas.
- **Proteção centralizada de sessão ativa (`isSessionDirty`):** bloqueia recarregamento automático do Service Worker e oculta **Atualizar agora** enquanto houver diagnóstico em andamento, checklist marcado ou progresso no treino.
- **Procedimentos evoluídos:** busca ranqueada por relevância e sinônimos, selo de plataforma nos cartões fechados, dicas explícitas de `<placeholders>` em 24 passos, card de conclusão `N/N` com **Copiar resumo para chamado**, confirmação ao limpar marcações, **Modo iniciante** interno (banner N2 + glossário inline) e persistência do acordeão aberto em memória.
- **Ferramentas e Glossário ampliados:** +10 termos N1 no Glossário (**47 termos** no total), guia `eventvwr.msc` no topo de **Códigos de erro**, chips clicáveis em `0` resultados, validação rigorosa de gateway/rede/broadcast em **Sub-rede** (preservando `/31` RFC 3021 e `/32`) e bloqueio de cópia para host/porta inválidos (rejeitando octetos IPv4 fora de `0–255`).
- **Treino e Guia integrados:** **83 situações práticas** (33 Iniciante, 25 Intermediário, 25 Avançado) + **18 simulações corporativas** com estado preservado em memória ao trocar de aba, badge `Concluída · XX%`, glossário inline, atalhos `1`–`3` + `Enter`, atalho `/` reforçado (incluindo `AltGr + Q` em ABNT2) e mapa das 5 abas no Guia.
- **Resiliência offline e build:** precache resiliente no Service Worker (ativos críticos via `addAll` + lotes secundários com retry), code splitting no PWA, deep-links por aba (`?aba=` / hash), identificador de build (`__BUILD_ID__`), `og-image.png` e `robots.txt`.

### Alterado
- **Diagnóstico:** Plano B em *Não consegui verificar*, avanço opcional em *Não se aplica*, reidratação da anotação ao voltar, selo/aviso N2 no roteiro aberto e encerramento do resumo copiável padronizado para **Orientação sugerida** e **Status: Aguardando validação** (sem campos `N/A`).
- **Segurança de comandos:** separação entre `Test-NetConnection -Port 445` e `-TraceRoute`, separação entre medição (`journalctl --disk-usage`) e limpeza irreversível (`--vacuum-time=14d`), e regeneração de `cmd-ipconfig-renew.webp` sem `ipconfig /release`.
- **Especialidades e referências visuais:** especialidade renomeada para *Windows e Sistema*, inclusão de `cmd-ipconfig-renew.webp` e `cmd-nslookup.webp` (**121 imagens offline**) e remoção de falsos positivos de telas Windows em macOS e procedimentos de impressão/privacidade.

## [5.1.0] - 2026-12-20

### Alterado
- Polimento de interface, remoção de elementos sem persistência real (como o antigo Inventário em memória, consolidando **Ferramentas** em 11 abas), ampliação do **Modo iniciante** e correções de QA.

## [5.0.1] - 2026-12-20

### Alterado
- Substituição das telas SVG simuladas por **111 imagens reais e rastreáveis** (capturas oficiais Microsoft/WinSCP, recortes reais do Windows 11 em português, referências físicas de hardware e diagramas didáticos), otimizadas em WebP.
- Migração da publicação principal para a **Vercel** (`vercel.json` com headers de segurança e cache dedicado) e validação contínua no GitHub Actions.

## [5.0.0] - 2026-12-19

### Adicionado
- Redesign das 5 abas com **Problemas comuns** (12 atalhos), filtros retráteis, diagnóstico em 2 colunas no desktop, destaque de teclas `<kbd>`, procedimentos em acordeão com avanço automático e busca tolerante a hifens Unicode.
- Revisão documental completa para Windows 11, Aplicativos, Microsoft 365, Active Directory/Entra ID e Linux/CUPS.

## [4.0.0] - 2026-12-18

### Adicionado
- Expansão profissional N1/N2 (+50 roteiros, total **150 roteiros** em 12 categorias) cobrindo Redes corporativas, Infraestrutura, Active Directory/Entra ID, Microsoft 365, Multi-fabricante, Linux e Cenários N2.
- Nova aba **Procedimentos** com **42 SOPs** em 7 especialidades, filtros por nível (`N1`/`N2`) e plataforma, comandos Bash (Linux), tabela de Infraestrutura e Matriz Multi-fabricante (10 perfis).
- Ampliação do **Treino** para 75 situações práticas e 18 simulações corporativas multi-etapa (12 N1 + 6 N2).
- `v4.0.1` e `v4.0.2`: refinamento editorial, remoção de Markdown bruto na interface/resumos, aspas tipográficas e renderização segura `InlineText` no Treino.

## [3.3.0] - 2026-12-16

### Adicionado
- Camada didática estruturada em 100% das perguntas (*Objetivo*, *O que confirma ou elimina*, *Risco de pular*), exemplos **Normal vs. Anormal**, guias de interpretação de comandos, **Modo iniciante**, Atlas Visual de Hardware e simulador corporativo multi-etapa.

## [3.2.0] - 2026-12-15

### Alterado
- Arquitetura de privacidade estritamente em memória (remoção de histórico persistido em `localStorage`, limpeza automática em `pagehide`/`pageshow` e política CSP restrita).

[6.0.0]: https://github.com/luiiz2/lab-suporte/commits/main
[5.1.0]: https://github.com/luiiz2/lab-suporte/commit/bb88500
[5.0.1]: https://github.com/luiiz2/lab-suporte/releases/tag/v5.0.1
[5.0.0]: https://github.com/luiiz2/lab-suporte/commit/d3f2b6c
[4.0.0]: https://github.com/luiiz2/lab-suporte/commit/43b6632
[3.3.0]: https://github.com/luiiz2/lab-suporte/commit/779b2a4
[3.2.0]: https://github.com/luiiz2/lab-suporte/commit/1b6da24
