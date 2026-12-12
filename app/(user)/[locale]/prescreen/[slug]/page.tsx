import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { prepareForPrescreen } from "@/data/checklists";
import Breadcrumb from "@/components/global/Breadcrumb";
import PrescreenFlow from "@/components/prescreen/PrescreenFlow";
import { mailboxOf } from "@/components/prescreen/recordText";
import { prescreenBySlug } from "@/data/prescreens";
import { SERVICES, asLocale, serviceBySlug } from "@/data/services";
import { CONTACT, telHref } from "@/data/contact";
import { plain } from "@/lib/plain";
import { metadataFor } from "@/lib/seo";

type Props = {
    params: Promise<{ locale: string; slug: string }>;
    searchParams: Promise<{ from?: string | string[] }>;
};

const linkCls = "whitespace-nowrap font-medium underline underline-offset-4";

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
    const { locale, slug } = await params;
    const p = prescreenBySlug(slug);
    if (!p) return {};
    const l = asLocale(locale);
    return metadataFor(locale, `/prescreen/${p.slug}`, { title: plain(`${p.title[l]} | Dej-Udom & Associates`), description: plain(p.description?.[l] ?? p.intro[l]) });
}

/** Compact on purpose: the first question has to be visible on a laptop and on a phone without scrolling. */
export default async function PrescreenPage({ params, searchParams }: Props) {
    const { locale: raw, slug } = await params;
    const p = prescreenBySlug(slug);
    if (!p) notFound();
    const locale = asLocale(raw);
    const t = await getTranslations('Site');
    // ?from= names the service page the visitor came from; anything that is not a known service is ignored
    const { from } = await searchParams;
    const service = (typeof from === 'string' && serviceBySlug(from)) || SERVICES.find(s => s.key === p.service)!;

    return (
        <section className="pb-[clamp(72px,9vw,128px)] pt-3 sm:pt-5">
            <div className="wrap">
                {/* on a phone only the service and this page, on one line */}
                <div className="max-sm:[&_li:nth-child(-n+2)]:hidden">
                    <Breadcrumb items={[
                        { label: t('service.home'), href: '/' },
                        { label: t('service.expertise'), href: '/expertise' },
                        { label: service.title[locale], href: `/expertise/${service.slug}` },
                        { label: t('prescreen.label') },
                    ]} />
                </div>
                <div className="mt-2 grid grid-cols-1 gap-x-6 sm:mt-4 lg:grid-cols-12">
                    <div className="lg:col-span-8 lg:col-start-5">
                        <h1 className="text-title">{p.title[locale]}</h1>
                        <p className="mt-2.5 max-w-[68ch] text-ink-soft">{p.intro[locale]}</p>
                        <p className="mt-1.5 text-[0.9375rem] text-ink-soft">{t('prescreen.meta_time')} · {t('prescreen.meta_docs')} · {t('prescreen.meta_advice')}</p>
                        {/* the documents for the application itself, by category */}
                        {(() => {
                            const prep = prepareForPrescreen(p.slug)
                            return prep && (
                                <p className="mt-1"><Link href={`/prepare/${prep.slug}`} className="inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">{prep.msg === 'ltr' ? t('prepare.link') : t(`prepare.${prep.msg}_title`)}<ArrowRight size={16} strokeWidth={1.5} aria-hidden /></Link></p>
                            )
                        })()}
                        {/* verified facts, each from an official source; closed so the first question stays in view */}
                        {p.facts && (
                            <details className="group mt-1">
                                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-[0.9375rem] font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current [&::-webkit-details-marker]:hidden">
                                    {t('prescreen.official')}
                                    <ChevronDown size={18} strokeWidth={1.5} aria-hidden className="transition-transform duration-200 group-open:rotate-180" />
                                </summary>
                                <ul className="mb-2 mt-1 flex flex-col gap-2 border-l-2 border-brand pl-4 text-base">
                                    {p.facts.map(f => <li key={f.en}>{f[locale]}</li>)}
                                </ul>
                                {p.source && <p className="pl-[18px] text-base">{t('prescreen.source', { source: p.source[locale] })}</p>}
                            </details>
                        )}
                    </div>
                </div>
                <div className="mt-4 sm:mt-6">
                    <noscript>
                        <p className="mb-6 rounded-sm border border-rule-strong bg-tint px-4 py-3">
                            {t.rich('prescreen.noscript', {
                                phone: CONTACT.phoneDisplay[locale],
                                email: mailboxOf(p),
                                tel: chunks => <a href={telHref} className={linkCls}>{chunks}</a>,
                                mail: chunks => <a href={`mailto:${mailboxOf(p)}`} className={linkCls}>{chunks}</a>,
                            })}
                        </p>
                    </noscript>
                    <PrescreenFlow slug={p.slug} />
                </div>
                {/* the criteria the questions check: after the form, so the first question stays in view */}
                {p.criteria && (
                    <div className="mt-8 grid grid-cols-1 gap-x-6 lg:grid-cols-12">
                        <details className="group border-y border-rule-strong lg:col-span-8 lg:col-start-5">
                            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 font-medium [&::-webkit-details-marker]:hidden">
                                {t('prescreen.criteria')}
                                <ChevronDown size={18} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-200 group-open:rotate-180" />
                            </summary>
                            <dl className="pb-5">
                                {p.criteria.map(c => (
                                    <div key={c.title.en} className="mt-4 first:mt-1">
                                        <dt className="font-medium">{c.title[locale]}</dt>
                                        {c.items.map(i => <dd key={i.en} className="mt-1.5 border-l-2 border-brand pl-4">{i[locale]}</dd>)}
                                    </div>
                                ))}
                            </dl>
                            {p.source && <p className="pb-5">{t('prescreen.source', { source: p.source[locale] })}</p>}
                        </details>
                    </div>
                )}
            </div>
        </section>
    );
}
