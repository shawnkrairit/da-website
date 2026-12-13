import type { LegalService, WebSite, WithContext } from 'schema-dts'
import { getTranslations } from 'next-intl/server'
import { OG_IMAGE, SITE_URL as BASE_URL } from '@/lib/seo'
import { CONTACT, googleProfileHref } from '@/data/contact'
import { HOURS } from '@/data/hours'
import { SERVICES, asLocale } from '@/data/services'
import { TRUST } from '@/data/trust'
import { getMemberships } from '@/lib/memberships'

/** The areas the firm has confirmed. The other service pages stay, but are not offered here until it confirms them too. */
const CONFIRMED = ['ip', 'corporate', 'litigation', 'immigration', 'employment', 'tax', 'banking']

/** Structured data for the firm. Only facts the firm has confirmed; nothing here that the pages do not say. */
export default async function JsonLd({ locale: raw }: { locale: string }) {
    const locale = asLocale(raw)
    const [t, members] = await Promise.all([getTranslations({ locale, namespace: 'Metadata' }), getMemberships()])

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
        // the office hours the contact page gives (data/hours.ts), Bangkok time
        openingHoursSpecification: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: HOURS.days.map(d => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d] as 'Monday'),
            opens: `${String(HOURS.open).padStart(2, '0')}:00`,
            closes: `${String(HOURS.close).padStart(2, '0')}:00`,
        },
        hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Legal services',
            itemListElement: SERVICES.filter(s => CONFIRMED.includes(s.key)).map(s => ({
                '@type': 'Offer' as const,
                itemOffered: { '@type': 'Service' as const, name: s.title[locale], url: `${BASE_URL}/${locale}/expertise/${s.slug}` },
            })),
        },
        // the firm's Google Business Profile is the same business as this site
        hasMap: googleProfileHref,
        sameAs: [CONTACT.linkedin, CONTACT.facebook, CONTACT.instagram, googleProfileHref],
        // the listing the immigration page states; the Board is named, not linked to, as the page does
        ...(TRUST.immigration.listing && {
            hasCredential: {
                '@type': 'EducationalOccupationalCredential',
                name: 'LTR Certified Agency',
                description: TRUST.immigration.listing[locale],
                recognizedBy: { '@type': 'GovernmentOrganization', name: 'Thailand Board of Investment', alternateName: 'BOI' },
            },
        }),
        // the memberships the firm holds itself, as listed on the home page (its people's are on their profiles)
        ...(members.some(m => m.whose === 'firm') && {
            memberOf: members.filter(m => m.whose === 'firm').map(m => ({ '@type': 'Organization' as const, name: m.name.en, alternateName: m.short })),
        }),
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
