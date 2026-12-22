import { useEffect, useState, type ReactNode } from 'react'
import { CheckCircle2, ChevronDown, Download, GraduationCap } from 'lucide-react'
import { shortcuts } from './shortcuts'
import { DataTable } from './shared'

const feedbackPrivacy =
  'Este canal é público. Não inclua dados de chamados, senhas, nomes de clientes, IPs internos ou capturas de ambientes corporativos.'

const feedbackUrl =
  'https://github.com/luiiz2/lab-suporte/issues/new?' +
  new URLSearchParams({
    title: 'Correção ou sugestão de roteiro',
    body: [
      feedbackPrivacy,
      '',
      'Versão do app: v6.0',
      'Aba e nome do roteiro ou procedimento:',
      'Etapa e descrição curta do ajuste ou sugestão:',
    ].join('\n'),
  })

const guideTerms: Record<'webmail' | 'HTTPS' | 'VPN', string> = {
  webmail:
    'Versão do e-mail aberta direto no navegador (como Outlook na Web ou Gmail) — serve para testar se a falha está na conta ou apenas no aplicativo Outlook instalado.',
  HTTPS:
    'Endereço web seguro iniciado por https://, com conexão criptografada — exigido pelos navegadores para instalar o aplicativo offline.',
  VPN:
    'Túnel criptografado pela internet usado fora do escritório para conectar o computador à rede interna da empresa.',
}

type GuideTermKey = keyof typeof guideTerms

function GuideInlineTerms({
  terms,
  openTerm,
  onToggle,
}: {
  terms: GuideTermKey[]
  openTerm: string | null
  onToggle: (term: GuideTermKey) => void
}) {
  const active = terms.find((t) => t === openTerm)
  return (
    <div className="guide-terms">
      <div className="term-chips">
        {terms.map((term) => {
          const expanded = active === term
          return (
            <button
              key={term}
              type="button"
              className="term-chip"
              aria-expanded={expanded}
              onClick={() => onToggle(term)}
            >
              O que é {term}?
            </button>
          )
        })}
      </div>
      {active && (
        <div className="term-def" role="status">
          <b>{active}:</b> {guideTerms[active]}
        </div>
      )}
    </div>
  )
}

function Accordion({
  id,
  title,
  open,
  onToggle,
  children,
}: {
  id: string
  title: string
  open: boolean
  onToggle: () => void
  children: ReactNode
}) {
  const panelId = `guide-panel-${id}`
  return (
    <div className="guide-accordion">
      <button
        type="button"
        className="guide-accordion-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span>{title}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      <div id={panelId} className="guide-accordion-panel" hidden={!open}>
        {children}
      </div>
    </div>
  )
}

interface OfflinePackStatus {
  cached: number
  total: number
  mediaCached: number
  mediaTotal: number
  transferBytes: number
  done: boolean
  running?: boolean
  failed?: number
  error?: boolean
}

function formatMb(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '4'
  return (bytes / (1024 * 1024)).toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
}

