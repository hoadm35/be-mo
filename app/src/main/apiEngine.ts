import type { ChatRequest, Engine } from './engine'
import type { EngineMessage } from '../shared/engine-protocol'

/**
 * Bé Mõ: the notes can be written by a cloud model instead of the local one, when the person typed an API key.
 * Local stays the default. Only the transcript's text goes out (the prompt), never audio, and what is on is shown
 * while recording (apiStatus). Keys live in settings.json sealed with safeStorage, one per provider.
 */
export type ApiProvider = 'claude' | 'openai' | 'gemini'
export type ApiConfig = { provider: ApiProvider; key: string; model?: string }

export const DEFAULT_API_MODEL: Record<ApiProvider, string> = { claude: 'claude-sonnet-5-5', openai: 'gpt-4.1', gemini: 'gemini-2.5-flash' }
const PROVIDERS: ApiProvider[] = ['claude', 'openai', 'gemini']
const NAMES: Record<ApiProvider, string> = { claude: 'Claude', openai: 'ChatGPT', gemini: 'Gemini' }

export type ApiKeys = Partial<Record<ApiProvider, string>>
export type ApiModels = Partial<Record<ApiProvider, string>>
export const API_PROVIDERS = PROVIDERS
export const providerLabel = (p: ApiProvider): string => NAMES[p]

/**
 * The settings read as a config; undefined (use the local model) unless a known provider is chosen and has a key.
 * Keys sit in settings.json only sealed (safeStorage), one per provider; `open` unseals the one in use.
 */
export function apiConfig(s: { apiProvider?: string; apiKeys?: ApiKeys; apiModels?: ApiModels }, open: (sealed: string) => string): ApiConfig | undefined {
  const provider = s.apiProvider as ApiProvider | undefined
  if (!provider || !PROVIDERS.includes(provider)) return undefined
  const sealed = s.apiKeys?.[provider]
  if (!sealed) return undefined
  let key: string
  try { key = open(sealed).trim() } catch { return undefined }
  if (!key) return undefined
  const model = s.apiModels?.[provider]?.trim()
  return { provider, key, ...(model ? { model } : {}) }
}

/** what the notes model asks for as its "file": a cloud provider needs none, so a placeholder stands for it (routed() never loads it) */
export const CLOUD_MODEL = 'cloud'
export const notesModelPath = (cloud: boolean, local: string | undefined): string | undefined => (cloud ? CLOUD_MODEL : local)

/** a settings.json from before keys were sealed: the plain apiKey moves into apiKeys (sealed) and is dropped */
export function migrateApiKey(s: { apiProvider?: string; apiKey?: string; apiKeys?: ApiKeys; apiModel?: string; apiModels?: ApiModels }, seal: (plain: string) => string):
  { apiKeys: ApiKeys; apiKey: undefined; apiModels?: ApiModels } | undefined {
  if (s.apiKey === undefined) return undefined
  const plain = s.apiKey.trim()
  const provider = s.apiProvider as ApiProvider | undefined
  const out: { apiKeys: ApiKeys; apiKey: undefined; apiModels?: ApiModels } = { apiKeys: { ...s.apiKeys }, apiKey: undefined }
  if (plain && provider && PROVIDERS.includes(provider) && !out.apiKeys[provider]) {
    out.apiKeys[provider] = seal(plain)
    if (s.apiModel?.trim()) out.apiModels = { ...s.apiModels, [provider]: s.apiModel.trim() }
  }
  return out
}

/** "Thử kết nối": one tiny request with fixed text (nothing of the person's), to see the key and model work */
export async function pingApi(cfg: ApiConfig, fetchFn: typeof fetch = fetch): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await apiChat(cfg, { messages: [{ role: 'user', content: 'ping' }], maxTokens: 8 }, undefined, fetchFn)
    return { ok: true }
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : String(e) } }
}

/** shown on the recording bar and in Settings while the notes are written in the cloud */
export const apiStatus = (cfg: ApiConfig | undefined): string | null =>
  cfg ? `${NAMES[cfg.provider]} đang xử lý văn bản của Bé Mõ (viết biên bản, hỏi đáp, đặt tiêu đề, gợi ý thư mục): chỉ chữ được gửi đi, không gửi âm thanh` : null

