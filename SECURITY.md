# Política de Segurança

A segurança operacional e a privacidade dos dados do técnico e do usuário final são pilares arquiteturais do **Lab de Suporte**.

## Versões suportadas

| Versão | Suporte de segurança |
| --- | --- |
| `6.x` | Sim (versão ativa) |
| `< 6.0` | Não |

## Arquitetura de segurança e privacidade

- **Sem execução na estação:** o aplicativo apenas orienta o técnico e exibe comandos para revisão e cópia manual; nenhum comando é executado automaticamente.
- **100% offline e zero telemetria:** a aplicação não transmite dados para servidores externos. A política CSP publicada (`connect-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `Referrer-Policy: no-referrer`) restringe comunicações e incorporação externa.
- **Sessão estritamente em memória:** diagnósticos pausados, anotações, marcações de procedimentos, checklists e progresso de treino existem apenas na memória da aba e são descartados automaticamente ao recarregar, encerrar a sessão ou sair da página (`pagehide` e `pageshow` com `persisted`).
- **Prevenção de comandos destrutivos:** testes automatizados bloqueiam a introdução de comandos de alto risco/destrutivos nos roteiros e procedimentos, e comandos que exigem elevação ou cuidado operacional exibem alertas explícitos antes da cópia.

## Como reportar uma vulnerabilidade

Se você encontrar uma vulnerabilidade de segurança (como XSS, bypass de CSP, vazamento de dados de sessão em armazenamento persistente ou falha crítica em dependências):

1. **Não abra uma issue pública** com detalhes exploráveis, credenciais, IPs internos ou dados reais de clientes.
2. Envie o relato de forma privada utilizando a aba **Security → Advisories → Report a vulnerability** deste repositório no GitHub (quando habilitada).
3. Caso o canal privado não esteja disponível no momento, abra uma issue curta sem detalhes sensíveis solicitando contato privado com o mantenedor.

### Informações úteis no relato

- Versão do aplicativo (visível no rodapé ou na aba **Guia**) e modo de uso (PWA na Vercel ou `Lab-de-Suporte.html`).
- Navegador, sistema operacional e passos mínimos para reproduzir o problema.
- Impacto estimado e, se possível, sugestão de correção.

O mantenedor avaliará o relato, confirmará a reprodução e coordenará a correção antes da divulgação pública.
