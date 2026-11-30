'use client'

import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { usePathname, useRouter } from '@/i18n/navigation'
import type { SiteMenu } from '@/lib/menu'
import type SearchDialog from './SearchDialog'

type View = typeof SearchDialog

/** Dispatch this on window to open the search from anywhere (see OpenSearch). `detail` is the element to return focus to. */
export const OPEN_SEARCH = 'da:open-search'

// the dialog is downloaded when it is first needed, not with every page
const load = () => import('./SearchDialog').then(m => m.default)


/** Cmd or Ctrl with K. Layouts without Latin letters (Thai) are read by the key's position. */
const isK = (e: KeyboardEvent) => (/^[a-z]$/i.test(e.key) ? e.key.toLowerCase() === 'k' : e.code === 'KeyK')

/** `onOpen` closes whatever else is open and answers which element gets the focus back afterwards. */
export function useSearch(menu: SiteMenu, onOpen: (from: HTMLElement | null) => HTMLElement | null) {
    const router = useRouter()
    const pathname = usePathname()
    const [View, setView] = useState<View | null>(null)
    const [isOpen, setOpen] = useState(false)
    const returnTo = useRef<HTMLElement | null>(null)

    // close on navigation, like the menus
    const [lastPath, setLastPath] = useState(pathname)
    if (lastPath !== pathname) {
        setLastPath(pathname)
        setOpen(false)
    }

    const open = (from: HTMLElement | null) => {
        returnTo.current = onOpen(from)
        if (View) return setOpen(true)
        load().then(v => { setView(() => v); setOpen(true) }, () => router.push('/expertise'))
    }
    const preload = () => { if (!View) load().then(v => setView(() => v), () => {}) }

    const onKey = useEffectEvent((e: KeyboardEvent) => {
        const combo = (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && isK(e)
        if (!combo) return
        // another dialog is already open: leave the key to it
        if (!isOpen && document.querySelector('[role=dialog][data-state=open], [role=alertdialog][data-state=open]')) return
        e.preventDefault()
        if (!isOpen) open(document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null)
    })
    const onRequest = useEffectEvent((e: Event) => open((e as CustomEvent<HTMLElement | null>).detail ?? null))

    useEffect(() => {
        const key = (e: KeyboardEvent) => onKey(e)
        const request = (e: Event) => onRequest(e)
        document.addEventListener('keydown', key)
        window.addEventListener(OPEN_SEARCH, request)
        return () => {
            document.removeEventListener('keydown', key)
            window.removeEventListener(OPEN_SEARCH, request)
        }
    }, [])

    return { open, preload, dialog: View && <View menu={menu} open={isOpen} onOpenChange={setOpen} returnTo={returnTo} /> }
}
