import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getContent } from '@/lib/content'
import { MESSAGE_MAX, MESSAGE_MIN, isPhone } from '@/lib/contact-rules'
import { isEmail } from '@/lib/email-rule'
import { mailboxFor } from '@/data/mailboxes'
import { verifyTurnstile } from '@/lib/turnstile'
import { deliverEnquiry } from '@/lib/enquiries'

const schema = z.object({
    // the same limits as the inputs (components/form/ContactForm.tsx)
    name:         z.string().trim().min(1, 'Name is required').max(200, 'Name is too long'),
    company:      z.string().trim().max(200, 'Company is too long').optional(),
    email:        z.string().max(220).refine(isEmail, 'Invalid email'),
    // optional; an empty string counts as not given
    phone:        z.string().trim().refine(v => !v || isPhone(v), 'Invalid phone number').optional(),
    contactMethod: z.enum(['email', 'phone']).default('email'),
    practiceArea: z.string().min(1, 'Please select a practice area').max(300),
    /** the service's key; it decides the mailbox */
    service:      z.string().max(40).optional(),
    message:      z.string().trim().min(MESSAGE_MIN, `Message must be at least ${MESSAGE_MIN} characters`).max(MESSAGE_MAX, `Message must be at most ${MESSAGE_MAX} characters`),
    /** a person on the People page, by slug; anything else is ignored */
    attention:    z.string().max(120).optional(),
    /** the box above Send must be ticked */
    consent:      z.literal(true, 'Consent is needed'),
    cfToken:      z.string().min(1, 'Missing Turnstile token'),
    /** the page's language, for the reply that says the enquiry arrived */
    locale:       z.enum(['en', 'th', 'cn']).optional(),
}).refine(d => d.contactMethod !== 'phone' || !!d.phone, {
    path: ['phone'],
    message: 'A phone number is needed for contact by phone',
})

export async function POST(req: NextRequest) {
    let body: unknown
    try {
        body = await req.json()
    } catch {
        return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
    }

    const result = schema.safeParse(body)
    if (!result.success) {
        return NextResponse.json({ error: result.error.issues }, { status: 422 })
    }

    const { cfToken, ...data } = result.data
    const person = (await getContent()).people.find(p => p.slug === data.attention)

    // ── Turnstile verification
    if (!await verifyTurnstile(cfToken)) {
        return NextResponse.json({ error: 'Turnstile verification failed' }, { status: 400 })
    }

    // ── Delivery: one shared channel for the contact form and the prescreens (see lib/enquiries.ts)
    const delivered = await deliverEnquiry({
        source: 'contact-form',
        kind: `Contact form: ${data.practiceArea}`,
        name: data.name,
        phone: data.phone || undefined,
        locale: data.locale,
        route: `contact:${data.service || 'none'}`,
        to: mailboxFor(data.service),
        subject: `New enquiry from ${data.name}: ${data.practiceArea}`,
        replyTo: data.email,
        lines: [
            ...(person ? [`For the attention of ${person.name}`] : []),
            `Name: ${data.name}`,
            `Company: ${data.company?.trim() || '-'}`,
            `Email: ${data.email}`,
            `Phone: ${data.phone || '-'}`,
            `Preferred contact: ${data.contactMethod}`,
            `Service: ${data.practiceArea}`,
            `Message:\n${data.message}`,
            'Consent box: ticked',
        ],
    })

    return NextResponse.json({ success: true, delivered })
}
