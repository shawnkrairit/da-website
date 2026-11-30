import { getLocale, getTranslations } from "next-intl/server";
import ContactForm from "../form/ContactForm";
import { CONTACT, mapsHref, telHref } from "@/data/contact";
import { asLocale } from "@/data/services";

type Props = {
    title?: string
    lead?: string
    defaultDepartment?: number
    headingLevel?: 'h1' | 'h2'
}

/** Contact lines on the left, the enquiry form on the right. Anchor: #enquire */
async function TalkToUs({ title, lead, defaultDepartment, headingLevel = 'h2' }: Props) {
    const [t, rawLocale] = await Promise.all([getTranslations('Site.contact'), getLocale()])
    const locale = asLocale(rawLocale)
    const Heading = headingLevel
    const row = "grid grid-cols-[4.5rem_1fr] items-baseline gap-x-4 border-b border-rule py-4"
    const value = "inline-flex min-h-11 items-center font-heading text-[1.375rem] leading-snug underline decoration-transparent decoration-1 underline-offset-[5px] transition-colors duration-150 hover:decoration-current"

    return (
        <section id="enquire" className="scroll-mt-(--nav-h) bg-tint py-[clamp(72px,9vw,128px)]">
            <div className="wrap grid grid-cols-1 gap-x-6 gap-y-12 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <Heading className="text-h2">{title ?? t('title')}</Heading>
                    <p className="mt-4 max-w-[40ch] text-lead text-ink-soft">{lead ?? t('lead')}</p>
                    <dl className="mt-9 border-t border-rule-strong">
                        <div className={row}>
                            <dt className="text-[0.9375rem] text-ink-soft">{t('call')}</dt>
                            <dd><a href={telHref} className={`${value} tabular-nums`}>{CONTACT.phone}</a></dd>
                        </div>
                        <div className={row}>
                            <dt className="text-[0.9375rem] text-ink-soft">{t('email')}</dt>
                            <dd><a href={`mailto:${CONTACT.email}`} className={`${value} break-all`}>{CONTACT.email}</a></dd>
                        </div>
                        <div className={row}>
                            <dt className="text-[0.9375rem] text-ink-soft">{t('visit')}</dt>
                            <dd>
                                <a href={mapsHref} target="_blank" rel="noopener" className={value}>{CONTACT.address[locale]}</a>
                            </dd>
                        </div>
                    </dl>
                </div>
                <div className="rounded-sm bg-paper p-6 sm:p-8 lg:col-span-6 lg:col-start-7">
                    <ContactForm defaultDepartment={defaultDepartment} />
                </div>
            </div>
        </section>
    );
}

export default TalkToUs;
