import { draftMode } from 'next/headers'

/** While a member of the team previews unpublished edits, a bar says so, with the way back. */
export default async function PreviewBar() {
    if (!(await draftMode()).isEnabled) return null
    return (
        <div className="fixed inset-x-0 bottom-0 z-[60] flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-gold px-4 py-2.5 text-sm font-medium text-brand">
            <span>Preview: unpublished changes are shown. Visitors do not see them.</span>
            {/* a full request on purpose: the preview route ends draft mode and sends the person back */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/admin/preview?exit=1" className="underline underline-offset-4">Leave the preview</a>
        </div>
    )
}
