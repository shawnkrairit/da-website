'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { slugify } from '@/lib/article-text'
import { dateTime } from '@/lib/desk'
import { deskUserOrNull, type DeskUser } from '@/lib/desk-session'
import { mailReady, sendMail } from '@/lib/mail'
import prisma from '@/lib/prisma'
import { SOURCES, routingNow } from '@/lib/routing'

/**
 * The admin's changes to "Who gets emails": departments and their addresses, which department each part of the
 * website sends to, and the automatic emails. They apply to the next enquiry. Each is written to the history.
 */
export type SettingsOutcome = { ok: true; key?: string } | { ok: false; message: string }

async function admin(): Promise<DeskUser> {
    const me = await deskUserOrNull()
    if (!me || me.role !== 'admin') throw new Error('Only an admin changes who gets emails')
    return me
}
const log = (me: DeskUser, slug: string, what: string) => prisma.contentChange.create({ data: { kind: 'settings', slug, userName: me.name, what } })
const done = () => revalidatePath('/admin', 'layout')

const Email = z.string().trim().toLowerCase().email('is not an email address').max(200)
const DepartmentInput = z.object({
    name: z.string().trim().min(2, 'Write a name').max(60),
    senderName: z.object({ en: z.string().trim().max(80), th: z.string().trim().max(80), cn: z.string().trim().max(80) }),
    sendTo: z.array(Email).min(1, 'Add at least one address the emails go to').max(10),
    copyTo: z.array(Email).max(10),
})
const firstProblem = (e: z.ZodError) => {
    const i = e.issues[0]
    const where = i.path[0] === 'sendTo' ? 'Emails go to' : i.path[0] === 'copyTo' ? 'Copy to' : i.path[0] === 'name' ? 'Name' : 'Name for the sender'
    return `${where}: ${i.path.length > 1 && typeof i.path[1] === 'number' ? `address ${i.path[1] + 1} ` : ''}${i.message}`
}

export async function saveDepartment(key: string | null, input: unknown): Promise<SettingsOutcome> {
    const me = await admin()
    const raw = input as { sendTo?: string[]; copyTo?: string[] }
    // empty lines are not addresses
    const r = DepartmentInput.safeParse({ ...(input as object), sendTo: (raw.sendTo ?? []).filter(s => s.trim()), copyTo: (raw.copyTo ?? []).filter(s => s.trim()) })
    if (!r.success) return { ok: false, message: firstProblem(r.error) }
    const d = { ...r.data, sendTo: [...new Set(r.data.sendTo)], copyTo: [...new Set(r.data.copyTo)].filter(a => !r.data.sendTo.includes(a)) }
    const summary = `${d.name}: emails go to ${d.sendTo.join(', ')}${d.copyTo.length ? `; copy to ${d.copyTo.join(', ')}` : ''}`

    if (!key) {
        const newKey = slugify(d.name, 40) || 'department'
        if (await prisma.deskDepartment.findUnique({ where: { key: newKey } })) return { ok: false, message: 'There is already a department with this name' }
        const last = await prisma.deskDepartment.aggregate({ _max: { order: true } })
        await prisma.deskDepartment.create({ data: { key: newKey, ...d, order: (last._max.order ?? 0) + 10, updatedBy: me.name } })
        await log(me, newKey, `Added the department ${summary}`)
        done()
        return { ok: true, key: newKey }
    }
    const old = await prisma.deskDepartment.findUnique({ where: { key } })
    if (!old) return { ok: false, message: 'This department is no longer there' }
    await prisma.deskDepartment.update({ where: { key }, data: { ...d, updatedBy: me.name } })
    await log(me, key, `Changed ${old.name === d.name ? '' : `${old.name} to `}${summary}`)
    done()
    return { ok: true, key }
}

export async function deleteDepartment(key: string): Promise<SettingsOutcome> {
    const me = await admin()
    if (key === 'general') return { ok: false, message: 'General is where anything unknown goes: it stays' }
    const [routes, enquiries, people, d] = await Promise.all([
        prisma.deskRoute.count({ where: { department: key } }),
        prisma.enquiry.count({ where: { department: key } }),
        prisma.user.count({ where: { departments: { has: key } } }),
        prisma.deskDepartment.findUnique({ where: { key } }),
    ])
    if (!d) return { ok: true }
    if (routes) return { ok: false, message: `${routes} part${routes === 1 ? '' : 's'} of the website still send${routes === 1 ? 's' : ''} here: choose another department for ${routes === 1 ? 'it' : 'them'} first` }
    if (enquiries) return { ok: false, message: `It has ${enquiries} enquir${enquiries === 1 ? 'y' : 'ies'} in its Inbox: rename it instead` }
    if (people) return { ok: false, message: `${people} ${people === 1 ? 'person sees' : 'people see'} it: take it off them on the Team page first` }
    await prisma.deskDepartment.delete({ where: { key } })
    await log(me, key, `Removed the department ${d.name}`)
    done()
    return { ok: true }
}

export async function setRoute(source: string, department: string): Promise<SettingsOutcome> {
    const me = await admin()
    const s = SOURCES.find(x => x.key === source)
    const { departments, routes } = await routingNow()
    const d = departments.find(x => x.key === department)
    if (!s || !d) return { ok: false, message: 'Not found' }
    if (routes.get(source) === department) return { ok: true }
    await prisma.deskRoute.upsert({ where: { source }, update: { department, updatedBy: me.name }, create: { source, department, updatedBy: me.name } })
    await log(me, source, `${s.form}, ${s.name}: now goes to ${d.name}`)
    done()
    return { ok: true }
}

export async function setAcknowledgement(on: boolean): Promise<SettingsOutcome> {
    const me = await admin()
    await prisma.deskSetting.upsert({ where: { key: 'acknowledgement' }, update: { value: on, updatedBy: me.name }, create: { key: 'acknowledgement', value: on, updatedBy: me.name } })
    await log(me, 'acknowledgement', on ? 'Turned on the note to the sender' : 'Turned off the note to the sender')
    done()
    return { ok: true }
}

export async function setFromAddress(address: string): Promise<SettingsOutcome> {
    const me = await admin()
    const a = address.trim().toLowerCase()
    if (a && !Email.safeParse(a).success) return { ok: false, message: 'That is not an email address' }
    await prisma.deskSetting.upsert({ where: { key: 'fromAddress' }, update: { value: a, updatedBy: me.name }, create: { key: 'fromAddress', value: a, updatedBy: me.name } })
    await log(me, 'fromAddress', a ? `Emails will come from ${a}` : 'Cleared the sending address')
    done()
    return { ok: true }
}

/** A short email to the admin's own address, to check the email service end to end. It is written to the history. */
export async function sendTestEmail(): Promise<{ ok: boolean; message: string }> {
    const me = await admin()
    if (!mailReady()) return { ok: false, message: 'Sending is not connected yet' }
    const { settings } = await routingNow()
    const res = await sendMail({
        to: [me.email], from: settings.fromAddress || undefined,
        subject: 'Test email from the website',
        text: [
            `This is a test from the Dej-Udom & Associates website's back office, sent by ${me.name} on ${dateTime(new Date())}.`,
            '',
            'If you can read it, the website can send emails: enquiries reach their departments, and senders get their note.',
            'Nothing needs doing.',
        ].join('\n'),
    })
    await log(me, 'test-email', res.status === 'sent' ? `Sent a test email to ${me.email}` : `A test email to ${me.email} did not go: ${res.detail}`)
    done()
    return res.status === 'sent'
        ? { ok: true, message: `Sent to ${me.email}. Not there within a minute? Look in spam.` }
        : { ok: false, message: res.detail }
}
