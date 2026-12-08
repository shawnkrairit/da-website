'use client'

import { AlertDialog } from 'radix-ui'
import { useRef, useState } from 'react'

/**
 * "Are you sure?" in the firm's style, in place of the browser's grey box: on the website (leaving with files not yet
 * sent) and in the back office (components/desk/Confirm.tsx). The safe choice has the focus when it opens, Escape
 * chooses it, and the focus goes back to whatever asked. Motion: "Notes and panels" in globals.css.
 */
export type Ask = {
    /** the question */
    title: string
    /** what happens, in a sentence or two */
    body?: string
    /** the button that goes ahead */
    yes: string
    /** the safe button; "Cancel" when not given */
    no?: string
    /** a step that takes something away: the button is red */
    danger?: boolean
}

/** `ask` opens it; Cancel, Escape and the yes button call `onAnswer` once, and the parent clears `ask` to close. */
export default function ConfirmPanel({ ask, onAnswer }: { ask: Ask | null; onAnswer: (yes: boolean) => void }) {
    // keep the words on screen while the panel fades out
    const [last, setLast] = useState(ask)
    if (ask && ask !== last) setLast(ask)
    const a = ask ?? last
    const opener = useRef<HTMLElement | null>(null)
    return (
        <AlertDialog.Root open={!!ask} onOpenChange={o => { if (!o) onAnswer(false) }}>
            <AlertDialog.Portal>
                <AlertDialog.Overlay className="panel-shade fixed inset-0 z-[70] bg-[rgb(10_22_16/0.42)]" />
                <AlertDialog.Content
                    onOpenAutoFocus={() => { opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null }}
                    onCloseAutoFocus={e => { e.preventDefault(); if (opener.current?.isConnected) opener.current.focus() }}
                    className="panel fixed inset-0 z-[70] m-auto h-fit w-[min(30rem,calc(100vw-2.5rem))] border-t-2 border-gold bg-paper px-6 pt-6 pb-5 text-ink shadow-[0_24px_64px_-16px_rgba(10,22,16,0.45)] outline-none">
                    {a && (
                        <>
                            <AlertDialog.Title className="text-lg leading-snug font-medium text-balance">{a.title}</AlertDialog.Title>
                            {a.body
                                ? <AlertDialog.Description className="mt-2 text-ink-soft">{a.body}</AlertDialog.Description>
                                : <AlertDialog.Description className="sr-only">{a.yes} / {a.no ?? 'Cancel'}</AlertDialog.Description>}
                            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                <AlertDialog.Cancel className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[2px] border border-rule-strong px-5 font-medium text-ink transition-colors hover:border-brand hover:bg-tint">
                                    {a.no ?? 'Cancel'}
                                </AlertDialog.Cancel>
                                <button type="button" onClick={() => onAnswer(true)}
                                    className={`btn inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[2px] px-5 font-medium text-white ${a.danger ? 'bg-[#8c1d18] hover:bg-[#741812]' : 'bg-brand hover:bg-brand-hover'}`}>
                                    {a.yes}
                                </button>
                            </div>
                        </>
                    )}
                </AlertDialog.Content>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    )
}
