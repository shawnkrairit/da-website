'use client'

import { useEffect, useOptimistic, useRef, useState, useTransition } from 'react'
import { addNote, assign, keepFiles, setStatus, type DeskOutcome } from '@/app/admin/actions'
import { STATUSES } from '@/lib/desk'
import { SavedNote, useSaid } from './EditorParts'

/**
 * What the team does on an enquiry: each control answers at once (the status moves on the click, a button says
 * "Saving…"), and a refusal is said beside it, so a half-written note is never lost to an error page.
 */

const alert = 'note-in mt-2 border-l-2 border-[#b3261e] bg-[#fbeeec] px-3 py-2 text-sm text-[#8c1d18]'

function send(action: (form: FormData) => Promise<DeskOutcome>, fields: Record<string, string>) {
    const form = new FormData()
    for (const [k, v] of Object.entries(fields)) form.set(k, v)
    return action(form).catch((): DeskOutcome => ({ ok: false, message: 'Not saved: the connection or the server failed. Try again.' }))
}

/** New, In progress, Done: one highlight that slides to the status chosen, before the server has answered. */
export function StatusControl({ id, status }: { id: string; status: string }) {
    const [shown, show] = useOptimistic(status)
    const [busy, start] = useTransition()
    const [problem, setProblem] = useState('')
    const at = Math.max(0, STATUSES.findIndex(s => s.key === shown))
    const choose = (key: string) => {
        if (key === shown) return
        setProblem('')
        start(async () => {
            show(key)
            const r = await send(setStatus, { id, status: key })
            if (!r.ok) setProblem(r.message)
        })
    }
    return (
        <>
            <div className="relative isolate grid grid-cols-3 gap-1 rounded-[2px] bg-tint p-1" aria-busy={busy}>
                {/* one highlight that slides to the chosen status (three columns, 0.25rem apart) */}
                <span aria-hidden className="absolute top-1 bottom-1 left-1 -z-10 w-[calc((100%-1rem)/3)] rounded-[2px] bg-brand transition-transform duration-[260ms] ease-out"
                    style={{ transform: `translateX(calc(${at} * (100% + 0.25rem)))` }} />
                {STATUSES.map(s => (
                    <button key={s.key} type="button" aria-pressed={shown === s.key} onClick={() => choose(s.key)}
                        className={`min-h-10 w-full rounded-[2px] px-1 text-sm font-medium transition-colors duration-200 ${shown === s.key ? 'text-white' : 'text-ink-soft hover:bg-paper hover:text-ink'}`}>
                        {s.name}
                    </button>
                ))}
            </div>
            {problem && <p role="alert" className={alert}>{problem}</p>}
        </>
    )
}

/** Who handles it: kept the moment a name is chosen, with "Saved" beside it. */
export function AssignSelect({ id, to, team }: { id: string; to: string; team: { id: string; name: string }[] }) {
    const [v, setV] = useState(to)
    // follow a change saved elsewhere, without re-mounting
    const [was, setWas] = useState(to)
    if (to !== was) { setWas(to); setV(to) }
    const [said, say] = useSaid()
    const [problem, setProblem] = useState('')
    const [busy, start] = useTransition()
    const timer = useRef<number>(undefined)
    useEffect(() => () => clearTimeout(timer.current), [])
    const change = (next: string) => {
        setV(next); say(''); setProblem('')
        clearTimeout(timer.current)
        // the arrow keys step through a closed list one name at a time: only the name it settles on is kept
        timer.current = window.setTimeout(() => start(async () => {
            const r = await send(assign, { id, to: next })
            if (r.ok) say('Saved')
            else { setV(to); setProblem(r.message) }
        }), 350)
    }
    return (
        <div className="mt-4">
            <label htmlFor="to" className="text-sm font-medium">Handled by</label>
            <select id="to" value={v} onChange={e => change(e.target.value)}
                className="mt-1.5 h-10 w-full min-w-0 rounded-[2px] border border-rule-strong bg-paper px-2.5 outline-none focus:border-brand">
                <option value="">Not assigned</option>
                {team.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
            <p role="status" className="mt-1.5 min-h-6 text-sm">
                {busy || v !== to ? <span className="text-ink-soft">Saving…</span> : said ? <SavedNote text={said} /> : null}
            </p>
            {problem && <p role="alert" className={alert}>{problem}</p>}
        </div>
    )
}

/** Keeps the documents past the 30 days, for the client file. */
export function KeepFiles({ id }: { id: string }) {
    const [busy, start] = useTransition()
    const [problem, setProblem] = useState('')
    return (
        <>
            <button type="button" disabled={busy} aria-busy={busy}
                onClick={() => { setProblem(''); start(async () => { const r = await send(keepFiles, { id }); if (!r.ok) setProblem(r.message) }) }}
                className="btn min-h-9 rounded-[2px] border border-brand px-3 text-sm font-medium text-brand hover:bg-brand hover:text-white disabled:opacity-60">
                {busy ? 'Saving…' : 'Keep for the client file'}
            </button>
            {problem && <p role="alert" className={`${alert} w-full`}>{problem}</p>}
        </>
    )
}

/** A note for the team: the box empties once the note is kept, and keeps the words if it could not be. */
export function NoteForm({ id }: { id: string }) {
    const [busy, start] = useTransition()
    const [problem, setProblem] = useState('')
    return (
        <form className="mt-4" onSubmit={e => {
            e.preventDefault()
            const box = e.currentTarget
            const text = String(new FormData(box).get('text') ?? '')
            setProblem('')
            start(async () => {
                const r = await send(addNote, { id, text })
                if (r.ok) box.reset()
                else setProblem(r.message)
            })
        }}>
            <label htmlFor="note" className="sr-only">Add a note</label>
            <textarea id="note" name="text" rows={3} required maxLength={5000} placeholder="Add a note for the team"
                className="block w-full rounded-[2px] border border-rule-strong bg-paper px-3 py-2.5 outline-none focus:border-brand" />
            {problem && <p role="alert" className={alert}>{problem}</p>}
            <button disabled={busy} aria-busy={busy} className="btn mt-2 min-h-10 rounded-[2px] bg-brand px-4 font-medium text-white hover:bg-brand-hover disabled:opacity-60">
                {busy ? 'Saving…' : 'Add note'}
            </button>
        </form>
    )
}
