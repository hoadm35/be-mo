import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { setLanguage } from '../src/shared/i18n'
import { AskDownloadCard } from '../src/renderer/src/components/AskDownloadCard'

test('Hỏi khi chưa có model: hỏi xác nhận tải, nói rõ tốc độ phụ thuộc cấu hình máy, có nút huỷ', () => {
  setLanguage('vi')
  const h = renderToStaticMarkup(createElement(AskDownloadCard, { bytes: 5.15e9, name: 'gemma-4-E4B_q4_0-it.gguf', onCancel: () => {} }))
  expect(h).toContain('gemma-4-E4B_q4_0-it'); expect(h).toContain('5.2 GB')
  expect(h).toContain('phụ thuộc cấu hình máy tính'); expect(h).toContain('Tải model (5.2 GB) và trả lời'); expect(h).toContain('Huỷ câu hỏi')
})
test('tiếng Anh', () => {
  setLanguage('en')
  const h = renderToStaticMarkup(createElement(AskDownloadCard, { onCancel: () => {} }))
  expect(h).toContain('depends on your computer'); expect(h).toContain('Gemma 4'); setLanguage('vi')
})
