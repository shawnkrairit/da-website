'use client'

import { RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { checkWebsite } from '@/app/admin/site-actions'

/** Check the website now: takes about a minute, and the page shows the new run when it is done. */
export function CheckNow({ first }: { first: boolean }) {
    const router = useRouter()
    const [busy, start] = useTransition()
    const [error, setError] = useState<string | null>(null)
    const run = () => start(async () => {
        setError(null)
        try {
            const r = await checkWebsite()
            if (!r.ok) setError(r.message)
            router.refresh()
        } catch {
            setError('The check did not finish. Try again, or sign in again.')
        }
    })
    return (
        <div>
            <button type="button" onClick={run} disabled={busy}
                className="inline-flex min-h-11 items-center gap-2 rounded-[2px] bg-brand px-5 font-medium text-white hover:bg-brand-hover disabled:opacity-60">
                <RefreshCw size={16} strokeWidth={1.75} aria-hidden className={busy ? 'animate-spin motion-reduce:animate-none' : undefined} />
                {busy ? 'Checking…' : first ? 'Check the website' : 'Check again'}
            </button>
            {busy && <p role="status" className="note-in mt-2 text-sm text-ink-soft">Reading every page and following every link. This takes about a minute; you can leave this page open.</p>}
            {error && <p role="alert" className="note-in mt-2 text-sm text-[#8c1d18]">{error}</p>}
        </div>
    )
}
