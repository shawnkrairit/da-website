import { PRESCREENS } from '@/data/prescreens'
import { GROUPS, servicesInGroup } from '@/data/services'
import { asLocale } from '@/lib/locale'

/** What the header and the search need to know about the services, in one language and nothing more. */
export type SiteMenu = {
    groups: { key: string; title: string; services: { key: string; slug: string; title: string }[] }[]
    online: { key: string; slug: string; short: string }[]
}

/** Built on the server, so the long service texts and the prescreen rules stay out of every page's script. */
export function siteMenu(raw: string): SiteMenu {
    const locale = asLocale(raw)
    return {
        groups: GROUPS.map(g => ({
            key: g.key,
            title: g.title[locale],
            services: servicesInGroup(g.key).map(s => ({ key: s.key, slug: s.slug, title: s.title[locale] })),
        })),
        online: PRESCREENS.map(p => ({ key: p.key, slug: p.slug, short: p.short[locale] })),
    }
}
