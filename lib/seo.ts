import type { Metadata } from 'next'
import { routing } from '@/i18n/routing'
import { CONTACT } from '@/data/contact'
import { asLocale } from '@/data/services'

/**
 * Public site URL without a trailing slash, and without www: www.dejudomlaw.com redirects to the bare domain.
 * `||` because the Docker build passes an empty string when the variable is unset.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://dejudomlaw.com').replace('://www.', '://').replace(/\/$/, '')

/**
 * The one address search engines may index. The same build answers on any other address too (the DigitalOcean test
 * address, localhost): there, every response carries X-Robots-Tag noindex (next.config.ts) and robots.txt shuts
 * crawlers out (app/robots.ts), so a test copy never competes with the real site. It goes by the address asked for,
 * not by a setting, so moving the domain needs no rebuild.
 */
export const SITE_HOST = 'dejudomlaw.com'

export const SITE_NAME = 'Dej-Udom & Associates'

/** Share image of every page that has no photo of its own: a 1200x630 crop of the homepage photo. */
export const OG_IMAGE = { url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630 }

type ShareImage = { url: string; width: number; height: number }

const HREFLANG: Record<string, string> = { en: 'en', th: 'th', cn: 'zh-Hans' }
const OG_LOCALE: Record<string, string> = { en: 'en_US', th: 'th_TH', cn: 'zh_CN' }

/** Absolute URL of a page. `path` is the part after the locale: '' for home, '/contact', '/insight/slug'. */
export function pageUrl(locale: string, path: string) {
    return `${SITE_URL}/${locale}${path}`
}

/** hreflang map for a page. x-default is the English version. */
export function languagesFor(path: string) {
    return {
        ...Object.fromEntries(routing.locales.map(l => [HREFLANG[l], pageUrl(l, path)])),
        'x-default': pageUrl(routing.defaultLocale, path),
    }
}

export function alternatesFor(locale: string, path: string) {
    return { canonical: pageUrl(locale, path), languages: languagesFor(path) }
}

type PageText = { title: string; description: string }

/** The firm's name after a page title, in the visitor's language; Chinese readers also see what the firm is. */
export function siteName(locale: string) {
    const l = asLocale(locale)
    const name = (l === 'cn' && CONTACT.firmNameZh) || CONTACT.firmName[l]
    return CONTACT.descriptor[l] ? `${name}（${CONTACT.descriptor[l]}）` : name
}

/** "Page | Firm name" in the visitor's language. A title that already ends in the English name gets the localised one. */
export function pageTitle(locale: string, title: string) {
    const suffix = ` | ${SITE_NAME}`
    return `${title.endsWith(suffix) ? title.slice(0, -suffix.length) : title} | ${siteName(locale)}`
}

/** Next.js replaces openGraph/twitter objects as a whole, so a page that sets a URL must repeat the image and site name. */
export function openGraphFor(locale: string, path: string, { title, description }: PageText, image: ShareImage = OG_IMAGE) {
    return {
        title,
        description,
        url: pageUrl(locale, path),
        siteName: siteName(locale),
        locale: OG_LOCALE[locale] ?? OG_LOCALE.en,
        type: 'website' as const,
        images: [image],
    }
}

export function twitterFor({ title, description }: PageText, image: ShareImage = OG_IMAGE) {
    return {
        card: 'summary_large_image' as const,
        title,
        description,
        images: [image.url],
    }
}

/** Everything a page's generateMetadata needs: title, description, canonical + hreflang, Open Graph and Twitter. */
export function metadataFor(locale: string, path: string, text: PageText, image: ShareImage = OG_IMAGE): Metadata {
    const localised = text.title.endsWith(` | ${SITE_NAME}`) ? { ...text, title: pageTitle(locale, text.title) } : text
    return {
        ...localised,
        alternates: alternatesFor(locale, path),
        openGraph: openGraphFor(locale, path, localised, image),
        twitter: twitterFor(localised, image),
    }
}
