'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Check, Copy } from 'lucide-react'

type Props = {
    text: string
    /** names what is copied, e.g. "Copy email" */
    label: string
    /** id of the element that shows the text: selected for the visitor when the browser refuses to copy */
    target: string
    /** show the label beside the icon */
    labelled?: boolean
    /** which edge of the button the message lines up with */
    align?: 'left' | 'right'
}

/** Copies one contact detail. The icon changes and a short message says so; both clear after a moment. */
function CopyButton({ text, label, target, labelled = false, align = 'right' }: Props) {
    const t = useTranslations('Site.card')
    const [state, setState] = useState<'idle' | 'done' | 'blocked'>('idle')
    // the last message stays in the note while it fades out
    const [said, setSaid] = useState<'done' | 'blocked'>('done')
    const timer = useRef(0)
    useEffect(() => () => window.clearTimeout(timer.current), [])

    const show = (next: 'done' | 'blocked') => {
        setState(next)
        setSaid(next)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setState('idle'), next === 'done' ? 2500 : 6000)
    }
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text)
            show('done')
        } catch {
            const el = document.getElementById(target)
            if (el) window.getSelection()?.selectAllChildren(el)
            show('blocked')
        }
    }
    const icon = 'absolute inset-0 transition-[opacity,scale] duration-150'
    const done = state === 'done'

    return (
        <span className="relative inline-flex shrink-0 noscript:hidden">
            <button
                type="button"
                onClick={copy}
                aria-label={labelled ? undefined : label}
                title={labelled ? undefined : label}
                className={labelled
                    ? 'inline-flex min-h-11 cursor-pointer items-center gap-2 text-[0.9375rem] font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current'
                    : 'inline-flex size-11 cursor-pointer items-center justify-center rounded-sm text-ink-soft transition-colors duration-150 hover:bg-tint hover:text-brand [.bg-tint_&]:hover:bg-stone'}
            >
                <span aria-hidden className={`relative block ${labelled ? 'size-4' : 'size-[18px]'}`}>
                    <Copy strokeWidth={1.5} className={`${icon} size-full ${done ? 'scale-75 opacity-0' : 'scale-100 opacity-100'}`} />
                    <Check strokeWidth={1.75} className={`${icon} size-full text-brand ${done ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`} />
                </span>
                {labelled && label}
            </button>
            {/* the note eases in under the button and out again; the words are announced by the status beside it */}
            <span
                aria-hidden
                data-on={state !== 'idle' || undefined}
                className={`pointer-events-none invisible absolute top-full z-10 w-max max-w-[15rem] -translate-y-1 rounded-sm bg-ink px-2.5 py-1 text-[0.8125rem] leading-snug text-white opacity-0 transition-[opacity,translate,visibility] duration-150 ease-out data-on:visible data-on:translate-y-0 data-on:opacity-100 data-on:duration-200 ${align === 'right' ? 'right-0' : 'left-0'}`}
            >
                {t(said)}
            </span>
            <span role="status" className="sr-only">{state === 'idle' ? '' : t(state)}</span>
        </span>
    )
}

export default CopyButton
