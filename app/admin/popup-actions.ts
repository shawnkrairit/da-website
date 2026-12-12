'use server'

import { createHash } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { slugify } from '@/lib/article-text'
import { deskUserOrNull, type DeskUser } from '@/lib/desk-session'
import { daysText, realDay } from '@/lib/popup-days'
import { readPopupImage } from '@/lib/popups'
import prisma from '@/lib/prisma'

/**
 * Changes to the popups. A popup greets every visitor, so the people who may put things on the website make them: an
 * admin, or someone chosen to publish insights. A change shows at once. Every change goes in the history.
 */
export type PopupOutcome = { ok: true; id: string } | { ok: false; message: string }

async function publisher(): Promise<DeskUser> {
    const me = await deskUserOrNull()
    // true for every admin (lib/desk-session.ts)
    if (!me?.publishInsights) throw new Error('Only an admin, or someone chosen to publish insights, changes the popups')
    return me
}
const log = (me: DeskUser, id: string, what: string) => prisma.contentChange.create({ data: { kind: 'popup', slug: id, userName: me.name, what } })
const refresh = () => revalidatePath('/', 'layout')

const Line = z.string().trim().max(140, 'Keep the heading under 140 characters.')
const Day = z.string().trim().refine(s => s === '' || realDay(s), 'Write the dates as a day, month and year.').transform(s => s || null)
const Input = z.object({
    title: z.object({ en: Line.min(3, 'Write the heading in English.'), th: Line, cn: Line }),
    imageText: z.string().trim().max(1500, 'Keep the words on the picture under 1,500 characters.'),
    startsOn: Day,
    endsOn: Day,
    active: z.boolean(),
})
export type PopupInput = z.input<typeof Input>

const quote = (t: string) => `“${t}”`

/** `form`: the fields as JSON in "data", and the picture in "image" (needed for a new popup, otherwise to replace it) */
export async function savePopup(id: string | null, form: FormData): Promise<PopupOutcome> {
    const me = await publisher()
    let raw: unknown
    try { raw = JSON.parse(String(form.get('data') ?? '')) } catch { return { ok: false, message: 'The form could not be read. Try again.' } }
    const r = Input.safeParse(raw)
    if (!r.success) return { ok: false, message: r.error.issues[0].message }
    const d = r.data
    if (d.startsOn && d.endsOn && d.endsOn < d.startsOn) return { ok: false, message: 'The last day is before the first day.' }
    if ([d.title.en, d.title.th, d.title.cn].some(t => t.includes('—'))) return { ok: false, message: 'The firm does not use the long dash (—): use a comma, colon or hyphen in the heading.' }

    let picture: { image: Buffer<ArrayBuffer>; imageType: string; imageWidth: number; imageHeight: number; imageHash: string } | undefined
    const file = form.get('image')
    if (file instanceof File && file.size) {
        const bytes = Buffer.from(await file.arrayBuffer())
        const img = readPopupImage(bytes)
        if ('problem' in img) return { ok: false, message: img.problem }
        picture = { image: bytes, imageType: img.type, imageWidth: img.width, imageHeight: img.height, imageHash: createHash('sha256').update(bytes).digest('hex').slice(0, 12) }
    }
    const data = { title: d.title, imageText: d.imageText, startsOn: d.startsOn, endsOn: d.endsOn, active: d.active, updatedBy: me.name }

    if (!id) {
        if (!picture) return { ok: false, message: 'Choose the picture.' }
        const made = slugify(d.title.en).slice(0, 48).replace(/-+$/, '') || 'popup'
        let next = made
        for (let i = 2; await prisma.webPopup.findUnique({ where: { id: next }, select: { id: true } }); i++) next = `${made}-${i}`
        await prisma.webPopup.create({ data: { id: next, ...data, ...picture } })
        await log(me, next, `Added ${quote(d.title.en)}, ${d.active ? `on: ${daysText(d)}` : 'off'}`)
        refresh()
        return { ok: true, id: next }
    }

    const before = await prisma.webPopup.findUnique({ where: { id }, select: { title: true, imageText: true, startsOn: true, endsOn: true, active: true } })
    if (!before) return { ok: false, message: 'This popup is no longer here: someone removed it.' }
    await prisma.webPopup.update({ where: { id }, data: { ...data, ...picture } })
    const said: string[] = []
    if (before.active !== d.active) said.push(d.active ? 'turned on' : 'turned off')
    if (before.startsOn !== d.startsOn || before.endsOn !== d.endsOn) said.push(`days now ${daysText(d)}`)
    if (picture) said.push('picture replaced')
    // the database keeps a heading's languages in its own order, so compare each one
    const was = before.title as Record<string, string>
    if ((['en', 'th', 'cn'] as const).some(l => (was[l] ?? '') !== d.title[l])) said.push('heading changed')
    if (before.imageText !== d.imageText) said.push('words on the picture changed')
    if (said.length) await log(me, id, `${quote(d.title.en)}: ${said.join(', ')}`)
    refresh()
    return { ok: true, id }
}

export async function deletePopup(id: string): Promise<PopupOutcome> {
    const me = await publisher()
    const row = await prisma.webPopup.findUnique({ where: { id }, select: { title: true } })
    if (!row) return { ok: true, id }
    await prisma.webPopup.delete({ where: { id } })
    await log(me, id, `Removed ${quote((row.title as Record<string, string>).en)}`)
    refresh()
    return { ok: true, id }
}
