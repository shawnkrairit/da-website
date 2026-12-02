import type { LocaleKey } from '../practices'
import type { CheckGroup } from './ltr'

/**
 * Checklists taken from Thai official sources: written in English and Thai. The Thai page shows the Thai, close to
 * the official wording; the English and Chinese pages show the English (the Chinese page says so).
 */
export type Bi = { en: string; th: string }
export type BiItem = {
    id: string
    title: Bi
    details?: { en: string[]; th: string[] }
    /** information to write in the enquiry, not a document to upload */
    info?: true
    /** where it comes from, for whoever checks or updates it; never shown */
    src: string
}
export type BiGroup = { id: string; title: Bi; pick?: CheckGroup['pick']; note?: Bi; items: BiItem[] }
export type BiCategory = { key: string; name: Record<LocaleKey, string>; groups: BiGroup[] }
export type BiChecklist = {
    key: string
    /** for the firm's email */
    title: string
    source: { url: string; asOf: string; checked: string }
    general: Bi[]
    categories: BiCategory[]
}

export const itemsLangOf = (locale: LocaleKey): 'en' | 'th' => (locale === 'th' ? 'th' : 'en')

export const localise = (groups: BiGroup[], lang: 'en' | 'th'): CheckGroup[] =>
    groups.map(g => ({
        id: g.id,
        title: g.title[lang],
        pick: g.pick,
        note: g.note?.[lang],
        items: g.items.map(i => ({ id: i.id, title: i.title[lang], details: i.details?.[lang], info: i.info })),
    }))
