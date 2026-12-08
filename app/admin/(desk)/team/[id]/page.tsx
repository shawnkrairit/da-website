import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import MemberForm, { type MemberView } from '@/components/desk/MemberForm'
import { ago, dateTime } from '@/lib/desk'
import { deskUser } from '@/lib/desk-session'
import prisma from '@/lib/prisma'
import { routing } from '@/lib/routing'

export const metadata = { title: 'Team member' }

export default async function MemberPage({ params }: { params: Promise<{ id: string }> }) {
    const me = await deskUser()
    if (me.role !== 'admin') notFound()
    const { id } = await params
    const departments = (await routing()).departments.map(d => ({ key: d.key, name: d.name }))
    const back = (
        <Link href="/admin/team" className="inline-flex min-h-11 items-center gap-2 text-ink-soft hover:text-ink">
            <ArrowLeft size={17} strokeWidth={1.75} aria-hidden />Team
        </Link>
    )

    if (id === 'new') {
        const blank: MemberView = { id: null, name: '', email: '', role: 'staff', departments: [], publishInsights: false, active: true, mustChangePassword: true }
        return (
            <div className="mx-auto max-w-6xl">
                {back}
                <h1 className="mt-2 text-[2rem] leading-tight font-medium">Add a person</h1>
                <p className="mt-1 mb-8 max-w-2xl text-ink-soft">A colleague who can sign in to the back office: an associate, a secretary, a head of department.</p>
                <MemberForm member={blank} departments={departments} self={false} />
            </div>
        )
    }

    if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
    const u = await prisma.user.findUnique({
        where: { id },
        select: { id: true, name: true, email: true, role: true, departments: true, publishInsights: true, active: true, mustChangePassword: true, createdAt: true, lastSignInAt: true, sessions: { orderBy: { createdAt: 'desc' }, take: 1, select: { createdAt: true } } },
    })
    if (!u) notFound()
    const history = await prisma.contentChange.findMany({ where: { kind: 'team', slug: id }, orderBy: { createdAt: 'desc' }, take: 12 })
    const role = u.role === 'admin' || u.role === 'head' ? u.role : 'staff'
    const last = u.lastSignInAt ?? u.sessions[0]?.createdAt

    return (
        <div className="mx-auto max-w-6xl">
            {back}
            <h1 className="mt-2 text-[2rem] leading-tight font-medium">{u.name}</h1>
            <p className="mt-1 mb-8 text-ink-soft">{u.email} · Last sign-in {last ? ago(last) : 'never'}</p>
            <MemberForm self={u.id === me.id} departments={departments}
                member={{ id: u.id, name: u.name, email: u.email, role, departments: u.departments, publishInsights: u.publishInsights, active: u.active, mustChangePassword: u.mustChangePassword }} />
            {history.length > 0 && (
                <section className="mt-10 max-w-3xl" aria-label="History">
                    <h2 className="text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">History</h2>
                    <ul className="mt-3 divide-y divide-rule border border-rule bg-paper text-sm">
                        {history.map(h => <li key={h.id} className="grid gap-x-6 px-5 py-3 sm:grid-cols-[1fr_auto]"><p>{h.what}</p><p className="text-ink-soft">{h.userName}, {dateTime(h.createdAt)}</p></li>)}
                    </ul>
                </section>
            )}
        </div>
    )
}
