'use server'

import { revalidatePath } from 'next/cache'
import { deskUser } from '@/lib/desk-session'
import prisma from '@/lib/prisma'
import { runSiteCheck } from '@/lib/site-check'
import { SITE_URL } from '@/lib/seo'

/** Runs kept: enough to see how the website changes over a month of checks. */
const KEEP = 30

let running: Promise<unknown> | null = null

/**
 * Website health: check every public page now. The pages are read from this server's own address (DESK_URL, which is
 * where the back office answers), never from an address in the request.
 */
export async function checkWebsite(): Promise<{ ok: true } | { ok: false; message: string }> {
    const me = await deskUser()
    // one run at a time: a second click waits for the first
    if (running) { await running.catch(() => null); revalidatePath('/admin/website'); return { ok: true } }
    const origin = (process.env.DESK_URL || SITE_URL).replace(/\/$/, '')
    running = (async () => {
        const result = await runSiteCheck(origin)
        await prisma.siteCheck.create({ data: { ranBy: me.name, result } })
        const old = await prisma.siteCheck.findMany({ orderBy: { ranAt: 'desc' }, skip: KEEP, select: { id: true } })
        if (old.length) await prisma.siteCheck.deleteMany({ where: { id: { in: old.map(o => o.id) } } })
    })()
    try {
        await running
    } catch {
        return { ok: false, message: 'The check did not finish. Try again in a minute.' }
    } finally {
        running = null
    }
    revalidatePath('/admin/website')
    return { ok: true }
}
