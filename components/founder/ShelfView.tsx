'use client'

import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { useLocale } from 'next-intl'
import s from './founder.module.css'

export type Book = {
    id: number
    titleTh: string
    thai: boolean
    title: string | null
    year: string | null
    foot: string | null
    note: string | null
    ebook: boolean
    /** where this edition opens in the Dej-Udom Library */
    href: string | null
    tone: 'green' | 'moss' | 'stone' | 'paper' | 'brass'
    w: number
    h: number
    lean: boolean
    volumes: { title: string; numbers: string[] } | null
}
export type Subject = { id: string; label: string; books: Book[] }
type Text = { title: string; note: string; intro: string; label: string; keys: string; show: string; hide: string; listLabel: string; library: string; libraryUrl: string; read: string; newTab: string }

/** Where the second shelf starts on screens too narrow for one (tablets). */
const BREAK_AFTER = 3

function Title({ book, className }: { book: Book; className?: string }) {
    return <span lang={book.thai ? 'th' : 'en'} className={`${book.thai ? s.thai : ''} ${className ?? ''}`}>{book.titleTh}</span>
}

/**
 * The published works as a shelf of drawn spines. Pointing at a spine, tapping it or reaching it with the
 * arrow keys lifts it and shows its details under the shelf; the same works are in the plain list below.
 */
export default function ShelfView({ subjects, text }: { subjects: Subject[]; text: Text }) {
    const comma = useLocale() === 'cn' ? '，' : ', '
    const books = subjects.flatMap(g => g.books)
    const [active, setActive] = useState(1)
    const [list, setList] = useState(false)
    const refs = useRef<(HTMLButtonElement | null)[]>([])
    const timer = useRef<number | undefined>(undefined)
    const book = books[active]
    const subject = subjects.find(g => g.books.some(b => b.id === active))

    const onKey = (e: KeyboardEvent) => {
        const to = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: books.length - 1 }[e.key]
        if (to === undefined) return
        e.preventDefault()
        const next = Math.max(0, Math.min(books.length - 1, to))
        setActive(next)
        refs.current[next]?.focus()
    }
    // a pointer crossing the shelf on its way elsewhere should not flip through every book
    const hover = (id: number) => {
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setActive(id), 70)
    }

    const row = (groups: Subject[], key: string) => (
        <div key={key} className={s.row}>
            {groups.map(g => (
                <div key={g.id} role="group" aria-label={g.label} className={s.group} style={{ '--w': g.books.reduce((n, b) => n + b.w, 0) } as CSSProperties}>
                    <div className={s.books}>
                        {g.books.map(b => (
                            <div key={b.id} className={s.slot} data-lean={b.lean || undefined} style={{ '--w': b.w, '--h': b.h, '--i': b.id } as CSSProperties}>
                                <button
                                    ref={el => { refs.current[b.id] = el }}
                                    type="button"
                                    tabIndex={b.id === active ? 0 : -1}
                                    aria-pressed={b.id === active}
                                    aria-controls="shelf-panel"
                                    data-tone={b.tone}
                                    data-ebook={b.ebook || undefined}
                                    className={b.volumes ? s.set : s.spine}
                                    onClick={() => setActive(b.id)}
                                    onFocus={() => setActive(b.id)}
                                    onPointerEnter={e => { if (e.pointerType === 'mouse') hover(b.id) }}
                                    onPointerLeave={() => window.clearTimeout(timer.current)}
                                >
                                    {b.volumes ? (
                                        <>
                                            <span className="sr-only"><Title book={b} /></span>
                                            {b.volumes.numbers.map(n => (
                                                <span key={n} aria-hidden className={s.volume} data-tone={b.tone}>
                                                    <span lang="th" className={`${s.spineTitle} ${s.thai}`}>{b.volumes?.title}</span>
                                                    <span className={s.foot}>{n}</span>
                                                </span>
                                            ))}
                                        </>
                                    ) : (
                                        <>
                                            <Title book={b} className={s.spineTitle} />
                                            <span aria-hidden className={s.foot}>{b.foot}</span>
                                        </>
                                    )}
                                    {b.title && <span className="sr-only">{comma}{b.title}</span>}
                                </button>
                            </div>
                        ))}
                    </div>
                    <p className={s.label}>{g.label}</p>
                </div>
            ))}
        </div>
    )

    return (
        <section id="publications" aria-labelledby="shelf-title" className={s.shelf}>
            <div className={`on-dark ${s.wall}`}>
                <div className={`wrap ${s.wallHead}`}>
                    <h2 id="shelf-title" className="section-rule text-h2">{text.title}</h2>
                    <div className={s.wallNote}>
                        <p>{text.note}</p>
                        <a href={text.libraryUrl} target="_blank" rel="noopener" className={s.library}><span>{text.library}</span><ArrowUpRight size={18} strokeWidth={1.5} aria-hidden /><span className="sr-only"> ({text.newTab})</span></a>
                    </div>
                </div>
                <p id="shelf-keys" className="sr-only">{text.keys}</p>
                <div className={s.rail}>
                    <div role="group" aria-label={text.label} aria-describedby="shelf-keys" onKeyDown={onKey} className={`wrap ${s.rows}`}>
                        {row(subjects.slice(0, BREAK_AFTER), 'a')}
                        {row(subjects.slice(BREAK_AFTER), 'b')}
                    </div>
                </div>
            </div>

            <div className={s.desk}>
                <div className="wrap">
                    <div id="shelf-panel" aria-live="polite" aria-atomic="true" className={s.panelBox}>
                        <div key={active} className={s.details}>
                            <p className={s.detailYear}>{book.year}</p>
                            <div>
                                <p className={s.detailTitle}><Title book={book} /></p>
                                {book.title && <p className={s.detailText}>{book.title}</p>}
                                <p className={s.detailNote}><span>{subject?.label}</span>{book.note && <span>{book.note}</span>}</p>
                                {book.href && <a href={book.href} target="_blank" rel="noopener" className={s.read}><span>{text.read}</span><ArrowUpRight size={18} strokeWidth={1.5} aria-hidden /><span className="sr-only">{comma}{book.titleTh}{comma}{text.newTab}</span></a>}
                            </div>
                        </div>
                    </div>
                    <div className={s.deskFoot}>
                        <p>{text.intro}</p>
                        <button type="button" aria-expanded={list} aria-controls="shelf-list" onClick={() => setList(v => !v)} className={`btn ${s.toggle}`}>
                            {list ? text.hide : text.show}
                            <ChevronDown size={18} strokeWidth={1.75} aria-hidden className={`transition-transform duration-200 ${list ? 'rotate-180' : ''}`} />
                        </button>
                    </div>
                    {/* without JavaScript the list is simply open (see the module's scripting query) */}
                    <div id="shelf-list" data-open={list} role="region" aria-label={text.listLabel} className={s.list}>
                        {subjects.map(g => (
                            <div key={g.id} className={s.listGroup}>
                                <h3 className={s.listTitle}>{g.label}</h3>
                                <ul>
                                    {g.books.map(b => (
                                        <li key={b.id} className={s.listItem}>
                                            <p className={s.listYear}>{b.year}</p>
                                            <div>
                                                <p><Title book={b} /></p>
                                                {b.title && <p className={s.listText}>{b.title}</p>}
                                                {b.note && <p className={s.listNote}>{b.note}</p>}
                                                {b.href && <a href={b.href} target="_blank" rel="noopener" className={s.read}><span>{text.read}</span><ArrowUpRight size={16} strokeWidth={1.5} aria-hidden /><span className="sr-only">{comma}{b.titleTh}{comma}{text.newTab}</span></a>}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}
