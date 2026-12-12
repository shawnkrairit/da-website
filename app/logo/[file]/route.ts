import { deskUserOrNull } from '@/lib/desk-session'
import prisma from '@/lib/prisma'

/**
 * A membership's logo, from the back office. Anyone may fetch one the website shows (cleared, membership shown);
 * the back office also sees one still waiting to be cleared. The address carries the file's hash, so it is cached
 * for a year. An SVG is sent so that nothing in it can run, even opened on its own.
 */
const NOT_FOUND = () => new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
    const m = /^([a-z0-9-]{1,40})-([0-9a-f]{12})\.(png|jpg|webp|svg)$/.exec((await params).file)
    if (!m) return NOT_FOUND()
    const row = await prisma.webMembership.findUnique({ where: { key: m[1] }, select: { logo: true, logoType: true, logoHash: true, logoCleared: true, shown: true } })
    if (!row?.logo || !row.logoType || row.logoHash !== m[2]) return NOT_FOUND()
    const open = row.logoCleared && row.shown
    if (!open && !(await deskUserOrNull())) return NOT_FOUND()
    return new Response(new Uint8Array(row.logo), {
        headers: {
            'Content-Type': row.logoType,
            'Cache-Control': open ? 'public, max-age=31536000, immutable' : 'private, no-store',
            'X-Content-Type-Options': 'nosniff',
            'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox",
            'Cross-Origin-Resource-Policy': 'same-origin',
        },
    })
}
