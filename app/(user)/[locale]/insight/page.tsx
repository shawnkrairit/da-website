import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Breadcrumb from "@/components/global/Breadcrumb";
import ConnectBand from "@/components/global/ConnectBand";
import LibraryBand from "@/components/library/LibraryBand";
import ArticleTitle from "@/components/insights/ArticleTitle";
import InsightFeature from "@/components/insights/InsightFeature";
import InsightLedger, { type LedgerRow, type LedgerTopic } from "@/components/insights/InsightLedger";
import { photosFor, topicPhoto } from "@/components/insights/photos";
import { LIVE_ARTICLES, liveDate, liveDay, liveMonth, liveTitle, liveUrl, liveYear, type Topic } from "@/data/live-insights";
import { SERVICE_TERMS } from "@/data/search-terms";
import { SERVICES, asLocale } from "@/data/services";
import { metadataFor, pageTitle } from "@/lib/seo";

type Props = {
    params: Promise<{ locale: string }>
    searchParams: Promise<Record<string, string | string[] | undefined>>
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Site' });
    return metadataFor(locale, '/insight', { title: pageTitle(locale, t('nav.insights')), description: t('insights.lead') });
}

/** The newest published article, then all of them as a dated ledger. Every article opens on the firm's live site. */
export default async function InsightsPage({ params, searchParams }: Props) {
    const [{ locale: raw }, search] = await Promise.all([params, searchParams]);
    const locale = asLocale(raw);
    const t = await getTranslations('Site');
    const [newest] = LIVE_ARTICLES;
    const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

    const rows = LIVE_ARTICLES.map((a): LedgerRow => {
        const { text, lang } = liveTitle(a, locale);
        const day = Number(a.date.slice(8));
        return {
            href: liveUrl(a, locale), title: text, lang, date: a.date, topics: a.topics,
            full: liveDate(a, locale), short: liveDay(a, locale), year: liveYear(a, locale), month: liveMonth(a, locale),
            day: locale === 'cn' ? `${day}日` : String(day),
        };
    });

    // the topics the articles carry, the most used first
    const uses = (k: Topic) => LIVE_ARTICLES.filter(a => a.topics.includes(k)).length;
    const topics = [...new Set(LIVE_ARTICLES.flatMap(a => a.topics))]
        .sort((a, b) => uses(b) - uses(a))
        .map((key): LedgerTopic => {
            const service = SERVICES.find(s => s.key === key);
            const terms = [service?.title.th, service?.title.cn, ...(SERVICE_TERMS[key] ?? [])].filter(w => w && /[^\x20-\x7e]/.test(w));
            return {
                key,
                label: service?.title[locale] ?? key,
                terms: terms.join(' | '),
                href: service ? `/expertise/${service.slug}` : '/expertise',
                photo: topicPhoto(key),
                focus: service?.focus,
            };
        });

    const asked = one(search.topic);
    const topic = topics.some(x => x.key === asked) ? asked : '';

    return (
        <>
            <section className="pt-[clamp(24px,3vw,44px)]">
                <div className="wrap">
                    <Breadcrumb items={[{ label: t('service.home'), href: '/' }, { label: t('nav.insights') }]} />
                    <div className="mb-[clamp(28px,3vw,44px)] mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
                        <h1 className="text-display">{t('nav.insights')}</h1>
                        <p className="max-w-[40ch] text-lead leading-[1.5] text-ink-soft lg:text-right"><ArticleTitle text={t('insights.lead')} /></p>
                    </div>
                </div>
                <InsightFeature article={newest} photo={photosFor([newest])[0]} locale={locale} />
            </section>
            <section className="pb-[clamp(72px,9vw,128px)] pt-[clamp(56px,6vw,88px)] lg:pt-[clamp(120px,10vw,152px)]">
                <div className="wrap">
                    {topic && <noscript><p className="mb-8"><Link href="/insight" className="inline-flex min-h-11 items-center font-medium underline underline-offset-[5px]">{t('insights.all')}</Link></p></noscript>}
                    <InsightLedger rows={rows} topics={topics} featured={liveUrl(newest, locale)} />
                </div>
            </section>
            <LibraryBand />
            <ConnectBand />
        </>
    );
}
