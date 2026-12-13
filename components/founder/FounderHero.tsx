import type { CSSProperties } from 'react'
import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import Breadcrumb from '@/components/global/Breadcrumb'
import { FOUNDER, FOUNDER_CUTOUT } from '@/data/founder'
import { asLocale } from '@/data/services'
import { letters } from './split'
import s from './founder.module.css'

/** The academic title as each language writes it: set small, so the name itself carries the page. */
const RANK = { en: 'Prof.', th: 'ศาสตราจารย์พิเศษ', cn: '教授' }

/** Cropped to head and shoulders: the figure is as wide as the picture here, so no edge of it is cut upright. */
const CROP = 955
const crop = { '--crop': `${FOUNDER_CUTOUT.width} / ${CROP}` } as CSSProperties

/** The portrait stands on the lower edge of the section; the name, at the hero size of the other landing pages, stands beside it and drifts as the page scrolls. */
export default async function FounderHero() {
    const [t, raw] = await Promise.all([getTranslations('Site'), getLocale()])
    const locale = asLocale(raw)
    const name = FOUNDER.name[locale].replace(RANK[locale], '').trim().split(/\s+/)
    const second = locale === 'th' ? FOUNDER.name.en : FOUNDER.nameTh
    let i = 0

    return (
        <section className={s.hero} style={crop}>
            <div aria-hidden className={s.panel} />
            <div className={s.crumb}>
                <div className="wrap"><Breadcrumb items={[{ label: t('nav.about'), href: '/about' }, { label: t('nav.founder') }]} /></div>
            </div>

            <div className={s.figure}>
                <Image
                    src={FOUNDER_CUTOUT.src}
                    alt={t('founder.portrait_alt')}
                    width={FOUNDER_CUTOUT.width}
                    height={FOUNDER_CUTOUT.height}
                    sizes="(min-width: 1024px) 60vw, (min-width: 520px) 600px, 112vw"
                    priority
                    className={s.photo}
                />
            </div>

            <div className={s.text}>
                <div className={`wrap ${s.drift}`}>
                    <h1>
                        <span className="sr-only">{FOUNDER.name[locale]}</span>
                        <span aria-hidden className={s.name}>
                            {locale !== 'cn' && <span className={s.rank}>{RANK[locale]}</span>}
                            {name.map((part, line) => (
                                <span key={part} className={s.line}>
                                    {letters(part, raw).map((l, k) => <span key={k} className={s.letter} style={{ '--i': i++ } as CSSProperties}>{l}</span>)}
                                    {locale === 'cn' && line === name.length - 1 && <span className={s.after}>{RANK.cn}</span>}
                                </span>
                            ))}
                        </span>
                    </h1>
                    <p lang={locale === 'th' ? 'en' : 'th'} className={`${s.second} ${locale === 'th' ? '' : s.thai}`}>{second}</p>
                    <div className={s.meta}>
                        <p className={s.title}>{FOUNDER.title[locale]}</p>
                        <p className={s.lead}>{t.rich('founder.line', { nb: c => <span className="whitespace-nowrap">{c}</span> })}</p>
                    </div>
                </div>
            </div>
            <div aria-hidden className={s.ledge} />
        </section>
    )
}
