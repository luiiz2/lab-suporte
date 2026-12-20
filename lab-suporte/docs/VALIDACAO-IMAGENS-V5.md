# Ampliação das referências visuais da v5

O catálogo foi conferido etapa por etapa para localizar diagnósticos sem imagem. O primeiro levantamento encontrou 55 roteiros sem referência visual. A revisão incorporou 21 recortes do Windows 11 Pro em português, compilação 26300, e 9 capturas publicadas pelas equipes da Microsoft ou do WinSCP. Os recortes excluem dados pessoais e preservam os nomes e os controles da interface.

As etapas de **Impressoras e scanners**, **Microfone**, **Câmera**, **Aplicativos padrão**, **Proxy**, **Ativação**, **Área de Transferência**, **Acessar trabalho ou escola** e **Gerenciador de Tarefas** foram comparadas com as telas disponíveis. **Documentação oficial** aponta para a instrução do fabricante, enquanto **Fonte oficial** identifica as imagens que vêm da documentação. Os arquivos e as URLs ficam em [windowsScreens.ts](../src/visuals/windowsScreens.ts) e [support.ts](../src/visuals/support.ts).

Os 18 diagramas restantes ajudam a localizar a ação ou a interpretar evidências. O rótulo **Ilustração didática** os distingue das capturas. O roteiro de impressão segura também traz uma ilustração de um leitor de crachá sem botões na imagem. Os 150 roteiros agora têm pelo menos uma referência visual. Etapas específicas continuam com texto quando a imagem não acrescenta informação.

- Fila, instalação e seleção de impressora. [Microsoft](https://support.microsoft.com/pt-br/windows/hardware/printer/view-a-printer-s-print-queue-in-windows)
- Permissões, seleção e teste de microfone. [Microsoft](https://support.microsoft.com/pt-br/windows/hardware/drivers/how-to-set-up-and-test-microphones-in-windows)
- Aplicativos padrão por extensão ou tipo de link. [Microsoft](https://support.microsoft.com/pt-br/windows/apps/change-default-apps-in-windows)
- Área de Transferência e itens fixados. [Microsoft](https://support.microsoft.com/pt-br/windows/apps/using-the-clipboard)
- Data, hora e fuso horário. [Microsoft](https://support.microsoft.com/pt-br/windows/experience/personalization/set-time-date-and-time-zone-settings-in-windows)
- Pesquisa, indexação e reinício do processo de pesquisa. [Microsoft Learn](https://learn.microsoft.com/pt-br/troubleshoot/windows-client/shell-experience/fix-problems-in-windows-search)
- Atalho do OneDrive ou sincronização da biblioteca do SharePoint. [Microsoft](https://support.microsoft.com/pt-br/sharepoint/sync/sync-sharepoint-and-teams-files-with-your-computer)

A revisão das instruções foi documental e por função. Políticas de domínio, contas de teste corporativas, versões de aplicativos e painéis de impressoras específicas exigem confirmação no ambiente atendido.

## Origem das ilustrações

Os diagramas PNG são gerados por [render-diagrams.cjs](../scripts/render-diagrams.cjs) com os textos de [diagramCatalog.json](../src/visuals/diagramCatalog.json). A [imagem do leitor de crachá](../src/assets/diagrams/securePrintReader.webp) foi criada com a ferramenta integrada ImageGen e otimizada em WebP (assim como os recortes do Windows 11 e as capturas oficiais em que o WebP reduziu o tamanho do arquivo). O pedido foi uma foto didática de uma impressora genérica com uma mão aproximando um crachá sem inscrições de um leitor por proximidade, em um escritório, com o visor apagado e sem marca, texto ou botões simulados.
