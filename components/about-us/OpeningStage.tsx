'use client'

import { useMotionValueEvent, useScroll } from 'motion/react'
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

/** the zoom uses this share of the short scroll; the rest belongs to the sentence over the photograph */
const ZOOM_END = 0.6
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
 * The first screen: the year cut out of a sheet of white paper over a Bangkok photograph. A short scroll (40svh,
 * see .opening in about.module.css) goes in through one numeral until the photograph fills the screen and one
 * sentence stands on it; then the page moves on to the firm. The zoom follows the scroll exactly, with no
 * smoothing, and runs only while CSS pins the stage (where scripts run and motion is welcome). Otherwise, and
 * with reduced motion, the year and then the sentence over the photograph simply follow one another, still.
 */
export default function OpeningStage({ wide, tall, photo, line, foot, principle }: Props) {
    const section = useRef<HTMLElement>(null)
    const stage = useRef<HTMLDivElement>(null)
    const progress = useRef(0)
    const apply = useRef<(y: number) => void>(() => {})
    const { scrollY } = useScroll()

    useEffect(() => {
        const sec = section.current
        const st = stage.current
        if (!sec || !st) return
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
        type Cut = { svg: SVGSVGElement; g: SVGGElement; ax: number; ay: number; dx: number; dy: number; max: number }
        let cuts: Cut[] = []
        // where the pin begins, and how far it holds (0 when the stage is not pinned: then nothing moves)
        let start = 0
        let span = 0

        const measure = () => {
            const css = getComputedStyle(st)
            span = css.position === 'sticky' ? sec.offsetHeight - st.offsetHeight : 0
            start = sec.getBoundingClientRect().top + window.scrollY - (parseFloat(css.top) || 0)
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

        apply.current = y => {
            const v = span > 0 ? clamp((y - start) / span) : 0
            progress.current = v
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

        const refresh = () => { measure(); apply.current(window.scrollY) }
        refresh()
        // the year takes the room the line leaves, so a late font or a new wrap resizes it without resizing the stage
        const ro = new ResizeObserver(refresh)
        ro.observe(st)
        st.querySelectorAll('svg').forEach(svg => ro.observe(svg))
        calm.addEventListener('change', refresh)
        return () => { ro.disconnect(); calm.removeEventListener('change', refresh) }
    }, [wide, tall])

    useMotionValueEvent(scrollY, 'change', y => apply.current(y))

    // a keyboard visitor who tabs back to the page index once it has faded is taken back to it
    const onFocus = (e: FocusEvent) => {
        if (e.target instanceof HTMLElement && e.target.matches(':focus-visible') && progress.current > 0.04) {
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
                        <div className={s.lockup} style={{ '--r-wide': wide.w / wide.h, '--r-tall': tall.w / tall.h } as CSSProperties}>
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
