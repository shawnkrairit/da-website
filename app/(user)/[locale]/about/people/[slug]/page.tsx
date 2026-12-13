import type { Metadata } from 'next'
import type { Person as PersonLd, WithContext } from 'schema-dts'
import { ArrowRight, ArrowUpRight, ChevronDown, Download } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ViewTransition, type CSSProperties } from 'react'
import CopyButton from '@/components/contact/CopyButton'
import Breadcrumb from '@/components/global/Breadcrumb'
import ArticleTitle from '@/components/insights/ArticleTitle'
import { Reveal, Stagger } from '@/components/motion/Reveal'
import { PEOPLE_PHOTOS } from '@/components/people/photos'
import s from '@/components/people/profile.module.css'
import { keepNames } from '@/components/service/keep'
import { articleDate, articlePath, articlesBy, wordsLang } from '@/data/articles'
import { CONTACT, telHref } from '@/data/contact'
import { GROUP_SERVICE, GROUP_TITLES, peopleIn, personName, shownTitle } from '@/data/people'
import { portraitOf } from '@/data/portraits'
import { DEPARTMENT_LINES } from '@/data/profiles'
import { getContent } from '@/lib/content'
import { SERVICES, asLocale } from '@/data/services'
import { Link } from '@/i18n/navigation'
import { metadataFor, pageTitle, pageUrl, SITE_NAME, SITE_URL } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

/** Articles shown before the rest fold away. */
const SHOWN = 4

const find = async (slug: string) => {
    const content = await getContent()
    const person = content.people.find(p => p.slug === slug && !p.href)
    const profile = content.profiles[slug]
    return person && profile ? { person, profile, content } : null
}

/** How many columns a line of a name takes: Thai marks above and below the line take none. */
const width = (word: string) => [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(word)].length

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale: raw, slug } = await params
    const found = await find(slug)
    if (!found) return {}
    const locale = asLocale(raw)
    const t = await getTranslations({ locale: raw, namespace: 'Site.profile' })
    const name = personName(found.person, locale)
    return metadataFor(raw, `/about/people/${slug}`, {
        title: pageTitle(raw, name),
        description: t('description', { name, department: shownTitle(found.person, locale) ?? GROUP_TITLES[found.person.group][locale] }),
    })
}

