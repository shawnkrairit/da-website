import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { SITE_HOST, SITE_URL } from '@/lib/seo'

export default async function robots(): Promise<MetadataRoute.Robots> {
    const host = (await headers()).get('host')?.split(':')[0].toLowerCase()
    if (host !== SITE_HOST) return { rules: { userAgent: '*', disallow: '/' } }
    return {
        rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/dashboard'] },
        sitemap: `${SITE_URL}/sitemap.xml`,
    }
}
