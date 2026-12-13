# Relatório de validação · Lab de Suporte 2.1

13 de dezembro de 2026 · Ambiente Windows, Node.js 24, Chrome com Playwright.

## Auditoria e mudanças

Na versão inicial, os 14 testes passaram. A revisão identificou limitações que os testes anteriores não cobriam.

| Situação anterior | Mudança |
| --- | --- |
| Voltar do resultado descartava campos e fechar perdia o atendimento | Rascunho em memória durante a sessão, pausa, retomada, edição de identificação e revisão de respostas |
| Dados de chamados, inventário e checklists ficavam gravados em `localStorage` e podiam ser exportados em CSV/JSON | Armazenamento estritamente em memória (apagado ao fechar/recarregar), limpeza automática após 15 min sem uso, botão Encerrar sessão, remoção automática de chaves antigas do `localStorage`, remoção de exportações CSV/JSON, CSP e `autocomplete="off"` |
| Inventário temporário sem vínculo | Cadastro na sessão com patrimônio único, edição e vínculo por equipamento |
| Não havia distinção entre teste inaplicável e evidência negativa | Quatro respostas, notas por teste e seção separada para verificações não feitas |
| A ausência de resposta do gateway encerrava o roteiro cedo | Comparação com o serviço original e orientação para interpretar o ping com cautela |
| Encaminhamento e resolução sem registro estruturado de evidência | Quatro status, equipe obrigatória para encaminhar e evidência obrigatória para declarar causa confirmada |
| Interface com histórico sem período ou equipamento | Indicadores filtrados, filtros recolhíveis, pesquisa global e vínculo ao inventário |
| Sem ambiente didático independente | Nove casos simulados em três níveis com correção explicada |

Preservados os 12 roteiros originais, a consulta de comandos, a PWA e o HTML portátil. A aplicação tem 23 roteiros, 73 perguntas e 93 avaliações específicas. Os exemplos são didáticos, sem leitura remota do computador.

## Evidências de execução

- **npm test** — 34 testes passaram em dois arquivos (`flows.test.ts` e `storage.test.ts`). As verificações incluem referências de destino, ciclos, alcançabilidade, estados do atendimento, blocos IPv4, todos os prefixos de 0 a 32, limpeza de chaves antigas do `localStorage`, descarte completo da sessão em memória, controle de revisão e rejeição de dados inválidos.
- **npm run lint e npm run build** — concluídos sem avisos nem erros (`oxlint`, `tsc -b`, `vite build` e `pack.mjs`).
- **Navegação** — o teste de interface percorreu 102 caminhos completos e 158 saídas de verificação incompleta ou inaplicável. A contagem inclui caminhos que convergem para uma mesma pergunta. Os controles de decisão foram ativados no DOM, com testes de toque separados.
- **Chrome** — verificação da largura da tela inicial em 320, 360, 375, 390, 412, 430, 768, 900, 1024 e 1366 pixels. Atendimento com toque simulado, tema, campos, correção, limpeza ao recarregar, limpeza automática de chaves antigas do `localStorage`, ausência de gravação em disco (`localStorage`/`sessionStorage`) e de botões de exportação, retomada na sessão, salvamento, cópia, edição, exclusão, filtros, encerramento manual da sessão, expiração automática após 15 min sem uso, treinamento, checklists, ferramentas e cadastro de ativos. Sem erros de console, violações de CSP ou exceções de página detectados no percurso final.
- **Offline** — a aplicação carregou em localhost, o teste desligou a rede do contexto do navegador e reabriu a página. O histórico da sessão, inventário, treino e ferramentas foram exercitados nessa condição. Testado também o HTML portátil.
- **Segurança básica** — dados existem apenas na memória da aba, `autocomplete="off"` nos formulários, cabeçalho `referrer: no-referrer` e política CSP restringindo origens e bloqueando conexões externas. Essas verificações não substituem uma auditoria independente.

## Pendências e limitações

Não houve teste físico em iOS, homologação dos menus em todas as versões do Windows nem validação em equipamentos reais. Não houve verificação exaustiva de cada combinação de botão, permissão, câmera, leitor de tela ou navegador. A foto de patrimônio exige transcrição manual e existe apenas temporariamente na memória da sessão. Por não haver gravação no aparelho, fechar ou recarregar o app (ou o iOS suspender a aba por muito tempo em segundo plano) apaga os dados da sessão; copie cada chamado para o sistema oficial antes de encerrar.

## Roteiro de homologação

1. Publique `dist` em HTTPS autorizado. Abra pelo ícone no aparelho ainda conectado e aguarde o indicador de disponibilidade offline.
2. Em modo avião, reabra, cadastre um ativo fictício, pause o diagnóstico e retome na mesma sessão. Valide um reteste, copie o chamado e confira o histórico.
3. Toque em Encerrar sessão e confirme que histórico, inventário, rascunho e listas ficaram vazios. Reabra o app após fechar para confirmar que nenhum dado foi preservado.
4. Compare os roteiros com a configuração aprovada pela organização, especialmente VPN, domínio, impressoras, privilégios e dados permitidos.
