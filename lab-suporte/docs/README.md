# Documentação Técnica — Lab de Suporte

Índice dos documentos de cobertura, histórico, validação e referências técnicas mantidos em `lab-suporte/docs/`.

## Documentação ativa

| Arquivo | Descrição |
| --- | --- |
| [COBERTURA.md](COBERTURA.md) | Relatório gerado automaticamente por `npm run audit:catalog` com contagem de perguntas, soluções, comandos, caminhos e imagens de cada um dos 150 roteiros. |
| [MUDANCAS.md](MUDANCAS.md) | Histórico técnico detalhado da evolução por módulo e versão (`v3.2` → `v6.0.0`). Para um resumo rápido em formato SemVer, consulte [CHANGELOG.md](../../CHANGELOG.md). |
| [RELATORIO.md](RELATORIO.md) | Registro das verificações automatizadas e roteiro de homologação em aparelhos físicos (Android, iPhone, Windows, Linux e macOS). |
| [REFERENCIAS.md](REFERENCIAS.md) | Lista de fontes oficiais (Microsoft Support/Learn, RFCs, Apple, Dell, systemd, CUPS, Fluke, IEEE) consultadas na revisão dos roteiros e da biblioteca. |

## Registros de revisão documental (série v5)

Documentos preservados como trilha de auditoria da revisão editorial e visual da série `5.0`:

- [VALIDACAO-V5.md](VALIDACAO-V5.md) — Revisão geral da interface, fluxos e caminhos de menu na v5.
- [VALIDACAO-IMAGENS-V5.md](VALIDACAO-IMAGENS-V5.md) — Inventário da substituição de telas simuladas por capturas oficiais, recortes PT-BR, hardware e diagramas.
- [VALIDACAO-WINDOWS.md](VALIDACAO-WINDOWS.md) — Conferência dos 87 roteiros e 186 perguntas alinhados ao Windows 11.
- [VALIDACAO-APPS.md](VALIDACAO-APPS.md) — Conferência documental de Office, Outlook, Teams, OneDrive, M365/Intune, AD/Entra, Linux/CUPS e navegadores.

## Capturas de tela (`telas/`)

As imagens em [telas/](telas/) ilustram o [README principal](../../README.md) e o [README técnico](../README.md):

- `inicio.png`, `diagnostico.png`, `solucao.png`, `procedimentos.png`, `ferramentas.png`, `treino.png` e `desktop.png`.

Para regenerá-las a partir do código atual via Playwright (em `lab-suporte/`):

```sh
# Linux / macOS
CAPTURE_DIR=docs/telas npm run test:e2e

# Windows (PowerShell)
$env:CAPTURE_DIR="docs/telas"; npm run test:e2e; Remove-Item Env:CAPTURE_DIR
```
