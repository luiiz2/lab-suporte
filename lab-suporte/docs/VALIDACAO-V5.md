# Revisão de imagens e instruções da v5

A [ampliação das referências visuais](VALIDACAO-IMAGENS-V5.md) registra as capturas e os diagramas adicionados após esta revisão.

A revisão parte do commit `d3f2b6c`, publicado na branch `main`. Windows 11 é a referência para estações Windows. Os roteiros de macOS, Linux, Active Directory, sistemas em nuvem e equipamentos mantêm suas plataformas.

## Imagens

- A primeira imagem de uma etapa vem da documentação do fabricante quando existe uma captura que corresponde à ação. O link **Fonte oficial** abre a documentação no zoom. A captura fica disponível offline.
- O atendimento usa somente as referências disponíveis para aquela etapa. Quando há duas imagens pertinentes, o técnico pode alternar entre elas. Se uma imagem se repetir e houver uma segunda apropriada, ela passa a abrir primeiro.
- As 72 telas SVG simuladas saíram da aplicação. Os arquivos WebP históricos ficam no repositório. A compilação inclui apenas as imagens usadas pela interface.
- As referências físicas que passaram na inspeção visual continuam em uso. O rótulo **Referência de hardware** identifica esses guias. LEDs, teclas e posição de portas variam por modelo.
- Os exemplos textuais de saída de comandos e as situações de treino usam dados fictícios identificados como tal. Eles ajudam a interpretar resultados. A etapa pode ser usada sem uma captura.

## Conferência de caminhos e botões

Os relatórios de [Windows 11](VALIDACAO-WINDOWS.md) e de [Aplicativos e Linux](VALIDACAO-APPS.md) registram a revisão documental por função. Nesta revisão também foram conferidas as instruções abaixo.

| Função | Caminho ou ação adotado | Fonte |
| --- | --- | --- |
| Wi-Fi e VPN | No Windows 11, usar Rede e Internet para configurar a conexão e Configurações Rápidas para escolher a rede Wi-Fi. A VPN aparece conforme perfil configurado. | [Wi-Fi](https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/connect-to-a-wi-fi-network-in-windows), [VPN](https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/connect-to-a-vpn-in-windows), [TCP/IP](https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/essential-network-settings-and-tasks-in-windows) |
| Proxy e 802.1X | Conferir Proxy em Rede e Internet. Em 802.1X, usar as configurações de Ethernet e a política homologada. Conferir a raiz e as intermediárias nos repositórios correspondentes. | [Proxy](https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/use-a-proxy-server-in-windows), [802.1X](https://learn.microsoft.com/en-us/windows-server/networking/technologies/extensible-authentication-protocol/configure-eap-profiles), [Repositórios de certificados](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/inspect-certificates-manage-certificate-stores) |
| Impressoras | Configurações › Bluetooth e dispositivos › Impressoras e scanners. Selecionar a impressora e abrir a fila. No painel físico, seguir o manual do modelo. | [Instalação](https://support.microsoft.com/pt-br/windows/hardware/printer/add-or-install-a-printer-in-windows), [Fila](https://support.microsoft.com/pt-br/windows/hardware/printer/view-a-printer-s-print-queue-in-windows) |
| Recuperação e armazenamento | Usar Solução de Problemas › Opções avançadas no WinRE. Guardar o ID de recuperação conforme a política de TI. Armazenamento fica em Configurações › Sistema. | [Inicialização](https://support.microsoft.com/pt-br/windows/experience/startup-boot/windows-startup-settings), [Restauração](https://support.microsoft.com/pt-br/windows/experience/backup-recovery/system-restore), [BitLocker](https://support.microsoft.com/pt-br/windows/security/encryption/find-your-bitlocker-recovery-key), [Armazenamento](https://support.microsoft.com/pt-br/windows/experience/storage-filemanagement/storage-settings-in-windows) |
| Outlook clássico e novo | Conferir qual aplicativo está aberto. O menu Correio do Painel de Controle e o botão Trabalhar Offline em Enviar/Receber pertencem ao clássico. Usar o aplicativo autorizado e instalado. | [Perfis clássicos](https://support.microsoft.com/pt-br/outlook/overview-of-outlook-email-profiles), [Novo Outlook](https://support.microsoft.com/pt-br/outlook/getstarted/getting-started-with-the-new-outlook-for-windows), [Trabalhar offline](https://support.microsoft.com/pt-br/outlook/getstarted/how-to-work-offline-in-outlook-for-windows) |
| Teams e Intune | O novo Teams pode oferecer Redefinir nas opções do aplicativo instalado. Em Dispositivos, usar a chamada de teste se disponível. Sincronização MDM no Portal da Empresa fica em Configurações. | [Cache do Teams](https://learn.microsoft.com/en-us/troubleshoot/microsoftteams/teams-administration/clear-teams-cache), [Configurações de chamadas](https://support.microsoft.com/pt-br/teams/calls-devices/manage-your-call-settings-in-microsoft-teams), [Sincronização](https://learn.microsoft.com/en-us/intune/user-help/device-actions/sync-device-windows) |
| Hardware e macOS | Identificar o modelo antes do diagnóstico. Em ThinkPad e ThinkBook compatíveis, F10 inicia o diagnóstico UEFI. Em modelos HP compatíveis, Esc abre o menu e F2 inicia o diagnóstico. O Mac tem atalhos distintos para Apple Silicon e Intel. | [Dell](https://www.dell.com/support/kbdoc/en-us/000126121/access-uefi-bios-system-setup-from-windows-on-your-dell-system), [Lenovo](https://support.lenovo.com/gb/en/solutions/ht516618), [HP](https://support.hp.com/us-en/document/ish_2854458-2733239-16), [Apple](https://support.apple.com/pt-br/102603) |
| Formatos compactados | Windows 11 24H2 extrai ZIP, RAR, 7z e TAR. Arquivos criptografados requerem ferramenta homologada. | [Microsoft](https://support.microsoft.com/pt-br/windows/experience/storage-filemanagement/zip-and-unzip-files) |

## Limites da validação

Os testes automatizados percorrem os 150 roteiros e conferem a interface do Lab, incluindo navegação, respostas, zoom e funcionamento offline. A conferência da documentação foi feita por função. A homologação de todos os menus em computadores, impressoras, distribuições Linux e contas gerenciadas das organizações depende de acesso a esses ambientes e aos modelos instalados.
