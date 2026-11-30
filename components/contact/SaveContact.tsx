import { useLocale, useTranslations } from 'next-intl'
import { Download } from 'lucide-react'
import { asLocale } from '@/lib/locale'

/** The firm's contact card for phones. A plain link, so iPhones open the card and everything else downloads it. */
function SaveContact({ className = '', withIcon = true }: { className?: string; withIcon?: boolean }) {
    const t = useTranslations('Site.card')
    const locale = asLocale(useLocale())
    return (
        <a href={`/contact/dej-udom-${locale}.vcf`} type="text/vcard" className={className}>
            {withIcon && <Download size={18} strokeWidth={1.5} aria-hidden className="shrink-0" />}
            {t('save')}
        </a>
    )
}

export default SaveContact
