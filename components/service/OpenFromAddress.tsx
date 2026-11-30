'use client'

import { useEffect } from 'react'

/**
 * Opens the <details> the address names (#faq-2, #sector-energy) and puts the focus on it: on arrival, on a link
 * within the page, and when the search names one (it sends `hashchange`). A router link to the page already on
 * screen changes the address without that event; the Navigation API tells us, where the browser has it.
 */
export default function OpenFromAddress() {
    useEffect(() => {
        let last = ''
        const follow = (e?: Event) => {
            const at = location.href
            if (e?.type === 'currententrychange' && at === last) return
            last = at
            const named = location.hash && document.getElementById(location.hash.slice(1))
            if (!(named instanceof HTMLDetailsElement)) return
            named.open = true
            named.querySelector('summary')?.focus({ preventScroll: true })
        }
        // after the router has finished its own scroll and focus
        const frame = requestAnimationFrame(() => follow())
        const navigation = (window as { navigation?: EventTarget }).navigation
        window.addEventListener('hashchange', follow)
        navigation?.addEventListener('currententrychange', follow)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener('hashchange', follow)
            navigation?.removeEventListener('currententrychange', follow)
        }
    }, [])
    return null
}
