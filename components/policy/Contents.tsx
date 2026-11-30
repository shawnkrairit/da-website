'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import s from './policy.module.css'

type Props = { label: string; print: string; items: { id: string; label: string }[] }

const never = () => () => {}

/** The contents list beside the document. Its brass line runs down to the section being read. */
export default function Contents({ label, print, items }: Props) {
    const list = useRef<HTMLOListElement>(null)
    const [current, setCurrent] = useState<{ id: string; share: number } | null>(null)
    const hydrated = useSyncExternalStore(never, () => true, () => false)

    useEffect(() => {
        const sections = items.map(i => document.getElementById(i.id)).filter(el => el !== null)
        // the observer only says when to look: the current section is the last one that has reached the zone
        const io = new IntersectionObserver(() => {
            const id = sections.findLast(el => el.getBoundingClientRect().top <= window.innerHeight * 0.35)?.id
            const link = id ? list.current?.querySelector<HTMLElement>(`a[href="#${id}"]`) : null
            const item = link?.parentElement
            setCurrent(id && item && list.current ? { id, share: (item.offsetTop + item.offsetHeight) / list.current.offsetHeight } : null)
        }, { rootMargin: '-25% 0px -65% 0px' })
        sections.forEach(el => io.observe(el))
        return () => io.disconnect()
    }, [items])

    return (
        <div className={s.contents}>
            <nav aria-label={label}>
                <ol ref={list} className="relative border-l border-rule">
                    <li aria-hidden className={s.progress} style={{ transform: `scaleY(${current?.share ?? 0})` }} />
                    {items.map(i => (
                        <li key={i.id}>
                            <a
                                href={`#${i.id}`}
                                aria-current={current?.id === i.id ? 'location' : undefined}
                                className="flex min-h-11 items-center py-1.5 pl-5 pr-2 text-[0.9375rem] leading-snug text-ink-soft transition-colors duration-150 hover:text-ink aria-[current]:font-medium aria-[current]:text-ink"
                            >
                                {i.label}
                            </a>
                        </li>
                    ))}
                </ol>
            </nav>
            {/* printing needs a script, so the button appears only once there is one */}
            {hydrated && (
                <button
                    type="button"
                    onClick={() => window.print()}
                    className="mt-4 inline-flex min-h-11 cursor-pointer items-center text-[0.9375rem] font-medium underline decoration-rule-strong underline-offset-[6px] transition-colors duration-150 hover:decoration-current"
                >
                    {print}
                </button>
            )}
        </div>
    )
}
