import { deskUserOrNull } from '@/lib/desk-session'
import prisma from '@/lib/prisma'

/**
 * A popup's picture. Anyone may fetch one that is turned on (today's, or one starting soon); one turned off is seen
 * only in the back office. The address carries the picture's hash, so a new picture gets a new address; it is kept
 * for an hour only, so a popup removed or turned off is gone from browsers and the CDN within the hour.
 */
const NOT_FOUND = () => new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
    const m = /^([a-z0-9-]{1,60})-([0-9a-f]{12})\.(png|jpg|webp)$/.exec((await params).file)
    if (!m) return NOT_FOUND()
    const row = await prisma.webPopup.findUnique({ where: { id: m[1] }, select: { image: true, imageType: true, imageHash: true, active: true } })
    if (!row || row.imageHash !== m[2]) return NOT_FOUND()
    if (!row.active && !(await deskUserOrNull())) return NOT_FOUND()
    return new Response(new Uint8Array(row.image), {
        headers: {
            'Content-Type': row.imageType,
            'Cache-Control': row.active ? 'public, max-age=3600' : 'private, no-store',
            'X-Content-Type-Options': 'nosniff',
            'Content-Security-Policy': "default-src 'none'; sandbox",
            'Cross-Origin-Resource-Policy': 'same-origin',
        },
    })
}
