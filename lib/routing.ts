import { cache } from 'react'
import { mailboxOf } from '@/components/prescreen/recordText'
import { CHECKLISTS } from '@/data/checklists'
import { DEPARTMENT_MAILBOXES, mailboxFor } from '@/data/mailboxes'
import { PRESCREENS } from '@/data/prescreens'
import { SERVICES } from '@/data/services'
import { DEFAULT_DEPARTMENTS, departmentOf } from './desk'
import prisma from './prisma'

/**
 * Who gets the website's emails, as the admin set it on the "Who gets emails" page: the departments (each an Inbox
 * with the addresses its emails go to), which department each part of the website sends to, and the settings of
 * the automatic emails. The first time, everything is filled in from the website's own code (data/mailboxes.ts),
 * so nothing changes until someone edits it.
 *
 * The addresses printed on the public website (Contact page, service pages) still come from data/mailboxes.ts.
 */
export type Localised = { en: string; th: string; cn: string }
export type Department = { key: string; name: string; senderName: Localised; sendTo: string[]; copyTo: string[]; order: number; updatedAt: Date; updatedBy: string | null }
export type Source = { key: string; form: 'Contact form' | 'Prescreen' | 'Documents'; name: string; mailbox: string }

/** Every part of the website that sends an enquiry. */
export const SOURCES: Source[] = [
    ...SERVICES.map(s => ({ key: `contact:${s.key}`, form: 'Contact form' as const, name: s.title.en, mailbox: mailboxFor(s.key) })),
    { key: 'contact:none', form: 'Contact form', name: 'No service chosen', mailbox: mailboxFor() },
    ...PRESCREENS.map(p => ({ key: `prescreen:${p.key}`, form: 'Prescreen' as const, name: p.title.en, mailbox: mailboxOf(p) })),
    ...Object.entries(CHECKLISTS).map(([k, c]) => ({ key: `documents:${k}`, form: 'Documents' as const, name: c.title, mailbox: c.mailbox })),
]

export type Settings = {
    /** the note to the sender: on since Shawn Krairit's decision of 7 December 2026 */
    acknowledgement: boolean
    /** the address emails come from, once IT sets one up */
    fromAddress: string
}
export const DEFAULT_SETTINGS: Settings = { acknowledgement: true, fromAddress: '' }

const senderNameOf = (mailbox: string): Localised => {
    const l = DEPARTMENT_MAILBOXES.find(d => d.email === mailbox)?.label
    return l ? { en: l.en, th: l.th, cn: l.cn } : { en: '', th: '', cn: '' }
}

/** fills the tables from the code the first time, and adds any new part of the website; once per server start */
let ready: Promise<void> | null = null
function ensure() {
    ready ??= (async () => {
        if (!await prisma.deskDepartment.count()) {
            await prisma.deskDepartment.createMany({
                data: DEFAULT_DEPARTMENTS.map((d, i) => ({ key: d.key, name: d.name, senderName: senderNameOf(d.mailbox), sendTo: [d.mailbox], copyTo: [], order: (i + 1) * 10, updatedBy: 'From the website code' })),
                skipDuplicates: true,
            })
        }
        const have = new Set((await prisma.deskRoute.findMany({ select: { source: true } })).map(r => r.source))
        const missing = SOURCES.filter(s => !have.has(s.key))
        if (missing.length) await prisma.deskRoute.createMany({ data: missing.map(s => ({ source: s.key, department: departmentOf(s.mailbox), updatedBy: 'From the website code' })), skipDuplicates: true })
    })().catch(e => { ready = null; throw e })
    return ready
}

async function read() {
    await ensure()
    const [deps, routes, settings] = await Promise.all([
        prisma.deskDepartment.findMany({ orderBy: { order: 'asc' } }),
        prisma.deskRoute.findMany(),
        prisma.deskSetting.findMany(),
    ])
    const set = Object.fromEntries(settings.map(s => [s.key, s.value]))
    return {
        departments: deps.map(d => ({ ...d, senderName: d.senderName as Localised })) as Department[],
        routes: new Map(routes.map(r => [r.source, r.department])),
        routeRows: routes,
        settings: { ...DEFAULT_SETTINGS, ...set } as Settings,
    }
}

/** Once per page. */
export const routing = cache(read)
/** For saving and sending, outside a page: always read fresh. */
export const routingNow = read

/** Department names by key, for lists. */
export async function departmentNames() {
    return new Map((await routing()).departments.map(d => [d.key, d.name]))
}
