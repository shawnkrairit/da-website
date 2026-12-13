'use client'

import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useEffect, useState } from 'react'
import { bangkokDay } from '@/lib/popup-days'
import type { SitePopupView } from '@/lib/popups'

/**
 * Today's popup from the back office (lib/popups.ts): shown once to each visitor, a moment after the first page they
 * open has arrived, and only once its picture is ready, so it never opens empty. The browser remembers it was seen;
 * where it can keep nothing (some private windows), it is remembered until the visitor leaves the site.
 * Close, Escape or a click outside closes it, and the focus goes back to the page.
 */
const SEEN = 'da-popups-seen'
let seenHere: string[] = []

function seen(key: string) {
    if (seenHere.includes(key)) return true
    try { return (JSON.parse(localStorage.getItem(SEEN) ?? '[]') as string[]).includes(key) } catch { return false }
}
function remember(key: string) {
    seenHere = [...seenHere, key]
    try {
        const all = (JSON.parse(localStorage.getItem(SEEN) ?? '[]') as string[]).filter(k => k !== key)
        localStorage.setItem(SEEN, JSON.stringify([...all, key].slice(-20)))
    } catch { /* kept in seenHere */ }
}

export default function SitePopup({ popup, close }: { popup: SitePopupView | null; close: string }) {
    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (!popup) return
        // a page kept from another day
        const today = bangkokDay()
        if ((popup.startsOn && popup.startsOn > today) || (popup.endsOn && popup.endsOn < today)) return
        if (seen(popup.key)) return
        let gone = false, timer = 0, cap = 0
        const began = performance.now()
        const img = new Image()
        img.src = popup.src
        // a page that opens with an entrance (the homepage's name rising, a gold line drawing) finishes it first:
        // one entrance at a time, and never more than two seconds' wait
        const entrance = [...document.querySelectorAll('.wm-letter, .wm-descriptor, .hero-fade, .hero-brass')].flatMap(el => el.getAnimations())
        const settled = Promise.race([
            Promise.allSettled(entrance.map(a => a.finished)),
            new Promise(done => { cap = window.setTimeout(done, 2000) }),
        ])
        Promise.all([img.decode(), settled]).then(() => {
            if (gone) return
            // a moment for the page itself to arrive first
            timer = window.setTimeout(() => { if (!gone && !seen(popup.key)) { remember(popup.key); setOpen(true) } }, Math.max(0, 700 - (performance.now() - began)))
        }, () => { /* no picture, no popup */ })
        return () => { gone = true; clearTimeout(timer); clearTimeout(cap) }
    }, [popup])

    if (!popup) return null
    return (
        <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Portal>
                <Dialog.Overlay className="panel-shade fixed inset-0 z-[70] bg-[rgb(10_22_16/0.55)] print:hidden" />
                <Dialog.Content
                    aria-describedby={undefined}
                    className="panel fixed inset-0 z-[70] m-auto h-fit max-h-[calc(100svh-2rem)] overflow-y-auto bg-paper text-ink shadow-[0_24px_64px_-16px_rgba(10,22,16,0.5)] outline-none print:hidden"
                    // as wide as the picture allows: never wider than the screen, never taller. On a short screen (a phone
                    // held sideways) it keeps 20rem, so the title has room, and a tall picture is framed rather than cut
                    style={{ width: `min(36rem, calc(100vw - 2rem), max(20rem, calc((100svh - 7rem) * ${(popup.width / popup.height).toFixed(4)})))` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={popup.src} width={popup.width} height={popup.height} alt={popup.imageText || popup.title} className="block h-auto max-h-[calc(100svh-7rem)] w-full bg-[#fbfaf7] object-contain" />
                    <div className="flex items-center gap-4 border-t-2 border-gold px-5 py-3">
                        <Dialog.Title className="min-w-0 flex-1 text-[0.9375rem] leading-snug font-medium text-balance">{popup.title}</Dialog.Title>
                        <Dialog.Close className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-[2px] border border-rule-strong px-4 font-medium transition-colors hover:border-brand hover:bg-tint">
                            <X size={16} strokeWidth={1.75} aria-hidden />{close}
                        </Dialog.Close>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
