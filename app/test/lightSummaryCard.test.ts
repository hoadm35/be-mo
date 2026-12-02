import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { setLanguage } from '../src/shared/i18n'
import { LightSummaryCard, askAiApp } from '../src/renderer/src/components/LightSummaryCard'

setLanguage('vi')
test('chế độ nhẹ: tab Tóm tắt nói rõ chưa có model, đưa hai lối đi và kích thước tải', () => {
  const html = renderToStaticMarkup(createElement(LightSummaryCard, { meetingId: 'abc123', bytes: 3.4e9 }))
  expect(html).toContain('Chưa có model tóm tắt')
  expect(html).toContain('Sao chép câu nhờ AI ngoài')
  expect(html).toContain('Tải model tóm tắt (3.4 GB)')
  expect(html).toContain('MCP')
})
test('câu nhờ AI ngoài gọi đúng công cụ MCP và đúng id cuộc họp', () => {
  const p = askAiApp('abc123')
  for (const w of ['abc123', 'get_transcript', 'set_summary', 'Nội dung chính', 'Việc cần làm']) expect(p).toContain(w)
})
