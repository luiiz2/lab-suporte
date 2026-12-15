# Validação do Lab de Suporte 4.0

15 de dezembro de 2026 · Windows · Node.js 24 · Chrome em modo de teste

A versão 4.0.0 implementa a expansão profissional N2 sobre a base da versão 3.3.0 (commit `779b2a4`), otimiza as perguntas dos fluxos existentes, amplia o acervo visual para 86 guias offline, eleva o nível de exigência e volume do treinamento para 75 situações práticas + 18 simulações e mantém 100% de execução offline, privacidade em memória e acessibilidade por teclado.

## Cobertura e mudanças

| Área | Evidência |
| --- | --- |
| Catálogo N1/N2 | 150 roteiros (106 N1 + 44 N2) em 12 categorias, 358 perguntas otimizadas (100% com motivo estruturado, Modo Iniciante e exemplo Normal vs. Anormal), 504 soluções práticas, 514 caminhos completos e 728 saídas parciais. [Ver contagens e referências por roteiro](COBERTURA.md). |
| Novos domínios v4.0 | +50 roteiros cobrindo Redes corporativas avançadas (8), Infraestrutura de redes (6), Active Directory e Identidade (8), Microsoft 365 (8), Multi-fabricante (4), Suporte Linux (8) e Cenários avançados N2 (8), além de filtros por nível (N1/N2) e plataforma. |
| Biblioteca de Procedimentos | Nova aba **Procedimentos** com 42 SOPs distribuídos em 7 especialidades (6 por especialidade), todos com 5+ etapas, pré-requisitos, privilégios, risco, comandos com guia de interpretação, progresso apenas em memória, validação e rollback. |
| Guias visuais offline | 86 imagens `.webp` anotadas (40 telas Windows/M365, 14 terminais, 21 hardware/Atlas e 11 novos diagramas/terminais N2, Redes, Infra, AD, M365, Intune, Multi-fabricante, macOS e Linux), 100% vinculadas a roteiros/ferramentas e decodificadas no portátil e no cache PWA. |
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
| Oxlint e TypeScript | Lint sem diagnósticos (0 warnings, 0 errors em 69 arquivos) e compilação `tsc -b` concluída sem erros. |
| Vitest | 187 testes em 7 arquivos. Valida 150 grafos de decisão, 358/358 conteúdos didáticos sem chaves órfãs, 100% dos comandos com guia, 42 SOPs, 10 perfis multi-fabricante, 75 situações de treino, 18 simulações, armazenamento, ciclo de vida da sessão, acessibilidade e vínculo 1:1 de 86 WebPs. |
| Relatório do catálogo | `npm run audit:catalog -- --check` validou sem divergências (150 roteiros, 504 soluções, 86 guias). |
| Build | PWA com 12 chunks JS e HTML portátil (`Lab-de-Suporte.html`, 6,55 MB) com 86/86 imagens WebP incorporadas. |
| Playwright E2E | 150 roteiros percorridos integralmente (514 caminhos completos e 728 saídas parciais). Zero transbordamento horizontal em dez larguras de 320 a 1366 px. |
| Conteúdo offline | Decodificação real das 86 imagens no HTML portátil (`file://`) e das 86 imagens no cache PWA com o contexto do navegador em modo offline. |
| Privacidade | Retorno real pelo histórico do Chrome e simulação explícita de `pagehide`/`pageshow (persisted)`, limpeza de progresso de procedimentos, perda de foco, encerramento manual e ausência de expiração por tempo. |
| Interação | Zoom, Esc, retorno de foco, bloqueio de atalhos 1/2 no diálogo, abas por teclado, 12 categorias, filtros N1/N2 e plataforma, Procedimentos, 12 abas de Ferramentas (incluindo Bash, Infra e Multi-fabricante), 75 casos de treino + 18 simulações e chamado opcional. |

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

Após alterar os roteiros, execute `npm run sync:catalog` e `npm run audit:catalog` e examine as diferenças em [COBERTURA.md](COBERTURA.md). A instalação do Chromium para o fluxo automatizado está no [workflow](../../.github/workflows/deploy.yml).

## Roteiro de homologação

Pendências para validação física e operacional, com dados fictícios e autorização da equipe responsável.

1. **Android e iPhone.** Instale a versão 4.0 a partir de um endereço HTTPS. Confira a versão em Guia. Aguarde “Offline disponível” e reabra pelo ícone em modo avião. Teste filtros N1/N2, Procedimentos, imagens, zoom e uma solução completa.
2. **Privacidade.** Cadastre um equipamento, marque etapas em um procedimento e pause um diagnóstico. Alterne entre aplicativos. Navegue para outra página e volte. O inventário, a pesquisa, as marcações e o rascunho devem estar vazios. Repita após recarregar e encerrar a sessão.
3. **Área de transferência.** Copie um chamado fictício, cole em um editor de teste e verifique Limpar cópia.
4. **Acessibilidade.** Use NVDA, VoiceOver e TalkBack para percorrer pergunta, resposta, procedimentos, guia ampliado, treino e inventário.
5. **Windows, Linux e macOS.** Em máquinas de teste, compare os passos com as políticas internas de AD, M365, VPN, 802.1X, impressão, BitLocker e Linux.
6. **Entrega.** Após o deploy, confira o resultado do GitHub Actions e atualize uma instalação anterior. Termine o atendimento antes de aceitar a atualização e confira o funcionamento offline da nova versão.
