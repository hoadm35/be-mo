import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { deleteStored, listStored } from '../src/main/storage'

const root = mkdtempSync(join(tmpdir(), 'bemo-storage-'))
const dirOf = (id: string) => join(root, id)
const mk = (id: string, started: number, audio: number) => {
  mkdirSync(join(dirOf(id), 'original'), { recursive: true })
  writeFileSync(join(dirOf(id), 'me.m4a'), Buffer.alloc(audio))
  writeFileSync(join(dirOf(id), 'original', 'me.0.m4a'), Buffer.alloc(10))
  return { id, title: `Họp ${id}`, startedAt: started, endedAt: started + 60_000 }
}
const meetings = [mk('a', 1000, 100), mk('b', 2000, 500)]
const store = {
  meetings: () => meetings as never,
  segments: () => [{ text: 'xin chào' }, { text: 'tạm biệt' }] as never,
  notes: () => ({ enhanced: '## Nội dung chính', mine: 'ghi chú' }) as never,
}

test('liệt kê bản ghi kèm dung lượng, mới nhất trước', () => {
  const xs = listStored({ store, dirOf })
  expect(xs.map((x) => x.id)).toEqual(['b', 'a'])
  expect(xs[0].audioBytes).toBe(510)
  expect(xs[0].durationMs).toBe(60_000)
  expect(xs[0].title).toBe('Họp b')
  expect(xs[0].textBytes).toBe(Buffer.byteLength('xin chàotạm biệt## Nội dung chínhghi chú'))
})
test('thư mục audio không còn thì dung lượng là 0, không lỗi', () => {
  expect(listStored({ store: { ...store, meetings: () => [{ id: 'zzz', title: 'x', startedAt: 1, endedAt: null }] as never }, dirOf })[0]).toMatchObject({ audioBytes: 0, durationMs: 0 })
})
test('xoá chỉ những bản được chọn, báo lại bản đã xoá', async () => {
  const gone: string[] = []
  const r = await deleteStored(['a'], { busy: () => false, remove: async (id) => { gone.push(id); return 'deleted' } })
  expect(r).toEqual({ deleted: ['a'], busy: [] })
  expect(gone).toEqual(['a'])
})
test('bản ghi đang có job chạy dở không bị xoá, trả về trong busy; các bản khác vẫn xoá', async () => {
  const gone: string[] = []
  const r = await deleteStored(['a', 'b', 'c'], { busy: (id) => id === 'b', remove: async (id) => { gone.push(id); return id === 'c' ? 'recording' : 'deleted' } })
  expect(gone).toEqual(['a', 'c'])
  expect(r).toEqual({ deleted: ['a'], busy: ['b', 'c'] })
})
test('id trùng chỉ xoá một lần', async () => {
  let n = 0
  await deleteStored(['a', 'a'], { busy: () => false, remove: async () => { n++; return 'deleted' } })
  expect(n).toBe(1)
})
