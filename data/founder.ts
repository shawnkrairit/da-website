import type { LocaleKey } from './practices'
import raw from './generated/founder.json'

type L = Record<LocaleKey, string>

/**
 * The founder's record: stated facts only. No pronouns, ages, birth date, awards or adjectives of praise, and nothing
 * added without the firm's confirmation.
 */
type Founder = {
    name: L
    /** the Thai name and rank, in Thai, for every language */
    nameTh: string
    title: L
    lead: L
    summary: L
    sections: { id: string; title: L; items: { years: L | null; text: L }[] }[]
    timeline: { year: L; text: L }[]
    publicationsIntro: L | null
    publications: { subjectId: string; subject: L; titleTh: string; titleEn: string; titleCn?: string | null; year: L | null; note: L | null }[]
}

export const FOUNDER: Founder = raw

export const FOUNDER_PORTRAIT = { src: '/images/founder/portrait.jpg', width: 1500, height: 2107 }

/** the same portrait without its background: stands on any surface, light or dark (bottom edge cropped straight) */
export const FOUNDER_CUTOUT = { src: '/images/founder/portrait-cutout.webp', width: 1400, height: 1698 }
