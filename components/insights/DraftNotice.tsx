import { useTranslations } from "next-intl";

/** First thing on a draft's page: the firm has not published or approved it. Brass, so it is not taken for part of the page. */
export default function DraftNotice() {
    const t = useTranslations('Site.insights');
    return (
        <aside aria-labelledby="draft-notice" className="bg-gold text-ink">
            <div className="wrap flex flex-wrap items-baseline gap-x-6 gap-y-1 py-5">
                <p id="draft-notice" className="text-[1.25rem] font-medium">{t('draft_title')}</p>
                <p className="max-w-[100ch] text-[0.9375rem] leading-[1.6]">{t('draft_text')}</p>
            </div>
        </aside>
    );
}
