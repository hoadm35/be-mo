import { afterEach, describe, expect, it, test } from 'vitest'
import { isSilenceGuess, isSubtitleCredit } from '../src/main/asr/hallucination'

test('câu quảng cáo kênh YouTube whisper bịa ra khi gặp im lặng bị bỏ, dù âm thanh thế nào', () => {
  for (const l of ['Hãy subscribe cho kênh Ghiền Mì Gõ Để không bỏ lỡ những', 'Hãy đăng ký kênh để không bỏ lỡ những video hấp dẫn', 'Đăng ký kênh để ủng hộ mình nhé'])
    expect(isSubtitleCredit(l), l).toBe(true)
})
test('các câu kết video tiếng Việt là đoán bừa trên âm thanh yên tĩnh', () => {
  for (const l of ['video hấp dẫn.', 'Cảm ơn các bạn đã theo dõi.', 'Hẹn gặp lại các bạn trong những video tiếp theo', 'Cảm ơn các bạn đã xem video'])
    expect(isSilenceGuess(l), l).toBe(true)
})
test('câu nói thật trong cuộc họp không bị bỏ', () => {
  for (const l of ['Đăng ký quyền SAP cho anh Hưng', 'Cảm ơn anh đã hỗ trợ', 'Mình đăng ký lịch họp nhé'])
    expect(isSubtitleCredit(l) || isSilenceGuess(l), l).toBe(false)
})

test('mảnh cuối của câu quảng cáo kênh đứng một mình cũng bị bỏ, âm lượng thế nào cũng vậy', () => {
  for (const l of ['video hấp dẫn', 'Video hấp dẫn.', 'để không bỏ lỡ những video hấp dẫn', 'Để không bỏ lỡ những video hấp dẫn.'])
    expect(isSubtitleCredit(l), l).toBe(true)
  expect(isSubtitleCredit('Mình làm video hấp dẫn hơn cho khách hàng nhé')).toBe(false)
})

test('tên kênh whisper bịa ra khi gặp im lặng hoặc tạp âm (La La School, Ghiền Mì Gõ) bị bỏ khi đứng đầu dòng', () => {
  for (const l of ['La La School', 'LA LA SCHOOL', 'lalaschool', 'Ghiền mì gõ', 'Ghiền Mì Gõ.', 'Subscribe cho kênh La La School'])
    expect(isSubtitleCredit(l), l).toBe(true)
  for (const l of ['Trường La Mã cổ đại', 'Mình ghiền cà phê', 'Em đi school bus'])
    expect(isSubtitleCredit(l), l).toBe(false)
})

import { setBlockedPhrases } from '../src/main/asr/hallucination'
describe('phrases the person blocks in Settings', () => {
  afterEach(() => setBlockedPhrases(''))
  it('drops a short line holding one, whatever its case, one per line', () => {
    setBlockedPhrases('Cảm ơn các bạn đã theo dõi\n\n  Hẹn gặp lại  ')
    expect(isSubtitleCredit('Cảm ơn các bạn đã theo dõi.')).toBe(true)
    expect(isSubtitleCredit('HẸN GẶP LẠI các bạn')).toBe(true)
    expect(isSubtitleCredit('Mình thống nhất dời họp sang thứ ba')).toBe(false)
  })
  it('keeps a long sentence that merely holds the phrase, and a blank list blocks nothing', () => {
    setBlockedPhrases('hẹn gặp lại')
    expect(isSubtitleCredit('Anh chị nhớ là hẹn gặp lại vào thứ sáu tuần sau để chốt ngân sách và phạm vi dự án nhé mọi người')).toBe(false)
    setBlockedPhrases('')
    expect(isSubtitleCredit('hẹn gặp lại')).toBe(false)
  })
})
