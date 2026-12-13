'use client'

import { LoaderCircle, Search, X } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useOptimistic, useRef, useState, useTransition } from 'react'

/** The back office's lists filter themselves: no button to press, and they keep up with new arrivals. */

/** Filters the list as the person types (after a short pause), by changing ?q= in the address. */
export function LiveSearch({ placeholder, label, className = '' }: { placeholder: string; label: string; className?: string }) {
    const router = useRouter()
    const path = usePathname()
    const params = useSearchParams()
    const [value, setValue] = useState(params.get('q') ?? '')
    const [pending, start] = useTransition()
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

    const go = (q: string) => {
        clearTimeout(timer.current)
        timer.current = setTimeout(() => {
            const u = new URLSearchParams(params.toString())
            if (q.trim()) u.set('q', q.trim()); else u.delete('q')
            const s = u.toString()
            start(() => router.replace(s ? `${path}?${s}` : path, { scroll: false }))
        }, 250)
    }
    useEffect(() => () => clearTimeout(timer.current), [])

    return (
        <div role="search" className={`relative w-full sm:w-80 ${className}`}>
            {pending
                ? <LoaderCircle size={17} strokeWidth={1.75} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 animate-spin text-ink-soft" aria-hidden />
                : <Search size={17} strokeWidth={1.75} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-soft" aria-hidden />}
            <input type="search" value={value} placeholder={placeholder} aria-label={label} autoComplete="off"
                onChange={e => { setValue(e.target.value); go(e.target.value) }}
                onKeyDown={e => { if (e.key === 'Escape' && value) { e.preventDefault(); setValue(''); go('') } }}
                className="h-11 w-full rounded-[2px] border border-rule-strong bg-paper pr-10 pl-10 outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 [&::-webkit-search-cancel-button]:hidden" />
            {value && (
                <button type="button" onClick={() => { setValue(''); go('') }} aria-label="Clear the search"
                    className="absolute top-1/2 right-1 inline-flex size-9 -translate-y-1/2 items-center justify-center text-ink-soft hover:text-ink">
                    <X size={16} strokeWidth={1.75} />
                </button>
            )}
        </div>
    )
}

/** A filter with many choices as one list instead of a row of buttons: choosing one opens the list filtered by it. */
export function FilterSelect({ label, value, options }: { label: string; value: string; options: { value: string; name: string; href: string }[] }) {
    const router = useRouter()
    // the choice shows at once, while the filtered list is on its way
    const [shown, show] = useOptimistic(value)
    const [pending, start] = useTransition()
    return (
        <select aria-label={label} value={shown} aria-busy={pending}
            onChange={e => {
                const o = options.find(x => x.value === e.target.value)
                if (o) start(() => { show(o.value); router.replace(o.href, { scroll: false }) })
            }}
            className="h-10 max-w-full rounded-[2px] border border-rule-strong bg-paper px-3 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 pointer-fine:text-[0.9375rem]">
            {options.map(o => <option key={o.value} value={o.value}>{o.name}</option>)}
        </select>
    )
}

/** Remembers the list's filters in this browser, so the list opens the way it was left (see the page that reads it). */
export function RememberView({ name }: { name: string }) {
    const params = useSearchParams()
    useEffect(() => {
        const u = new URLSearchParams(params.toString())
        u.delete('q') // a search is for now; the filters are kept
        document.cookie = `${name}=${encodeURIComponent(u.toString() || 'default')}; path=/admin; max-age=${60 * 60 * 24 * 60}; samesite=lax`
    }, [params, name])
    return null
}

/** Asks the server for the list again every so often while the page is in front, and when the person comes back to it. */
export function AutoRefresh({ seconds = 45 }: { seconds?: number }) {
    const router = useRouter()
    useEffect(() => {
        const tick = () => { if (document.visibilityState === 'visible') router.refresh() }
        const id = setInterval(tick, seconds * 1000)
        document.addEventListener('visibilitychange', tick)
        return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick) }
    }, [router, seconds])
    return null
}
