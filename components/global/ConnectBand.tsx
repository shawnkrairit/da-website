import { ArrowUpRight } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'
import AddressText from '@/components/contact/AddressText'
import SaveContact from '@/components/contact/SaveContact'
import ChatLink from '@/components/global/ChatLink'
import ChatMark from '@/components/global/ChatMark'
import { RevealItem, Stagger } from '@/components/motion/Reveal'
import { CONTACT, MESSAGING, SOCIAL, mapsHref, telHref, type Chat } from '@/data/contact'
import { asLocale } from '@/data/services'
import { Link } from '@/i18n/navigation'

/**
 * The closing band of the firm pages: every way to reach the firm, set large, then the online enquiry. Stone, so
 * the footer under it is the page's only green block; data-connect makes that footer leave out the same lines.
 * `title` overrides the default heading. `quiet` keeps one plain contact link and no service finder: for the
 * founder's record, where offices held must not sit beside anything that invites work.
 */
export default async function ConnectBand({ title, quiet = false }: { title?: string; quiet?: boolean }) {
    const [t, raw] = await Promise.all([getTranslations('Site'), getLocale()])
    const locale = asLocale(raw)
    const rows: { label: string; value: string; href: string; out?: boolean; small?: boolean; chat?: Chat }[] = [
        { label: t('connect.call'), value: CONTACT.phoneDisplay[locale], href: telHref },
        { label: t('connect.email'), value: CONTACT.email, href: `mailto:${CONTACT.email}` },
        ...MESSAGING.map(x => ({ label: x.label, value: x.pending ? t('social.pending') : x.href ? t('social.message') : x.id!, href: x.href ?? '', out: true, chat: x })),
        { label: t('connect.visit'), value: CONTACT.address[locale], href: mapsHref, out: true, small: true },
    ]

    return (
        <section data-connect="card" className="section-pad bg-stone">
            <div className="wrap">
                <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
                    <h2 className="text-h2">{title ?? t('connect.title')}</h2>
                    {quiet ? (
                        <Link href="/contact" className="btn inline-flex min-h-12 items-center rounded-sm border border-ink/60 px-6 font-medium hover:border-brand hover:bg-brand hover:text-white">
                            {t('connect.contact')}
                        </Link>
                    ) : <div className="flex flex-wrap gap-3">
                        <Link href="/contact#enquire" className="btn inline-flex min-h-12 items-center rounded-sm bg-brand px-6 font-medium text-white hover:bg-brand-hover">
                            {t('v3.cta_enquire')}
                        </Link>
                        <Link href="/start" className="btn inline-flex min-h-12 items-center rounded-sm border border-ink/60 px-6 font-medium hover:border-brand hover:bg-brand hover:text-white">
                            {t('connect.find')}
                        </Link>
                    </div>}
                </div>
                <Stagger as="ul" className="mt-[clamp(32px,4vw,56px)] border-t border-rule-strong">
                    {rows.map(r => {
                        const rowCls = 'group grid w-full min-h-16 grid-cols-[1fr_auto] items-center gap-x-6 gap-y-0.5 py-4 sm:grid-cols-[10rem_1fr_auto]'
                        const inner = (
                            <>
                                <span className="inline-flex items-center gap-2 text-[0.9375rem] text-ink-soft max-sm:col-span-2">{r.chat && <ChatMark app={r.chat.key} size={18} />}{r.label}</span>
                                <span lang={r.chat?.id && !r.chat.href ? 'en' : undefined} className={`min-w-0 [overflow-wrap:anywhere] transition-transform duration-300 group-hover:translate-x-2 ${r.small ? 'text-[clamp(1.0625rem,1rem+0.4vw,1.375rem)] leading-snug [text-wrap:balance] [:lang(zh-Hans)_&]:break-keep' : 'text-[clamp(1.25rem,1rem+1.3vw,2rem)] leading-tight'}`}>{r.small ? <AddressText locale={locale} /> : r.value}</span>
                                {!r.chat?.pending && <ArrowUpRight size={22} strokeWidth={1.5} aria-hidden className="shrink-0 text-ink-soft transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" />}
                            </>
                        )
                        return (
                            <RevealItem as="li" key={r.label} className="border-b border-rule-strong">
                                {r.chat
                                    ? <ChatLink chat={r.chat} where="band" className={rowCls}>{inner}</ChatLink>
                                    : <a href={r.href} {...(r.out ? { target: '_blank', rel: 'noopener' } : {})} className={rowCls}>{inner}</a>}
                            </RevealItem>
                        )
                    })}
                </Stagger>
                <p className="mt-6 flex flex-wrap items-center gap-x-7">
                    <SaveContact className="inline-flex min-h-11 items-center gap-2 underline decoration-rule-strong underline-offset-[5px] hover:decoration-current" />
                    {SOCIAL.map(x => (
                        <a key={x.label} href={x.href} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1.5 underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">{x.label}<ArrowUpRight size={16} strokeWidth={1.5} aria-hidden /></a>
                    ))}
                </p>
            </div>
        </section>
    )
}
