import { Suspense } from 'react'
import { ConfirmProvider } from '@/components/desk/Confirm'
import DeskNav from '@/components/desk/DeskNav'
import PageProgress from '@/components/global/PageProgress'
import { ROLES } from '@/lib/desk'
import { deskUser, waitingToPublish } from '@/lib/desk-session'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
    const me = await deskUser()
    const fresh = await prisma.enquiry.count({ where: { status: 'new', department: { in: me.departments } } })
    const waiting = await waitingToPublish(me)
    return (
        <ConfirmProvider>
            <a href="#desk-main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[2px] focus:bg-paper focus:px-4 focus:py-2.5 focus:font-medium focus:text-brand focus:shadow-[0_8px_24px_-8px_rgba(10,22,16,0.45)]">
                Skip to the page
            </a>
            <div className="lg:grid lg:min-h-svh lg:grid-cols-[264px_1fr]">
                {/* on a phone the menu is fixed at the top and the editors' Save bar at the bottom: the field being typed in stays between them */}
                <style>{'@media (max-width: 1023px) { html { scroll-padding: 8.5rem 0 6rem } }'}</style>
                <Suspense fallback={null}><PageProgress area="desk" /></Suspense>
                <DeskNav me={{ name: me.name, role: ROLES[me.role].name }} fresh={fresh} waiting={waiting} admin={me.role === 'admin'} />
                {/* no cross-fade between screens: they are opened many times a day, and the menu highlight already answers the click */}
                <main id="desk-main" tabIndex={-1} className="min-w-0 px-5 py-8 outline-none sm:px-8 lg:px-12 lg:py-12">{children}</main>
            </div>
        </ConfirmProvider>
    )
}
