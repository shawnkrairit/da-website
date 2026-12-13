import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Link } from "@/i18n/navigation";
import TalkToUs from "@/components/homepage/TalkToUs";
import Handles from "@/components/service/Handles";
import Moment from "@/components/service/Moment";
import OpenFromAddress from "@/components/service/OpenFromAddress";
import Opening from "@/components/service/Opening";
import SectionBar from "@/components/service/SectionBar";
import Title from "@/components/service/Title";
import { keepNames } from "@/components/service/keep";
import css from "@/components/service/service.module.css";
import { FAQ_LINKS, SERVICES, asLocale, serviceBySlug } from "@/data/services";
import { TRUST } from "@/data/trust";
import { SITE_URL, metadataFor, pageUrl } from "@/lib/seo";
import LdJson from "@/components/global/LdJson";
import { prescreensForService } from "@/data/prescreens";
import { prepareForPrescreen } from "@/data/checklists";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, slug } = await params;
    const s = serviceBySlug(slug);
    if (!s) return {};
    const l = asLocale(locale);
    return metadataFor(locale, `/expertise/${s.slug}`, { title: `${s.title[l]} | Dej-Udom & Associates`, description: s.summary[l] });
}

/**
 * A service page: its photograph, what the firm handles as a large ruled list, the prescreen as a green band,
 * the questions, the firm's own words over a second photograph, the neighbouring services, the enquiry form.
 */
