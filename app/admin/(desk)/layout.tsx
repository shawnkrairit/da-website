import { Suspense } from 'react'
import { ConfirmProvider } from '@/components/desk/Confirm'
import { DeskFade } from '@/components/desk/DeskMotion'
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
            <div className="lg:grid lg:min-h-svh lg:grid-cols-[264px_1fr]">
                {/* on a phone the menu is fixed at the top and the editors' Save bar at the bottom: the field being typed in stays between them */}
                <style>{'@media (max-width: 1023px) { html { scroll-padding: 8.5rem 0 6rem } }'}</style>
                <Suspense fallback={null}><PageProgress area="desk" /></Suspense>
                <DeskNav me={{ name: me.name, role: ROLES[me.role].name }} fresh={fresh} waiting={waiting} admin={me.role === 'admin'} />
                <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-12"><DeskFade>{children}</DeskFade></main>
            </div>
        </ConfirmProvider>
    )
}
