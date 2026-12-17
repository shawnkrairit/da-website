'use client'

import { ArrowRight, Search, X } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { Fragment, ViewTransition, useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Link } from '@/i18n/navigation'
import s from './people.module.css'
import { searchKey } from './search'

export type PersonView = { slug: string; name: string; nameLang?: 'th' | 'en' | 'zh-Hans'; title?: string; rank?: string; href: string; keys: string[]; languageKeys: string[]; languages: string[]; founder?: boolean; /** a portrait of the person, beside the name */ portrait?: string; /** also listed in their own department, which keeps the anchor */ elsewhere?: true }

/** Language buttons show once this many people have their working languages recorded. */
const LANGUAGES_SHOWN_FROM = 3
export type GroupView = {
    key: string
    title: string
    people: PersonView[]
    /** the ranks in this department, highest first, as headings */
    tiers: { key: string; label: string; /** how large its names are set: senior | associate; none is full size */ step?: string }[]
    enquireHref: string
    serviceHref?: string
    image?: string
    focus?: string
}

type Props = {
    groups: GroupView[]
    /** where the filter form sends its values without JavaScript */
    action: string
    portrait: { src: string; alt: string }
    photo: ReactNode
    heading: ReactNode
}

/** The address also changes by links that fire no hashchange (the site search): the Navigation API reports those. */
const onHash = (cb: () => void) => {
    const nav = (window as { navigation?: EventTarget }).navigation
    window.addEventListener('hashchange', cb)
    window.addEventListener('popstate', cb)
    nav?.addEventListener('currententrychange', cb)
    return () => {
        window.removeEventListener('hashchange', cb)
        window.removeEventListener('popstate', cb)
        nav?.removeEventListener('currententrychange', cb)
    }
}

/** Where the founder's name breaks into its two lines. */
const SURNAME = / (?=Krairit|ไกรฤทธิ์)/

/** The part of a name that was typed, underlined in brass. */
function Marked({ name, q }: { name: string; q: string }) {
    const at = q ? name.toLowerCase().indexOf(q.trim().toLowerCase()) : -1
    if (at < 0 || !q.trim()) return <>{name}</>
    const end = at + q.trim().length
    return <>{name.slice(0, at)}<mark className={s.mark}>{name.slice(at, end)}</mark>{name.slice(end)}</>
}

/**
 * The directory. One list of names, filtered by the bar above it. All of it is in the HTML; this component only
 * lights, folds and scrolls. The filter lives in the address (?dept= and ?q=), so it is the same after Back, in a
 * shared link and without JavaScript.
 */
