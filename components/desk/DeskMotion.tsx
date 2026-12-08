'use client'

import { usePathname } from 'next/navigation'
import { ViewTransition, createContext, useContext, useState, type ComponentProps, type ReactNode } from 'react'

/** The back office's movement between pages and in its lists. Timings and styles: "Back office motion" in globals.css.
    The loading line is components/global/PageProgress.tsx. */

const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The old page fades out and the next fades in (the public site's page-out / page-in). Filters and refreshes do not. */
export function DeskFade({ children }: { children: ReactNode }) {
    const path = usePathname()
    return <ViewTransition key={path} enter="page-in" exit="page-out" default="none">{children}</ViewTransition>
}

/* ── Lists: rows that arrived since the list was last shown slide in with a gold tint (new enquiries, a new department,
   a new line in Changes). The first showing of a list, and a change of filter, animate nothing. */

const Fresh = createContext<ReadonlySet<string>>(new Set())

export function Arrivals({ ids, view = '', children }: { ids: string[]; view?: string; children: ReactNode }) {
    const key = ids.join(' ')
    const [seen, setSeen] = useState({ view, key, ids: new Set(ids), fresh: new Set<string>() as ReadonlySet<string> })
    if (seen.view !== view) setSeen({ view, key, ids: new Set(ids), fresh: new Set() })
    else if (seen.key !== key) setSeen({ view, key, ids: new Set(ids), fresh: new Set(ids.filter(i => !seen.ids.has(i))) })
    return <Fresh.Provider value={seen.fresh}>{children}</Fresh.Provider>
}

/** "desk-arrive" when this row is one that just arrived */
export function useArrived(id: string) {
    return useContext(Fresh).has(id) ? 'desk-arrive' : ''
}

export function Arrival({ id, className = '', ...rest }: { id: string } & ComponentProps<'li'>) {
    const arrived = useArrived(id)
    return <li className={`${className} ${arrived}`.trim() || undefined} {...rest} />
}

/** Folds an element away (height and fade) before it is removed: the rows below close up instead of jumping. */
export async function foldAway(el: HTMLElement | null) {
    if (!el || reduced()) return
    el.style.overflow = 'hidden'
    await el.animate(
        [{ height: `${el.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0, paddingTop: '0px', paddingBottom: '0px', borderWidth: '0px' }],
        { duration: 240, easing: EASE, fill: 'forwards' },
    ).finished.catch(() => {})
}
