import Image from 'next/image'
import type { CSSProperties } from 'react'
import { ChevronDown } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import type { LocaleKey } from '@/data/practices'
import type { Service } from '@/data/services'
import { TRUST } from '@/data/trust'
import { getMemberships } from '@/lib/memberships'
import BoiLogo from '@/components/global/BoiLogo'
import { keepNames } from './keep'
import { SERVICE_PHOTOS } from './photos'
import s from './service.module.css'

/** The overview, set large over the page's second photograph; the law behind it is folded under "Read more". */
export default async function Moment({ service, locale }: { service: Service; locale: LocaleKey }) {
    const [t, all] = await Promise.all([getTranslations('Site.service'), getMemberships()])
    const { moment } = SERVICE_PHOTOS[service.key]
    // blank lines separate the paragraphs shown; the part after a single line break is folded
    const parts = service.detail[locale].overview.split('\n\n')
    const [last, more] = parts[parts.length - 1].split('\n')
    const [statement, ...rest] = [...parts.slice(0, -1), last]
    const trust = TRUST[service.key]
    // the firm's own memberships an admin chose for this service; names only, as they stand on a photograph
    const members = all.filter(m => m.whose === 'firm' && m.services.includes(service.key))

    return (
        <section id="overview" className={`on-photo ${s.moment}`}>
            <div aria-hidden className={s.momentPhoto} style={{ '--wide': moment.wide, '--tall': moment.tall, '--zoom': moment.zoom, '--origin': moment.origin } as CSSProperties}>
                <Image src={moment.src} alt="" fill quality={60} sizes="(max-aspect-ratio: 1/1) 220vw, 110vw" />
            </div>
            <div className={s.ground}><div className="wrap">
                <div aria-hidden className={s.momentRule} />
                <h2 className={s.momentTitle}>{t('overview')}</h2>
                <p className={s.statement}>{keepNames(statement)}</p>
                {(rest.length > 0 || more) && (
                    <div className={s.momentText}>
                        {rest.map(p => <p key={p}>{keepNames(p)}</p>)}
                        {more && (
                            <details className="group">
                                <summary className={s.more}>
                                    {t('read_more')}
                                    <ChevronDown size={18} strokeWidth={1.5} aria-hidden className="transition-transform duration-200 group-open:rotate-180" />
                                </summary>
                                <p>{keepNames(more)}</p>
                            </details>
                        )}
                    </div>
                )}
                {(trust?.listing || members.length > 0) && (
                    <ul className={s.trust}>
                        {trust?.listing && (
                            <li className={s.listing}>
                                <div className={s.plate}><BoiLogo /></div>
                                <p>{keepNames(trust.listing[locale])}</p>
                            </li>
                        )}
                        {members.map(m => (
                            <li key={m.key}>
                                <span>{m.short}</span>
                                <span>{m.name[locale]}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div></div>
        </section>
    )
}
