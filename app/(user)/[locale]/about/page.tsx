import type { Metadata } from 'next'
import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import Drift from '@/components/about-us/Drift'
import OpeningStage from '@/components/about-us/OpeningStage'
import Situations from '@/components/about-us/Situations'
import Timeline, { type Stop } from '@/components/about-us/Timeline'
import s from '@/components/about-us/about.module.css'
import { YEAR_BE, YEAR_CE } from '@/components/about-us/numerals'
import ConnectBand from '@/components/global/ConnectBand'
import { Reveal, RevealItem, Stagger } from '@/components/motion/Reveal'
import { FOUNDER, FOUNDER_PORTRAIT } from '@/data/founder'
import { GROUP_ORDER, GROUP_TITLES, TIERS, peopleIn, personName, tierOf } from '@/data/people'
import { getContent } from '@/lib/content'
import type { LocaleKey } from '@/data/practices'
import { GROUPS, asLocale, type GroupKey } from '@/data/services'
import { TRUST } from '@/data/trust'
import LibraryLink from '@/components/library/LibraryLink'
import { Link } from '@/i18n/navigation'
import { metadataFor } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params
    const t = await getTranslations({ locale, namespace: 'Site.about' })
    return metadataFor(locale, '/about', { title: t('meta_title'), description: t('meta_desc') })
}

/** The dates shown here, by their English label in data/founder.ts; the founder's page has them all. */
const DATES = ['1986', '1991', '1999-2000', '2004-2010', '2013', '2013-2016', '2018', '2020', '2026']

/** Photographs without people, so none can be read as the firm's own office or staff. */
const PHOTO: Record<GroupKey, { src: string; focus?: string }> = {
    grow: { src: '/images/v3/finance-towers.jpg' },
    people: { src: '/images/v3/suvarnabhumi-concourse.jpg', focus: '50% 85%' },
    protect: { src: '/images/v3/brand-design.jpg', focus: '45% 50%' },
    resolve: { src: '/images/v3/litigation-columns.jpg' },
}

type L = Record<LocaleKey, string>
/** Some are the firm's, some its people's: the heading over the list says so. */
const MEMBERS: { name: string; gloss: L }[] = [
    { name: 'AMCHAM Thailand', gloss: { en: 'American Chamber of Commerce in Thailand', th: 'หอการค้าอเมริกันในประเทศไทย', cn: '泰国美国商会' } },
    { name: 'INTA', gloss: { en: 'International Trademark Association', th: 'สมาคมเครื่องหมายการค้าระหว่างประเทศ', cn: '国际商标协会' } },
    { name: 'AIPPI', gloss: { en: 'International Association for the Protection of Intellectual Property', th: 'International Association for the Protection of Intellectual Property', cn: '国际保护知识产权协会' } },
    { name: 'ASEAN IPA', gloss: { en: 'ASEAN Intellectual Property Association', th: 'สมาคมทรัพย์สินทางปัญญาอาเซียน', cn: '东盟知识产权协会' } },
    { name: 'IPBA', gloss: { en: 'Inter-Pacific Bar Association', th: 'Inter-Pacific Bar Association', cn: '环太平洋律师协会' } },
]

/**
 * The first year stands very large; the full label (a span of years, or the Thai "พ.ศ.") goes under the line.
 * Two events that begin in one year share its numeral.
 */
function stopsOf(items: { year: L; text: L }[], locale: LocaleKey): Stop[] {
    return items.reduce<Stop[]>((stops, item) => {
        const label = item.year[locale]
        const years = label.match(/\d{4}/g) ?? []
        const event = { label, shown: years.length > 1 || locale === 'th', text: unbroken(item.text[locale]) }
        const last = stops.at(-1)
        if (last && last.big === years[0]) last.events = [...last.events, event].map(e => ({ ...e, shown: true }))
        else stops.push({ big: years[0] ?? label, unit: locale === 'cn' ? '年' : '', events: [event] })
        return stops
    }, [])
}

/** Names and compounds that stay on one line in large type (Thai and Chinese break anywhere unless joined). */
const WHOLE = [['แอส', 'โซ', 'ซิ', 'เอ', 'ทส์'], ['ใน', 'นามสำนักงาน'], ['คณะ', 'กรรมการ'], ['ถนน', 'พระราม', 'ที่ 4'], ['ของ', ' BOI'], ['列', '于'], ['创', '立']]
const unbroken = (text: string) => WHOLE.reduce((s, parts) => s.replaceAll(parts.join(''), parts.join('\u2060').replace(/ /g, '\u00a0')), text)
    .replace(/Dej-Udom/g, 'Dej\u2011Udom').replace(/Associates Ltd\./g, 'Associates\u00a0Ltd.')

