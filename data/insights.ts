import articles from './generated/insights.json'
import type { LocaleKey } from './practices'

/**
 * Drafts. They are listed nowhere and have no page until `listed` is true.
 * The articles the firm has published are in data/live-insights.ts.
 */
export type Article = {
    slug: string
    image: string
    category: string
    title: string
    subtitle: string
    meta: string[]
    brief: string
    body: string
    /** key of the matching service in data/services.ts */
    service?: string
    /** slug of that service's page */
    serviceSlug?: string
    /** slug of the prescreen a reader can start, in data/prescreens.ts */
    prescreenSlug?: string
    /** kept for the search index, which tags such records; no draft is listed, so none uses it */
    underReview?: boolean
    /** false: never in a list, the search, the sitemap or a related link */
    listed: boolean
}

// what a reader can do next after each draft
const LINKS: Record<string, Pick<Article, 'service' | 'serviceSlug' | 'prescreenSlug'>> = {
    'ltr-visa-guide-2026': { service: 'immigration', serviceSlug: 'immigration-and-work-permits', prescreenSlug: 'ltr-visa' },
    'boi-investment-2026': { service: 'boi', serviceSlug: 'boi-investment-promotion', prescreenSlug: 'company-set-up' },
    'madrid-protocol-thailand': { service: 'ip', serviceSlug: 'intellectual-property', prescreenSlug: 'trademark-registration' },
}

export const DRAFTS: Article[] = articles.map(a => ({ ...a, ...LINKS[a.slug], listed: false }))

/** What lists, the search index and the sitemap may show from this file: nothing, until a draft is listed. */
export const ARTICLES: Article[] = DRAFTS.filter(a => a.listed)

export function draftBySlug(slug: string) {
    return DRAFTS.find(a => a.slug === slug)
}

/** The date in the article's metadata, e.g. "12 March 2026". */
export function publishedOn(a: Article) {
    return a.meta.find(m => /^\d{1,2} [A-Z][a-z]+ \d{4}$/.test(m)) ?? ''
}

/** The publication date as a UTC day, so the server and every visitor format the same date. */
export function publishedDate(a: Article): Date | null {
    const d = new Date(`${publishedOn(a)} UTC`)
    return Number.isNaN(d.getTime()) ? null : d
}

// Thai uses the Buddhist calendar, e.g. 12 มีนาคม 2569
const DATE_LOCALE: Record<LocaleKey, string> = { en: 'en-GB', th: 'th-TH-u-ca-buddhist', cn: 'zh-CN' }

/** The publication date written in the visitor's language. */
export function publishedLabel(a: Article, locale: LocaleKey) {
    const d = publishedDate(a)
    if (!d) return publishedOn(a)
    return new Intl.DateTimeFormat(DATE_LOCALE[locale], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d)
}

// keyed by the article's own category
const CATEGORY: Record<string, Record<LocaleKey, string>> = {
    'Immigration': { en: 'Immigration', th: 'การตรวจคนเข้าเมือง', cn: '移民' },
    'Corporate': { en: 'Corporate', th: 'กฎหมายบริษัท', cn: '公司法' },
    'Intellectual Property': { en: 'Intellectual Property', th: 'ทรัพย์สินทางปัญญา', cn: '知识产权' },
}

export function categoryLabel(category: string, locale: LocaleKey) {
    return CATEGORY[category]?.[locale] ?? category
}

// what each English article is about, for Thai and Chinese readers (topic only, no legal content)
const SUMMARY: Record<string, Record<Exclude<LocaleKey, 'en'>, string>> = {
    'ltr-visa-guide-2026': {
        th: 'ภาพรวมวีซ่าพำนักระยะยาว (LTR) ของไทย ครอบคลุมกลุ่มผู้สมัคร ขั้นตอนการยื่นคำขอ และประเด็นด้านภาษี',
        cn: '介绍泰国长期居留（LTR）签证的申请人类别、申请流程及相关税务事项。',
    },
    'boi-investment-2026': {
        th: 'ภาพรวมกรอบการส่งเสริมการลงทุนของ BOI ครอบคลุมประเภทกิจการ สิทธิประโยชน์ และขั้นตอนการยื่นคำขอ',
        cn: '概述泰国投资促进委员会（BOI）的投资促进框架，包括相关业务类别、优惠措施及申请流程。',
    },
    'madrid-protocol-thailand': {
        th: 'แนวทางการขอรับความคุ้มครองเครื่องหมายการค้าในประเทศไทยผ่านพิธีสารมาดริด และการตรวจสอบของกรมทรัพย์สินทางปัญญา',
        cn: '介绍如何通过马德里议定书在泰国申请商标保护，以及泰国知识产权厅的审查程序。',
    },
}

/** A one-sentence summary in the visitor's language; undefined in English, where the article's own subtitle is used. */
export function summaryFor(a: Article, locale: LocaleKey): string | undefined {
    return locale === 'en' ? undefined : SUMMARY[a.slug]?.[locale]
}
