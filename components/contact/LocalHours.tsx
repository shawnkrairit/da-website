'use client'

import { useLocale, useTranslations } from 'next-intl'
import { cityName, ends, officeWindow, sameAsBangkok } from '@/data/hours'
import { asLocale } from '@/lib/locale'
import { useOfficeTime } from './useOfficeTime'

/** The office hours on the visitor's own clock; nothing for someone already on Bangkok time. */
function LocalHours({ className = '' }: { className?: string }) {
    const t = useTranslations('Site.call')
    const locale = asLocale(useLocale())
    const time = useOfficeTime()
    if (!time) return null
    const { start, end, started } = officeWindow(time.now)
    if (sameAsBangkok(time.zone, start)) return null
    return (
        <p className={className}>
            {t.rich(started ? 'local_today' : 'local_next', {
                city: cityName(time.zone, locale),
                ...ends(time.zone, locale, start, end),
                // each end stays on one line: "Mon 30 Nov, 21:00"
                t: chunks => <span className="whitespace-nowrap">{chunks}</span>,
            })}
        </p>
    )
}

export default LocalHours
