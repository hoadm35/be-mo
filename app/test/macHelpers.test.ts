import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { afterEach, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const { asciiHelpers } = require('../scripts/mac-helpers.cjs')

const product = 'Bé Mõ'.normalize('NFC')
const kinds = ['', ' (GPU)', ' (Plugin)', ' (Renderer)']
const dirs: string[] = []
afterEach(() => { for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true }) })

const plist = (rows: string[]) => `<?xml version="1.0" encoding="UTF-8"?>\n<plist version="1.0">\n<dict>\n${rows.join('\n')}\n</dict>\n</plist>\n`
const row = (k: string, v: string) => `  <key>${k}</key>\n  <string>${v}</string>`

function bundle(withDisplay = false) {
  const app = join(mkdtempSync(join(tmpdir(), 'helpers-')), `${product}.app`)
  dirs.push(join(app, '..'))
  const fw = join(app, 'Contents', 'Frameworks')
  mkdirSync(fw, { recursive: true })
  writeFileSync(join(app, 'Contents', 'Info.plist'), plist([row('CFBundleName', product), row('CFBundleExecutable', product), ...(withDisplay ? [row('CFBundleDisplayName', 'Tên khác')] : [])]))
  for (const k of kinds) {
    const name = `${product} Helper${k}`
    mkdirSync(join(fw, `${name}.app`, 'Contents', 'MacOS'), { recursive: true })
    writeFileSync(join(fw, `${name}.app`, 'Contents', 'MacOS', name), 'exe')
    writeFileSync(join(fw, `${name}.app`, 'Contents', 'Info.plist'), plist([row('CFBundleDisplayName', name), row('CFBundleExecutable', name), row('CFBundleName', `Electron Helper${k}`)]))
  }
  return app
}

it('renames the four helpers, their programs and their plists to plain ASCII', () => {
  const app = bundle()
  asciiHelpers(app, product)
  const fw = join(app, 'Contents', 'Frameworks')
  expect(readdirSync(fw).sort()).toEqual(kinds.map(k => `BeMo Helper${k}.app`).sort())
  for (const k of kinds) {
    const name = `BeMo Helper${k}`
    expect(readdirSync(join(fw, `${name}.app`, 'Contents', 'MacOS'))).toEqual([name])
    const p = readFileSync(join(fw, `${name}.app`, 'Contents', 'Info.plist'), 'utf8')
    expect(p).toContain(`<string>${name}</string>`)
    expect(p).not.toMatch(/[^\x00-\x7f]/)
  }
})

it('names the app BeMo for Electron\'s helper lookup but keeps the display name Bé Mõ', () => {
  const app = bundle()
  asciiHelpers(app, product)
  const p = readFileSync(join(app, 'Contents', 'Info.plist'), 'utf8')
  expect(p).toContain('<key>CFBundleName</key>\n  <string>BeMo</string>')
  expect(p).toContain(`<key>CFBundleDisplayName</key>\n  <string>${product}</string>`)
  expect(p).toContain(`<key>CFBundleExecutable</key>\n  <string>${product}</string>`)
})

it('keeps a display name that is already there', () => {
  const app = bundle(true)
  asciiHelpers(app, product)
  expect(readFileSync(join(app, 'Contents', 'Info.plist'), 'utf8')).toContain('<string>Tên khác</string>')
})

it('stops when a helper is missing instead of leaving a half-renamed app', () => {
  const app = bundle()
  rmSync(join(app, 'Contents', 'Frameworks', `${product} Helper (GPU).app`), { recursive: true })
  expect(() => asciiHelpers(app, product)).toThrow(/Helper \(GPU\)/)
})

it('leaves an app whose helpers are already ASCII alone', () => {
  const app = bundle()
  asciiHelpers(app, product)
  expect(() => asciiHelpers(app, product)).not.toThrow()
  expect(readdirSync(join(app, 'Contents', 'Frameworks')).length).toBe(4)
})