export default function PeopleDirectory({ groups, action, portrait, photo, heading }: Props) {
    const t = useTranslations('Site.people')
    const locale = useLocale()
    const address = useSearchParams()
    const asked = () => {
        const d = address.get('dept') ?? ''
        return { dept: groups.some(g => g.key === d) ? d : '', query: (address.get('q') ?? '').slice(0, 60) }
    }
    const [dept, setDept] = useState(() => asked().dept)
    const [query, setQuery] = useState(() => asked().query)
    const bar = useRef<HTMLFormElement>(null)
    const list = useRef<HTMLDivElement>(null)
    const input = useRef<HTMLInputElement>(null)
    const timer = useRef<number | undefined>(undefined)
    /** what this component itself put in the address and has not yet seen come back */
    const own = useRef<string[]>([])
    const seen = useRef(address.toString())
    /** the person a link points at: /about/people#slug */
    const arrived = useSyncExternalStore(onHash, () => window.location.hash.slice(1), () => '')

    const q = searchKey(query)
    const inDept = (key: string) => !dept || dept === key
    const hit = (p: PersonView) => !q || p.keys.some(k => k.includes(q)) || p.languageKeys.some(k => k.startsWith(q) && q.length > 1)
    const on = (g: GroupView, p: PersonView) => inDept(g.key) && hit(p)
    const found = groups.flatMap(g => g.people.filter(p => on(g, p)))

    /** Writes the filter into the address, at once for a choice and after a pause while typing. */
    const put = (d: string, text: string, wait = 0) => {
        window.clearTimeout(timer.current)
        const write = () => {
            const u = new URL(window.location.href)
            if (d) u.searchParams.set('dept', d); else u.searchParams.delete('dept')
            if (text.trim()) u.searchParams.set('q', text.trim()); else u.searchParams.delete('q')
            if (u.search === window.location.search) return
            const next = u.searchParams.toString()
            own.current = next === seen.current ? [] : [...own.current, next]
            window.history.replaceState(null, '', u)
        }
        if (wait) timer.current = window.setTimeout(write, wait); else write()
    }
    useEffect(() => () => window.clearTimeout(timer.current), [])

    /** The names that stay fade in briefly, in order: filtering is repeated work, so nothing the visitor reads moves. */
    const rise = () => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const names = [...(list.current?.querySelectorAll<HTMLElement>('[data-up]') ?? [])].filter(n => n.offsetParent && n.getBoundingClientRect().top < window.innerHeight)
        names.forEach((n, i) => n.animate(
            [{ opacity: 0 }, { opacity: 1 }],
            { duration: 180, delay: Math.min(i, 6) * 20, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' },
        ))
    }

    /** Once the visitor is down among the names, a new filter starts them at the top of the result. */
    const settle = () => {
        const el = list.current
        const edge = bar.current?.getBoundingClientRect().bottom ?? 0
        if (el && el.getBoundingClientRect().top < edge - 1) el.scrollIntoView({ block: 'start', behavior: 'instant' })
    }

    const choose = (key: string) => {
        flushSync(() => setDept(key))
        put(key, query)
        settle()
        rise()
    }

    const type = (value: string) => {
        flushSync(() => setQuery(value))
        put(dept, value, 300)
        settle()
    }

    const reset = () => {
        flushSync(() => { setDept(''); setQuery('') })
        put('', '')
        rise()
        input.current?.focus({ preventScroll: true })
    }

    const go = (slug: string) => {
        const el = document.getElementById(slug)
        if (!el) return
        if (window.location.hash === `#${slug}`) el.scrollIntoView()
        else window.location.assign(`#${slug}`)
        el.querySelector('a')?.focus({ preventScroll: true })
    }

    const submit = (e: FormEvent) => {
        e.preventDefault()
        put(dept, query)
        // Enter in the name field goes to the first match
        if (query.trim() && found.length) go(found[0].slug)
    }

    // the address changed by something other than this filter (a link to this page, Back, Forward): follow it
    useEffect(() => {
        const now = address.toString()
        if (now === seen.current) return
        seen.current = now
        const mine = own.current.indexOf(now)
        if (mine >= 0) { own.current.splice(0, mine + 1); return }
        window.clearTimeout(timer.current)
        const next = asked()
        queueMicrotask(() => {
            flushSync(() => { setDept(next.dept); setQuery(next.query) })
            // the person the link names was folded away until now
            const slug = window.location.hash.slice(1)
            if (slug) document.getElementById(slug)?.scrollIntoView({ block: 'start', behavior: 'instant' })
        })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new address is followed
    }, [address])

    // a name typed before the scripts arrived is looked up now
    useEffect(() => {
        const early = input.current?.value ?? ''
        if (early !== query) queueMicrotask(() => type(early))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
    }, [])

    const status = q
        ? found.length ? t('status_found', { names: found.slice(0, 5).map(p => p.name).join(locale === 'cn' ? '、' : ', ') }) : t('none', { q: query.trim() })
        : dept ? t('status_dept', { department: groups.find(g => g.key === dept)?.title ?? '' }) : ''

    const all = [{ key: '', title: t('all') }, ...groups.map(g => ({ key: g.key, title: g.title }))]
    // the languages people work in, the most widely spoken first; shown only when enough people have them recorded
    const everyone = groups.flatMap(g => g.people)
    const spoken = everyone.filter(p => p.languages.length).length >= LANGUAGES_SHOWN_FROM
        ? [...new Set(everyone.flatMap(p => p.languages))].sort((a, b) => everyone.filter(p => p.languages.includes(b)).length - everyone.filter(p => p.languages.includes(a)).length)
        : []

    return (
        <div className={s.root} data-find={q || undefined}>
            <section className={`on-photo ${s.hero}`}>
                {photo}
                <div className={`wrap relative ${s.heroInner}`}>{heading}</div>
            </section>

            <form ref={bar} role="search" method="get" action={`${action}#names`} onSubmit={submit} className={s.bar}>
                {/* the form's first submit button is the one Enter uses: without JavaScript it keeps the department */}
                <button type="submit" name="dept" value={dept} tabIndex={-1} aria-hidden className="sr-only" />
                <div className={`wrap ${s.barInner}`}>
                    <div role="group" aria-label={t('filter')} className={s.depts}>
                        {all.map(d => (
                            <button
                                key={d.key}
                                type="submit"
                                name="dept"
                                value={d.key}
                                aria-pressed={dept === d.key}
                                className={s.dept}
                                onClick={e => { e.preventDefault(); choose(d.key); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest' }) }}
                            >
                                <span data-label={d.title}>{d.title}</span>
                            </button>
                        ))}
                    </div>
                    <div className={s.find}>
                        <Search size={18} strokeWidth={1.5} aria-hidden className="shrink-0 text-ink-soft" />
                        <input
                            ref={input}
                            type="search"
                            name="q"
                            value={query}
                            onChange={e => type(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Escape' && query) { e.preventDefault(); type('') } }}
                            aria-label={t(spoken.length ? 'find_lang' : 'find')}
                            placeholder={t(spoken.length ? 'find_lang' : 'find')}
                            autoComplete="off"
                            spellCheck={false}
                            enterKeyHint="search"
                            maxLength={60}
                        />
                        {query && (
                            <a
                                href={dept ? `${action}?dept=${dept}` : action}
                                aria-label={t('clear')}
                                onClick={e => { e.preventDefault(); type(''); input.current?.focus() }}
                                className="-mr-3 inline-flex size-11 shrink-0 items-center justify-center text-ink-soft hover:text-ink"
                            >
                                <X size={18} strokeWidth={1.5} aria-hidden />
                            </a>
                        )}
                    </div>
                </div>
                {spoken.length > 0 && (
                    <div role="group" aria-label={t('speaks')} className={`wrap ${s.langs}`}>
                        <span aria-hidden>{t('speaks')}</span>
                        {spoken.map(l => (
                            <button key={l} type="button" aria-pressed={query === l} onClick={() => type(query === l ? '' : l)} className={s.lang}>{l}</button>
                        ))}
                    </div>
                )}
                <p role="status" className="sr-only">{status}</p>
            </form>

            <div ref={list} id="names" className={s.results}>
                {groups.map(g => {
                    const hidden = !g.people.some(p => on(g, p))
                    return g.key === 'executive'
                        ? <Executive key={g.key} group={g} hidden={hidden} query={query} arrived={arrived} portrait={portrait} on={p => on(g, p)} />
                        : <Chapter key={g.key} group={g} hidden={hidden} query={query} arrived={arrived} on={p => on(g, p)} />
                })}
                {!found.length && (
                    <div className={`wrap ${s.none}`}>
                        <p className="text-h2">{t('none', { q: query.trim() })}</p>
                        <a href={action} onClick={e => { e.preventDefault(); reset() }} className="btn mt-8 inline-flex min-h-12 items-center rounded-sm bg-brand px-6 font-medium text-white hover:bg-brand-hover">
                            {t('show_all')}
                        </a>
                    </div>
                )}
            </div>
        </div>
    )
}

type SectionProps = { group: GroupView; hidden: boolean; query: string; arrived: string; on: (p: PersonView) => boolean }

/** The founder at full width with the portrait beside the name, then the directors. */
function Executive({ group, hidden, query, arrived, portrait, on }: SectionProps & { portrait: Props['portrait'] }) {
    const t = useTranslations('Site.people')
    const founder = group.people.find(p => p.founder)
    const others = group.people.filter(p => !p.founder)

    return (
        <section id={`dept-${group.key}`} hidden={hidden} aria-labelledby={`dept-${group.key}-title`} className={s.exec}>
            {founder && on(founder) && (
                <div id={founder.slug} data-arrived={arrived === founder.slug || undefined} className={s.founder}>
                    <div className={s.founderText}>
                        <h2 id={`dept-${group.key}-title`} className={s.founderTitle}>{group.title}</h2>
                        <div className={`mt-[clamp(20px,2.2vw,40px)] ${s.founderFit}`}>
                            <Link href={founder.href} className={s.founderLink}>
                                <span lang={founder.nameLang} className={s.founderName}>
                                    {founder.name.split(SURNAME).map((line, i) => (
                                        <Fragment key={i}>{i > 0 && ' '}<span className={s.clip}><span className={s.up} data-up>{line.replace('ศาสตราจารย์พิเศษ', '$&\u200b')}</span></span></Fragment>
                                    ))}
                                </span>
                                <span className="mt-[clamp(12px,1.4vw,22px)] block text-[clamp(1.1875rem,1rem+0.8vw,1.75rem)] leading-snug text-ink-soft">{founder.title}</span>
                                <span className={`mt-[clamp(16px,2vw,32px)] ${s.more}`}><span>{t('founder_link')}</span><ArrowRight size={20} strokeWidth={1.5} aria-hidden /></span>
                            </Link>
                        </div>
                    </div>
                    <div className={s.portrait}>
                        <div className={s.portraitRise}>
                            <div className={s.portraitImg}>
                                <Image src={portrait.src} alt={portrait.alt} fill loading="eager" sizes="(min-width: 1024px) 45vw, 100vw" />
                            </div>
                        </div>
                    </div>
                    <span aria-hidden className={s.brass} />
                </div>
            )}
            {founder && !on(founder) && <h2 id={`dept-${group.key}-title`} className={`wrap pt-10 ${s.founderTitle}`}>{group.title}</h2>}
            <ul className={`wrap ${s.list} ${others.some(on) ? 'pb-[clamp(24px,3vw,48px)]' : ''}`}>
                {others.map(p => (
                    <Row key={p.slug} person={p} on={on(p)} arrived={arrived} query={query} className={s.execRow} />
                ))}
            </ul>
        </section>
    )
}

/** A department: its photo, name and two links on the left; its people on the right, by rank, one per line. */
function Chapter({ group: g, hidden, query, arrived, on }: SectionProps) {
    const t = useTranslations('Site.people')
    const colon = useLocale() === 'cn' ? '：' : ': '
    const [opening, setOpening] = useState(false)
    const arm = () => setOpening(true)
    return (
        <section id={`dept-${g.key}`} hidden={hidden} aria-labelledby={`dept-${g.key}-title`} className={hidden ? undefined : s.chapter}>
            <div className={`on-photo ${s.panel}`}>
                {/* only the department being left names its photo: it becomes the one on the person's page */}
                <ViewTransition name={opening ? `dept-${g.key}` : undefined} share="photo" default="none">
                <div className={s.panelPhoto}>
                    {g.image && <Image src={g.image} alt="" fill quality={60} sizes="(min-width: 1024px) 70vw, 100vw" style={{ objectPosition: g.focus }} />}
                </div>
                </ViewTransition>
                <div className={s.panelText}>
                    <h2 id={`dept-${g.key}-title`} className={s.panelTitle}>{g.title}</h2>
                    <span aria-hidden className={s.panelLine} />
                    <p className={s.panelLinks}>
                        {g.serviceHref && <Link href={g.serviceHref}>{t('service')}<span className="sr-only">{colon}{g.title}</span></Link>}
                        <Link href={g.enquireHref}>{t('enquire')}<span className="sr-only">{colon}{g.title}</span></Link>
                    </p>
                </div>
            </div>
            <div className={s.names}>
                {g.tiers.map(tier => {
                    const people = g.people.filter(p => p.rank === tier.key)
                    return (
                        <div key={tier.key} data-rank={tier.key} data-step={tier.step} hidden={!people.some(on)} className={s.tier} onPointerDown={arm} onKeyDown={arm}>
                            <h3 lang={/^[A-Z]/.test(tier.label) ? 'en' : undefined} className={s.tierName}>{tier.label}</h3>
                            <ul className={s.list}>
                                {people.map(p => <Row key={p.slug} person={p} on={on(p)} arrived={arrived} query={query} />)}
                            </ul>
                        </div>
                    )
                })}
            </div>
        </section>
    )
}

/** A person. The row opens their page, and says so at its right end. */
function Row({ person: p, on, arrived, query, className }: { person: PersonView; on: boolean; arrived: string; query: string; className?: string }) {
    const t = useTranslations('Site.people')
    const comma = useLocale() === 'cn' ? '，' : ', '
    // only the row being opened names its portrait: it becomes the one on the person's page
    const [opening, setOpening] = useState(false)
    const arm = () => setOpening(true)
    return (
        <li id={p.elsewhere ? undefined : p.slug} data-off={!on || undefined} data-arrived={arrived === p.slug || undefined} className={`${s.row} ${className ?? ''}`}>
            <div className={s.fold}>
                <Link href={p.href} className={s.link} onPointerDown={arm} onKeyDown={arm}>
                    {p.portrait && (
                        <ViewTransition name={opening && !p.elsewhere ? `person-${p.slug}` : undefined} share="photo" default="none">
                            <span className={s.thumb}><Image src={p.portrait} alt="" fill quality={70} sizes="96px" /></span>
                        </ViewTransition>
                    )}
                    <span lang={p.nameLang} className={s.name}>
                        <span className={s.clip}><span className={s.up} data-up><Marked name={p.name} q={query} /></span></span>
                    </span>
                    {className && p.title && <span className={s.execTitle}><span className="sr-only">{comma}</span>{p.title}</span>}
                    <span className={s.ask}><span className="sr-only">{comma}</span>{t('profile')}<ArrowRight size={16} strokeWidth={1.5} aria-hidden /></span>
                </Link>
            </div>
        </li>
    )
}
