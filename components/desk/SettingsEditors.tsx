'use client'

import { Check, Pencil, Plus, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useOptimistic, useRef, useState, useTransition } from 'react'
import { setInsightPublisher } from '@/app/admin/actions'
import { deleteDepartment, saveDepartment, sendTestEmail, setAcknowledgement, setFromAddress, setRoute } from '@/app/admin/settings-actions'
import { useConfirm } from './Confirm'
import { foldAway, useArrived } from './DeskMotion'
import { Knob, SavedNote, inputCls, useLeaveGuard, useSaid } from './EditorParts'

/** The editable parts of "Who gets emails". An admin edits; everyone else reads. */

type L = { en: string; th: string; cn: string }
export type DepartmentView = { key: string; name: string; senderName: L; sendTo: string[]; copyTo: string[] }

function Addresses({ label, hint, list, set, add }: { label: string; hint: string; list: string[]; set: (v: string[]) => void; add: string }) {
    return (
        <fieldset>
            <legend className="font-medium">{label}</legend>
            <p className="text-sm text-ink-soft">{hint}</p>
            <div className="mt-2 space-y-2">
                {list.map((a, i) => (
                    <div key={i} className="flex gap-2">
                        <input type="email" className={inputCls} value={a} placeholder="name@dejudom.com" aria-label={`${label}, address ${i + 1}`}
                            onChange={e => set(list.map((x, j) => (j === i ? e.target.value : x)))} />
                        <button type="button" onClick={() => set(list.filter((_, j) => j !== i))} aria-label={`Remove ${a || 'this address'}`}
                            className="inline-flex size-11 shrink-0 items-center justify-center text-ink-soft hover:text-ink"><X size={16} strokeWidth={1.75} /></button>
                    </div>
                ))}
                {list.length < 10 && (
                    <button type="button" onClick={() => set([...list, ''])} className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-brand">
                        <Plus size={16} strokeWidth={1.75} aria-hidden />{add}
                    </button>
                )}
            </div>
        </fieldset>
    )
}