export default async function ServicePage({ params }: Props) {
    const { locale: raw, slug } = await params;
    const s = serviceBySlug(slug);
    if (!s) notFound();
    const locale = asLocale(raw);
    const t = await getTranslations('Site');
    const d = s.detail[locale];
    const handles = [
        ...d.services.map(x => ({ name: x.name, text: [x.detail] })),
        ...(d.sections ?? []).map(x => ({ name: x.title, text: [...x.paragraphs, ...(x.handles ? [x.handles] : [])] })),
    ];
    const related = SERVICES.filter(x => x.group === s.group && x.key !== s.key);
    // most visitors to the immigration page come for a work permit, so that form is offered first
    const prescreens = prescreensForService(s.key).toSorted((a, b) => Number(b.key === 'work-permit') - Number(a.key === 'work-permit'));
    const prescreenHref = (p: (typeof prescreens)[number]) => `/prescreen/${p.slug}${p.service === s.key ? '' : `?from=${s.slug}`}`;
    const matters = TRUST[s.key]?.matters ?? [];

    const toc = [
        ...(handles.length ? [{ id: 'handles', label: t('service.handles') }] : []),
        ...(prescreens.length ? [{ id: 'prescreen', label: t('prescreen.cta_title') }] : []),
        ...(d.faqs.length ? [{ id: 'faqs', label: t('service.faqs') }] : []),
        { id: 'overview', label: t('service.overview') },
        { id: 'enquire', label: t('service.enquire') },
    ];

    const generalInformation = (
        <p className={css.general}>
            <span>{t('service.general_info')}</span> <Link href="/legal" className={css.generalLink}>{t('legal.title')}</Link>
        </p>
    );

    // what the page says, for search engines and AI assistants: the service, and the questions answered on it
    const url = pageUrl(raw, `/expertise/${s.slug}`);
    const serviceLd = {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: s.title[locale],
        description: s.summary[locale],
        url,
        serviceType: s.title.en,
        areaServed: { '@type': 'Country', name: 'Thailand' },
        provider: { '@type': 'LegalService', '@id': `${SITE_URL}/#firm`, name: 'Dej-Udom & Associates' },
        ...(handles.length > 0 && {
            hasOfferCatalog: { '@type': 'OfferCatalog', name: t('service.handles'), itemListElement: handles.map(h => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: h.name } })) },
        }),
    };
    const faqLd = d.faqs.length > 0 && {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        url,
        mainEntity: d.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    };

    return (
        <div className={css.page}>
            <LdJson data={serviceLd} />
            {faqLd && <LdJson data={faqLd} />}
            <OpenFromAddress />
            <Opening service={s} locale={locale} prescreens={prescreens} hrefOf={prescreenHref} />
            <SectionBar label={t('service.on_this_page')} items={toc} />

            {handles.length > 0 && (
                <section id="handles" className={css.section}>
                    <div className="wrap">
                        <h2 className="section-rule text-h2">{t('service.handles')}</h2>
                        <Handles rows={handles} />
                        {d.faqs.length === 0 && generalInformation}
                    </div>
                </section>
            )}

            {/* a fixed first step the client can start online: prescreen, then the firm emails the fee */}
            {prescreens.length > 0 && (
                <section id="prescreen" className={`on-dark ${css.section} ${css.band}`}>
                    <div className="wrap">
                        <div className={css.bandHead}>
                            <h2 className="section-rule text-h2">{t('prescreen.cta_title')}</h2>
                            <p className={css.bandLead}>{t('prescreen.cta_lead')}</p>
                        </div>
                        <ul className={css.forms}>
                            {prescreens.map(ps => (
                                <li key={ps.key}>
                                    <Link href={prescreenHref(ps)} className={css.form}>
                                        <span className={css.formName}>{keepNames(ps.short[locale])}</span>
                                        <span className={css.formMeta}>
                                            <span>{t('prescreen.meta_time')}</span>
                                            <span>{t('prescreen.meta_docs')}</span>
                                        </span>
                                        <span className={css.formGo}>
                                            <span className="max-sm:sr-only">{t('prescreen.cta_start')}</span>
                                            <ArrowRight size={22} strokeWidth={1.5} aria-hidden />
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        {prescreens.map(ps => prepareForPrescreen(ps.slug)).filter(p => p !== undefined).map(p => (
                            <p key={p.slug} className={css.prepare}><Link href={`/prepare/${p.slug}`}>{p.msg === 'ltr' ? t('prepare.link') : t(`prepare.${p.msg}_title`)}<ArrowRight size={18} strokeWidth={1.5} aria-hidden /></Link></p>
                        ))}
                    </div>
                </section>
            )}

            {d.faqs.length > 0 && (
                <section id="faqs" className={`${css.section} ${css.questions}`}>
                    <div className={`wrap ${css.split}`}>
                        <h2 className={`section-rule text-h2 ${css.splitHead}`}>{t('service.faqs')}</h2>
                        <div>
                            <ul className={css.answers}>
                                {d.faqs.map((f, i) => (
                                    <li key={f.q}>
                                        <details id={`faq-${i}`} className={`group ${css.answer}`}>
                                            <summary className={css.question}>
                                                <h3>{keepNames(f.q)}</h3>
                                                <ChevronDown size={22} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-200 group-open:rotate-180" />
                                            </summary>
                                            <div className={css.reply}>
                                                <p>{keepNames(f.a)}</p>
                                                {FAQ_LINKS[s.key]?.[i] && (
                                                    <Link href={FAQ_LINKS[s.key][i]} className="mt-1 flex min-h-11 w-fit items-center gap-2 font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                                                        {t('insights.read')}<ArrowRight size={16} strokeWidth={1.5} aria-hidden />
                                                    </Link>
                                                )}
                                            </div>
                                        </details>
                                    </li>
                                ))}
                            </ul>
                            {generalInformation}
                        </div>
                    </div>
                </section>
            )}

            <Moment service={s} locale={locale} />

            {matters.length > 0 && (
                <section className={css.section}>
                    <div className="wrap">
                        <h2 className="section-rule text-h2">{t('service.matters')}</h2>
                        <Handles rows={matters.map(m => ({ name: m.client[locale], text: [m.work[locale]] }))} />
                    </div>
                </section>
            )}

            {related.length > 0 && (
                <section className={css.section}>
                    <div className="wrap">
                        <h2 className="section-rule text-h2">{t('service.related')}</h2>
                        <ul className={css.related}>
                            {related.map(r => (
                                <li key={r.key}>
                                    <Link href={`/expertise/${r.slug}`} className={css.relatedRow}>
                                        <span className={css.relatedText}>
                                            <span className={css.relatedName}><Title service={r} locale={locale} /></span>
                                            <span className={css.relatedLine}>{r.line[locale]}</span>
                                        </span>
                                        <span aria-hidden className={css.relatedPhoto}>
                                            <Image src={`/images/${r.image}.jpg`} alt="" fill sizes={r.panorama ? "(min-width: 1024px) 640px, 240px" : "(min-width: 1024px) 320px, 120px"} className="object-cover" style={{ objectPosition: r.focus }} />
                                        </span>
                                        <ArrowRight size={24} strokeWidth={1.5} aria-hidden className={css.relatedArrow} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            <TalkToUs title={t('service.enquire')} lead={t('service.enquire_lead')} defaultDepartment={s.department} />
        </div>
    );
}
