'use client'

import { AppWindow, Award, ExternalLink, Inbox, KeyRound, LogOut, Mail, Newspaper, SearchCheck, UserRound, Users } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { authClient } from '@/lib/auth-client'

/** `fresh`: new enquiries; `waiting`: saved changes this person may publish */
type Props = { me: { name: string; role: string }; fresh: number; waiting: { people: number; insights: number }; admin: boolean }

/** A count beside a menu item: a new number rises into place instead of flicking. */
function Count({ n, says }: { n: number; says: string }) {
    const [was, setWas] = useState(n)
    const [moved, setMoved] = useState(false)
    if (n !== was) { setWas(n); setMoved(true) }
    if (!n) return null
    return (
        <span className="ml-auto overflow-hidden rounded-full bg-gold px-2 py-0.5 text-xs font-semibold text-brand tabular-nums" aria-label={`${n} ${says}`} title={`${n} ${says}`}>
            <span key={n} className={moved ? 'desk-count' : undefined}>{n}</span>
        </span>
    )
}

type Mark = { x: number; y: number; w: number; h: number; slide: boolean }

/**
 * The back office's menu: a column on a computer, a bar across the top on a phone. The current page has one highlight,
 * with a gold edge, that slides to the item clicked straight away, while the page is still on its way.
 */
