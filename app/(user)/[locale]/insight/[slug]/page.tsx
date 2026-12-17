import type { Metadata } from 'next'
import type { Article as ArticleLd, WithContext } from 'schema-dts'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { Fragment, ViewTransition, type CSSProperties } from 'react'
import s from '@/components/article/article.module.css'
import { chartNumber } from '@/lib/article-text'
import { pictureSize, pictureSrc } from '@/lib/insight-picture'
import Contents from '@/components/article/Contents'
import Tools from '@/components/article/Tools'
import Breadcrumb from '@/components/global/Breadcrumb'
import ArticleTitle from '@/components/insights/ArticleTitle'
import { RevealItem, Stagger } from '@/components/motion/Reveal'
import { keepNames } from '@/components/service/keep'
import { articleBySlug, articleDate, articleUpdated, articlePath, articlePhoto, closingPhoto, minutesToRead, photoName, wordsLang, type Block } from '@/data/articles'
import { personName, shownTitle } from '@/data/people'
import { getContent } from '@/lib/content'
import { SERVICES, asLocale } from '@/data/services'
import { Link } from '@/i18n/navigation'
import { metadataFor, pageTitle, pageUrl, SITE_NAME, SITE_URL } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, slug } = await params
    const a = articleBySlug(slug, (await getContent()).articles)
    if (!a) return {}
    return metadataFor(locale, articlePath(a), { title: pageTitle(locale, a.title), description: a.takeaways[0] ?? a.standfirst })
}

const ADDRESS = 'article-address'

