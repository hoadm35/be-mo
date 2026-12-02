import { afterEach, describe, expect, it } from 'vitest'
import { respell, respellPhrases, setJargon, setOwnerName, forgetOwnEmails } from '../src/main/vocab'

afterEach(() => { setOwnerName(() => ''); setJargon(() => []); forgetOwnEmails() })

const words = {
  title: '',
  names: ['Đào Mạnh Hoà'],
  companies: ['Sun Group'],
  jargon: ['MySun Group', 'Sun Quiz', 'APEC', 'Hòn Thơm', 'Ngôi nhà chung', 'truyền lửa', 'kỷ luật', 'cốt lõi'],
}

describe('respellPhrases: cụm nhiều từ sai dấu', () => {
  it('trả lại đúng dấu cho cụm nghe đúng chữ', () => {
    expect(respellPhrases('bạn Đào Mạnh Hòa cũng đã', ['Đào Mạnh Hoà'])).toBe('bạn Đào Mạnh Hoà cũng đã')
  })

  it('trả lại đúng chữ hoa', () => {
    expect(respellPhrases('đấy là ngôi nhà chung', ['Ngôi nhà chung'])).toBe('đấy là Ngôi nhà chung')
  })

  it('không nuốt mất từ bên cạnh', () => {
    // "đẳng cấp và khác biệt" — chữ "và" phải còn nguyên
    expect(respellPhrases('là chất lượng đẳng cấp và khác biệt', ['đẳng cấp'])).toBe('là chất lượng đẳng cấp và khác biệt')
  })

  it('không nhầm từ khác có cùng bộ chữ sau khi bỏ dấu', () => {
    // "đang là" bỏ dấu thành "dang la", không trùng "dang cap" — nhưng "đang" một mình thì trùng "đẳng"
    expect(respellPhrases('thì có nghĩa là tôi đang là đẳng cấp', ['đẳng cấp'])).toBe('thì có nghĩa là tôi đang là đẳng cấp')
  })

  it('không đụng vào văn bản không liên quan', () => {
    const text = 'mình cần phải có ít nhất một số kênh truyền thông'
    expect(respellPhrases(text, ['MySun Group', 'Hòn Thơm', 'Sun Quiz', 'Ngôi nhà chung'])).toBe(text)
  })

  it('không bao giờ xê dịch cấu trúc dòng', () => {
    const text = 'đấy là ngôi nhà chung\nkể cả là mình mình ở\nbất cứ một vị trí nào'
    const out = respellPhrases(text, ['Ngôi nhà chung'])
    expect(out.split('\n')).toHaveLength(3)
    expect(out.split('\n')[1]).toBe('kể cả là mình mình ở')
  })

  describe('giới hạn đã biết — để tầng LLM lo', () => {
    it('méo tiếng phiên âm quá xa thì không chạm', () => {
      expect(respellPhrases('vào cái MindSendroup của mình', ['MySun Group'])).toBe('vào cái MindSendroup của mình')
    })

    it('cụm bị dính liền thành một từ thì không chạm', () => {
      expect(respellPhrases('ôn thi ở trong sunquit thì', ['Sun Quiz'])).toBe('ôn thi ở trong sunquit thì')
    })

    it('sai cả chữ lẫn dấu thì không chạm', () => {
      expect(respellPhrases('đấy là Ngô Nhà Trung', ['Ngôi nhà chung'])).toBe('đấy là Ngô Nhà Trung')
    })
  })
})

describe('respell: nối vào đường sẵn có', () => {
  it('sửa cụm sai dấu qua respell', () => {
    expect(respell('bạn Đào Mạnh Hòa cũng đã', words)).toContain('Đào Mạnh Hoà')
  })

  it('đường token sẵn có vẫn sửa được từ sai một chữ', () => {
    expect(respell('vào cái MySan Group của mình', words)).toContain('MySun Group')
  })

  it('không làm hỏng câu thường', () => {
    const text = 'thông tin nội bộ của tập đoàn bên mình'
    expect(respell(text, words)).toBe(text)
  })
})
