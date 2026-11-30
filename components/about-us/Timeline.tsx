'use client'

import { useMotionValueEvent, useScroll } from 'motion/react'
import Image from 'next/image'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import s from './about.module.css'

export type Stop = {
    big: string
    /** what follows the numeral, small (Chinese) */
    unit: string
    /** usually one; `label` is the year as each language writes it, `shown` also under the line */
    events: { label: string; shown: boolean; text: string }[]
}

/**
 * The dates as a journey: on a wide screen the section stands still while the years travel past and a brass
 * line draws itself through them. CSS does the moving where the browser can tie animations to scrolling; this
 * script lights each year as the line reaches it, and moves the track in browsers that cannot. On phones,
 * without JavaScript and with reduced motion it is a plain list. All layout lives in about.module.css.
 */
export default function Timeline({ stops, head, photo }: { stops: Stop[]; head: ReactNode; photo: string }) {
    const section = useRef<HTMLElement>(null)
    const track = useRef<HTMLOListElement>(null)
    const { scrollYProgress: across } = useScroll({ target: section, offset: ['start start', 'end end'] })
    const { scrollYProgress: down } = useScroll({ target: track, offset: ['start 0.75', 'end 0.6'] })
    const apply = useRef<() => void>(() => {})

    useEffect(() => {
        const el = section.current
        const ol = track.current
        if (!el || !ol) return
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
        const items = [...ol.querySelectorAll<HTMLElement>('li')]
        let wideLayout = false
        let starts: number[] = []
        let total = 1
        let view = 1

        const measure = () => {
            wideLayout = getComputedStyle(ol).getPropertyValue('--layout').trim() === 'wide'
            starts = items.map(li => (wideLayout ? li.offsetLeft : li.offsetTop))
            total = wideLayout ? ol.scrollWidth : ol.offsetHeight
            view = ol.parentElement?.clientWidth ?? 1
        }
        apply.current = () => {
            const v = calm.matches ? 1 : wideLayout ? across.get() : down.get()
            // the tip of the line starts a third of the way across the screen and reaches its edge with the last year
            const onScreen = wideLayout ? 0.34 + 0.66 * v : v
            const tip = wideLayout ? view * onScreen + (total - view) * v : total * v
            el.style.setProperty('--p', v.toFixed(4))
            el.style.setProperty('--tip', onScreen.toFixed(4))
            items.forEach((li, i) => li.toggleAttribute('data-lit', calm.matches || tip >= starts[i] - 1))
        }
        const refresh = () => { measure(); apply.current() }
        refresh()
        el.setAttribute('data-live', '')
        const ro = new ResizeObserver(refresh)
        ro.observe(ol)
        ro.observe(el)
        calm.addEventListener('change', refresh)
        return () => { ro.disconnect(); calm.removeEventListener('change', refresh) }
    }, [across, down])

    useMotionValueEvent(across, 'change', () => apply.current())
    useMotionValueEvent(down, 'change', () => apply.current())

    return (
        <section ref={section} className={`on-dark ${s.time}`} style={{ '--n': stops.reduce((n, t) => n + (t.events.length > 1 ? 1.5 : 1), 0) } as CSSProperties}>
            <div className={s.timeStage}>
                <div className={s.timePhoto} aria-hidden>
                    <Image src={photo} alt="" fill sizes="140vw" quality={60} className="object-cover object-bottom" />
                </div>
                <div className={`wrap ${s.timeHead}`}>{head}</div>
                <div className={s.timeView}>
                    <ol ref={track} role="list" className={s.track}>
                        {stops.map(t => (
                            <li key={t.big} className={s.stop} data-events={t.events.length}>
                                <p className={s.year}>
                                    <span className="sr-only">{t.events[0].label}</span>
                                    <span aria-hidden>
                                        {t.big}
                                        {t.unit && <small>{t.unit}</small>}
                                    </span>
                                </p>
                                <div className={s.stopText}>
                                    {t.events.map((e, i) => (
                                        <div key={e.label} className={s.event}>
                                            {/* the first label is already said with the numeral */}
                                            {e.shown && <p aria-hidden={i === 0 || undefined} className={s.spanLabel}>{e.label}</p>}
                                            <p>{e.text}</p>
                                        </div>
                                    ))}
                                </div>
                            </li>
                        ))}
                    </ol>
                    <span aria-hidden className={s.line} />
                </div>
            </div>
        </section>
    )
}
