import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";

/** One line that leads to the service finder, for visitors who do not know which service they need. */
async function FinderLink({ className = '' }: { className?: string }) {
    const t = await getTranslations('Site.finder');
    return (
        <Link href="/start" className={`group flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-1 border-y border-rule-strong py-3.5 transition-colors duration-150 hover:border-brand ${className}`}>
            <span className="text-[1.25rem] font-medium leading-snug">{t('link')}</span>
            <span className="inline-flex items-center gap-2.5 font-medium text-brand">
                {t('title')}
                <ArrowRight size={18} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
            </span>
        </Link>
    );
}

export default FinderLink;
