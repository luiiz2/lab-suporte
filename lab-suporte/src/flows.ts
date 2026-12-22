import type { Flow } from './model'
import { coreFlows } from './catalog/core'
import { additional } from './additional'
import { networkAccessFlows } from './catalog/networkAccess'
import { printSystemFlows } from './catalog/printSystem'
import { hardwareMediaFlows } from './catalog/hardwareMedia'
import { appsCloudFlows } from './catalog/appsCloud'
import { corpNetworkFlows } from './catalog/corpNetwork'
import { networkInfraFlows } from './catalog/networkInfra'
import { identityAdFlows } from './catalog/identityAd'
import { microsoft365Flows } from './catalog/microsoft365'
import { multiVendorFlows } from './catalog/multiVendor'
import { linuxSupportFlows } from './catalog/linuxSupport'
import { advancedN2Flows } from './catalog/advancedN2'
import { normalize } from './tickets'
export * from './model'

// Agregado completo dos roteiros, usado por testes, auditoria e sync:catalog.
// O aplicativo não importa este módulo: a sessão carrega só o catálogo do roteiro
// aberto via src/flowData.ts (code-splitting por catálogo).

export const flows: Flow[] = [
  ...coreFlows,
  ...additional,
  ...networkAccessFlows,
  ...printSystemFlows,
  ...hardwareMediaFlows,
  ...appsCloudFlows,
  ...corpNetworkFlows,
  ...networkInfraFlows,
  ...identityAdFlows,
  ...microsoft365Flows,
  ...multiVendorFlows,
  ...linuxSupportFlows,
  ...advancedN2Flows,
]
export const flowById = new Map<string, Flow>(flows.map((f) => [f.id, f]))
export const flowSearch = new Map<string, string>(
  flows.map((f) => [f.id, normalize([f.title, f.keywords, f.description].join(' '))]),
)
