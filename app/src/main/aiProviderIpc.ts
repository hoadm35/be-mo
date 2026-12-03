import { ipcMain, type BrowserWindow } from 'electron'
import type { AiProviderService } from './aiProvider'

export function hookAiProvider(d: { window: () => BrowserWindow | null | undefined; service: AiProviderService }) {
  const only = (e: { sender: unknown }) => {
    const win = d.window()
    if (!win || e.sender !== win.webContents) throw new Error('The AI choice belongs to the main window')
  }
  ipcMain.handle('ai:state', (e) => { only(e); return d.service.state() })
  ipcMain.handle('ai:save-key', (e, p, key, model) => { only(e); return d.service.saveKey(p, String(key ?? ''), model == null ? undefined : String(model)) })
  ipcMain.handle('ai:clear-key', (e, p) => { only(e); d.service.clearKey(p) })
  ipcMain.handle('ai:choose', (e, t) => { only(e); return d.service.choose(t) })
  ipcMain.handle('ai:set-auto', (e, on) => { only(e); d.service.setAuto(!!on) })
}
