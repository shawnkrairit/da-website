import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import AddressText from "@/components/contact/AddressText";
import CallWindow from "@/components/contact/CallWindow";
import CopyButton from "@/components/contact/CopyButton";
import LocalHours from "@/components/contact/LocalHours";
import { CONTACT, mapsHref, plainAddress, telHref } from "@/data/contact";
import { practiceAreaFor, practiceAreas } from "@/data/departments";
import { EXTRA_MAILBOX, mailboxFor } from "@/data/mailboxes";
import { SERVICES, asLocale } from "@/data/services";
import PaymentNotice from "@/components/contact/PaymentNotice";
import ContactForm from "../form/ContactForm";
import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";

type Props = {
    title?: string
    lead?: string
    /** a service's `department` number: preselects that service in the form */
    defaultDepartment?: number
    headingLevel?: 'h1' | 'h2'
    /** shown instead of the phone, email and address lines, on a page that opens with them */
    children?: ReactNode
}

/** The email address, allowed to wrap only after the @ (never inside "dej-udom" or the domain). */
export function EmailText({ email = CONTACT.email }: { email?: string }) {
    const [user, domain] = email.split('@')
    return (
        <span>
            <span className="whitespace-nowrap">{user}@</span><wbr /><span className="whitespace-nowrap">{domain}</span>
        </span>
    )
}

/** Contact lines on the left, the enquiry form on the right; on phones the form comes first. Anchor: #enquire */
async function TalkToUs({ title, lead, defaultDepartment, headingLevel = 'h2', children }: Props) {
    const [t, rawLocale] = await Promise.all([getTranslations('Site'), getLocale()])
    const locale = asLocale(rawLocale)
    const Heading = headingLevel
    const defaultArea = practiceAreaFor(defaultDepartment, locale)
    const serviceKey = SERVICES.find(s => s.department === defaultDepartment)?.key
    const mailbox = mailboxFor(serviceKey)
    const extra = serviceKey ? EXTRA_MAILBOX[serviceKey] : undefined
    const row = "relative grid grid-cols-1 items-baseline gap-x-4 border-b border-rule py-4 pr-12 sm:grid-cols-[4.5rem_1fr]"
    const label = "text-[0.9375rem] text-ink-soft"
    const value = "inline-flex min-h-11 items-center font-heading text-[1.375rem] leading-snug underline decoration-transparent decoration-1 underline-offset-[5px] transition-colors duration-150 hover:decoration-current"
    const copy = "absolute right-0 top-10 sm:top-4"

    return (
        <section id="enquire" className="section-pad bg-tint">
            <div className="wrap grid grid-cols-1 gap-x-6 gap-y-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-y-9">
                <div className="lg:col-span-5 lg:row-start-1">
                    <Heading className="section-rule text-h2">{title ?? t('contact.title')}</Heading>
                    <p className="mt-4 max-w-[40ch] text-lead text-ink-soft">{lead ?? t('contact.lead')}</p>
                    {CONTACT.replyLanguages[locale] && <p className="mt-2 max-w-[40ch] text-ink-soft">{CONTACT.replyLanguages[locale]}</p>}
                </div>
                <div className="rounded-sm bg-paper p-5 sm:p-8 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-start">
                    {/* keyed, so opening the form for another service preselects that service */}
                    <ContactForm key={defaultArea} areas={practiceAreas(locale)} defaultArea={defaultArea} />
                </div>
                <div className="lg:col-span-5 lg:row-start-2">
                    {children ?? (
                        <>
                            <dl className="border-t border-rule-strong">
                                <div className={row}>
                                    <dt className={label}>{t('contact.call')}</dt>
                                    <dd>
                                        <a id="enquire-phone" href={telHref} className={`${value} tabular-nums`}>{CONTACT.phoneDisplay[locale]}</a>
                                        <span className={copy}><CopyButton text={CONTACT.phoneDisplay[locale]} label={t('card.copy_phone')} target="enquire-phone" /></span>
                                        <LocalHours className="text-[0.9375rem] text-ink-soft" />
                                    </dd>
                                </div>
                                <div className={row}>
                                    <dt className={label}>{t('contact.email')}</dt>
                                    <dd>
                                        <a id="enquire-email" href={`mailto:${mailbox}`} className={value}><EmailText email={mailbox} /></a>
                                        <span className={copy}><CopyButton text={mailbox} label={t('card.copy_email')} target="enquire-email" /></span>
                                    </dd>
                                </div>
                                {extra && (
                                    <div className={row}>
                                        <dt className={label}>{extra.label[locale]}</dt>
                                        <dd>
                                            <a id="enquire-email-2" href={`mailto:${extra.email}`} className={value}><EmailText email={extra.email} /></a>
                                            <span className={copy}><CopyButton text={extra.email} label={`${t('card.copy_email')}: ${extra.label[locale]}`} target="enquire-email-2" /></span>
                                        </dd>
                                    </div>
                                )}
                                <div className={row}>
                                    <dt className={label}>{t('contact.visit')}</dt>
                                    <dd>
                                        <a id="enquire-address" href={mapsHref} target="_blank" rel="noopener" className={value}><AddressText locale={locale} /></a>
                                        <span className={copy}><CopyButton text={plainAddress(locale)} label={t('card.copy_address')} target="enquire-address" /></span>
                                    </dd>
                                </div>
                            </dl>
                            <CallWindow topic={SERVICES.find(s => s.department === defaultDepartment)?.title} className="border-b border-rule" />
                            {(serviceKey === 'litigation' || serviceKey === 'immigration') && (
                                <p className="mt-4"><Link href="/urgent" className="inline-flex min-h-11 items-center gap-2 font-medium text-brand underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">{t('urgent.link')}<ArrowRight size={18} strokeWidth={1.5} aria-hidden /></Link></p>
                            )}
                            <PaymentNotice className="mt-6" />
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}

export default TalkToUs;
