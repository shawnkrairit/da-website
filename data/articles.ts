import type { LocaleKey } from './practices'
import { blockText } from '../lib/article-text'
import live from './live-articles.json'

/**
 * The articles on this site, newest first, in the language they were written in (English). The text is the firm's own,
 * unedited; a part of the published version that is left out is named beside the article.
 * To add one: an entry here is enough. The Insights page, the home page, its authors' pages, the search, the sitemap
 * and lib/routes.ts all read this list.
 */

/** The site's ten topics, as service keys in data/services.ts. */
export type Topic = 'corporate' | 'boi' | 'realestate' | 'banking' | 'immigration' | 'employment' | 'ip' | 'pdpa' | 'tax' | 'litigation'

/** A length of time drawn as a bar; all the bars of one figure share a scale. */
export type Period = { value: string; days: number; what: string; from: string }

export type Block =
    | { p: string }
    /** numbered when the order matters (steps, the numbered items of a decision) */
    | { list: string[]; ordered?: boolean }
    /** a sentence of the article, repeated large */
    | { pull: string }
    | { periods: Period[]; title: string; note?: string }
    /** a heading inside a section */
    | { h: string }
    /** words quoted from a source, such as a law or an announcement; paragraphs apart by an empty line */
    | { quote: string }
    /** a table: its column heads, then its rows */
    | { head: string[]; rows: string[][] }
    /** a bar chart: one bar a line, all to one scale; `unit` follows each number, e.g. "%" */
    | { bars: Bar[]; title: string; unit?: string; note?: string }
    /** a picture added in the back office: its file (lib/insight-images.ts), the words read out for it, a line under it */
    | { picture: string; alt: string; caption?: string }

/** One bar of a chart: what it stands for, and its number. */
export type Bar = { label: string; value: number }


export type Section = { id: string; title: string; blocks: Block[] }

export type Article = {
    slug: string
    /** publication date, ISO */
    date: string
    /** the day it was last published from the back office, ISO, when later than `date`; set when read, never stored */
    updated?: string
    /** the main one first: it gives the service page the article leads to */
    topics: Topic[]
    /** slugs of PEOPLE, in the order the article names them */
    authors: string[]
    /** file name in public/images/v3, and the part of it that must stay in view */
    photo: string
    focus?: string
    /** a second photo, beside what a reader can do next */
    closing: string
    title: string
    standfirst: string
    /** may be empty: an article published without key points shows none */
    takeaways: string[]
    sections: Section[]
    references: string
}

/** Written for this site. */
const WRITTEN: Article[] = [
    {
        // not shown here: "From our practice", "What our clients say" and "How Dej-Udom & Associates can help"
        slug: 'winning-a-thai-arbitration-is-only-half-the-job-how-to-enforce-and-protect-your-award',
        date: '2026-07-24',
        topics: ['litigation'],
        authors: ['wanchai-kijchanpaiboon', 'kittitad-rattanakuha', 'nattapas-kempusit', 'kamol-kongpientam', 'titinun-pholnangen'],
        photo: 'litigation-columns',
        focus: '30% 42%',
        closing: 'architecture-columns',
        title: 'Thai Arbitration Awards: How to Enforce and Protect Them',
        standfirst: 'You have won your arbitration. The tribunal has ruled in your favour and issued the award. The instinct is to treat the dispute as over. In Thailand, it is not. An award is a right, not yet a remedy, and the steps you take in the months that follow decide whether that right turns into money in the bank.',
        takeaways: [
            'An arbitral award is not self-executing in Thailand. If the losing party does not pay, you must apply to a Thai court to enforce it.',
            'The enforcement clock runs for three years from the date the award becomes enforceable. Miss it and a good award can become worthless.',
            'Thai courts treat enforcement as the norm and may refuse only on narrow, defined grounds. A losing party cannot use enforcement to re-argue the merits.',
            'For any contract with a foreign counterparty holding assets in Thailand, an arbitration clause is far more enforceable here than a foreign court judgment.',
        ],
        sections: [
            {
                id: 'right-not-remedy',
                title: 'An award is a right, not a remedy',
                blocks: [
                    { p: 'An arbitral award does not enforce itself. If the losing side simply refuses to pay, you cannot seize assets on the strength of the award alone. You must petition a Thai court to recognise and enforce it. Critically, there is a deadline: the enforcement petition must be filed within three years from the date the award becomes enforceable. A party that sits on a favourable award, or files without the certified Thai translations of the award and the arbitration agreement that the court requires, can watch a winning case lapse on a technicality.' },
                ],
            },
            {
                id: 'enforcement',
                title: 'Enforcement is the norm; refusal is the exception',
                blocks: [
                    { p: 'The Thai courts are supportive of arbitration. On application, a court recognises an award as binding and enforces it. It may refuse only on narrow grounds: where the resisting party proves a specific defect, such as incapacity of a party, lack of proper notice, or an award that goes beyond the scope of what was submitted to arbitration; or where the court itself finds the dispute was not one that could be arbitrated, or that enforcement would be contrary to public order. The losing party cannot reopen the facts or the reasoning. That narrowness is the point of arbitration, and it is why a well-run arbitration produces a durable result.' },
                    { pull: 'The losing party cannot reopen the facts or the reasoning.' },
                ],
            },
            {
                id: 'set-aside',
                title: 'Set-aside is a narrow, fast-closing door',
                blocks: [
                    { p: 'A party unhappy with an award has one route, and it is not an appeal on the merits. Its only recourse is to apply to set the award aside, on the same narrow grounds, and it must do so within ninety days of receiving the award. Two practical consequences follow. First, procedural objections must be raised during the arbitration itself; a party that stays silent and saves them for later usually waives them. Second, the ninety-day window is short, so a party on either side must move quickly and deliberately.' },
                    {
                        title: 'The two time limits',
                        periods: [
                            { value: '90 days', days: 90, what: 'to apply to set the award aside', from: 'from receiving the award' },
                            { value: '3 years', days: 1096, what: 'to file the enforcement petition', from: 'from the date the award becomes enforceable' },
                        ],
                        note: 'Lengths to scale. The two periods start on different dates.',
                    },
                ],
            },
            {
                id: 'cross-border',
                title: 'Why this matters for cross-border deals',
                blocks: [
                    { p: 'This is where the choice of dispute-resolution clause becomes decisive. Thailand has no general regime for enforcing foreign court judgments: a party holding a judgment from a foreign court must, in effect, sue again in Thailand from the beginning. A foreign arbitral award is treated very differently. Because Thailand is a party to the New York Convention, a foreign award can be enforced through the Thai courts. For any contract with a counterparty whose assets sit in Thailand, that difference is a strong reason to choose arbitration over a foreign-court clause at the drafting stage, long before any dispute arises.' },
                ],
            },
            {
                id: 'what-to-do',
                title: 'What to do now',
                blocks: [
                    { p: 'Diarise the three-year enforcement clock the moment an award is issued, and keep certified Thai translations ready so filing is never delayed. Raise every procedural objection during the arbitration, not after. And when you negotiate your next cross-border contract, treat the dispute-resolution clause as a commercial term, not boilerplate: for a counterparty with Thai assets, a well-drafted arbitration clause is often the single most valuable line in the agreement.' },
                ],
            },
        ],
        references: 'Arbitration Act B.E. 2545 (2002), Sections 40, 41, 42, 43 and 44; the New York Convention on the Recognition and Enforcement of Foreign Arbitral Awards, to which Thailand is a party.',
    },
]

