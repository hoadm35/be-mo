import { expect, it } from 'vitest'
import { stripDiacritics } from '../src/shared/vietnamese'

it('bỏ dấu tiếng Việt và hạ về chữ thường', () => {
  expect(stripDiacritics('Ngôi nhà chung')).toBe('ngoi nha chung')
  expect(stripDiacritics('kỷ luật')).toBe('ky luat')
  expect(stripDiacritics('Đào Mạnh Hoà')).toBe('dao manh hoa')
})

it('đ và Đ thành d — NFD không tách được chúng', () => {
  expect(stripDiacritics('đẳng cấp')).toBe('dang cap')
  expect(stripDiacritics('Đ')).toBe('d')
})

it('chữ không dấu và chữ nước ngoài giữ nguyên', () => {
  expect(stripDiacritics('MySun Group')).toBe('mysun group')
  expect(stripDiacritics('checklist')).toBe('checklist')
})
