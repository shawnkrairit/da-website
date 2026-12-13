import Link from 'next/link'

/** An enquiry outside the person's departments, a removed record, or a page for admins only: said inside the back office. */
export default function DeskNotFound() {
    return (
        <div className="mx-auto max-w-2xl py-6">
            <h1 className="text-[2rem] leading-tight font-medium">Not here</h1>
            <p className="mt-3 text-ink-soft">This enquiry or page is not in your departments, or it has been removed. An admin can add a department to your sign-in on the Team page.</p>
            <Link href="/admin" className="btn mt-6 inline-flex min-h-11 items-center rounded-[2px] bg-brand px-5 font-medium text-white hover:bg-brand-hover">Back to the Inbox</Link>
        </div>
    )
}
