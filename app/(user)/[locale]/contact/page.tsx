import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { Link } from "@/i18n/navigation";
import Breadcrumb from "@/components/global/Breadcrumb";
import ChatLink from "@/components/global/ChatLink";
import ChatMark from "@/components/global/ChatMark";
import SectionLink from "@/components/global/SectionLink";
import AddressText from "@/components/contact/AddressText";
import CallWindow from "@/components/contact/CallWindow";
import CopyButton from "@/components/contact/CopyButton";
import LocalHours from "@/components/contact/LocalHours";
import SaveContact from "@/components/contact/SaveContact";
import { AttentionTo, type Person } from "@/components/form/Attention";
import FinderLink from "@/components/finder/FinderLink";
import Process from "@/components/homepage/Process";
import PaymentNotice from "@/components/contact/PaymentNotice";
import TalkToUs, { EmailText } from "@/components/homepage/TalkToUs";
import { CONTACT, MESSAGING, SOCIAL, mapsHref, plainAddress, telHref } from "@/data/contact";
import { DEPARTMENT_MAILBOXES } from "@/data/mailboxes";
import { personName, type Person as Listed } from "@/data/people";
import { getContent } from "@/lib/content";
import type { LocaleKey } from "@/data/practices";
import { SERVICES, asLocale } from "@/data/services";
import { metadataFor, pageTitle } from "@/lib/seo";

type Props = {
    params: Promise<{ locale: string }>
    /** ?service=<key> preselects that service in the form; ?to=<person-slug> names the person the enquiry is for */
    searchParams: Promise<{ service?: string | string[]; to?: string | string[] }>
};

/** The person in ?to=, as the visitor's language addresses them; anything that is not a name on the People page is ignored. */
function attention(people: Listed[], slug: string | string[] | undefined, locale: LocaleKey): Person | null {
    const p = people.find(x => x.slug === slug);
    if (!p) return null;
    const name = personName(p, locale);
    // a Thai letter opens with คุณ, except before an academic title
    const thai = p.nameTh ? (p.nameTh.startsWith('ศาสตราจารย์') ? name : `คุณ${name}`) : `คุณ ${name}`;
    return { slug: p.slug, name: locale === 'th' ? thai : name, nameEn: p.name };
}

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Site.contact' });
    return metadataFor(locale, '/contact', { title: pageTitle(locale, t('page_title')), description: t('page_lead') });
}

const quiet = "underline decoration-rule-strong underline-offset-[5px] transition-colors duration-150 hover:decoration-current";
/** numbers and addresses stay in Plex on the Chinese page, whose system font sets hyphens wide */
const latin = "[font-family:var(--font-plex),sans-serif]";
/** the two large lines: the underline draws in under the pointer */
const large = `${latin} inline-flex min-h-11 min-w-0 items-center font-medium leading-tight underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors duration-200 hover:decoration-gold`;

