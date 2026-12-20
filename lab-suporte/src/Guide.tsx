import { ChevronDown, GraduationCap } from 'lucide-react'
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
      <div className="panel quick-guide">
        <ol>
          <li><span>Em <b>Diagnóstico</b>, busque o problema e selecione o sintoma.</span></li>
          <li><span>Faça o teste no equipamento. Toque na imagem para ampliar e compare o resultado.</span></li>
          <li><span>Escolha a resposta. Se não puder testar, use <b>Não consegui verificar</b>.</span></li>
          <li><span>Aplique apenas as ações autorizadas e confirme o resultado com o usuário.</span></li>
        </ol>
        <p className="guide-notice">
          Nunca peça ou anote senhas, códigos de verificação ou chaves de recuperação.
          Copie o chamado antes de sair ou recarregar a página.
        </p>
        <details>
          <summary>Corrigir uma resposta ou pausar <ChevronDown /></summary>
          <p>
            Use <b>Voltar</b> para mudar uma resposta. Se o teste não fizer sentido no caso,
            escolha <b>Não se aplica</b>.
          </p>
          <p>
            Use <b>Pausar</b> para consultar as ferramentas. Para continuar, volte a
            <b> Diagnóstico</b> e toque em <b>Retomar</b> na mesma aba.
          </p>
        </details>
        <details>
          <summary>Registrar o chamado ou encaminhar ao N2 <ChevronDown /></summary>
          <p>
            Na solução, escolha <b>Gerar texto para chamado (opcional)</b>. Informe o número real,
            se houver. Copie o texto completo ou compacto e cole no sistema de chamados.
          </p>
          <p>
            Se faltar permissão ou a falha depender da rede ou do servidor, envie ao N2 o patrimônio,
            o horário, o erro exato e os testes feitos. Retire dados pessoais desnecessários.
          </p>
          <p>
            Depois de registrar, use <b>Limpar cópia</b> e <b>Concluir e voltar</b>.
          </p>
        </details>
        <details>
          <summary>Primeiros passos para técnicos iniciantes <ChevronDown /></summary>
          <p>
            Ouça o usuário e confirme onde aparece a falha. Compare com outro navegador,
            o webmail ou outra estação. Salve os arquivos abertos antes de alterar o sistema.
          </p>
          <p>
            O aplicativo orienta o teste. Você confere a versão do sistema e executa os comandos.
            As imagens são exemplos e podem variar entre versões.
          </p>
          <p>O modo iniciante explica os termos e mostra dicas durante o diagnóstico.</p>
          <div className="actions">
            {toggleBeginner && (
              <button
                type="button"
                className={beginner ? 'primary' : 'secondary'}
                aria-pressed={beginner}
                onClick={toggleBeginner}
              >
                <GraduationCap />
                {beginner ? 'Modo iniciante: ativado' : 'Ativar Modo iniciante'}
              </button>
            )}
            {goTraining && (
              <button type="button" className="secondary" onClick={goTraining}>
                Praticar na aba Treino
              </button>
            )}
          </div>
        </details>
        <details>
          <summary>Atalhos de teclado <ChevronDown /></summary>
          <p>
            Use <kbd>/</kbd> para buscar, <kbd>1</kbd> ou <kbd>2</kbd> para responder
            e <kbd>Esc</kbd> para fechar uma imagem ampliada.
          </p>
          <p>
            Em Ferramentas, use as setas para trocar de categoria, <kbd>Home</kbd> para ir à primeira
            e <kbd>End</kbd> para ir à última.
          </p>
          <p>No Windows 10 e 11, pressione a tecla do logotipo do Windows junto com as teclas indicadas.</p>
          <DataTable heads={['Atalho', 'Função']} rows={shortcuts} />
        </details>
        <details>
          <summary>Instalar e usar offline <ChevronDown /></summary>
          <p>Abra o site por HTTPS com internet e siga as instruções do aparelho.</p>
          <p><b>Android (Chrome ou Edge)</b> — No Chrome, abra ⋮ → Adicionar à tela inicial → Instalar. No Edge, procure a opção de instalação no menu, se disponível.</p>
          <p><b>iPhone e iPad (Safari)</b> — Abra Compartilhar, em Mais (…) se necessário. Escolha Adicionar à Tela de Início. Ative “Abrir como App da Web” se disponível e toque em Adicionar.</p>
          <p><b>Computador (Chrome ou Edge)</b> — Use o ícone de instalação na barra de endereços ou o menu do navegador.</p>
          <p>
            Abra pelo ícone com internet. Aguarde <b>Offline disponível</b> e teste em modo avião.
            O HTML portátil também funciona sem instalação em navegadores compatíveis.
          </p>
          <p>
            Roteiros, inventário, treino e ferramentas funcionam offline.
            Para atualizar o aplicativo ou testar sites, VPN e e-mail, conecte-se à rede.
          </p>
        </details>
        <details>
          <summary>Privacidade e fim da sessão <ChevronDown /></summary>
          <p>
            Trocar de aba mantém os dados. <b>Ocultar</b> apenas esconde a tela.
            Concluir ou descartar remove o diagnóstico atual.
          </p>
          <p>
            <b>Encerrar sessão</b>, sair da página, recarregar ou fechar a aba também apaga o
            inventário e as listas. O navegador pode manter o tema, o modo iniciante e os arquivos offline.
          </p>
          <p>
            <b>Limpar cópia</b> substitui o conteúdo atual da área de transferência.
            O sistema pode guardar um histórico das cópias.
          </p>
        </details>
        <p className="small">Lab de Suporte 5.0 · Luiz Artur</p>
      </div>
    </>
  )
}
