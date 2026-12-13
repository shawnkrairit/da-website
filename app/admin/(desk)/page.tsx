import { ArrowRight, Paperclip } from 'lucide-react'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Prisma } from '@/app/generated/prisma/client'
import { Arrival, Arrivals } from '@/components/desk/DeskMotion'
import { AutoRefresh, FilterSelect, LiveSearch, RememberView } from '@/components/desk/ListTools'
import { STATUSES, ago, daysUntil, isStatus, refOf } from '@/lib/desk'
import { routing } from '@/lib/routing'
import { canSee, deskUser, waitingToPublish } from '@/lib/desk-session'
import prisma from '@/lib/prisma'

export const metadata = { title: 'Inbox' }

type Search = { status?: string; dept?: string; q?: string; who?: string }
const VIEW = 'desk_inbox'
const WHO = [{ key: '', name: 'Anyone' }, { key: 'me', name: 'Me' }, { key: 'none', name: 'No one yet' }] as const

/** The Inbox opens the way the person left it (tab, department, who handles it): kept in this browser by RememberView. */
async function remembered() {
    const raw = (await cookies()).get(VIEW)?.value
    if (!raw || raw === 'default') return null
    let saved: URLSearchParams
    try { saved = new URLSearchParams(raw.includes('%') ? decodeURIComponent(raw) : raw) } catch { return null }
    const clean = new URLSearchParams()
    for (const k of ['status', 'dept', 'who']) { const v = saved.get(k); if (v && /^[a-z-]{1,20}$/.test(v)) clean.set(k, v) }
    return clean.size ? clean.toString() : null
}

