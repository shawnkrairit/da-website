import { canSee, deskUserOrNull } from '@/lib/desk-session'
import prisma from '@/lib/prisma'
import { getFile } from '@/lib/storage'

/** A document sent from the website, for a signed-in person of its department only. Each download is recorded. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const me = await deskUserOrNull()
    if (!me) return new Response('Sign in first', { status: 401 })
    const { id } = await params
    const f = /^[0-9a-f-]{36}$/.test(id)
        ? await prisma.enquiryFile.findUnique({ where: { id }, include: { enquiry: { select: { id: true, department: true } } } })
        : null
    if (!f || !canSee(me, f.enquiry.department) || f.deletedAt || !f.storageKey) return new Response('Not found', { status: 404 })

    let data: Buffer
    try { data = await getFile(f.storageKey) } catch { return new Response('Not found', { status: 404 }) }
    await prisma.enquiryEvent.create({ data: { enquiryId: f.enquiry.id, userId: me.id, what: `Downloaded ${f.name}` } })

    const ascii = f.name.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_')
    return new Response(new Uint8Array(data), {
        headers: {
            'Content-Type': f.type,
            'Content-Length': String(data.byteLength),
            'Content-Disposition': `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(f.name)}`,
            'Cache-Control': 'private, no-store',
            'X-Content-Type-Options': 'nosniff',
        },
    })
}
