import { language } from '../../../shared/i18n'
import type { HardwareInfo } from '../../../shared/types'

const W = {
  vi: {
    title: 'Phần cứng máy này', ram: 'RAM', gpu: 'Card đồ hoạ', none: 'Không dùng được', model: 'Model phù hợp', speed: 'Tốc độ ước tính',
    gpuSwitch: 'Dùng GPU cho model trên máy', auto: 'Tự động', off: 'Tắt',
    ok: 'Máy đủ sức chạy model tóm tắt trên máy.', slow: 'Máy chạy được nhưng chậm. Nên dùng API key để tóm tắt nhanh hơn.',
    weak: 'Máy không đủ sức chạy model tóm tắt. Hãy dùng API key (Claude, ChatGPT hoặc Gemini).',
    cpu: 'Model sẽ chạy bằng CPU, chậm hơn. Nếu bị lỗi "notes engine stopped", thử tắt GPU hoặc dùng API key.',
    offNote: 'GPU đang tắt: model chạy bằng CPU.', tok: (n: number) => `${n} từ/giây`,
  },
  en: {
    title: 'This computer', ram: 'RAM', gpu: 'Graphics', none: 'Not usable', model: 'Fitting model', speed: 'Estimated speed',
    gpuSwitch: 'Use the GPU for the model on this computer', auto: 'Automatic', off: 'Off',
    ok: 'This computer can run the summary model.', slow: 'It runs, but slowly. An API key will write summaries faster.',
    weak: "This computer can't run the summary model. Use an API key (Claude, ChatGPT or Gemini).",
    cpu: 'The model will run on the processor, which is slower. If you see "notes engine stopped", turn the GPU off or use an API key.',
    offNote: 'The GPU is off: the model runs on the processor.', tok: (n: number) => `${n} tokens/s`,
  },
}
export const hardwareWords = () => (language() === 'en' ? W.en : W.vi)

/** the one line under the numbers, and whether to point at an API key */
export function hardwareAdvice(h: HardwareInfo, w = hardwareWords()): { text: string; suggestKey: boolean } {
  if (h.verdict === 'weak') return { text: w.weak, suggestKey: true }
  if (h.verdict === 'slow') return { text: w.slow, suggestKey: true }
  if (h.gpuSetting === 'off') return { text: w.offNote, suggestKey: false }
  if (h.device === 'cpu' && h.gpuKind !== 'unified') return { text: w.cpu, suggestKey: true }
  return { text: w.ok, suggestKey: false }
}
