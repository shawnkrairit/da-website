import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import Breadcrumb from "@/components/global/Breadcrumb";
import TalkToUs from "@/components/homepage/TalkToUs";
import { GROUPS, asLocale, servicesInGroup } from "@/data/services";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Site.expertise' });
    return { title: `${t('title')} | Dej-Udom & Associates`, description: t('lead') };
}

export default async function ExpertisePage({ params }: Props) {
    const { locale: raw } = await params;
    const locale = asLocale(raw);
    const t = await getTranslations('Site');

    return (
        <>
            <section className="pb-[clamp(40px,5vw,72px)] pt-[clamp(32px,4vw,56px)]">
                <div className="wrap">
                    <Breadcrumb items={[{ label: t('service.home'), href: '/' }, { label: t('expertise.title') }]} />
                    <h1 className="mt-8 text-display">{t('expertise.title')}</h1>
                    <p className="mt-5 max-w-[52ch] text-lead text-ink-soft">{t('expertise.lead')}</p>
                    <nav aria-label={t('service.on_this_page')} className="mt-8 flex flex-wrap gap-2">
                        {GROUPS.map(g => (
                            <a key={g.key} href={`#${g.key}`} className="inline-flex min-h-11 items-center rounded-sm border border-rule-strong px-4 text-[0.9375rem] font-medium transition-colors duration-150 hover:border-brand">
                                {g.title[locale]}
                            </a>
                        ))}
                    </nav>
                </div>
            </section>

            {GROUPS.map((g, gi) => (
                <section key={g.key} id={g.key} className={`scroll-mt-(--nav-h) py-[clamp(56px,7vw,104px)] ${gi % 2 === 0 ? 'bg-tint' : ''}`}>
                    <div className="wrap grid grid-cols-1 gap-x-6 gap-y-8 lg:grid-cols-12">
                        <div className="lg:col-span-4">
                            <h2 className="text-h2">{g.title[locale]}</h2>
                            <p className="mt-3 max-w-[34ch] text-ink-soft">{g.summary[locale]}</p>
                        </div>
                        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8">
                            {servicesInGroup(g.key).map(s => (
                                <li key={s.key}>
                                    <Link href={`/expertise/${s.slug}`} className="group flex h-full flex-col overflow-hidden rounded-sm border border-rule bg-paper transition-colors duration-200 hover:border-brand">
                                        <div className="relative aspect-[16/9] overflow-hidden">
                                            <Image src={`/images/${s.image}.jpg`} alt="" fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
                                        </div>
                                        <div className="flex flex-1 flex-col p-6">
                                            <h3 className="text-h3">{s.title[locale]}</h3>
                                            <p className="mt-2 flex-1 text-base leading-[1.6] text-ink-soft">{s.summary[locale]}</p>
                                            <span className="mt-5 inline-flex items-center gap-1.5 text-[0.9375rem] font-medium">
                                                {t('explore.view')}
                                                <ArrowRight size={16} strokeWidth={1.75} aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5" />
                                            </span>
                                        </div>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            ))}

            <TalkToUs />
        </>
    );
}
