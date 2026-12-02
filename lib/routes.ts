import { ARTICLES, articlePath } from '@/data/articles'
import { PRESCREENS } from '@/data/prescreens'
import { PEOPLE } from '@/data/people'
import { SERVICES } from '@/data/services'

/**
 * Every public page, as the part of its address after the language. The sitemap lists these, and proxy.ts answers
 * any other address with the 404 page, so a new page must be added here.
 */
export const PAGES: { path: string; lastModified?: Date }[] = [
    { path: '' },
    { path: '/about' },
    { path: '/about/founder' },
    { path: '/about/people' },
    ...PEOPLE.filter(p => !p.href).map(p => ({ path: `/about/people/${p.slug}` })),
    { path: '/careers' },
    { path: '/start' },
    { path: '/prepare/ltr-visa' },
    { path: '/prepare/work-permit' },
    { path: '/prepare/company-set-up' },
    { path: '/prepare/trademark-registration' },
    { path: '/expertise' },
    ...SERVICES.map(s => ({ path: `/expertise/${s.slug}` })),
    ...PRESCREENS.map(p => ({ path: `/prescreen/${p.slug}` })),
    { path: '/insight' },
    ...ARTICLES.map(a => ({ path: articlePath(a), lastModified: new Date(`${a.date}T00:00:00Z`) })),
    { path: '/contact' },
    { path: '/urgent' },
    { path: '/legal' },
    { path: '/privacy-policy' },
    { path: '/terms-of-use' },
]

const KNOWN = new Set(PAGES.map(p => p.path))

/** `path` is the part after the language: '' or '/about'. */
export const isPage = (path: string) => KNOWN.has(path.replace(/\/+$/, ''))

/** Where proxy.ts sends every other address ([...rest]/page.tsx shows it). A page, so the 404 arrives as real HTML. */
export const NOT_FOUND_PATH = 'page-not-found'
