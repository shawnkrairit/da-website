import { ArrowRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { ViewTransition } from "react";
import { Link } from "@/i18n/navigation";
import ArticleTitle from "@/components/insights/ArticleTitle";
import LibraryLink from "@/components/library/LibraryLink";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { getContent, leadArticle } from "@/lib/content";
import { keepNames } from "@/components/service/keep";
import { articleDate, articlePath, articlePhoto, photoName, wordsLang, type Article } from "@/data/articles";
import { GROUPS, SERVICES, asLocale } from "@/data/services";
import { CONTACT_PHOTO } from "./BandAndContact";
import { HERO_PHOTO } from "./HeroSection";
import { ONLINE_PHOTO } from "./StartOnline";

/** The home page's other photographs. A photo shows once on a page: an article whose photo is one of these is set in words alone. */
const ON_THIS_PAGE = new Set([HERO_PHOTO, ...GROUPS.map(g => g.image), ONLINE_PHOTO, CONTACT_PHOTO]);

/** The article chosen in the back office (or else the newest), then the newest two on other topics. */
function pick(articles: Article[], lead: Article | undefined): [Article | undefined, Article[]] {
    const rest = articles.filter(a => a !== lead);
    const topics = new Set(lead?.topics.slice(0, 1));
    const others = rest.filter(a => {
        if (topics.has(a.topics[0])) return false;
        topics.add(a.topics[0]);
        return true;
    });
    return [lead, others.slice(0, 2)];
}

/**
 * One photograph with its article, and two titles beside it; with a single article, its title stands beside the photograph.
 * Where the article's photograph is already on the page (a What we do tile), the article is a card of words on the tint
 * instead: date, practice, title, its own standfirst and Read the article. No photo, so nothing travels to the article.
 */
async function InsightCards() {
    const [t, rawLocale] = await Promise.all([getTranslations('Site'), getLocale()]);
    const locale = asLocale(rawLocale);
    const content = await getContent();
    const [lead, others] = pick(content.articles, leadArticle(content));
    if (!lead) return null;
    const lang = wordsLang(locale);
    const alone = others.length === 0;
    const words = ON_THIS_PAGE.has(articlePhoto(lead));

    const head = (a: Article) => {
        const topic = SERVICES.find(s => s.key === a.topics[0])?.title[locale];
        return (
            <p className="flex flex-wrap gap-x-3 text-[0.9375rem] leading-[1.6] text-ink-soft">
                <time dateTime={a.date} className="tabular-nums">{articleDate(a, locale)}</time>
                {topic && <span>{topic}</span>}
                {lang && <span>{t('v3.insight_lang')}</span>}
            </p>
        );
    };
    const arrow = (
        <ArrowRight size={24} strokeWidth={1.25} aria-hidden className="shrink-0 transition-[color,transform] duration-300 group-hover:translate-x-1 group-hover:text-brand" />
    );
    const clamp = "line-clamp-3 sm:line-clamp-2 [text-wrap:pretty] decoration-1 underline-offset-[5px] group-hover:underline";
    const read = <span className="inline-flex items-center gap-3 font-medium">{t('insights.read')}{arrow}</span>;
    const photo = (
        <ViewTransition name={photoName(lead)} share="photo" default="none">
            <div className={`relative overflow-hidden rounded-sm bg-stone ${alone ? 'aspect-[3/2] lg:col-span-7 lg:aspect-[16/10]' : 'aspect-[3/2] lg:aspect-[16/10]'}`}>
                <Image src={articlePhoto(lead)} alt="" fill sizes="(min-width: 1024px) 56vw, 100vw" style={{ objectPosition: lead.focus }} className="photo-zoom object-cover" />
            </div>
        </ViewTransition>
    );

    // as tall as the first article, so both columns end on the same line
    const list = (
        <Stagger as="ul" className="flex flex-col border-t border-rule-strong lg:col-span-5">
            {others.map(a => (
                <RevealItem as="li" key={a.slug} className="flex flex-1 border-b border-rule-strong">
                    <Link href={articlePath(a)} className="group flex w-full flex-col justify-between gap-8 py-6 transition-opacity duration-100 active:opacity-90 lg:py-8">
                        <span className="block">
                            {head(a)}
                            <h3 lang={lang} className={`mt-2 text-[clamp(1.375rem,1.05rem+1vw,2rem)] font-normal leading-[1.22] tracking-[-0.015em] lg:line-clamp-3 ${clamp}`}>
                                <ArticleTitle text={a.title} />
                            </h3>
                        </span>
                        <span className="self-end">{arrow}</span>
                    </Link>
                </RevealItem>
            ))}
        </Stagger>
    );

    // the title is the link, stretched over the card, so a screen reader hears the title alone and not the standfirst
    const card = "group relative rounded-sm border-t-2 border-gold bg-tint p-[clamp(24px,3.4vw,56px)] transition-opacity duration-100 has-[a:active]:opacity-90";
    const cardTitle = (
        <h3 lang={lang} className="mt-3 line-clamp-4 text-title font-normal leading-[1.2] tracking-[-0.018em] [text-wrap:balance]">
            <Link
                href={articlePath(lead)}
                className="decoration-1 underline-offset-[6px] after:absolute after:inset-0 after:rounded-sm after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-3 focus-visible:after:outline-brand group-hover:underline"
            >
                <ArticleTitle text={lead.title} />
            </Link>
        </h3>
    );
    // shown whole: the clamp only stops a runaway standfirst (today's runs to 9 lines on a 390 phone, 12 on a 320 one)
    const standfirst = <p lang={lang} className="line-clamp-12 max-w-[60ch] text-[1.0625rem] leading-[1.6] text-ink-soft">{keepNames(lead.standfirst)}</p>;
    const cardRead = <p aria-hidden>{read}</p>;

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
                {words ? (
                    alone ? (
                        <Reveal className="mt-[clamp(28px,3.5vw,48px)]">
                            <div className={`${card} grid grid-cols-1 gap-x-[clamp(32px,4vw,72px)] gap-y-6 lg:grid-cols-12`}>
                                <div className="lg:col-span-7">
                                    {head(lead)}
                                    {cardTitle}
                                </div>
                                <div className="flex flex-col justify-between gap-8 lg:col-span-5">
                                    {standfirst}
                                    {cardRead}
                                </div>
                            </div>
                        </Reveal>
                    ) : (
                        <div className="mt-[clamp(28px,3.5vw,48px)] grid grid-cols-1 gap-x-[clamp(32px,4vw,72px)] gap-y-10 lg:grid-cols-12">
                            <Reveal className="lg:col-span-7">
                                <div className={`${card} flex h-full flex-col justify-between gap-10`}>
                                    <div>
                                        {head(lead)}
                                        {cardTitle}
                                        <div className="mt-5">{standfirst}</div>
                                    </div>
                                    {cardRead}
                                </div>
                            </Reveal>
                            {list}
                        </div>
                    )
                ) : alone ? (
                    <Reveal className="mt-[clamp(28px,3.5vw,48px)]">
                        <Link href={articlePath(lead)} className="group grid grid-cols-1 gap-x-[clamp(32px,4vw,72px)] gap-y-5 transition-opacity duration-100 active:opacity-90 lg:grid-cols-12">
                            {photo}
                            <div className="flex flex-col justify-between gap-8 border-rule-strong lg:col-span-5 lg:border-y lg:py-8">
                                <div>
                                    {head(lead)}
                                    <h3 lang={lang} className="mt-2 line-clamp-4 text-[clamp(1.625rem,1.1rem+1.9vw,3rem)] font-normal leading-[1.14] tracking-[-0.024em] [text-wrap:balance] decoration-1 underline-offset-[6px] group-hover:underline">
                                        <ArticleTitle text={lead.title} />
                                    </h3>
                                </div>
                                {read}
                            </div>
                        </Link>
                    </Reveal>
                ) : (
                    <div className="mt-[clamp(28px,3.5vw,48px)] grid grid-cols-1 gap-x-[clamp(32px,4vw,72px)] gap-y-10 lg:grid-cols-12">
                        <Reveal className="lg:col-span-7">
                            <Link href={articlePath(lead)} className="group block transition-opacity duration-100 active:opacity-90">
                                {photo}
                                <div className="mt-5 flex items-start justify-between gap-6">
                                    <div className="min-w-0">
                                        {head(lead)}
                                        <h3 lang={lang} className={`mt-1.5 text-[clamp(1.5rem,1.1rem+1.2vw,2.25rem)] font-normal leading-[1.2] tracking-[-0.018em] ${clamp}`}>
                                            <ArticleTitle text={lead.title} />
                                        </h3>
                                    </div>
                                    {arrow}
                                </div>
                            </Link>
                        </Reveal>
                        {list}
                    </div>
                )}
            </div>
        </section>
    );
}

export default InsightCards;
