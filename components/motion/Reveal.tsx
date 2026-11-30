'use client'

import { useCallback, useEffect, useRef, type ElementType, type ReactNode, type RefObject } from 'react'

/** The site's one curve: quick to respond, soft to settle. */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

type Tag = 'div' | 'li' | 'section' | 'p' | 'h2' | 'ul' | 'ol'

/**
 * The HTML is always visible. After hydration, anything still below the viewport is "armed"
 * (hidden, shifted down 12px) and released as it scrolls in, one by one within each list. So: no
 * JavaScript, slow JavaScript and reduced motion all show the content.
 */
function useReveal(ref: RefObject<HTMLElement | null>, items: () => HTMLElement[], delay: number) {
    useEffect(() => {
        const el = ref.current
        if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const armed = items().filter(t => t.getBoundingClientRect().top >= window.innerHeight * 0.95)
        if (!armed.length) return
        armed.forEach(t => t.classList.add('reveal-armed'))
        let batch = 0
        let last = 0
        const io = new IntersectionObserver(entries => {
            const now = performance.now()
            if (now - last > 120) batch = 0
            entries.filter(e => e.isIntersecting).forEach(e => {
                const t = e.target as HTMLElement
                t.style.setProperty('--reveal-delay', `${delay + batch++ * 70}ms`)
                t.classList.add('reveal-in')
                io.unobserve(t)
            })
            last = now
        }, { rootMargin: '0px 0px -8% 0px' })
        armed.forEach(t => io.observe(t))
        return () => io.disconnect()
    }, [ref, items, delay])
}

type Props = { children: ReactNode; className?: string; delay?: number; as?: Tag }

/** Fades and rises once, when it scrolls into view. */
export function Reveal({ children, className, delay = 0, as = 'div' }: Props) {
    const ref = useRef<HTMLElement>(null)
    const items = useCallback(() => (ref.current ? [ref.current] : []), [])
    useReveal(ref, items, delay * 1000)
    const T = as as ElementType
    return <T ref={ref} data-reveal className={className}>{children}</T>
}

/** A group whose direct children enter one after another. */
export function Stagger({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: Tag; gap?: number }) {
    const ref = useRef<HTMLElement>(null)
    const items = useCallback(() => (ref.current ? (Array.from(ref.current.children) as HTMLElement[]) : []), [])
    useReveal(ref, items, 0)
    const T = as as ElementType
    return <T ref={ref} data-reveal className={className}>{children}</T>
}

/** A child of Stagger; kept as its own component so callers can choose the tag. */
export function RevealItem({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: Tag }) {
    const T = as as ElementType
    return <T className={className}>{children}</T>
}
