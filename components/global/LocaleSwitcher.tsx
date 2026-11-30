'use client';

import type { MouseEvent } from 'react';
import { useLocale, useTranslations, type Locale } from 'next-intl';
import { getPathname, usePathname } from '@/i18n/navigation';

const LOCALES: { code: Locale; label: string; lang: string }[] = [
    { code: 'en', label: 'EN', lang: 'en' },
    { code: 'th', label: 'ไทย', lang: 'th' },
    { code: 'cn', label: '中文', lang: 'zh-Hans' },
];

/**
 * The query (finder answers, filters) and the section come along. Read when the link is used, by any button, so the
 * links stay static; always both, so an earlier use leaves nothing behind.
 */
const carry = ({ currentTarget: link }: MouseEvent<HTMLAnchorElement>) => {
    link.search = location.search;
    link.hash = location.hash;
};

/** Plain links, not client navigation: the new document gets the right <html lang> and fonts (and works without JavaScript). */
function LocaleSwitcher({ inverted = false }: { inverted?: boolean }) {
    const locale = useLocale();
    const t = useTranslations('Site');
    const pathname = usePathname();

    return (
        <div role="group" aria-label={t('language')} className="flex items-center gap-0.5">
            {LOCALES.map(({ code, label, lang }) => (
                <a
                    key={code}
                    href={getPathname({ locale: code, href: pathname })}
                    onClick={carry}
                    onAuxClick={carry}
                    onContextMenu={carry}
                    hrefLang={lang}
                    lang={lang}
                    aria-current={locale === code ? 'true' : undefined}
                    className={`inline-flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap border-b px-2 text-sm font-medium transition-colors duration-150 ${
                        locale === code
                            ? (inverted ? 'border-white text-white' : 'border-brand text-ink')
                            : (inverted ? 'border-transparent text-white hover:border-white/60' : 'border-transparent text-ink-soft hover:text-ink')
                    }`}
                >
                    {label}
                </a>
            ))}
        </div>
    );
}

export default LocaleSwitcher;
