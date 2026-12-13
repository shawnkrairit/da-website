import Image from 'next/image'
import { ViewTransition, type CSSProperties } from 'react'
import { getTranslations } from 'next-intl/server'
import Breadcrumb from '@/components/global/Breadcrumb'
import SectionLink from '@/components/global/SectionLink'
import type { LocaleKey } from '@/data/practices'
import type { Prescreen } from '@/data/prescreens'
import type { Service } from '@/data/services'
import { Link } from '@/i18n/navigation'
import { keepNames } from './keep'
import { SERVICE_PHOTOS } from './photos'
import Title from './Title'
import s from './service.module.css'

/** A prescreen's short name inside a sentence: "Company set-up" becomes "company set-up", "LTR visa" stays. */
const inSentence = (name: string) => /^[A-Z][a-z]/.test(name) ? name[0].toLowerCase() + name.slice(1) : name

type Props = { service: Service; locale: LocaleKey; prescreens: Prescreen[]; hrefOf: (p: Prescreen) => string }

/**
 * The service's photograph, its name on a brass line, one line of text and the actions. The foot under the line
 * has one height on every service and in every language, so the line and the name do not move between pages.
 */
export default async function Opening({ service, locale, prescreens, hrefOf }: Props) {
    const t = await getTranslations('Site')
    const { wide, tall } = SERVICE_PHOTOS[service.key]
    const ghost = 'btn inline-flex min-h-12 items-center justify-center rounded-sm border border-white/60 px-6 py-2 text-center font-medium leading-snug text-white hover:border-white hover:bg-white/10'

    return (
        <section className={`on-photo ${s.opening}`}>
            {/* the photo of this service's group, on the homepage and on /expertise, becomes this one */}
            <ViewTransition name={`group-${service.group}`} share="photo" default="none">
                <div className={s.photo} style={{ '--wide': wide, '--tall': tall } as CSSProperties}>
                    <Image src={`/images/${service.image}.jpg`} alt="" fill priority quality={60} sizes="(max-aspect-ratio: 1/1) 200vw, 100vw" />
                </div>
            </ViewTransition>
            <div className={s.ground}><div className="wrap">
                <div className={`hero-fade ${s.crumbs}`} style={{ '--step': -4 } as CSSProperties}>
                    <Breadcrumb items={[
                        { label: t('service.home'), href: '/' },
                        { label: t('service.expertise'), href: '/expertise' },
                        { label: service.title[locale] },
                    ]} />
                </div>
                <h1 className={s.name}><Title service={service} locale={locale} rise /></h1>
                <div aria-hidden className="hero-brass" />
                <div className={`hero-fade ${s.foot}`} style={{ '--step': -1 } as CSSProperties}>
                    <p className={s.line}>{keepNames(service.line[locale])}</p>
                    <div className={s.actions}>
                        <SectionLink path={`/expertise/${service.slug}`} id="enquire" className="btn inline-flex min-h-12 items-center justify-center rounded-sm bg-white px-6 font-medium text-brand hover:bg-tint">
                            {t('service.discuss')}
                        </SectionLink>
                        {prescreens.length > 1 && <a href="#prescreen" className={ghost}>{t('prescreen.cta_choose')}</a>}
                        {prescreens.length === 1 && (
                            <Link href={hrefOf(prescreens[0])} className={ghost}>
                                <span className="sm:hidden">{t('prescreen.cta_button')}</span>
                                <span className="max-sm:hidden">{t('prescreen.cta_start_named', { name: inSentence(prescreens[0].short[locale]) })}</span>
                            </Link>
                        )}
                    </div>
                </div>
            </div></div>
        </section>
    )
}
