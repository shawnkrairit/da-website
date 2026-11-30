import Image from 'next/image'
import { ViewTransition } from 'react'
import { ArrowRight } from 'lucide-react'
import type { LocaleKey } from '@/data/practices'
import { GROUPS, servicesInGroup } from '@/data/services'
import { Link } from '@/i18n/navigation'
import { keepNames } from './keep'
import Title from './Title'
import s from './services.module.css'

type Props = { group: (typeof GROUPS)[number]; locale: LocaleKey; first: boolean }

/**
 * One client situation: half the screen is its photograph, half is its services as large links. With a mouse or
 * the keyboard on a service, its own photograph wipes over the group's; opening the service carries that
 * photograph into the page. CSS only.
 */
export default function GroupPanel({ group, locale, first }: Props) {
    const services = servicesInGroup(group.key)
    return (
        <section id={group.key} className={s.panel}>
            {/* the homepage tile carries the same name, so its photo morphs into this one */}
            <ViewTransition name={`group-${group.key}`} share="photo">
                <div className={s.frame}>
                    <div className={s.pan}>
                        <Image src={group.image} alt="" fill priority={first} sizes="(min-width: 1024px) 66vw, 150vw" className="object-cover" />
                    </div>
                    {services.filter(x => `/images/${x.image}.jpg` !== group.image).map(x => (
                        <div key={x.key} aria-hidden className={s.shot} data-shot={x.key}>
                            <Image src={`/images/${x.image}.jpg`} alt="" fill loading="lazy" sizes={x.panorama ? '110vw' : '66vw'} className="object-cover" style={{ objectPosition: x.focus }} />
                        </div>
                    ))}
                </div>
            </ViewTransition>
            <div className={s.words}>
                <div>
                    <div aria-hidden className={s.rule} />
                    <h2 className={s.situation}>{group.title[locale]}</h2>
                    <p className={s.summary}>{keepNames(group.summary[locale])}</p>
                </div>
                <ul className={s.services}>
                    {services.map(x => (
                        <li key={x.key}>
                            <Link href={`/expertise/${x.slug}`} className={s.service} data-service={x.key}>
                                <span className={s.serviceText}>
                                    <span className={s.serviceName}><Title service={x} locale={locale} /></span>
                                    <span className={s.serviceLine}>{keepNames(x.line[locale])}</span>
                                </span>
                                <ArrowRight size={22} strokeWidth={1.5} aria-hidden className={s.arrow} />
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
