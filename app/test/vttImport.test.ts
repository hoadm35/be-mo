import { describe, expect, it } from 'vitest'
import { isCaptionFile, parseCaptions } from '../src/main/mcp/transcriptImport'

describe('captions (.vtt / .srt)', () => {
  it('reads WebVTT cues with times and "Name:" speakers', () => {
    const vtt = `WEBVTT

NOTE a comment

1
00:00:01.000 --> 00:00:04.500
Hoa: Chào mọi người.

00:00:05.000 --> 00:00:08.000 align:start
<v Minh>Xin chào anh Hoa</v>
tiếp tục dòng hai
`
    expect(parseCaptions(vtt)).toEqual([
      { startMs: 1000, endMs: 4500, speaker: 'Hoa', text: 'Chào mọi người.' },
      { startMs: 5000, endMs: 8000, speaker: 'Minh', text: 'Xin chào anh Hoa tiếp tục dòng hai' },
    ])
  })
  it('reads SRT with comma milliseconds and mm:ss VTT times', () => {
    expect(parseCaptions('1\n00:00:02,500 --> 00:00:03,000\nHello\n\n2\n01:02:03,004 --> 01:02:05,000\n<i>World</i>\n')).toEqual([
      { startMs: 2500, endMs: 3000, speaker: null, text: 'Hello' },
      { startMs: 3723004, endMs: 3725000, speaker: null, text: 'World' },
    ])
    expect(parseCaptions('WEBVTT\n\n00:07.000 --> 00:09.000\nHi')[0]).toMatchObject({ startMs: 7000, endMs: 9000 })
  })
  it('handles BOM, CRLF, empty cues and Teams-style repeated speakers', () => {
    const out = parseCaptions('﻿WEBVTT\r\n\r\n00:00:00.000 --> 00:00:01.000\r\n\r\n\r\n00:00:01.000 --> 00:00:02.000\r\n<v Lan Anh>Một</v>\r\n')
    expect(out).toEqual([{ startMs: 1000, endMs: 2000, speaker: 'Lan Anh', text: 'Một' }])
  })
  it('knows caption files by extension', () => {
    expect(isCaptionFile('/a/b/Họp.VTT')).toBe(true)
    expect(isCaptionFile('x.srt')).toBe(true)
    expect(isCaptionFile('x.txt')).toBe(false)
  })
  it('gives nothing for text with no cues', () => { expect(parseCaptions('WEBVTT\n\nNOTE only')).toEqual([]) })
})
