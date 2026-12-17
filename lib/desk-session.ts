import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { Prisma } from '@/app/generated/prisma/client'
import { auth } from './auth'
import { routing } from './routing'
import prisma from './prisma'
import { HELD_BY } from './content-admin'

/**
 * `publishInsights`: may publish insights (an admin always may; others when an admin chose them on the Team page).
 * `mustChangePassword`: signed in with a password the admin made, so they choose their own before anything else.
 */
export type DeskUser = { id: string; name: string; email: string; role: 'admin' | 'head' | 'staff'; departments: string[]; publishInsights: boolean; mustChangePassword: boolean }

async function find(): Promise<DeskUser | null> {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session) return null
    const u = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, name: true, email: true, role: true, departments: true, publishInsights: true, active: true, mustChangePassword: true } })
    // turned off on the Team page: as good as signed out
    if (!u || !u.active) return null
    const role = u.role === 'admin' || u.role === 'head' ? u.role : 'staff'
    const all = (await routing()).departments.map(d => d.key)
    const departments = role === 'admin' ? all : all.filter(k => u.departments.includes(k))
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- `active` is checked above and left out of what is returned
    const { active, ...rest } = u
    return { ...rest, role, departments, publishInsights: role === 'admin' || u.publishInsights }
}

/** The person signed in; anyone else goes to the sign-in page, and someone with a temporary password to choose their own. */
export async function deskUser() {
    const u = await find()
    if (!u) redirect('/admin/login')
    if (u.mustChangePassword) redirect('/admin/password')
    return u
}

/** For a file download or an action: the person, or null (also while they still have a temporary password). */
export async function deskUserOrNull() {
    const u = await find()
    return u && !u.mustChangePassword ? u : null
}

/** For the password page only: whoever is signed in, temporary password or not. */
export const signedInUser = find

export const canSee = (u: DeskUser, department: string) => u.departments.includes(department)

/** the names of those who may publish insights: admins, and whom an admin chose on the Team page */
export async function insightPublishers() {
    const u = await prisma.user.findMany({ where: { OR: [{ role: 'admin' }, { publishInsights: true }] }, orderBy: { name: 'asc' }, select: { name: true } })
    return u.map(x => x.name)
}

/** What a person may publish and that has saved changes waiting: biographies (admins) and insights (their publishers). */
export async function waitingToPublish(me: DeskUser) {
    const draft = { NOT: { draft: { equals: Prisma.DbNull } } }
    const [people, insights] = await Promise.all([
        me.role === 'admin' ? prisma.webPerson.count({ where: draft }) : 0,
        // the old website's articles held for a decision wait for a decision, not for a publish
        me.publishInsights ? prisma.webInsight.count({ where: { AND: [draft, { OR: [{ updatedBy: null }, { updatedBy: { not: HELD_BY } }] }] } }) : 0,
    ])
    return { people, insights }
}
