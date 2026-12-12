'use client'

import { ArrowDown, ArrowUp, Check, ExternalLink, Plus, X } from 'lucide-react'
import { useEffect, useState, useTransition } from 'react'
import type { Outcome, Problem } from '@/app/admin/content-actions'
import { STATE_LABEL, type ContentState } from '@/lib/content-admin'
import type { Warning } from '@/lib/copy-check'
import type { SearchNote } from '@/lib/search-check'
import { useConfirm } from './Confirm'

/** The pieces the People and Insights editors are made of, in the back office's style. */

export const inputCls = 'w-full rounded-[2px] border border-rule-strong bg-paper px-3 py-2.5 text-[0.9375rem] leading-relaxed outline-none placeholder:text-field focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:bg-tint disabled:text-ink-soft'

export function Card({ title, hint, children, id }: { title: string; hint?: React.ReactNode; children: React.ReactNode; id?: string }) {
    return (
        <section id={id} className="scroll-mt-32 border border-rule bg-paper lg:scroll-mt-8" aria-label={title}>
            <div className="border-b border-rule px-5 py-3.5">
                <h2 className="text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">{title}</h2>
                {hint && <p className="mt-1 text-sm text-ink-soft">{hint}</p>}
            </div>
            <div className="space-y-5 px-5 py-5">{children}</div>
        </section>
    )
}

export function Field({ label, hint, english, children }: { label: string; hint?: React.ReactNode; english?: string; children: React.ReactNode }) {
    return (
        <label className="block">
            <span className="block font-medium">{label}</span>
            {hint && <span className="mt-0.5 block text-sm text-ink-soft">{hint}</span>}
            {english !== undefined && <span className="mt-1 block border-l-2 border-gold/60 pl-3 text-sm text-ink-soft"><span className="sr-only">In English: </span>{english || <i>No English yet</i>}</span>}
            <span className="mt-2 block">{children}</span>
        </label>
    )
}

export type Lang = 'en' | 'th' | 'cn'
export const LANGS: { key: Lang; label: string; name: string }[] = [
    { key: 'en', label: 'English', name: 'English' }, { key: 'th', label: 'ไทย', name: 'Thai' }, { key: 'cn', label: '中文', name: 'Chinese' },
]

/** English, Thai or Chinese: which language the fields below are in. */
export function LangSwitch({ lang, set }: { lang: Lang; set: (l: Lang) => void }) {
    return (
        <div role="radiogroup" aria-label="Language to edit" className="inline-flex border border-rule-strong bg-paper p-0.5">
            {LANGS.map(l => (
                <button key={l.key} type="button" role="radio" aria-checked={lang === l.key} onClick={() => set(l.key)}
                    className={`min-h-10 min-w-20 px-4 text-[0.9375rem] font-medium transition-colors ${lang === l.key ? 'bg-brand text-white' : 'text-ink-soft hover:text-ink'}`}>
                    {l.label}
                </button>
            ))}
        </div>
    )
}

/** A list the person can add to, take from and reorder. */
export function ListEditor<T>({ items, set, blank, add, render, max = 12 }: {
    items: T[]; set: (v: T[]) => void; blank: () => T; add: string; render: (item: T, update: (v: T) => void, i: number) => React.ReactNode; max?: number
}) {
    const move = (i: number, d: number) => { const n = [...items]; [n[i], n[i + d]] = [n[i + d], n[i]]; set(n) }
    const btn = 'inline-flex size-9 items-center justify-center rounded-[2px] text-ink-soft hover:bg-tint hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent'
    return (
        <div className="space-y-3">
            {items.map((it, i) => (
                <div key={i} className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">{render(it, v => set(items.map((x, j) => (j === i ? v : x))), i)}</div>
                    <div className="flex shrink-0 flex-col sm:flex-row">
                        <button type="button" className={btn} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={16} strokeWidth={1.75} /></button>
                        <button type="button" className={btn} onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down"><ArrowDown size={16} strokeWidth={1.75} /></button>
                        <button type="button" className={btn} onClick={() => set(items.filter((_, j) => j !== i))} aria-label="Remove"><X size={16} strokeWidth={1.75} /></button>
                    </div>
                </div>
            ))}
            {items.length < max && (
                <button type="button" onClick={() => set([...items, blank()])} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-brand">
                    <Plus size={16} strokeWidth={1.75} aria-hidden />{add}
                </button>
            )}
        </div>
    )
}

export type HistoryItem = { when: string; who: string; what: string }

type PanelProps = {
    state: ContentState | null
    dirty: boolean
    canPublish: boolean
    /** shown to someone who cannot publish: who can */
    whoPublishes: string
    canHide: boolean
    /** the website page to preview, for a record with this web address */
    preview: ((slug: string) => string) | null
    slug: string | null
    problems: Problem[]
    warnings: Warning[]
    /** how the page will read in Google and in AI answers: advice only */
    search?: SearchNote[]
    history: HistoryItem[]
    onSave: () => Promise<Outcome | null>
    onPublish: () => Promise<Outcome | null>
    onDiscard: () => Promise<void>
    onHide: (hidden: boolean) => Promise<void>
    /** the form's parts, to jump to: id of each Card */
    parts?: { id: string; label: string }[]
}

