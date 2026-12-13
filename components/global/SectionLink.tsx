'use client'

import type { ComponentProps, MouseEvent } from 'react'
import { Link, usePathname } from '@/i18n/navigation'

type Props = Omit<ComponentProps<typeof Link>, 'href'> & { path: string; id: string }

/**
 * A link to a section (#id) of a page. On that page it is a plain anchor: the router does nothing when the
 * address already names the section, so a second tap after scrolling away would go nowhere.
 * A short hop scrolls smoothly. A section more than a screen and a half away is reached at once instead of
 * streaming the whole page past, and its heading fades in to mark the arrival.
 */
export default function SectionLink({ path, id, prefetch, children, ...props }: Props) {
    if (usePathname() === path) {
        const jump = (e: MouseEvent<HTMLAnchorElement>) => {
            props.onClick?.(e)
            const el = document.getElementById(id)
            if (!el || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
            if (Math.abs(el.getBoundingClientRect().top) < window.innerHeight * 1.5) return
            // the browser's own jump still follows this click (address, history, focus) and finds the section in place
            const html = document.documentElement
            const was = html.style.scrollBehavior
            html.style.scrollBehavior = 'auto'
            el.scrollIntoView({ block: 'start' })
            html.style.scrollBehavior = was
            const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            el.querySelector('h2, h3')?.animate(
                [{ opacity: 0, transform: still ? 'none' : 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
                { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
            )
        }
        return <a href={`#${id}`} className={props.className} style={props.style} onClick={jump}>{children}</a>
    }
    return <Link {...props} href={`${path}#${id}`} prefetch={prefetch}>{children}</Link>
}
