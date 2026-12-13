'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import { Pause, Play } from 'lucide-react'
import s from './credentials.module.css'

/**
 * The membership logos moving on a belt, with a button that stops and restarts them (anything that moves by itself
 * for more than five seconds needs one). `heading` and the button share the first row; `set` is the list, `copy` the
 * same list again, hidden from screen readers, that closes the loop.
 */
export default function Rotator({ heading, set, copy, count, labels }: {
    heading: ReactNode
    set: ReactNode
    copy: ReactNode
    count: number
    labels: { pause: string; play: string }
}) {
    const [paused, setPaused] = useState(false)
    return (
        <div className={`${s.rotator} lg:contents`} data-paused={paused || undefined}>
            <div className="flex items-center justify-between gap-4 lg:col-start-2 lg:row-start-1">
                {heading}
                <button type="button" onClick={() => setPaused(p => !p)}
                    className={`${s.toggle} -my-3 inline-flex min-h-11 shrink-0 items-center gap-1.5 text-[0.875rem] text-ink-soft transition-colors duration-150 hover:text-ink`}>
                    {paused ? <Play size={14} strokeWidth={1.75} aria-hidden /> : <Pause size={14} strokeWidth={1.75} aria-hidden />}
                    {paused ? labels.play : labels.pause}
                </button>
            </div>
            <div className="mt-3 border-t border-rule pt-4 lg:col-start-2 lg:row-start-2 lg:mt-0">
                <div className={s.window} style={{ '--n': count } as CSSProperties}>
                    <div className={s.belt}>
                        {set}
                        {copy}
                    </div>
                </div>
            </div>
        </div>
    )
}
