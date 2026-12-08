import { routing } from '@/i18n/routing'
import { asLocale } from '@/data/services'
import { buildIndex } from '@/components/search/build-index'

/** /search/{en|th|cn}/index.json: written at build time. The dot in the path keeps it out of proxy.ts. */
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
    return routing.locales.map(locale => ({ locale }))
}

export async function GET(_: Request, { params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params
    return Response.json(await buildIndex(asLocale(locale)), { headers: { 'X-Robots-Tag': 'noindex' } })
}
