import { expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { PipelineTimeline } from '../src/renderer/src/components/PipelineTimeline'

vi.mock('../src/shared/i18n', async original => ({ ...await original<typeof import('../src/shared/i18n')>(), language: vi.fn(() => 'vi') }))
const html = (o: Partial<Parameters<typeof PipelineTimeline>[0]>) => renderToStaticMarkup(createElement(PipelineTimeline, { id: 'm', voices: undefined, transcribing: false, summary: 'idle', voicesOn: true, ...o }))

it('shows the three steps in order with the voices step running and a Skip button', () => {
  const h = html({ voices: { phase: 'listening', fraction: 0.5 } })
  expect(h.indexOf('Chép lời')).toBeLessThan(h.indexOf('Phân tích giọng nói'))
  expect(h.indexOf('Phân tích giọng nói')).toBeLessThan(h.indexOf('Tóm tắt'))
  expect(h).toContain('đang chạy 50%')
  expect(h).toContain('Bỏ qua')
})
it('a skipped step offers Run again, not Skip', () => {
  const h = html({ voices: { phase: 'skipped' }, summary: 'writing' })
  expect(h).toContain('Chạy lại')
  expect(h).not.toContain('>Bỏ qua<')
})
it('says it is estimating before 5% is done, and gives no hint at the start', () => {
  const h = html({ voices: { phase: 'listening', fraction: 0.02 } })
  expect(h).toContain('đang ước lượng…')
  expect(h).not.toContain('pipeline-slow')
})
it('leaves the voices step out when the beta is off', () => {
  expect(html({ voicesOn: false, summary: 'writing' })).not.toContain('Phân tích giọng nói')
})
