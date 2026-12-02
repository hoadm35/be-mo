import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { stripDiacritics } from '../shared/vietnamese'
import type { Meeting } from './store'

/**
 * The words a meeting's transcript is likely to get wrong: the names of the people in it and of their companies
 * (from their email addresses), which speech to text can mishear as a similar word.
 * Whisper gets them as its prompt, and the notes and answers are told how they are spelled.
 */
export type MeetingWords = { title: string; names: string[]; companies: string[]; /** the person's own list from Settings, spelled as they typed it */ jargon?: string[] }

/** mail providers: their address says nothing about anyone's company */
const PROVIDERS = new Set(['gmail', 'googlemail', 'outlook', 'hotmail', 'live', 'msn', 'yahoo', 'ymail', 'icloud', 'me', 'mac', 'aol', 'proton', 'protonmail', 'pm', 'gmx', 'yandex', 'mail', 'fastmail', 'hey', 'zoho', 'qq', '163', '126', 'comcast', 'att', 'verizon'])

/** the second-level labels under a country domain (co.uk, com.au) */
const SECOND_LEVEL = new Set(['co', 'com', 'org', 'net', 'ac', 'gov', 'edu', 'ne', 'or', 'go', 'gob', 'nom'])

/** The company in a work address (person@company.example: Company); null for mail providers and names too short to be sure of */
export function companyOf(email: string): string | null {
  const host = email.split('@')[1]?.toLowerCase().trim()
  const labels = host?.split('.').filter(Boolean) ?? []
  if (labels.length < 2) return null
  const tld = labels.pop()!
  // co.uk, com.au: the second-level part is not the name
  if (tld.length === 2 && labels.length > 1 && SECOND_LEVEL.has(labels.at(-1)!)) labels.pop()
  const name = labels.at(-1)!
  const parts = name.split('-')
  if (PROVIDERS.has(name) || parts.some((p) => !/^[a-z][a-z0-9]+$/.test(p)) || name.length < 3) return null
  return parts.map((p) => p[0].toUpperCase() + p.slice(1)).join('-')
}

/** the person using Yogurt: their name, and their own addresses as the calendar shows them on invites */
let ownerName = () => ''
const ownEmails = new Set<string>()
export const setOwnerName = (f: () => string): void => { ownerName = f }
export function noteOwnEmail(email: string | null | undefined): void { if (email?.includes('@')) ownEmails.add(email.toLowerCase()) }
/** the person's jargon (Settings → Language), read each time so a change counts from the next line on */
let jargonOf = (): string[] => []
export const setJargon = (f: () => string[]): void => { jargonOf = f }
/** for tests */
export const forgetOwnEmails = (): void => ownEmails.clear()

const unique = (xs: string[]) => {
  const seen = new Set<string>()
  return xs.map((x) => x.trim()).filter((x) => x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase()))
}

/** A title from the calendar or the person is kept; one made from the transcript may have the misheard word in it */
export function meetingWords(m: Pick<Meeting, 'title' | 'titleSource' | 'attendees'>): MeetingWords {
  const names = unique([...m.attendees.map((a) => a.name).filter((n) => !n.includes('@')), ownerName()])
  const emails = [...m.attendees.map((a) => a.email ?? (a.name.includes('@') ? a.name : '')), ...ownEmails]
  const companies = unique(emails.filter(Boolean).map((e) => companyOf(e) ?? ''))
  const title = m.titleSource === 'calendar' || m.titleSource === 'user' ? m.title.trim() : ''
  const jargon = unique(jargonOf())
  return { title, names, companies, ...(jargon.length ? { jargon } : {}) }
}

const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

/** whisper reads at most about 220 tokens of prompt */
const PROMPT_CHARS = 500

/**
 * Sentences give the speech model context that a bare word list does not. Empty when there is nothing to say.
 */
export function whisperPrompt(w: MeetingWords): string {
  let title = w.title.slice(0, 150).replace(/[.\s]+$/, '')
  let names = w.names.slice(0, 12)
  let companies = w.companies.slice(0, 4)
  // the person's own words are the surest: said once already in the people, not again; trimmed last
  const said = new Set([...names, ...companies].map((x) => x.toLowerCase()))
  let jargon = (w.jargon ?? []).filter((x) => !said.has(x.toLowerCase()))
  const build = () => {
    const who = names.length ? `With ${and(names)}${companies.length ? ` of ${and(companies)}` : ''}.` : companies.length ? `At ${and(companies)}.` : ''
    return [title && `${title}.`, who, jargon.length ? `We talk about ${and(jargon)}.` : ''].filter(Boolean).join(' ')
  }
  while (build().length > PROMPT_CHARS && names.length) names = names.slice(0, -1)
  while (build().length > PROMPT_CHARS && companies.length) companies = companies.slice(0, -1)
  if (build().length > PROMPT_CHARS) title = ''
  while (build().length > PROMPT_CHARS && jargon.length) jargon = jargon.slice(0, -1)
  return build()
}