function OfflinePackControl() {
  const isPortable = location.protocol === 'file:'
  const hasSw = !isPortable && 'serviceWorker' in navigator
  const [status, setStatus] = useState<OfflinePackStatus | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!hasSw) return
    let active = true

    const queryStatus = async () => {
      try {
        const reg = await navigator.serviceWorker.getRegistration()
        const worker = reg?.active
        if (!worker || !active) return
        const channel = new MessageChannel()
        channel.port1.onmessage = (event) => {
          const data = event.data as OfflinePackStatus | undefined
          if (!active || !data || data.error) return
          setStatus(data)
        }
        worker.postMessage({ type: 'GET_OFFLINE_STATUS' }, [channel.port2])
      } catch {
        /* Ambiente sem Service Worker ativo */
      }
    }

    const onMessage = (event: MessageEvent) => {
      const data = event.data as (OfflinePackStatus & { type?: string }) | undefined
      if (!active || !data || data.type !== 'OFFLINE_PROGRESS') return
      if (data.error) {
        setDownloading(false)
        setErrorMsg('Não foi possível baixar o acervo offline agora. Tente novamente.')
        return
      }
      setStatus(data)
      setDownloading(!!data.running)
      if (!data.running) {
        if ((data.failed ?? 0) > 0) {
          setErrorMsg(
            !navigator.onLine
              ? 'Sem conexão. Conecte-se à internet para concluir o download offline.'
              : `Falha ao baixar ${data.failed} arquivo(s). Toque novamente quando a conexão estabilizar.`,
          )
        } else {
          setErrorMsg('')
        }
      }
    }

    navigator.serviceWorker.addEventListener('message', onMessage)
    void queryStatus()
    return () => {
      active = false
      navigator.serviceWorker.removeEventListener('message', onMessage)
    }
  }, [hasSw])

  async function startDownload() {
    setErrorMsg('')
    if (!navigator.onLine) {
      setErrorMsg('Sem conexão. Conecte-se à internet para baixar o acervo completo.')
      return
    }
    try {
      const reg = await navigator.serviceWorker.getRegistration()
      const worker = reg?.active
      if (!worker) {
        setErrorMsg('Serviço offline ainda não está ativo. Recarregue a página e tente novamente.')
        return
      }
      setDownloading(true)
      worker.postMessage({ type: 'CACHE_FULL_OFFLINE' })
    } catch {
      setDownloading(false)
      setErrorMsg('Não foi possível iniciar o download offline neste navegador.')
    }
  }

  if (isPortable) {
    return (
      <p className="small guide-offline-note">
        Esta cópia portátil em arquivo único já inclui todos os roteiros e imagens para uso sem internet.
      </p>
    )
  }
  if (!hasSw || !status) return null

  const mbLabel = formatMb(status.transferBytes)
  const ratio = status.total > 0 ? Math.min(100, Math.round((status.cached / status.total) * 100)) : 0

  return (
    <div className="guide-offline-pack" role="region" aria-label="Acervo offline completo">
      {status.done ? (
        <p className="guide-offline-done" role="status">
          <CheckCircle2 aria-hidden="true" />
          <span>
            Acervo offline completo salvo ({status.cached}/{status.total} arquivos ·{' '}
            {status.mediaCached} imagens).
          </span>
        </p>
      ) : (
        <>
          <p className="small">
            Por padrão, imagens e catálogos são baixados sob demanda para economizar dados. Em cache:{' '}
            <b>
              {status.cached}/{status.total}
            </b>{' '}
            arquivos ({status.mediaCached}/{status.mediaTotal} imagens).
          </p>
          <div className="guide-offline-actions">
            <button
              type="button"
              className="secondary"
              disabled={downloading}
              onClick={startDownload}
            >
              <Download aria-hidden="true" />
              {downloading
                ? `Baixando acervo… ${status.cached}/${status.total} (${ratio}%)`
                : `Baixar acervo offline completo (~${mbLabel} MB)`}
            </button>
          </div>
          {downloading && (
            <progress
              className="guide-offline-progress"
              max={status.total}
              value={status.cached}
              aria-label="Progresso do download do acervo offline"
            />
          )}
        </>
      )}
      {errorMsg && (
        <p className="small guide-offline-error" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  )
}

export default function Guide({
  beginner = false,
  toggleBeginner,
  goTraining,
}: {
  beginner?: boolean
  toggleBeginner?: () => void
  goTraining?: () => void
}) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({})
  const [openTerm, setOpenTerm] = useState<string | null>(null)

  const toggleSection = (key: string) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }))
  const toggleTerm = (term: GuideTermKey) =>
    setOpenTerm((prev) => (prev === term ? null : term))

  return (
    <>
      <h1>Como usar</h1>
      <p className="page-subtitle">Boas práticas de atendimento, postura e segurança.</p>
      <div className="panel quick-guide">
        <ol>
          <li><span>Em <b>Diagnóstico</b>, busque o problema e selecione o sintoma.</span></li>
          <li><span>Faça o teste no equipamento. Toque na imagem para ampliar e compare o resultado.</span></li>
          <li><span>Escolha a resposta. Se não puder testar, use <b>Não consegui verificar</b>.</span></li>
          <li><span>Aplique apenas as ações autorizadas e confirme o resultado com o usuário.</span></li>
        </ol>
        <p className="guide-notice">
          Nunca peça ou anote senhas, códigos de verificação ou chaves de recuperação.
          Copie o resumo antes de sair ou recarregar a página.
        </p>
        <p>
          <a
            href={feedbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-describedby="guide-feedback-privacy"
          >
            Reportar erro ou sugerir roteiro
          </a>
          <br />
          <span id="guide-feedback-privacy" className="small">{feedbackPrivacy}</span>
        </p>
        {(toggleBeginner || goTraining) && (
          <div className="guide-beginner-strip" role="region" aria-label="Modo iniciante e treino">
            <div className="guide-beginner-copy">
              <GraduationCap aria-hidden="true" />
              <span>
                <b>Modo iniciante</b> filtra casos N1, mostra guias de terminal e explica termos
                técnicos durante o diagnóstico.
              </span>
            </div>
            <div className="actions">
              {toggleBeginner && (
                <button
                  type="button"
                  className={beginner ? 'primary' : 'secondary'}
                  aria-pressed={beginner}
                  onClick={toggleBeginner}
                >
                  <GraduationCap aria-hidden="true" />
                  {beginner ? 'Modo iniciante: ativado' : 'Ativar Modo iniciante'}
                </button>
              )}
              {goTraining && (
                <button type="button" className="secondary" onClick={goTraining}>
                  Praticar na aba Treino
                </button>
              )}
            </div>
          </div>
        )}
        <section className="guide-map" aria-labelledby="guide-map-heading">
          <h2 id="guide-map-heading">Qual aba usar?</h2>
          <ul className="guide-map-list">
            <li>
              <b>Diagnóstico:</b> descobrir a causa de um problema passo a passo.
            </li>
            <li>
              <b>Procedimentos:</b> roteiros prontos para tarefas conhecidas (ex.: migração, backup,
              recriação de perfil).
            </li>
            <li>
              <b>Ferramentas:</b> comandos comentados (incluindo o bloco{' '}
              <b>Como abrir o terminal certo</b> em <b>Comandos</b>), checklists rápidos, glossário,
              códigos de erro e calculadoras.
            </li>
            <li>
              <b>Treino:</b> situações práticas e simulações corporativas sem alterar nada no
              computador.
            </li>
            <li>
              <b>Guia:</b> atalhos, postura, segurança e referência rápida de uso.
            </li>
          </ul>
          <p className="guide-map-diff">
            <b>Diferença rápida:</b> <b>Diagnóstico</b> investiga a causa · <b>Procedimentos</b>{' '}
            traz o passo a passo completo da tarefa · <b>Checklists</b> faz conferência rápida.
          </p>
        </section>

        <Accordion
          id="pausar"
          title="Corrigir uma resposta ou pausar"
          open={!!openSections.pausar}
          onToggle={() => toggleSection('pausar')}
        >
          <p>
            Use <b>Voltar</b> para mudar uma resposta. Se o teste não fizer sentido no caso,
            escolha <b>Não se aplica</b>.
          </p>
          <p>
            Use <b>Pausar</b> para consultar as ferramentas ou procedimentos. Quando houver um
            diagnóstico pausado em memória, os botões <b>Retomar</b> e <b>Descartar</b> aparecem no
            topo da aba <b>Diagnóstico</b>.
          </p>
        </Accordion>

        <Accordion
          id="chamado"
          title="Registrar o chamado ou encaminhar ao N2"
          open={!!openSections.chamado}
          onToggle={() => toggleSection('chamado')}
        >
          <p>
            <b>N1</b> cobre o atendimento inicial e seguro; <b>N2</b> trata casos avançados ou
            escalonados que podem exigir acesso administrativo ou validação da TI. O próprio
            aplicativo também traz roteiros sinalizados com o selo <b>N2</b>.
          </p>
          <p>
            Na tela final de solução do Diagnóstico, use <b>Copiar resumo das verificações</b>{' '}
            (aparece ao concluir a triagem) para copiar o problema, as respostas dadas e a solução
            encontrada e colar no sistema oficial de chamados.
          </p>
          <p>
            Se faltar permissão ou a falha depender da rede ou do servidor, envie ao N2 o patrimônio,
            o horário, o erro exato e os testes feitos. Retire dados pessoais desnecessários.
          </p>
          <p>
            Depois de colar no sistema oficial, use <b>Concluir e voltar</b>.
          </p>
        </Accordion>

        <Accordion
          id="iniciantes"
          title="Primeiros passos para técnicos iniciantes"
          open={!!openSections.iniciantes}
          onToggle={() => toggleSection('iniciantes')}
        >
          <p>
            Ouça o usuário e confirme onde aparece a falha. Compare com outro navegador,
            o webmail ou outra estação. Salve os arquivos abertos antes de alterar o sistema.
          </p>
          <p>
            Comece pelos casos <b>N1</b> (atendimento inicial e seguro). Quando encontrar roteiros
            marcados como <b>N2</b>, confirme antes se você tem permissão administrativa ou valide
            com a equipe de TI.
          </p>
          <p>
            Se ficar em dúvida sobre qual ambiente/terminal abrir (Prompt de Comando (CMD),
            PowerShell ou Bash no Linux) ou quando executar com privilégio elevado (como
            Administrador ou com <code>sudo</code>), consulte o bloco{' '}
            <b>Como abrir o terminal certo</b> no topo de <b>Ferramentas › Comandos</b>.
          </p>
          <p>
            O aplicativo orienta o teste. Você confere a versão do sistema e executa os comandos.
            As imagens são exemplos e podem variar entre versões.
          </p>
          {beginner && (
            <GuideInlineTerms
              terms={['webmail']}
              openTerm={openTerm}
              onToggle={toggleTerm}
            />
          )}
        </Accordion>

        <Accordion
          id="atalhos"
          title="Atalhos de teclado"
          open={!!openSections.atalhos}
          onToggle={() => toggleSection('atalhos')}
        >
          <p>
            Use <kbd>/</kbd> para focar a busca (fora de campos de texto), <kbd>1</kbd> ou{' '}
            <kbd>2</kbd> para selecionar as duas primeiras opções no <b>Diagnóstico</b> (ou{' '}
            <kbd>1</kbd>–<kbd>3</kbd> e <kbd>Enter</kbd> para avançar no <b>Treino</b>) e{' '}
            <kbd>Esc</kbd> para fechar uma imagem ampliada.
          </p>
          <p>
            Em Ferramentas, use as setas para trocar de categoria, <kbd>Home</kbd> para ir à primeira
            e <kbd>End</kbd> para ir à última.
          </p>
          <p>No Windows 11, pressione a tecla do logotipo do Windows junto com as teclas indicadas.</p>
          <DataTable heads={['Atalho', 'Função']} rows={shortcuts} />
        </Accordion>

        <Accordion
          id="offline"
          title="Instalar e usar offline"
          open={!!openSections.offline}
          onToggle={() => toggleSection('offline')}
        >
          <p>Abra o site por HTTPS com internet e siga as instruções do aparelho.</p>
          <p><b>Android (Chrome ou Edge)</b> — No Chrome, abra ⋮ → Adicionar à tela inicial → Instalar. No Edge, procure a opção de instalação no menu, se disponível.</p>
          <p><b>iPhone e iPad (Safari)</b> — Abra Compartilhar, em Mais (…) se necessário. Escolha Adicionar à Tela de Início. Ative “Abrir como App da Web” se disponível e toque em Adicionar.</p>
          <p><b>Computador (Chrome ou Edge)</b> — Use o ícone de instalação na barra de endereços ou o menu do navegador.</p>
          <p>
            Abra pelo ícone com internet. Aguarde <b>Offline disponível</b> e teste em modo avião.
            O projeto também gera uma versão portátil em arquivo único (<code>Lab-de-Suporte.html</code>,
            criada pelo build do aplicativo), que abre direto no navegador sem instalação.
          </p>
          <p>
            Roteiros, treino e ferramentas funcionam offline.
            Para atualizar o aplicativo ou testar sites, VPN e e-mail, conecte-se à rede.
          </p>
          <OfflinePackControl />
          {beginner && (
            <GuideInlineTerms
              terms={['HTTPS', 'VPN']}
              openTerm={openTerm}
              onToggle={toggleTerm}
            />
          )}
        </Accordion>

        <Accordion
          id="privacidade"
          title="Privacidade e dados da sessão"
          open={!!openSections.privacidade}
          onToggle={() => toggleSection('privacidade')}
        >
          <p>
            O diagnóstico pausado, o andamento do <b>Treino</b> e as marcações de checklists e
            procedimentos ficam apenas na memória desta aba. Trocar de aba mantém tudo ativo;
            concluir ou descartar remove o diagnóstico atual.
          </p>
          <p>
            Sair da página, recarregar ou fechar a aba apaga tudo automaticamente. O navegador
            pode manter apenas o tema, o modo iniciante e os arquivos offline.
          </p>
          <p>
            Atenção à área de transferência: mesmo após fechar o aplicativo, o Windows pode manter
            o texto copiado no histórico de cópias (<kbd>Windows + V</kbd>) — limpe a área de
            transferência ao encerrar o atendimento em máquinas compartilhadas.
          </p>
        </Accordion>

        <p className="small">Lab de Suporte 6.0 · build {__BUILD_ID__} · Luiz Artur Conceição</p>
      </div>
    </>
  )
}
