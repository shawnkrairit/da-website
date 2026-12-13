'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useOfficeTime } from '@/components/contact/useOfficeTime'
import { clock, officeWindow } from '@/data/hours'
import type { LocaleKey } from '@/data/practices'
import { asLocale } from '@/lib/locale'

/** 09:00 Bangkok on the opening day whose "closed" line is widest in each language: Wed 15 Sep, Thu 15 Apr, Mon 11 Oct 2027. */
const WIDEST: Record<LocaleKey, number> = { en: Date.UTC(2027, 8, 15, 2), th: Date.UTC(2027, 3, 15, 2), cn: Date.UTC(2027, 9, 11, 2) }

/**
 * Whether the office is open at this moment, on Bangkok's clock. The widest the line can be is laid out unseen in the
 * same place, so it takes the same room before the page knows the time as after, at any width and in each language,
 * and the lines under it and the box below do not move when it appears.
 */
export default function OfficeStatus({ className = '' }: { className?: string }) {
    const t = useTranslations('Site.urgent')
    const locale = asLocale(useLocale())
    const time = useOfficeTime()
    const c = clock('Asia/Bangkok', locale)
    const unit = locale === 'th' ? ' น.' : ''
    const at = (ms: number) => `${c.date(ms)} ${c.time(ms)}${unit}`
    const line = 'col-start-1 row-start-1 flex items-center gap-2.5'
    // the browser may name the fixed date a little differently from the server; it is never seen either way
    const widest = (
        <span aria-hidden suppressHydrationWarning className={`${line} invisible`}>
            <span className="size-2.5 shrink-0" />{t('status_closed', { start: at(WIDEST[locale]) })}
        </span>
    )
    if (!time) return <p aria-hidden className={`grid ${className}`}>{widest}</p>
    const { start, end, started } = officeWindow(time.now)
    return (
        <p role="status" className={`grid ${className}`}>
            {widest}
            <span className={`${line} self-start`}>
                <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${started ? 'bg-emerald' : 'bg-gold'}`} />
                {started
                    ? t('status_open', { end: `${c.time(end)}${unit}` })
                    : t('status_closed', { start: at(start) })}
            </span>
        </p>
    )
}
