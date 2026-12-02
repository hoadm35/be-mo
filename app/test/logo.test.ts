import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { Logo, Wordmark } from '../src/renderer/src/components/Logo'

it('the mascot is the mark: the small logo and the wordmark both show it, with the name', () => {
  const corner = renderToStaticMarkup(createElement(Logo, { size: 18, className: 'corner-brand' }))
  expect(corner).toContain('<img')
  expect(corner).toContain('width="18" height="18"')
  expect(corner).toContain('alt="Bé Mõ"')
  const lockup = renderToStaticMarkup(createElement(Wordmark, { height: 22 }))
  expect(lockup).toContain('<img')
  expect(lockup).toContain('>Bé Mõ</span>')
})

it('ships the app icons and tray images made from the mascot', () => {
  const root = join(import.meta.dirname, '..')
  for (const f of ['build/icon.png', 'build/icon.icns', 'build/icons/128x128.png', 'src/renderer/src/assets/brand/mascot.png', 'src/renderer/public/favicon.png'])
    expect(existsSync(join(root, f)), f).toBe(true)
})
