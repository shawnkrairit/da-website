'use client'

import type { ComponentProps } from 'react'
import { Link, usePathname } from '@/i18n/navigation'

type Props = Omit<ComponentProps<typeof Link>, 'href'> & { path: string; id: string }

/**
 * A link to a section (#id) of a page. On that page it is a plain anchor: the router does nothing when the
 * address already names the section, so a second tap after scrolling away would go nowhere.
 */
export default function SectionLink({ path, id, prefetch, children, ...props }: Props) {
    if (usePathname() === path) return <a href={`#${id}`} className={props.className} style={props.style} onClick={props.onClick}>{children}</a>
    return <Link {...props} href={`${path}#${id}`} prefetch={prefetch}>{children}</Link>
}
