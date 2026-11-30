import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Apply from '@/components/careers/Apply'
import Departments from '@/components/careers/Departments'
import Opening from '@/components/careers/Opening'
import Vacancies from '@/components/careers/Vacancies'
import ConnectBand from '@/components/global/ConnectBand'
import { metadataFor, pageTitle } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params
    const t = await getTranslations({ locale, namespace: 'Site.careers' })
    return metadataFor(locale, '/careers', { title: pageTitle(locale, t('meta_title')), description: t('meta_desc') })
}

/** Careers: what the firm does, department by department, and an email that writes itself. */
export default function CareersPage() {
    return (
        <>
            <Opening />
            <Departments />
            <Vacancies />
            <Apply />
            <ConnectBand />
        </>
    )
}
