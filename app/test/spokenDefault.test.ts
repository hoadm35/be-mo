import { expect, test } from 'vitest'
import { spokenOf, whisperLanguage } from '../src/shared/spoken'
import { parakeetCovers } from '../src/main/asr/parakeet'

test('Bé Mõ hears Vietnamese unless the person picked another language', () => {
  expect(spokenOf(undefined)).toBe('vi')
  expect(spokenOf('garbage')).toBe('vi')
  expect(whisperLanguage(spokenOf(undefined))).toBe('vi')
  expect(parakeetCovers('vi')).toBe(false)
})
test('a language the person picked stays', () => {
  expect(spokenOf('en')).toBe('en')
  expect(spokenOf('multi')).toBe('multi')
})
