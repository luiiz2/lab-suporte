import { baseExamples } from './baseExamples'
import { additionalExamples } from './additionalExamples'
import { networkAccessExamples } from './catalog/networkAccess'
import { printSystemExamples } from './catalog/printSystem'
import { hardwareMediaExamples } from './catalog/hardwareMedia'
import { appsCloudExamples } from './catalog/appsCloud'

export const examples: Record<string, [string, string]> = {
  ...baseExamples,
  ...additionalExamples,
  ...networkAccessExamples,
  ...printSystemExamples,
  ...hardwareMediaExamples,
  ...appsCloudExamples,
}
