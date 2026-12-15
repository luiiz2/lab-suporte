import { BookOpen, GraduationCap, LockKeyhole } from 'lucide-react'
import { shortcuts } from './library'
import { DataTable } from './shared'

export default function Guide({
  beginner = false,
  toggleBeginner,
  goTraining,
}: {
  beginner?: boolean
  toggleBeginner?: () => void
  goTraining?: () => void
}) {
  return (
    <>
      <h1>Como usar</h1>
      <div className="panel">
        <h2>
          <BookOpen />
          Atendimento N1 e N2 (Windows, Linux, Redes, AD e M365)
        </h2>
        <ol>
          <li>
            <span>
              <b>Comece direto pelo sintoma:</b> pesquise o problema ou clique em um card na tela
              inicial — o diagnóstico já abre direto na <b>Pergunta 1</b>, sem formulário inicial
              obrigatório. O app não acessa o computador nem detecta a versão do Windows sozinho.
            </span>
          </li>
          <li>
            <span>
              <b>Teste na máquina antes de responder:</b> siga o bloco <b>Como verificar</b> e
              compare o que aparece na estação com <b>Sim</b> e <b>Não</b>. Se precisar de
              referência, abra o exemplo ou o <b>guia visual anotado</b> (toque na imagem para
              ampliar ou pressione Enter e feche com Esc). As telas são ilustrativas e podem variar
              entre versões. No teclado, <b>Windows</b> é a tecla com o ícone da janela e <b>+</b>{' '}
              quer dizer apertar as teclas juntas.
            </span>
          </li>
          <li>
            <span>
              <b>Não chute quando não der para checar:</b> se não conseguiu fazer o teste ou ele não
              faz sentido naquele cenário, use <b>Não consegui verificar</b> ou{' '}
              <b>Não se aplica</b>. Use <b>Voltar</b> para corrigir uma resposta ou <b>Pausar</b>{' '}
              para consultar as Ferramentas sem perder o andamento.
            </span>
          </li>
          <li>
            <span>
              <b>Resolva direto na estação:</b> ao chegar na tela de solução, siga o passo a passo
              prático diretamente no computador atendido (sempre dentro do que a TI autoriza) e
              confirme no reteste se o problema foi resolvido.
            </span>
          </li>
          <li>
            <span>
              <b>Gere o texto do chamado só se precisar:</b> para registrar o atendimento no sistema
              oficial, clique em <b>Gerar texto para chamado (opcional)</b> na tela de solução. O
              app não inventa número de protocolo: informe o nº do chamado real se ele já existir,
              ou copie direto no formato <b>Completo</b> ou <b>Compacto</b>. Depois de colar, use{' '}
              <b>Limpar cópia</b> se quiser esvaziar a área de transferência e clique em{' '}
              <b>Concluir e voltar</b>. Para praticar em segurança, use a aba <b>Treino</b>.
            </span>
          </li>
        </ol>
        <h2>
          <GraduationCap />
          Primeiros passos para técnicos iniciantes
        </h2>
        <p>
          Se você está começando no suporte N1, ative o <b>Modo iniciante</b> para ver explicações
          extras em linguagem direta, glossário rápido e alertas de “o que evitar” dentro de cada
          pergunta do diagnóstico.
        </p>
        {toggleBeginner && (
          <div className="actions">
            <button
              type="button"
              className={beginner ? 'primary' : 'secondary'}
              aria-pressed={beginner}
              onClick={toggleBeginner}
            >
              <GraduationCap />
              {beginner ? 'Modo iniciante: ativado' : 'Ativar Modo iniciante'}
            </button>
            {goTraining && (
              <button type="button" className="secondary" onClick={goTraining}>
                Praticar na aba Treino
              </button>
            )}
          </div>
        )}
        <ol>
          <li>
            <span>
              <b>Método dos 5 passos:</b> (1) ouça o sintoma sem interromper, (2) colete evidências
              na tela ou no terminal, (3) isole se a falha é física, de rede, de conta ou de
              aplicativo, (4) aplique apenas ações autorizadas preservando arquivos abertos e (5)
              reteste com o usuário antes de encerrar.
            </span>
          </li>
          <li>
            <span>
              <b>Nunca peça nem anote senhas:</b> deixe o próprio usuário digitar credenciais e
              códigos de verificação. Em chamados, registre sintomas, códigos de erro e evidências —
              nunca senhas ou dados pessoais desnecessários.
            </span>
          </li>
          <li>
            <span>
              <b>Compare antes de mexer no sistema:</b> testar em outro ponto, outro navegador
              anônimo ou no webmail descarta metade das hipóteses em segundos sem risco para o
              equipamento.
            </span>
          </li>
          <li>
            <span>
              <b>Escalar bem é sinal de profissionalismo:</b> quando faltar permissão administrativa
              ou a causa estiver no servidor/rede, leve ao N2 o horário do erro, o código exato,
              quais testes já foram feitos e o patrimônio do equipamento.
            </span>
          </li>
        </ol>
        <h2>
          <LockKeyhole />
          Armazenamento e privacidade
        </h2>
        <p>
          O atendimento, o inventário e as listas ficam na memória da aba. Concluir ou descartar
          remove o diagnóstico atual. Para apagar também o inventário e as listas, use{' '}
          <b>Encerrar sessão</b>. Sair da página, recarregar ou fechar a aba encerra a sessão.
          Alternar entre abas não inicia um temporizador. Use <b>Ocultar</b> para esconder a tela.
        </p>
        <p>
          O navegador pode guardar o tema e os arquivos do aplicativo para uso offline.
          O texto copiado fica na área de transferência do sistema. O botão <b>Limpar cópia</b>{' '}
          substitui a cópia atual, mas o sistema pode manter um histórico próprio.
          Nunca registre senhas, chaves de recuperação ou dados pessoais desnecessários.
        </p>
        <h2>Instalar no celular (Android e iPhone) ou computador</h2>
        <p>
          <b>Android (Chrome ou Edge):</b> abra o endereço HTTPS com internet, toque no menu (<b>⋮</b>{' '}
          no canto superior direito) e escolha <b>Instalar aplicativo</b> ou{' '}
          <b>Adicionar à tela inicial › Instalar</b>.
        </p>
        <p>
          <b>iPhone / iPad (Safari):</b> abra o endereço HTTPS no Safari, toque em{' '}
          <b>Compartilhar</b>, escolha <b>Adicionar à Tela de Início</b>, ative{' '}
          <b>Abrir como App da Web</b> se disponível e toque em <b>Adicionar</b>.
        </p>
        <p>
          <b>Computador (Chrome ou Edge):</b> clique no ícone de instalação na barra de endereços ou
          use o menu do navegador para instalar o app na área de trabalho.
        </p>
        <p>
          <b>Primeiro uso offline:</b> depois de instalar, abra pelo ícone ainda com internet,
          aguarde aparecer <b>Offline disponível</b> no topo e teste reabrir em modo avião. O
          arquivo HTML portátil também roda direto em navegadores compatíveis, separado da
          instalação.
        </p>
        <p>
          Roteiros, inventário temporário, treino, calculadoras e biblioteca funcionam sem internet.
          Já instalar, atualizar o app e testar sites, VPN ou e-mail continuam dependendo de conexão
          — e os testes de rede são feitos manualmente na estação atendida.
        </p>
        <h2>Navegação pelo teclado</h2>
        <p>
          Pressione <kbd>/</kbd> para buscar e <kbd>1</kbd> ou <kbd>2</kbd> para escolher uma das
          duas primeiras respostas no diagnóstico. Em Ferramentas, use as setas para a esquerda e
          para a direita para mudar de categoria. <kbd>Home</kbd> leva à primeira e <kbd>End</kbd>{' '}
          à última. Com uma imagem ampliada, pressione <kbd>Esc</kbd> para voltar.
        </p>
        <h2>Atalhos úteis no Windows 10 e 11</h2>
        <DataTable heads={['Atalho', 'Função']} rows={shortcuts} />
        <h2>Sobre a aplicação</h2>
        <p>
          Lab de Suporte 4.0 · Luiz Artur. Feito em React e TypeScript, empacotado com Vite e com
          service worker para funcionar offline como aplicativo web (PWA).
        </p>
      </div>
    </>
  )
}
