'use client'

import { Check } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { setFeaturedInsight } from '@/app/admin/content-actions'
import { inputCls } from './EditorParts'

type Option = { slug: string; title: string; date: string }

/** Which insight leads the Insights page and the home page. Saved as soon as it is chosen. */
export default function FeaturedInsight({ value, options, newest, canChange }: { value: string; options: Option[]; newest: string; canChange: boolean }) {
    const router = useRouter()
    const [v, setV] = useState(value)
    // follow a change saved by someone else, without losing the "Saved" note
    const [was, setWas] = useState(value)
    if (value !== was) { setWas(value); setV(value) }
    const [said, say] = useState('')
    const [busy, start] = useTransition()
    const chosen = options.find(o => o.slug === v)
    if (!canChange) return <p className="font-medium">{chosen ? chosen.title : `The newest: ${newest}`}</p>
    return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <select aria-label="Shown first" className={`${inputCls} max-w-2xl py-2`} value={v} disabled={busy}
                onChange={e => {
                    const next = e.target.value, before = v
                    setV(next); say('')
                    start(async () => {
                        const r = await setFeaturedInsight(next).catch(() => ({ ok: false as const, message: 'It could not be saved. Try again.' }))
                        if (!r.ok) { setV(before); say(r.message); return }
                        say('Saved'); router.refresh()
                        setTimeout(() => say(''), 2500)
                    })
                }}>
                <option value="">The newest, whichever it is ({newest})</option>
                <optgroup label="Or always this one">
                    {options.map(o => <option key={o.slug} value={o.slug}>{o.title} · {o.date}</option>)}
                </optgroup>
            </select>
            {busy && <span className="text-sm text-ink-soft">Saving…</span>}
            {said && <span role="status" className={`note-in inline-flex items-center gap-1 text-sm ${said === 'Saved' ? 'text-brand' : 'text-[#8c1d18]'}`}>{said === 'Saved' && <Check size={15} strokeWidth={2} aria-hidden className="tick-draw" />}{said}</span>}
        </div>
    )
}
