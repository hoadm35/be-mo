import { apiConfig, API_PROVIDERS, DEFAULT_API_MODEL, pingApi, type ApiProvider } from './apiEngine'
import type { AiState, AiTarget } from '../shared/types'
import { loadSettings, summaryTimingSetting, updateSettings } from './settings'

/**
 * Bé Mõ: which AI writes the summaries. The choice (local or one of three cloud providers), each provider's sealed key
 * and model name, and whether new meetings are written by it on their own ("auto" is summaryTiming 'after-call').
 * A key goes in only after a tiny test request works, and never comes back out: the renderer sees hasKey + last 4.
 */
export type SaveKeyResult = { ok: true } | { ok: false; error: string }

type Deps = { file: string; seal: (plain: string) => string; open: (sealed: string) => string; fetchFn?: typeof fetch; changed: () => void }

export function createAiProvider(d: Deps) {
  const last4 = (sealed?: string): string | undefined => { if (!sealed) return undefined; try { return d.open(sealed).slice(-4) } catch { return undefined } }
  const state = (): AiState => {
    const s = loadSettings(d.file)
    const chosen: AiTarget = s.apiProvider && API_PROVIDERS.includes(s.apiProvider) && s.apiKeys?.[s.apiProvider] ? s.apiProvider : 'local'
    return {
      chosen, auto: summaryTimingSetting(s) === 'after-call',
      providers: API_PROVIDERS.map((provider) => ({
        provider, hasKey: !!s.apiKeys?.[provider], ...(s.apiKeys?.[provider] ? { last4: last4(s.apiKeys[provider]) } : {}),
        model: s.apiModels?.[provider]?.trim() || DEFAULT_API_MODEL[provider],
      })),
    }
  }
  const apply = (patch: Parameters<typeof updateSettings>[1]) => { updateSettings(d.file, patch); d.changed() }

  return {
    state,
    async saveKey(provider: ApiProvider, key: string, model?: string): Promise<SaveKeyResult> {
      const plain = key.trim()
      if (!API_PROVIDERS.includes(provider) || !plain) return { ok: false, error: 'empty' }
      const modelName = model?.trim() || undefined
      const tried = await pingApi({ provider, key: plain, ...(modelName ? { model: modelName } : {}) }, d.fetchFn)
      if (!tried.ok) return tried
      const s = loadSettings(d.file)
      const wasLocal = state().chosen === 'local'
      apply({
        apiKeys: { ...s.apiKeys, [provider]: d.seal(plain) },
        apiModels: { ...s.apiModels, ...(modelName ? { [provider]: modelName } : {}) },
        apiProvider: provider,
        // the first time a cloud provider takes over, past and future meetings are not sent on their own
        ...(wasLocal ? { summaryTiming: 'manual' as const } : {}),
      })
      return { ok: true }
    },
    clearKey(provider: ApiProvider): void {
      const s = loadSettings(d.file)
      const { [provider]: _gone, ...keys } = s.apiKeys ?? {}
      const { [provider]: _model, ...models } = s.apiModels ?? {}
      apply({ apiKeys: keys, apiModels: models, ...(s.apiProvider === provider ? { apiProvider: undefined } : {}) })
    },
    choose(target: AiTarget): { ok: true } | { ok: false; error: 'no-key' } {
      if (target === 'local') { apply({ apiProvider: undefined }); return { ok: true } }
      const s = loadSettings(d.file)
      if (!s.apiKeys?.[target]) return { ok: false, error: 'no-key' }
      apply({ apiProvider: target, ...(state().chosen === 'local' ? { summaryTiming: 'manual' as const } : {}) })
      return { ok: true }
    },
    setAuto(on: boolean): void { apply({ summaryTiming: on ? 'after-call' : 'manual' }) },
    /** the config the notes engine routes by (apiEngine.apiConfig on the saved settings) */
    config: () => apiConfig(loadSettings(d.file), d.open),
  }
}
export type AiProviderService = ReturnType<typeof createAiProvider>