/** One article: its photograph and title, the points to take away, the text beside its index, and who wrote it. */
export default async function ArticlePage({ params }: Props) {
    const { locale: raw, slug } = await params
    const content = await getContent()
    const a = articleBySlug(slug, content.articles)
    if (!a) notFound()
    const locale = asLocale(raw)
    const t = await getTranslations('Site')

    const lang = wordsLang(locale)
    const service = SERVICES.find(x => x.key === a.topics[0])
    const authors = a.authors.map(id => content.people.find(p => p.slug === id)).filter(p => p !== undefined)
    const url = pageUrl(raw, articlePath(a))
    const date = articleDate(a, locale)
    const updated = articleUpdated(a, locale)
    // a title in two parts is set in two sizes
    const colon = a.title.indexOf(': ')
    const [main, sub] = colon > 0 ? [a.title.slice(0, colon + 1), a.title.slice(colon + 2)] : [a.title, '']
    const index = a.sections.filter(x => x.title).map(({ id, title }) => ({ id, title }))
    const person = (p: (typeof authors)[number]) => p.href ?? `/about/people/${p.slug}`
    const name = (p: (typeof authors)[number]) => {
        const text = personName(p, locale)
        const script = /[ก-๛]/.test(text) ? 'th' : 'en'
        return <span lang={script === locale ? undefined : script}>{keepNames(text)}</span>
    }

    const ld: WithContext<ArticleLd> = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: a.title,
        datePublished: a.date,
        dateModified: a.updated ?? a.date,
        description: a.standfirst,
        ...(service && { about: { '@type': 'Service', name: service.title.en, url: pageUrl(raw, `/expertise/${service.slug}`) } }),
        inLanguage: 'en',
        image: `${SITE_URL}${articlePhoto(a)}`,
        mainEntityOfPage: url,
        author: authors.map(p => ({ '@type': 'Person' as const, name: p.name, url: pageUrl(raw, person(p)) })),
        publisher: { '@type': 'LegalService', '@id': `${SITE_URL}/#firm`, name: SITE_NAME },
    }

    const joiner = t('article.joiner')
    const tools = (
        <Tools
            url={url}
            title={a.title}
            addressId={ADDRESS}
            labels={{
                copy: t('article.copy_link'),
                email: t('article.email'),
                print: t('article.print'),
                linkedin: `${joiner}${t('article.share')}${joiner}${t('profile.new_tab')}`,
            }}
        />
    )
    /** top: the block is in the untitled opening, so a heading in it is not under a section heading */
    const block = (b: Block, i: number, top = false) => {
        if ('p' in b) return <p key={i}>{keepNames(b.p)}</p>
        if ('list' in b) {
            const List = b.ordered ? 'ol' : 'ul'
            return <List key={i}>{b.list.map((x, n) => <li key={n}>{keepNames(x)}</li>)}</List>
        }
        if ('h' in b) return top ? <h2 key={i}>{keepNames(b.h)}</h2> : <h3 key={i}>{keepNames(b.h)}</h3>
        if ('quote' in b) return <blockquote key={i} className={s.quote}>{b.quote.split(/\n\n+/).map((x, n) => <p key={n}>{keepNames(x)}</p>)}</blockquote>
        if ('rows' in b) return (
            // a wide table scrolls on its own on a phone; the page does not
            <div key={i} className={s.table} role="region" aria-label={b.head.filter(Boolean).join(', ')} tabIndex={0}>
                <table>
                    <thead><tr>{b.head.map((x, n) => (x ? <th key={n} scope="col">{keepNames(x)}</th> : <td key={n} />))}</tr></thead>
                    <tbody>{b.rows.map((r, n) => <tr key={n}>{r.map((x, m) => (m === 0 && b.head[0] === '' ? <th key={m} scope="row">{keepNames(x)}</th> : <td key={m}>{keepNames(x)}</td>))}</tr>)}</tbody>
                </table>
            </div>
        )
        // the sentence stands in the text too, so it is not read out twice
        if ('pull' in b) return <div key={i} aria-hidden className={s.pull}>{b.pull}</div>
        if ('bars' in b) {
            const most = Math.max(...b.bars.map(x => x.value))
            const unit = b.unit ? (/^[%°]/.test(b.unit) ? b.unit : ` ${b.unit}`) : ''
            return (
                <figure key={i} className={s.chart}>
                    <figcaption>{keepNames(b.title)}</figcaption>
                    <div className={s.chartRows}>
                        {b.bars.map((x, n) => (
                            <div key={n} className={s.chartRow}>
                                <p className={s.chartLabel}>{keepNames(x.label)}</p>
                                <div aria-hidden className={s.chartTrack}><div className={s.chartBar} style={{ '--w': most ? x.value / most : 0 } as CSSProperties} /></div>
                                <p className={s.chartValue}>{chartNumber(x.value)}{unit}</p>
                            </div>
                        ))}
                    </div>
                    {b.note && <p className={s.chartNote}>{keepNames(b.note)}</p>}
                </figure>
            )
        }
        if ('picture' in b) {
            const size = pictureSize(b.picture)
            return (
                <figure key={i} className={s.picture}>
                    {/* a plain img: a draft's picture is fetched with the reader's sign-in, which the image optimiser would not carry */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={pictureSrc(b.picture)} width={size?.width} height={size?.height} alt={b.alt} loading="lazy" decoding="async" />
                    {b.caption && <figcaption>{keepNames(b.caption)}</figcaption>}
                </figure>
            )
        }
        const longest = Math.max(...b.periods.map(p => p.days))
        return (
            <figure key={i} className={s.figure}>
                <figcaption>{b.title}</figcaption>
                {b.periods.map(p => (
                    <div key={p.value} className={s.period}>
                        <p className={s.value}>{p.value}</p>
                        <div aria-hidden className={s.track}><div className={s.bar} style={{ '--w': p.days / longest } as CSSProperties} /></div>
                        <p className={s.what}>{p.what}</p>
                        <p className={s.from}>{p.from}</p>
                    </div>
                ))}
                {b.note && <p className={s.figureNote}>{b.note}</p>}
            </figure>
        )
    }

    return (
        <article className={s.page}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
            <div aria-hidden className={s.progress} />

            <div className={s.hero}>
                <ViewTransition name={photoName(a)} share="photo" default="none">
                    <div className={s.photo}>
                        <Image src={articlePhoto(a)} alt="" fill priority quality={75} sizes="100vw" style={{ objectPosition: a.focus }} />
                    </div>
                </ViewTransition>
                <div aria-hidden className={s.sheetBack} />
                <div aria-hidden className={s.brass} />
                <div className={s.sheet}>
                    <Breadcrumb items={[{ label: t('service.home'), href: '/' }, { label: t('nav.insights'), href: '/insight' }]} />
                    <h1 lang={lang} className={s.title}><ArticleTitle text={main} />{sub && <> <span className={s.sub}><ArticleTitle text={sub} /></span></>}</h1>
                    <p className={s.meta}>
                        <time dateTime={a.date} className="tabular-nums">{date}</time>
                        {updated && <span>{t.rich('article.updated', { date: () => <time dateTime={a.updated} className="tabular-nums">{updated}</time> })}</span>}
                        <span>{t('article.minutes', { n: minutesToRead(a) })}</span>
                        {service && <Link href={`/expertise/${service.slug}`}>{service.title[locale]}</Link>}
                    </p>
                    {lang && <p className={s.notice}>{t('insights.english_only')}</p>}
                    <p lang={lang} className={s.standfirst}>{keepNames(a.standfirst)}</p>
                    <p className={s.by}>
                        {authors.map((p, i) => <Fragment key={p.slug}>{i > 0 && joiner}<Link href={person(p)}>{name(p)}</Link></Fragment>)}
                    </p>
                </div>
            </div>

            {a.takeaways.length > 0 && <section aria-labelledby="points" className={s.points}>
                <div className="wrap">
                    <h2 id="points" className={s.label}>{t('article.takeaways')}</h2>
                    <Stagger as="ul" className={s.pointList}>
                        {a.takeaways.map(x => <RevealItem as="li" key={x}><span lang={lang}>{keepNames(x)}</span></RevealItem>)}
                    </Stagger>
                </div>
            </section>}

            <div className={s.reading}>
                <div className={s.rail}>
                    <div className={`${s.railInner} ${s.wide}`}>
                        {index.length > 0 && <>
                            <p aria-hidden className={s.railLabel}>{t('service.on_this_page')}</p>
                            <Contents label={t('service.on_this_page')} items={index} lang={lang} />
                        </>}
                        {tools}
                    </div>
                    <div className={s.narrow}>
                        {index.length > 0 && <details className={s.fold}>
                            <summary>{t('service.on_this_page')}<ChevronDown size={20} strokeWidth={1.5} aria-hidden /></summary>
                            <ul className={s.index} lang={lang}>{index.map(i => <li key={i.id}><a href={`#${i.id}`}>{i.title}</a></li>)}</ul>
                        </details>}
                        {tools}
                    </div>
                </div>
                <div className={s.text}>
                    {a.sections.map(sec => (
                        <section key={sec.id} aria-labelledby={sec.title ? sec.id : undefined} lang={lang} className={s.section}>
                            {sec.title && <h2 id={sec.id}>{sec.title}</h2>}
                            {sec.blocks.map((b, i) => block(b, i, !sec.title))}
                        </section>
                    ))}
                    <dl className={s.notes}>
                        {a.references && <><dt>{t('article.references')}</dt>
                        <dd lang={lang}>{keepNames(a.references)}</dd></>}
                        <dt>{t('article.published', { date })}</dt>
                        <dd>{t('article.since')} {t('service.general_info')}</dd>
                        <dd id={ADDRESS} lang="en">{url.replace('https://', '')}</dd>
                    </dl>
                </div>
            </div>

            <section className={s.people}>
                <div className={`wrap ${s.peopleGrid}`}>
                    <div className={s.authors}>
                        <h2 className={s.label}>{t('article.authors')}</h2>
                        <ul>
                            {authors.map(p => {
                                const title = shownTitle(p, locale)
                                return <li key={p.slug}><Link href={person(p)}>{name(p)}{title && <small>{title}</small>}</Link></li>
                            })}
                        </ul>
                    </div>
                    <div className={s.next}>
                        <div className={s.nextPhoto}><Image src={closingPhoto(a)} alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" /></div>
                        <div className={s.nextWords}>
                            <h2>{t('article.ask')}</h2>
                            <Link href={service ? `/contact?service=${service.key}#enquire` : '/contact#enquire'} className={`btn inline-flex min-h-12 items-center rounded-sm bg-brand px-6 font-medium text-white hover:bg-brand-hover ${s.ask}`}>{t('v3.cta_enquire')}</Link>
                            <ul>
                                {service && <li><Link href={`/expertise/${service.slug}`} className={s.nextLink}>{service.title[locale]}<ArrowRight size={18} strokeWidth={1.5} aria-hidden /></Link></li>}
                                <li><Link href="/insight" className={s.nextLink}>{t('insights.all')}<ArrowRight size={18} strokeWidth={1.5} aria-hidden /></Link></li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>
        </article>
    )
}
