'use client'

import { useEffect, useState } from 'react'
import s from './service.module.css'

type Props = { label: string; items: { id: string; label: string }[] }

/** The page's own index: it belongs to the photo's foot, then stays under the header and marks the section on screen. */
export default function SectionBar({ label, items }: Props) {
    const [current, setCurrent] = useState('')

    useEffect(() => {
        const sections = items.map(i => document.getElementById(i.id)).filter(el => el !== null)
        // the observer only says when to look: the current section is the last one that has reached the zone
        const io = new IntersectionObserver(() => {
            setCurrent(sections.findLast(el => el.getBoundingClientRect().top <= window.innerHeight * 0.4)?.id ?? '')
        }, { rootMargin: '-30% 0px -60% 0px' })
        sections.forEach(el => io.observe(el))
        return () => io.disconnect()
    }, [items])

    return (
        <nav aria-label={label} className={s.bar}>
            <ul className={`wrap ${s.barList}`}>
                {items.map(i => (
                    <li key={i.id}>
                        <a href={`#${i.id}`} aria-current={current === i.id ? 'location' : undefined} className={s.barLink}>
                            <span data-label={i.label}>{i.label}</span>
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    )
}
