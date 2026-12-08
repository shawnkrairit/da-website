'use client'

import { Eye, EyeOff } from 'lucide-react'
import { useState, useTransition } from 'react'
import { changeMyPassword } from '@/app/admin/team-actions'

const field = 'mt-2 block h-12 w-full rounded-[2px] border border-field bg-paper px-3.5 text-base outline-none focus:border-brand focus:shadow-[0_0_0_3px_rgba(19,64,47,0.15)]'

/** Choose a new password: the current one (or the temporary one the admin gave), then the new one twice. */
export default function PasswordForm({ forced }: { forced: boolean }) {
    const [show, setShow] = useState(false)
    const [problem, setProblem] = useState('')
    const [busy, start] = useTransition()
    const [next, setNext] = useState('')

    return (
        <form className="mt-8 space-y-5" noValidate onSubmit={e => {
            e.preventDefault()
            const f = new FormData(e.currentTarget)
            setProblem('')
            start(async () => {
                const r = await changeMyPassword(String(f.get('current')), String(f.get('next')), String(f.get('again')))
                if (!r.ok) { setProblem(r.message); return }
                window.location.assign('/admin?changed=1')
            })
        }}>
            <div>
                <label htmlFor="current" className="text-sm font-medium">{forced ? 'The temporary password you were given' : 'Your current password'}</label>
                <input id="current" name="current" type={show ? 'text' : 'password'} required autoComplete="current-password" className={field} />
            </div>
            <div>
                <label htmlFor="next" className="text-sm font-medium">New password</label>
                <p className="text-sm text-ink-soft">At least 12 characters. A short sentence is easy to remember and hard to guess.</p>
                <input id="next" name="next" type={show ? 'text' : 'password'} required minLength={12} autoComplete="new-password" className={field} value={next} onChange={e => setNext(e.target.value)} />
                <p className={`mt-1.5 text-sm ${next.length >= 12 ? 'text-brand' : 'text-ink-soft'}`} aria-live="polite">{next.length} of at least 12</p>
            </div>
            <div>
                <label htmlFor="again" className="text-sm font-medium">The new password again</label>
                <input id="again" name="again" type={show ? 'text' : 'password'} required autoComplete="new-password" className={field} />
            </div>
            <button type="button" onClick={() => setShow(!show)} className="inline-flex min-h-9 items-center gap-2 text-sm text-ink-soft hover:text-ink">
                {show ? <EyeOff size={16} strokeWidth={1.75} aria-hidden /> : <Eye size={16} strokeWidth={1.75} aria-hidden />}{show ? 'Hide the passwords' : 'Show the passwords'}
            </button>
            {problem && <p role="alert" className="note-in border-l-2 border-[#b3261e] bg-[#fbeeec] px-3 py-2.5 text-sm text-[#8c1d18]">{problem}</p>}
            <button disabled={busy} className="inline-flex h-12 w-full items-center justify-center rounded-[2px] bg-brand font-medium text-white hover:bg-brand-hover disabled:opacity-60">
                {busy ? 'Saving…' : 'Save my new password'}
            </button>
        </form>
    )
}
