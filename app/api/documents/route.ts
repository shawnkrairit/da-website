import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { CHECKLISTS, itemOf } from '@/data/checklists'
import { MAX_FILE, MAX_FILES, MAX_TOTAL, cleanName, fileSize, sniff } from '@/lib/documents'
import { MESSAGE_MAX, MESSAGE_MIN, isPhone } from '@/lib/contact-rules'
import { isEmail } from '@/lib/email-rule'
import { deliverEnquiry, type EnquiryFile } from '@/lib/enquiries'
import { verifyTurnstile } from '@/lib/turnstile'

/**
 * Documents sent from a checklist page, with the sender's name and enquiry, to the checklist's department mailbox.
 * Every file is checked here again: its size, and what it is from its own first bytes (PDF, JPEG, PNG, HEIC).
 */
const fields = z.object({
    checklist: z.string().max(40),
    category: z.string().max(40),
    name: z.string().trim().min(1).max(200),
    email: z.string().max(220).refine(isEmail),
    phone: z.string().trim().max(40).refine(v => !v || isPhone(v)).optional(),
    message: z.string().trim().min(MESSAGE_MIN).max(MESSAGE_MAX),
    consent: z.literal('true'),
    cfToken: z.string().min(1),
    locale: z.enum(['en', 'th', 'cn']).optional(),
})

const fail = (status: number, error: string) => NextResponse.json({ error }, { status })

export async function POST(req: NextRequest) {
    // refuse an oversized request before reading it; the multipart wrapping adds a little to the files.
    // A request that does not state its length (chunked) is refused too: the server holds the whole form in memory,
    // and only a stated length lets it say no first. Browsers always state it for a form they send.
    const length = Number(req.headers.get('content-length'))
    if (!Number.isFinite(length) || length <= 0) return fail(411, 'length')
    if (length > MAX_TOTAL + 1024 * 1024) return fail(413, 'too_large')

    let form: FormData
    try { form = await req.formData() } catch { return fail(400, 'invalid') }

    const text = (k: string) => { const v = form.get(k); return typeof v === 'string' ? v : undefined }
    const parsed = fields.safeParse({
        checklist: text('checklist'), category: text('category'), name: text('name'), email: text('email'),
        phone: text('phone') || undefined, message: text('message'), consent: text('consent'), cfToken: text('cfToken'), locale: text('locale') || undefined,
    })
    if (!parsed.success) return fail(422, 'invalid')
    const d = parsed.data

    const list = CHECKLISTS[d.checklist]
    const category = list?.categories.find(c => c.key === d.category)
    if (!list || !category) return fail(422, 'invalid')

    // the spam check before any file is read
    if (!await verifyTurnstile(d.cfToken)) return fail(400, 'check')

    // files arrive as "f:<group>:<item>", one entry per file
    const entries = [...form.entries()].filter(([k]) => k.startsWith('f:'))
    if (entries.length === 0 || entries.length > MAX_FILES) return fail(422, 'files')
    const files: EnquiryFile[] = []
    let total = 0
    for (const [key, value] of entries) {
        if (typeof value === 'string') return fail(422, 'files')
        const where = itemOf(list, d.category, key.slice(2))
        if (!where || value.size === 0 || value.size > MAX_FILE) return fail(422, 'files')
        total += value.size
        if (total > MAX_TOTAL) return fail(413, 'too_large')
        const data = new Uint8Array(await value.arrayBuffer())
        const type = sniff(data)
        if (!type) return fail(415, 'type')
        files.push({ item: `${where.group} › ${where.item}`, name: cleanName(value.name), type, data })
    }

    const items = new Set(files.map(f => f.item))
    const all = category.groups.flatMap(g => g.items.filter(i => !i.info).map(i => `${g.title} › ${i.title}`))
    const missing = all.filter(x => !items.has(x))

    const delivered = await deliverEnquiry({
        source: 'documents',
        kind: `Documents: ${list.title}, ${category.name}`,
        name: d.name,
        phone: d.phone || undefined,
        locale: d.locale,
        route: `documents:${d.checklist}`,
        to: list.mailbox,
        subject: `Documents from ${d.name}: ${list.title}, ${category.name}`,
        replyTo: d.email,
        lines: [
            `Checklist: ${list.title}, ${category.name}`,
            `Name: ${d.name}`,
            `Email: ${d.email}`,
            `Phone: ${d.phone || '-'}`,
            `Message:\n${d.message}`,
            `Files (${files.length}, ${fileSize(total)}):`,
            ...files.map(f => `- ${f.item}: ${f.name} (${fileSize(f.data.byteLength)})`),
            `Items with no file (${missing.length}):`,
            ...missing.map(x => `- ${x}`),
            'Consent box: ticked',
        ],
        files,
    })

    return NextResponse.json({ success: true, delivered })
}
