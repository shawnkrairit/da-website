import type { Metadata } from 'next'
import { ArrowRight, ArrowUpRight, Mail } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Breadcrumb from '@/components/global/Breadcrumb'
import Checklist from '@/components/prepare/Checklist'
import s from '@/components/prepare/prepare.module.css'
import { itemsLangOf, localise } from '@/data/checklists/bilingual'
import { BI_CHECKLISTS, CHECKLISTS, PREPARE_PAGES } from '@/data/checklists'
import { PRESCREENS } from '@/data/prescreens'
import { SERVICES, asLocale } from '@/data/services'
import { Link } from '@/i18n/navigation'
import { metadataFor, pageTitle } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<{ for?: string | string[] }> }

const DATE_LOCALE = { en: 'en-GB', th: 'th-TH-u-ca-buddhist', cn: 'zh-CN' } as const
/** the LTR page has a route of its own */
const pages = PREPARE_PAGES.filter(p => p.slug !== 'ltr-visa')
const pageOf = (slug: string) => pages.find(p => p.slug === slug)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, slug } = await params
    const page = pageOf(slug)
    if (!page) return {}
    const t = await getTranslations({ locale, namespace: 'Site.prepare' })
    // a shorter description for search results where the page has one; otherwise the lead
    const description = t.has(`${page.msg}_description`) ? t(`${page.msg}_description`) : t(`${page.msg}_lead`)
    return metadataFor(locale, `/prepare/${slug}`, { title: pageTitle(locale, t(`${page.msg}_title`)), description })
}

/** The documents a Thai authority asks for, from its own lists: a file for each, sent to the department from the page, or printed. */
export default async function PreparePage({ params, searchParams }: Props) {
    const [{ locale: raw, slug }, { for: asked }] = await Promise.all([params, searchParams])
    const page = pageOf(slug)
    const list = page && BI_CHECKLISTS[page.checklist]
    if (!page || !list) notFound()
    const locale = asLocale(raw)
    const t = await getTranslations('Site')
    const service = SERVICES.find(x => x.key === page.service)!
    const prescreen = PRESCREENS.find(p => p.slug === page.prescreen)
    const lang = itemsLangOf(locale)
    // the Chinese page shows the English text
    const itemsLang = locale === 'cn' ? 'en' as const : undefined
    const wanted = Array.isArray(asked) ? asked[0] : asked
    const initial = list.categories.find(c => c.key === wanted)?.key ?? list.categories[0].key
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
                    <h1 className={s.title}>{t(`prepare.${page.msg}_title`)}</h1>
                    <p className={s.lead}>{t(`prepare.${page.msg}_lead`)}</p>
                    <div aria-hidden className={s.brass} />
                    <ul className={s.general} lang={itemsLang}>{list.general.map(g => <li key={g.en}>{g[lang]}</li>)}</ul>
                    {itemsLang && <p className={s.english}>{t('prepare.english_items')}</p>}
                </div>
                <div className={s.heroPhoto}>
                    <Image src={page.image} alt="" fill priority quality={60} sizes="(min-width: 1024px) 40vw, 100vw" />
                </div>
            </section>

            <div className="wrap">
                <Checklist
                    checklist={page.checklist}
                    mailbox={CHECKLISTS[page.checklist].mailbox}
                    categories={list.categories.map(c => ({ key: c.key, name: c.name[locale], groups: localise(c.groups, lang) }))}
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
                                <h2>{t('prepare.next_generic')}</h2>
                                <ul>
                                    {prescreen && <li><Link href={`/prescreen/${prescreen.slug}`}>{prescreen.title[locale]}<ArrowRight size={18} strokeWidth={1.5} aria-hidden /></Link></li>}
                                    <li><a href={`mailto:${CHECKLISTS[page.checklist].mailbox}`}><Mail size={18} strokeWidth={1.5} aria-hidden />{CHECKLISTS[page.checklist].mailbox}</a></li>
                                </ul>
                            </div>
                            <p className={s.source}>
                                {t(`prepare.${page.msg}_source`, { asOf: day(list.source.asOf), checked: day(list.source.checked) })}{' '}
                                <a href={list.source.url} target="_blank" rel="noopener">{t('prepare.official_generic')}<ArrowUpRight size={14} strokeWidth={1.5} aria-hidden className="ml-0.5 inline" /></a>
                            </p>
                            <p className={s.source}>{t('prepare.not_advice')}</p>
                        </>
                    }
                />
            </div>
        </>
    )
}
