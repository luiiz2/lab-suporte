import { ChevronDown, Monitor } from 'lucide-react'
const examples: Record<string, [string, string]> = {
  'instavel.start': [
    'Portal A · 12 segundos\nPortal B · 15 segundos\nPasta local · sem atraso',
    'Neste cenário, marque Sim. As duas consultas apresentam atraso, mas a comparação não localiza sozinha a falha.',
  ],
  'ip.auto': [
    'Adaptador Ethernet\nDHCP Habilitado . . . Sim',
    'Marque Sim apenas no adaptador ativo. O campo informa a configuração, não se uma concessão foi recebida.',
  ],
  'compartilhada.todos': [
    'Estação A · fila do setor offline\nEstação B · mesma fila pronta e imprimindo',
    'Aqui a resposta é Não. A fila funciona em outra estação, então priorize a configuração local.',
  ],
  'azul.start': [
    'STOP CODE · MEMORY_MANAGEMENT',
    'Marque Sim para um código observado. A palavra MEMORY não comprova falha física na RAM.',
  ],
  'ram.uso': [
    'Disponível antes · 4,2 GB\nDurante a falha · 180 MB',
    'Se a redução coincide com a lentidão, marque Sim. Registre a tarefa e a memória em uso.',
  ],
  'disco.livre': [
    'Espaço livre · 1,5 GB\nEspaço necessário · 4 GB',
    'Neste exemplo, marque Sim. A tarefa não cabe no disco, mas isso não comprova defeito.',
  ],
  'calor.start': [
    'Desligamento espontâneo após aviso térmico',
    'Marque Sim e interrompa a verificação. Não tente repetir a condição.',
  ],
  'driver.aviso': [
    'Estado do dispositivo · Código 28',
    'Marque Sim. Registre o código observado sem instalar pacotes por tentativa.',
  ],
  'dominio.start': [
    'Aviso sobre falha na relação de confiança com o domínio',
    'Marque Sim se a mensagem indicar o vínculo da estação. Um aviso de senha inválida pede outra análise.',
  ],
  'vpn.estado': [
    'Perfil corporativo · Conectando…',
    'A resposta é Não enquanto a sessão não estiver estabelecida. Não inicie conexões em paralelo.',
  ],
  'atualizacao.falha': [
    'Mesmo pacote · ontem falhou, hoje instalado',
    'Marque Não. Considere o registro mais recente do pacote correto.',
  ],
  'rede.ip': [
    'Adaptador Ethernet\nEndereço IPv4 . . . . 192.168.1.20\nGateway Padrão . . . 192.168.1.1',
    'Neste exemplo, marque Sim. Para a próxima pergunta, use o número da linha Gateway Padrão do seu PC. Se o IPv4 for 169.254.10.8 e o gateway estiver em branco, marque Não.',
  ],
  'rede.gateway': [
    'Resposta de 192.168.1.1: bytes=32 tempo=2ms TTL=64',
    'Marque Sim se a resposta vier do gateway consultado. “Host de destino inacessível” é Não, mesmo se a linha começar com “Resposta de”.',
  ],
  'rede.externo': [
    'Esgotado o tempo limite do pedido.\nEnviados = 4, Recebidos = 0',
    'Marque Não. Na próxima etapa, confira se uma página abre. Pode haver conexão mesmo sem resposta ao ping.',
  ],
  'rede.dns': [
    'Servidor:  dns.exemplo\nAddress:   192.168.1.1\n\nNome:      exemplo.test\nAddress:   192.0.2.15',
    'Neste modelo fictício, marque Sim. O endereço que interessa está sob o nome consultado. Se aparecer só o servidor e depois um erro, marque Não.',
  ],
  'impressora.fila': [
    'Trabalho 1   Erro       09:10\nTrabalho 2   Aguardando 09:15',
    'Marque Sim se o primeiro item continuar em erro sem avançar. Se não houver trabalhos ou eles estiverem saindo, marque Não.',
  ],
  'lento.disco': [
    'CPU 18%    Memória 58%    Disco 100%',
    'Marque Sim se a coluna Disco permanecer assim durante a lentidão. O espaço livre em GB aparece em outro lugar, em Este Computador.',
  ],
  'lento.cpu': [
    'CPU 98%    Memória 48%    Disco 4%',
    'Marque Sim se a CPU ficar neste nível durante a lentidão. Anote o primeiro processo ao ordenar pela CPU.',
  ],
  'lento.memoria': [
    'Em uso 7,6 GB    Disponível 0,4 GB\nTotal 8 GB',
    'Se esses números persistirem durante a falha, marque Sim. Cerca de 95% da memória está em uso.',
  ],
  'login.start': [
    '“Sua conta foi bloqueada.”',
    'Marque Sim para esse aviso. Se aparecer apenas “Usuário ou senha incorretos”, marque Não e confira as próximas orientações sem insistir no acesso.',
  ],
  'pasta.start': [
    '“Você não tem permissão para acessar este recurso.”',
    'Marque Sim. Se o aviso for “Caminho de rede não encontrado”, marque Não para conferir a conexão.',
  ],
}
export default function Examples({
  name,
  expected,
  other,
}: {
  name: string
  expected: string
  other: string
}) {
  const sample = examples[name]
  if (!sample)
    return (
      <details className="why sample">
        <summary>
          <Monitor />
          Exemplo de interpretação
          <ChevronDown />
        </summary>
        <p>
          Se você observar “{expected}”, escolha Sim. Para “{other}”, escolha Não.
        </p>
        <small>Se nenhum cenário corresponder, registre a dúvida sem adivinhar o resultado.</small>
      </details>
    )
  return (
    <details className="why sample">
      <summary>
        <Monitor />
        Ver exemplo na tela
        <ChevronDown />
      </summary>
      <pre>{sample[0]}</pre>
      <p>{sample[1]}</p>
      <small>Exemplo fictício. Os valores podem variar.</small>
    </details>
  )
}
