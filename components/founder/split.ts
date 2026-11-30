/** Words of a text in any of the three languages; Thai and Chinese have no spaces, so the segmenter finds them. */
export function words(text: string, lang: string) {
    return Array.from(new Intl.Segmenter(lang, { granularity: 'word' }).segment(text), s => s.segment)
}

/** Letters, with Thai vowels and tone marks kept on their consonant. */
export function letters(text: string, lang: string) {
    return Array.from(new Intl.Segmenter(lang, { granularity: 'grapheme' }).segment(text), s => s.segment)
}

/** Number of letters that take up room on a line (Thai vowels and tone marks above and below do not). */
export function width(text: string) {
    return text.replace(/[ัิ-ฺ็-๎]/g, '').length
}
