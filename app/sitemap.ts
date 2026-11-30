import type { MetadataRoute } from 'next'
import { routing } from '@/i18n/routing'
import { PAGES } from '@/lib/routes'
import { languagesFor, pageUrl } from '@/lib/seo'

/** Every public page in the three languages, each entry listing its translations. */
export default function sitemap(): MetadataRoute.Sitemap {
    return PAGES.flatMap(({ path, lastModified }) =>
        routing.locales.map(locale => ({
            url: pageUrl(locale, path),
            lastModified,
            alternates: { languages: languagesFor(path) },
        })),
    )
}
