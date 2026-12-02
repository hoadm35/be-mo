import { dialog, ipcMain, type BrowserWindow } from 'electron'
import { readFile, stat } from 'node:fs/promises'
import { basename, extname } from 'node:path'
import { isCaptionFile, parseCaptions } from './mcp/transcriptImport'
import type { Args } from './mcp/args'

const CAPTION_MAX_BYTES = 20_000_000

/** A .vtt or .srt file as a finished meeting without a recording: its cues become the transcript. */
export async function importCaptionFile(path: string, save: (a: Args) => { id: string }): Promise<{ id: string } | { error: 'type' | 'empty' | 'big' }> {
  if (!isCaptionFile(path)) return { error: 'type' }
  const info = await stat(path)
  if (info.size > CAPTION_MAX_BYTES) return { error: 'big' }
  const lines = parseCaptions(await readFile(path, 'utf8'))
  if (!lines.length) return { error: 'empty' }
  const title = basename(path, extname(path)).replace(/[_]+/g, ' ').trim().slice(0, 200) || 'Cuộc họp'
  return save({
    title, started_at: new Date(info.mtimeMs).toISOString(),
    transcript_lines: lines.map(l => ({ start_ms: l.startMs, end_ms: l.endMs, ...(l.speaker ? { speaker: l.speaker } : {}), text: l.text })),
  })
}

export function hookCaptionImport(d: { window: () => BrowserWindow | null | undefined; save: (a: Args) => { id: string } }) {
  ipcMain.handle('captions:import', async e => {
    const win = d.window()
    if (!win || e.sender !== win.webContents) throw new Error('Caption import belongs to the main window')
    const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'Subtitles', extensions: ['vtt', 'srt'] }] })
    return r.canceled || !r.filePaths[0] ? null : importCaptionFile(r.filePaths[0], d.save)
  })
}
