import type { Metadata } from 'next'
import { ArrowRight, ArrowUpRight, Mail } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import Image from 'next/image'
import Breadcrumb from '@/components/global/Breadcrumb'
import Checklist from '@/components/prepare/Checklist'
import s from '@/components/prepare/prepare.module.css'
import { LTR_CHECKLISTS, LTR_GENERAL, LTR_SOURCE, type LtrCategory } from '@/data/checklists/ltr'
import { MAILBOX } from '@/data/mailboxes'
import { SERVICES, asLocale } from '@/data/services'
import { Link } from '@/i18n/navigation'
import { metadataFor, pageTitle } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ for?: string | string[] }> }

const DATE_LOCALE = { en: 'en-GB', th: 'th-TH-u-ca-buddhist', cn: 'zh-CN' } as const

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params
    const t = await getTranslations({ locale, namespace: 'Site.prepare' })
    return metadataFor(locale, '/prepare/ltr-visa', { title: pageTitle(locale, t('title')), description: t('lead') })
}

/** The documents the BOI asks LTR applicants for, by category: a file for each, sent to the LTR mailbox from the page, or the list printed. */
export default async function PrepareLtrPage({ params, searchParams }: Props) {
    const [{ locale: raw }, { for: asked }] = await Promise.all([params, searchParams])
    const locale = asLocale(raw)
    const t = await getTranslations('Site')
    const service = SERVICES.find(x => x.key === 'immigration')!
    const wanted = Array.isArray(asked) ? asked[0] : asked
    const initial = (LTR_CHECKLISTS.find(c => c.key === wanted)?.key ?? 'wgc') as LtrCategory['key']
    const itemsLang = locale === 'en' ? undefined : 'en' as const
    const day = (iso: string) => new Intl.DateTimeFormat(DATE_LOCALE[locale], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))

    return (
        <>
            <section className={s.hero}>
                <div className={s.heroWords}>
                    <Breadcrumb items={[
                        { label: t('service.home'), href: '/' },
                        { label: service.title[locale], href: `/expertise/${service.slug}` },
                        { label: t('prepare.crumb') },
                    ]} />
                    <h1 className={s.title}>{t('prepare.title')}</h1>
                    <p className={s.lead}>{t('prepare.lead')}</p>
                    <div aria-hidden className={s.brass} />
                    <ul className={s.general} lang={itemsLang}>{LTR_GENERAL.map(g => <li key={g}>{g}</li>)}</ul>
                    {itemsLang && <p className={s.english}>{t('prepare.english_only')}</p>}
                </div>
                <div className={s.heroPhoto}>
                    <Image src="/images/v3/suvarnabhumi-concourse.jpg" alt="" fill priority quality={60} sizes="(min-width: 1024px) 40vw, 100vw" />
                </div>
            </section>

            <div className="wrap">
                <Checklist
                    checklist="ltr"
                    mailbox={MAILBOX.ltr}
                    categories={LTR_CHECKLISTS.map(c => ({ key: c.key, name: c.name[locale], groups: c.groups }))}
                    initial={initial}
                    itemsLang={itemsLang}
                    labels={{
                        category: t('prepare.category'),
                        pick: { one: t('prepare.pick_one'), 'one-or-more': t('prepare.pick_more'), all: t('prepare.pick_all') },
                        later: t('prepare.later'),
                        progress: t.raw('prepare.progress') as string,
                        saved: t('prepare.saved'),
                        clear: t('prepare.clear'),
                        print: t('prepare.print'),
                    }}
                    aside={
                        <>
                            <div className={s.next}>
                                <h2>{t('prepare.next_title')}</h2>
                                <ul>
                                    <li><Link href="/prescreen/ltr-visa">{t('prepare.prescreen')}<ArrowRight size={18} strokeWidth={1.5} aria-hidden /></Link></li>
                                    <li><a href={`mailto:${MAILBOX.ltr}`}><Mail size={18} strokeWidth={1.5} aria-hidden />{MAILBOX.ltr}</a></li>
                                </ul>
                            </div>
                            <p className={s.source}>
                                {t('prepare.source', { asOf: day(LTR_SOURCE.asOf), checked: day(LTR_SOURCE.checked) })}{' '}
                                <a href={LTR_SOURCE.url} target="_blank" rel="noopener">{t('prepare.official')}<ArrowUpRight size={14} strokeWidth={1.5} aria-hidden className="ml-0.5 inline" /></a>
                            </p>
                            <p className={s.source}>{t('prepare.not_advice')}</p>
                        </>
                    }
                />
            </div>
        </>
    )
}
