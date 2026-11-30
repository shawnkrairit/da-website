'use client'

import { useEffect, useState } from 'react'
import s from './article.module.css'

type Props = { label: string; items: { id: string; title: string }[]; lang?: string }

/** The article's own index. The section being read is marked. */
export default function Contents({ label, items, lang }: Props) {
    const [current, setCurrent] = useState('')

    useEffect(() => {
        const heads = items.map(i => document.getElementById(i.id)).filter(el => el !== null)
        let frame = 0
        const look = () => {
            frame = 0
            setCurrent(heads.findLast(el => el.getBoundingClientRect().top <= window.innerHeight * 0.4)?.id ?? '')
        }
        const ask = () => { frame ||= requestAnimationFrame(look) }
        ask()
        window.addEventListener('scroll', ask, { passive: true })
        window.addEventListener('resize', ask)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener('scroll', ask)
            window.removeEventListener('resize', ask)
        }
    }, [items])

    return (
        <nav aria-label={label}>
            <ul className={s.index} lang={lang}>
                {items.map(i => (
                    <li key={i.id}><a href={`#${i.id}`} aria-current={current === i.id ? 'location' : undefined}>{i.title}</a></li>
                ))}
            </ul>
        </nav>
    )
}
