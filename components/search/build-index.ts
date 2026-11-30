import { ARTICLES, categoryLabel, publishedLabel, summaryFor } from '@/data/insights'
import { LIVE_ARTICLES, liveDate, liveTitle, liveUrl } from '@/data/live-insights'
import { GROUP_ORDER, GROUP_TITLES, peopleIn, personName, shownTitle } from '@/data/people'
import { LIBRARY_NAME, LIBRARY_NOTE, LIBRARY_TERMS, LIBRARY_URL } from '@/data/library'
import { PRESCREENS } from '@/data/prescreens'
import { SECTORS } from '@/data/sectors'
import { GROUPS, SERVICES, servicesInGroup } from '@/data/services'
import type { LocaleKey } from '@/data/practices'
import { PAGES, PRESCREEN_TERMS, SECTOR_TERMS, SERVICE_TERMS, TITLE_WORDS } from '@/data/search-terms'
import type { SearchRecord } from './match'

const LOCALES: LocaleKey[] = ['en', 'th', 'cn']

/** What an English title is also called (TITLE_WORDS). */
const wordsFor = (title: string) => TITLE_WORDS.flatMap(([word, words]) => (new RegExp(`\\b${word}`, 'i').test(title) ? words : []))

/**
 * Everything the search can find, in one language. Titles of the other two languages go in as
 * aliases, so "trademark" works on the Thai page. Questions are indexed without their answers.
 */
export function buildIndex(locale: LocaleKey): SearchRecord[] {
    const others = LOCALES.filter(l => l !== locale)
    const services = GROUPS.flatMap(g => servicesInGroup(g.key))
    const detail = services.flatMap(s => {
        const href = `/expertise/${s.slug}`
        const note = s.title[locale]
        return {
            subs: s.detail[locale].services.map((x, i): SearchRecord => ({
                type: 'service', href: `${href}#handles`, title: x.name, note,
                alias: [...others.map(l => s.detail[l].services[i]?.name).filter(Boolean), ...wordsFor(s.detail.en.services[i]?.name ?? '')],
            })),
            questions: s.detail[locale].faqs.map((f, i): SearchRecord => ({
                type: 'question', href: `${href}#faq-${i}`, title: f.q, note,
                alias: others.map(l => s.detail[l].faqs[i]?.q).filter(Boolean),
            })),
        }
    })

    return [
        ...services.map((s): SearchRecord => ({
            type: 'service', href: `/expertise/${s.slug}`, title: s.title[locale], note: s.line[locale], text: s.summary[locale],
            alias: [...others.map(l => s.title[l]), ...(SERVICE_TERMS[s.key] ?? [])],
        })),
        ...SECTORS.map((s): SearchRecord => ({
            type: 'service', href: `/expertise#sector-${s.key}`, title: s.content[locale].name, note: s.content[locale].detail,
            alias: [...others.flatMap(l => [s.content[l].name, s.content[l].detail]), ...(SECTOR_TERMS[s.key] ?? [])],
        })),
        ...detail.flatMap(d => d.subs),
        ...PRESCREENS.map((p): SearchRecord => ({
            type: 'prescreen', href: `/prescreen/${p.slug}`, title: p.short[locale],
            note: SERVICES.find(s => s.key === p.service)?.title[locale],
            text: p.title[locale],
            alias: [...others.map(l => p.short[l]), ...(PRESCREEN_TERMS[p.slug] ?? [])],
        })),
        ...detail.flatMap(d => d.questions),
        // published articles open on the firm's live site; a topic's name in any language finds its articles
        ...LIVE_ARTICLES.map((a): SearchRecord => ({
            type: 'article', href: liveUrl(a, locale), title: liveTitle(a, locale).text, note: liveDate(a, locale),
            text: a.topics.flatMap(k => Object.values(SERVICES.find(s => s.key === k)?.title ?? {})).join(' '),
            alias: wordsFor(a.title),
            lang: liveTitle(a, locale).lang,
        })),
        // drafts stay out until one is approved; they are in English only
        ...ARTICLES.map((a): SearchRecord => ({
            type: 'article', href: `/insight/${a.slug}`, title: a.title, note: publishedLabel(a, locale),
            text: [categoryLabel(a.category, locale), summaryFor(a, locale) ?? a.subtitle].join(' '),
            alias: LOCALES.map(l => summaryFor(a, l)).filter(x => x !== undefined),
            review: a.underReview || undefined,
            lang: 'en',
        })),
        ...PAGES.map((p): SearchRecord => ({
            type: 'page', href: p.href, title: p.title[locale],
            alias: [...others.map(l => p.title[l]), ...p.terms],
        })),
        { type: 'page', href: LIBRARY_URL, title: LIBRARY_NAME, note: LIBRARY_NOTE[locale], alias: LIBRARY_TERMS, lang: locale === 'en' ? undefined : 'en' },
        // the people the People page lists, each at their own page: the name, the title and the department
        ...GROUP_ORDER.flatMap(g => peopleIn(g).map((p): SearchRecord => {
            const title = personName(p, locale)
            return {
                type: 'page', href: p.href ?? `/about/people/${p.slug}`, title, note: [shownTitle(p, locale), GROUP_TITLES[g][locale]].filter(Boolean).join(locale === 'cn' ? '，' : locale === 'th' ? ' ' : ', '),
                // with and without the hyphen: "dejudom" finds Dej-Udom
                alias: [...new Set([...LOCALES.map(l => personName(p, l)), p.name.replace(/-/g, '')])].filter(n => n !== title),
                lang: locale !== 'en' && title === p.name ? 'en' : undefined,
            }
        })),
    ]
}
