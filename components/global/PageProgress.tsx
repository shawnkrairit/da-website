'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef } from 'react'

const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A gold line across the top while the next page is on its way: it says a click or tap was heard. A page that comes
 * within 120 ms never shows it, so on a good connection it is rarely seen. `area`: the back office (pages read fresh
 * from the database) or the website (pages ready made, but a phone on a weak connection can still wait).
 */
export default function PageProgress({ area }: { area: 'desk' | 'site' }) {
    const where = `${usePathname()}?${useSearchParams()}`
    const bar = useRef<HTMLDivElement>(null)
    const run = useRef<{ on: boolean; shown: boolean; wait?: number; giveUp?: number }>({ on: false, shown: false })

    const finish = useCallback(() => {
        const r = run.current, el = bar.current
        if (!r.on) return
        r.on = false
        clearTimeout(r.wait); clearTimeout(r.giveUp)
        if (!el || !r.shown) return
        r.shown = false
        const from = getComputedStyle(el).transform
        el.getAnimations().forEach(a => a.cancel())
        el.animate(
            [{ transform: from, opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.55 }, { transform: 'scaleX(1)', opacity: 0 }],
            { duration: reduced() ? 240 : 420, easing: EASE },
        )
    }, [])

    // the new page is here
    useEffect(() => { finish() }, [where, finish])

    useEffect(() => {
        const r = run.current
        const start = () => {
            clearTimeout(r.wait); clearTimeout(r.giveUp)
            r.on = true
            r.wait = window.setTimeout(() => {
                const el = bar.current
                if (!el || !r.on) return
                r.shown = true
                el.getAnimations().forEach(a => a.cancel())
                // with reduced motion the line simply appears; otherwise it creeps toward the end
                el.animate(
                    reduced()
                        ? [{ transform: 'scaleX(1)', opacity: 0 }, { transform: 'scaleX(1)', opacity: 1 }]
                        : [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(0.3)', opacity: 1, offset: 0.06 }, { transform: 'scaleX(0.92)', opacity: 1 }],
                    { duration: reduced() ? 160 : 10000, easing: reduced() ? 'linear' : 'cubic-bezier(0.1, 0.6, 0.2, 1)', fill: 'forwards' },
                )
            }, 120)
            r.giveUp = window.setTimeout(finish, 15000)
        }
        const onClick = (e: MouseEvent) => {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
            const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
            if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return
            const to = new URL(a.href, location.href)
            if (to.origin !== location.origin) return
            // only pages of this area; not files (a PDF, a picture), which the browser opens itself
            if ((area === 'desk') !== to.pathname.startsWith('/admin') || to.pathname.startsWith('/api/') || /\.\w{2,5}$/.test(to.pathname)) return
            // the same page, a jump within it, or the Inbox reopening the way it was left: nothing to wait for
            if (to.pathname === location.pathname && (to.search === location.search || !to.search)) return
            start()
        }
        document.addEventListener('click', onClick)
        return () => { document.removeEventListener('click', onClick); clearTimeout(r.wait); clearTimeout(r.giveUp) }
    }, [finish, area])

    return <div ref={bar} className="page-progress" aria-hidden />
}
