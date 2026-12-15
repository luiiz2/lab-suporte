# Lab de Suporte

Guia para técnicos de suporte N1 e N2 que usam o celular durante o atendimento a estações Windows 10 e 11. Escolha um sintoma, confira as evidências e siga o roteiro até encontrar uma ação para testar. O aplicativo orienta o técnico e não executa comandos na estação.

**Versão do código 3.3.0** · Luiz Artur · [Abrir a versão publicada](https://luiiz2.github.io/lab-suporte/) · [Histórico de publicação](https://github.com/luiiz2/lab-suporte/actions)

<p>
  <img src="lab-suporte/docs/telas/inicio.png" alt="Lista de sintomas no celular" width="245">
  <img src="lab-suporte/docs/telas/diagnostico.png" alt="Pergunta com orientações para verificar a conexão" width="245">
  <img src="lab-suporte/docs/telas/solucao.png" alt="Solução com passos para retestar a conexão" width="245">
</p>

## O que mudou na versão 3.3

- **Aprendizado técnico em 100% das verificações.** Todas as 212 perguntas exibem explicação estruturada (*Objetivo*, *O que confirma ou elimina* e *Risco de pular*) e exemplos comparativos **Normal vs. Anormal** (212/212).
- **Interpretação de comandos.** Todos os 38 comandos da biblioteca e os comandos usados nos roteiros incluem guia de leitura passo a passo (privilégio exigido, anatomia de flags, o que observar, saída normal vs. falha e pegadinhas comuns).
- **Modo iniciante.** Ativável pelo ícone de aprendizado no topo ou na aba **Guia**, exibe explicações em linguagem direta, glossário clicável inline e trilha de primeiros passos para quem está começando no suporte N1.
- **Identificação visual de componentes físicos.** A aba **Ferramentas › Hardware** virou um Atlas Visual com 11 fichas interativas (10 novos diagramas `.webp` otimizados + guias anteriores) cobrindo conectores de vídeo, USB/energia, RAM, SSD SATA/M.2 NVMe, placa-mãe, fontes, LEDs, rede física e impressoras.
- **Treino ampliado e Simulador Corporativo.** A aba **Treino** cresceu para **48 situações práticas** (16 por nível, com filtro por tema, saídas de comando e reconhecimento de hardware) e ganhou **12 simulações corporativas multi-etapa** com avaliação em Triagem, Segurança e Resolução.

## Conteúdo

São **100 roteiros** em sete categorias, com **212 perguntas**, **307 soluções**, 319 caminhos completos e 438 saídas parciais. Cada solução inclui passos, reteste e indicação de quando escalar. Há comandos para copiar com guia de interpretação quando aplicáveis. Consulte a [cobertura por roteiro e imagem](lab-suporte/docs/COBERTURA.md).

| Categoria | Roteiros |
| --- | ---: |
| Rede e VPN | 17 |
| Acesso e contas | 13 |
| Impressão | 10 |
| Sistema | 16 |
| Equipamentos | 18 |
| Áudio e vídeo | 10 |
| Aplicativos | 16 |

O catálogo inclui **212 pares de exemplos Normal vs. Anormal** e **74 guias ilustrativos com zoom**, distribuídos entre 39 telas, 14 exemplos de terminal e 21 imagens de hardware/componentes físicos. Os nomes, valores e controles podem variar de acordo com o equipamento, a versão do sistema e a política da organização.

As 11 ferramentas incluem **38 comandos** com guia de interpretação, cálculo de sub-redes, análise de MAC, referências de cabeamento, Atlas Visual de Hardware, checklists, inventário temporário e 22 códigos de erro. A aba Treino reúne **48 situações** em três níveis e **12 simulações corporativas** multi-etapa.

## Uso e privacidade

1. Abra o [aplicativo](https://luiiz2.github.io/lab-suporte/) e confira a versão em **Guia**. No Android, instale pelo menu do navegador. No iPhone, use **Compartilhar → Adicionar à Tela de Início** no Safari.
2. Com internet, aguarde **Offline disponível**. Teste a reabertura em modo avião antes de depender do aplicativo em campo.
3. Escolha um sintoma, verifique cada etapa na estação e siga os procedimentos autorizados. Use **Não consegui verificar** quando faltar evidência.
4. Para registrar o resultado no sistema oficial, gere o texto opcional do chamado. Não inclua senhas, chaves ou informações pessoais desnecessárias.

O diagnóstico, o inventário e as listas ficam na memória da aba. Concluir ou descartar remove o diagnóstico. **Encerrar sessão**, sair da página ou recarregá-la descarta os dados da sessão. Não há expiração por inatividade. **Ocultar** apenas esconde a tela. O navegador pode guardar o tema e os recursos offline. O sistema operacional controla o histórico da área de transferência.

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

Use `npm run dev` para desenvolver e `npm run audit:catalog` para regenerar o relatório após alterar os roteiros. O build produz a PWA em `dist/` e o arquivo portátil `Lab-de-Suporte.html`. Os testes de navegador usam a porta 4389 e gravam capturas em `test-results/telas/`.

- [Guia técnico, arquitetura e instalação](lab-suporte/README.md)
- [Resultados e roteiro de homologação em aparelhos físicos](lab-suporte/docs/RELATORIO.md)
- [Referências técnicas](lab-suporte/docs/REFERENCIAS.md)
- [Fluxo de testes e publicação](.github/workflows/deploy.yml)
