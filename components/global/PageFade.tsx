'use client'

import { ViewTransition, type ReactNode } from 'react'
import { usePathname } from '@/i18n/navigation'

/**
 * Fades the old page out and the new one in on every route change. Keyed by path so it runs for
 * siblings too (index to service, service to service, insights to article), which a template at the
 * locale level would skip. Prescreen steps push history without changing the path, so they do not.
 */
function PageFade({ children }: { children: ReactNode }) {
    const pathname = usePathname()
    return <ViewTransition key={pathname} enter="page-in" exit="page-out" default="none">{children}</ViewTransition>
}

export default PageFade