/** a rule for the notes and answers; empty when there is nothing to spell */
export function spellingLine(w: MeetingWords): string {
  const words = unique([...(w.jargon ?? []), ...w.companies, ...w.names])
  return words.length ? `- Spelling: the transcript was typed by speech to text, which mishears names. These are spelled right: ${words.join(', ')}. Wherever the transcript has a word that sounds like one of them, write it as spelled here.` : ''
}

/** edits between two words, a swap of neighbours counting as one */
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)] as number[])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
  }
  return d[a.length][b.length]
}

/**
 * Where the word list is: the Mac's own; on Windows and Linux the same list (Webster's 2nd, public domain, fetched by
 * scripts/native.mjs into resources/dict) next to the app, then a Linux computer's own
 */
export function dictionaryFiles(platform: string, resourcesPath: string | undefined): string[] {
  if (platform === 'darwin') return ['/usr/share/dict/words']
  return [
    ...(resourcesPath ? [join(resourcesPath, 'dict', 'words')] : []),
    join(__dirname, '../../resources/dict/words'),
    ...(platform === 'linux' ? ['/usr/share/dict/words'] : []),
  ]
}
let dictionary: Set<string> | undefined
/** the word list; without one every name counts as a word, so lowercase words are never changed */
function isWord(w: string): boolean {
  if (!dictionary) {
    dictionary = new Set()
    for (const f of dictionaryFiles(process.platform, process.resourcesPath)) {
      try { dictionary = new Set(readFileSync(f, 'utf8').toLowerCase().split(/\r?\n/)); break } catch { /* the next one */ }
    }
  }
  return !dictionary.size || dictionary.has(w.toLowerCase())
}

/** shorter words are too often an everyday word one letter off a name */
const MIN_RESPELL = 5

/**
 * Vietnamese speech to text gets a term's words right and its marks wrong ("Ngôi nhà chung" as "Ngô Nhà Trung"), or
 * runs them together ("Sun Quiz" as "sunquit"). Neither is one letter off one word, so the token pass below misses
 * both. This compares whole phrases with the marks taken off.
 *
 * The thresholds come from measuring the real misses against the real transcript (spec 9a): genuine misses run from
 * 14% to 114% of the term's length and everyday phrases sit at 50% to 75%, so the two ranges overlap. Anything loose
 * enough to catch a phonetic mangling ("MindSendroup" for "MySun Group", 50%) also rewrites "công việc của mình" into
 * "APEC" (50%). So this pass takes only the near misses it can take safely — same first consonant, few edits, long
 * enough term — and leaves the manglings to the notes model, which has the full list and the sentence around it.
 */
const PHRASE_MIN_CHARS = 6

/** a term's comparison key: marks off, spaces out */
const phraseKey = (s: string) => stripDiacritics(s).replace(/\s+/g, '')
/** its syllables, marks off: Vietnamese words are written one syllable to a word */

/** a word with its tone kept apart from the letters, so "hòa" and "hoà" (the mark put on another vowel) are the same word and "đang" and "đẳng" are not */
const toneKey = (w: string): string => {
  const d = w.normalize('NFD')
  return d.replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '') + '|' + (d.match(/[\u0300\u0301\u0303\u0309\u0323]/g) ?? []).join('')
}

/**
 * Terms spelled as the person typed them, put back where the transcript has the same phrase with the marks wrong.
 *
 * Only an exact match once the marks are off, never a near miss. Two attempts at fuzzy matching were measured against
 * the real transcript (spec 9a) and both corrupted it: a plain edit-distance rule rewrote 511 of 594 lines ("xây dựng
 * câu hỏi" → "xây đẳng cấp câu hỏi"), and requiring one syllable to land exactly still rewrote 52 ("tôi đang là" →
 * "tôi đẳng cấp", and whole words swallowed: "đẳng cấp và khác biệt" → "đẳng cấp khác biệt").
 *
 * The reason is the language, not the thresholds: Vietnamese is tonal and writes its tones as marks, so stripping them
 * is stripping the very thing that tells two words apart — "đang" and "đẳng" become one. Anything looser than an exact
 * match merges words the person did not say. Phonetic manglings of foreign names ("MindSendroup" for "MySun Group")
 * are left to the notes model, which reads them with the sentence around them and the full list beside it.
 */
