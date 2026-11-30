import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Breadcrumb from "@/components/global/Breadcrumb";
import InsightList from "@/components/insights/InsightList";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Site.insights' });
    return { title: `${t('all')} | Dej-Udom & Associates`, description: t('lead') };
}

export default async function InsightsPage() {
    const t = await getTranslations('Site');

    return (
        <section className="pb-[clamp(72px,9vw,128px)] pt-[clamp(32px,4vw,56px)]">
            <div className="wrap">
                <Breadcrumb items={[{ label: t('service.home'), href: '/' }, { label: t('insights.all') }]} />
                <h1 className="mt-8 text-display">{t('nav.insights')}</h1>
                <p className="mb-10 mt-5 max-w-[52ch] text-lead text-ink-soft">{t('insights.lead')}</p>
                <InsightList />
            </div>
        </section>
    );
}
