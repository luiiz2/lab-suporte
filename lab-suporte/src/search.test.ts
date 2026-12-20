import { expect, it } from 'vitest'
import { match } from './tickets'

it('aceita diferentes hifens em termos e comandos copiados', () => {
  expect(match('Rede Wi-Fi corporativa', 'Wi‑Fi')).toBe(true)
  expect(match('Wi‑Fi sem conexão', 'conexao wifi')).toBe(true)
  expect(match('Test-NetConnection', 'Test–NetConnection')).toBe(true)
  expect(match('Rede Wi-Fi', 'Wi‑Fi impressora')).toBe(false)
})
