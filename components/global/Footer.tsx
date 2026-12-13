import { Link } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import AddressText from "@/components/contact/AddressText";
import SaveContact from "@/components/contact/SaveContact";
import ChatLink from "@/components/global/ChatLink";
import ChatMark from "@/components/global/ChatMark";
import LibraryLink from "@/components/library/LibraryLink";
import { GROUPS, SERVICES, asLocale } from "@/data/services";
import { CONTACT, telHref, MESSAGING, SOCIAL } from "@/data/contact";

/** Lines marked data-reach are hidden by globals.css on pages whose closing band already shows them (data-connect). */
async function Footer() {
    const [t, rawLocale] = await Promise.all([getTranslations('Site'), getLocale()]);
    const locale = asLocale(rawLocale);
    const linkCls = "inline-flex min-h-11 items-center text-[0.9375rem] leading-[1.35] [text-wrap:balance] text-on-dark-soft transition-colors duration-150 hover:text-white";
    const headCls = "font-sans text-[0.9375rem] font-medium tracking-normal text-white";
    const descriptor = [locale === 'cn' && CONTACT.firmNameZh, CONTACT.descriptor[locale]].filter(Boolean).join(' · ');
    // Thai counts years in the Buddhist era; a string, so no thousands separator
    const year = String(new Date().getFullYear() + (locale === 'th' ? 543 : 0));
    const ordered = GROUPS.flatMap(g => SERVICES.filter(s => s.group === g.key));

    return (
        <footer className="on-dark bg-brand pb-22 pt-[clamp(40px,7vw,96px)] text-white lg:pb-6">
            <div className="wrap">
                <div className="grid grid-cols-1 gap-x-8 gap-y-7 md:grid-cols-12 md:gap-y-12">
                    <div className="md:col-span-4">
                        {/* the artwork has 1.6% of empty space on its left: pulled out so the letters stand on the page margin */}
                        <Image
                            src="/dejudom-associates-logo-white.png"
                            width={276}
                            height={56}
                            alt={t('footer.logo_alt')}
                            className="-ml-[4.4px] h-auto w-full max-w-[276px] object-contain object-left"
                        />
                        {/* on /cn the logo is in English only: say what the firm is (and its Chinese name, once there is one) */}
                        {descriptor && <p className="mt-4 text-[0.9375rem] text-white">{descriptor}</p>}
                        <p className={`${descriptor ? 'mt-3' : 'mt-5'} max-w-[36ch] text-[0.9375rem] text-on-dark-soft [overflow-wrap:anywhere] [text-wrap:balance] [:lang(zh-Hans)_&]:break-keep`}><AddressText locale={locale} /></p>
                        <div className="mt-3 flex flex-wrap gap-x-6 md:mt-4 md:flex-col">
                            <a data-reach href={telHref} className={`${linkCls} whitespace-nowrap tabular-nums`}>{CONTACT.phoneDisplay[locale]}</a>
                            <Link href="/urgent" className={linkCls}>{t('urgent.title')}</Link>
                            <a data-reach href={`mailto:${CONTACT.email}`} className={`${linkCls} whitespace-nowrap`}>{CONTACT.email}</a>
                            {MESSAGING.length > 0 && (
                                <span data-reach className="contents md:flex md:flex-wrap md:gap-x-5">
                                    {MESSAGING.map(x => (
                                        <ChatLink key={x.key} chat={x} where="footer" className={`${linkCls} gap-1.5`}>
                                            <ChatMark app={x.key} size={17} tone="current" />{x.label}{x.href && <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden />}
                                        </ChatLink>
                                    ))}
                                </span>
                            )}
                            <span data-reach className="contents md:flex md:flex-wrap md:gap-x-5">
                                {SOCIAL.map(x => <a key={x.label} href={x.href} target="_blank" rel="noopener" className={`${linkCls} gap-1.5`}>{x.label}<ArrowUpRight size={15} strokeWidth={1.75} aria-hidden /></a>)}
                            </span>
                            <span data-reach-card className="flex"><SaveContact withIcon={false} className={linkCls} /></span>
                        </div>
                    </div>

                    <nav aria-label={t('footer.services')} className="md:col-span-5">
                        <h2 className={headCls}>{t('footer.services')}</h2>
                        <ul className="mt-1.5 grid grid-cols-2 gap-x-6 md:mt-3 md:gap-x-8">
                            {ordered.map(s => (
                                <li key={s.key}><Link href={`/expertise/${s.slug}`} className={linkCls}>{s.title[locale]}</Link></li>
                            ))}
                        </ul>
                    </nav>

                    <nav aria-label={t('footer.firm')} className="md:col-span-3">
                        <h2 className={headCls}>{t('footer.firm')}</h2>
                        <ul className="mt-1.5 grid grid-cols-2 gap-x-6 md:mt-3 md:grid-cols-1">
                            <li><Link href="/about" className={linkCls}>{t('nav.about')}</Link></li>
                            <li><Link href="/about/founder" className={linkCls}>{t('nav.founder')}</Link></li>
                            <li><Link href="/about/people" className={linkCls}>{t('nav.people')}</Link></li>
                            <li><Link href="/insight" className={linkCls}>{t('nav.insights')}</Link></li>
                            <li><LibraryLink label={t('library.link')} size={15} className={`${linkCls} gap-1.5`} /></li>
                            <li><Link href="/careers" className={linkCls}>{t('nav.careers')}</Link></li>
                            <li><Link href="/contact" className={linkCls}>{t('nav.contact')}</Link></li>
                        </ul>
                    </nav>
                </div>

                {/* legal: the independence statement has a line of its own, then copyright and links, so no language has to squeeze */}
                <div className="mt-[clamp(28px,5vw,64px)] border-t border-rule-on-dark pt-5 text-[0.8125rem] leading-[1.6] text-on-dark-soft">
                    <p className="[text-wrap:pretty]">{t('legal.footer_note')}</p>
                    <p className="mt-1 [text-wrap:pretty]"><Link href="/legal#payments" className="underline decoration-white/30 underline-offset-4 hover:text-white">{t('pay.short')}</Link></p>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-x-8">
                        <p className="max-md:order-last max-md:py-2">{t('footer.copyright', { year })}</p>
                        {/* on a phone the three Thai links do not fit one row: two columns, as in the lists above */}
                        <nav aria-label={t('legal.title')} className={locale === 'th' ? 'flex gap-x-5 max-md:grid max-md:w-full max-md:grid-cols-2 max-md:gap-x-6' : 'flex flex-wrap gap-x-5'}>
                            {([['/legal', 'legal.title'], ['/privacy-policy', 'nav.privacy'], ['/terms-of-use', 'nav.terms']] as const).map(([href, key]) => (
                                <Link key={href} href={href} className="inline-flex min-h-11 items-center whitespace-nowrap underline decoration-white/30 underline-offset-4 hover:text-white">{t(key)}</Link>
                            ))}
                        </nav>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
