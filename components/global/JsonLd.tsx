import type { LegalService, WebSite, WithContext } from 'schema-dts'
import { getTranslations } from 'next-intl/server'
import { OG_IMAGE, SITE_URL as BASE_URL } from '@/lib/seo'
import { CONTACT } from '@/data/contact'
import { SERVICES, asLocale } from '@/data/services'

/** The areas the firm has confirmed. The other service pages stay, but are not offered here until it confirms them too. */
const CONFIRMED = ['ip', 'corporate', 'litigation', 'immigration', 'employment', 'tax', 'banking']

/** Structured data for the firm. Only facts the firm has confirmed; nothing here that the pages do not say. */
export default async function JsonLd({ locale: raw }: { locale: string }) {
    const locale = asLocale(raw)
    const t = await getTranslations({ locale, namespace: 'Metadata' })

    const firm: WithContext<LegalService> = {
        '@context': 'https://schema.org',
        '@type': 'LegalService',
        '@id': `${BASE_URL}/#firm`,
        name: 'Dej-Udom & Associates',
        alternateName: 'เดชอุดม แอนด์ แอสโซซิเอทส์',
        description: t('description'),
        url: `${BASE_URL}/${locale}`,
        logo: `${BASE_URL}/dejudom-associates-logo-ink.png`,
        image: OG_IMAGE.url,
        telephone: CONTACT.phone.replace(/ /g, ''),
        email: CONTACT.email,
        foundingDate: '1986',
        founder: { '@type': 'Person', name: 'Dej-Udom Krairit', alternateName: 'เดชอุดม ไกรฤทธิ์', url: `${BASE_URL}/${locale}/about/founder` },
        address: {
            '@type': 'PostalAddress',
            streetAddress: 'Charn Issara Tower I, 2nd Floor, 942/69 Rama IV Road, Suriyawong, Bang Rak',
            addressLocality: 'Bangkok',
            postalCode: '10500',
            addressCountry: 'TH',
        },
        areaServed: { '@type': 'Country', name: 'Thailand' },
        hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Legal services',
            itemListElement: SERVICES.filter(s => CONFIRMED.includes(s.key)).map(s => ({
                '@type': 'Offer' as const,
                itemOffered: { '@type': 'Service' as const, name: s.title[locale], url: `${BASE_URL}/${locale}/expertise/${s.slug}` },
            })),
        },
        sameAs: [CONTACT.linkedin, CONTACT.facebook, CONTACT.instagram],
    }

    const website: WithContext<WebSite> = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Dej-Udom & Associates',
        url: BASE_URL,
        inLanguage: locale === 'cn' ? 'zh-Hans' : locale,
    }

    return (
        <>
            {[firm, website].map((data, i) => (
                <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
            ))}
        </>
    )
}
