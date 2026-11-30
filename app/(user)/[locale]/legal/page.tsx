import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import ConnectBand from "@/components/global/ConnectBand";
import PolicyHero from "@/components/policy/PolicyHero";
import s from "@/components/policy/policy.module.css";
import { CONTACT, telHref } from "@/data/contact";
import { POLICIES, type PolicySlug } from "@/data/policies";
import { asLocale } from "@/data/services";
import { Link } from "@/i18n/navigation";
import { plain } from "@/lib/plain";
import { metadataFor, pageTitle } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

const POLICY_SLUGS: PolicySlug[] = ['privacy-policy', 'terms-of-use'];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Site.legal' });
    return metadataFor(locale, '/legal', { title: pageTitle(locale, t('title')), description: plain(t('lead')) });
}

/** Payment check first, then the website disclaimer and independence statement, then the two policies. */
export default async function LegalPage() {
    const [t, rawLocale] = await Promise.all([getTranslations('Site'), getLocale()]);
    const locale = asLocale(rawLocale);

    return (
        <>
            <PolicyHero current="/legal" title={t('legal.title')}>
                <p>{t('legal.lead')}</p>
            </PolicyHero>

            {/* the firm's payment rule; the number is the same one shown everywhere else */}
            <section aria-labelledby="payments" className="bg-tint">
                <div className={`wrap section-pad ${s.page}`}>
                    <h2 id="payments" className="text-h2">{t('legal.s5_t')}</h2>
                    {t.rich('legal.s5_d', {
                        phone: CONTACT.phoneDisplay[locale],
                        rule: chunks => <p className="mt-4 max-w-[60ch] text-[clamp(1.1875rem,1.05rem+0.7vw,1.625rem)] leading-[1.5]">{chunks}</p>,
                        tel: chunks => <p className="mt-[clamp(20px,2.4vw,48px)]"><a href={telHref} className={s.phone}>{chunks}</a></p>,
                    })}
                    <span aria-hidden className={`mt-[clamp(8px,1vw,20px)] ${s.rule} ${s.ruleStrong}`} />
                </div>
            </section>

            <div className={`wrap pb-[clamp(16px,2vw,32px)] pt-[clamp(56px,7vw,112px)] ${s.page}`}>
                {([1, 2, 3, 4] as const).map(n => (
                    <section key={n} aria-labelledby={`notice-${n}`} className={s.notice}>
                        <span aria-hidden className={s.rule} />
                        <div className="grid grid-cols-1 gap-x-6 gap-y-3 pb-[clamp(40px,5vw,80px)] pt-[clamp(20px,2vw,28px)] lg:grid-cols-12">
                            <h2 id={`notice-${n}`} className="text-[clamp(1.5rem,1.3rem+0.9vw,2.125rem)] leading-[1.2] lg:col-span-5">{t(`legal.s${n}_t`)}</h2>
                            <p className="max-w-[60ch] text-[clamp(1.0625rem,1rem+0.35vw,1.25rem)] leading-[1.7] lg:col-span-7">{t(`legal.s${n}_d`)}</p>
                        </div>
                    </section>
                ))}
            </div>

            <div className={`wrap pb-[clamp(56px,7vw,112px)] ${s.noPrint}`}>
                <ul className="border-t border-rule-strong">
                    {POLICY_SLUGS.map(slug => (
                        <li key={slug} className="border-b border-rule-strong">
                            <Link href={`/${slug}`} className="group flex min-h-20 items-center justify-between gap-6 py-[clamp(16px,2vw,32px)]">
                                <span className="text-[clamp(1.75rem,1rem+3vw,3.5rem)] leading-[1.2] tracking-[-0.02em] transition-transform duration-300 group-hover:translate-x-2">{POLICIES[slug][locale].title}</span>
                                <ArrowRight size={32} strokeWidth={1.25} aria-hidden className="shrink-0 text-ink-soft transition-[color,transform] duration-300 group-hover:translate-x-1 group-hover:text-gold" />
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>

            <div className={s.noPrint}><ConnectBand /></div>
        </>
    );
}
