'use client'

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { useLocale, useTranslations } from 'next-intl'
import { ArrowRight, ArrowUpRight, Search, X } from 'lucide-react'
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTitle } from '@/components/ui/dialog'
import { Link, usePathname } from '@/i18n/navigation'
import { asLocale } from '@/lib/locale'
import type { SiteMenu } from '@/lib/menu'
import type { LocaleKey } from '@/data/practices'
import { longEnough, marks, prepare, search, type Found, type ResultType, type SearchRecord } from './match'

type Index = ReturnType<typeof prepare>

const PER_GROUP = 5
const cache = new Map<LocaleKey, Promise<Index>>()

/** Fetched the first time the dialog opens, then kept. The query itself never leaves the browser. */
function loadIndex(locale: LocaleKey) {
    const found = cache.get(locale)
    if (found) return found
    const loading = fetch(`/search/${locale}/index.json`)
        .then(r => (r.ok ? r.json() : Promise.reject(new Error(`search index ${r.status}`))))
        .then((records: SearchRecord[]) => prepare(records))
    cache.set(locale, loading)
    loading.catch(() => cache.delete(locale))
    return loading
}

/**
 * A result on this same page. Through history.pushState, which the router knows about: setting
 * location.hash would leave an entry it cannot come back to. The event tells the accordion to open.
 */
