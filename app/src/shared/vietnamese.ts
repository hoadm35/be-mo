/**
 * Vietnamese words carry tone and vowel marks that speech to text often gets wrong while hearing the word itself
 * right ("kỷ luật" as "kỳ lực"). Comparing words with the marks taken off finds those near misses.
 */

/** NFD splits every Vietnamese mark off its letter except the bar through đ, which is its own letter. */
const BARRED_D = /đ/g
const BARRED_D_UPPER = /Đ/g

/** A word with its tone and vowel marks taken off, in lowercase: "Đào Mạnh Hoà" → "dao manh hoa" */
export function stripDiacritics(s: string): string {
  return s
    .replace(BARRED_D, 'd')
    .replace(BARRED_D_UPPER, 'D')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}
