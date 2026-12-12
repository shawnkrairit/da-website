import { PopupCard, type PopupView } from '@/components/desk/PopupCard'
import { contentInDatabase } from '@/lib/content'
import { ago } from '@/lib/desk'
import { deskUser } from '@/lib/desk-session'
import { bangkokDay, dayLabel, daysText, pickToday, popupState } from '@/lib/popup-days'
import { POPUP_FIELDS, popupSrc } from '@/lib/popups'
import prisma from '@/lib/prisma'

export const metadata = { title: 'Popups' }

type L = { en: string; th: string; cn: string }
const RANK = { now: 0, soon: 1, off: 2, ended: 3 } as const

export default async function PopupsPage() {
    const me = await deskUser()
    const canEdit = me.publishInsights
    const today = bangkokDay()
    const [rows, changes] = await Promise.all([
        prisma.webPopup.findMany({ select: POPUP_FIELDS }),
        prisma.contentChange.findMany({ where: { kind: 'popup' }, orderBy: { createdAt: 'desc' }, take: 12 }),
    ])
    const list: PopupView[] = rows.map(r => ({
        id: r.id, title: r.title as L, imageText: r.imageText, startsOn: r.startsOn, endsOn: r.endsOn, active: r.active,
        src: popupSrc(r), width: r.imageWidth, height: r.imageHeight, state: popupState(r, today),
    }))
    // showing now, then the next to start, then the rest with the newest first
    list.sort((a, b) => RANK[a.state] - RANK[b.state]
        || (a.state === 'soon' ? (a.startsOn ?? '').localeCompare(b.startsOn ?? '') : (b.startsOn ?? '').localeCompare(a.startsOn ?? '')))
    const todays = pickToday(rows, today)
    const now = todays && list.find(p => p.id === todays.id)
    const next = list.find(p => p.state === 'soon')
    const waiting = list.filter(p => p.state === 'now' && p.id !== now?.id)

    return (
        <div className="mx-auto max-w-6xl">
            <h1 className="text-[2rem] leading-tight font-medium">Popups</h1>
            <p className="mt-1 max-w-3xl text-ink-soft">
                A picture the website shows once to each visitor, on the first page they open, on the days you choose: the firm&apos;s tribute on a royal occasion, or a notice such as an office closure.
                {canEdit ? ' A change shows on the website as soon as it is saved.' : ' An admin, or someone chosen to publish insights, changes them.'}
            </p>
            {!contentInDatabase() && <p className="mt-6 border-l-2 border-gold bg-tint px-4 py-3 text-sm">The website is reading its content from files, not from the back office, so popups set here do not show on it yet.</p>}

            <section aria-labelledby="today" className="mt-8 border border-rule bg-paper px-5 py-4">
                <h2 id="today" className="text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">On the website today, {dayLabel(today)}</h2>
                {now ? (
                    <div className="mt-3 flex items-center gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={now.src} width={now.width} height={now.height} alt="" className="h-16 w-auto max-w-28 border border-rule object-contain" />
                        <div className="min-w-0">
                            <p className="font-medium">{now.title.en}</p>
                            <p className="text-sm text-ink-soft">{daysText(now)}{waiting.length ? `. Also on today, waiting until this one ends: ${waiting.map(w => w.title.en).join(', ')}` : ''}</p>
                        </div>
                    </div>
                ) : <p className="mt-2 text-ink-soft">No popup today.{next ? ` Next: ${next.title.en}, from ${next.startsOn ? dayLabel(next.startsOn) : 'soon'}.` : ''}</p>}
            </section>

            <section aria-labelledby="all" className="mt-8">
                <h2 id="all" className="text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">All popups · {list.length}</h2>
                <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <PopupCard p={null} canEdit={canEdit} />
                    {list.map(p => <PopupCard key={p.id} p={p} canEdit={canEdit} />)}
                </div>
                {!list.length && !canEdit && <p className="mt-2 text-ink-soft">None yet.</p>}
            </section>

            <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:items-start">
                <section aria-labelledby="how" className="border-l-2 border-gold bg-tint px-4 py-3 text-sm">
                    <h2 id="how" className="font-medium">How popups work</h2>
                    <p className="mt-1">A popup shows while it is turned on and today, in Bangkok, is within its days. Each visitor sees it once: their browser remembers, so it does not follow them from page to page.</p>
                    <p className="mt-2">One shows at a time. When two are on for the same day, the one that started later shows; the other carries on after it ends. One turned on with days still to come shows by itself on its first day.</p>
                    <p className="mt-2">Search engines read the page underneath, not the popup.</p>
                </section>
                <section aria-labelledby="history">
                    <h2 id="history" className="text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">Changes</h2>
                    {changes.length ? (
                        <ol className="mt-2 divide-y divide-rule border-y border-rule text-sm">
                            {changes.map(c => (
                                <li key={c.id} className="py-2.5"><p>{c.what}</p><p className="text-ink-soft">{c.userName}, {ago(c.createdAt)}</p></li>
                            ))}
                        </ol>
                    ) : <p className="mt-2 text-sm text-ink-soft">None yet.</p>}
                </section>
            </div>
        </div>
    )
}
