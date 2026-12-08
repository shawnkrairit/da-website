'use server'

import { revalidatePath } from 'next/cache'
import { STATUSES, isStatus } from '@/lib/desk'
import { canSee, deskUserOrNull } from '@/lib/desk-session'
import prisma from '@/lib/prisma'

/** Every change is made by a signed-in person who can see the enquiry's department, and is written to its activity. */
async function mine(form: FormData) {
    const me = await deskUserOrNull()
    if (!me) throw new Error('Not signed in')
    const id = String(form.get('id') ?? '')
    const e = await prisma.enquiry.findUnique({ where: { id }, select: { id: true, department: true, status: true, assignedToId: true } })
    if (!e || !canSee(me, e.department)) throw new Error('Not found')
    return { me, e }
}
const done = (id: string) => { revalidatePath(`/admin/enquiries/${id}`); revalidatePath('/admin', 'layout') }

export async function setStatus(form: FormData) {
    const { me, e } = await mine(form)
    const status = String(form.get('status'))
    if (!isStatus(status) || status === e.status) return
    await prisma.enquiry.update({
        where: { id: e.id },
        data: { status, events: { create: { userId: me.id, what: `Marked ${STATUSES.find(s => s.key === status)!.name}` } } },
    })
    done(e.id)
}

export async function assign(form: FormData) {
    const { me, e } = await mine(form)
    const to = String(form.get('to') ?? '') || null
    if (to === e.assignedToId) return
    const person = to ? await prisma.user.findUnique({ where: { id: to }, select: { id: true, name: true, role: true, departments: true } }) : null
    if (to && (!person || (person.role !== 'admin' && !person.departments.includes(e.department)))) throw new Error('Not in this department')
    await prisma.enquiry.update({
        where: { id: e.id },
        data: {
            assignedToId: to,
            // taking it on moves a new enquiry to in progress
            ...(to && e.status === 'new' && { status: 'open' }),
            events: { create: { userId: me.id, what: person ? `Assigned to ${person.name}` : 'Unassigned' } },
        },
    })
    done(e.id)
}

export async function addNote(form: FormData) {
    const { me, e } = await mine(form)
    const text = String(form.get('text') ?? '').trim().slice(0, 5000)
    if (!text) return
    await prisma.enquiryNote.create({ data: { enquiryId: e.id, authorId: me.id, text } })
    done(e.id)
}

/** The sender became a client: the files are kept past the 30 days, for the client file. */
export async function keepFiles(form: FormData) {
    const { me, e } = await mine(form)
    const { count } = await prisma.enquiryFile.updateMany({ where: { enquiryId: e.id, keptAt: null, deletedAt: null }, data: { keptAt: new Date() } })
    if (count) await prisma.enquiryEvent.create({ data: { enquiryId: e.id, userId: me.id, what: `Kept ${count} file${count === 1 ? '' : 's'} for the client file` } })
    done(e.id)
}

/** The admin chooses who, besides admins, may publish insights (Team page). Written to the content history. */
export async function setInsightPublisher(form: FormData) {
    const me = await deskUserOrNull()
    if (!me || me.role !== 'admin') throw new Error('Only an admin chooses who publishes')
    const id = String(form.get('id') ?? '')
    const on = form.get('on') === '1'
    const u = await prisma.user.update({ where: { id }, data: { publishInsights: on }, select: { name: true } })
    await prisma.contentChange.create({ data: { kind: 'team', slug: id, userName: me.name, what: on ? `${u.name} may publish insights` : `${u.name} no longer publishes insights` } })
    revalidatePath('/admin', 'layout')
}
