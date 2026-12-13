'use server'

import { revalidatePath } from 'next/cache'
import { STATUSES, isStatus } from '@/lib/desk'
import { canSee, deskUserOrNull } from '@/lib/desk-session'
import prisma from '@/lib/prisma'

/** What a change came to: the reason is shown beside the control, so nothing typed is lost to an error page. */
export type DeskOutcome = { ok: true } | { ok: false; message: string }
const ok: DeskOutcome = { ok: true }
const no = (message: string): DeskOutcome => ({ ok: false, message })
const SIGNED_OUT = 'Your sign-in has ended. Sign in again in another tab, then try once more.'

/** Every change is made by a signed-in person who can see the enquiry's department, and is written to its activity. */
async function mine(form: FormData) {
    const me = await deskUserOrNull()
    if (!me) return no(SIGNED_OUT)
    const id = String(form.get('id') ?? '')
    const e = await prisma.enquiry.findUnique({ where: { id }, select: { id: true, department: true, status: true, assignedToId: true } })
    if (!e || !canSee(me, e.department)) return no('This enquiry is not in your departments, or it has been removed.')
    return { me, e }
}
const done = (id: string) => { revalidatePath(`/admin/enquiries/${id}`); revalidatePath('/admin', 'layout') }
const marked = (status: string) => `Marked ${STATUSES.find(s => s.key === status)!.name}`

export async function setStatus(form: FormData): Promise<DeskOutcome> {
    const m = await mine(form)
    if ('ok' in m) return m
    const { me, e } = m
    const status = String(form.get('status'))
    if (!isStatus(status) || status === e.status) return ok
    await prisma.enquiry.update({
        where: { id: e.id },
        data: { status, events: { create: { userId: me.id, what: marked(status) } } },
    })
    done(e.id)
    return ok
}

export async function assign(form: FormData): Promise<DeskOutcome> {
    const m = await mine(form)
    if ('ok' in m) return m
    const { me, e } = m
    const to = String(form.get('to') ?? '') || null
    if (to === e.assignedToId) return ok
    const person = to ? await prisma.user.findUnique({ where: { id: to }, select: { id: true, name: true, role: true, departments: true } }) : null
    if (to && (!person || (person.role !== 'admin' && !person.departments.includes(e.department)))) return no('That person does not see this department. Choose someone else.')
    // taking it on moves a new enquiry to in progress, and the activity says so (a moment later, so it lists first)
    const opens = !!to && e.status === 'new'
    const now = Date.now()
    await prisma.enquiry.update({
        where: { id: e.id },
        data: {
            assignedToId: to,
            ...(opens && { status: 'open' }),
            events: {
                create: [
                    { userId: me.id, what: person ? `Assigned to ${person.name}` : 'Unassigned', createdAt: new Date(now) },
                    ...(opens ? [{ userId: me.id, what: marked('open'), createdAt: new Date(now + 1) }] : []),
                ],
            },
        },
    })
    done(e.id)
    return ok
}

export async function addNote(form: FormData): Promise<DeskOutcome> {
    const m = await mine(form)
    if ('ok' in m) return m
    const { me, e } = m
    const text = String(form.get('text') ?? '').trim().slice(0, 5000)
    if (!text) return no('Write the note first.')
    await prisma.enquiryNote.create({ data: { enquiryId: e.id, authorId: me.id, text } })
    done(e.id)
    return ok
}

/** The sender became a client: the files are kept past the 30 days, for the client file. */
export async function keepFiles(form: FormData): Promise<DeskOutcome> {
    const m = await mine(form)
    if ('ok' in m) return m
    const { me, e } = m
    const { count } = await prisma.enquiryFile.updateMany({ where: { enquiryId: e.id, keptAt: null, deletedAt: null }, data: { keptAt: new Date() } })
    if (count) await prisma.enquiryEvent.create({ data: { enquiryId: e.id, userId: me.id, what: `Kept ${count} file${count === 1 ? '' : 's'} for the client file` } })
    done(e.id)
    return ok
}

/** The admin chooses who, besides admins, may publish insights (Team page). Written to the content history. */
export async function setInsightPublisher(form: FormData): Promise<DeskOutcome> {
    const me = await deskUserOrNull()
    if (!me) return no(SIGNED_OUT)
    if (me.role !== 'admin') return no('Only an admin chooses who publishes.')
    const id = String(form.get('id') ?? '')
    const on = form.get('on') === '1'
    const u = await prisma.user.update({ where: { id }, data: { publishInsights: on }, select: { name: true } })
    await prisma.contentChange.create({ data: { kind: 'team', slug: id, userName: me.name, what: on ? `${u.name} may publish insights` : `${u.name} no longer publishes insights` } })
    revalidatePath('/admin', 'layout')
    return ok
}
