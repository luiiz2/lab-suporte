import { useState } from 'react'
import { ChevronDown, BookOpen, LockKeyhole } from 'lucide-react'
import { subnet, cidr } from './subnet'
import { checklists, commands, glossary, parts, pins, ports, ranges, tools } from './library'
import { match } from './tickets'
import { SearchBox, CopyButton } from './shared'
import Records from './Records'
import type { ComponentProps } from 'react'

function Table({ heads, rows }: { heads: string[]; rows: string[][] }) {
  return (
    <table>
      <thead>
        <tr>
          {heads.map((s) => (
            <th key={s}>{s}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((s, j) => (
              <td key={j}>{s}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
export function Tools({
  tab,
  change,
  records,
}: {
  tab: number
  change: (n: number) => void
  records: ComponentProps<typeof Records>
}) {
  const [ip, set] = useState(''),
    [mask, convert] = useState(''),
    [term, find] = useState('')
  const { db, commit } = records
  const block = subnet(ip),
    converted = cidr(mask)
  const list = (tab === 0 ? commands : tab === 7 ? parts : glossary).filter((row) =>
    match(row.join(' '), term),
  )
  return (
    <>
      <h1>Ferramentas</h1>
      <div className="tooltabs">
        {tools.map((s, i) => (
          <button
            key={s}
            aria-pressed={i === tab}
            onClick={() => {
              find('')
              change(i)
            }}
          >
            {s}
          </button>
        ))}
      </div>
      {tab === 2 ? (
        <Records {...records} inventory />
      ) : (
        <div className="panel">
          <h2>
            {tab === 0
              ? 'Comandos do Windows'
              : tab === 1
                ? 'Calculadora de sub-rede'
                : tab === 3
                  ? 'Conversor CIDR'
                  : tools[tab]}
          </h2>
          {tab === 0 && (
            <p>
              Windows + R → digite cmd ou powershell conforme a indicação → Enter. São consultas locais
              ou testes de conectividade. Copiar não executa o comando. Use apenas destinos permitidos.
              Se faltarem permissões ou módulos, solicite apoio ao administrador.
            </p>
          )}
          {[0, 7, 9].includes(tab) && (
            <>
              <SearchBox
                value={term}
                onChange={find}
                placeholder={tab === 0 ? 'Buscar comando (CMD ou PowerShell)' : 'Buscar termo'}
              />
              {!list.length && <p>Nenhum resultado.</p>}
              {list.map(([k, v, t]) =>
                t ? (
                  <div className="cmd" key={v}>
                    <b>{k}</b>
                    <div className="command">
                      <code>{v}</code>
                      <CopyButton text={v} />
                    </div>
                    <p>{t}</p>
                  </div>
                ) : (
                  <div key={k} className="entry">
                    <b>{k}</b>
                    <p>{v}</p>
                  </div>
                ),
              )}
            </>
          )}
          {tab === 1 && (
            <>
              <label>
                IPv4/prefixo
                <input
                  autoComplete="off"
                  placeholder="Exemplo fictício · 192.168.1.20/24"
                  value={ip}
                  onChange={(e) => set(e.target.value)}
                />
              </label>
              {block
                ? block.map(([k, v]) => (
                    <div className="entry row" key={k}>
                      {k}
                      <b>{v}</b>
                    </div>
                  ))
                : ip && <p>Digite quatro números de 0 a 255 e um prefixo de 0 a 32 após a barra.</p>}
              <p>O total inclui todos os endereços do bloco, inclusive os reservados.</p>
            </>
          )}
          {tab === 3 && (
            <>
              <label>
                Prefixo ou máscara IPv4
                <input
                  autoComplete="off"
                  value={mask}
                  onChange={(e) => convert(e.target.value)}
                  placeholder="Exemplo · /24 ou 255.255.255.0"
                />
              </label>
              {converted ? (
                <div className="hint">
                  /{converted.prefix} · {converted.mask}
                </div>
              ) : (
                mask && <p>Use um prefixo de 0 a 32 ou uma máscara contígua.</p>
              )}
            </>
          )}
          {tab === 4 && (
            <>
              <p>
                Portas usuais. O ambiente pode adotar outras configurações. Consulte a política local
                antes de qualquer alteração.
              </p>
              <Table heads={['Serviço', 'Porta', 'Uso']} rows={ports} />
            </>
          )}
          {tab === 5 && (
            <>
              <p>
                Blocos IPv4 de uso privado definidos na RFC 1918. O intervalo 169.254.x.x é de enlace
                local e não faz parte desses blocos.
              </p>
              <Table heads={['Bloco', 'Faixa']} rows={ranges} />
            </>
          )}
          {tab === 6 && (
            <>
              <p>
                Conector de oito posições. Observe os contatos de frente para você, trava para trás e
                cabo apontando para baixo. Leia do pino 1 à esquerda ao 8 à direita. Em cabos diretos,
                use o mesmo padrão nas duas pontas. Em tomadas, siga a legenda do fabricante.
              </p>
              <Table
                heads={['Pino', 'T568A', 'T568B']}
                rows={pins.map((r, i) => [String(i + 1), ...r])}
              />
            </>
          )}
          {tab === 8 && (
            <>
              <p>
                Listas desta sessão, apagadas ao encerrar. A marcação não altera chamados. Limpe a
                lista antes de atender outro equipamento.
              </p>
              {checklists.map(([title, ...rows], i) => {
                const prefix = i + '-'
                return (
                  <details className="record" key={title}>
                    <summary>
                      {title} · {rows.filter((_, j) => db.checks.includes(prefix + j)).length}/
                      {rows.length}
                      <ChevronDown />
                    </summary>
                    {rows.map((s, j) => (
                      <label className="check" key={s}>
                        <input
                          type="checkbox"
                          checked={db.checks.includes(prefix + j)}
                          onChange={(e) =>
                            commit({
                              ...db,
                              checks: e.target.checked
                                ? [...db.checks, prefix + j]
                                : db.checks.filter((k) => k !== prefix + j),
                            })
                          }
                        />
                        {s}
                      </label>
                    ))}
                    <button
                      className="link"
                      onClick={() => {
                        if (confirm('Limpar as marcações desta lista?'))
                          commit({ ...db, checks: db.checks.filter((x) => !x.startsWith(prefix)) })
                      }}
                    >
                      Reiniciar lista
                    </button>
                  </details>
                )
              })}
            </>
          )}
        </div>
      )}
    </>
  )
}
export function Guide() {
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
            'Revise, copie e salve o chamado. O envio ao sistema da organização é manual e deve ser feito antes de encerrar a sessão. Para simulações use Treino.',
          ].map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <h3>
          <LockKeyhole />
          Armazenamento e privacidade
        </h3>
        <p>
          Nada é gravado no aparelho nem enviado pela internet. Histórico, inventário, rascunho e listas
          existem só na memória desta aba e são apagados ao fechar ou recarregar, ao tocar em Encerrar
          sessão ou após 15 minutos sem uso. Cada aba tem sua própria sessão. O único registro que sai do
          app é o texto que você copia para o sistema oficial. Não registre senhas nem dados de pacientes.
          Só a preferência de tema fica salva.
        </p>
        <h3>Instalar e usar offline</h3>
        <p>
          Abra o endereço HTTPS conectado. No Safari do iPhone escolha Compartilhar › Adicionar à Tela de
          Início, ative Abrir como App da Web se disponível e toque em Adicionar. No Chrome ou Edge do
          computador use a opção de instalar no menu quando oferecida.
        </p>
        <p>
          Abra pelo ícone ainda com internet. Aguarde Offline disponível e teste a reabertura sem rede. O
          HTML portátil funciona em navegadores compatíveis, separado da instalação.
        </p>
        <p>
          Roteiros, histórico, inventário, treino, calculadoras e biblioteca funcionam sem conexão.
          Instalação, atualização, abertura de sites, VPN, e-mail e envio a serviços externos dependem de
          conexão. Um teste de rede é realizado manualmente na estação atendida.
        </p>
        <h3>Sobre a aplicação</h3>
        <p>
          Lab de Suporte 2.1 · Luiz Artur. React e TypeScript apresentam as decisões. Vite gera a
          distribuição e o service worker guarda os recursos da PWA.
        </p>
      </div>
    </>
  )
}