/** One department: its addresses at a glance, and for an admin an Edit button that opens the form in place. */
export function DepartmentCard({ dept, sources, admin }: { dept: DepartmentView | null; sources: string[]; admin: boolean }) {
    const router = useRouter()
    const blank: DepartmentView = { key: '', name: '', senderName: { en: '', th: '', cn: '' }, sendTo: [''], copyTo: [] }
    const [open, setOpen] = useState(false)
    const [form, setForm] = useState<DepartmentView>(dept ?? blank)
    const [problem, setProblem] = useState('')
    const [busy, start] = useTransition()
    const confirm = useConfirm()
    const arrived = useArrived(dept?.key ?? '')
    const card = useRef<HTMLElement>(null)
    const heading = useRef<HTMLHeadingElement>(null)
    // Edit (or Add a department): the focus goes back to it when the form closes
    const opener = useRef<HTMLButtonElement>(null)
    const back = useRef(false)
    const [said, say] = useSaid()
    const changed = open && JSON.stringify(form) !== JSON.stringify(dept ?? blank)
    useLeaveGuard(changed)

    useEffect(() => {
        if (open) heading.current?.focus()
        else if (back.current) { back.current = false; opener.current?.focus() }
    }, [open])

    const cancel = async () => {
        if (changed && !(await confirm({ title: 'Close without saving?', body: 'Your changes to this department are not saved.', yes: 'Close without saving', no: 'Keep editing', danger: true }))) return
        back.current = true; setOpen(false); setProblem(''); setForm(dept ?? blank)
    }
    const save = () => start(async () => {
        setProblem('')
        const r = await saveDepartment(dept?.key ?? null, { name: form.name, senderName: form.senderName, sendTo: form.sendTo, copyTo: form.copyTo })
        if (!r.ok) { setProblem(r.message); return }
        back.current = true
        setOpen(false)
        if (!dept) setForm(blank)
        else say('Saved. Applies to the next enquiry.')
        router.refresh()
    })
    const remove = async () => {
        if (!dept || !(await confirm({ title: `Remove the department ${dept.name}?`, body: 'Its addresses go with it. If anything still uses it (a part of the website, an enquiry, a person), it stays and you are told what.', yes: 'Remove the department', danger: true }))) return
        start(async () => {
            const r = await deleteDepartment(dept.key)
            if (!r.ok) { setProblem(r.message); return }
            await foldAway(card.current)
            router.refresh()
        })
    }

    if (!open) {
        if (!dept) return admin ? (
            <button ref={opener} type="button" onClick={() => setOpen(true)} className="flex min-h-40 items-center justify-center gap-2 border border-dashed border-rule-strong bg-paper/60 font-medium text-brand hover:bg-paper">
                <Plus size={18} strokeWidth={1.75} aria-hidden />Add a department
            </button>
        ) : null
        return (
            <section className={`flex flex-col border border-rule bg-paper ${arrived}`} aria-label={dept.name}>
                <div className="flex items-start justify-between gap-3 border-b border-rule px-5 py-3.5">
                    <h3 className="font-medium">{dept.name}</h3>
                    {admin && (
                        <button ref={opener} type="button" onClick={() => { setForm(dept); setOpen(true) }} aria-label={`Edit ${dept.name}`}
                            className="-my-1.5 inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-brand"><Pencil size={14} strokeWidth={1.75} aria-hidden />Edit</button>
                    )}
                </div>
                <dl className="flex-1 space-y-3 px-5 py-4 text-sm">
                    <div><dt className="text-ink-soft">Emails go to</dt><dd className="mt-0.5 space-y-0.5">{dept.sendTo.map(a => <p key={a} className="font-medium break-all">{a}</p>)}</dd></div>
                    {dept.copyTo.length > 0 && <div><dt className="text-ink-soft">Copy to</dt><dd className="mt-0.5 space-y-0.5">{dept.copyTo.map(a => <p key={a} className="break-all">{a}</p>)}</dd></div>}
                    <div><dt className="text-ink-soft">From the website</dt><dd className="mt-0.5">{sources.length ? sources.join(', ') : <span className="text-ink-soft">Nothing yet</span>}</dd></div>
                </dl>
                {said && <p role="status" className="px-5 pb-4 text-sm"><SavedNote text={said} /></p>}
                {problem && <p role="alert" className="note-in px-5 pb-4 text-sm text-[#8c1d18]">{problem}</p>}
            </section>
        )
    }

    return (
        <section ref={card} className="note-in border-2 border-brand bg-paper sm:col-span-2" aria-label={dept ? `Edit ${dept.name}` : 'New department'}>
            <div className="border-b border-rule px-5 py-3.5"><h3 ref={heading} tabIndex={-1} className="font-medium outline-none">{dept ? `Edit ${dept.name}` : 'New department'}</h3></div>
            <div className="space-y-5 px-5 py-5">
                <label className="block"><span className="font-medium">Name</span><span className="block text-sm text-ink-soft">As the team sees it in the Inbox</span>
                    <input className={`${inputCls} mt-2`} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
                <Addresses label="Emails go to" hint="Every enquiry for this department is emailed to each of these." list={form.sendTo} set={sendTo => setForm({ ...form, sendTo })} add="Add an address" />
                <Addresses label="Copy to" hint="Optional: someone who should see every enquiry too, e.g. a head of department." list={form.copyTo} set={copyTo => setForm({ ...form, copyTo })} add="Add a copy" />
                <details className="group">
                    <summary className="cursor-pointer font-medium">Name the sender reads <span className="font-normal text-ink-soft">(&ldquo;Your enquiry has reached our … team&rdquo;)</span></summary>
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                        {(['en', 'th', 'cn'] as const).map(l => (
                            <label key={l} className="block text-sm"><span className="text-ink-soft">{{ en: 'English', th: 'Thai', cn: 'Chinese' }[l]}</span>
                                <input className={`${inputCls} mt-1`} lang={l === 'cn' ? 'zh' : l} value={form.senderName[l]} onChange={e => setForm({ ...form, senderName: { ...form.senderName, [l]: e.target.value } })} /></label>
                        ))}
                    </div>
                    <p className="mt-2 text-sm text-ink-soft">Left empty, the note says &ldquo;our team&rdquo;.</p>
                </details>
                {problem && <p role="alert" className="note-in border-l-2 border-[#b3261e] bg-[#fbeeec] px-3 py-2 text-sm text-[#8c1d18]">{problem}</p>}
                <div className="flex flex-wrap items-center gap-3">
                    <button type="button" disabled={busy} onClick={save} className="inline-flex min-h-11 items-center rounded-[2px] bg-brand px-5 font-medium text-white hover:bg-brand-hover disabled:opacity-50">{busy ? 'Saving…' : dept ? 'Save' : 'Add the department'}</button>
                    <button type="button" disabled={busy} onClick={cancel} className="min-h-11 px-3 text-ink-soft hover:text-ink">Cancel</button>
                    {dept && dept.key !== 'general' && <button type="button" disabled={busy} onClick={remove} className="ml-auto min-h-11 text-sm text-ink-soft underline underline-offset-4 hover:text-[#8c1d18]">Remove this department</button>}
                </div>
            </div>
        </section>
    )
}

/** Which department a part of the website sends to: saved the moment it changes. */
export function RouteSelect({ source, label, value, departments }: { source: string; label: string; value: string; departments: { key: string; name: string }[] }) {
    const router = useRouter()
    const [v, setV] = useState(value)
    // follow a change saved elsewhere (another admin), without re-mounting: the "Saved" note stays on screen
    const [was, setWas] = useState(value)
    if (value !== was) { setWas(value); setV(value) }
    const [said, say] = useState<'' | 'saved' | string>('')
    const [busy, start] = useTransition()
    return (
        <div className="flex items-center gap-2">
            <select aria-label={`${label}: department`} className={`${inputCls} py-2`} value={v} disabled={busy}
                onChange={e => {
                    const next = e.target.value, before = v
                    setV(next); say('')
                    start(async () => {
                        const r = await setRoute(source, next)
                        if (!r.ok) { setV(before); say(r.message); return }
                        say('saved'); router.refresh()
                        setTimeout(() => say(''), 2500)
                    })
                }}>
                {departments.map(d => <option key={d.key} value={d.key}>{d.name}</option>)}
            </select>
            <span className="w-16 shrink-0 text-sm" role="status">
                {busy ? <span className="text-ink-soft">Saving…</span> : said === 'saved' ? <span className="note-in inline-flex items-center gap-1 text-brand"><Check size={15} strokeWidth={2} aria-hidden className="tick-draw" />Saved</span> : said ? <span className="note-in inline-block text-[#8c1d18]">{said}</span> : null}
            </span>
        </div>
    )
}

