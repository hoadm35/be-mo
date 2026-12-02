import type { ChatRequest, Engine } from './engine'
import type { EngineMessage } from '../shared/engine-protocol'

/**
 * Bé Mõ: the notes can be written by a cloud model instead of the local one, when the person typed an API key.
 * Local stays the default. Only the transcript's text goes out (the prompt), never audio, and what is on is shown
 * while recording (apiStatus). The key lives in settings.json beside the other settings.
 */
export type ApiProvider = 'claude' | 'openai' | 'gemini'
export type ApiConfig = { provider: ApiProvider; key: string; model?: string }

export const DEFAULT_API_MODEL: Record<ApiProvider, string> = { claude: 'claude-sonnet-5-5', openai: 'gpt-4.1', gemini: 'gemini-2.5-flash' }
const PROVIDERS: ApiProvider[] = ['claude', 'openai', 'gemini']
const NAMES: Record<ApiProvider, string> = { claude: 'Claude', openai: 'ChatGPT', gemini: 'Gemini' }

/** the settings read as a config; undefined (use the local model) unless a known provider and a key are both there */
export function apiConfig(s: { apiProvider?: string; apiKey?: string; apiModel?: string }): ApiConfig | undefined {
  const provider = s.apiProvider as ApiProvider | undefined
  const key = s.apiKey?.trim()
  if (!provider || !PROVIDERS.includes(provider) || !key) return undefined
  const model = s.apiModel?.trim()
  return { provider, key, ...(model ? { model } : {}) }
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
