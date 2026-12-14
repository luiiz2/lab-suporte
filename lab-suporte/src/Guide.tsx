import { BookOpen, LockKeyhole } from 'lucide-react'
import { shortcuts } from './library'
import { DataTable } from './shared'

export default function Guide() {
  return (
    <>
      <h1>Como usar</h1>
      <div className="panel">
        <h3>
          <BookOpen />
          Atendimento no Windows 10 e 11
        </h3>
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
              ampliar). No teclado, <b>Windows</b> é a tecla com o ícone da janela e <b>+</b> quer
              dizer apertar as teclas juntas.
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
        <h3>
          <LockKeyhole />
          Armazenamento e privacidade
        </h3>
        <p>
          Nada fica gravado no aparelho nem é enviado pela internet, e o app não mantém histórico de
          chamados. O atendimento em andamento, o inventário temporário e os checklists existem só
          na memória desta página e só são apagados ao concluir ou descartar, ao recarregar ou
          fechar a página ou ao clicar em <b>Encerrar sessão</b> — sem exclusão automática por
          tempo. Use <b>Ocultar</b> na barra de sessão para esconder a tela temporariamente enquanto
          atende no setor. Cada aba tem sua própria sessão. O único registro que sai do app é o
          texto que você copia para o sistema oficial. Nunca anote senhas nem dados de pacientes. Só
          a preferência de tema fica salva no navegador.
        </p>
        <h3>Instalar no celular (Android e iPhone) ou computador</h3>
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
        <h3>Atalhos úteis no Windows 10 e 11</h3>
        <DataTable heads={['Atalho', 'Função']} rows={shortcuts} />
        <h3>Sobre a aplicação</h3>
        <p>
          Lab de Suporte 3.1 · Luiz Artur. Feito em React e TypeScript, empacotado com Vite e com
          service worker para funcionar offline como aplicativo web (PWA).
        </p>
      </div>
    </>
  )
}
