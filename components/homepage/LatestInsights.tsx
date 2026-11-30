import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ARTICLES } from "@/data/insights";
import ArticleCard from "../insights/ArticleCard";

async function LatestInsights() {
    const t = await getTranslations('Site.insights');

    return (
        <section className="border-t border-rule py-[clamp(72px,9vw,128px)]">
            <div className="wrap">
                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
                    <div>
                        <h2 className="text-h2">{t('title')}</h2>
                        <p className="mt-3 text-lead text-ink-soft">{t('lead')}</p>
                    </div>
                    <Link href="/insight" className="inline-flex min-h-11 items-center font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                        {t('all')}
                    </Link>
                </div>
                <ul className="mt-[clamp(32px,4vw,56px)] grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                    {ARTICLES.map(a => (
                        <li key={a.slug}><ArticleCard article={a} readLabel={t('read')} /></li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

export default LatestInsights;