export default function DeskNav({ me, fresh, waiting, admin }: Props) {
    const path = usePathname()
    const [going, setGoing] = useState<string | null>(null)
    const [at, setAt] = useState(path)
    if (path !== at) { setAt(path); setGoing(null) }
    // Back pressed before the clicked page arrived: the highlight returns to the page shown
    useEffect(() => {
        const back = () => setGoing(null)
        window.addEventListener('popstate', back)
        return () => window.removeEventListener('popstate', back)
    }, [])
    const work = [
        { href: '/admin', label: 'Inbox', icon: Inbox, on: path === '/admin' || path.startsWith('/admin/enquiries'), count: fresh, says: 'new' },
        { href: '/admin/people', label: 'People', icon: UserRound, on: path.startsWith('/admin/people'), count: waiting.people, says: 'waiting to publish' },
        { href: '/admin/insights', label: 'Insights', icon: Newspaper, on: path.startsWith('/admin/insights'), count: waiting.insights, says: 'waiting to publish' },
        { href: '/admin/memberships', label: 'Memberships', short: 'Members', icon: Award, on: path.startsWith('/admin/memberships') },
        { href: '/admin/popups', label: 'Popups', icon: AppWindow, on: path.startsWith('/admin/popups') },
        { href: '/admin/website', label: 'Website health', short: 'Health', icon: SearchCheck, on: path.startsWith('/admin/website') },
    ]
    const settings = [
        { href: '/admin/emails', label: 'Who gets emails', short: 'Emails', icon: Mail, on: path.startsWith('/admin/emails') },
        ...(admin ? [{ href: '/admin/team', label: 'Team and sign-in', short: 'Team', icon: Users, on: path.startsWith('/admin/team') }] : []),
    ]
    type Item = (typeof work)[number] | (typeof settings)[number]
    const lit = going ?? [...work, ...settings].find(i => i.on)?.href ?? null
    const pick = (href: string) => (e: MouseEvent) => { if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) setGoing(href) }

    // the highlight: measured from the lit link, inside the box that holds both lists
    const box = useRef<HTMLDivElement>(null)
    const [mark, setMark] = useState<Mark | null>(null)
    useLayoutEffect(() => {
        const el = box.current
        if (!el) return
        const place = () => {
            const a = el.querySelector<HTMLElement>('[data-lit]')
            setMark(m => a ? { x: a.offsetLeft, y: a.offsetTop, w: a.offsetWidth, h: a.offsetHeight, slide: m !== null } : null)
        }
        place()
        const watch = new ResizeObserver(place)
        watch.observe(el)
        el.querySelectorAll('a').forEach(a => watch.observe(a))
        return () => watch.disconnect()
    }, [lit])

    // On a phone the menu is a strip that scrolls sideways. The current page is brought into view (at once on arrival,
    // gliding after a tap), and a fade at either edge says there is more that way.
    const strip = useRef<HTMLElement>(null)
    const [more, setMore] = useState({ before: false, after: false })
    const arrived = useRef(false)
    useEffect(() => {
        const n = strip.current
        if (!n) return
        const edges = () => setMore(m => {
            const before = n.scrollLeft > 1, after = n.scrollLeft + n.clientWidth < n.scrollWidth - 1
            return m.before === before && m.after === after ? m : { before, after }
        })
        edges()
        n.addEventListener('scroll', edges, { passive: true })
        window.addEventListener('resize', edges)
        return () => { n.removeEventListener('scroll', edges); window.removeEventListener('resize', edges) }
    }, [])
    useLayoutEffect(() => {
        const n = strip.current, a = n?.querySelector<HTMLElement>('[data-lit]')
        const first = !arrived.current
        arrived.current = true
        // the computer's column does not scroll sideways
        if (!n || !a || n.scrollWidth <= n.clientWidth) return
        const box = n.getBoundingClientRect(), it = a.getBoundingClientRect()
        if (it.left >= box.left + 24 && it.right <= box.right - 24) return
        const still = first || window.matchMedia('(prefers-reduced-motion: reduce)').matches
        n.scrollBy({ left: it.left + it.width / 2 - (box.left + box.width / 2), behavior: still ? 'auto' : 'smooth' })
    }, [lit])
    const fade = more.before || more.after
        ? `linear-gradient(to right, ${more.before ? 'transparent, #000 32px' : '#000, #000'}, ${more.after ? '#000 calc(100% - 32px), transparent' : '#000'})`
        : undefined

    const link = (i: Item) => (
        <li key={i.href}>
            <Link href={i.href} aria-current={i.on ? 'page' : undefined} data-lit={i.href === lit ? '' : undefined} onClick={pick(i.href)}
                className={`flex min-h-11 items-center gap-3 rounded-[2px] px-3 whitespace-nowrap transition-colors focus-visible:outline-offset-[-2px] ${i.href === lit ? `text-white ${mark ? '' : 'bg-white/12'}` : 'text-on-dark-soft hover:bg-white/6 hover:text-white'}`}>
                <i.icon size={19} strokeWidth={1.6} aria-hidden />
                <span className="font-medium">{'short' in i ? <><span className="lg:hidden">{i.short}</span><span className="hidden lg:inline">{i.label}</span></> : i.label}</span>
                {'count' in i && typeof i.count === 'number' && <Count n={i.count} says={i.says ?? ''} />}
            </Link>
        </li>
    )
    const signOut = async () => { await authClient.signOut(); window.location.assign('/admin/login') }

    return (
        <aside className="on-dark sticky top-0 z-20 bg-brand text-white lg:flex lg:h-svh lg:flex-col">
            <div className="flex items-center justify-between gap-4 px-5 pt-4 pb-3 lg:block lg:px-7 lg:pt-9 lg:pb-8">
                <Link href="/admin" className="block">
                    <Image src="/dejudom-associates-logo-white.png" alt="Dej-Udom & Associates" width={260} height={53} className="h-auto w-[150px] lg:w-[184px]" />
                    <span className="mt-2 hidden text-xs font-medium uppercase tracking-[0.14em] text-gold lg:block">Back office</span>
                </Link>
                <div className="flex items-center gap-4 lg:hidden">
                    <Link href="/admin/password" className="inline-flex min-h-11 items-center gap-1.5 text-sm text-on-dark-soft hover:text-white" aria-label="Change my password">
                        <KeyRound size={17} strokeWidth={1.75} aria-hidden />Password
                    </Link>
                    <button onClick={signOut} className="inline-flex min-h-11 items-center gap-2 text-sm text-on-dark-soft hover:text-white">
                        <LogOut size={17} strokeWidth={1.75} aria-hidden />Sign out
                    </button>
                </div>
            </div>
            {/* scroll-px: an item reached with the Tab key stops clear of the edge fades, its focus ring whole */}
            <nav ref={strip} aria-label="Back office" className="overflow-x-auto px-3 pb-2 max-lg:scroll-px-8 lg:flex-1 lg:px-4" style={{ maskImage: fade }}>
                <div ref={box} className="relative isolate flex gap-1 lg:flex-col lg:gap-0">
                    {mark && (
                        <span aria-hidden
                            className={`pointer-events-none absolute top-0 left-0 -z-10 rounded-[2px] bg-white/12 shadow-[inset_0_-2px_0_var(--color-gold)] lg:shadow-[inset_2px_0_0_var(--color-gold)] ${mark.slide ? 'transition-[transform,width,height] duration-200 ease-out' : ''}`}
                            style={{ transform: `translate(${mark.x}px, ${mark.y}px)`, width: mark.w, height: mark.h }} />
                    )}
                    <ul className="flex gap-1 lg:flex-col">{work.map(link)}</ul>
                    <p className="hidden px-3 pt-7 pb-2 text-xs font-medium uppercase tracking-[0.14em] text-gold lg:block" id="desk-settings">Settings</p>
                    <span className="my-2.5 w-px shrink-0 bg-rule-on-dark lg:hidden" aria-hidden />
                    <ul className="flex gap-1 lg:flex-col" aria-labelledby="desk-settings">{settings.map(link)}</ul>
                    {/* on a computer this sits under the name, below */}
                    <a href="/" target="_blank" rel="noopener" className="flex min-h-11 shrink-0 items-center gap-3 rounded-[2px] px-3 whitespace-nowrap text-on-dark-soft transition-colors hover:bg-white/6 hover:text-white focus-visible:outline-offset-[-2px] lg:hidden">
                        <ExternalLink size={19} strokeWidth={1.6} aria-hidden /><span className="font-medium">Website</span>
                    </a>
                </div>
            </nav>
            <div className="hidden border-t border-rule-on-dark px-7 py-6 lg:block">
                <p className="font-medium">{me.name}</p>
                <p className="text-sm text-on-dark-soft">{me.role}</p>
                <div className="mt-4 flex flex-col gap-1 text-sm">
                    <Link href="/admin/password" className="inline-flex min-h-9 items-center gap-2 text-on-dark-soft hover:text-white">
                        <KeyRound size={15} strokeWidth={1.75} aria-hidden />Change my password
                    </Link>
                    <a href="/" target="_blank" rel="noopener" className="inline-flex min-h-9 items-center gap-2 text-on-dark-soft hover:text-white">
                        <ExternalLink size={15} strokeWidth={1.75} aria-hidden />Open the website
                    </a>
                    <button onClick={signOut} className="inline-flex min-h-9 items-center gap-2 text-left text-on-dark-soft hover:text-white">
                        <LogOut size={15} strokeWidth={1.75} aria-hidden />Sign out
                    </button>
                </div>
            </div>
        </aside>
    )
}
