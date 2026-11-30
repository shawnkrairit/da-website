import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Breadcrumb from "@/components/global/Breadcrumb";
import ArticleCard from "@/components/insights/ArticleCard";
import { ARTICLES, articleBySlug } from "@/data/insights";
import { CONTACT, telHref } from "@/data/contact";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
    return ARTICLES.map(a => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const a = articleBySlug(slug);
    return a ? { title: `${a.title} | Dej-Udom & Associates`, description: a.subtitle } : {};
}

export default async function ArticlePage({ params }: Props) {
    const { locale, slug } = await params;
    const a = articleBySlug(slug);
    if (!a) notFound();
    const t = await getTranslations('Site');
    const others = ARTICLES.filter(x => x.slug !== a.slug);
    const author = a.meta.find(m => m.startsWith('By '))?.replace(/^By\s+/, '');

    return (
        <>
            <article className="pb-[clamp(56px,7vw,104px)] pt-[clamp(32px,4vw,56px)]">
                <div className="wrap">
                    <Breadcrumb items={[
                        { label: t('service.home'), href: '/' },
                        { label: t('insights.all'), href: '/insight' },
                        { label: a.category },
                    ]} />
                    <header className="mt-8">
                        <h1 className="max-w-[22ch] text-display" lang="en">{a.title}</h1>
                        <p className="mt-5 max-w-[56ch] text-lead leading-[1.55] text-ink-soft" lang="en">{a.subtitle}</p>
                        <p className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-[0.9375rem] text-ink-soft">
                            {a.meta.map(m => <span key={m}>{m}</span>)}
                        </p>
                    </header>
                </div>

                <div className="wrap mt-10">
                    <div className="relative aspect-[21/9] overflow-hidden rounded-sm">
                        <Image src={`/images/${a.image}.jpg`} alt="" fill priority sizes="100vw" className="object-cover" />
                    </div>
                </div>

                <div className="wrap mt-[clamp(40px,5vw,72px)] grid grid-cols-1 gap-x-6 gap-y-12 lg:grid-cols-12">
                    <div className="lg:col-span-7 lg:col-start-2">
                        {locale !== 'en' && <p className="mb-8 rounded-sm bg-tint px-4 py-3 text-[0.9375rem] text-ink-soft">{t('insights.english_only')}</p>}
                        {a.brief && (
                            <div className="border-l-0 bg-tint p-6 sm:p-8" lang="en">
                                <p className="text-[0.9375rem] font-medium">{t('insights.brief')}</p>
                                <p className="mt-3 font-heading text-[1.3125rem] leading-[1.45]">{a.brief}</p>
                            </div>
                        )}
                        {/* the firm's own article HTML, carried over from its site */}
                        <div className="prose-article mt-10" lang="en" dangerouslySetInnerHTML={{ __html: a.body }} />
                    </div>

                    <aside className="lg:col-span-3 lg:col-start-10">
                        <div className="lg:sticky lg:top-[calc(var(--nav-h)+32px)]">
                            {author && (
                                <div className="border-t border-rule-strong pt-5">
                                    <p className="font-heading text-[1.25rem]">{author}</p>
                                    <p className="mt-1 text-[0.9375rem] text-ink-soft">{t('insights.author_role')}</p>
                                </div>
                            )}
                            <div className="on-dark mt-8 rounded-sm bg-brand p-6 text-white">
                                <p className="font-heading text-[1.375rem] leading-snug">{t('service.talk')}</p>
                                <a href={telHref} className="mt-4 flex min-h-10 items-center text-[0.9375rem] tabular-nums text-on-dark-soft underline decoration-white/30 underline-offset-4 hover:text-white">{CONTACT.phone}</a>
                                <Link href="/contact#enquire" className="mt-3 inline-flex min-h-11 items-center rounded-sm bg-white px-5 text-[0.9375rem] font-medium text-brand transition-colors duration-150 hover:bg-tint">
                                    {t('process.cta')}
                                </Link>
                            </div>
                        </div>
                    </aside>
                </div>
            </article>

            {others.length > 0 && (
                <section className="border-t border-rule py-[clamp(56px,7vw,104px)]">
                    <div className="wrap">
                        <h2 className="text-title">{t('insights.related')}</h2>
                        <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                            {others.map(o => <li key={o.slug}><ArticleCard article={o} readLabel={t('insights.read')} /></li>)}
                        </ul>
                    </div>
                </section>
            )}
        </>
    );
}