export function buildApiRequest(cfg: ApiConfig, req: ChatRequest): { url: string; headers: Record<string, string>; body: string } {
  const model = cfg.model ?? DEFAULT_API_MODEL[cfg.provider]
  const system = req.messages.filter((m) => m.role === 'system').map((m) => m.content).join('\n\n')
  const turns = req.messages.filter((m) => m.role !== 'system')
  const maxTokens = req.maxTokens ?? 4096
  const json = { 'content-type': 'application/json' }
  if (cfg.provider === 'claude') return {
    url: 'https://api.anthropic.com/v1/messages', headers: { ...json, 'x-api-key': cfg.key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model, max_tokens: maxTokens, ...(system ? { system } : {}), ...(req.temperature != null ? { temperature: req.temperature } : {}), messages: turns }),
  }
  if (cfg.provider === 'openai') return {
    url: 'https://api.openai.com/v1/chat/completions', headers: { ...json, authorization: `Bearer ${cfg.key}` },
    body: JSON.stringify({ model, max_tokens: maxTokens, ...(req.temperature != null ? { temperature: req.temperature } : {}), messages: req.messages }),
  }
  return {
    url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, headers: { ...json, 'x-goog-api-key': cfg.key },
    body: JSON.stringify({
      ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
      contents: turns.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: maxTokens, ...(req.temperature != null ? { temperature: req.temperature } : {}) },
    }),
  }
}

type Json = Record<string, any>
export function parseApiResponse(provider: ApiProvider, j: Json): string {
  const err = j.error?.message ?? (typeof j.error === 'string' ? j.error : undefined)
  if (err) throw new Error(String(err))
  const text = provider === 'claude' ? (j.content ?? []).map((c: Json) => c.text ?? '').join('')
    : provider === 'openai' ? j.choices?.[0]?.message?.content
      : (j.candidates?.[0]?.content?.parts ?? []).map((p: Json) => p.text ?? '').join('')
  if (typeof text !== 'string' || !text) throw new Error('The service sent no text back')
  return text
}

export async function apiChat(cfg: ApiConfig, req: ChatRequest, signal?: AbortSignal, fetchFn: typeof fetch = fetch): Promise<string> {
  const { url, headers, body } = buildApiRequest(cfg, req)
  const res = await fetchFn(url, { method: 'POST', headers, body, signal })
  const raw = await res.text()
  let j: Json = {}
  try { j = JSON.parse(raw) } catch { /* not JSON: reported below */ }
  if (!res.ok) throw new Error(parseErrorOr(j, `${NAMES[cfg.provider]} answered ${res.status}`))
  return parseApiResponse(cfg.provider, j)
}
const parseErrorOr = (j: Json, fallback: string) => String(j.error?.message ?? (typeof j.error === 'string' ? j.error : fallback))

/**
 * The notes engine, routed: while an API config is set, chat goes to the cloud and the local model stays untouched;
 * with none it is the local engine as before. A failure is reported, never answered by quietly switching to local
 * (the person chose where the transcript goes). Embedding always stays local.
 */
export function routed(local: Engine, config: () => ApiConfig | undefined, fetchFn: typeof fetch = fetch): Engine {
  let wanted: [string, number, number] | undefined
  let loadedLocal = false
  const ensureLocal = async () => { if (!loadedLocal && wanted) { await local.load(...wanted); loadedLocal = true } }
  return {
    async load(path, contextSize, minContext) {
      wanted = [path, contextSize, minContext]
      // the size asked for, not a bigger one: it stays what the notes model reports if the API is turned off later
      if (config()) return { contextSize }
      const r = await local.load(path, contextSize, minContext); loadedLocal = true; return r
    },
    async unload() { loadedLocal = false; await local.unload() },
    async count(texts) { return config() ? texts.map((t) => Math.ceil(t.length / 3)) : local.count(texts) },
    async chat(req, onToken, signal) {
      const cfg = config()
      if (!cfg) { await ensureLocal(); return local.chat(req, onToken, signal) }
      const text = await apiChat(cfg, req, signal, fetchFn)
      onToken(text)
      return text
    },
    async preload(messages, signal) { return config() ? 0 : (await ensureLocal(), local.preload(messages, signal)) },
    embed: (p, t) => local.embed(p, t),
    unloadEmbed: () => local.unloadEmbed(),
    onExit: (cb) => local.onExit(() => { loadedLocal = false; cb() }),
    dispose: () => local.dispose(),
  }
}
export type { EngineMessage }
