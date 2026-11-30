import { Link } from "@/i18n/navigation";
import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
    const t = useTranslations('Site');
    return (
        <nav aria-label={t('breadcrumb')}>
            <ol className="flex flex-wrap items-center gap-x-1.5 text-[0.875rem] text-ink-soft">
                {items.map((it, i) => (
                    <li key={it.label} className="flex items-center gap-1.5">
                        {it.href ? (
                            <Link href={it.href} className="inline-flex min-h-11 items-center underline decoration-transparent underline-offset-4 hover:text-ink hover:decoration-current">{it.label}</Link>
                        ) : (
                            <span aria-current="page" className="text-ink">{it.label}</span>
                        )}
                        {/* at the end of the item, so a wrapped line never starts with a chevron */}
                        {i < items.length - 1 && <ChevronRight size={14} strokeWidth={1.5} aria-hidden className="shrink-0" />}
                    </li>
                ))}
            </ol>
        </nav>
    );
}

export default Breadcrumb;
