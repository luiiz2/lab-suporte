# Validação do Lab de Suporte 3.3

14 de dezembro de 2026 · Windows · Node.js 24 · Chrome em modo de teste

A versão 3.3.0 amplia o aprendizado técnico sobre a base da versão 3.2.0 (commit `1b6da24`), mantendo 100% de execução offline, privacidade em memória e acessibilidade por teclado.

## Cobertura e mudanças

| Área | Evidência |
| --- | --- |
| Catálogo e aprendizado | 100 roteiros, 212 perguntas (100% com motivo estruturado, dica para iniciantes e exemplo Normal vs. Anormal), 307 soluções e 74 guias ilustrativos. [Ver contagens e referências por roteiro](COBERTURA.md). |
| Interpretação de comandos | 38 comandos na biblioteca e todos os 69 comandos distintos usados nos roteiros mapeados em `src/commandGuides.ts` com privilégio, anatomia, campos-chave, saída normal vs. falha e pegadinhas. |
| Atlas Visual de Hardware | 10 novos diagramas físicos otimizados em `.webp` (303,6 KB no total) + 11 fichas interativas de identificação visual na aba Hardware. |
| Treino e Simulador | 48 situações práticas filtráveis (16 por nível) + 12 simulações corporativas multi-etapa com avaliação em Triagem, Segurança e Resolução. |
| Privacidade e acessibilidade | Preferências neutras (`lab-tema`, `lab-iniciante`) isoladas da sessão em memória; foco gerenciado em diagnóstico, treino, simulador e lightbox. |

## O que o técnico deve conferir

- **Conexão instável ou IP inválido.** O comando copiável identifica a interface. A renovação depende de DHCP, do adaptador correto e de um meio para retomar o atendimento caso a conexão caia. Um ping sem resposta não comprova que o servidor esteja desligado.
- **Fila de impressão.** Confirme o trabalho afetado e seu responsável. A reinicialização do serviço pode interromper outras filas. Não apague documentos de terceiros.
- **Perfil temporário, OneDrive e SharePoint.** Preserve alterações pendentes antes de encerrar uma sessão ou redefinir a sincronização.
- **Hardware e recuperação.** Verifique o estado do dispositivo e a existência de cópias recuperáveis antes de intervenções que possam afetar dados. Escale situações de risco.
- **Guias ilustrativos.** Use as legendas e o procedimento autorizado pela organização. A aparência, os comandos ilustrados e as cores de indicadores podem variar.

## Verificações locais

| Verificação | Resultado |
| --- | --- |
| Oxlint e TypeScript | Lint sem diagnósticos e compilação concluída. |
| Vitest | 133 testes em seis arquivos. Inclui integridade dos grafos, 212/212 conteúdos didáticos, cobertura de comandos, 48 casos de treino, 12 simulações, armazenamento, sessão, acessibilidade e vínculo 1:1 de 74 WebPs. |
| Relatório do catálogo | O comando de conferência reproduziu o relatório sem diferenças (100 roteiros, 307 soluções, 74 guias). |
| Build | PWA com 10 chunks JS e HTML portátil (`Lab-de-Suporte.html`, 5,24 MB) com 74 imagens incorporadas. |
| Playwright | 100 roteiros, 319 caminhos completos e 438 saídas parciais. Tela inicial sem transbordamento horizontal em dez larguras de 320 a 1366 px. |
| Conteúdo offline | Decodificação das 74 imagens no HTML portátil e das 74 imagens em cache com o contexto do navegador sem rede. |
| Privacidade | Retorno real pelo histórico do Chrome e simulação explícita dos eventos de restauração. Testes separados cobrem perda de foco, cancelamento do encerramento, encerramento confirmado e recuperação após erro. |
| Interação | Zoom, Esc, retorno de foco, bloqueio dos atalhos 1 e 2 no diálogo, abas por teclado, filtros, inventário, treinamento, chamado opcional e limpeza da cópia simulada. |

Os testes usam dados fictícios. A área de transferência é simulada para preservar o conteúdo do computador. As capturas de teste ficam em `test-results/telas/`. As imagens de documentação correspondem a uma execução selecionada.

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

Após alterar os roteiros, execute `npm run audit:catalog` e examine as diferenças em [COBERTURA.md](COBERTURA.md). A instalação do Chromium para o fluxo automatizado está no [workflow](../../.github/workflows/deploy.yml).

## Roteiro de homologação

Pendências para validação física e operacional, com dados fictícios e autorização da equipe responsável.

1. **Android e iPhone.** Instale a versão 3.2 a partir de um endereço HTTPS. Confira a versão em Guia. Aguarde “Offline disponível” e reabra pelo ícone em modo avião. Teste filtros, imagens, zoom e uma solução completa.
2. **Privacidade.** Cadastre um equipamento, marque um checklist e pause um diagnóstico. Alterne entre aplicativos. Se a aba permanecer carregada, o retorno deve preservar a sessão. Navegue para outra página e volte. O inventário, a pesquisa, as anotações e o rascunho devem estar vazios. Repita após recarregar e encerrar a sessão.
3. **Área de transferência.** Copie um chamado fictício, cole em um editor de teste e verifique Limpar cópia. Confira também o comportamento quando a permissão de copiar é negada. O histórico de cópias do sistema é independente.
4. **Acessibilidade.** Use NVDA, VoiceOver e TalkBack para percorrer pergunta, resposta, guia ampliado, treino e inventário. Confirme o anúncio do foco, o fechamento do diálogo, a seleção das abas e a leitura dos textos alternativos.
5. **Windows 10 e 11.** Em máquinas de teste, compare os passos com as políticas internas. Comece por rede, impressão, acesso, sincronização e falhas de hardware. Registre versão do sistema, cenário, evidência esperada, resultado observado e responsável pela aprovação.
6. **Entrega.** Após o deploy, confira o resultado do GitHub Actions e atualize uma instalação anterior. Termine o atendimento antes de aceitar a atualização e confira o funcionamento offline da nova versão.
