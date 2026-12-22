## Resumo

<!-- Descreva brevemente o que este Pull Request altera e o motivo da mudança. -->

## Tipo de mudança

- [ ] Correção de bug (`fix`)
- [ ] Nova funcionalidade (`feat`)
- [ ] Revisão ou ampliação de conteúdo técnico (roteiros, SOPs, comandos, glossário)
- [ ] Refatoração ou melhoria de performance (`refactor`)
- [ ] Documentação ou organização do repositório (`docs` / `chore`)

## Issues relacionadas

<!-- Ex.: Fecha #12 -->

## Como foi testado

<!-- Descreva os comandos executados e os cenários verificados. -->

## Checklist obrigatório

- [ ] `npm run lint` executado em `lab-suporte/` sem erros ou avisos
- [ ] `npm test` executado com todos os testes passando
- [ ] `npm run audit:catalog -- --check` validado (ou `sync:catalog` + `audit:catalog` executados se houve alteração no catálogo)
- [ ] `npm run build` compilou tanto `dist/` (PWA) quanto `Lab-de-Suporte.html`
- [ ] `npm run test:e2e` validou navegação, privacidade e modo offline
- [ ] Privacidade em memória preservada (nenhum dado de atendimento salvo em `localStorage`/`sessionStorage`/`IndexedDB`)
- [ ] Nenhum comando destrutivo introduzido e todo comando de procedimento vinculado por `commandId`
- [ ] Nenhum Markdown bruto (`**` ou crases soltas) vazando em textos de interface ou resumos copiáveis
