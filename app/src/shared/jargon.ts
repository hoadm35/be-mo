/** Personal jargon: names, products and acronyms the person wants spelled right in every meeting (Settings → Language) */

/** long enough for a product name with a word or two after it */
export const MAX_TERM = 50
/** whisper reads only a few of them; the notes get all, so the list stays a size the notes can carry */
export const MAX_TERMS = 100

const clean = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, MAX_TERM).trim()

/** the list with one more term, or the same list: blank, already there (whatever its case) or full */
export function addTerm(list: string[], term: string): string[] {
  const t = clean(term)
  if (!t || list.length >= MAX_TERMS || list.some((x) => x.toLowerCase() === t.toLowerCase())) return list
  return [...list, t]
}

/** what was saved or sent, made safe: strings only, each once, at most MAX_TERMS */
export function cleanJargon(v: unknown): string[] {
  if (!Array.isArray(v)) return []
  return v.reduce<string[]>((list, x) => (typeof x === 'string' ? addTerm(list, x) : list), [])
}

/**
 * A group of terms for one kind of meeting. Measured on a real transcript (spec 9a), a list from the wrong subject
 * does harm as well as good: IT terms put in front of a culture interview lost "Sun Quiz" and turned "Hòn Thơm" into
 * "Sun World Home", because whisper reads the prompt back out. So the terms that reach a meeting are the ones its
 * subject needs, not every term the person has ever typed.
 */
export type JargonGroup = { id: string; name: string; terms: string[] }

const isGroup = (x: unknown): x is { id: string; name: string; terms: unknown } =>
  !!x && typeof x === 'object' && typeof (x as { id?: unknown }).id === 'string' && (x as { id: string }).id.trim() !== ''
  && typeof (x as { name?: unknown }).name === 'string'

/** what was saved or sent, made safe: groups with an id and a name, each id once, each list at most MAX_TERMS */
export function cleanGroups(v: unknown): JargonGroup[] {
  if (!Array.isArray(v)) return []
  const seen = new Set<string>()
  return v.reduce<JargonGroup[]>((list, x) => {
    if (!isGroup(x) || seen.has(x.id)) return list
    seen.add(x.id)
    return [...list, { id: x.id, name: clean(x.name), terms: cleanJargon(x.terms) }]
  }, [])
}

/**
 * The terms a meeting gets: the always-on list the person keeps for every meeting, then the group they picked for
 * this one. Never another group's terms — that is the harm this split exists to prevent.
 */
export function activeTerms(groups: JargonGroup[], activeId: string | undefined, always: string[]): string[] {
  const picked = activeId ? groups.find((g) => g.id === activeId)?.terms ?? [] : []
  return [...always, ...picked].reduce<string[]>((list, t) => addTerm(list, t), [])
}