/**
 * The articles published on the old dejudomlaw.com, read word for word from its pages on 17 December 2026 by
 * scripts/import-live-articles.py and kept at the same addresses, after a review against the Lawyers Council rules
 * and the firm's style. The record of what was left out or changed, and why, is kept with the firm's internal notes,
 * not in this public code. Those held back for a decision are not on the website: the back office has them as drafts
 * (scripts/content-seed.ts).
 */
export const LIVE_IMPORT = live as unknown as { published: Article[]; held: Article[] }

/** Newest first; where an article was written again for this site, that version. */
export const ARTICLES: Article[] = [...WRITTEN, ...LIVE_IMPORT.published.filter(a => !WRITTEN.some(w => w.slug === a.slug))]
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))

export const articleBySlug = (slug: string, list: Article[] = ARTICLES) => list.find(a => a.slug === slug)

/** The articles a person is named on, newest first. */
export const articlesBy = (person: string, list: Article[] = ARTICLES) => list.filter(a => a.authors.includes(person))

export const articlePath = (a: Article) => `/insight/${a.slug}`

/** The photo's address, and the name under which it travels from a card to the top of the article. */
export const articlePhoto = (a: Article) => `/images/v3/${a.photo}.jpg`
export const closingPhoto = (a: Article) => `/images/v3/${a.closing}.jpg`
export const photoName = (a: Article) => `article-${a.slug}`

/** Minutes to read, at 220 words a minute. */
export function minutesToRead(a: Article) {
    const text = [a.standfirst, ...a.takeaways, ...a.sections.flatMap(s => [s.title, ...s.blocks.filter(b => !('pull' in b)).map(blockText)])]
    return Math.max(1, Math.round(text.join(' ').split(/\s+/).length / 220))
}

// Thai uses the Buddhist calendar, e.g. 24 กรกฎาคม 2569
const DATE_LOCALE: Record<LocaleKey, string> = { en: 'en-GB', th: 'th-TH-u-ca-buddhist', cn: 'zh-CN' }

function format(a: Article, locale: LocaleKey, options: Intl.DateTimeFormatOptions, day = a.date) {
    return new Intl.DateTimeFormat(DATE_LOCALE[locale], { ...options, timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`))
}

/** e.g. 24 July 2026 */
export const articleDate = (a: Article, locale: LocaleKey) => format(a, locale, { day: 'numeric', month: 'long', year: 'numeric' })

/** e.g. 9 December 2026: the last publish, when it came after the article's date */
export const articleUpdated = (a: Article, locale: LocaleKey) => a.updated && format(a, locale, { day: 'numeric', month: 'long', year: 'numeric' }, a.updated)

/** e.g. July, กรกฎาคม, 7月 */
export const articleMonth = (a: Article, locale: LocaleKey) => format(a, locale, { month: locale === 'cn' ? 'numeric' : 'long' })

/** e.g. 24 July */
export const articleDay = (a: Article, locale: LocaleKey) => format(a, locale, { day: 'numeric', month: 'long' })

/** The year as the visitor's calendar counts it: 2026, 2569, 2026年. */
export function articleYear(a: Article, locale: LocaleKey) {
    const year = Number(a.date.slice(0, 4))
    return locale === 'th' ? String(year + 543) : locale === 'cn' ? `${year}年` : String(year)
}

/** Every article is in English; on the other pages its words are marked as such. */
export const wordsLang = (locale: LocaleKey) => (locale === 'en' ? undefined : 'en' as const)
