import { Plus } from 'lucide-react'
import Link from 'next/link'
import type { Article } from '@/data/articles'
import type { PersonDoc } from '@/lib/content'
import { contentInDatabase } from '@/lib/content'
import { HELD_BY, STATE_LABEL, stateOf, working } from '@/lib/content-admin'
import { ago } from '@/lib/desk'
import FeaturedInsight from '@/components/desk/FeaturedInsight'
import { LiveSearch } from '@/components/desk/ListTools'
import { canPublish } from '@/app/admin/content-actions'
import { deskUser, insightPublishers } from '@/lib/desk-session'
import prisma from '@/lib/prisma'

export const metadata = { title: 'Insights' }

const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

const SHOW = [{ key: '', name: 'All' }, { key: 'waiting', name: 'Waiting to publish' }, { key: 'held', name: 'Held for a decision' }, { key: 'live', name: 'On the website' }, { key: 'hidden', name: 'Hidden' }] as const
const chip = (on: boolean) => `inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm whitespace-nowrap ${on ? 'border-brand bg-brand text-white' : 'border-rule-strong bg-paper text-ink-soft hover:border-brand hover:text-ink'}`

export default async function InsightsPage({ searchParams }: { searchParams: Promise<{ show?: string; q?: string }> }) {
    await deskUser()
    const sp = await searchParams
    const show = SHOW.some(x => x.key === sp.show) ? sp.show! : ''
    const q = (sp.q ?? '').trim().toLowerCase().slice(0, 80)
    const [rows, people, publishers, pinned, mayChoose] = await Promise.all([
        prisma.webInsight.findMany(),
        prisma.webPerson.findMany({ select: { slug: true, published: true, draft: true } }),
        insightPublishers(),
        prisma.deskSetting.findUnique({ where: { key: 'featuredInsight' }, select: { value: true } }),
        canPublish('insight'),
    ])
    // what the website shows first: the chosen one while it is on the website, otherwise the newest
    const onSite = rows.filter(r => r.published && !r.hidden).map(r => ({ slug: r.slug, a: r.published as Article }))
        .sort((x, y) => y.a.date.localeCompare(x.a.date) || x.slug.localeCompare(y.slug))
    const chosen = typeof pinned?.value === 'string' ? pinned.value : ''
    const lead = onSite.find(x => x.slug === chosen) ?? onSite[0]
    const gone = chosen && !onSite.some(x => x.slug === chosen) ? rows.find(r => r.slug === chosen) : undefined
    const names = new Map(people.map(p => [p.slug, working<PersonDoc>(p).person.name]))
    // the old website's articles held for a decision, until someone saves one here
    const all = rows.map(r => ({ ...r, a: working<Article>(r), state: stateOf(r), held: stateOf(r) === 'new' && r.updatedBy === HELD_BY }))
        .sort((x, y) => (x.state === 'new' ? 0 : 1) - (y.state === 'new' ? 0 : 1) || y.a.date.localeCompare(x.a.date))
    const group = (x: (typeof all)[number]) => x.held ? 'held' : x.state === 'changed' || x.state === 'new' ? 'waiting' : x.state
    const count = (k: string) => k ? all.filter(x => group(x) === k).length : all.length
    const list = all.filter(x => (!show || group(x) === show) &&
        (!q || [x.a.title, x.a.standfirst, ...x.a.authors.map(s => names.get(s) ?? '')].some(t => t.toLowerCase().includes(q))))
    const link = (k: string) => { const u = new URLSearchParams(); if (k) u.set('show', k); if (q) u.set('q', q); return u.size ? `/admin/insights?${u}` : '/admin/insights' }

    return (
        <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-[2rem] leading-tight font-medium">Insights</h1>
                    <p className="mt-1 max-w-2xl text-ink-soft">The articles on the Insights page, the home page and each author&apos;s page. Write and save here; the people named below publish.</p>
                </div>
                <Link href="/admin/insights/new" className="inline-flex min-h-11 items-center gap-2 rounded-[2px] bg-brand px-4 font-medium text-white hover:bg-brand-hover">
                    <Plus size={18} strokeWidth={1.75} aria-hidden />Write an insight
                </Link>
            </div>
            {!contentInDatabase() && <p className="mt-6 border-l-2 border-gold bg-tint px-4 py-3 text-sm">The website is reading insights from its files, not from here, so changes made here do not show on it yet.</p>}

            <p className="mt-3 text-sm text-ink-soft">Can publish: {publishers.join(', ')}. An admin chooses who on the Team page.</p>

            {onSite.length > 0 && (
                <section aria-labelledby="shown-first" className="mt-6 border border-rule bg-paper px-5 py-4">
                    <h2 id="shown-first" className="font-medium">Shown first</h2>
                    <p className="mb-3 text-sm text-ink-soft">The large one at the top of the Insights page, and the first on the home page. Every insight stays in the list below it.</p>
                    <FeaturedInsight value={gone ? '' : chosen} newest={onSite[0].a.title} canChange={mayChoose}
                        options={onSite.map(x => ({ slug: x.slug, title: x.a.title, date: DATE.format(new Date(`${x.a.date}T00:00:00Z`)) }))} />
                    {gone && <p className="mt-2 text-sm text-ink-soft">&ldquo;{working<Article>(gone).title}&rdquo; was chosen but is no longer on the website, so the newest shows.</p>}
                </section>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <nav aria-label="Show" className="flex flex-wrap gap-2">
                    {SHOW.map(x => <Link key={x.key} href={link(x.key)} aria-current={show === x.key ? 'true' : undefined} className={chip(show === x.key)}>{x.name}<span className="tabular-nums opacity-75">{count(x.key)}</span></Link>)}
                </nav>
                <LiveSearch placeholder="Title or author" label="Find an insight" />
            </div>

            {list.length === 0 ? <p className="mt-6 border border-dashed border-rule-strong bg-paper px-6 py-10 text-center text-ink-soft">{q ? 'Nothing matches that search.' : all.length ? 'Nothing here.' : 'No insights yet.'}</p> : (
                <ul className="mt-4 divide-y divide-rule border border-rule bg-paper">
                    {list.map(({ slug, a, state, held, updatedAt, updatedBy }) => {
                        const [label, tone] = held ? ['Held for a decision', STATE_LABEL.new[1]] : STATE_LABEL[state]
                        return (
                            <li key={slug}>
                                <Link href={`/admin/insights/${slug}`} className="grid gap-x-6 gap-y-1 px-5 py-4 hover:bg-tint sm:grid-cols-[1fr_auto] sm:items-center">
                                    <div className="min-w-0">
                                        <p className="font-medium">{a.title || <i className="text-ink-soft">No title yet</i>}</p>
                                        <p className="text-sm text-ink-soft">{a.date ? DATE.format(new Date(`${a.date}T00:00:00Z`)) : 'No date'} · {a.authors.map(s => names.get(s) ?? s).join(', ')}</p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                                        {state !== 'live' && updatedBy && <span className="text-sm text-ink-soft">{updatedBy}, {ago(updatedAt)}</span>}
                                        {lead?.slug === slug && <span className="rounded-full border border-gold px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-ink">Shown first</span>}
                                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${tone}`}>{label}</span>
                                    </div>
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            )}
        </div>
    )
}
