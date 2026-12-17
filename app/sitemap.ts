import type { MetadataRoute } from 'next'
import { routing } from '@/i18n/routing'
import { allPages } from '@/lib/routes'
import { languagesFor, pageUrl } from '@/lib/seo'

/**
 * Built with the site, then made again at most every five minutes: with CONTENT_SOURCE=db the build cannot read the
 * database, so the first copy lists the files' people and articles, and the next lists the back office's.
 */
export const revalidate = 300

/** Every public page in the three languages, each entry listing its translations. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    return (await allPages()).flatMap(({ path, lastModified }) =>
        routing.locales.map(locale => ({
            url: pageUrl(locale, path),
            lastModified,
            alternates: { languages: languagesFor(path) },
        })),
    )
}