/** One person: the name beside their department's photograph, how to reach them, and what they work on. */
export default async function ProfilePage({ params }: Props) {
    const { locale: raw, slug } = await params
    const found = await find(slug)
    if (!found) notFound()
    const { person, profile, content } = found
    const locale = asLocale(raw)
    const t = await getTranslations('Site')

    const name = personName(person, locale)
    const lines = name.split(/\s+/)
    const script = /[ก-๛]/.test(name) ? 'th' : 'en'
    const nameLang = script === locale ? undefined : script
    const second = locale === 'th' ? (person.nameTh && person.name) : person.nameTh
    const department = GROUP_TITLES[person.group][locale]
    const title = shownTitle(person, locale)
    const photo = PEOPLE_PHOTOS[person.group]
    const portrait = portraitOf(slug)
    const line = profile.line ? DEPARTMENT_LINES[profile.line] : { href: telHref, display: CONTACT.phoneDisplay }
    const service = GROUP_SERVICE[person.group]
    const articles = articlesBy(slug, content.articles)
    const others = peopleIn(person.group, content.people).filter(p => p.slug !== slug)
    const facts = ([['education', profile.education], ['admissions', profile.admissions], ['languages', profile.languages]] as const).filter(([, v]) => v.length > 0)
    const [lead, ...rest] = profile.bio
    const mail = `mailto:${profile.email}`

    // what the page shows: name, title, firm, the lead paragraph, education, admissions, languages and areas of work
    // education lines are not all degrees (a course of study is listed the same way), so they carry no category
    const credential = (category?: string) => (c: (typeof profile.education)[number]) => ({ '@type': 'EducationalOccupationalCredential' as const, ...(category && { credentialCategory: category }), name: c[locale] })
    const credentials = [...profile.education.map(credential()), ...profile.admissions.map(credential('admission'))]
    const areas = profile.areas.map(k => SERVICES.find(sv => sv.key === k)?.title.en).filter(x => x !== undefined)
    const ld: WithContext<PersonLd> = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: person.name,
        ...(person.nameTh && { alternateName: person.nameTh }),
        ...(title && { jobTitle: title }),
        url: pageUrl(raw, `/about/people/${slug}`),
        worksFor: { '@type': 'LegalService', '@id': `${SITE_URL}/#firm`, name: SITE_NAME },
        ...(lead?.[locale] && { description: lead[locale] }),
        ...(profile.email && { email: profile.email }),
        ...(profile.languages.length > 0 && { knowsLanguage: profile.languages.map(l => l.en) }),
        ...(credentials.length > 0 && { hasCredential: credentials }),
        ...(areas.length > 0 && { knowsAbout: areas }),
        ...(profile.linkedin && { sameAs: profile.linkedin }),
        ...(portrait && { image: `${SITE_URL}${portrait}` }),
    }

    const article = (a: (typeof articles)[number]) => (
        <li key={a.slug}>
            <Link href={articlePath(a)} className={`group ${s.article}`}>
                <time dateTime={a.date} className="tabular-nums">{articleDate(a, locale)}</time>
                <span lang={wordsLang(locale)}><ArticleTitle text={a.title} /></span>
                <ArrowRight size={20} strokeWidth={1.25} aria-hidden />
            </Link>
        </li>
    )

    return (
        <article className={s.page}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />

            <section className={s.hero}>
                {/* the person's portrait where there is one, which grows from their row on the People page; otherwise their department's photograph */}
                {portrait ? (
                    <ViewTransition name={`person-${slug}`} share="photo" default="none">
                        <div className={`${s.photo} ${s.portrait}`}>
                            <Image src={portrait} alt="" fill priority quality={80} sizes="(min-width: 1024px) 45vw, 100vw" />
                        </div>
                    </ViewTransition>
                ) : (
                    <ViewTransition name={`dept-${person.group}`} share="photo" default="none">
                        <div className={s.photo}>
                            <Image src={photo.image} alt="" fill priority quality={75} sizes="(min-width: 1024px) 60vw, 130vw" style={{ objectPosition: photo.focus }} />
                        </div>
                    </ViewTransition>
                )}
                <div className={s.words}>
                    <div className={`hero-fade ${s.crumbs}`} style={{ '--step': -4 } as CSSProperties}>
                        <Breadcrumb items={[{ label: t('nav.about'), href: '/about' }, { label: t('people.title'), href: `/about/people#${slug}` }, { label: name }]} />
                    </div>
                    <div className={s.middle}>
                        <h1 lang={nameLang} className={s.name} style={{ '--n': Math.max(...lines.map(width)) } as CSSProperties}>
                            {lines.map((l, i) => (
                                <span key={i}>{i > 0 && ' '}<span className={s.line}><span className={s.rise} style={{ '--i': i } as CSSProperties}>{l}</span></span></span>
                            ))}
                        </h1>
                        {second && <p lang={locale === 'th' ? 'en' : 'th'} className={`hero-fade ${s.second}`} style={{ '--step': -2 } as CSSProperties}>{second}</p>}
                        <p className={`hero-fade ${s.role}`} style={{ '--step': -2 } as CSSProperties}>{title ? <>{title}<span className={s.dept}>{department}</span></> : department}</p>
                    </div>
                    <div aria-hidden className={s.brass} />

                    <section aria-label={t('profile.contact')} className={`hero-fade ${s.contact}`} style={{ '--step': -1 } as CSSProperties}>
                        <dl>
                            <div>
                                <dt>{t(profile.shared ? 'profile.email_shared' : 'profile.email')}</dt>
                                <dd>
                                    <a id="profile-email" href={mail}>{profile.email.split('@')[0]}<wbr />@{profile.email.split('@').slice(1).join('@')}</a>
                                    <CopyButton text={profile.email} label={t('profile.copy_email')} target="profile-email" />
                                </dd>
                            </div>
                            <div>
                                <dt>{t('profile.call')}</dt>
                                <dd>
                                    <a id="profile-phone" href={line.href} className="tabular-nums">{line.display[locale]}</a>
                                    <CopyButton text={line.display[locale]} label={t('profile.copy_phone')} target="profile-phone" />
                                </dd>
                            </div>
                            {profile.linkedin && (
                                <div>
                                    <dt>{t('profile.linkedin')}</dt>
                                    <dd>
                                        <a href={profile.linkedin} target="_blank" rel="noopener">
                                            {profile.linkedin.replace(/^https:\/\/www\.linkedin\.com/, '')}
                                            <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden />
                                            <span className="sr-only">{t('profile.joiner')}{t('profile.linkedin_of', { name })}{t('profile.joiner')}{t('profile.new_tab')}</span>
                                        </a>
                                    </dd>
                                </div>
                            )}
                        </dl>
                        <p className={s.tools}>
                            <a href={`/contact/people/${slug}-${locale}.vcf`} type="text/vcard"><Download size={18} strokeWidth={1.5} aria-hidden />{t('profile.save')}</a>
                            <Link href={`/contact?${service ? `service=${service}&` : ''}to=${slug}#enquire`}>{t('profile.form')}</Link>
                        </p>
                    </section>
                </div>
            </section>

            <section aria-labelledby="biography" className={s.bio}>
                <div className={`wrap ${s.bioGrid}`}>
                    <div className={s.story}>
                        <h2 id="biography" className={s.label}>{t('profile.biography')}</h2>
                        <p className={s.lead}>{keepNames(lead[locale])}</p>
                        {rest.map(p => <p key={p.en} className={s.more}>{keepNames(p[locale])}</p>)}
                    </div>
                    {facts.length > 0 && (
                        <dl className={s.facts}>
                            {facts.map(([key, values]) => (
                                <Reveal key={key}>
                                    <dt>{t(`profile.${key}`)}</dt>
                                    {key === 'languages'
                                        ? <dd>{values.map(v => v[locale]).join(locale === 'cn' ? '、' : locale === 'th' ? ' ' : ', ')}</dd>
                                        : values.map(v => <dd key={v.en}>{keepNames(v[locale])}</dd>)}
                                </Reveal>
                            ))}
                        </dl>
                    )}
                </div>
            </section>

            <section aria-labelledby="areas" className={s.areas}>
                <div className="wrap">
                    <h2 id="areas" className="section-rule text-h2">{t('profile.areas')}</h2>
                    <Stagger as="ul" className={s.areaList}>
                        {profile.areas.map(k => SERVICES.find(sv => sv.key === k)).filter(x => x !== undefined).map(sv => (
                            <li key={sv.key}>
                                <Link href={`/expertise/${sv.slug}`} className="group">
                                    <span>{keepNames(sv.title[locale])}</span>
                                    <ArrowRight size={26} strokeWidth={1.25} aria-hidden />
                                </Link>
                            </li>
                        ))}
                    </Stagger>
                </div>
            </section>

            {articles.length > 0 && (
                <section aria-labelledby="articles" className={s.articles}>
                    <div className="wrap">
                        <h2 id="articles" className="text-h2">{t('profile.articles')}</h2>
                        <ul className={s.articleList}>{articles.slice(0, SHOWN).map(article)}</ul>
                        {articles.length > SHOWN && (
                            <details className={`group ${s.older}`}>
                                <summary>{t('profile.articles_more', { n: articles.length - SHOWN })}<ChevronDown size={20} strokeWidth={1.5} aria-hidden /></summary>
                                <ul className={s.articleList}>{articles.slice(SHOWN).map(article)}</ul>
                            </details>
                        )}
                    </div>
                </section>
            )}

            <nav aria-labelledby="others" className={s.others}>
                <div className="wrap">
                    <h2 id="others" className={s.label}>{t('profile.others', { department })}</h2>
                    <ul>
                        {others.map(p => {
                            const n = personName(p, locale)
                            const other = /[ก-๛]/.test(n) ? 'th' : 'en'
                            const rank = shownTitle(p, locale)
                            return <li key={p.slug}><Link href={p.href ?? `/about/people/${p.slug}`}><span lang={other === locale ? undefined : other}>{keepNames(n)}</span>{rank && <small>{rank}</small>}</Link></li>
                        })}
                    </ul>
                    <Link href="/about/people" className={s.everyone}>{t('profile.everyone')}<ArrowRight size={18} strokeWidth={1.5} aria-hidden /></Link>
                </div>
            </nav>
        </article>
    )
}
