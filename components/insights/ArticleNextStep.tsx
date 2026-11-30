import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Article } from "@/data/insights";
import { prescreenBySlug } from "@/data/prescreens";
import { asLocale, serviceBySlug } from "@/data/services";

/** Enquiry form with the article's service already chosen. */
export function enquiryHref(article: Article) {
    return article.service ? `/contact?service=${article.service}#enquire` : '/contact#enquire';
}

/** What a reader can do after the article: its prescreen, its service page and, at the end, an enquiry. */
async function ArticleNextStep({ article, withEnquiry = false }: { article: Article; withEnquiry?: boolean }) {
    const [t, rawLocale] = await Promise.all([getTranslations('Site'), getLocale()]);
    const locale = asLocale(rawLocale);
    const prescreen = article.prescreenSlug ? prescreenBySlug(article.prescreenSlug) : undefined;
    const service = article.serviceSlug ? serviceBySlug(article.serviceSlug) : undefined;
    if (!prescreen && !service) return null;

    const rows = [
        prescreen && {
            href: `/prescreen/${prescreen.slug}`,
            title: prescreen.title[locale],
            note: `${t('prescreen.meta_time')} · ${t('prescreen.meta_docs')}`,
            action: t('prescreen.cta_button'),
        },
        service && {
            href: `/expertise/${service.slug}`,
            title: service.title[locale],
            note: service.line[locale],
            action: t('explore.view'),
        },
    ].filter(r => !!r);

    return (
        <div className="rounded-sm border border-brand p-6 sm:p-8">
            <p className="text-h3 font-medium">{t('insights.next_title')}</p>
            <ul className="mt-4 border-t border-rule">
                {rows.map(r => (
                    <li key={r.href}>
                        <Link href={r.href} className="group flex min-h-16 items-center justify-between gap-4 border-b border-rule py-3">
                            <span>
                                <span className="block font-medium">{r.title}</span>
                                <span className="mt-0.5 block text-[0.9375rem] leading-[1.5] text-ink-soft">{r.note}</span>
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-2 text-[0.9375rem] font-medium text-brand">
                                <span className="hidden sm:inline">{r.action}</span>
                                <ArrowRight size={18} strokeWidth={1.5} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" />
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
            {withEnquiry && (
                <Link
                    href={enquiryHref(article)}
                    className="mt-6 inline-flex min-h-12 items-center rounded-sm bg-brand px-6 font-medium text-white transition-[background-color,scale] duration-150 hover:bg-brand-hover active:scale-[0.97]"
                >
                    {t('process.cta')}
                </Link>
            )}
        </div>
    );
}

export default ArticleNextStep;
