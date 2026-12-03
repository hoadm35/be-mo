import { describe, expect, it } from 'vitest'
import { combineInstructions, instructionLines, INSTRUCTION_MAX } from '../src/main/notes/userInstruction'
import { enhancePrompt } from '../src/main/notes/enhance'

const base = { title: 'T', attendees: [], mine: '', transcript: 'You: hi', language: 'vietnamese' }

describe('user instructions', () => {
  it('empty or blank adds nothing', () => {
    expect(combineInstructions('', undefined)).toBe('')
    expect(combineInstructions('  ', '\n')).toBe('')
    expect(instructionLines('')).toEqual([])
  })
  it('global then meeting, the meeting one marked as the later word', () => {
    const c = combineInstructions('Giữ nguyên từ claim', 'Cuộc này chỉ cần việc cần làm')
    expect(c.indexOf('claim')).toBeLessThan(c.indexOf('chỉ cần việc'))
    expect(c).toMatch(/this meeting/i)
  })
  it('is cut at the maximum', () => {
    expect(combineInstructions('x'.repeat(INSTRUCTION_MAX + 500), undefined).length).toBeLessThanOrEqual(INSTRUCTION_MAX + 200)
  })
  it('goes after the transcript, as data in quotes, and never changes the head', () => {
    const plain = enhancePrompt(base)
    const withIt = enhancePrompt({ ...base, userInstruction: 'Giữ nguyên từ claim' })
    expect(withIt.startsWith(plain.slice(0, plain.indexOf('</transcript>')))).toBe(true)
    expect(withIt.indexOf('claim')).toBeGreaterThan(withIt.indexOf('</transcript>'))
    expect(withIt).toContain(JSON.stringify('Giữ nguyên từ claim'))
    expect(plain).not.toContain('claim')
  })
})
