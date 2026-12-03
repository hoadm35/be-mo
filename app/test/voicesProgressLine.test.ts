import { afterEach, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { voicesProgressLabel, VoicesProgressLine } from '../src/renderer/src/components/VoicesProgressLine'

vi.mock('../src/shared/i18n', async original => ({ ...await original<typeof import('../src/shared/i18n')>(), language: vi.fn(() => 'vi') }))
import { language } from '../src/shared/i18n'
afterEach(() => vi.mocked(language).mockReturnValue('vi'))

it.each([
  [{ phase: 'waiting' }, 'Đang chờ đến lượt tách người nói…'],
  [{ phase: 'listening', fraction: 0.426 }, 'Đang tách người nói… 42%'],
  [{ phase: 'listening', fraction: 0 }, 'Đang tách người nói… 0%'],
  [{ phase: 'grouping' }, 'Đang gom nhóm người nói…'],
] as const)('says %j in Vietnamese', (p, text) => { expect(voicesProgressLabel(p)).toBe(text) })

it('says it in English when the app is in English', () => {
  vi.mocked(language).mockReturnValue('en')
  expect(voicesProgressLabel({ phase: 'listening', fraction: 1 })).toBe('Telling speakers apart… 100%')
  expect(voicesProgressLabel({ phase: 'waiting' })).toBe('Waiting to tell speakers apart…')
})

it('is a status line with a spinner that stops for reduced motion', () => {
  const html = renderToStaticMarkup(createElement(VoicesProgressLine, { p: { phase: 'listening', fraction: 0.5 } }))
  expect(html).toContain('role="status"')
  expect(html).toContain('data-testid="voices-progress"')
  expect(html).toContain('motion-reduce:animate-none')
  expect(html).toContain('Đang tách người nói… 50%')
})