export default async function AboutPage() {
    const [t, raw, { people: listed }] = await Promise.all([getTranslations('Site.about'), getLocale(), getContent()])
    const locale = asLocale(raw)
    const year = locale === 'th' ? YEAR_BE : YEAR_CE
    const stops = stopsOf(FOUNDER.timeline.filter(x => DATES.includes(x.year.en)), locale)
    const facts = (['reg', 'office', 'boi'] as const).map(k => ({ label: t(`fact_${k}`), value: t(`fact_${k}_v`) }))

    return (
        <>
            <OpeningStage
                wide={year.wide}
                tall={year.tall}
                photo="/images/v3/condo.jpg"
                line={
                    <h1 key="line" className={s.openLine}>
                        <span className="sr-only">{t('open_h1')}</span>
                        <span aria-hidden>{t('open_line')}</span>
                    </h1>
                }
                foot={
                    <>
                        <div aria-hidden className={s.brass} />
                        <nav aria-label={t('index_label')} className={s.index}>
                            <a href="#firm">{t('index_firm')}</a>
                            <a href="#founder">{t('index_founder')}</a>
                            <a href="#people">{t('index_people')}</a>
                            <a href="#connect">{t('index_reach')}</a>
                        </nav>
                    </>
                }
                principle={
                    <>
                        <div aria-hidden className={s.principleRule} />
                        <p className={s.principleText}>
                            <span>{t('principle_1')}</span>{' '}
                            <span>{t('principle_2')}</span>
                        </p>
                    </>
                }
            />

            <section id="firm" className={s.firm}>
                <div className={`wrap ${s.firmGrid}`}>
                    <h2 className="sr-only">{t('firm_title')}</h2>
                    <Stagger className={s.firmText}>
                        {([1, 2, 3] as const).map(i => <RevealItem as="p" key={i}>{unbroken(t(`firm_${i}`))}</RevealItem>)}
                    </Stagger>
                    <Reveal className="self-end">
                        <dl className={s.facts}>
                            {facts.map(f => (
                                <div key={f.label}>
                                    <dt>{f.label}</dt>
                                    <dd>{unbroken(f.value)}</dd>
                                </div>
                            ))}
                        </dl>
                    </Reveal>
                </div>
            </section>

            <section id="founder" className={s.founder}>
                <div className={s.founderText}>
                    <h2 className={s.founderName}>{unbroken(FOUNDER.name[locale])}</h2>
                    <p className={s.founderTitle}>{FOUNDER.title[locale]}</p>
                    <div aria-hidden className={s.founderRule} />
                    <p className={s.founderLine}>{t('founder_line')}</p>
                    <p className="mt-6 flex flex-wrap gap-x-7">
                        <Link href="/about/founder" className={s.textLink}>{t('founder_link')}</Link>
                        <LibraryLink className={`${s.textLink} gap-1.5`} />
                    </p>
                </div>
                <Drift className={s.portrait} inner={s.portraitInner}>
                    <Image
                        src={FOUNDER_PORTRAIT.src}
                        alt={t('founder_alt')}
                        fill
                        sizes="(min-width: 1024px) 60vw, 100vw"
                        // the photo has room above the head: anchored near its top, a wide panel never cuts the head off
                        className="object-cover object-[50%_28%]"
                    />
                </Drift>
            </section>

            <Timeline
                stops={stops}
                photo="/images/v3/city-dusk-wide.jpg"
                head={
                    <>
                        <h2 className="text-h2">{t('time_title')}</h2>
                        <Link href="/about/founder" className={s.textLink}>{t('time_link')}</Link>
                    </>
                }
            />

            <section className="py-[clamp(88px,10vw,168px)]">
                <div className="wrap">
                    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
                        <h2 className="text-h2">{t('what_title')}</h2>
                        <Link href="/expertise" className={s.textLink}>{t('what_link')}</Link>
                    </div>
                    <Situations
                        rows={GROUPS.map(g => ({
                            key: g.key,
                            title: g.title[locale],
                            summary: g.summary[locale],
                            photo: PHOTO[g.key].src,
                            focus: PHOTO[g.key].focus,
                        }))}
                    />
                </div>
            </section>

            <section id="people" className="bg-tint py-[clamp(88px,10vw,168px)]">
                <div className="wrap">
                    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
                        <h2 className="text-h2">{t('people_title')}</h2>
                        <Link href="/about/people" className={s.textLink}>{t('people_link')}</Link>
                    </div>
                    <div className={s.wall}>
                        {GROUP_ORDER.map(g => (
                            <Reveal key={g} className={s.dept}>
                                <h3 className={s.deptName}>{GROUP_TITLES[g][locale]}</h3>
                                {/* one line for each rank, the highest first; the People page names the ranks */}
                                <div className={s.ranks}>
                                    {[undefined, ...TIERS].map(r => ({ r, people: peopleIn(g, listed).filter(p => tierOf(p, g) === r) })).filter(x => x.people.length > 0).map(({ r, people }) => (
                                        <ul key={r ?? 'office'} role="list" data-rank={r} className={s.names}>
                                            {people.map(p => <li key={p.slug}><span><Link href={p.href ?? `/about/people/${p.slug}`}>{unbroken(personName(p, locale))}</Link></span>{' '}</li>)}
                                        </ul>
                                    ))}
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-[clamp(88px,10vw,168px)]">
                <div className={`wrap ${s.members}`}>
                    <h2 className={`text-h2 ${s.memberTitle}`}>{t('members_title')}</h2>
                    <Stagger as="ul" className={s.memberList}>
                        {MEMBERS.map(m => (
                            <RevealItem as="li" key={m.name}>
                                <span>{m.name}</span>
                                <span>{m.gloss[locale]}</span>
                            </RevealItem>
                        ))}
                    </Stagger>
                    <div className={s.listing}>
                        <p>{t('fact_boi')}</p>
                        <p>{unbroken(TRUST.immigration.listing?.[locale] ?? '')}</p>
                    </div>
                </div>
            </section>

            {/* quiet: this page lists offices held, so it closes with the ways to reach the firm and nothing that invites work */}
            <div id="connect"><ConnectBand quiet /></div>
        </>
    )
}
