import type { Metadata } from 'next'
import type { Person, WithContext } from 'schema-dts'
import { getTranslations } from 'next-intl/server'
import ConnectBand from '@/components/global/ConnectBand'
import FounderHero from '@/components/founder/FounderHero'
import Record from '@/components/founder/Record'
import Shelf from '@/components/founder/Shelf'
import Summary from '@/components/founder/Summary'
import { FOUNDER } from '@/data/founder'
import { asLocale } from '@/data/services'
import { metadataFor, SITE_NAME, SITE_URL } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale: raw } = await params
    const l = asLocale(raw)
    return metadataFor(raw, '/about/founder', {
        title: `${FOUNDER.name[l]}${l === 'en' ? ', ' : l === 'th' ? ' ' : '，'}${FOUNDER.title[l]} | ${SITE_NAME}`,
        description: FOUNDER.lead[l],
    })
}

export default async function FounderPage({ params }: Props) {
    const { locale: raw } = await params
    const locale = asLocale(raw)
    const t = await getTranslations({ locale: raw, namespace: 'Site.founder' })

    // name, Thai name, title, firm and university only
    const person: WithContext<Person> = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: FOUNDER.name.en,
        alternateName: FOUNDER.nameTh,
        jobTitle: FOUNDER.title[locale],
        worksFor: { '@type': 'LegalService', '@id': `${SITE_URL}/#firm`, name: SITE_NAME },
        alumniOf: { '@type': 'CollegeOrUniversity', name: 'Thammasat University' },
    }

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }} />
            <FounderHero />
            <Summary />
            <Record />
            <Shelf />
            {/* quiet: one plain contact link, nothing beside the record that invites work */}
            <div className="print:hidden"><ConnectBand title={t('write_title')} quiet /></div>
        </>
    )
}