function goWithinPage(id: string) {
    const target = document.getElementById(id)
    if (location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`)
    target?.scrollIntoView()
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    if (!target || target.contains(document.activeElement)) return
    target.tabIndex = -1
    target.style.outline = 'none'
    target.focus({ preventScroll: true })
}

const RISE = 'animate-in fade-in-0 slide-in-from-bottom-2 duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)]'
const row = '-mx-3 min-h-12 px-3 transition-colors duration-100 hover:bg-tint focus-visible:bg-tint focus-visible:-outline-offset-2'
const heading = 'text-[1.125rem] leading-snug tracking-normal'

type Props = { menu: SiteMenu; open: boolean; onOpenChange: (open: boolean) => void; returnTo: RefObject<HTMLElement | null> }

export default function SearchDialog({ menu, open, onOpenChange, returnTo }: Props) {
    const t = useTranslations('Site.search')
    const panel = useRef<HTMLDivElement>(null)
    const leaving = useRef(false)

    const items = () => [...(panel.current?.querySelectorAll<HTMLElement>('[data-result]') ?? [])]

    // arrow keys walk the results; up from the first goes back to the box
    const onKeyDown = (e: KeyboardEvent) => {
        if (e.nativeEvent.isComposing || e.altKey || e.ctrlKey || e.metaKey) return
        const input = panel.current?.querySelector('input')
        const list = items()
        const at = document.activeElement
        const i = list.indexOf(at as HTMLElement)
        if (i < 0 && at !== input && at !== panel.current) return
        const to = e.key === 'ArrowDown' ? list[i + 1] : e.key === 'ArrowUp' ? (i <= 0 ? input : list[i - 1]) : null
        if (!to) return
        e.preventDefault()
        to.focus()
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogPortal>
                <DialogOverlay className="z-[60] bg-ink/45 duration-[160ms] supports-backdrop-filter:backdrop-blur-none" />
                <DialogPrimitive.Content
                    ref={panel}
                    aria-describedby={undefined}
                    onKeyDown={onKeyDown}
                    onOpenAutoFocus={e => { e.preventDefault(); leaving.current = false; panel.current?.querySelector('input')?.focus() }}
                    // closed by following a result: the new page takes the focus instead
                    onCloseAutoFocus={e => { e.preventDefault(); if (!leaving.current) returnTo.current?.focus({ preventScroll: true }) }}
                    // one height for every state, so nothing moves as results change
                    className="fixed inset-x-0 top-0 z-[60] h-dvh overflow-y-auto overscroll-contain bg-paper text-ink outline-none [scroll-padding-block:7rem_2rem] [scrollbar-gutter:stable] duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-closed:duration-[120ms] lg:h-[min(37rem,calc(100dvh-3rem))] lg:shadow-[0_24px_48px_-24px_rgba(19,32,26,0.35)]"
                >
                    <DialogTitle className="sr-only">{t('label')}</DialogTitle>
                    <Body menu={menu} onGo={() => { leaving.current = true; onOpenChange(false) }} items={items} />
                </DialogPrimitive.Content>
            </DialogPortal>
        </Dialog>
    )
}

function Body({ menu, onGo, items }: { menu: SiteMenu; onGo: () => void; items: () => HTMLElement[] }) {
    const t = useTranslations('Site')
    const locale = asLocale(useLocale())
    const pathname = usePathname()
    const input = useRef<HTMLInputElement>(null)
    const [index, setIndex] = useState<Index | 'failed' | null>(null)
    const [value, setValue] = useState('')
    // what is searched for: while a Chinese or Thai input method is composing it waits for the finished word
    const [query, setQuery] = useState('')
    const [opened, setOpened] = useState<ResultType[]>([])
    const [status, setStatus] = useState('')
    const [narrow] = useState(() => window.matchMedia('(max-width: 639px)').matches)

    useEffect(() => {
        let on = true
        loadIndex(locale).then(i => on && setIndex(i), () => on && setIndex('failed'))
        return () => { on = false }
    }, [locale])

    const asked = longEnough(query)
    const found = useMemo(
        () => (Array.isArray(index) && longEnough(query) ? search(index, query, locale) : null),
        [index, query, locale],
    )

    const change = (text: string, composing: boolean) => {
        setValue(text)
        if (composing) return
        setQuery(text)
        setOpened([])
        input.current?.closest('[role=dialog]')?.scrollTo({ top: 0, behavior: 'instant' })
    }

    // read out once the typing pauses, not on every letter
    const message = asked && found ? (found.total ? t('search.count', { count: found.total }) : t.markup('search.none', { link: c => c })) : ''
    useEffect(() => {
        const id = window.setTimeout(() => setStatus(message), 400)
        return () => window.clearTimeout(id)
    }, [message])

    const go = (href: string) => (e: MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        const [path, hash] = href.split('#')
        if (hash && path === pathname) {
            e.preventDefault()
            window.setTimeout(() => goWithinPage(hash), 160)
        }
        onGo()
    }

    // "Show all" gives its place, and the focus, to the first result it adds
    const showAll = (type: ResultType, button: HTMLElement) => {
        const at = items().indexOf(button)
        flushSync(() => setOpened(o => [...o, type]))
        items()[at]?.focus()
    }

    const view = index === 'failed' ? 'failed' : !asked || !found ? 'empty' : found.total ? 'results' : 'none'

    return (
        <>
            <form
                role="search"
                className="sticky top-0 z-10 bg-paper"
                onSubmit={e => { e.preventDefault(); items()[0]?.focus() }}
            >
                <div className="wrap flex min-h-20 items-center gap-1 border-b border-rule-strong transition-[border-color,box-shadow] duration-150 has-[input:focus-visible]:border-brand has-[input:focus-visible]:shadow-[inset_0_-1px_0_var(--color-brand)] sm:gap-3 lg:min-h-24">
                    <Search size={22} strokeWidth={1.5} aria-hidden className="mr-2 shrink-0 text-ink-soft max-sm:hidden" />
                    <input
                        ref={input}
                        type="text"
                        inputMode="search"
                        enterKeyHint="search"
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck={false}
                        aria-label={t('search.label')}
                        placeholder={t(narrow ? 'search.placeholder_short' : 'search.placeholder')}
                        value={value}
                        onChange={e => change(e.target.value, (e.nativeEvent as InputEvent).isComposing)}
                        onCompositionEnd={e => change(e.currentTarget.value, false)}
                        className="h-14 min-w-0 flex-1 bg-transparent font-heading text-[clamp(1.25rem,1rem+1.2vw,2rem)] text-ellipsis outline-none placeholder:text-ink-soft/80"
                    />
                    <span aria-hidden className="shrink-0 whitespace-nowrap text-[0.9375rem] tabular-nums text-ink-soft max-sm:hidden">
                        {view === 'results' && found && t('search.count', { count: found.total })}
                    </span>
                    {value && (
                        <button type="button" onClick={() => { change('', false); input.current?.focus() }} className="min-h-11 min-w-11 shrink-0 cursor-pointer px-2 text-[0.9375rem] font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                            {t('search.clear')}
                        </button>
                    )}
                    <DialogClose className="-mr-2.5 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center" aria-label={t('search.close')}>
                        <X size={24} strokeWidth={1.5} aria-hidden />
                    </DialogClose>
                </div>
                <p role="status" className="sr-only">{status}</p>
            </form>

            {/* scrolling the results puts a phone's keyboard away. It rises once, as the dialog opens: what typing
                changes underneath appears in place, so nothing moves while it is being read. */}
            <div className={`wrap pb-[35svh] pt-8 lg:pb-12 lg:pt-10 ${RISE}`} onTouchMove={() => { if (document.activeElement === input.current) input.current?.blur() }}>
                {view === 'empty' && <Empty go={go} menu={menu} />}

                {view === 'results' && found && (
                    <Results found={found} opened={opened} go={go} onShowAll={showAll} />
                )}

                {view === 'none' && (
                    <>
                        <p className="max-w-[40ch] text-h3 leading-[1.5]">
                            {t.rich('search.none', { link: c => <Link data-result href="/contact#enquire" prefetch={false} onClick={go('/contact#enquire')} className="inline-flex min-h-11 items-center whitespace-nowrap underline decoration-gold decoration-2 underline-offset-[6px] hover:decoration-current">{c}</Link> })}
                        </p>
                        {/* nothing matched: the places to start that showed before typing, so there is always a next step */}
                        <div className="mt-10 border-t border-rule pt-8">
                            <Empty go={go} menu={menu} />
                        </div>
                    </>
                )}

                {view === 'failed' && (
                    <p className="max-w-[40ch] text-h3 leading-[1.5]">
                        {t.rich('search.failed', { link: c => <Link data-result href="/expertise" prefetch={false} onClick={go('/expertise')} className="inline-flex min-h-11 items-center whitespace-nowrap underline decoration-gold decoration-2 underline-offset-[6px] hover:decoration-current">{c}</Link> })}
                    </p>
                )}
            </div>
        </>
    )
}

type Go = (href: string) => (e: MouseEvent) => void

/** Before anything is typed: the online enquiries, the four situations, and the guided route. */
function Empty({ go, menu }: { go: Go; menu: SiteMenu }) {
    const t = useTranslations('Site')
    const line = `${row} flex items-center py-2 text-[1.0625rem]`

    return (
        <div className="grid grid-cols-1 gap-x-10 gap-y-9 lg:grid-cols-12">
            <section className="lg:col-span-4">
                <h2 className={heading}>{t('search.prescreen')}</h2>
                <ul className="mt-3 border-t border-rule">
                    {menu.online.map(p => (
                        <li key={p.key} className="border-b border-rule"><Link data-result href={`/prescreen/${p.slug}`} prefetch={false} onClick={go(`/prescreen/${p.slug}`)} className={line}>{p.short}</Link></li>
                    ))}
                </ul>
            </section>
            <section className="lg:col-span-4">
                <h2 className={heading}>{t('search.service')}</h2>
                <ul className="mt-3 border-t border-rule">
                    {menu.groups.map(g => (
                        <li key={g.key} className="border-b border-rule"><Link data-result href={`/expertise#${g.key}`} prefetch={false} onClick={go(`/expertise#${g.key}`)} className={line}>{g.title}</Link></li>
                    ))}
                </ul>
            </section>
            <section className="lg:col-span-4">
                <h2 className={heading}>{t('finder.link')}</h2>
                <div className="mt-3 border-y border-rule">
                    <Link data-result href="/start" prefetch={false} onClick={go('/start')} className={`${line} group justify-between gap-4 font-medium`}>
                        {t('finder.title')}
                        <ArrowRight size={18} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                </div>
            </section>
        </div>
    )
}

