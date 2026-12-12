import { SERVICES } from '@/data/services'
import { MembershipCard, Mark, type MembershipView } from '@/components/desk/MembershipCard'
import { contentInDatabase } from '@/lib/content'
import { ago } from '@/lib/desk'
import { deskUser } from '@/lib/desk-session'
import { MEMBERSHIP_FIELDS, logoSrc } from '@/lib/memberships'
import prisma from '@/lib/prisma'

export const metadata = { title: 'Memberships' }

type L = { en: string; th: string; cn: string }

export default async function MembershipsPage() {
    const me = await deskUser()
    const admin = me.role === 'admin'
    const [rows, changes] = await Promise.all([
        prisma.webMembership.findMany({ orderBy: { order: 'asc' }, select: MEMBERSHIP_FIELDS }),
        prisma.contentChange.findMany({ where: { kind: 'membership' }, orderBy: { createdAt: 'desc' }, take: 12 }),
    ])
    const list: MembershipView[] = rows.map(r => ({
        key: r.key, short: r.short, name: r.name as L, whose: r.whose === 'people' ? 'people' : 'firm', services: r.services, shown: r.shown,
        logoCleared: r.logoCleared, note: r.note, logo: logoSrc(r) ?? null, logoType: r.logoType,
    }))
    const services = SERVICES.map(s => ({ key: s.key, title: s.title.en }))
    const onSite = list.filter(m => m.shown)

    return (
        <div className="mx-auto max-w-6xl">
            <h1 className="text-[2rem] leading-tight font-medium">Memberships</h1>
            <p className="mt-1 max-w-3xl text-ink-soft">
                The associations the website lists: on the home page and About, and on the service pages chosen for each.
                {admin ? ' A change shows on the website as soon as it is saved.' : ' An admin changes them.'}
            </p>
            {!contentInDatabase() && <p className="mt-6 border-l-2 border-gold bg-tint px-4 py-3 text-sm">The website is reading memberships from its files, not from here, so changes made here do not show on it yet.</p>}

            <section aria-labelledby="now" className="mt-8 border border-rule bg-paper px-5 py-5">
                <h2 id="now" className="text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">On the home page now</h2>
                {onSite.length ? (
                    <ul className="mt-4 grid gap-x-6 gap-y-5 border-t border-rule pt-4 sm:grid-cols-3 lg:grid-cols-[repeat(var(--n),minmax(0,1fr))]" style={{ '--n': onSite.length } as React.CSSProperties}>
                        {onSite.map(m => (
                            <li key={m.key}>
                                <Mark m={{ short: m.short, logo: m.logoCleared ? m.logo : null }} height="h-10" />
                                <p className="mt-1 text-[0.9375rem] leading-[1.45] text-ink-soft">{m.name.en}</p>
                            </li>
                        ))}
                    </ul>
                ) : <p className="mt-3 text-ink-soft">None: the home page shows only the LTR listing.</p>}
            </section>

            <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
                <section aria-labelledby="all">
                    <h2 id="all" className="text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">All memberships · {list.length}</h2>
                    <p className="mt-1 text-sm text-ink-soft">The website shows them in this order.</p>
                    <div className="mt-3 space-y-3">
                        {list.map((m, i) => <MembershipCard key={m.key} m={m} first={i === 0} last={i === list.length - 1} admin={admin} services={services} />)}
                        <MembershipCard m={null} admin={admin} services={services} />
                    </div>
                </section>

                <aside className="space-y-6 lg:sticky lg:top-8">
                    <section aria-labelledby="logos" className="border-l-2 border-gold bg-tint px-4 py-3 text-sm">
                        <h2 id="logos" className="font-medium">About logos</h2>
                        <p className="mt-1">A logo is the association&apos;s own mark. Ask each one for the logo it gives its members, and tick &ldquo;Cleared to show the logo&rdquo; once its rules allow it. Until then the website sets the short name in type, as it does today.</p>
                        <p className="mt-2">Logos show in their own colours on the home page and About. Service pages, which set the names over a photograph, keep the names.</p>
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
                </aside>
            </div>
        </div>
    )
}
