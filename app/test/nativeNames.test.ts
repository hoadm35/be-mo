import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

const read = (p: string) => readFileSync(join(__dirname, '..', p), 'utf8')

it('builds the MCP relay under the name native.mjs and the signer expect, on every platform', () => {
  const bin = /\[\[bin\]\]\s*name\s*=\s*"([^"]+)"/.exec(read('native/yogurt-mcp-relay/Cargo.toml'))?.[1]
  const wanted = /\['yogurt-mcp-relay',\s*'([^']+)'\]/.exec(read('scripts/native.mjs'))?.[1]
  expect(wanted).toBe('be-mo-mcp')
  expect(bin).toBe(wanted)
})

it('has the CI smoke check look for the same program name', () => {
  const ci = read('../.github/workflows/native-mcp.yml')
  expect(ci).not.toMatch(/target\/release\/yogurt-mcp(\.exe)?\b/)
})
