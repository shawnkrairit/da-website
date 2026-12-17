import { routing } from '@/i18n/routing'
import { asLocale } from '@/data/services'
import { buildIndex } from '@/components/search/build-index'

/**
 * /search/{en|th|cn}/index.json: written at build time, then again at most every five minutes, so that with
 * CONTENT_SOURCE=db it lists the back office's people and articles (the build cannot read the database). The dot in
 * the path keeps it out of proxy.ts.
 */
export const revalidate = 300
export const dynamicParams = false

export function generateStaticParams() {
    return routing.locales.map(locale => ({ locale }))
}

export async function GET(_: Request, { params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params
    return Response.json(await buildIndex(asLocale(locale)), { headers: { 'X-Robots-Tag': 'noindex' } })
}
