'use server'

import { createHash } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { slugify } from '@/lib/article-text'
import { deskUserOrNull, type DeskUser } from '@/lib/desk-session'
import { logoAdvice, readLogo } from '@/lib/logo-file'
import prisma from '@/lib/prisma'
import { SERVICES } from '@/data/services'

/**
 * Changes to the memberships the website lists. They are claims about the firm, so only an admin makes them, and
 * each shows on the website at once (home page, About, service pages). Every change goes in the history.
 */
export type MembershipOutcome = { ok: true; key?: string; advice?: string } | { ok: false; message: string }

async function admin(): Promise<DeskUser> {
    const me = await deskUserOrNull()
    if (!me || me.role !== 'admin') throw new Error('Only an admin changes the memberships')
    return me
}
const log = (me: DeskUser, key: string, what: string) => prisma.contentChange.create({ data: { kind: 'membership', slug: key, userName: me.name, what } })
/** the home page, About and the service pages all list them */
const refresh = () => revalidatePath('/', 'layout')

const SERVICE_KEYS = SERVICES.map(s => s.key)
const Name = z.string().trim().max(160)
const Input = z.object({
    short: z.string().trim().min(2, 'Write the short name, e.g. INTA').max(40),
    name: z.object({ en: Name.min(3, 'Write the full name in English'), th: Name, cn: Name }),
    whose: z.enum(['firm', 'people']),
    services: z.array(z.string()).max(SERVICE_KEYS.length).transform(a => [...new Set(a)].filter(k => SERVICE_KEYS.includes(k))),
    shown: z.boolean(),
    logoCleared: z.boolean(),
    note: z.string().trim().max(2000),
})
export type MembershipInput = z.input<typeof Input>

/** em dashes are not used in the firm's copy */
const dash = (i: z.output<typeof Input>) => [i.short, i.name.en, i.name.th, i.name.cn].some(t => t.includes('—'))

export async function saveMembership(key: string | null, input: MembershipInput): Promise<MembershipOutcome> {
    const me = await admin()
    const r = Input.safeParse(input)
    if (!r.success) return { ok: false, message: r.error.issues[0].message }
    const d = r.data
    if (dash(d)) return { ok: false, message: 'The firm does not use the long dash (—): use a comma, colon or hyphen in the names.' }
    // a service page lists only the firm's own memberships
    if (d.whose === 'people') d.services = []
    const data = { ...d, updatedBy: me.name }

    if (!key) {
        const made = slugify(d.short).slice(0, 40).replace(/-+$/, '') || 'membership'
        let next = made
        for (let i = 2; await prisma.webMembership.findUnique({ where: { key: next }, select: { key: true } }); i++) next = `${made}-${i}`
        const last = await prisma.webMembership.findFirst({ orderBy: { order: 'desc' }, select: { order: true } })
        // a new one starts hidden unless the admin chose to show it
        await prisma.webMembership.create({ data: { key: next, order: (last?.order ?? 0) + 10, ...data } })
        await log(me, next, `Added ${d.short}${d.shown ? ', on the website' : ', not on the website'}`)
        refresh()
        return { ok: true, key: next }
    }

    const before = await prisma.webMembership.findUnique({ where: { key }, select: { short: true, shown: true, logoCleared: true, whose: true, services: true, name: true, note: true } })
    if (!before) return { ok: false, message: 'This membership is no longer here: someone removed it.' }
    await prisma.webMembership.update({ where: { key }, data })
    const said: string[] = []
    if (before.shown !== d.shown) said.push(d.shown ? 'put on the website' : 'taken off the website')
    if (before.logoCleared !== d.logoCleared) said.push(d.logoCleared ? 'logo cleared to show' : 'logo no longer shown')
    if (before.whose !== d.whose) said.push(d.whose === 'firm' ? 'now the firm\'s' : 'now its people\'s')
    if (before.services.join() !== d.services.join()) said.push('service pages changed')
    // the database keeps a name's languages in its own order, so compare each one
    const was = before.name as Record<string, string>
    if (before.short !== d.short || (['en', 'th', 'cn'] as const).some(l => (was[l] ?? '') !== d.name[l])) said.push('name changed')
    if (before.note !== d.note) said.push('note changed')
    if (said.length) await log(me, key, `${d.short}: ${said.join(', ')}`)
    refresh()
    return { ok: true, key }
}

export async function uploadLogo(key: string, form: FormData): Promise<MembershipOutcome> {
    const me = await admin()
    const file = form.get('logo')
    if (!(file instanceof File)) return { ok: false, message: 'Choose a file.' }
    const bytes = Buffer.from(await file.arrayBuffer())
    const logo = readLogo(bytes)
    if ('problem' in logo) return { ok: false, message: logo.problem }
    const row = await prisma.webMembership.findUnique({ where: { key }, select: { short: true } })
    if (!row) return { ok: false, message: 'This membership is no longer here: someone removed it.' }
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12)
    // a new file needs clearing again: it may be a different version of the mark
    await prisma.webMembership.update({
        where: { key },
        data: { logo: bytes, logoType: logo.type, logoWidth: Math.round(logo.width), logoHeight: Math.round(logo.height), logoHash: hash, logoCleared: false, updatedBy: me.name },
    })
    await log(me, key, `${row.short}: logo uploaded (${logo.ext.toUpperCase()}, ${Math.round(logo.width)} × ${Math.round(logo.height)}), not yet cleared`)
    refresh()
    return { ok: true, key, advice: logoAdvice(logo) }
}

export async function removeLogo(key: string): Promise<MembershipOutcome> {
    const me = await admin()
    const row = await prisma.webMembership.findUnique({ where: { key }, select: { short: true } })
    if (!row) return { ok: false, message: 'This membership is no longer here.' }
    await prisma.webMembership.update({ where: { key }, data: { logo: null, logoType: null, logoWidth: null, logoHeight: null, logoHash: null, logoCleared: false, updatedBy: me.name } })
    await log(me, key, `${row.short}: logo removed, the name is shown instead`)
    refresh()
    return { ok: true, key }
}

/** one place up or down the list: the website shows them in this order */
export async function moveMembership(key: string, by: -1 | 1): Promise<MembershipOutcome> {
    const me = await admin()
    const all = await prisma.webMembership.findMany({ orderBy: { order: 'asc' }, select: { key: true, short: true } })
    const i = all.findIndex(m => m.key === key), j = i + by
    if (i < 0 || j < 0 || j >= all.length) return { ok: true, key }
    ;[all[i], all[j]] = [all[j], all[i]]
    await prisma.$transaction(all.map((m, n) => prisma.webMembership.update({ where: { key: m.key }, data: { order: (n + 1) * 10 } })))
    await log(me, key, `${all[j].short}: moved ${by < 0 ? 'up' : 'down'} to place ${j + 1}`)
    refresh()
    return { ok: true, key }
}

export async function deleteMembership(key: string): Promise<MembershipOutcome> {
    const me = await admin()
    const row = await prisma.webMembership.findUnique({ where: { key }, select: { short: true } })
    if (!row) return { ok: true }
    await prisma.webMembership.delete({ where: { key } })
    await log(me, key, `Removed ${row.short}`)
    refresh()
    return { ok: true }
}