type ResultsProps = { found: Found; opened: ResultType[]; go: Go; onShowAll: (type: ResultType, button: HTMLElement) => void }

function Results({ found, opened, go, onShowAll }: ResultsProps) {
    const t = useTranslations('Site')

    return (
        <div className="flex flex-col gap-y-9">
            {found.groups.map(({ type, records }) => {
                const shown = opened.includes(type) ? records : records.slice(0, PER_GROUP)
                return (
                    <section key={type} aria-labelledby={`search-${type}`} className="grid grid-cols-1 gap-x-6 lg:grid-cols-12">
                        <h2 id={`search-${type}`} className={`${heading} mb-3 lg:col-span-2 lg:mb-0 lg:pt-3`}>{t(`search.${type}`)}</h2>
                        <div className="lg:col-span-10">
                            <ul className="border-t border-rule">
                                {shown.map(r => (
                                    <li key={`${r.href} ${r.title}`} className="border-b border-rule">
                                        <Result record={r} tokens={found.tokens} go={go} />
                                    </li>
                                ))}
                            </ul>
                            {records.length > shown.length && (
                                <button data-result type="button" onClick={e => onShowAll(type, e.currentTarget)} className="mt-1 min-h-11 cursor-pointer text-[0.9375rem] font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                                    {t('search.more', { count: records.length })}
                                </button>
                            )}
                        </div>
                    </section>
                )
            })}
        </div>
    )
}

function Result({ record: r, tokens, go }: { record: SearchRecord; tokens: Found['tokens']; go: Go }) {
    const props = { 'data-result': true, href: r.href, onClick: go(r.href), className: `${row} grid grid-cols-1 items-baseline gap-x-8 py-3 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]` }
    const away = r.href.startsWith('http')
    const inside = (
        <>
            <span lang={r.lang} className="text-[1.0625rem] font-medium leading-snug"><Marked text={r.title} tokens={tokens} /></span>
            <span className="flex items-baseline justify-between gap-4 text-[0.9375rem] leading-snug text-ink-soft max-lg:mt-0.5">
                <span>
                    {/* the note is marked only when it is the reason for the result */}
                    {r.note && (marks(r.title, tokens).length ? r.note : <Marked text={r.note} tokens={tokens} />)}
                </span>
                {away && <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden className="shrink-0 self-center" />}
            </span>
        </>
    )
    return away ? <a {...props}>{inside}</a> : <Link {...props} prefetch={false}>{inside}</Link>
}

function Marked({ text, tokens }: { text: string; tokens: Found['tokens'] }) {
    const parts = marks(text, tokens)
    if (!parts.length) return text
    return (
        <>
            {parts.map(([a, b], i) => (
                <span key={a}>{text.slice(i ? parts[i - 1][1] : 0, a)}<mark className="bg-gold/25 text-inherit">{text.slice(a, b)}</mark></span>
            ))}
            {text.slice(parts[parts.length - 1][1])}
        </>
    )
}
