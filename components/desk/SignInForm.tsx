'use client'

import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { authClient } from '@/lib/auth-client'

const field = 'mt-2 block h-12 w-full rounded-[2px] border border-field bg-paper px-3.5 text-base outline-none transition-[border-color,box-shadow] focus:border-brand focus:shadow-[0_0_0_3px_rgba(19,64,47,0.15)]'

export default function SignInForm({ next }: { next: string }) {
    const [show, setShow] = useState(false)
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    async function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        setError(''); setBusy(true)
        const { error } = await authClient.signIn.email({ email: String(f.get('email')).trim(), password: String(f.get('password')) })
        if (error) {
            setError(error.status === 429 ? 'Too many tries. Wait a minute, then try again.'
                : error.code === 'FAILED_TO_CREATE_SESSION' ? 'This sign-in is turned off. Ask the back office admin.'
                : 'That email and password do not match.')
            setBusy(false)
            return
        }
        // a full load, so the back office opens with the new session
        window.location.assign(next)
    }

    return (
        <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
            <div>
                <label htmlFor="email" className="text-sm font-medium">Work email</label>
                <input id="email" name="email" type="email" required autoComplete="username" inputMode="email" autoCapitalize="none" spellCheck={false} className={field} />
            </div>
            <div>
                <div className="flex items-baseline justify-between">
                    <label htmlFor="password" className="text-sm font-medium">Password</label>
                    <Link href="/admin/forgot-password" className="text-sm text-ink-soft underline decoration-rule-strong underline-offset-4 hover:decoration-gold">Forgot it?</Link>
                </div>
                <div className="relative">
                    <input id="password" name="password" type={show ? 'text' : 'password'} required autoComplete="current-password" className={`${field} pr-12`} />
                    <button type="button" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide the password' : 'Show the password'} aria-pressed={show}
                        className="absolute top-0 right-0 grid size-12 place-items-center text-ink-soft hover:text-ink">
                        {show ? <EyeOff size={19} strokeWidth={1.75} aria-hidden /> : <Eye size={19} strokeWidth={1.75} aria-hidden />}
                    </button>
                </div>
            </div>
            {error && <p role="alert" className="note-in border-l-2 border-[#b3261e] bg-[#fbeeec] px-3 py-2.5 text-sm text-[#8c1d18]">{error}</p>}
            <button type="submit" disabled={busy}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-[2px] bg-brand font-medium text-white transition-colors hover:bg-brand-hover disabled:opacity-70">
                {busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
                {busy ? 'Signing in' : 'Sign in'}
            </button>
        </form>
    )
}
