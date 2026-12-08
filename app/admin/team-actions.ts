'use server'

import { randomBytes } from 'node:crypto'
import { hashPassword } from 'better-auth/crypto'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { deskUserOrNull, signedInUser, type DeskUser } from '@/lib/desk-session'
import prisma from '@/lib/prisma'
import { routingNow } from '@/lib/routing'

/**
 * The Team page: the admin adds a colleague, sets their role and departments, makes a temporary password, or turns
 * their sign-in off. There is always at least one admin who can sign in. Every change is written to the history.
 */
export type TeamOutcome = { ok: true; id: string; password?: string } | { ok: false; message: string }

async function admin(): Promise<DeskUser> {
    const me = await deskUserOrNull()
    if (!me || me.role !== 'admin') throw new Error('Only an admin changes the team')
    return me
}
const log = (me: DeskUser, id: string, what: string) => prisma.contentChange.create({ data: { kind: 'team', slug: id, userName: me.name, what } })
const done = () => revalidatePath('/admin', 'layout')

/** four groups of four letters and digits, without the ones that look alike (0/O, 1/l/I): easy to read out */
function temporaryPassword() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'
    const b = randomBytes(16)
    return Array.from(b, x => chars[x % chars.length]).join('').match(/.{4}/g)!.join('-')
}
async function setPassword(userId: string, password: string) {
    const hash = await hashPassword(password)
    const account = await prisma.account.findFirst({ where: { userId, providerId: 'credential' } })
    if (account) await prisma.account.update({ where: { id: account.id }, data: { password: hash } })
    else await prisma.account.create({ data: { userId, accountId: userId, providerId: 'credential', password: hash } })
}

const ROLE_NAME = { admin: 'Admin', head: 'Head of department', staff: 'Staff' } as const
const Member = z.object({
    name: z.string().trim().min(2, 'Write their name').max(80),
    email: z.string().trim().toLowerCase().email('Not an email address').max(200),
    role: z.enum(['admin', 'head', 'staff']),
    departments: z.array(z.string().max(40)).max(20),
    publishInsights: z.boolean(),
})

/** would anyone still be an admin who can sign in? */
async function adminsLeft(exceptId: string) {
    return prisma.user.count({ where: { role: 'admin', active: true, id: { not: exceptId } } })
}

export async function saveMember(id: string | null, input: unknown): Promise<TeamOutcome> {
    const me = await admin()
    const r = Member.safeParse(input)
    if (!r.success) return { ok: false, message: r.error.issues[0].message }
    const known = new Set((await routingNow()).departments.map(d => d.key))
    const m = { ...r.data, departments: r.data.role === 'admin' ? [] : r.data.departments.filter(d => known.has(d)) }
    if (m.role !== 'admin' && !m.departments.length) return { ok: false, message: 'Choose at least one department they see' }
    const same = await prisma.user.findUnique({ where: { email: m.email }, select: { id: true } })
    if (same && same.id !== id) return { ok: false, message: 'Someone already signs in with this email' }
    const names = (await routingNow()).departments
    const sees = m.role === 'admin' ? 'every department' : m.departments.map(k => names.find(d => d.key === k)?.name ?? k).join(', ')

    if (!id) {
        const password = temporaryPassword()
        const u = await prisma.user.create({ data: { ...m, emailVerified: true, mustChangePassword: true } })
        await setPassword(u.id, password)
        await log(me, u.id, `Added ${m.name} (${m.email}) as ${ROLE_NAME[m.role]}, sees ${sees}${m.publishInsights && m.role !== 'admin' ? ', publishes insights' : ''}`)
        done()
        return { ok: true, id: u.id, password }
    }

    const old = await prisma.user.findUnique({ where: { id } })
    if (!old) return { ok: false, message: 'This person is no longer on the team' }
    if (old.role === 'admin' && m.role !== 'admin' && !await adminsLeft(id)) return { ok: false, message: 'There must always be one admin: make someone else admin first' }
    if (id === me.id && m.role !== 'admin') return { ok: false, message: 'You cannot take away your own admin role: another admin can' }
    await prisma.user.update({ where: { id }, data: m })
    const what = [
        old.name !== m.name && `name ${old.name} to ${m.name}`,
        old.email !== m.email && `email to ${m.email}`,
        old.role !== m.role && `role to ${ROLE_NAME[m.role]}`,
        old.departments.join() !== m.departments.join() && `sees ${sees}`,
        old.publishInsights !== m.publishInsights && (m.publishInsights ? 'publishes insights' : 'no longer publishes insights'),
    ].filter(Boolean)
    if (what.length) await log(me, id, `Changed ${m.name}: ${what.join('; ')}`)
    done()
    return { ok: true, id }
}

export async function resetPassword(id: string): Promise<TeamOutcome> {
    const me = await admin()
    if (id === me.id) return { ok: false, message: 'Change your own password with "Change my password"' }
    const u = await prisma.user.findUnique({ where: { id }, select: { name: true } })
    if (!u) return { ok: false, message: 'Not found' }
    const password = temporaryPassword()
    await setPassword(id, password)
    await prisma.user.update({ where: { id }, data: { mustChangePassword: true } })
    // the old password no longer works anywhere
    await prisma.session.deleteMany({ where: { userId: id } })
    await log(me, id, `Made a new temporary password for ${u.name}`)
    done()
    return { ok: true, id, password }
}

export async function setActive(id: string, active: boolean): Promise<TeamOutcome> {
    const me = await admin()
    if (id === me.id) return { ok: false, message: 'You cannot turn off your own sign-in' }
    const u = await prisma.user.findUnique({ where: { id }, select: { name: true, role: true } })
    if (!u) return { ok: false, message: 'Not found' }
    if (!active && u.role === 'admin' && !await adminsLeft(id)) return { ok: false, message: 'There must always be one admin who can sign in' }
    await prisma.user.update({ where: { id }, data: { active } })
    if (!active) await prisma.session.deleteMany({ where: { userId: id } })
    await log(me, id, active ? `Turned on sign-in for ${u.name}` : `Turned off sign-in for ${u.name}`)
    done()
    return { ok: true, id }
}

/** Anyone signed in: their own password. The current one must be right; other devices are signed out. */
export async function changeMyPassword(current: string, next: string, again: string): Promise<{ ok: true } | { ok: false; message: string }> {
    const me = await signedInUser()
    if (!me) return { ok: false, message: 'Sign in again' }
    if (next.length < 12) return { ok: false, message: 'The new password needs at least 12 characters' }
    if (next.length > 128) return { ok: false, message: 'That is too long' }
    if (next !== again) return { ok: false, message: 'The two new passwords are not the same' }
    if (next === current) return { ok: false, message: 'Choose a password different from the one you have now' }
    const h = await headers()
    try {
        await auth.api.changePassword({ body: { currentPassword: current, newPassword: next, revokeOtherSessions: false }, headers: h })
    } catch {
        return { ok: false, message: 'The current password is not right' }
    }
    const session = await auth.api.getSession({ headers: h })
    await prisma.session.deleteMany({ where: { userId: me.id, ...(session && { NOT: { token: session.session.token } }) } })
    await prisma.user.update({ where: { id: me.id }, data: { mustChangePassword: false } })
    await prisma.contentChange.create({ data: { kind: 'team', slug: me.id, userName: me.name, what: `${me.name} chose a new password` } })
    return { ok: true }
}
