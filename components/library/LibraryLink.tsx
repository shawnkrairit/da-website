import { useTranslations } from 'next-intl'
import { ArrowUpRight } from 'lucide-react'
import { LIBRARY_URL } from '@/data/library'

/** A text link to the Dej-Udom Library. It is another site, so it opens in its own tab and says so. */
function LibraryLink({ className = '', label, size = 16 }: { className?: string; label?: string; size?: number }) {
    const t = useTranslations('Site.library')
    return (
        <a href={LIBRARY_URL} target="_blank" rel="noopener" className={className}>
            <span>{label ?? t('title')}</span>
            <ArrowUpRight size={size} strokeWidth={1.75} aria-hidden className="shrink-0" />
            <span className="sr-only"> ({t('new_tab')})</span>
        </a>
    )
}

export default LibraryLink
