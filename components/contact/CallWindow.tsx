'use client'

import { useId, useState, type ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { ChevronDown } from 'lucide-react'
import DraftActions, { nowrap } from '@/components/form/DraftActions'
import { CONTACT } from '@/data/contact'
import { SLOTS, cityName, clock, instant, period, sameAsBangkok, workingDays, zoneOptions, type BangkokDay } from '@/data/hours'
import { asLocale } from '@/lib/locale'
import { DRAFT_NOTICE } from '@/lib/mailto'
import { plain } from '@/lib/plain'
import { useOfficeTime } from './useOfficeTime'

type Locale = 'en' | 'th' | 'cn'

const BKK = 'Asia/Bangkok'
const keyOf = (d: BangkokDay) => `${d.y}-${d.m}-${d.d}`
const field = 'h-12 w-full cursor-pointer appearance-none rounded-sm border border-field bg-paper pl-3.5 pr-10 text-base text-ink outline-none transition-colors duration-150 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand'

/** "09:00–12:00" in Bangkok, as each language writes it */
const slotText = (day: BangkokDay, slot: readonly [number, number], locale: Locale) => {
    const c = clock(BKK, locale)
    return `${c.time(instant(day, slot[0]))}–${c.time(instant(day, slot[1]))}${locale === 'th' ? ' น.' : ''}`
}

/** "Mon 30 Nov, 21:00 to 23:00 (New York)", with full-width brackets in Chinese */
const inCity = (when: string, tz: string, locale: Locale) => locale === 'cn' ? `${when}（${cityName(tz, locale)}）` : `${when} (${cityName(tz, locale)})`

type Props = {
    /** the service the visitor is reading about, for the subject of the draft */
    topic?: Record<Locale, string>
    className?: string
}

/**
 * A call request as an email draft: the visitor picks a day and a part of the day in Bangkok, sees it on
 * their own clock, and sends the draft themselves. Nothing is collected or stored here.
 */
function CallWindow({ topic, className = '' }: Props) {
    const t = useTranslations('Site.call')
    const locale = asLocale(useLocale())
    const id = useId()
    const time = useOfficeTime()
    const [chosenZone, setZone] = useState('')
    const [chosenDay, setDay] = useState('')
    const [slotIndex, setSlot] = useState(0)

    let body: ReactNode = null
    if (time) {
        const zone = chosenZone || time.zone
        const days = workingDays(time.now, 5)
        const day = days.find(d => keyOf(d) === chosenDay) ?? days[0]
        const slot = SLOTS[slotIndex]
        const local = (s: readonly [number, number]) => sameAsBangkok(zone, instant(day, s[0])) ? '' : period(zone, locale, instant(day, s[0]), instant(day, s[1]))

        const draft = (l: Locale, say: (key: string, values?: Record<string, string>) => string) => {
            const from = instant(day, slot[0]), to = instant(day, slot[1])
            const c = clock(BKK, l)
            return {
                subject: say('subject', { day: c.date(from), slot: slotText(day, slot, l) }),
                body: [
                    say('topic', { service: plain(topic?.[l] ?? '') }).trimEnd(),
                    say('preferred', { bkk: `${c.date(from)}${l === 'en' ? ',' : ''} ${slotText(day, slot, l)}` }),
                    ...(sameAsBangkok(zone, from) ? [] : [inCity(period(zone, l, from, to), zone, l)]),
                    '',
                    say('name'),
                    say('phone'),
                    '',
                    DRAFT_NOTICE[l],
                ],
            }
        }
        const own = draft(locale, (k, v) => t(k as Parameters<typeof t>[0], v))
        // a Chinese draft carries the English text below it, so anyone in the office can read the request
        const en = locale === 'cn' ? draft('en', english) : null
        const subject = en ? `${own.subject} / ${en.subject}` : own.subject
        const text = [...own.body, ...(en ? ['', ...en.body] : [])].join('\r\n')
        body = (
            <>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Select id={`${id}-day`} label={t('day')} note={t('day_note')} value={keyOf(day)} onChange={setDay}>
                        {days.map(d => <option key={keyOf(d)} value={keyOf(d)}>{clock(BKK, locale).date(instant(d, 12))}</option>)}
                    </Select>
                    <Select id={`${id}-zone`} label={t('zone')} value={zone} onChange={setZone}>
                        {zoneOptions(locale, time.zone).map(o => <option key={o.tz} value={o.tz}>{o.name}</option>)}
                    </Select>
                </div>
                <fieldset className="mt-5">
                    <legend className="text-[0.9375rem] font-medium">{t('time')}</legend>
                    <div className="mt-1.5 border-t border-rule">
                        {SLOTS.map((s, i) => {
                            const there = local(s)
                            return (
                                <label key={s[0]} className="flex min-h-14 cursor-pointer items-center gap-3.5 border-b border-rule py-2.5">
                                    <input type="radio" name={`${id}-slot`} checked={i === slotIndex} onChange={() => setSlot(i)} className="size-4.5 shrink-0 cursor-pointer accent-brand" />
                                    <span className="leading-snug tabular-nums">
                                        <span className="font-medium">{slotText(day, s, locale)}</span> {t('bangkok')}
                                        {there && <span className="mt-0.5 block text-[0.9375rem] text-ink-soft">{inCity(there, zone, locale)}</span>}
                                    </span>
                                </label>
                            )
                        })}
                    </div>
                </fieldset>
                <p className="mt-4 text-[0.9375rem] text-ink-soft">{t('privacy')}</p>
                <div className="mt-4">
                    <DraftActions
                        draft={{ to: CONTACT.email, subject, body: text }}
                        labels={{ open: t('open'), copy: t('copy'), copied: t.rich('copied', { email: CONTACT.email, mail: nowrap }), long: t('long'), byHand: t('by_hand') }}
                    />
                </div>
            </>
        )
    }

    return (
        // the clip margin leaves room for focus rings at the edges of the sliding content
        <details className={`group noscript:hidden details-content:[overflow-clip-margin:8px] ${className}`}>
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-2 font-medium [&::-webkit-details-marker]:hidden">
                {t('summary')}
                <ChevronDown size={20} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="pb-7 pt-1">
                <p className="max-w-[60ch] text-ink-soft">{t('lead')}</p>
                {body}
            </div>
        </details>
    )
}

function Select({ id, label, note, value, onChange, children }: { id: string; label: string; note?: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
    return (
        <div>
            <label htmlFor={id} className="text-[0.9375rem] font-medium">{label}</label>
            <span className="relative mt-1.5 block">
                <select id={id} value={value} onChange={e => onChange(e.target.value)} aria-describedby={note && `${id}-note`} className={field}>{children}</select>
                <ChevronDown size={18} strokeWidth={1.5} aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </span>
            {note && <p id={`${id}-note`} className="mt-1.5 text-[0.875rem] leading-normal text-ink-soft">{note}</p>}
        </div>
    )
}

/** The English half of a Chinese draft: the same lines as messages/en.json, which a Chinese page does not load. */
const ENGLISH: Record<string, string> = {
    subject: 'Call request: {day}, {slot} (Bangkok)',
    topic: 'Topic: {service}',
    preferred: 'Preferred time: {bkk} (Bangkok)',
    name: 'Name:',
    phone: 'Phone with country code:',
}
const english = (key: string, values: Record<string, string> = {}) => ENGLISH[key].replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? '')

export default CallWindow
