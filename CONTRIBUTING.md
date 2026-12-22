# Contribuindo com o Lab de Suporte

Obrigado pelo interesse em melhorar o **Lab de Suporte**! Contribuições de técnicos de suporte, analistas de infraestrutura e desenvolvedores são muito bem-vindas — seja reportando um erro, revisando um procedimento técnico ou enviando código.

## Formas de contribuir

- **Reportar um bug:** abra uma issue usando o template *Reportar bug* com o passo a passo para reproduzir o problema.
- **Sugerir ou corrigir conteúdo técnico:** abra uma issue de *Sugestão ou revisão técnica* indicando o roteiro, procedimento (SOP), comando ou caminho de menu (Windows 11, Linux, macOS, AD, M365 ou Redes) que precisa de atualização.
- **Propor melhoria de interface ou ferramenta:** abra uma issue de *Solicitar funcionalidade* descrevendo o cenário real de atendimento.
- **Enviar Pull Request:** para mudanças maiores, abra uma issue antes para alinhar o escopo.

## Requisitos do ambiente

- **Node.js 24+** e **npm**
- **Google Chrome** (ou Chromium) instalado localmente para a suíte E2E (Playwright)
- Porta local `4389` livre durante a execução do `test:e2e`

## Executando localmente

Todo o código da aplicação fica dentro de `lab-suporte/`:

```sh
cd lab-suporte
npm ci
npm run dev
```

## Validação obrigatória antes de abrir PR

Execute a suíte completa em `lab-suporte/` e garanta que todos os passos passem sem erros ou avisos:

```sh
npm run lint
npm test
npm run audit:catalog -- --check
npm run build
npm run test:e2e
```

### Quando alterar roteiros ou metadados do catálogo

Sempre que adicionar, remover ou renomear roteiros/perguntas/soluções, execute antes de testar:

```sh
npm run sync:catalog
npm run audit:catalog
```

Revise as mudanças geradas em `lab-suporte/src/catalogIndex.ts` e `lab-suporte/docs/COBERTURA.md` antes de enviar o PR.

### Atualizando capturas da documentação

Se a mudança alterar de forma significativa a interface exibida nas capturas de `lab-suporte/docs/telas/`, regenere-as com:

```sh
# Linux / macOS
CAPTURE_DIR=docs/telas npm run test:e2e

# Windows (PowerShell)
$env:CAPTURE_DIR="docs/telas"; npm run test:e2e; Remove-Item Env:CAPTURE_DIR
```

## Diretrizes técnicas e editoriais (invioláveis)

O Lab de Suporte segue regras rígidas de segurança operacional, privacidade e clareza. Muitas delas são verificadas automaticamente pelos testes:

1. **Privacidade estritamente em memória:** nunca grave dados de atendimento, checklists, progresso de procedimentos ou treino em `localStorage`, `sessionStorage` ou `IndexedDB`. Apenas preferências neutras de interface (`lab-tema`, `lab-iniciante`, `lab-onboarding-visto`) podem ser persistidas.
2. **100% offline e zero chamadas externas:** o aplicativo não deve fazer requisições externas em tempo de execução nem depender de APIs ou CDNs.
3. **Segurança operacional:** não inclua comandos destrutivos sem guarda ou proibidos pelos testes (como `ipconfig /release`, `rm -rf`, `chmod 777`, resets globais de pilha TCP/IP ou limpeza indiscriminada de pastas de spooler). Todo comando em procedimentos precisa de `commandId` exato em `src/commandGuides.ts`.
4. **Honestidade técnica:** nunca invente números de protocolo, métricas ou capturas simulando menus do sistema operacional. Priorize documentação oficial, recortes reais em português, referências físicas de hardware ou diagramas didáticos claramente identificados.
5. **Texto limpo em português (`pt-BR`):** evite Markdown bruto (`**negrito**`, crases soltas) em strings exibidas na interface ou no resumo copiável; use aspas tipográficas (`“...”`) e atalhos padronizados (`Windows + R`, `Ctrl + Shift + Esc`).
6. **Dupla distribuição:** todas as alterações devem compilar sem erros tanto para a PWA (`dist/`) quanto para o arquivo único portátil (`Lab-de-Suporte.html`).

## Padrão de commits

Prefira [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/) em português ou inglês:

- `feat(diagnostico): adiciona roteiro de falha em impressora térmica`
- `fix(ferramentas): corrige cálculo de broadcast para máscara /31`
- `docs(readme): atualiza tabela de comandos e capturas`
- `refactor(procedimentos): simplifica ranqueamento de busca`
- `test(catalogo): garante vínculo estrito de commandId`

## Fluxo de Pull Request

1. Crie uma branch descritiva a partir de `main` (`feat/...`, `fix/...`, `docs/...`).
2. Mantenha commits pequenos, focados e com mensagens claras.
3. Preencha integralmente o checklist do template de Pull Request.
4. Aguarde a aprovação do workflow **Validar projeto** no GitHub Actions.
