import { corporateSimulations, type CorporateSimulation } from './simulations'
import { n2Simulations } from './n2Simulations'

export const allCorporateSimulations: CorporateSimulation[] = [
  ...corporateSimulations,
  ...n2Simulations,
]
