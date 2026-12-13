'use client'

import { usePathname } from 'next/navigation'

/** Something on a back office screen failed (most often a sign-in that has ended): said inside the back office, with a way on. */
export default function DeskError({ unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
    const path = usePathname()
    return (
        <div className="mx-auto max-w-2xl py-6">
            <h1 className="text-[2rem] leading-tight font-medium">That did not go through</h1>
            <p className="mt-3 text-ink-soft">Your sign-in may have ended. Sign in again, then try once more.</p>
            <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={() => unstable_retry()} className="btn inline-flex min-h-11 items-center rounded-[2px] bg-brand px-5 font-medium text-white hover:bg-brand-hover">Try again</button>
                <a href={`/admin/login?callbackUrl=${encodeURIComponent(path)}`} className="inline-flex min-h-11 items-center rounded-[2px] border border-brand px-5 font-medium text-brand hover:bg-paper">Sign in again</a>
            </div>
        </div>
    )
}
