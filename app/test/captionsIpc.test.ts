import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
vi.mock('electron', () => ({ dialog: {}, ipcMain: { handle: vi.fn() } }))
import { importCaptionFile } from '../src/main/captionsIpc'

describe('importing a caption file', () => {
  it('saves a meeting titled by the file name, with the cues as transcript lines', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'cap-')), path = join(dir, 'Họp_giao_ban.vtt')
    await writeFile(path, 'WEBVTT\n\n00:00:01.000 --> 00:00:02.000\n<v Hoa>Chào</v>\n')
    const save = vi.fn((_a: Record<string, unknown>) => ({ id: 'm1' }))
    expect(await importCaptionFile(path, save)).toEqual({ id: 'm1' })
    const a = save.mock.calls[0][0]
    expect(a.title).toBe('Họp giao ban')
    expect(a.transcript_lines).toEqual([{ start_ms: 1000, end_ms: 2000, speaker: 'Hoa', text: 'Chào' }])
    expect(typeof a.started_at).toBe('string')
  })
  it('refuses other types and files with no cues', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'cap-')), empty = join(dir, 'a.srt')
    await writeFile(empty, 'nothing here')
    const save = vi.fn()
    expect(await importCaptionFile(empty, save)).toEqual({ error: 'empty' })
    expect(await importCaptionFile(join(dir, 'a.txt'), save)).toEqual({ error: 'type' })
    expect(save).not.toHaveBeenCalled()
  })
})
