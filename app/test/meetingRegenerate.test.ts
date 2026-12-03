import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { MeetingRegenerate, aiName, regenerateAction } from '../src/renderer/src/components/MeetingRegenerate'

vi.mock('../src/shared/i18n', async original => ({ ...await original<typeof import('../src/shared/i18n')>(), language: vi.fn(() => 'vi') }))
const html = (o: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(MeetingRegenerate, { meetingId: 'm', hasSummary: true, active: true, edited: false, disabled: false, onClose() {}, onSubmit() {}, picker: createElement('div', { id: 'the-picker' }, 'cards'), ...o }))

it('keeps the picker folded behind Change, with one request box and the button last', () => {
  const h = html()
  expect(h).not.toContain('the-picker')
  expect(h).toContain('Đổi')
  expect(h).toContain('Nhớ cho cuộc họp này')
  expect(h.match(/<textarea/g)).toHaveLength(1)
  expect(h.indexOf('<textarea')).toBeLessThan(h.indexOf('Tạo lại</button>'))
})
it('warns about hand edits only when there are some', () => {
  expect(html()).not.toContain('Chỗ bạn đã sửa tay')
  expect(html({ edited: true })).toContain('Chỗ bạn đã sửa tay')
})
it('names the AI that will write it', () => {
  expect(aiName({ chosen: 'claude', auto: false, providers: [] })).toBe('Claude')
  expect(aiName({ chosen: 'local', auto: false, providers: [] }, 'gemma-4.gguf')).toBe('Model trên máy (gemma-4)')
  expect(aiName(undefined)).toBe('')
})
it('saves remembered text once when it changed, and sends a one-time text as the note', () => {
  expect(regenerateAction(true, ' chỉ việc cần làm ', '')).toEqual({ save: ' chỉ việc cần làm ', note: '' })
  expect(regenerateAction(true, 'x', 'x')).toEqual({ note: '' })
  expect(regenerateAction(true, '', 'đã lưu')).toEqual({ save: '', note: '' })
  expect(regenerateAction(false, '  ngắn hơn ', 'đã lưu')).toEqual({ note: 'ngắn hơn' })
})
