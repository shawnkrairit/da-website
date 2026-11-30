import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Finder from "@/components/finder/Finder";
import { finderState } from "@/data/finder";
import { asLocale } from "@/data/services";
import { metadataFor, pageTitle } from "@/lib/seo";

type Props = {
    params: Promise<{ locale: string }>
    /** ?g=<group> and ?n=<need>, the answers so far (data/finder.ts) */
    searchParams: Promise<{ g?: string | string[]; n?: string | string[] }>
};

/** Only the first question is indexed; the answered views are the same page to a search engine. */
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
    const [{ locale }, { g, n }] = await Promise.all([params, searchParams]);
    const t = await getTranslations({ locale, namespace: 'Site.finder' });
    return {
        ...metadataFor(locale, '/start', { title: pageTitle(locale, t('title')), description: t('description') }),
        ...((g !== undefined || n !== undefined) && { robots: { index: false, follow: true } }),
    };
}

export default async function StartPage({ params, searchParams }: Props) {
    const [{ locale }, { g, n }] = await Promise.all([params, searchParams]);
    return <Finder state={finderState(g, n)} locale={asLocale(locale)} />;
}