export default async function InboxPage({ searchParams }: { searchParams: Promise<Search> }) {
    const me = await deskUser()
    const { departments } = await routing()
    const departmentName = (k: string) => departments.find(d => d.key === k)?.name ?? k
    const sp = await searchParams
    if (!Object.keys(sp).length) { const view = await remembered(); if (view) redirect(`/admin?${view}`) }
    const status = sp.status === 'all' ? 'all' : sp.status && isStatus(sp.status) ? sp.status : 'new'
    const dept = sp.dept && canSee(me, sp.dept) ? sp.dept : ''
    const who = sp.who === 'me' || sp.who === 'none' ? sp.who : ''
    const q = (sp.q ?? '').trim().slice(0, 100)

    const ref = /^(?:DA-?)?0*(\d{1,7})$/i.exec(q)
    const base: Prisma.EnquiryWhereInput = {
        department: dept ? dept : { in: me.departments },
        ...(who && { assignedToId: who === 'me' ? me.id : null }),
        ...(q && {
            OR: [
                { name: { contains: q, mode: 'insensitive' } },
                { email: { contains: q, mode: 'insensitive' } },
                ...(ref ? [{ number: Number(ref[1]) }] : []),
            ],
        }),
    }
    const [rows, counts, waiting] = await Promise.all([
        prisma.enquiry.findMany({
            where: { ...base, ...(status !== 'all' && { status }) },
            orderBy: { createdAt: 'desc' },
            take: 100,
            include: { assignedTo: { select: { name: true } }, files: { select: { deleteAt: true, keptAt: true, deletedAt: true } } },
        }),
        prisma.enquiry.groupBy({ by: ['status'], where: base, _count: true }),
        waitingToPublish(me),
    ])
    const count = (s: string) => s === 'all' ? counts.reduce((n, c) => n + c._count, 0) : counts.find(c => c.status === s)?._count ?? 0
    // every link says its status, so a plain /admin always means "open the Inbox the way I left it"
    const link = (p: Partial<Search>) => {
        const next = { status, dept, who, q, ...p }
        const u = new URLSearchParams({ status: next.status || 'new' })
        if (next.dept) u.set('dept', next.dept)
        if (next.who) u.set('who', next.who)
        if (next.q) u.set('q', next.q)
        return `/admin?${u}`
    }
    const filtered = status !== 'new' || dept || who || q
    const statusName = status === 'all' ? '' : STATUSES.find(x => x.key === status)!.name.toLowerCase()
    const showing = [
        `${statusName ? `${statusName[0].toUpperCase()}${statusName.slice(1)} enquiries` : 'All enquiries'}`,
        dept ? `in ${departmentName(dept)}` : me.role === 'admin' ? 'in every department' : 'in your departments',
        who === 'me' ? 'handled by you' : who === 'none' ? 'that no one handles yet' : '',
        q ? `matching “${q}”` : '',
    ].filter(Boolean).join(' ')
    const tabs = [...STATUSES, { key: 'all', name: 'All' }]
    const mine = departments.filter(d => canSee(me, d.key))
    const depts = [{ key: '', name: 'All departments' }, ...mine]

    return (
        <div className="mx-auto max-w-6xl">
            <RememberView name={VIEW} />
            <AutoRefresh />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-[2rem] leading-tight font-medium">Inbox</h1>
                    <p className="mt-1 text-ink-soft">Everything sent from the website, newest first. New ones appear by themselves.</p>
                </div>
                <LiveSearch placeholder="Name, email or DA- number" label="Search the inbox" />
            </div>

            {(waiting.people > 0 || waiting.insights > 0) && (
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-l-2 border-gold bg-paper px-5 py-3.5">
                    <p className="font-medium">Waiting for you to publish</p>
                    {waiting.people > 0 && <Link href="/admin/people?show=waiting" className="inline-flex min-h-9 items-center gap-1.5 text-brand underline decoration-gold underline-offset-4">{waiting.people} {waiting.people === 1 ? 'person' : 'people'}<ArrowRight size={15} strokeWidth={1.75} aria-hidden /></Link>}
                    {waiting.insights > 0 && <Link href="/admin/insights?show=waiting" className="inline-flex min-h-9 items-center gap-1.5 text-brand underline decoration-gold underline-offset-4">{waiting.insights} {waiting.insights === 1 ? 'insight' : 'insights'}<ArrowRight size={15} strokeWidth={1.75} aria-hidden /></Link>}
                </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-rule">
                <nav aria-label="Status" className="-mb-px flex gap-6 overflow-x-auto">
                    {tabs.map(t => (
                        <Link key={t.key} href={link({ status: t.key })} aria-current={status === t.key ? 'page' : undefined}
                            className={`flex min-h-11 items-center gap-2 border-b-2 whitespace-nowrap ${status === t.key ? 'border-gold font-medium text-ink' : 'border-transparent text-ink-soft hover:text-ink'}`}>
                            {t.name}<span className="text-sm text-ink-soft tabular-nums">{count(t.key)}</span>
                        </Link>
                    ))}
                </nav>
            </div>

            <div className="mt-4 flex flex-col gap-3">
                {mine.length > 1 && mine.length <= 4 && (
                    <nav aria-label="Department" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                        {depts.map(d => (
                            <Link key={d.key} href={link({ dept: d.key })} aria-current={dept === d.key ? 'true' : undefined} className={chip(dept === d.key)}>{d.name}</Link>
                        ))}
                    </nav>
                )}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                    {/* more than four departments (an admin sees them all): one list, beside "Handled by" */}
                    {mine.length > 4 && <FilterSelect label="Department" value={dept} options={depts.map(d => ({ value: d.key, name: d.name, href: link({ dept: d.key }) }))} />}
                    <nav aria-label="Handled by" className="flex flex-wrap items-center gap-2">
                        <span className="mr-1 text-sm text-ink-soft">Handled by</span>
                        {WHO.map(w => <Link key={w.key} href={link({ who: w.key })} aria-current={who === w.key ? 'true' : undefined} className={chip(who === w.key)}>{w.name}</Link>)}
                    </nav>
                </div>
            </div>

            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="text-sm text-ink-soft" aria-live="polite">{showing} · {rows.length}{rows.length === 100 ? '+' : ''}</p>
                {filtered && <Link href="/admin?status=new" className="text-sm font-medium text-brand underline decoration-gold underline-offset-4">Clear the filters</Link>}
            </div>

            {rows.length === 0 ? (
                <div className="mt-3 border border-dashed border-rule-strong bg-paper px-6 py-14 text-center">
                    <p className="font-medium">{q ? 'Nothing matches that search.' : who || dept ? 'Nothing with these filters.' : status === 'new' ? 'Nothing new.' : 'Nothing here.'}</p>
                    <p className="mt-1 text-ink-soft">New enquiries from the website appear here the moment they arrive.</p>
                </div>
            ) : (
                <Arrivals ids={rows.map(r => r.id)} view={`${status} ${dept} ${who} ${q}`}>
                <ul className="mt-3 divide-y divide-rule border border-rule bg-paper">
                    {rows.map(r => {
                        const live = r.files.filter(f => !f.keptAt && !f.deletedAt)
                        const soonest = live.length ? Math.min(...live.map(f => daysUntil(f.deleteAt))) : null
                        return (
                            <Arrival key={r.id} id={r.id}>
                                <Link href={`/admin/enquiries/${r.id}`} className="grid gap-x-6 gap-y-1 px-5 py-4 transition-colors hover:bg-tint sm:grid-cols-[1fr_200px_120px] sm:items-center">
                                    <div className="min-w-0">
                                        <p className="flex items-center gap-2.5">
                                            {r.status === 'new' && <span className="size-2 shrink-0 rounded-full bg-gold" aria-label="New" />}
                                            <span className={`truncate ${r.status === 'new' ? 'font-semibold' : 'font-medium'}`}>{r.name}</span>
                                            <span className="shrink-0 text-sm text-ink-soft tabular-nums">{refOf(r.number)}</span>
                                        </p>
                                        <p className="mt-0.5 truncate text-sm text-ink-soft">{r.kind}</p>
                                    </div>
                                    <div className="text-sm">
                                        <p>{departmentName(r.department)}</p>
                                        <p className="text-ink-soft">{r.assignedTo?.name ?? 'Not assigned'}</p>
                                    </div>
                                    <div className="text-sm sm:text-right">
                                        <p className="text-ink-soft">{ago(r.createdAt)}</p>
                                        {r.files.length > 0 && (
                                            <p className={`inline-flex items-center gap-1 ${soonest !== null && soonest <= 5 ? 'text-[#8c1d18]' : 'text-ink-soft'}`}>
                                                <Paperclip size={14} strokeWidth={1.75} aria-hidden />
                                                {r.files.length}{soonest !== null && ` · ${soonest} d left`}
                                            </p>
                                        )}
                                    </div>
                                </Link>
                            </Arrival>
                        )
                    })}
                </ul>
                </Arrivals>
            )}
        </div>
    )
}

const chip = (on: boolean) => `inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 text-sm whitespace-nowrap ${on ? 'border-brand bg-brand text-white' : 'border-rule-strong bg-paper text-ink-soft hover:border-brand hover:text-ink'}`
