'use client'

import { useTranslations } from 'next-intl'
import { Search } from 'lucide-react'
import { OPEN_SEARCH } from './useSearch'

/** A button that opens the header's search from anywhere on a page (the 404 page, for example). */
export default function OpenSearch({ className }: { className?: string }) {
    const t = useTranslations('Site.search')
    return (
        <button
            type="button"
            aria-haspopup="dialog"
            onClick={e => window.dispatchEvent(new CustomEvent(OPEN_SEARCH, { detail: e.currentTarget }))}
            className={className ?? 'inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-sm border border-rule-strong px-6 font-medium transition-colors duration-150 hover:border-brand'}
        >
            <Search size={18} strokeWidth={1.5} aria-hidden />{t('label')}
        </button>
    )
}
