# Relatório de validação · Lab de Suporte 2.0

13 de dezembro de 2026 · Ambiente Windows, Node.js 24, Chrome com Playwright.

## Auditoria e mudanças

Na versão inicial, os 14 testes passaram. A revisão identificou limitações que os testes anteriores não cobriam.

| Situação anterior | Mudança |
| --- | --- |
| Voltar do resultado descartava campos e fechar perdia o atendimento | Rascunho local, pausa, retomada, edição de identificação e revisão de respostas |
| Inventário temporário | Cadastro com patrimônio único, edição, vínculo por equipamento e exportação |
| Não havia restauração e outra aba podia substituir o histórico | Backup JSON, validação de formato, confirmação antes de substituir e controle de revisão |
| Não havia distinção entre teste inaplicável e evidência negativa | Quatro respostas, notas por teste e seção separada para verificações não feitas |
| A ausência de resposta do gateway encerrava o roteiro cedo | Comparação com o serviço original e orientação para interpretar o ping com cautela |
| Encaminhamento e resolução sem registro estruturado de evidência | Quatro status, equipe obrigatória para encaminhar e evidência obrigatória para declarar causa confirmada |
| Interface com histórico sem período ou equipamento | Indicadores filtrados, filtros recolhíveis, pesquisa global e vínculo ao inventário |
| Sem ambiente didático independente | Nove casos simulados em três níveis com correção explicada |

Preservados os 12 roteiros originais, a consulta de comandos, a PWA, o HTML portátil e os dados anteriores compatíveis. A aplicação passou a ter 23 roteiros, 73 perguntas e 93 avaliações específicas. Os exemplos são didáticos, sem leitura remota do computador.

## Evidências de execução

- **npm test** — 34 testes passaram em dois arquivos. As verificações incluem referências de destino, ciclos, alcançabilidade, estados do atendimento, blocos IPv4, todos os prefixos de 0 a 32, CSV, migração, conflitos de revisão, recuperação e rejeição de dados inválidos.
- **npm run lint e npm run build** — concluídos. Uma cópia limpa também passou por npm ci, build e npm run test:e2e.
- **Navegação** — o teste de interface percorreu 102 caminhos completos e 158 saídas de verificação incompleta ou inaplicável. A contagem inclui caminhos que convergem para uma mesma pergunta. Os controles de decisão foram ativados no DOM, com testes de toque separados.
- **Chrome** — verificação da largura da tela inicial em 320, 360, 375, 390, 412, 430, 768, 900, 1024 e 1366 pixels. Atendimento com toque simulado, tema, campos, correção, retomada após recarregar, salvamento, cópia, edição, exclusão, filtros, CSV, treinamento, checklists, ferramentas e cadastro de ativos. Sem erros de console ou exceções de página detectados no percurso final.
- **Offline** — a aplicação carregou em localhost, o teste desligou a rede do contexto do navegador e reabriu a página. O histórico, inventário, treino e ferramentas foram exercitados nessa condição. Testado também o HTML portátil.
- **Segurança básica** — npm audit não reportou vulnerabilidades conhecidas. Uma busca por padrões comuns de chaves privadas, tokens e senhas não identificou correspondências nos arquivos examinados. O CSV trata aspas e prefixos de fórmula. Essas verificações não substituem uma auditoria independente.

## Pendências e limitações

Não houve publicação externa, execução do GitHub Actions, teste físico em iOS, homologação dos menus em todas as versões do Windows nem validação em equipamentos reais. O teste de CSV verificou a estrutura e o download, sem abertura no Excel instalado. Não houve verificação exaustiva de cada combinação de botão, permissão, câmera, leitor de tela ou navegador. A foto de patrimônio exige transcrição manual. O histórico usa armazenamento local limitado e pode ser apagado pelo navegador. Mantenha backup protegido. A edição simultânea não é suportada.

## Roteiro de homologação

1. Publique dist em HTTPS autorizado. Abra pelo ícone no aparelho ainda conectado e aguarde o indicador de disponibilidade offline.
2. Em modo avião, reabra, cadastre um ativo fictício, pause o diagnóstico e retome após fechar. Valide um reteste e confira o histórico.
3. Exporte CSV e backup. Em perfil de teste vazio, restaure o JSON e confira número, patrimônio, observações e status. Verifique o CSV no Excel.
4. Compare os roteiros com a configuração aprovada pela organização, especialmente VPN, domínio, impressoras, privilégios e dados permitidos.
