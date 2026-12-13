'use client'

import { Check, Copy, KeyRound } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { resetPassword, saveMember, setActive } from '@/app/admin/team-actions'
import { useConfirm } from './Confirm'
import { inputCls, radioKeys, useLeaveGuard } from './EditorParts'

type Role = 'admin' | 'head' | 'staff'
export type MemberView = { id: string | null; name: string; email: string; role: Role; departments: string[]; publishInsights: boolean; active: boolean; mustChangePassword: boolean }

const ROLES: { key: Role; name: string; does: string }[] = [
    { key: 'staff', name: 'Staff', does: 'Sees the Inbox of their departments. Saves changes to people and insights for an admin to publish.' },
    { key: 'head', name: 'Head of department', does: 'The same, for the departments they head, and assigns the work. Gets the reminders once they are on.' },
    { key: 'admin', name: 'Admin', does: 'Sees every department, publishes, and manages the team and who gets emails.' },
]

/** A temporary password, shown once: the admin hands it over in person. */
function Handover({ name, password, again }: { name: string; password: string; again?: boolean }) {
    const [copied, setCopied] = useState(false)
    return (
        <div role="status" className="note-in border-2 border-gold bg-[#fbf5e9] px-5 py-5">
            <p className="flex items-center gap-2 font-medium"><KeyRound size={18} strokeWidth={1.75} aria-hidden />{again ? `New temporary password for ${name}` : `${name} can sign in now`}</p>
            <p className="mt-1 text-sm text-ink-soft">Shown only this once. Give it to them in person or read it out by phone, not by email or chat. When they sign in with it, they choose their own password.</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
                <code className="rounded-[2px] border border-rule-strong bg-paper px-4 py-2.5 font-mono text-lg tracking-wider select-all">{password}</code>
                <button type="button" onClick={async () => { await navigator.clipboard.writeText(password); setCopied(true) }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-[2px] border border-brand px-4 font-medium text-brand hover:bg-paper">
                    {copied ? <><Check size={16} strokeWidth={2} aria-hidden />Copied</> : <><Copy size={16} strokeWidth={1.75} aria-hidden />Copy</>}
                </button>
            </div>
            <p className="mt-3 text-sm">Sign-in page: <span className="font-medium">{typeof window !== 'undefined' ? `${window.location.origin}/admin/login` : '/admin/login'}</span></p>
        </div>
    )
}

export default function MemberForm({ member, departments, self }: { member: MemberView; departments: { key: string; name: string }[]; self: boolean }) {
    const router = useRouter()
    const [m, setM] = useState(member)
    const [problem, setProblem] = useState('')
    const [said, say] = useState('')
    const [handover, setHandover] = useState<{ password: string; again?: boolean } | null>(null)
    const [busy, start] = useTransition()
    const confirm = useConfirm()
    const isNew = !member.id
    // what the form held when it was last saved: leaving with anything else asks first
    const edits = (v: MemberView) => JSON.stringify([v.name, v.email, v.role, [...v.departments].sort(), v.publishInsights])
    const [kept, setKept] = useState(() => edits(member))
    useLeaveGuard(edits(m) !== kept)

    const save = () => start(async () => {
        setProblem(''); say('')
        const r = await saveMember(member.id, { name: m.name, email: m.email, role: m.role, departments: m.departments, publishInsights: m.publishInsights })
        if (!r.ok) { setProblem(r.message); return }
        setKept(edits(m))
        // the password shows here once: staying on this page keeps it on screen until the admin moves on
        if (r.password) { setHandover({ password: r.password }); window.scrollTo(0, 0); return }
        say('Saved'); router.refresh()
    })
    const reset = async () => {
        if (!(await confirm({ title: `Make a new temporary password for ${m.name}?`, body: 'Their current password stops working and they are signed out.', yes: 'Make a new password' }))) return
        start(async () => { const r = await resetPassword(member.id!); if (!r.ok) setProblem(r.message); else { setHandover({ password: r.password!, again: true }); router.refresh() } })
    }
    const toggle = async () => {
        const on = !m.active
        if (!on && !(await confirm({ title: `Turn off sign-in for ${m.name}?`, body: 'They are signed out at once. Nothing they did is deleted, and you can turn it on again.', yes: 'Turn off sign-in', danger: true }))) return
        start(async () => { const r = await setActive(member.id!, on); if (!r.ok) setProblem(r.message); else { setM({ ...m, active: on }); router.refresh() } })
    }

    if (handover && isNew) return (
        <div className="max-w-2xl space-y-6">
            <Handover name={m.name} password={handover.password} />
            <div className="flex flex-wrap gap-3">
                <Link href="/admin/team" className="inline-flex min-h-11 items-center rounded-[2px] bg-brand px-5 font-medium text-white hover:bg-brand-hover">Back to the team</Link>
                <Link href="/admin/team/new" className="inline-flex min-h-11 items-center rounded-[2px] border border-brand px-5 font-medium text-brand hover:bg-paper">Add another person</Link>
            </div>
        </div>
    )

    return (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-6">
                {handover && <Handover name={m.name} password={handover.password} again={handover.again} />}
                <section className="border border-rule bg-paper" aria-label="Who they are">
                    <h2 className="border-b border-rule px-5 py-3.5 text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">Who they are</h2>
                    <div className="grid gap-5 px-5 py-5 sm:grid-cols-2">
                        <label className="block"><span className="font-medium">Name</span>
                            <input className={`${inputCls} mt-2`} value={m.name} onChange={e => setM({ ...m, name: e.target.value })} autoComplete="off" /></label>
                        <label className="block"><span className="font-medium">Work email</span><span className="block text-sm text-ink-soft">They sign in with it</span>
                            <input type="email" className={`${inputCls} mt-2`} value={m.email} onChange={e => setM({ ...m, email: e.target.value })} autoComplete="off" placeholder="name@dejudom.com" /></label>
                    </div>
                </section>

                <section className="border border-rule bg-paper" aria-label="Role">
                    <h2 className="border-b border-rule px-5 py-3.5 text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">Role</h2>
                    <div role="radiogroup" aria-label="Role" onKeyDown={radioKeys} className="grid gap-3 px-5 py-5 md:grid-cols-3">
                        {ROLES.map(r => (
                            <button key={r.key} type="button" role="radio" aria-checked={m.role === r.key} tabIndex={m.role === r.key ? 0 : -1} disabled={self && r.key !== 'admin'}
                                onClick={() => setM({ ...m, role: r.key })}
                                className={`flex flex-col items-start gap-1 border px-4 py-3.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${m.role === r.key ? 'border-brand bg-[#eef3f0] ring-1 ring-brand' : 'border-rule-strong hover:border-brand'}`}>
                                <span className="flex items-center gap-2 font-medium">
                                    <span className={`inline-flex size-4 items-center justify-center rounded-full border ${m.role === r.key ? 'border-brand' : 'border-rule-strong'}`}>{m.role === r.key && <span className="size-2 rounded-full bg-brand" />}</span>
                                    {r.name}
                                </span>
                                <span className="text-sm text-ink-soft">{r.does}</span>
                            </button>
                        ))}
                    </div>
                    {self && <p className="px-5 pb-4 text-sm text-ink-soft">You cannot take away your own admin role: another admin can.</p>}
                </section>

                <section className="border border-rule bg-paper" aria-label="Departments they see">
                    <h2 className="border-b border-rule px-5 py-3.5 text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">Departments they see</h2>
                    <div className="px-5 py-5">
                        {m.role === 'admin' ? <p className="text-ink-soft">An admin sees every department.</p> : (
                            <>
                                <p className="mb-3 text-sm text-ink-soft">They see the enquiries and documents of these departments only.</p>
                                <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
                                    {departments.map(d => (
                                        <label key={d.key} className="flex min-h-10 items-center gap-3">
                                            <input type="checkbox" className="size-4 accent-brand" checked={m.departments.includes(d.key)}
                                                onChange={e => setM({ ...m, departments: e.target.checked ? [...m.departments, d.key] : m.departments.filter(k => k !== d.key) })} />
                                            {d.name}
                                        </label>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </section>

                <section className="border border-rule bg-paper" aria-label="Website">
                    <h2 className="border-b border-rule px-5 py-3.5 text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">Website</h2>
                    <div className="px-5 py-5">
                        {m.role === 'admin' ? <p className="text-ink-soft">An admin publishes people and insights.</p> : (
                            <label className="flex items-start gap-3">
                                <input type="checkbox" className="mt-1 size-4 accent-brand" checked={m.publishInsights} onChange={e => setM({ ...m, publishInsights: e.target.checked })} />
                                <span><span className="font-medium">Publishes insights</span><span className="block text-sm text-ink-soft">Can put insights on the website. People pages are published by an admin only.</span></span>
                            </label>
                        )}
                    </div>
                </section>
            </div>

            <div className="space-y-4 lg:sticky lg:top-8">
                <div className="border border-rule bg-paper px-5 py-5">
                    {!isNew && (
                        <p className="mb-4 flex flex-wrap items-center gap-2 text-sm">
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${m.active ? 'bg-[#e6f0ea] text-brand' : 'bg-stone text-ink-soft'}`}>{m.active ? 'Can sign in' : 'Sign-in turned off'}</span>
                            {m.active && member.mustChangePassword && <span className="text-ink-soft">Has not chosen a password yet</span>}
                        </p>
                    )}
                    <button type="button" disabled={busy} onClick={save} className="inline-flex min-h-11 w-full items-center justify-center rounded-[2px] bg-brand px-4 font-medium text-white hover:bg-brand-hover disabled:opacity-50">
                        {busy ? 'Working…' : isNew ? 'Add and make a password' : 'Save'}
                    </button>
                    {isNew && <p className="mt-2 text-sm text-ink-soft">You get a temporary password to hand over. They choose their own at their first sign-in.</p>}
                    {said && <p role="status" className="note-in mt-3 flex items-center gap-1.5 text-sm text-brand"><Check size={15} strokeWidth={2} aria-hidden className="tick-draw" />{said}</p>}
                    {problem && <p role="alert" className="note-in mt-3 border-l-2 border-[#b3261e] bg-[#fbeeec] px-3 py-2 text-sm text-[#8c1d18]">{problem}</p>}
                    {!isNew && !self && (
                        <div className="mt-4 flex flex-col items-start gap-1 border-t border-rule pt-3 text-sm">
                            <button type="button" disabled={busy} onClick={reset} className="min-h-9 text-ink-soft underline underline-offset-4 hover:text-ink">Make a new temporary password</button>
                            <button type="button" disabled={busy} onClick={toggle} className="min-h-9 text-ink-soft underline underline-offset-4 hover:text-ink">{m.active ? 'Turn off sign-in' : 'Turn on sign-in'}</button>
                        </div>
                    )}
                    {self && <p className="mt-4 border-t border-rule pt-3 text-sm text-ink-soft">This is you. <Link href="/admin/password" className="text-brand underline decoration-gold underline-offset-4">Change my password</Link></p>}
                </div>
            </div>
        </div>
    )
}
