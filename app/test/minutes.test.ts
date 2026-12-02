import { expect, test } from 'vitest'
import type { Segment } from '../src/main/store'
import { minutesPrompt } from '../src/main/notes/minutes'
import { enhance, enhancePrompt } from '../src/main/notes/enhance'

test('prompt tiếng Việt có đủ bốn mục của biên bản', () => {
  const p = minutesPrompt('vi', '')
  const headings = p.split('\n').filter((l) => l.startsWith('## '))
  expect(headings).toEqual(['## Nội dung chính', '## Quyết định đã thống nhất', '## Việc cần làm', '## Vấn đề còn treo'])
})
test('dòng chính tả được nhúng vào prompt', () => {
  expect(minutesPrompt('vi', '- Spelling: MySun Group')).toContain('MySun Group')
})
test('việc cần làm không được bịa người phụ trách', () => {
  expect(minutesPrompt('vi', '')).toContain('chưa rõ người phụ trách')
})
test('ngôn ngữ khác tiếng Việt không dùng mẫu này', () => {
  expect(minutesPrompt('en', '')).toBe('')
})
test('enhancePrompt dùng mẫu bốn mục khi bật minutes template', () => {
  const p = enhancePrompt({ title: 't', attendees: [], mine: '', transcript: 'You: xin chào', language: 'Vietnamese', minutesTemplate: 'vi' })
  for (const s of ['Nội dung chính', 'Quyết định', 'Việc cần làm', 'Vấn đề còn treo']) expect(p).toContain(s)
  expect(p).not.toContain('## Next steps')
})
test('enhancePrompt giữ nguyên mẫu cũ khi không bật', () => {
  const p = enhancePrompt({ title: 't', attendees: [], mine: '', transcript: 'You: hi', language: 'English' })
  expect(p).toContain('## Next steps')
  expect(p).not.toContain('Vấn đề còn treo')
})

const seg = (i: number, text: string): Segment => ({ id: i, meetingId: 'm', track: i % 2 ? 'me' : 'them', startMs: i * 1000, endMs: i * 1000 + 1000, text, speaker: i % 2 ? 'me' : 'A' })
const words = (s: string) => s.split(/\s+/).filter(Boolean).length
const FOUR = ['## Nội dung chính', '## Quyết định đã thống nhất', '## Việc cần làm', '## Vấn đề còn treo']

test('họp tiếng Việt ngắn: prompt cuối dùng mẫu bốn mục', async () => {
  const prompts: string[] = []
  await enhance({ meeting: { title: 'Giao ban', attendees: [] }, mine: '', segments: [seg(0, 'xin chào')], language: 'vi' },
    { contextSize: 100_000, count: async (xs) => xs.map(words), chat: async (p) => { prompts.push(p); return FOUR.join('\n- x\n') } }, () => {})
  for (const h of FOUR) expect(prompts.at(-1)).toContain(h)
})
test('họp dài hơn context vẫn ra đủ bốn mục, kể cả khi tóm tắt tạm bị bỏ', async () => {
  const segs = Array.from({ length: 400 }, (_, i) => seg(i, `chu${i} ${'blah '.repeat(20)}`))
  const prompts: string[] = []
  const md = await enhance({ meeting: { title: 'Giao ban', attendees: [] }, mine: '', segments: segs, language: 'vi' }, {
    contextSize: 8192, count: async (xs) => xs.map(words),
    chat: async (p, onToken, o) => {
      prompts.push(p)
      if (o?.summary) return '- ' + (p.match(/chu\d+/g) ?? []).join(' ')
      const out = FOUR.join('\n- x\n'); onToken(out); return out
    },
  }, () => {}, () => {}, [{ lines: ['không khớp transcript'], summary: '- cũ' }])
  const last = prompts.at(-1)!
  for (const h of FOUR) expect(last).toContain(h)
  expect(last).toContain('chu0'); expect(last).toContain('chu399')
  expect(last).not.toContain('- cũ')
  for (const h of FOUR) expect(md).toContain(h)
})

test('Nội dung chính luôn có một dòng nói cuộc trò chuyện về gì, kể cả khi chỉ là chào hỏi hay thử âm thanh', () => {
  const p = minutesPrompt('vi', '')
  expect(p).toMatch(/Nội dung chính[^\n]*không bao giờ ghi "Không có"/)
  expect(p).toContain('thử âm thanh')
})