/**
 * Where the work goes: Save changes (only the team sees them), Preview on the website, Publish (admin), and what
 * happened to the record before. Sticks beside the form on a computer, sits below it on a phone.
 */
export function PublishPanel(p: PanelProps) {
    const [busy, start] = useTransition()
    const [said, say] = useState<{ text: string; ok: boolean } | null>(null)
    const run = (what: string, f: () => Promise<unknown>) => start(async () => {
        say(null)
        try { await f(); say(what ? { text: what, ok: true } : null) } catch (e) { say({ text: e instanceof Error && e.message.length < 120 ? e.message : 'That did not work. Try again, or sign in again.', ok: false }) }
    })
    useEffect(() => {
        if (!p.dirty) return
        const stop = (e: BeforeUnloadEvent) => { e.preventDefault() }
        window.addEventListener('beforeunload', stop)
        return () => window.removeEventListener('beforeunload', stop)
    }, [p.dirty])
    const [label, tone] = p.state ? STATE_LABEL[p.state] : ['Not saved yet', 'bg-stone text-ink-soft']
    const hasDraft = p.dirty || p.state === 'changed' || p.state === 'new'
    const primary = 'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[2px] px-4 font-medium disabled:opacity-50'
    const save = () => run('Saved. Only the team sees it until it is published.', async () => { const r = await p.onSave(); if (r && !r.ok) throw new Error('Not saved: see the list below') })
    const confirm = useConfirm()
    const publish = async () => {
        const n = p.warnings.length
        if (n && !(await confirm({ title: 'Publish anyway?', body: `${n} word${n === 1 ? '' : 's'} to look at again, listed beside the form. They are not errors.`, yes: 'Publish anyway' }))) return
        run('Published. The website shows it now.', async () => { const r = await p.onPublish(); if (r && !r.ok) throw new Error('Not published: see the list beside the form') })
    }
    const discard = async () => {
        const ok = await confirm(p.state === 'new'
            ? { title: 'Remove this?', body: 'It was never on the website.', yes: 'Remove', danger: true }
            : { title: 'Throw away the saved changes?', body: 'The website keeps what it shows now.', yes: 'Throw away the changes', danger: true })
        if (ok) run('Changes thrown away', p.onDiscard)
    }
    const hideOrShow = async () => {
        const hide = p.state !== 'hidden'
        if (hide && !(await confirm({ title: 'Hide this from the website?', body: 'Nothing is deleted: you can show it again.', yes: 'Hide it' }))) return
        run(hide ? 'Hidden from the website' : 'Shown on the website again', () => p.onHide(hide))
    }

    return (
        <div className="space-y-4 lg:sticky lg:top-8">
            <div className="border border-rule bg-paper px-5 py-5">
                <div className="flex items-center justify-between gap-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}>{label}</span>
                    {p.dirty && <span className="text-sm text-[#6b4f1d]">Unsaved edits</span>}
                </div>
                <div className="mt-4 space-y-2">
                    <button type="button" disabled={busy || !p.dirty} onClick={save} className={`${primary} border border-brand text-brand hover:bg-tint`}>Save changes</button>
                    {p.preview && (p.slug || p.dirty) && (
                        <button type="button" disabled={busy} onClick={() => run('', async () => {
                            const w = window.open('about:blank', '_blank')
                            const r = p.dirty ? await p.onSave() : null
                            if (r && !r.ok) { w?.close(); throw new Error('Not saved: see the list below') }
                            const path = p.preview!(r?.ok ? r.slug : p.slug ?? '')
                            if (w) w.location.href = `/admin/preview?path=${encodeURIComponent(path)}`
                        })} className={`${primary} text-brand underline decoration-gold underline-offset-4`}>
                            <ExternalLink size={16} strokeWidth={1.75} aria-hidden />Preview on the website
                        </button>
                    )}
                    {p.canPublish && (
                        <button type="button" disabled={busy || !hasDraft} onClick={publish} className={`${primary} bg-brand text-white hover:bg-brand-hover`}>Publish</button>
                    )}
                    {!p.canPublish && <p className="text-sm text-ink-soft">{p.whoPublishes}</p>}
                </div>
                {said && (
                    <p role="status" className={`note-in mt-3 flex items-start gap-1.5 text-sm ${said.ok ? 'text-brand' : 'text-[#8c1d18]'}`}>
                        {said.ok && <Check size={15} strokeWidth={2} aria-hidden className="tick-draw mt-0.5 shrink-0" />}{said.text}
                    </p>
                )}
                {busy && <p role="status" className="note-in mt-3 text-sm text-ink-soft">Working…</p>}
                <div className="mt-4 flex flex-col items-start gap-1 border-t border-rule pt-3 text-sm">
                    {(p.state === 'changed' || p.state === 'new') && (
                        <button type="button" disabled={busy} className="min-h-9 text-ink-soft underline underline-offset-4 hover:text-ink"
                            onClick={discard}>
                            {p.state === 'new' ? 'Remove (never published)' : 'Throw away the changes'}
                        </button>
                    )}
                    {p.canPublish && p.canHide && (
                        <button type="button" disabled={busy} className="min-h-9 text-ink-soft underline underline-offset-4 hover:text-ink"
                            onClick={hideOrShow}>
                            {p.state === 'hidden' ? 'Show on the website again' : 'Hide from the website'}
                        </button>
                    )}
                </div>
            </div>

            {p.problems.length > 0 && (
                <div role="alert" className="note-in border border-[#d9a8a2] bg-[#fbeeec] px-5 py-4 text-sm">
                    <p className="font-medium text-[#8c1d18]">To fix before saving</p>
                    <ul className="mt-2 space-y-1.5">{p.problems.map((x, i) => <li key={i}><span className="font-medium">{x.where}:</span> {x.message}</li>)}</ul>
                </div>
            )}
            {p.warnings.length > 0 && (
                <div className="border border-[#e3cfa6] bg-[#fbf5e9] px-5 py-4 text-sm">
                    <p className="font-medium text-[#6b4f1d]">Words to look at again</p>
                    <p className="mt-1 text-ink-soft">Not an error. The Lawyers Council rules and the website&apos;s style.</p>
                    <ul className="mt-3 space-y-3">{p.warnings.slice(0, 10).map((w, i) => <li key={i}><p className="font-medium">{w.where}</p><p className="text-ink-soft">{w.why}</p><p className="mt-0.5 italic">{w.text}</p></li>)}</ul>
                </div>
            )}
            {p.search && p.search.length > 0 && <SearchBox notes={p.search} />}
            {p.parts && p.parts.length > 0 && (
                <nav aria-label="Parts of this page" className="hidden border border-rule bg-paper px-5 py-4 text-sm lg:block">
                    <p className="font-medium">Go to</p>
                    <ul className="mt-2 grid grid-cols-2 gap-x-3">
                        {p.parts.map(x => <li key={x.id}><a href={`#${x.id}`} className="flex min-h-8 items-center text-ink-soft hover:text-ink">{x.label}</a></li>)}
                    </ul>
                </nav>
            )}
            {p.history.length > 0 && (
                <details className="border border-rule bg-paper px-5 py-4 text-sm">
                    <summary className="cursor-pointer font-medium">History</summary>
                    <ul className="mt-3 space-y-2">{p.history.map((h, i) => <li key={i}><span className="font-medium">{h.what}</span><br /><span className="text-ink-soft">{h.who}, {h.when}</span></li>)}</ul>
                </details>
            )}

            {/* on a phone the buttons above sit at the end of a long form: keep Save and Publish in reach while there is work to save */}
            {(p.dirty || (p.canPublish && hasDraft)) && (
                <>
                    <div className="h-20 lg:hidden" aria-hidden />
                    <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-rule bg-paper/95 px-4 py-3 backdrop-blur lg:hidden">
                        <button type="button" disabled={busy || !p.dirty} onClick={save} className={`${primary} border border-brand text-brand`}>{busy ? 'Working…' : p.dirty ? 'Save changes' : 'Saved'}</button>
                        {p.canPublish && <button type="button" disabled={busy || !hasDraft} onClick={publish} className={`${primary} bg-brand text-white`}>Publish</button>}
                    </div>
                </>
            )}
        </div>
    )
}

