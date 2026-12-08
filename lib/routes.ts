import { articlePath } from '@/data/articles'
import { PRESCREENS } from '@/data/prescreens'
import { SERVICES } from '@/data/services'

/**
 * Every public page, as the part of its address after the language. The sitemap lists these, and proxy.ts answers
 * any other address with the 404 page, so a new page must be added here. People and articles are edited in the
 * back office, so their pages are not in this list: allPages() adds them, and proxy.ts asks lib/content.ts.
 */
export const PAGES: { path: string; lastModified?: Date }[] = [
    { path: '' },
    { path: '/about' },
    { path: '/about/founder' },
    { path: '/about/people' },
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
    { path: '/contact' },
    { path: '/urgent' },
    { path: '/legal' },
    { path: '/privacy-policy' },
    { path: '/terms-of-use' },
]

const KNOWN = new Set(PAGES.map(p => p.path))

/** Every page including each person's and each article's, for the sitemap. */
export async function allPages(): Promise<{ path: string; lastModified?: Date }[]> {
    const { getContent } = await import('./content')
    const { people, articles } = await getContent()
    return [
        ...PAGES,
        ...people.filter(p => !p.href).map(p => ({ path: `/about/people/${p.slug}` })),
        ...articles.map(a => ({ path: articlePath(a), lastModified: new Date(`${a.date}T00:00:00Z`) })),
    ]
}

/** A person's or an article's page: whether it exists is lib/content.ts's to say. */
export const contentPage = (path: string) => {
    const m = /^\/(about\/people|insight)\/([^/]+?)\/*$/.exec(path)
    return m ? { kind: m[1] === 'insight' ? 'insight' as const : 'person' as const, slug: m[2] } : null
}

/** `path` is the part after the language: '' or '/about'. */
export const isPage = (path: string) => KNOWN.has(path.replace(/\/+$/, ''))

/** Where proxy.ts sends every other address ([...rest]/page.tsx shows it). A page, so the 404 arrives as real HTML. */
export const NOT_FOUND_PATH = 'page-not-found'
