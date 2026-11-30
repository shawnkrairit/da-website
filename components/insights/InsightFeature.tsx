import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { liveDate, liveTitle, liveUrl, type LiveArticle } from "@/data/live-insights";
import { SERVICES } from "@/data/services";
import type { LocaleKey } from "@/data/practices";
import ArticleTitle from "./ArticleTitle";

/** The newest article: a photo, and its title on a green panel set over the photo's edge. The whole of it is one link. */
export default async function InsightFeature({ article, photo, locale }: { article: LiveArticle; photo: string; locale: LocaleKey }) {
    const t = await getTranslations('Site.insights');
    const { text, lang } = liveTitle(article, locale);
    const topic = SERVICES.find(s => s.key === article.topics[0])?.title[locale];

    return (
        <section aria-labelledby="newest" className="wrap">
            <div className="group on-dark relative grid grid-cols-1 lg:grid-cols-12">
                <div className="relative -mx-(--gut) aspect-[4/3] overflow-hidden bg-stone sm:aspect-[16/9] lg:col-span-9 lg:col-start-1 lg:row-start-1 lg:mx-0 lg:aspect-auto lg:h-[clamp(420px,58svh,620px)] lg:rounded-sm">
                    <Image src={photo} alt="" fill preload fetchPriority="high" sizes="(min-width: 1024px) 70vw, 100vw" className="photo-zoom object-cover" />
                </div>
                <div className="relative z-10 -mt-14 bg-brand p-6 text-white sm:-mt-20 sm:mr-10 sm:p-10 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:-mb-14 lg:mr-0 lg:mt-28 lg:self-end lg:p-[clamp(40px,3.6vw,64px)] xl:col-span-6 xl:col-start-7">
                    <span aria-hidden className="hero-brass absolute left-0 top-0 w-full" />
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[0.9375rem] text-on-dark-soft">
                        <time dateTime={article.date} className="tabular-nums">{liveDate(article, locale)}</time>
                        {topic && <span>{topic}</span>}
                    </p>
                    <h2 id="newest" lang={lang} className="mt-4 font-heading tracking-[-0.02em] text-[clamp(1.375rem,1.1rem+1.05vw,2.125rem)] leading-[1.22] lg:[text-wrap:pretty]">
                        <a
                            href={liveUrl(article, locale)}
                            className="decoration-1 underline-offset-[6px] after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-6 focus-visible:after:outline-gold group-hover:underline"
                        >
                            <ArticleTitle text={text} />
                        </a>
                    </h2>
                    <p aria-hidden className="mt-7 inline-flex items-center gap-2 font-medium">
                        {t('read')}
                        <ArrowUpRight size={20} strokeWidth={1.5} className="transition-[color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" />
                    </p>
                </div>
            </div>
        </section>
    );
}