/** The search check beside the form: what to look at first, then what already passes, folded away. */
function SearchBox({ notes }: { notes: SearchNote[] }) {
    const todo = notes.filter(n => !n.ok)
    const done = notes.filter(n => n.ok)
    return (
        <div className="border border-rule bg-paper px-5 py-4 text-sm">
            <p className="font-medium">Search and AI check</p>
            <p className="mt-1 text-ink-soft">{todo.length ? `${todo.length} to look at. Advice only: publishing is not stopped.` : 'Reads well in Google and in AI answers.'}</p>
            {todo.length > 0 && (
                <ul className="mt-3 space-y-3">
                    {todo.map(n => (
                        <li key={n.label} className="flex gap-2.5">
                            <span aria-hidden className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-[#b07d2a]" />
                            <span><span className="block font-medium">{n.label}</span>{n.detail && <span className="block text-ink-soft">{n.detail}</span>}</span>
                        </li>
                    ))}
                </ul>
            )}
            {done.length > 0 && (
                <details className="mt-3 border-t border-rule pt-3" open={!todo.length}>
                    <summary className="cursor-pointer text-ink-soft">{done.length} {done.length === 1 ? 'check passes' : 'checks pass'}</summary>
                    <ul className="mt-2 space-y-1.5">
                        {done.map(n => <li key={n.label} className="flex gap-2"><Check size={15} strokeWidth={2} aria-hidden className="mt-0.5 shrink-0 text-brand" />{n.label}</li>)}
                    </ul>
                </details>
            )}
        </div>
    )
}