export function respellPhrases(text: string, terms: string[]): string {
  const cands = unique(terms)
    .map((term) => ({ term, key: phraseKey(term), words: term.trim().split(/\s+/).length, spoken: term.trim().toLowerCase().split(/\s+/).map(toneKey) }))
    .filter((c) => c.key.length >= PHRASE_MIN_CHARS && c.words > 1)
    // the longest term first, so "Sun World Hòn Thơm" wins over "Hòn Thơm" where both could match
    .sort((a, b) => b.key.length - a.key.length)
  if (!cands.length) return text
  // one line at a time: a term never spans a line break, and splicing across one would shift the transcript
  return text.split('\n').map((line) => {
    // words at the even positions, the spaces between them at the odd ones
    const parts = line.split(/([ \t]+)/)
    for (const c of cands) {
      // never more words than the term has: a wider window would swallow a word the person said
      for (let span = 1; span <= c.words; span++) {
        for (let i = 0; i + (span - 1) * 2 < parts.length; i += 2) {
          const window = parts.slice(i, i + span * 2 - 1)
          if (window.some((p, k) => k % 2 === 0 && p === '')) continue
          const heard = phraseKey(window.filter((_, k) => k % 2 === 0).join(''))
          if (!heard || heard !== c.key) continue
          // the marks are the tones, and they tell words apart ("đang" is not "đẳng"): a phrase of two words is only
          // fixed in its capitals, and one of four words or more may be heard with another tone
          const said = window.filter((_, k) => k % 2 === 0).map((w) => toneKey(w.toLowerCase()))
          if (said.length !== c.spoken.length || said.filter((w, k) => w !== c.spoken[k]).length > (c.words >= 4 ? 1 : 0)) continue
          if (window.filter((_, k) => k % 2 === 0).join(' ') === c.term) continue
          parts.splice(i, span * 2 - 1, c.term)
        }
      }
    }
    return parts.join('')
  }).join('\n')
}

/**
 * Speech to text can substitute a familiar word for an unfamiliar name:
 * a word one letter off a company or name of the meeting takes its spelling. Capitalised words only, except for a
 * company that is no everyday word, so ordinary phrases are not changed into names.
 */
export function respell(text: string, w: MeetingWords): string {
  const jargon = w.jargon ?? []
  // a term of one word is like a company; the words of a longer one like a person's names
  const terms = jargon.filter((x) => !/\s/.test(x) && x.length >= MIN_RESPELL)
  const people = unique([...w.names, ...jargon.filter((x) => /\s/.test(x))].flatMap((n) => n.split(/\s+/))).filter((x) => x.length >= MIN_RESPELL)
  const companies = unique([...terms, ...w.companies]).filter((x) => x.length >= MIN_RESPELL)
  // the Vietnamese terms are mostly short syllables: with no name or company long enough, the phrases still run
  if (!people.length && !companies.length) return respellPhrases(text, [...jargon, ...w.companies, ...w.names])
  const lowerOk = new Set(companies.filter((c) => !isWord(c)).map((c) => c.toLowerCase()))
  const targets = [...companies, ...people]
  // whole phrases first: a term run together or heard with the wrong marks is no single token off by one
  text = respellPhrases(text, [...jargon, ...w.companies, ...w.names])
  return text.replace(/\p{L}+/gu, (tok) => {
    if (tok.length < MIN_RESPELL - 1) return tok
    const low = tok.toLowerCase()
    const capital = tok[0] !== low[0]
    let best: string | undefined
    for (const t of targets) {
      const tl = t.toLowerCase()
      if (!capital && !lowerOk.has(tl)) continue
      if (tl === low) return keepCapital(t, capital)
      if (!best && Math.abs(tl.length - low.length) <= 1 && distance(low, tl) === 1) best = t
    }
    return best ? keepCapital(best, capital) : tok
  })
}

/** a term the person typed all in lowercase keeps the capital a sentence gave it */
const keepCapital = (t: string, capital: boolean) => (capital && t === t.toLowerCase() ? t[0].toUpperCase() + t.slice(1) : t)
