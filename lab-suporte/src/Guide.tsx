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
          {[
            'Pesquise o sintoma, selecione o equipamento e ajuste o relato. O app não acessa o computador nem detecta a versão do Windows.',
            'Leia Como verificar e compare o que vê com Sim e Não. Windows é a tecla com o símbolo da janela. O sinal + significa pressionar as teclas juntas.',
            'Anote evidências antes de responder. Se não conseguiu executar, marque Não consegui verificar. Se o teste não faz sentido para o caso, marque Não se aplica. Ambas as opções registram o limite da investigação sem atribuir uma causa.',
            'Siga apenas procedimentos autorizados. Testes de consulta normalmente não precisam de elevação. Se houver restrição, peça apoio à equipe responsável.',
            'Use Voltar para corrigir o caminho ou Pausar para deixar o atendimento de lado. Há espaço para um rascunho por sessão.',
            'Descreva somente ações realizadas. Sim no reteste significa resolvido, Não significa não resolvido e Não testei indica pendência. Só confirme encaminhamento após a equipe receber o caso.',
            'Revise no formato Completo ou Compacto, copie e cole no sistema oficial e toque em Concluir atendimento. Nada fica salvo em histórico. Após colar, use Limpar cópia se quiser apagar a área de transferência. Para simulações use Treino.',
          ].map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <h3>
          <LockKeyhole />
          Armazenamento e privacidade
        </h3>
        <p>
          Nada é gravado no aparelho nem enviado pela internet, e o aplicativo não mantém histórico
          de chamados. O rascunho em andamento, o inventário temporário e os checklists existem só
          na memória desta página e só são apagados ao concluir/descartar, ao recarregar ou fechar
          a página ou ao tocar em Encerrar sessão — sem exclusão automática por tempo. Use Ocultar
          na barra de sessão para proteger a tela temporariamente enquanto atende no setor. Cada aba
          tem sua própria sessão. O único registro que sai do app é o texto que você copia para o
          sistema oficial. Não registre senhas nem dados de pacientes. Só a preferência de tema fica
          salva.
        </p>
        <h3>Instalar no celular (Android e iPhone) ou computador</h3>
        <p>
          <b>Android (Chrome ou Edge):</b> abra o endereço HTTPS conectado, toque no menu (<b>⋮</b>{' '}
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
          <b>Primeiro uso offline:</b> abra pelo ícone instalado ainda conectado à internet, aguarde
          aparecer <b>Offline disponível</b> no topo e teste reabrir em modo avião. O arquivo HTML
          portátil também funciona em navegadores compatíveis, separado da instalação.
        </p>
        <p>
          Roteiros, inventário temporário, treino, calculadoras e biblioteca funcionam sem conexão.
          Instalação, atualização, abertura de sites, VPN, e-mail e envio a serviços externos dependem
          de conexão. Um teste de rede é realizado manualmente na estação atendida.
        </p>
        <h3>Atalhos úteis no Windows 10 e 11</h3>
        <DataTable heads={['Atalho', 'Função']} rows={shortcuts} />
        <h3>Sobre a aplicação</h3>
        <p>
          Lab de Suporte 3.0 · Luiz Artur. React e TypeScript apresentam as decisões. Vite gera a
          distribuição e o service worker guarda os recursos da PWA.
        </p>
      </div>
    </>
  )
}
