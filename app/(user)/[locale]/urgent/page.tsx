import type { Metadata } from 'next'
import { ArrowRight, ArrowUpRight, Phone } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import Breadcrumb from '@/components/global/Breadcrumb'
import LocalHours from '@/components/contact/LocalHours'
import OfficeStatus from '@/components/urgent/OfficeStatus'
import { CONTACT, MESSAGING, telHref } from '@/data/contact'
import { asLocale } from '@/data/services'
import { Link } from '@/i18n/navigation'
import { metadataFor, pageTitle } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

/** The situations a visitor may be in, each with what to have ready for the call (messages Site.urgent.sN_*). */
const SITUATIONS = [1, 2, 3, 4] as const
const ITEMS = [1, 2, 3] as const

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params
    const t = await getTranslations({ locale, namespace: 'Site.urgent' })
    return metadataFor(locale, '/urgent', { title: pageTitle(locale, t('title')), description: t('lead') })
}

/**
 * For someone with a deadline or a detention: the number to call, whether the office is open, and what to have ready.
 * It promises nothing beyond office hours and nothing about outcomes (Lawyers Council regulation B.E. 2529, cl. 10).
 */
export default async function UrgentPage({ params }: Props) {
    const { locale: raw } = await params
    const locale = asLocale(raw)
    const t = await getTranslations('Site')
    const mail = (chunks: React.ReactNode) => <a href={`mailto:${CONTACT.email}`} className="whitespace-nowrap font-medium text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-current">{chunks}</a>

    return (
        <>
            <section className="bg-tint pb-[clamp(40px,5vw,80px)] pt-[clamp(20px,3vw,40px)]">
                <div className="wrap">
                    <Breadcrumb items={[{ label: t('service.home'), href: '/' }, { label: t('nav.contact'), href: '/contact' }, { label: t('urgent.title') }]} />
                    <div className="mt-[clamp(16px,2vw,28px)] grid grid-cols-1 gap-x-[clamp(32px,5vw,96px)] gap-y-10 lg:grid-cols-12">
                        <div className="lg:col-span-7">
                            <h1 className="text-display">{t('urgent.title')}</h1>
                            <p className="mt-4 max-w-[34em] text-lead leading-[1.5] [text-wrap:pretty]">{t('urgent.lead')}</p>
                            <div aria-hidden className="hero-brass mt-[clamp(20px,2.4vw,36px)] w-full max-w-[34em]" />
                            <a href={telHref} className="btn mt-[clamp(20px,2.4vw,32px)] inline-flex min-h-14 items-center gap-3 rounded-sm bg-brand px-7 text-[clamp(1.25rem,1rem+1vw,1.75rem)] font-medium tabular-nums text-white hover:bg-brand-hover">
                                <Phone size={24} strokeWidth={1.75} aria-hidden />
                                <span className="sr-only">{t('urgent.call')} </span>{CONTACT.phoneDisplay[locale]}
                            </a>
                            <OfficeStatus className="mt-4 font-medium" />
                            <p className="mt-1 text-ink-soft">{t('contact.hours')}</p>
                            <p className="text-[0.9375rem] text-ink-soft">{t('call.holiday')}</p>
                            <LocalHours className="mt-1 text-[0.9375rem] text-ink-soft" />
                        </div>
                        <aside className="self-start border-t-2 border-gold bg-paper p-[clamp(20px,2.4vw,32px)] lg:col-span-5">
                            <h2 className="text-[1.25rem] font-medium leading-snug tracking-normal">{t('urgent.after_title')}</h2>
                            <p className="mt-2 leading-[1.6] [text-wrap:pretty]">{t.rich('urgent.after_body', { email: CONTACT.email, mail })}</p>
                            {MESSAGING.length > 0 && (
                                <p className="mt-3 flex flex-wrap items-center gap-x-4">
                                    <span className="text-ink-soft">{t('urgent.message_too')}</span>
                                    {MESSAGING.map(x => <a key={x.key} href={x.href} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1.5 font-medium underline decoration-rule-strong underline-offset-4 hover:decoration-current">{x.label}<ArrowUpRight size={16} strokeWidth={1.5} aria-hidden /></a>)}
                                </p>
                            )}
                        </aside>
                    </div>
                </div>
            </section>

            <section aria-labelledby="ready" className="py-[clamp(48px,6vw,96px)]">
                <div className="wrap">
                    <h2 id="ready" className="section-rule text-h2">{t('urgent.prepare_title')}</h2>
                    <p className="mt-3 max-w-[40em] text-ink-soft [text-wrap:pretty]">{t('urgent.prepare_lead')}</p>
                    <ol className="mt-[clamp(24px,3vw,44px)] grid grid-cols-1 gap-x-[clamp(24px,3vw,48px)] gap-y-8 md:grid-cols-2">
                        {SITUATIONS.map(n => (
                            <li key={n} className="border-t-2 border-ink pt-4">
                                <h3 className="flex items-baseline gap-3 text-[clamp(1.25rem,1.1rem+0.5vw,1.5rem)] font-medium leading-snug">
                                    <span aria-hidden className="text-[0.9375rem] tabular-nums text-gold">0{n}</span>{t(`urgent.s${n}_t`)}
                                </h3>
                                <ul className="mt-3 grid gap-1.5 pl-7">
                                    {ITEMS.map(i => <li key={i} className="relative leading-[1.55] before:absolute before:-left-4 before:top-[0.72em] before:h-px before:w-2 before:bg-gold">{t(`urgent.s${n}_${i}`)}</li>)}
                                </ul>
                            </li>
                        ))}
                    </ol>
                    <p className="mt-[clamp(32px,4vw,56px)] max-w-[44em] border-t border-rule pt-4 text-[0.9375rem] text-ink-soft [text-wrap:pretty]">{t('urgent.note')}</p>
                    <p className="mt-2 flex flex-wrap gap-x-8">
                        <Link href="/contact#enquire" className="inline-flex min-h-11 items-center gap-2 font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">{t('urgent.not_urgent')}<ArrowRight size={18} strokeWidth={1.5} aria-hidden /></Link>
                        <Link href="/start" className="inline-flex min-h-11 items-center gap-2 font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">{t('connect.find')}<ArrowRight size={18} strokeWidth={1.5} aria-hidden /></Link>
                    </p>
                </div>
            </section>
        </>
    )
}
