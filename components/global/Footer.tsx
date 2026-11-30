import { Link } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { GROUPS, SERVICES, asLocale } from "@/data/services";
import { CONTACT, telHref } from "@/data/contact";

async function Footer() {
    const [t, rawLocale] = await Promise.all([getTranslations('Site'), getLocale()]);
    const locale = asLocale(rawLocale);
    const linkCls = "inline-flex min-h-11 items-center text-[0.9375rem] text-on-dark-soft transition-colors duration-150 hover:text-white";
    const ordered = GROUPS.flatMap(g => SERVICES.filter(s => s.group === g.key));

    return (
        <footer className="on-dark bg-brand pb-28 pt-[clamp(56px,7vw,96px)] text-white lg:pb-8">
            <div className="wrap">
                <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-12">
                    <div className="md:col-span-4">
                        <Image
                            src="/dejudom-associates-logo-white.png"
                            width={230}
                            height={60}
                            alt="Dej-Udom & Associates, Attorneys at Law"
                            className="h-14 w-auto"
                        />
                        <p className="mt-6 max-w-[34ch] text-[0.9375rem] text-on-dark-soft">{CONTACT.address[locale]}</p>
                        <div className="mt-4 flex flex-col">
                            <a href={telHref} className={`${linkCls} whitespace-nowrap tabular-nums`}>{CONTACT.phone}</a>
                            <a href={`mailto:${CONTACT.email}`} className={`${linkCls} whitespace-nowrap`}>{CONTACT.email}</a>
                        </div>
                    </div>

                    <nav aria-label={t('footer.services')} className="md:col-span-5">
                        <h2 className="font-sans text-[0.9375rem] font-medium tracking-normal text-white">{t('footer.services')}</h2>
                        <ul className="mt-3 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                            {ordered.map(s => (
                                <li key={s.key}><Link href={`/expertise/${s.slug}`} className={linkCls}>{s.title[locale]}</Link></li>
                            ))}
                        </ul>
                    </nav>

                    <nav aria-label={t('footer.firm')} className="md:col-span-3">
                        <h2 className="font-sans text-[0.9375rem] font-medium tracking-normal text-white">{t('footer.firm')}</h2>
                        <ul className="mt-3">
                            <li><Link href="/about" className={linkCls}>{t('nav.about')}</Link></li>
                            <li><Link href="/insight" className={linkCls}>{t('nav.insights')}</Link></li>
                            <li><Link href="/careers" className={linkCls}>{t('nav.careers')}</Link></li>
                            <li><Link href="/contact" className={linkCls}>{t('nav.contact')}</Link></li>
                        </ul>
                    </nav>
                </div>

                <p className="mt-[clamp(40px,6vw,72px)] border-t border-rule-on-dark pt-5 text-[0.8125rem] text-on-dark-soft">
                    © {new Date().getFullYear()} Dej-Udom &amp; Associates
                </p>
            </div>
        </footer>
    );
}

export default Footer;
