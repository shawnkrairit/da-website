import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Phone } from "lucide-react";
import { Link } from "@/i18n/navigation";
import Breadcrumb from "@/components/global/Breadcrumb";
import TalkToUs from "@/components/homepage/TalkToUs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SERVICES, asLocale, serviceBySlug } from "@/data/services";
import { CONTACT, telHref } from "@/data/contact";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
    return SERVICES.map(s => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, slug } = await params;
    const s = serviceBySlug(slug);
    if (!s) return {};
    const l = asLocale(locale);
    return { title: `${s.title[l]} | Dej-Udom & Associates`, description: s.summary[l] };
}

export default async function ServicePage({ params }: Props) {
    const { locale: raw, slug } = await params;
    const s = serviceBySlug(slug);
    if (!s) notFound();
    const locale = asLocale(raw);
    const t = await getTranslations('Site');
    const d = s.detail[locale];
    const related = SERVICES.filter(x => x.group === s.group && x.key !== s.key);

    const toc = [
        { id: 'overview', label: t('service.overview') },
        ...(d.services.length || d.sections ? [{ id: 'handles', label: t('service.handles') }] : []),
        ...(d.faqs.length ? [{ id: 'faqs', label: t('service.faqs') }] : []),
        { id: 'enquire', label: t('service.enquire') },
    ];

    return (
        <>
            {/* header */}
            <section className="pb-[clamp(40px,5vw,72px)] pt-[clamp(32px,4vw,56px)]">
                <div className="wrap">
                    <Breadcrumb items={[
                        { label: t('service.home'), href: '/' },
                        { label: t('service.expertise'), href: '/expertise' },
                        { label: s.title[locale] },
                    ]} />
                    <div className="mt-8 grid grid-cols-1 items-end gap-x-6 gap-y-8 lg:grid-cols-12">
                        <div className="lg:col-span-7">
                            <h1 className="text-display">{s.title[locale]}</h1>
                            <p className="mt-5 max-w-[48ch] text-lead leading-[1.55] text-ink-soft">{s.summary[locale]}</p>
                            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                                <a href="#enquire" className="inline-flex min-h-12 items-center rounded-sm bg-brand px-6 font-medium text-white transition-[background-color,scale] duration-150 hover:bg-brand-hover active:scale-[0.97]">
                                    {t('service.discuss')}
                                </a>
                                <a href={telHref} className="inline-flex min-h-11 items-center gap-2 font-medium tabular-nums underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                                    <Phone size={16} strokeWidth={1.75} aria-hidden />{CONTACT.phone}
                                </a>
                            </div>
                        </div>
                        <div className="relative aspect-[4/3] overflow-hidden rounded-sm lg:col-span-5">
                            <Image src={`/images/${s.image}.jpg`} alt="" fill priority sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
                        </div>
                    </div>
                </div>
            </section>

            {/* body with a sticky in-page index */}
            <div className="border-t border-rule">
                <div className="wrap grid grid-cols-1 gap-x-6 lg:grid-cols-12">
                    <aside className="hidden lg:col-span-3 lg:block">
                        <div className="sticky top-[calc(var(--nav-h)+32px)] py-12">
                            <p className="text-[0.8125rem] font-semibold">{t('service.on_this_page')}</p>
                            <ul className="mt-3 border-l border-rule">
                                {toc.map(i => (
                                    <li key={i.id}>
                                        <a href={`#${i.id}`} className="-ml-px flex min-h-10 items-center border-l border-transparent pl-4 text-[0.9375rem] text-ink-soft transition-colors duration-150 hover:border-brand hover:text-ink">{i.label}</a>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-10 rounded-sm bg-tint p-5">
                                <p className="font-heading text-[1.25rem]">{t('service.talk')}</p>
                                <a href={telHref} className="mt-3 flex min-h-10 items-center text-[0.9375rem] tabular-nums underline decoration-rule-strong underline-offset-4 hover:decoration-current">{CONTACT.phone}</a>
                                <a href={`mailto:${CONTACT.email}`} className="flex min-h-10 items-center break-all text-[0.9375rem] underline decoration-rule-strong underline-offset-4 hover:decoration-current">{CONTACT.email}</a>
                            </div>
                        </div>
                    </aside>

                    <div className="py-[clamp(48px,6vw,88px)] lg:col-span-8 lg:col-start-5">
                        <section id="overview" className="scroll-mt-[calc(var(--nav-h)+24px)]">
                            <h2 className="text-title">{t('service.overview')}</h2>
                            <p className="mt-5 max-w-[68ch] text-lead leading-[1.75]">{d.overview}</p>
                        </section>

                        {(d.services.length > 0 || d.sections) && (
                            <section id="handles" className="mt-16 scroll-mt-[calc(var(--nav-h)+24px)]">
                                <h2 className="text-title">{t('service.handles')}</h2>
                                {d.services.length > 0 && (
                                    <ul className="mt-6 grid grid-cols-1 gap-x-10 border-t border-rule-strong sm:grid-cols-2">
                                        {d.services.map(x => (
                                            <li key={x.name} className="border-b border-rule pb-6 pt-5">
                                                <h3 className="text-h3">{x.name}</h3>
                                                <p className="mt-2 text-base leading-[1.6] text-ink-soft">{x.detail}</p>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                {d.sections?.map(sec => (
                                    <div key={sec.title} className="mt-8 border-t border-rule-strong pt-6">
                                        <h3 className="text-h3">{sec.title}</h3>
                                        {sec.paragraphs.map(p => <p key={p} className="mt-3 max-w-[68ch] text-ink-soft">{p}</p>)}
                                        {sec.handles && <p className="mt-4 max-w-[68ch] rounded-sm bg-tint px-5 py-4 text-[0.9375rem]">{sec.handles}</p>}
                                    </div>
                                ))}
                            </section>
                        )}

                        {d.faqs.length > 0 && (
                            <section id="faqs" className="mt-16 scroll-mt-[calc(var(--nav-h)+24px)]">
                                <h2 className="text-title">{t('service.faqs')}</h2>
                                <Accordion type="multiple" className="mt-6 border-t border-rule-strong">
                                    {d.faqs.map((f, i) => (
                                        <AccordionItem key={f.q} value={`q${i}`} className="border-rule">
                                            <AccordionTrigger className="cursor-pointer py-5 text-left font-heading text-[1.25rem] font-normal leading-snug hover:no-underline">{f.q}</AccordionTrigger>
                                            <AccordionContent className="max-w-[68ch] pb-6 text-[1.0625rem] leading-[1.65] text-ink-soft">{f.a}</AccordionContent>
                                        </AccordionItem>
                                    ))}
                                </Accordion>
                            </section>
                        )}

                        {related.length > 0 && (
                            <section className="mt-16">
                                <h2 className="text-title">{t('service.related')}</h2>
                                <ul className="mt-5 border-t border-rule-strong">
                                    {related.map(r => (
                                        <li key={r.key}>
                                            <Link href={`/expertise/${r.slug}`} className="group flex min-h-16 items-center justify-between gap-4 border-b border-rule py-3">
                                                <span>
                                                    <span className="block font-heading text-[1.3125rem]">{r.title[locale]}</span>
                                                    <span className="mt-1 block text-[0.9375rem] text-ink-soft">{r.summary[locale]}</span>
                                                </span>
                                                <ArrowRight size={18} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </div>
                </div>
            </div>

            <TalkToUs title={t('service.enquire')} lead={t('service.enquire_lead')} defaultDepartment={s.department} />
        </>
    );
}
