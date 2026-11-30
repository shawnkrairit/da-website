'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

const KEY = 'da:section'

/** Storage can be blocked; the page then opens at its top, as it would without this. */
function remember(hash: string) { try { sessionStorage.setItem(KEY, hash) } catch {} }
function recall() {
    try {
        const hash = sessionStorage.getItem(KEY)
        sessionStorage.removeItem(KEY)
        return hash
    } catch { return null }
}

/**
 * Next ignores history entries that a plain in-page link (#section) made, so Back from another page changes
 * the address but not the page. When that happens, load the page the address names, and go to its section:
 * a browser that reloads puts the scroll position back before the page is tall enough, and lands at the top.
 */
export default function HistoryFix() {
    const pathname = usePathname()
    const shown = useRef(pathname)
    useEffect(() => { shown.current = pathname }, [pathname])
    useEffect(() => {
        const onPop = (e: PopStateEvent) => {
            if (e.state !== null || location.pathname === shown.current) return
            remember(location.hash)
            location.reload()
        }
        window.addEventListener('popstate', onPop)
        return () => window.removeEventListener('popstate', onPop)
    }, [])
    useEffect(() => {
        const hash = recall()
        if (!hash || hash !== location.hash) return
        const go = () => requestAnimationFrame(() => {
            document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
        })
        if (document.readyState === 'complete') go()
        else window.addEventListener('load', go, { once: true })
    }, [])
    return null
}
