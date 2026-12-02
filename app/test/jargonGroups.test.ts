import { describe, expect, it } from 'vitest'
import { activeTerms, cleanGroups, MAX_TERMS } from '../src/shared/jargon'

describe('cleanGroups', () => {
  it('giữ nhóm hợp lệ, loại thứ không phải nhóm', () => {
    expect(cleanGroups([{ id: 'it', name: 'IT', terms: ['SAP'] }, 'rác', 7, { name: 'thiếu id' }]))
      .toEqual([{ id: 'it', name: 'IT', terms: ['SAP'] }])
  })

  it('mỗi nhóm bị giới hạn MAX_TERMS như danh sách phẳng', () => {
    const many = Array.from({ length: MAX_TERMS + 50 }, (_, i) => `t${i}`)
    expect(cleanGroups([{ id: 'it', name: 'IT', terms: many }])[0].terms).toHaveLength(MAX_TERMS)
  })

  it('hai nhóm trùng id thì giữ nhóm đầu', () => {
    expect(cleanGroups([{ id: 'a', name: 'Một', terms: [] }, { id: 'a', name: 'Hai', terms: [] }]))
      .toEqual([{ id: 'a', name: 'Một', terms: [] }])
  })

  it('không phải mảng thì trả về mảng rỗng', () => {
    expect(cleanGroups(undefined)).toEqual([])
    expect(cleanGroups({ id: 'a' })).toEqual([])
  })
})

describe('activeTerms', () => {
  const groups = [
    { id: 'it', name: 'IT', terms: ['SAP', 'BioStar'] },
    { id: 'vh', name: 'Văn hoá', terms: ['truyền lửa', 'Ngôi nhà chung'] },
  ]

  it('chỉ nhóm đang chọn, cộng với nhóm luôn-dùng', () => {
    expect(activeTerms(groups, 'vh', ['Sun Group'])).toEqual(['Sun Group', 'truyền lửa', 'Ngôi nhà chung'])
  })

  it('không kéo theo từ của nhóm khác — đây là lỗi làm hỏng transcript đã đo ở spec 9a', () => {
    expect(activeTerms(groups, 'vh', [])).not.toContain('SAP')
    expect(activeTerms(groups, 'it', [])).not.toContain('truyền lửa')
  })

  it('chưa chọn nhóm nào thì chỉ còn nhóm luôn-dùng', () => {
    expect(activeTerms(groups, undefined, ['Sun Group'])).toEqual(['Sun Group'])
  })

  it('chọn nhóm không tồn tại thì không ngã', () => {
    expect(activeTerms(groups, 'không-có', ['Sun Group'])).toEqual(['Sun Group'])
  })

  it('từ trùng giữa nhóm luôn-dùng và nhóm đang chọn chỉ còn một', () => {
    expect(activeTerms([{ id: 'a', name: 'A', terms: ['Sun Group'] }], 'a', ['Sun Group'])).toEqual(['Sun Group'])
  })

  it('tổng vẫn bị chặn ở MAX_TERMS', () => {
    const many = Array.from({ length: MAX_TERMS }, (_, i) => `t${i}`)
    expect(activeTerms([{ id: 'a', name: 'A', terms: ['thêm'] }], 'a', many)).toHaveLength(MAX_TERMS)
  })
})
