import { Link } from "@/i18n/navigation";
import { ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import LdJson from "@/components/global/LdJson";
import { pageUrl } from "@/lib/seo";

function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
    const t = useTranslations('Site');
    const locale = useLocale();
    // the same trail for search engines; the current page, which has no link, is named without an address
    const trail = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((it, i) => ({
            '@type': 'ListItem', position: i + 1, name: it.label,
            ...(it.href && { item: pageUrl(locale, it.href === '/' ? '' : it.href) }),
        })),
    };
    return (
        <nav aria-label={t('breadcrumb')}>
            <LdJson data={trail} />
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
