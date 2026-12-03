const assert = require('node:assert/strict')
const { existsSync, readFileSync, renameSync, writeFileSync } = require('node:fs')
const { join } = require('node:path')

const ASCII_NAME = 'BeMo'
const KINDS = ['', ' (GPU)', ' (Plugin)', ' (Renderer)']

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Set one string key of an XML Info.plist, adding it after `after` when it is not there yet. */
function setKey(xml, key, value, after) {
  const entry = new RegExp(`(<key>${key}</key>\\s*<string>)[^<]*(</string>)`)
  if (entry.test(xml)) return xml.replace(entry, `$1${value}$2`)
  const anchor = new RegExp(`(<key>${after}</key>\\s*<string>[^<]*</string>)`)
  assert(anchor.test(xml), `Info.plist has no ${after} to put ${key} after`)
  return xml.replace(anchor, `$1\n  <key>${key}</key>\n  <string>${value}</string>`)
}

/**
 * The disk image is HFS+, which stores names with letters and accents apart (NFD). Electron finds its helper apps by the
 * app's CFBundleName, and with an accented name the copy the person installs crashes the main process at launch.
 * Plain ASCII helper names do not depend on how a file system writes accents; the app keeps its real name
 * (folder, program, CFBundleDisplayName).
 */
function asciiHelpers(appPath, productName) {
  const frameworks = join(appPath, 'Contents', 'Frameworks')
  const done = KINDS.every(k => existsSync(join(frameworks, `${ASCII_NAME} Helper${k}.app`)))
  if (!done) {
    for (const k of KINDS) assert(existsSync(join(frameworks, `${productName} Helper${k}.app`)), `Missing ${productName} Helper${k}.app`)
    for (const k of KINDS) {
      const from = `${productName} Helper${k}`, to = `${ASCII_NAME} Helper${k}`
      const app = join(frameworks, `${from}.app`)
      renameSync(join(app, 'Contents', 'MacOS', from), join(app, 'Contents', 'MacOS', to))
      const plist = join(app, 'Contents', 'Info.plist')
      writeFileSync(plist, readFileSync(plist, 'utf8').replace(new RegExp(esc(from), 'g'), to))
      renameSync(app, join(frameworks, `${to}.app`))
    }
  }
  const main = join(appPath, 'Contents', 'Info.plist')
  let xml = readFileSync(main, 'utf8')
  xml = setKey(xml, 'CFBundleName', ASCII_NAME, 'CFBundleExecutable')
  if (!/<key>CFBundleDisplayName<\/key>/.test(xml)) xml = setKey(xml, 'CFBundleDisplayName', productName, 'CFBundleName')
  writeFileSync(main, xml)
}

module.exports = { asciiHelpers }
