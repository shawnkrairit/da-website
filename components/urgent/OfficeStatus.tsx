'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useOfficeTime } from '@/components/contact/useOfficeTime'
import { clock, officeWindow } from '@/data/hours'
import { asLocale } from '@/lib/locale'

/** Whether the office is open at this moment, on Bangkok's clock. Nothing until the page knows the time. */
export default function OfficeStatus({ className = '' }: { className?: string }) {
    const t = useTranslations('Site.urgent')
    const locale = asLocale(useLocale())
    const time = useOfficeTime()
    if (!time) return null
    const { start, end, started } = officeWindow(time.now)
    const c = clock('Asia/Bangkok', locale)
    const unit = locale === 'th' ? ' น.' : ''
    return (
        <p role="status" className={`flex items-center gap-2.5 ${className}`}>
            <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${started ? 'bg-emerald' : 'bg-gold'}`} />
            {started
                ? t('status_open', { end: `${c.time(end)}${unit}` })
                : t('status_closed', { start: `${c.date(start)} ${c.time(start)}${unit}` })}
        </p>
    )
}
