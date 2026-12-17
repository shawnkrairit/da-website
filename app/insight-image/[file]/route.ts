import { deskUserOrNull } from '@/lib/desk-session'
import { pictureSize } from '@/lib/insight-picture'
import prisma from '@/lib/prisma'

/**
 * A picture in an insight. Anyone may fetch one that a published, shown insight uses; any other (a draft's, or one
 * taken out) only the team sees, for the preview. Kept for an hour, so one taken out of an insight is gone from
 * browsers and the CDN within the hour.
 */
const NOT_FOUND = () => new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
const TYPE: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
    const file = (await params).file
    const size = pictureSize(file)
    if (!size) return NOT_FOUND()
    const row = await prisma.webInsightImage.findUnique({ where: { id: size.id }, select: { image: true, imageType: true, imageWidth: true, imageHeight: true } })
    if (!row || row.imageType !== TYPE[size.ext] || row.imageWidth !== size.width || row.imageHeight !== size.height) return NOT_FOUND()
    // the file name is letters, digits, "-", "x" and "." only (PICTURE_FILE), so it is safe inside LIKE
    const used = await prisma.$queryRaw<unknown[]>`SELECT 1 FROM web_insight WHERE hidden = false AND published::text LIKE ${`%"${file}"%`} LIMIT 1`
    const open = used.length > 0
    if (!open && !(await deskUserOrNull())) return NOT_FOUND()
    return new Response(new Uint8Array(row.image), {
        headers: {
            'Content-Type': row.imageType,
            'Cache-Control': open ? 'public, max-age=3600' : 'private, no-store',
            'X-Content-Type-Options': 'nosniff',
            'Content-Security-Policy': "default-src 'none'; sandbox",
            'Cross-Origin-Resource-Policy': 'same-origin',
        },
    })
}
