'use client'

import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { bangkokDay } from '@/lib/popup-days'
import type { SitePopupView } from '@/lib/popups'

/**
 * Today's popup from the back office (lib/popups.ts): shown once to each visitor, a moment after the first page they
 * open has arrived, and only once its picture is ready, so it never opens empty. The browser remembers it was seen;
 * where it can keep nothing (some private windows), it is remembered until the visitor leaves the site.
 * Close, Escape or a click outside closes it, and the focus goes back to the page.
 *
 * The frame takes the picture's shape: as wide as the screen allows (a phone's or tablet's width less a margin, 900
 * pixels on a computer, 1,000 on a large one), narrower when a tall picture would not fit the screen's height, and
 * never wider than the picture itself.
 * The picture is all a visitor sees, with a cross in its corner to close it: a dark disc with a white cross, which reads
 * on a light picture and a dark one alike. The heading is not shown; it is what screen readers call the popup.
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
    const panel = useRef<HTMLDivElement>(null)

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
                <Dialog.Overlay className="panel-shade fixed inset-0 z-[70] bg-[rgb(10_22_16/0.6)] print:hidden" />
                <Dialog.Content
                    ref={panel}
                    aria-describedby={undefined}
                    // the focus goes to the popup itself, not the cross, so no focus ring greets a visitor who
                    // has not touched the keyboard; Tab reaches the cross, Escape closes
                    onOpenAutoFocus={e => { e.preventDefault(); panel.current?.focus({ preventScroll: true }) }}
                    className="panel on-photo fixed inset-0 z-[70] m-auto h-fit overflow-y-auto bg-paper text-ink shadow-[0_24px_64px_-16px_rgba(10,22,16,0.5)] outline-none print:hidden [--chrome:3.5rem] [--gutter:1rem] [--max:100vw] sm:[--chrome:4.5rem] sm:[--gutter:1.5rem] lg:[--chrome:5rem] lg:[--gutter:2rem] lg:[--max:900px] 2xl:[--max:1000px]"
                    style={{
                        '--ratio': (popup.width / popup.height).toFixed(4),
                        // --chrome: the screen's height the picture cannot use, its margins. A picture too tall for a
                        // short screen (a phone held sideways) keeps 10rem, framed rather than cut
                        width: `min(var(--max), ${popup.width}px, calc(100vw - 2 * var(--gutter)), max(10rem, calc((100svh - var(--chrome)) * var(--ratio))))`,
                        maxHeight: 'calc(100svh - 2 * var(--gutter))',
                    } as CSSProperties}>
                    <Dialog.Title className="sr-only">{popup.title}</Dialog.Title>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={popup.src} width={popup.width} height={popup.height} alt={popup.imageText || popup.title}
                        className="block h-auto w-full bg-[#fbfaf7] object-contain" style={{ maxHeight: 'calc(100svh - var(--chrome))' }} />
                    <Dialog.Close aria-label={close} className="absolute top-2 right-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-[rgb(10_22_16/0.5)] text-white ring-1 ring-white/45 transition-colors duration-150 hover:bg-[rgb(10_22_16/0.8)] sm:top-3 sm:right-3 sm:size-10">
                        <X size={20} strokeWidth={1.75} aria-hidden />
                    </Dialog.Close>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
