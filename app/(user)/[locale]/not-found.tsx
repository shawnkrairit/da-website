import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import OpenSearch from "@/components/search/OpenSearch";
import FinderLink from "@/components/finder/FinderLink";
import { pageTitle } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getLocale();
    const t = await getTranslations({ locale, namespace: 'NotFound' });
    return { title: pageTitle(locale, t('title')), description: t('description'), robots: { index: false, follow: true } };
}

export default async function LocaleNotFound() {
    const t = await getTranslations();
    const secondary = "inline-flex min-h-12 items-center rounded-sm border border-rule-strong px-6 font-medium transition-colors duration-150 hover:border-brand";

    return (
        <section className="pb-[clamp(72px,9vw,128px)] pt-[clamp(56px,8vw,112px)]">
            <div className="wrap">
                <p className="text-[0.9375rem] text-ink-soft tabular-nums">404</p>
                <h1 className="mt-3 text-display">{t('NotFound.title')}</h1>
                <p className="mt-5 max-w-[46ch] text-lead text-ink-soft">{t('NotFound.description')}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                    <Link href="/" className="inline-flex min-h-12 items-center rounded-sm bg-brand px-6 font-medium text-white transition-colors duration-150 hover:bg-brand-hover">
                        {t('NotFound.back')}
                    </Link>
                    <Link href="/expertise" className={secondary}>{t('Site.nav.all_services')}</Link>
                    <Link href="/#online" className={secondary}>{t('Site.v3.online_title')}</Link>
                    <Link href="/contact" className={secondary}>{t('Site.nav.contact')}</Link>
                    <OpenSearch />
                </div>
                <FinderLink className="mt-12 max-w-3xl" />
            </div>
        </section>
    );
}
