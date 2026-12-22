const THEME_KEY = 'lab-tema'
const LEGACY_KEYS = ['lab-suporte-dados-v2', 'lab-suporte-chamados'] as const

export type ThemePreference = 'dark' | 'light'
export type FlagPreferenceKey = 'lab-iniciante' | 'lab-onboarding-visto'

/**
 * Faz parse seguro de JSON com validação de formato antes de devolver o valor.
 * Qualquer entrada ausente, malformada ou incompatível retorna `fallback`.
 */
export function safeParseJson<T>(
  raw: string | null,
  validate: (value: unknown) => value is T,
  fallback: T,
): T {
  if (raw === null) return fallback
  try {
    const parsed: unknown = JSON.parse(raw)
    return validate(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

function safeGetItem(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* Preferência apenas nesta sessão quando o armazenamento estiver indisponível. */
  }
}

export function readThemePreference(): ThemePreference | null {
  const raw = safeGetItem(THEME_KEY)
  return raw === 'dark' || raw === 'light' ? raw : null
}

export function writeThemePreference(theme: ThemePreference): void {
  safeSetItem(THEME_KEY, theme)
}

export function readFlagPreference(key: FlagPreferenceKey): boolean {
  const raw = safeGetItem(key)
  return raw === '1'
}

export function writeFlagPreference(key: FlagPreferenceKey, value: boolean): void {
  safeSetItem(key, value ? '1' : '0')
}

export function clearLegacyStorage(): void {
  try {
    for (const key of LEGACY_KEYS) {
      localStorage.removeItem(key)
    }
  } catch {
    /* Sem acesso ao localStorage: não há dados antigos para remover. */
  }
}
