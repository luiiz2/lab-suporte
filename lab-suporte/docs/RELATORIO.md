# Validação do Lab de Suporte 3.2

14 de dezembro de 2026 · Windows · Node.js 24 · Chrome em modo de teste

A revisão compara o código da versão 3.2.0 com a [versão 3.1 do commit cc12a62](https://github.com/luiiz2/lab-suporte/commit/cc12a62ef9b77daefaa5b2551d8583516fd768f3). Os resultados abaixo se referem ao pacote local. A publicação pelo GitHub Actions precisa ser verificada após o envio para a branch principal.

## Cobertura e mudanças

| Área | Evidência |
| --- | --- |
| Catálogo | 100 roteiros, 212 perguntas, 307 soluções, 149 exemplos e 64 guias ilustrativos. [Ver contagens e referências por roteiro](COBERTURA.md). |
| Conteúdo | A comparação dos nós de diagnóstico identificou mudanças em 13 perguntas e 58 soluções de 28 roteiros. Os testes percorrem todos os roteiros. A eficácia dos procedimentos ainda depende de homologação em estações reais. |
| Guias | Revisão visual em miniaturas de 39 telas, 14 exemplos de terminal e 11 imagens de hardware. Foram alterados textos de 35 guias. As imagens originais foram mantidas. Anotações dentro das imagens podem refletir versões, equipamentos ou configurações específicas. |
| Sessão | Ao sair da página ou ao retornar pelo cache de navegação, o aplicativo limpa os dados em memória e recria a área de atendimento, inclusive a tela de recuperação de erros. O tema e o controle de atualização da PWA ficam fora da sessão. |
| Acessibilidade | Diálogo de imagem com foco e fechamento por Esc, navegação entre abas por teclado, estados anunciados ao copiar, foco em etapas de diagnóstico e treino, contornos de foco e contraste dos controles. |
| Publicação | O workflow da raiz verifica o relatório e executa Playwright com Chromium antes de enviar a aplicação ao Pages. Pull requests passam pelas verificações sem deploy. |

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
| Vitest | 128 testes em cinco arquivos. Inclui integridade dos grafos, armazenamento, sessão, acessibilidade e vínculo entre IDs e WebP. |
| Relatório do catálogo | O comando de conferência reproduziu o relatório sem diferenças. A contagem distingue nós únicos de caminhos que terminam no mesmo nó. |
| Build | PWA com carregamento dividido e HTML portátil com 64 imagens incorporadas. |
| Playwright | 100 roteiros, 319 caminhos completos e 438 saídas parciais. Tela inicial sem transbordamento horizontal em dez larguras de 320 a 1366 px. |
| Conteúdo offline | Decodificação das 64 imagens no HTML portátil e das 64 imagens em cache com o contexto do navegador sem rede. |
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