export default async function ContactPage({ params, searchParams }: Props) {
    const [{ locale: raw }, { service: serviceKey, to }] = await Promise.all([params, searchParams]);
    const service = SERVICES.find(s => s.key === serviceKey);
    const locale = asLocale(raw);
    const t = await getTranslations('Site');
    const { people } = await getContent();
    const address = plainAddress(locale);

    return (
        <>
            <section className="relative">
                <div className="wrap grid grid-cols-1 lg:min-h-[min(calc(100svh-var(--nav-h)),900px)] lg:grid-cols-12">
                    <div className="pb-[clamp(32px,4vw,48px)] pt-[clamp(20px,3vw,40px)] lg:col-span-7">
                        <Breadcrumb items={[{ label: t('service.home'), href: '/' }, { label: t('contact.page_title') }]} />
                        <h1 className="mt-4 text-display">{t('contact.page_title')}</h1>
                        <div aria-hidden className="hero-brass mt-5 w-full" />

                        {/* the phone number and the address to write to, set like a title */}
                        <p className="mt-4 flex items-center gap-2">
                            <a href={telHref} className={`${large} whitespace-nowrap text-[clamp(1.75rem,1.1rem+3.4vw,3.5rem)] tabular-nums tracking-[-0.02em]`}>
                                <span className="sr-only">{t('contact.call')} </span><span id="contact-phone">{CONTACT.phoneDisplay[locale]}</span>
                            </a>
                            <CopyButton text={CONTACT.phoneDisplay[locale]} label={t('card.copy_phone')} target="contact-phone" />
                        </p>
                        <p className="mt-1.5 flex items-center gap-2">
                            <a href={`mailto:${CONTACT.email}`} className={`${large} text-[clamp(1.0625rem,0.66rem+2.15vw,2.125rem)] tracking-[-0.01em]`}>
                                <span className="sr-only">{t('contact.email')} </span><span id="contact-email"><EmailText /></span>
                            </a>
                            <CopyButton text={CONTACT.email} label={t('card.copy_email')} target="contact-email" />
                        </p>
                        {MESSAGING.length > 0 && (
                            <p className="mt-1 flex flex-wrap items-center gap-x-5">
                                <span className="text-ink-soft">{t('social.message')}</span>
                                {MESSAGING.map(x => (
                                    <ChatLink key={x.key} chat={x} where="card" className={`${latin} inline-flex min-h-11 items-center gap-2 font-medium ${quiet}`}>
                                        <ChatMark app={x.key} size={22} />{x.label}{x.href && <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden />}
                                    </ChatLink>
                                ))}
                            </p>
                        )}
                        {/* each department's own mailbox (data/mailboxes.ts) */}
                        <details className="group mt-3 max-w-[40rem] border-y border-rule">
                            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                                {t('contact.departments')}
                                <ChevronDown size={18} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-200 group-open:rotate-180" />
                            </summary>
                            <dl className="pb-2">
                                {DEPARTMENT_MAILBOXES.map((m, i) => (
                                    <div key={m.email} className="grid grid-cols-1 items-center gap-x-4 border-t border-rule py-1 sm:grid-cols-[minmax(0,15rem)_1fr]">
                                        <dt className="pt-2 text-[0.9375rem] text-ink-soft sm:pt-0">{m.label[locale]}</dt>
                                        <dd className="flex items-center justify-between gap-2">
                                            <a id={`contact-dept-${i}`} href={`mailto:${m.email}`} className={`${latin} inline-flex min-h-11 min-w-0 items-center [overflow-wrap:anywhere] ${quiet}`}>{m.email}</a>
                                            <CopyButton text={m.email} label={`${t('card.copy_email')}: ${m.label[locale]}`} target={`contact-dept-${i}`} />
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </details>

                        <p className="mt-3"><Link href="/urgent" className="inline-flex min-h-11 items-center gap-2 font-medium text-brand underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">{t('urgent.link')}<ArrowRight size={18} strokeWidth={1.5} aria-hidden /></Link></p>
                        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                            <SectionLink path="/contact" id="enquire" className="btn inline-flex min-h-12 items-center rounded-sm bg-brand px-6 font-medium text-white hover:bg-brand-hover">{t('contact.title')}</SectionLink>
                            <SaveContact className="inline-flex min-h-12 items-center gap-2.5 rounded-sm border border-rule-strong px-5 font-medium transition-colors duration-150 hover:border-brand lg:hidden" />
                            {SOCIAL.map(x => (
                                <a key={x.label} href={x.href} target="_blank" rel="noopener" className={`inline-flex min-h-12 items-center gap-1.5 font-medium ${quiet}`}>
                                    {x.label}<ArrowUpRight size={18} strokeWidth={1.5} aria-hidden />
                                </a>
                            ))}
                        </div>

                        <div className="mt-7 grid grid-cols-1 gap-x-10 gap-y-7 border-t border-rule-strong pt-5 sm:grid-cols-2">
                            <div>
                                <h2 className="text-[1.0625rem] tracking-normal">{t('contact.office')}</h2>
                                <p id="contact-address" className="mt-1 max-w-[34ch]"><AddressText locale={locale} /></p>
                                <div className="mt-1 flex flex-wrap items-center gap-x-6">
                                    <a href={mapsHref} target="_blank" rel="noopener" className={`inline-flex min-h-11 items-center text-[0.9375rem] font-medium ${quiet}`}>{t('contact.maps')}</a>
                                    <CopyButton labelled align="left" text={address} label={t('card.copy_address')} target="contact-address" />
                                </div>
                            </div>
                            <div>
                                <h2 className="text-[1.0625rem] tracking-normal">{t('contact.hours_label')}</h2>
                                <p className="mt-1">{t('contact.hours')}</p>
                                <LocalHours className="mt-1 text-brand" />
                                <p className="mt-1 text-[0.9375rem] text-ink-soft">{t('call.holiday')}{locale === 'cn' ? '' : ' '}{t('contact.hours_note')}</p>
                            </div>
                        </div>

                        <PaymentNotice className="mt-6" />

                        {/* the address a taxi driver or courier can read */}
                        {locale !== 'th' && (
                            <div className="mt-5 border-t border-rule pt-4">
                                <h2 className="text-[1.0625rem] tracking-normal">{t('contact.taxi')}</h2>
                                <div className="mt-1 flex items-center justify-between gap-4">
                                    <p id="contact-thai" lang="th" className="max-w-[60ch] font-[family-name:var(--font-plex-thai)] leading-[1.7]"><AddressText locale="th" /></p>
                                    <CopyButton text={plainAddress('th')} label={t('card.copy_thai')} target="contact-thai" />
                                </div>
                            </div>
                        )}

                        <CallWindow topic={service?.title} className="mt-4 border-y border-rule" />
                    </div>
                </div>

                {/* a Bangkok street, said to be one: it is not the office. It stays in view while the call request is open. */}
                <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-[36%]">
                    <figure className="relative aspect-[3/2] lg:sticky lg:top-(--nav-h) lg:aspect-auto lg:h-[calc(100svh-var(--nav-h))] lg:max-h-[900px]">
                        <div className="absolute inset-0 overflow-hidden">
                            <div className="hero-photo absolute inset-0">
                                <Image src="/images/v3/bangkok-street.jpg" alt={t('contact.photo_alt')} fill priority sizes="(min-width: 1024px) 1240px, 100vw" className="object-cover object-[52%_50%] max-lg:object-[45%_85%]" />
                            </div>
                        </div>
                        <figcaption className="max-lg:hidden absolute bottom-0 right-0 bg-[rgba(10,22,16,0.78)] px-3 py-1.5 text-[0.8125rem] text-white">{t('contact.photo_caption')}</figcaption>
                        {/* for someone at a desk: their phone reads the card from the screen */}
                        <div className="absolute bottom-10 left-0 hidden w-[215px] -translate-x-10 rounded-sm bg-paper p-4 text-ink shadow-[0_24px_48px_-24px_rgba(19,32,26,0.45)] lg:block">
                            <Image src="/contact/dej-udom-qr.svg" alt={t('card.qr_alt', { phone: CONTACT.phoneDisplay[locale], email: CONTACT.email })} width={183} height={183} unoptimized />
                            <p className="mt-2 text-[0.9375rem] leading-snug">{t('card.qr')}</p>
                            <SaveContact className={`mt-1 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium ${quiet}`} />
                        </div>
                    </figure>
                </div>
            </section>

            <AttentionTo person={attention(people, to, locale)}>
            <TalkToUs headingLevel="h2" defaultDepartment={service?.department}>
                <FinderLink />
                <Link href="/careers" className="group flex min-h-14 flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-rule py-3">
                    <span>{t('contact.jobs')}</span>
                    <span className="inline-flex items-center gap-2.5 font-medium text-brand">
                        {t('contact.jobs_link')}
                        <ArrowRight size={18} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                </Link>
            </TalkToUs>
            </AttentionTo>
            <Process />
        </>
    );
}
