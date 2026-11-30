'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'
import { useLocale } from 'next-intl'
import { asLocale } from '@/lib/locale'
import { copyText, mailto, openDraft, type Draft } from '@/lib/mailto'

type Props = {
    draft: Draft
    labels: { open: string; /** left out: no copy button */ copy?: string; copied: ReactNode; long: string; byHand: string }
    /** what Copy puts on the clipboard; the subject and the body unless given */
    text?: string
    /** runs before the draft opens; false keeps it closed */
    ready?: () => boolean
    /** both buttons outlined, where the page has a main button of its own */
    quiet?: boolean
    /** more buttons in the same row */
    children?: ReactNode
}

const outlined = 'inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-sm border border-rule-strong bg-paper px-5 font-medium transition-colors duration-150 hover:border-brand'
const solid = 'btn inline-flex min-h-12 items-center rounded-sm bg-brand px-5 font-medium text-white hover:bg-brand-hover'
const COPIED_FOR = 6000

/** For an email address inside a sentence: it has a hyphen, and must not break there. */
export const nowrap = (chunks: ReactNode) => <span className="whitespace-nowrap">{chunks}</span>

/** An email draft to open or copy. The visitor sends it; nothing leaves the page from here. */
function DraftActions({ draft, labels, text = `${draft.subject}\r\n\r\n${draft.body}`, ready, quiet, children }: Props) {
    const locale = asLocale(useLocale())
    const [state, setState] = useState<'' | 'copied' | 'long' | 'by-hand'>('')
    const byHand = useRef<HTMLTextAreaElement>(null)

    useEffect(() => {
        if (state === 'by-hand') { byHand.current?.focus(); return }
        if (state !== 'copied') return
        const id = window.setTimeout(() => setState(''), COPIED_FOR)
        return () => window.clearTimeout(id)
    }, [state])

    return (
        <div>
            <div className="flex flex-wrap gap-3">
                <a
                    href={mailto(draft)}
                    onClick={e => {
                        if (ready && !ready()) { e.preventDefault(); return }
                        openDraft(e, draft, text, locale, ok => setState(ok ? 'long' : 'by-hand'))
                    }}
                    className={quiet ? outlined : solid}
                >
                    {labels.open}
                </a>
                {labels.copy && (
                    <button type="button" onClick={async () => setState(await copyText(text) ? 'copied' : 'by-hand')} className={outlined}>
                        {state === 'copied' ? <Check size={18} strokeWidth={1.75} aria-hidden /> : <Copy size={18} strokeWidth={1.5} aria-hidden />}
                        {labels.copy}
                    </button>
                )}
                {children}
            </div>
            <p role="status" className={state ? 'mt-3 text-[0.9375rem]' : 'sr-only'}>
                {state === 'copied' ? labels.copied : state === 'long' ? labels.long : state === 'by-hand' ? labels.byHand : ''}
            </p>
            {state === 'by-hand' && (
                <textarea ref={byHand} readOnly rows={8} value={text} aria-label={labels.copy ?? labels.open} onFocus={e => e.currentTarget.select()} className="mt-2 w-full rounded-sm border border-field bg-paper px-3.5 py-3 text-base text-ink" />
            )}
        </div>
    )
}

export default DraftActions
