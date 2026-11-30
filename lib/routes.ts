import { ARTICLES, publishedDate } from '@/data/insights'
import { PRESCREENS } from '@/data/prescreens'
import { PEOPLE } from '@/data/people'
import { SERVICES } from '@/data/services'

/**
 * Every public page, as the part of its address after the language. The sitemap lists these, and proxy.ts answers
 * any other address with the 404 page, so a new page must be added here. A draft article has no page.
 */
export const PAGES: { path: string; lastModified?: Date }[] = [
    { path: '' },
    { path: '/about' },
    { path: '/about/founder' },
    { path: '/about/people' },
    ...PEOPLE.filter(p => !p.href).map(p => ({ path: `/about/people/${p.slug}` })),
    { path: '/careers' },
    { path: '/start' },
    { path: '/expertise' },
    ...SERVICES.map(s => ({ path: `/expertise/${s.slug}` })),
    ...PRESCREENS.map(p => ({ path: `/prescreen/${p.slug}` })),
    { path: '/insight' },
    ...ARTICLES.map(a => ({ path: `/insight/${a.slug}`, lastModified: publishedDate(a) ?? undefined })),
    { path: '/contact' },
    { path: '/legal' },
    { path: '/privacy-policy' },
    { path: '/terms-of-use' },
]

const KNOWN = new Set(PAGES.map(p => p.path))

/** `path` is the part after the language: '' or '/about'. */
export const isPage = (path: string) => KNOWN.has(path.replace(/\/+$/, ''))

/** Where proxy.ts sends every other address ([...rest]/page.tsx shows it). A page, so the 404 arrives as real HTML. */
export const NOT_FOUND_PATH = 'page-not-found'
