import type { LocaleKey } from '@/data/practices'

export type ResultType = 'service' | 'prescreen' | 'question' | 'article' | 'page'

export type SearchRecord = {
    type: ResultType
    href: string
    title: string
    /** shown beside the title, and searched */
    note?: string
    /** searched only */
    text?: string
    /** other words for it, in any language: searched only */
    alias?: string[]
    /** an article a lawyer is still checking: listed last and tagged */
    review?: true
    /** the title's own language, when it is not the page's */
    lang?: 'en'
}

/** The order results are shown in. */
export const TYPES: ResultType[] = ['service', 'prescreen', 'question', 'article', 'page']

type Token = {
    s: string
    /** a Latin word matches from the start of a word; Thai and Chinese match anywhere */
    word: boolean
    /** tried when the word itself is not there: "register" also finds "registration" */
    stem?: string
}
type Entry = { record: SearchRecord; title: string; alias: string; text: string }

/** Lower case, width and accents ignored, hyphens read as spaces, invisible characters dropped. `at` maps each folded character back to the original. */
function fold(raw: string) {
    let s = ''
    const at: number[] = []
    let i = 0
    for (const ch of raw) {
        const f = ch.normalize('NFKD').toLowerCase()
            .replace(/[\u0300-\u036f\u00ad\u200b-\u200d\u2060\ufeff]/g, '')
            .replace(/[-\u2010-\u2015]/g, ' ')
            .replace(/[\u2018\u2019]/g, "'")
        for (let k = 0; k < f.length; k++) at.push(i)
        s += f
        i += ch.length
    }
    return { s, at }
}

const LATIN = /^[\x20-\x7e]+$/
const LETTER = /[a-z0-9]/

function next(hay: string, s: string, word: boolean, from = 0): number {
    for (let i = hay.indexOf(s, from); i >= 0; i = hay.indexOf(s, i + 1)) {
        if (!word || i === 0 || !LETTER.test(hay[i - 1])) return i
    }
    return -1
}

// words that say nothing about the topic; ignored unless the visitor typed nothing else
const STOP = new Set((
    "a about an and are at by can do does for from get have help how i if in is it law lawyer lawyers legal me my need of on or our please the to us want we what when where which who will with you your bangkok thai thailand " +
    'ไทย ประเทศไทย ใน ที่ การ ขอ ทำ ต้อง อยาก ต้องการ อย่างไร ยังไง ไหม หรือ และ ของ โดน ถูก ผม ฉัน เรา ช่วย ' +
    '泰国 在 的 和 或 吗 我 想 要 需要 可以 如何 怎么 怎样 什么 办理 律师'
).split(' '))

const drop = (words: string[]) => {
    const kept = words.filter(w => !STOP.has(w))
    return kept.length ? kept : words
}

function stemOf(s: string) {
    if (!/^[a-z]{4,}$/.test(s)) return undefined
    if (s.length >= 7) return s.slice(0, Math.max(6, s.length - 3))
    return /[^s]s$/.test(s) ? s.slice(0, /(x|ch|sh)es$/.test(s) ? -2 : -1) : undefined
}

const toTokens = (words: string[]): Token[] => [...new Set(words)].map(s => ({ s, word: LATIN.test(s), stem: stemOf(s) }))

/** Thai and Chinese are written without spaces: split a phrase into words with the browser's own dictionary. */
function segment(words: string[], locale: LocaleKey) {
    if (!('Segmenter' in Intl)) return words
    return words.flatMap(w => {
        if (LATIN.test(w)) return [w]
        const seg = new Intl.Segmenter(/\p{Script=Thai}/u.test(w) ? 'th' : locale === 'cn' ? 'zh' : locale, { granularity: 'word' })
        return [...seg.segment(w)].filter(x => x.isWordLike).map(x => x.segment)
    })
}

/** Two characters, or one in Chinese. */
export function longEnough(query: string) {
    const s = fold(query).s.replace(/\s/g, '')
    return s.length >= 2 || /\p{Script=Han}/u.test(s)
}

export function prepare(records: SearchRecord[]): Entry[] {
    return records.map(record => ({
        record,
        title: fold(record.title).s,
        alias: fold((record.alias ?? []).join(' | ')).s,
        text: fold([record.note, record.text].filter(Boolean).join(' | ')).s,
    }))
}

/** A title counts most, then an alias, then the text. */
function points(e: Entry, s: string, word: boolean) {
    const at = next(e.title, s, word)
    if (at >= 0) return at === 0 ? 5.5 : 5
    return next(e.alias, s, word) >= 0 ? 4 : next(e.text, s, word) >= 0 ? 2 : 0
}

/** Every word must be found, or the record is left out. */
function score(e: Entry, tokens: Token[]) {
    let total = 0
    for (const t of tokens) {
        const p = points(e, t.s, t.word) || (t.stem ? points(e, t.stem, true) * 0.7 : 0)
        if (!p) return 0
        total += p
    }
    return total
}

export type Found = { total: number; tokens: Token[]; groups: { type: ResultType; records: SearchRecord[] }[] }

export function search(entries: Entry[], query: string, locale: LocaleKey): Found {
    const words = fold(query).s.split(/[\s,;?？，。、"“”]+/).filter(Boolean)
    const run = (tokens: Token[]): Found => {
        const hits = (tokens.length ? entries : [])
            .map(e => ({ record: e.record, points: score(e, tokens) }))
            .filter(h => h.points > 0)
            .sort((a, b) => Number(a.record.review ?? false) - Number(b.record.review ?? false) || b.points - a.points)
        const groups = TYPES
            .map(type => ({ type, records: hits.filter(h => h.record.type === type).map(h => h.record) }))
            .filter(g => g.records.length)
        return { total: hits.length, tokens, groups }
    }
    const direct = run(toTokens(drop(words)))
    if (direct.total || words.every(w => LATIN.test(w))) return direct
    const split = run(toTokens(drop(segment(words, locale))))
    return split.total ? split : direct
}

/** The parts of a visible text that matched, as [start, end] pairs. */
export function marks(text: string, tokens: Token[]): [number, number][] {
    const { s, at } = fold(text)
    const hit = new Set<number>()
    for (const t of tokens) {
        const w = t.stem && next(s, t.s, t.word) < 0 ? t.stem : t.s
        for (let i = next(s, w, t.word); i >= 0; i = next(s, w, t.word, i + w.length)) {
            for (let k = i; k < i + w.length; k++) hit.add(at[k])
        }
    }
    const out: [number, number][] = []
    let i = 0
    let start = -1
    for (const ch of text) {
        // a Thai vowel or tone mark stays with the letter it sits on
        const on = hit.has(i) || (start >= 0 && /^[\p{M}\u0e33\u2060]$/u.test(ch))
        if (on && start < 0) start = i
        if (!on && start >= 0) { out.push([start, i]); start = -1 }
        i += ch.length
    }
    if (start >= 0) out.push([start, text.length])
    // words side by side read as one mark
    return out.reduce<[number, number][]>((all, [from, to]) => {
        const last = all[all.length - 1]
        if (last && fold(text.slice(last[1], from)).s === ' ') last[1] = to
        else all.push([from, to])
        return all
    }, [])
}
