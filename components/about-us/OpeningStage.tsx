'use client'

import { useMotionValueEvent, useScroll, useSpring } from 'motion/react'
import Image from 'next/image'
import { useEffect, useRef, type CSSProperties, type FocusEvent, type ReactNode } from 'react'
import { DIGIT_H, type Lockup } from './numerals'
import s from './about.module.css'

type Props = {
    wide: Lockup
    tall: Lockup
    photo: string
    line: ReactNode
    foot: ReactNode
    principle: ReactNode
}

/** the zoom uses this share of the scroll; the rest belongs to the sentence over the photograph */
const ZOOM_END = 0.64
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const inOut = (v: number) => (v < 0.5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2)
/** the sheet of paper around the numerals: big enough to cover any screen at any zoom */
const SHEET = 'M-4500-4500H7500V6000H-4500Z'

function Cutout({ lockup, className }: { lockup: Lockup; className: string }) {
    return (
        <svg
            viewBox={`0 0 ${lockup.w} ${lockup.h}`}
            className={`${s.cutout} ${className}`}
            style={{ '--ratio': lockup.w / lockup.h } as CSSProperties}
            aria-hidden
            focusable="false"
        >
            <g data-zoom>
                <path fill="#fff" fillRule="evenodd" d={SHEET + lockup.digits.map(g => g.d).join('')} />
                {lockup.digits.map((g, i) => (
                    <rect key={i} className={s.cover} style={{ '--i': i } as CSSProperties} x={g.x - 8} y={g.y - 8} width={g.w + 16} height={DIGIT_H + 16} fill="#fff" />
                ))}
            </g>
        </svg>
    )
}

/**
 * The year is cut out of a sheet of white paper over a Bangkok photograph. Scrolling goes in through one
 * numeral until the photograph fills the screen and one sentence stands on it. Only the zoom is script:
 * without it, or with reduced motion, the year and then the sentence over the photograph simply follow
 * one another (see .opening in about.module.css).
 */
export default function OpeningStage({ wide, tall, photo, line, foot, principle }: Props) {
    const section = useRef<HTMLElement>(null)
    const stage = useRef<HTMLDivElement>(null)
    const apply = useRef<(p: number) => void>(() => {})
    const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
    const p = useSpring(scrollYProgress, { stiffness: 260, damping: 44, mass: 0.5, restDelta: 0.0005 })

    useEffect(() => {
        const st = stage.current
        if (!st) return
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
        type Cut = { svg: SVGSVGElement; g: SVGGElement; ax: number; ay: number; dx: number; dy: number; max: number }
        let cuts: Cut[] = []

        const measure = () => {
            const box = st.getBoundingClientRect()
            cuts = [...st.querySelectorAll<SVGSVGElement>('svg')].flatMap((svg, i) => {
                const r = svg.getBoundingClientRect()
                const { w, anchor } = i === 0 ? wide : tall
                const g = svg.querySelector<SVGGElement>('[data-zoom]')
                if (!r.width || !g) return []
                const k = r.width / w
                return [{
                    svg, g, ax: anchor.x, ay: anchor.y,
                    dx: (box.left + box.width / 2 - r.left) / k - anchor.x,
                    dy: (box.top + box.height / 2 - r.top) / k - anchor.y,
                    max: (Math.hypot(box.width, box.height) / 2 / (anchor.r * k)) * 1.15,
                }]
            })
        }

        apply.current = v => {
            if (calm.matches) v = 0
            st.style.setProperty('--p', v.toFixed(4))
            st.toggleAttribute('data-moved', v > 0.02)
            const z = clamp(v / ZOOM_END)
            const pan = inOut(z)
            cuts.forEach(c => {
                // equal scroll, equal growth: an exponential zoom keeps the same speed from start to end
                const k = c.max ** z
                c.g.setAttribute('transform', z === 0 ? '' : `translate(${c.ax + c.dx * pan} ${c.ay + c.dy * pan}) scale(${k}) translate(${-c.ax} ${-c.ay})`)
                c.svg.style.visibility = z >= 1 ? 'hidden' : ''
            })
        }

        const refresh = () => { measure(); apply.current(p.get()) }
        refresh()
        const ro = new ResizeObserver(refresh)
        ro.observe(st)
        calm.addEventListener('change', refresh)
        return () => { ro.disconnect(); calm.removeEventListener('change', refresh) }
    }, [wide, tall, p])

    useMotionValueEvent(p, 'change', v => apply.current(v))

    // a keyboard visitor who tabs back to the page index while the zoom hides it is taken back to it
    const onFocus = (e: FocusEvent) => {
        if (e.target instanceof HTMLElement && e.target.matches(':focus-visible') && p.get() > 0.1) {
            window.scrollTo({ top: 0 })
        }
    }

    return (
        <section ref={section} className={s.opening}>
            <div ref={stage} className={s.stage}>
                <div className={s.stagePhoto} aria-hidden>
                    <Image src={photo} alt="" fill priority quality={60} sizes="(max-aspect-ratio: 4/3) 134svh, 100vw" className="object-cover" />
                </div>
                <div className={s.stageShade} aria-hidden />
                <div className={s.sheet}>
                    <div className={`wrap ${s.sheetInner}`}>
                        {line}
                        <div className={s.lockup}>
                            <Cutout lockup={wide} className={s.wide} />
                            <Cutout lockup={tall} className={s.tall} />
                        </div>
                        <div className={s.foot} onFocus={onFocus}>{foot}</div>
                    </div>
                </div>
                <div className={s.principle}>
                    <div className="wrap">{principle}</div>
                </div>
            </div>
        </section>
    )
}
