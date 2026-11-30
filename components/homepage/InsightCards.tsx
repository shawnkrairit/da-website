import { ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import ArticleTitle from "@/components/insights/ArticleTitle";
import { photosFor } from "@/components/insights/photos";
import LibraryLink from "@/components/library/LibraryLink";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { LIVE_ARTICLES, liveDate, liveTitle, liveUrl, type LiveArticle } from "@/data/live-insights";
import { GROUPS, SERVICES, asLocale } from "@/data/services";
import { CONTACT_PHOTO } from "./BandAndContact";

/** The newest article, then the newest two on other topics that are not one more note on a Cabinet meeting. */
function pick(): [LiveArticle, LiveArticle[]] {
    const [lead, ...rest] = LIVE_ARTICLES;
    const topics = new Set([lead.topics[0]]);
    const others = rest.filter(a => {
        if (/^What the |\bCabinet\b/.test(a.title) || topics.has(a.topics[0])) return false;
        topics.add(a.topics[0]);
        return true;
    });
    return [lead, others.slice(0, 2)];
}

/** One photograph with its article, and two titles beside it. Each opens on the firm's live site. */
async function InsightCards() {
    const [t, rawLocale] = await Promise.all([getTranslations('Site'), getLocale()]);
    const locale = asLocale(rawLocale);
    const [lead, others] = pick();
    // the page ends on the city at dusk, so no second skyline right above it
    const [photo] = photosFor([lead], [...GROUPS.map(g => g.image), CONTACT_PHOTO, '/images/v3/city-dusk-wide.jpg']);

    const head = (a: LiveArticle, english: boolean) => {
        const topic = SERVICES.find(s => s.key === a.topics[0])?.title[locale];
        return (
            <p className="flex flex-wrap gap-x-3 text-[0.9375rem] leading-[1.6] text-ink-soft">
                <time dateTime={a.date} className="tabular-nums">{liveDate(a, locale)}</time>
                {topic && <span>{topic}</span>}
                {english && <span>{t('v3.insight_lang')}</span>}
            </p>
        );
    };
    const arrow = (
        <ArrowUpRight size={24} strokeWidth={1.25} aria-hidden className="shrink-0 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" />
    );
    const clamp = "line-clamp-3 sm:line-clamp-2 [text-wrap:pretty] decoration-1 underline-offset-[5px] group-hover:underline";
    const first = liveTitle(lead, locale);

    return (
        <section className="section-pad">
            <div className="wrap">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <h2 className="text-h2">{t('v3.insights_title')}</h2>
                    <div className="flex flex-wrap gap-x-7">
                        <Link href="/insight" className="inline-flex min-h-11 items-center font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                            {t('insights.all')}
                        </Link>
                        <LibraryLink className="inline-flex min-h-11 items-center gap-1.5 font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current" />
                    </div>
                </div>
                <div className="mt-[clamp(28px,3.5vw,48px)] grid grid-cols-1 gap-x-[clamp(32px,4vw,72px)] gap-y-10 lg:grid-cols-12">
                    <Reveal className="lg:col-span-7">
                        <a href={liveUrl(lead, locale)} className="group block">
                            <div className="relative aspect-[3/2] overflow-hidden rounded-sm bg-stone lg:aspect-[16/10]">
                                <Image src={photo} alt="" fill sizes="(min-width: 1024px) 56vw, 100vw" className="photo-zoom object-cover" />
                            </div>
                            <div className="mt-5 flex items-start justify-between gap-6">
                                <div className="min-w-0">
                                    {head(lead, !!first.lang)}
                                    <h3 lang={first.lang} className={`mt-1.5 text-[clamp(1.5rem,1.1rem+1.2vw,2.25rem)] font-normal leading-[1.2] tracking-[-0.018em] ${clamp}`}>
                                        <ArticleTitle text={first.text} />
                                    </h3>
                                </div>
                                {arrow}
                            </div>
                        </a>
                    </Reveal>
                    {/* as tall as the first article, so both columns end on the same line */}
                    <Stagger as="ul" className="flex flex-col border-t border-rule-strong lg:col-span-5">
                        {others.map(a => {
                            const { text, lang } = liveTitle(a, locale);
                            return (
                                <RevealItem as="li" key={a.slug} className="flex flex-1 border-b border-rule-strong">
                                    <a href={liveUrl(a, locale)} className="group flex w-full flex-col justify-between gap-8 py-6 lg:py-8">
                                        <span className="block">
                                            {head(a, !!lang)}
                                            <h3 lang={lang} className={`mt-2 text-[clamp(1.375rem,1.05rem+1vw,2rem)] font-normal leading-[1.22] tracking-[-0.015em] lg:line-clamp-3 ${clamp}`}>
                                                <ArticleTitle text={text} />
                                            </h3>
                                        </span>
                                        <span className="self-end">{arrow}</span>
                                    </a>
                                </RevealItem>
                            );
                        })}
                    </Stagger>
                </div>
            </div>
        </section>
    );
}

export default InsightCards;
