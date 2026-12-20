# Revisão documental do Windows 11

## Escopo

Os cinco arquivos abaixo contêm 87 dos 150 roteiros e 186 das 358 perguntas. A busca por referências ao Windows 10 abrangeu os cinco arquivos inteiros. A conferência com a documentação da Microsoft foi feita por função, conforme os links abaixo. Os totais descrevem o conjunto pesquisado. A conferência de caminhos foi parcial e não certifica todos os passos desses roteiros.

| Arquivo | Roteiros | Perguntas | Principais pontos revistos |
| --- | ---: | ---: | --- |
| `src/flows.ts` | 12 | 49 | Wi-Fi, fila e instalação de impressora, inicialização, unidade de rede, monitor, mixer, teste e permissões do microfone, Bluetooth e teclado |
| `src/additional.ts` | 17 | 41 | Impressoras, Windows Update e histórico, teste do microfone e Bluetooth |
| `src/catalog/networkAccess.ts` | 22 | 34 | Rede Wi-Fi ativa, endereços aleatórios e edição do Windows |
| `src/catalog/printSystem.ts` | 20 | 28 | Fila e preferências de impressão, reinício e inicialização, pesquisa, notificações, teclado, associação de arquivos e reparo de apps |
| `src/catalog/hardwareMedia.ts` | 16 | 34 | Bateria, suspensão, touchpad, teclado, câmera, teste do headset, monitor e mixer |

## Referências da Microsoft

Os caminhos foram descritos em português do Brasil. A tradução das páginas da Microsoft varia entre regiões. Uma opção ausente pode depender da versão, do dispositivo ou de políticas da empresa.

- **Rede.** [Conectar e gerenciar redes Wi-Fi](https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/connect-to-a-wi-fi-network-in-windows) · [Configurar um MAC aleatório por rede conhecida](https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/connect-to-a-wi-fi-network-in-windows) · [Propriedades da rede e IP](https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/essential-network-settings-and-tasks-in-windows) · [Proxy](https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/use-a-proxy-server-in-windows) · [Mapear unidade de rede](https://support.microsoft.com/pt-br/windows/experience/connectivity-networking/file-sharing-over-a-network-in-windows)
- **Impressoras.** [Adicionar impressora](https://support.microsoft.com/pt-br/windows/hardware/printer/add-or-install-a-printer-in-windows) · [Abrir a fila](https://support.microsoft.com/pt-br/windows/hardware/printer/view-a-printer-s-print-queue-in-windows) · [Verificar uma impressora offline](https://support.microsoft.com/pt-br/windows/hardware/printer/troubleshooting-offline-printer-problems-in-windows) · [Preferências de impressão](https://support.microsoft.com/pt-br/windows/hardware/printer/fix-poor-print-quality-in-windows-blurry-faded-or-streaked-prints)
- **Inicialização e atualização.** [Aplicativos de inicialização](https://support.microsoft.com/pt-br/windows/experience/startup-boot/configure-startup-applications-in-windows) · [Atualizações e histórico](https://support.microsoft.com/pt-br/windows/deployment/updates-lifecycle/windows-update-faq) · [Solucionar falhas do Windows Update](https://support.microsoft.com/pt-br/windows/experience/windows-update-troubleshooter) · [Modo de segurança no WinRE](https://support.microsoft.com/pt-br/windows/experience/startup-boot/windows-startup-settings)
- **Pesquisa, notificações e apps.** [Reiniciar a pesquisa](https://learn.microsoft.com/troubleshoot/windows-client/shell-experience/fix-problems-in-windows-search) · [Consultar a indexação](https://support.microsoft.com/pt-br/windows/experience/performance-optimization/search-indexing-in-windows) · [Notificações e modo Não perturbe](https://support.microsoft.com/pt-br/windows/experience/notifications-and-do-not-disturb-in-windows) · [Definir aplicativo por extensão](https://support.microsoft.com/pt-br/windows/apps/change-default-apps-in-windows) · [Reparar um app](https://support.microsoft.com/pt-br/windows/apps/repair-apps-and-programs-in-windows)
- **Sistema.** [Edição e ativação](https://support.microsoft.com/pt-br/windows/activation/activate-windows) · [Data e fuso horário](https://support.microsoft.com/pt-br/windows/experience/personalization/set-time-date-and-time-zone-settings-in-windows) · [Recomendações de limpeza](https://support.microsoft.com/pt-br/windows/experience/storage-filemanagement/storage-settings-in-windows)
- **Periféricos e energia.** [Configurar Bluetooth](https://support.microsoft.com/pt-br/windows/hardware/bluetooth/find-bluetooth-settings-in-windows) · [Configurar touchpad](https://support.microsoft.com/pt-br/windows/hardware/input-devices/touch-gestures-for-windows) · [Acessibilidade do teclado](https://support.microsoft.com/pt-br/accessibility/windows/make-your-mouse-keyboard-and-other-input-devices-easier-to-use) · [Uso da bateria](https://support.microsoft.com/pt-br/windows/experience/performance-optimization/manage-background-activity-for-apps-in-windows) · [Tempos limite de suspensão](https://support.microsoft.com/pt-br/windows/experience/power-battery/power-settings-in-windows-11) · [Detectar monitores](https://support.microsoft.com/pt-br/windows/hardware/display-graphics/how-to-use-multiple-monitors-in-windows) · [Windows Hello](https://support.microsoft.com/pt-br/windows/security/configure-windows-hello)
- **Áudio e câmera.** [Mixer por aplicativo](https://support.microsoft.com/pt-br/windows/hardware/audio/fix-app-audio-not-working-while-system-sounds-work-in-windows) · [Permissões do microfone](https://support.microsoft.com/pt-br/windows/privacy/turn-on-app-permissions-for-your-microphone-in-windows) · [Gravar e reproduzir amostra do microfone](https://support.microsoft.com/pt-br/windows/hardware/drivers/how-to-set-up-and-test-microphones-in-windows) · [Permissões da câmera](https://support.microsoft.com/pt-br/windows/privacy/manage-app-permissions-for-a-camera-in-windows)

## Ajustes de uso

- Na impressão, a abertura da fila e a conferência do estado substituem a dependência de menus antigos para pausar ou usar a impressora offline. O diagnóstico de impressora offline e do Windows Update usa o app Obter Ajuda.
- Para testar o microfone, o técnico grava uma frase neutra e reproduz a amostra. Aplicativos da área de trabalho podem compartilhar a mesma permissão de câmera ou microfone.
- Para arquivos, a escolha do aplicativo padrão é feita pela extensão. O reparo é indicado apenas se o app oferecer a opção.
- A busca do Windows 11 usa `SearchHost.exe`. A configuração de rede aleatória é consultada por perfil Wi-Fi quando o adaptador oferece suporte.

## Pendências

- Conferir em máquinas Windows 11 em português, com diferentes versões e políticas, os rótulos, a posição dos controles e a disponibilidade do Obter Ajuda. Esta revisão não executou ações no Windows do usuário.
- Validar por fabricante os nomes de portas, preferências dos drivers, indicadores de carga, teclas de função e recursos da câmera e do touchpad.
- Conferir à parte as caixas de diálogo clássicas, os limites numéricos de diagnóstico, os comandos, os aplicativos de terceiros e os rótulos das imagens e exemplos. Não houve homologação visual de telas reais nem revisão integral dos outros 63 roteiros nesta etapa.
