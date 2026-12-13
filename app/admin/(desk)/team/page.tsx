import { Plus } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PublisherSwitch } from '@/components/desk/SettingsEditors'
import { ROLES, ago } from '@/lib/desk'
import { departmentNames } from '@/lib/routing'
import { deskUser } from '@/lib/desk-session'
import prisma from '@/lib/prisma'

export const metadata = { title: 'Team' }

export default async function TeamPage() {
    const me = await deskUser()
    if (me.role !== 'admin') notFound()
    const names = await departmentNames()
    const people = await prisma.user.findMany({
        orderBy: [{ active: 'desc' }, { role: 'asc' }, { name: 'asc' }],
        select: { id: true, name: true, email: true, role: true, departments: true, publishInsights: true, active: true, mustChangePassword: true, lastSignInAt: true, sessions: { orderBy: { createdAt: 'desc' }, take: 1, select: { createdAt: true } } },
    })
    const rows = people.map(p => ({
        ...p,
        roleName: (ROLES[p.role as keyof typeof ROLES] ?? ROLES.staff).name,
        sees: p.role === 'admin' ? 'Every department' : p.departments.map(k => names.get(k) ?? k).join(', ') || 'Nothing yet',
        last: p.lastSignInAt ?? p.sessions[0]?.createdAt,
    }))
    const badges = (p: (typeof rows)[number]) => <>
        {!p.active && <p className="mt-1"><span className="rounded-full bg-stone px-2.5 py-0.5 text-xs font-medium text-ink-soft">Sign-in turned off</span></p>}
        {p.active && p.mustChangePassword && <p className="mt-1"><span className="rounded-full bg-[#fbf5e9] px-2.5 py-0.5 text-xs font-medium text-[#7a5a14]">Has not chosen a password yet</span></p>}
    </>
    const publishes = (p: (typeof rows)[number]) => p.role === 'admin' ? <span className="text-ink-soft">Always (admin)</span> : <PublisherSwitch id={p.id} name={p.name} on={p.publishInsights} />

    return (
        <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-[2rem] leading-tight font-medium">Team</h1>
                    <p className="mt-1 text-ink-soft">Who can sign in, and what each person sees.</p>
                </div>
                <Link href="/admin/team/new" className="inline-flex min-h-11 items-center gap-2 rounded-[2px] bg-brand px-4 font-medium text-white hover:bg-brand-hover">
                    <Plus size={18} strokeWidth={2} aria-hidden />Add a person
                </Link>
            </div>

            {/* on a phone each person is a short block: the table would run off the screen */}
            <ul className="mt-8 divide-y divide-rule border border-rule bg-paper md:hidden">
                {rows.map(p => (
                    <li key={p.id} className={`px-5 py-4 ${p.active ? '' : 'bg-tint/60'}`}>
                        <Link href={`/admin/team/${p.id}`} className="-my-2.5 inline-block py-2.5 font-medium underline decoration-gold underline-offset-4">{p.name}</Link>{p.id === me.id && <span className="text-ink-soft"> (you)</span>}
                        <p className="text-sm break-all text-ink-soft">{p.email}</p>
                        {badges(p)}
                        <p className="mt-2 text-sm">{p.roleName} · {p.sees}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 text-sm"><span className="text-ink-soft">Publishes insights</span>{publishes(p)}</div>
                        <p className="text-sm text-ink-soft">Last sign-in: {p.last ? ago(p.last) : 'Never'}</p>
                    </li>
                ))}
            </ul>

            <div className="mt-8 overflow-x-auto border border-rule bg-paper max-md:hidden">
                <table className="w-full min-w-[760px] text-left">
                    <thead className="border-b border-rule text-sm text-ink-soft">
                        <tr><th className="px-5 py-3 font-medium">Person</th><th className="px-5 py-3 font-medium">Role</th><th className="px-5 py-3 font-medium">Sees</th><th className="px-5 py-3 font-medium">Publishes insights</th><th className="px-5 py-3 font-medium whitespace-nowrap">Last sign-in</th><th className="px-5 py-3"><span className="sr-only">Change</span></th></tr>
                    </thead>
                    <tbody className="divide-y divide-rule">
                        {rows.map(p => (
                                <tr key={p.id} className={p.active ? '' : 'bg-tint/60'}>
                                    <td className="px-5 py-4">
                                        <Link href={`/admin/team/${p.id}`} className="font-medium underline-offset-4 hover:underline">{p.name}</Link>{p.id === me.id && <span className="text-ink-soft"> (you)</span>}
                                        <p className="text-sm text-ink-soft">{p.email}</p>
                                        {badges(p)}
                                    </td>
                                    <td className="px-5 py-4">{p.roleName}</td>
                                    <td className="px-5 py-4 text-sm">{p.sees}</td>
                                    <td className="px-5 py-4 text-sm">{publishes(p)}</td>
                                    <td className="px-5 py-4 text-sm text-ink-soft">{p.last ? ago(p.last) : 'Never'}</td>
                                    <td className="px-5 py-4 text-right"><Link href={`/admin/team/${p.id}`} className="inline-flex min-h-9 items-center text-sm text-brand underline decoration-gold underline-offset-4" aria-label={`Change ${p.name}`}>Change</Link></td>
                                </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <h2 className="mt-12 text-xl font-medium">Roles</h2>
            <dl className="mt-4 grid gap-px border border-rule bg-rule sm:grid-cols-3">
                {Object.values(ROLES).map(r => (
                    <div key={r.name} className="bg-paper px-5 py-4"><dt className="font-medium">{r.name}</dt><dd className="mt-1 text-sm text-ink-soft">{r.does}</dd></div>
                ))}
            </dl>
            <p className="mt-4 text-sm text-ink-soft">People on the website are published by an admin. Insights are published by an admin or by anyone switched on under &ldquo;Publishes insights&rdquo;; everyone else saves and previews.</p>
            <p className="mt-2 text-sm text-ink-soft">When you add a person you get a temporary password: give it to them in person or read it out by phone, never by email or chat. At their first sign-in they choose their own. Turning off a person&rsquo;s sign-in keeps everything they did.</p>
        </div>
    )
}
