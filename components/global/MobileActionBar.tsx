'use client'

import { useTranslations } from 'next-intl'
import { Mail, MessageSquareText, Phone } from 'lucide-react'
import { usePathname } from '@/i18n/navigation'
import { CONTACT, telHref } from '@/data/contact'
import SectionLink from './SectionLink'

/** Offices held must not sit beside anything that invites work: no bar on the pages that list them. */
const QUIET = ['/about', '/about/founder']
/** A person's page has that person's own email and phone on it. */
const PERSON = '/about/people/'
/** The service finder: its answers fill a phone's screen, and its result has its own call and enquiry links. */
const FINDER = '/start'

/** Fixed bar on phones so calling, emailing or enquiring is always one tap away. Hidden inside prescreens, the finder and on QUIET pages. */
function MobileActionBar({ mailboxes }: { mailboxes: Record<string, string> }) {
    const t = useTranslations('Site.mobile')
    const pathname = usePathname()
    if (pathname.startsWith('/prescreen/') || pathname.startsWith(PERSON) || pathname === FINDER || QUIET.includes(pathname)) return null
    // each segment runs to the bottom edge; its content sits above the iPhone home indicator
    const cls = 'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 pb-[env(safe-area-inset-bottom)] text-[0.8125rem] font-medium transition-colors duration-100'
    const careers = pathname === '/careers'
    // a service page and Careers have their own form; every other page sends to the contact form
    const form = careers ? { path: pathname, id: 'apply' } : { path: pathname.startsWith('/expertise/') ? pathname : '/contact', id: 'enquire' }

    return (
        <nav aria-label={t('label')} data-action-bar style={{ viewTransitionName: 'action-bar' }} className="action-bar fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper lg:hidden">
            <div className="flex">
                <a href={telHref} className={`${cls} active:bg-tint`}><Phone size={20} strokeWidth={1.5} aria-hidden />{t('call')}</a>
                <a href={`mailto:${mailboxes[pathname] ?? CONTACT.email}`} className={`${cls} border-x border-rule active:bg-tint`}><Mail size={20} strokeWidth={1.5} aria-hidden />{t('email')}</a>
                <SectionLink {...form} className={`${cls} bg-brand text-white active:bg-brand-hover`}><MessageSquareText size={20} strokeWidth={1.5} aria-hidden />{t(careers ? 'apply' : 'enquire')}</SectionLink>
            </div>
        </nav>
    )
}

export default MobileActionBar
