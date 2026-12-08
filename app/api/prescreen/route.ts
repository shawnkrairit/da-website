import { isEmail } from '@/lib/email-rule'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { verifyTurnstile } from '@/lib/turnstile'
import { mailboxOf } from '@/components/prescreen/recordText'
import { deliverEnquiry } from '@/lib/enquiries'
import { answerText, prescreenBySlug, validate, visibleAnswers, visibleSteps } from '@/data/prescreens'

const answer = z.union([z.string().max(1000), z.array(z.string().max(100)).max(20)])

/** the checklist shown to the visitor, in the words of the result */
const CHECK_STATUS = { met: 'appears met', check: 'to check', not: 'not met' } as const

const schema = z.object({
    slug: z.string().max(100),
    locale: z.enum(['en', 'th', 'cn']),
    answers: z.record(z.string().max(60), answer),
    contact: z.object({
        name: z.string().trim().min(1).max(200),
        email: z.string().max(220).refine(isEmail),
        company: z.string().max(200).optional(),
        phone: z.string().max(50).optional(),
    }),
    // both must be ticked: the data notice, and "not legal advice / no engagement yet"
    consent: z.object({ data: z.literal(true), notAdvice: z.literal(true) }),
    cfToken: z.string().min(1),
})

export async function POST(req: NextRequest) {
    let body: unknown
    try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: 'Invalid submission' }, { status: 422 })
    const { slug, locale, contact, cfToken } = parsed.data

    const p = prescreenBySlug(slug)
    if (!p) return NextResponse.json({ error: 'Unknown prescreen' }, { status: 404 })

    // the server re-checks the answers against the same questions the visitor saw
    const answers = visibleAnswers(p, parsed.data.answers)
    const check = validate(p, answers)
    if (!check.ok) return NextResponse.json({ error: 'Incomplete answers', missing: check.missing }, { status: 422 })

    if (!await verifyTurnstile(cfToken)) return NextResponse.json({ error: 'Verification failed' }, { status: 400 })

    const outcome = p.evaluate(answers)
    const lines: string[] = [
        `Prescreen: ${p.title.en}`,
        `Indication shown to the visitor: ${outcome.tone}${outcome.points?.length ? ` (${outcome.points.map(x => x.en).join('; ')})` : ''}`,
        ...(outcome.checklist ?? []).map(c => `  [${CHECK_STATUS[c.status]}] ${c.label.en}`),
        `Language: ${locale}`,
        `Name: ${contact.name}`,
        `Email: ${contact.email}`,
        ...(p.hideCompany?.(answers) ? [] : [`Company: ${contact.company || '-'}`]),
        `Phone: ${contact.phone || '-'}`,
        'Consent boxes: both ticked',
        '',
    ]
    for (const s of visibleSteps(p, answers)) {
        lines.push(`## ${s.title.en}`)
        for (const q of s.questions) {
            lines.push(`${q.label.en}: ${answerText(q, answers[q.id], 'en') || '-'}`)
        }
    }

    const delivered = await deliverEnquiry({ source: 'prescreen', kind: `Prescreen: ${p.title.en}`, name: contact.name, phone: contact.phone || undefined, locale, route: `prescreen:${p.key}`, to: mailboxOf(p), subject: `Prescreen: ${p.title.en} from ${contact.name}`, replyTo: contact.email, lines })
    return NextResponse.json({ ok: true, delivered })
}
