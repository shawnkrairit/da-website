import { Plus } from 'lucide-react'
import Link from 'next/link'
import { GROUP_ORDER, GROUP_TITLES, HEAD_TITLES, RANK_TITLES, personName } from '@/data/people'
import type { PersonDoc } from '@/lib/content'
import { contentInDatabase } from '@/lib/content'
import { STATE_LABEL, personSort, stateOf, working } from '@/lib/content-admin'
import { ago } from '@/lib/desk'
import { LiveSearch } from '@/components/desk/ListTools'
import { deskUser } from '@/lib/desk-session'
import prisma from '@/lib/prisma'

export const metadata = { title: 'People' }

const SHOW = [{ key: '', name: 'Everyone' }, { key: 'waiting', name: 'Waiting to publish' }, { key: 'hidden', name: 'Hidden' }] as const
const chip = (on: boolean) => `inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm whitespace-nowrap ${on ? 'border-brand bg-brand text-white' : 'border-rule-strong bg-paper text-ink-soft hover:border-brand hover:text-ink'}`

export default async function PeoplePage({ searchParams }: { searchParams: Promise<{ show?: string; q?: string }> }) {
    await deskUser()
    const sp = await searchParams
    const show = sp.show === 'waiting' || sp.show === 'hidden' ? sp.show : ''
    const q = (sp.q ?? '').trim().toLowerCase().slice(0, 80)
    const rows = await prisma.webPerson.findMany({ orderBy: { order: 'asc' } })
    const all = rows.map(r => ({ ...r, doc: working<PersonDoc>(r), state: stateOf(r) }))
        .sort((a, b) => { const [ag, ar] = personSort(a.doc.person), [bg, br] = personSort(b.doc.person); return ag - bg || ar - br })
    const isWaiting = (p: (typeof all)[number]) => p.state === 'changed' || p.state === 'new'
    const waiting = all.filter(isWaiting).length
    const people = all.filter(p =>
        (show === 'waiting' ? isWaiting(p) : show === 'hidden' ? p.state === 'hidden' : true) &&
        (!q || [p.doc.person.name, p.doc.person.nameTh, p.doc.person.nameCn, p.doc.profile?.email].some(t => t?.toLowerCase().includes(q))))
    const count = (k: string) => k === 'waiting' ? waiting : k === 'hidden' ? all.filter(p => p.state === 'hidden').length : all.length
    const link = (k: string) => { const u = new URLSearchParams(); if (k) u.set('show', k); if (q) u.set('q', q); return u.size ? `/admin/people?${u}` : '/admin/people' }

    return (
        <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-[2rem] leading-tight font-medium">People</h1>
                    <p className="mt-1 max-w-2xl text-ink-soft">The People page of the website and each person&apos;s biography. Changes are saved here first; an admin publishes them.</p>
                </div>
                <Link href="/admin/people/new" className="inline-flex min-h-11 items-center gap-2 rounded-[2px] bg-brand px-4 font-medium text-white hover:bg-brand-hover">
                    <Plus size={18} strokeWidth={1.75} aria-hidden />Add a person
                </Link>
            </div>
            {!contentInDatabase() && <p className="mt-6 border-l-2 border-gold bg-tint px-4 py-3 text-sm">The website is reading people from its files, not from here, so changes made here do not show on it yet.</p>}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <nav aria-label="Show" className="flex flex-wrap gap-2">
                    {SHOW.map(x => <Link key={x.key} href={link(x.key)} aria-current={show === x.key ? 'true' : undefined} className={chip(show === x.key)}>{x.name}<span className="tabular-nums opacity-75">{count(x.key)}</span></Link>)}
                </nav>
                <LiveSearch placeholder="Name or email" label="Find a person" />
            </div>
            {people.length === 0 && <p className="mt-6 border border-dashed border-rule-strong bg-paper px-6 py-10 text-center text-ink-soft">{q ? 'Nobody matches that search.' : show === 'waiting' ? 'Nothing waiting: the website shows everyone as saved.' : 'Nobody hidden.'}</p>}

            {GROUP_ORDER.map(g => {
                const list = people.filter(p => p.doc.person.group === g)
                if (!list.length) return null
                return (
                    <section key={g} className="mt-8" aria-labelledby={`g-${g}`}>
                        <h2 id={`g-${g}`} className="text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">{GROUP_TITLES[g].en} · {list.length}</h2>
                        <ul className="mt-3 divide-y divide-rule border border-rule bg-paper">
                            {list.map(({ slug, doc: { person: p }, state, updatedAt, updatedBy }) => {
                                const [label, tone] = STATE_LABEL[state]
                                const role = p.title?.en ?? (p.rank && RANK_TITLES[p.rank].en)
                                return (
                                    <li key={slug}>
                                        <Link href={`/admin/people/${slug}`} className="grid gap-x-6 gap-y-1 px-5 py-3.5 hover:bg-tint sm:grid-cols-[1fr_auto] sm:items-center">
                                            <div className="min-w-0">
                                                <p className="font-medium">{p.name}{p.nameTh && <span className="ml-2 font-normal text-ink-soft">{personName(p, 'th')}</span>}</p>
                                                <p className="text-sm text-ink-soft">{role}{p.head && ` · ${HEAD_TITLES[p.head]?.en}`}{p.href && ' · Has a page of their own'}</p>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                                                {state !== 'live' && updatedBy && <span className="text-sm text-ink-soft">{updatedBy}, {ago(updatedAt)}</span>}
                                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${tone}`}>{label}</span>
                                            </div>
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    </section>
                )
            })}
        </div>
    )
}
