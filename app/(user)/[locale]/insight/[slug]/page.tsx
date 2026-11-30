import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Breadcrumb from "@/components/global/Breadcrumb";
import ArticleNextStep, { enquiryHref } from "@/components/insights/ArticleNextStep";
import DraftNotice from "@/components/insights/DraftNotice";
import { categoryLabel, draftBySlug, summaryFor } from "@/data/insights";
import { CONTACT, telHref } from "@/data/contact";
import { asLocale } from "@/data/services";
import { pageTitle } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, slug } = await params;
    const a = draftBySlug(slug);
    if (!a?.listed) return {};
    const t = await getTranslations({ locale, namespace: 'Site.insights' });
    // no canonical, hreflang or share text of its own: a draft must not be indexed or passed around
    const title = pageTitle(locale, `${t('draft_title')}: ${a.title}`);
    const description = t('draft_text');
    return {
        title,
        description,
        robots: { index: false, follow: false, nocache: true, noarchive: true },
        openGraph: { title, description, images: [] },
        twitter: { card: 'summary', title, description, images: [] },
    };
}

export default async function DraftPage({ params }: Props) {
    const { locale: raw, slug } = await params;
    const a = draftBySlug(slug);
    // a draft has no page in any language until it is listed (data/insights.ts)
    if (!a?.listed) notFound();
    const locale = asLocale(raw);
    const t = await getTranslations('Site');
    const summary = summaryFor(a, locale);

    return (
        <>
            <DraftNotice />
            <article className="pb-[clamp(56px,7vw,104px)] pt-[clamp(32px,4vw,56px)]">
                <div className="wrap">
                    <Breadcrumb items={[
                        { label: t('service.home'), href: '/' },
                        { label: t('nav.insights'), href: '/insight' },
                        { label: categoryLabel(a.category, locale) },
                    ]} />
                    <header className="mt-8">
                        {locale !== 'en' && <p className="mb-6 w-fit rounded-sm bg-tint px-4 py-3 text-[0.9375rem] text-ink-soft">{t('insights.english_only')}</p>}
                        <h1 className="max-w-[22ch] font-heading text-display" lang="en">{a.title}</h1>
                        {/* one standfirst: the translated summary where there is one, else the draft's own subtitle */}
                        {summary
                            ? <p className="mt-5 max-w-[56ch] text-lead leading-[1.6] text-ink-soft">{summary}</p>
                            : <p className="mt-5 max-w-[56ch] text-lead leading-[1.55] text-ink-soft" lang="en">{a.subtitle}</p>}
                    </header>
                </div>

                <div className="wrap mt-10">
                    <div className="relative aspect-[21/9] overflow-hidden rounded-sm">
                        <Image src={`/images/${a.image}.jpg`} alt="" fill preload sizes="100vw" className="object-cover" />
                    </div>
                </div>

                <div className="wrap mt-[clamp(40px,5vw,72px)] grid grid-cols-1 gap-x-6 gap-y-12 lg:grid-cols-12">
                    <div className="lg:col-span-7 lg:col-start-2">
                        {a.brief && (
                            <div className="bg-tint p-6 sm:p-8">
                                <p className="text-[0.9375rem] font-medium">{t('insights.brief')}</p>
                                <p lang="en" className="mt-3 font-heading text-[1.3125rem] leading-[1.45]">{a.brief}</p>
                            </div>
                        )}
                        <div className="mt-6"><ArticleNextStep article={a} /></div>
                        {/* the mock-up's own article HTML */}
                        <div className="prose-article mt-10" lang="en" dangerouslySetInnerHTML={{ __html: a.body }} />
                        <div className="mt-12"><ArticleNextStep article={a} withEnquiry /></div>
                    </div>

                    <aside className="lg:col-span-3 lg:col-start-10">
                        <div className="on-dark rounded-sm bg-brand p-6 text-white lg:sticky lg:top-[calc(var(--nav-h)+32px)]">
                            <p className="font-heading text-[1.375rem] leading-snug">{t('service.talk')}</p>
                            <a href={telHref} className="mt-4 flex min-h-10 items-center text-[0.9375rem] tabular-nums text-on-dark-soft underline decoration-white/30 underline-offset-4 hover:text-white">{CONTACT.phoneDisplay[locale]}</a>
                            <Link href={enquiryHref(a)} className="mt-3 inline-flex min-h-11 items-center rounded-sm bg-white px-5 text-[0.9375rem] font-medium text-brand transition-colors duration-150 hover:bg-tint">
                                {t('process.cta')}
                            </Link>
                        </div>
                    </aside>
                </div>
            </article>
        </>
    );
}