/** The note to the sender, on or off. */
export function AcknowledgementSwitch({ on }: { on: boolean }) {
    const router = useRouter()
    const [v, setV] = useState(on)
    const [busy, start] = useTransition()
    const confirm = useConfirm()
    return (
        <button type="button" role="switch" aria-checked={v} aria-label="Send the note to the sender" disabled={busy}
            onClick={async () => {
                if (v && !(await confirm({ title: 'Turn off the note to the sender?', body: 'Senders will no longer get their reference number by email.', yes: 'Turn it off' }))) return
                const next = !v
                setV(next)
                start(async () => { const r = await setAcknowledgement(next); if (!r.ok) setV(!next); router.refresh() })
            }}
            className="inline-flex min-h-9 items-center gap-2.5 disabled:opacity-60">
            <Knob on={v} />
            <span className={v ? 'font-medium' : 'text-ink-soft'}>{v ? 'On' : 'Off'}</span>
        </button>
    )
}

/** Team page: whether someone who is not an admin publishes insights. The knob moves on the click; a refusal puts it back. */
export function PublisherSwitch({ id, name, on }: { id: string; name: string; on: boolean }) {
    const [shown, show] = useOptimistic(on)
    const [problem, setProblem] = useState('')
    const [busy, start] = useTransition()
    return (
        <>
            <button type="button" role="switch" aria-checked={shown} aria-label={`${name} publishes insights`} aria-busy={busy}
                onClick={() => {
                    const next = !shown
                    setProblem('')
                    start(async () => {
                        show(next)
                        const fd = new FormData()
                        fd.set('id', id); fd.set('on', next ? '1' : '')
                        const r = await setInsightPublisher(fd).catch(() => ({ ok: false as const, message: 'Not changed: the connection or the server failed. Try again.' }))
                        if (!r.ok) setProblem(r.message)
                    })
                }}
                className="inline-flex min-h-9 items-center gap-2.5">
                <Knob on={shown} />
                <span className={shown ? 'font-medium' : 'text-ink-soft'}>{shown ? 'Yes' : 'No'}</span>
            </button>
            {problem && <p role="alert" className="note-in mt-1 w-full text-sm text-[#8c1d18]">{problem}</p>}
        </>
    )
}

/** The address emails come from. */
export function FromAddress({ value }: { value: string }) {
    const router = useRouter()
    const [v, setV] = useState(value)
    const [said, say] = useState('')
    const [busy, start] = useTransition()
    return (
        <form className="flex flex-wrap items-center gap-2" noValidate onSubmit={e => {
            e.preventDefault()
            start(async () => { const r = await setFromAddress(v); say(r.ok ? 'Saved' : r.message); if (r.ok) router.refresh() })
        }}>
            <input type="email" aria-label="Emails come from" className={`${inputCls} max-w-xs`} placeholder="e.g. website@dejudom.com" value={v} onChange={e => { setV(e.target.value); say('') }} />
            <button disabled={busy || v === value} className="inline-flex min-h-11 items-center rounded-[2px] border border-brand px-4 font-medium text-brand hover:bg-tint disabled:opacity-40">Save</button>
            {said && <span role="status" className={`note-in inline-flex items-center gap-1 text-sm ${said === 'Saved' ? 'text-brand' : 'text-[#8c1d18]'}`}>{said === 'Saved' && <Check size={15} strokeWidth={2} aria-hidden className="tick-draw" />}{said}</span>}
        </form>
    )
}

/** Sends one email to the signed-in admin, and says what the email service answered */
export function TestEmail({ to }: { to: string }) {
    const router = useRouter()
    const [said, say] = useState<{ ok: boolean; message: string } | null>(null)
    const [busy, start] = useTransition()
    return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <button type="button" disabled={busy} onClick={() => { say(null); start(async () => { const r = await sendTestEmail(); say(r); router.refresh() }) }}
                className="inline-flex min-h-11 items-center rounded-[2px] border border-brand px-4 font-medium text-brand hover:bg-tint disabled:opacity-40">
                {busy ? 'Sending…' : `Send a test email to ${to}`}
            </button>
            {said && <span role="status" className={`note-in inline-flex items-center gap-1 text-sm ${said.ok ? 'text-brand' : 'text-[#8c1d18]'}`}>{said.ok && <Check size={15} strokeWidth={2} aria-hidden className="tick-draw" />}{said.message}</span>}
        </div>
    )
}
