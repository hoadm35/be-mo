import { describe, expect, it } from 'vitest'
import { toVtt, vttTime } from '../src/shared/exportVtt'

const seg = (o: Partial<{ track: 'me' | 'them'; startMs: number; endMs: number; text: string; speaker: string | null; hidden: boolean }>) =>
  ({ track: 'me' as const, startMs: 0, endMs: 1000, text: 'xin chào', speaker: null, hidden: false, ...o })

describe('vtt export', () => {
  it('formats times as HH:MM:SS.mmm', () => {
    expect(vttTime(0)).toBe('00:00:00.000')
    expect(vttTime(3_723_456)).toBe('01:02:03.456')
  })
  it('starts with WEBVTT, one cue per segment, in time order, speaker as a voice tag', () => {
    const v = toVtt([seg({ startMs: 5000, endMs: 6000, track: 'them', speaker: 'Hoa', text: 'claim đi' }), seg({ text: 'ok' })], 'Hoadm')
    expect(v.startsWith('WEBVTT\n')).toBe(true)
    expect(v.indexOf('ok')).toBeLessThan(v.indexOf('claim đi'))
    expect(v).toContain('00:00:05.000 --> 00:00:06.000\n<v Hoa>claim đi')
    expect(v).toContain('<v Hoadm>ok')
  })
  it('the other side without a name is Them', () => {
    expect(toVtt([seg({ track: 'them' })], 'Hoadm')).toContain('<v Them>')
  })
  it('skips hidden echo and empty lines, escapes markup, never emits a blank line inside a cue', () => {
    const v = toVtt([seg({ hidden: true, text: 'echo' }), seg({ text: '   ' }), seg({ text: 'a < b & c\n\nd' })], 'Me')
    expect(v).not.toContain('echo')
    expect(v).toContain('a &lt; b &amp; c\nd')
    expect(v.split('\n\n').every((b) => b.trim() !== '')).toBe(true)
  })
  it('end never before start', () => {
    expect(toVtt([seg({ startMs: 2000, endMs: 1000 })], 'Me')).toContain('00:00:02.000 --> 00:00:02.000')
  })
})
