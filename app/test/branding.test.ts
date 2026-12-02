import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { localeOf } from '../src/main/settings'

// Windows checks the file out with CRLF line endings
const config = readFileSync(join(__dirname, '../electron-builder.yml'), 'utf8').replaceAll('\r\n', '\n')

it('mang tên Bé Mõ và appId riêng của bản fork', () => {
  expect(config).toMatch(/^productName: Bé Mõ$/m)
  expect(config).toMatch(/^appId: vn\.hoadm\.bemo$/m)
})

it('giao diện mặc định là tiếng Việt khi người dùng chưa chọn', () => {
  expect(localeOf({}, 'en-US')).toBe('vi')
  expect(localeOf({}, 'fr')).toBe('vi')
})

it('ngôn ngữ người dùng đã chọn vẫn được tôn trọng', () => {
  expect(localeOf({ language: 'en' }, 'vi')).toBe('en')
})
