import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { deskUserOrNull } from '@/lib/desk-session'

/**
 * /admin/preview?path=/en/insight/<slug>: shows the website with unpublished edits, for the team only (draft mode,
 * a cookie for this browser). /admin/preview?exit=1 goes back to the published website.
 */
export async function GET(req: Request) {
    const url = new URL(req.url)
    const draft = await draftMode()
    if (url.searchParams.has('exit')) {
        draft.disable()
        const back = url.searchParams.get('path')
        redirect(back && /^\/(en|th|cn)(\/[a-z0-9/-]*)?$/.test(back) ? back : '/admin')
    }
    if (!await deskUserOrNull()) redirect('/admin/login')
    const path = url.searchParams.get('path') ?? ''
    // only a page of this website
    if (!/^\/(en|th|cn)(\/[a-z0-9/-]*)?$/.test(path)) return new Response('Not a page of this website', { status: 400 })
    draft.enable()
    redirect(path)
}
