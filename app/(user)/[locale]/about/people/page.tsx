import type { Metadata } from 'next'
import { Fragment, type CSSProperties } from 'react'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { connection } from 'next/server'
import ConnectBand from '@/components/global/ConnectBand'
import PeopleDirectory, { type GroupView } from '@/components/people/PeopleDirectory'
import { thumbOf } from '@/data/portraits'
import { PEOPLE_PHOTOS } from '@/components/people/photos'
import { searchKey } from '@/components/people/search'
import s from '@/components/people/people.module.css'
import { FOUNDER, FOUNDER_PORTRAIT } from '@/data/founder'
import { GROUP_ORDER, GROUP_SERVICE, GROUP_TITLES, TIERS, peopleIn, personName, shownTitle, tierLabel, tierOf, tierStep } from '@/data/people'
import { getContent } from '@/lib/content'
import { SERVICES, asLocale } from '@/data/services'
import { Link, getPathname } from '@/i18n/navigation'
import { metadataFor, pageTitle } from '@/lib/seo'

type Props = {
    params: Promise<{ locale: string }>
}

const FOUNDER_SLUG = 'dej-udom-krairit'

const HTML_LANG = { en: 'en', th: 'th', cn: 'zh-Hans' } as const
/** What a visitor may type for a language, besides its name in the three languages of the site. */
const LANGUAGE_WORDS: Record<string, string[]> = {
    Mandarin: ['Chinese', 'จีน', '中文', '汉语', '普通话'],
    English: ['อังกฤษ', '英文'],
    Thai: ['ภาษาไทย', '泰文'],
}
const scriptOf = (name: string) => /[ก-๛]/.test(name) ? 'th' : /[\u4e00-\u9fff]/.test(name) ? 'cn' : 'en'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params
    const t = await getTranslations({ locale, namespace: 'Site.people' })
    return metadataFor(locale, '/about/people', { title: pageTitle(locale, t('meta_title')), description: t('meta_description') })
}

export default async function PeoplePage({ params }: Props) {
    // the directory reads ?dept= and ?q= from the address, so each address is rendered as it is asked for
    const [{ locale: raw }, t, { people: listed, profiles }] = await Promise.all([params, getTranslations('Site'), getContent(), connection()])
    const locale = asLocale(raw)

    const groups: GroupView[] = GROUP_ORDER.map(key => {
        const serviceKey = GROUP_SERVICE[key]
        const service = SERVICES.find(sv => sv.key === serviceKey)
        const enquireHref = serviceKey ? `/contact?service=${serviceKey}#enquire` : '/contact#enquire'
        return {
            key,
            title: GROUP_TITLES[key][locale],
            enquireHref,
            serviceHref: service && `/expertise/${service.slug}`,
            ...(key !== 'executive' && PEOPLE_PHOTOS[key]),
            tiers: TIERS.filter(r => peopleIn(key, listed).some(p => tierOf(p, key) === r)).map(r => ({ key: r, step: tierStep(r), label: tierLabel(r, peopleIn(key, listed).filter(p => tierOf(p, key) === r).length, locale) })),
            people: peopleIn(key, listed).map(p => {
                const name = personName(p, locale)
                const languages = profiles[p.slug]?.languages ?? []
                return {
                    slug: p.slug,
                    name,
                    // a name in another script than the page is marked, so it is read and shaped correctly
                    nameLang: scriptOf(name) === locale ? undefined : HTML_LANG[scriptOf(name)],
                    title: shownTitle(p, locale),
                    rank: tierOf(p, key),
                    elsewhere: p.group !== key || undefined,
                    href: p.href ?? `/about/people/${p.slug}`,
                    keys: [p.name, p.nameTh ?? ''].filter(Boolean).map(searchKey),
                    // the working languages are found by the same field, in any of their names
                    languageKeys: languages.flatMap(l => [l.en, l.th, l.cn, ...(LANGUAGE_WORDS[l.en] ?? [])]).map(searchKey),
                    languages: languages.map(l => l[locale]),
                    founder: p.slug === FOUNDER_SLUG,
                    portrait: p.href ? undefined : thumbOf(p.slug),
                }
            }),
        }
    })

    const title = t('people.title')
    const letters = [...new Intl.Segmenter(locale === 'cn' ? 'zh' : locale, { granularity: 'grapheme' }).segment(title)].map(x => x.segment)

    return (
        <>
            <PeopleDirectory
                groups={groups}
                action={getPathname({ locale, href: '/about/people' })}
                portrait={{ src: FOUNDER_PORTRAIT.src, alt: FOUNDER.name[locale] }}
                photo={
                    <div key="photo" className={s.heroPhoto}>
                        <Image src="/images/v3/city-dusk-wide.jpg" alt="" fill priority quality={60} sizes="(max-aspect-ratio: 1/1) 200vw, 100vw" />
                    </div>
                }
                heading={
                    <Fragment key="heading">
                        <nav aria-label={t('breadcrumb')} className="hero-fade mb-[clamp(4px,1.2svh,24px)] text-[0.875rem] text-white/90">
                            <ol className="flex items-center gap-x-5">
                                <li><Link href="/" className="inline-flex min-h-11 items-center underline decoration-transparent underline-offset-4 hover:text-white hover:decoration-current">{t('service.home')}</Link></li>
                                <li><Link href="/about" className="inline-flex min-h-11 items-center underline decoration-transparent underline-offset-4 hover:text-white hover:decoration-current">{t('nav.about')}</Link></li>
                                <li><span aria-current="page" className="text-white">{title}</span></li>
                            </ol>
                        </nav>
                        <h1 className={s.title}>
                            <span className="sr-only">{title}</span>
                            <span aria-hidden className={s.word}>
                                {letters.map((l, i) => <span key={i} className={s.letter} style={{ '--i': i } as CSSProperties}>{l}</span>)}
                            </span>
                        </h1>
                        <div aria-hidden className="hero-brass mt-[clamp(16px,3svh,36px)] [:lang(th)_&]:mt-[clamp(8px,1.2svh,20px)]" />
                    </Fragment>
                }
            />
            <ConnectBand />
        </>
    )
}
