'use client'

import { useTranslations } from 'next-intl'
import { ArrowUpRight, Mail, MessageCircle, MessageSquareText, Phone, X } from 'lucide-react'
import CopyButton from '@/components/contact/CopyButton'
import { usePathname } from '@/i18n/navigation'
import { CONTACT, MESSAGING, telHref } from '@/data/contact'
import ChatMark from './ChatMark'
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
    const social = useTranslations('Site.social')
    const pathname = usePathname()
    if (pathname.startsWith('/prescreen/') || pathname.startsWith(PERSON) || pathname === FINDER || QUIET.includes(pathname)) return null
    // each segment runs to the bottom edge; its content sits above the iPhone home indicator
    const cls = 'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 pb-[env(safe-area-inset-bottom)] text-[0.8125rem] font-medium transition-colors duration-100'
    const careers = pathname === '/careers'
    // a service page and Careers have their own form; every other page sends to the contact form
    // the chat apps, once the firm has one (Careers has its own way in: the application)
    const chat = MESSAGING.length > 0 && !careers
    const form = careers ? { path: pathname, id: 'apply' } : { path: pathname.startsWith('/expertise/') ? pathname : '/contact', id: 'enquire' }

    return (
        <nav aria-label={t('label')} data-action-bar style={{ viewTransitionName: 'action-bar' }} className="action-bar fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper lg:hidden">
            <div className="flex">
                <a href={telHref} className={`${cls} active:bg-tint`}><Phone size={20} strokeWidth={1.5} aria-hidden />{t('call')}</a>
                <a href={`mailto:${mailboxes[pathname] ?? CONTACT.email}`} className={`${cls} border-x border-rule active:bg-tint`}><Mail size={20} strokeWidth={1.5} aria-hidden />{t('email')}</a>
                {chat && <button type="button" popoverTarget="chat-sheet" className={`${cls} border-r border-rule active:bg-tint`}><MessageCircle size={20} strokeWidth={1.5} aria-hidden />{t('chat')}</button>}
                <SectionLink {...form} className={`${cls} bg-brand text-white active:bg-brand-hover`}><MessageSquareText size={20} strokeWidth={1.5} aria-hidden />{t(careers ? 'apply' : 'enquire')}</SectionLink>
            </div>
            {/* the chat apps, in a sheet from the bottom: LINE and WhatsApp open the app, WeChat gives its ID to copy */}
            {chat && (
                <div id="chat-sheet" popover="auto" aria-labelledby="chat-sheet-title" className="inset-x-0 top-auto bottom-0 m-0 w-full max-w-none rounded-t-md border-t border-rule-strong bg-paper px-[var(--gut)] pt-4 pb-[calc(env(safe-area-inset-bottom)+16px)] text-ink shadow-2xl backdrop:bg-ink/30">
                    <div className="flex items-center justify-between">
                        <p id="chat-sheet-title" className="font-medium">{social('message')}</p>
                        <button type="button" popoverTarget="chat-sheet" popoverTargetAction="hide" aria-label={social('close')} className="-mr-2 inline-flex size-11 items-center justify-center text-ink-soft"><X size={20} strokeWidth={1.5} aria-hidden /></button>
                    </div>
                    <ul className="mt-2 border-t border-rule">
                        {MESSAGING.map(x => {
                            const row = 'flex min-h-14 items-center gap-3 border-b border-rule text-[1.0625rem]'
                            const mark = <ChatMark app={x.key} size={24} />
                            if (x.pending) return <li key={x.key} className={`${row} opacity-70`}>{mark}<span className="flex-1">{x.label}</span><span className="text-[0.875rem] text-ink-soft">{social('pending')}</span></li>
                            if (x.href) return <li key={x.key}><a href={x.href} target="_blank" rel="noopener" className={`${row} active:bg-tint`}>{mark}<span className="flex-1 font-medium">{x.label}</span><ArrowUpRight size={18} strokeWidth={1.5} aria-hidden className="text-ink-soft" /></a></li>
                            return (
                                <li key={x.key} className={row}>
                                    {mark}<span className="flex-1"><span className="font-medium">{x.label}</span> <span id="chat-sheet-wechat" lang="en" className="text-ink-soft">{x.id}</span></span>
                                    <CopyButton text={x.id!} label={social('copy_id')} target="chat-sheet-wechat" />
                                </li>
                            )
                        })}
                    </ul>
                </div>
            )}
        </nav>
    )
}

export default MobileActionBar
