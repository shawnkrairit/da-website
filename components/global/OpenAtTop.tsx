'use client'

import { useLayoutEffect } from 'react'
import { usePathname } from '@/i18n/navigation'

/** Next keeps the scroll position when a new page's top is already in view (scrolled less than the header). Start at the top. */
function OpenAtTop() {
    const pathname = usePathname()
    useLayoutEffect(() => {
        const header = document.querySelector('header')?.offsetHeight ?? 0
        if (!location.hash && window.scrollY > 0 && window.scrollY <= header) window.scrollTo({ top: 0, behavior: 'instant' })
    }, [pathname])
    return null
}

export default OpenAtTop
