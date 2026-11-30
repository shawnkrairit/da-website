import type { LocaleKey } from './practices'

/** Office hours, Bangkok time (no daylight saving). One source for the contact page, the call request and the structured data. */
export const HOURS = { utcOffset: 7, days: [1, 2, 3, 4, 5], open: 9, close: 18 }

/** the parts of the day a caller can ask for */
export const SLOTS = [[9, 12], [12, 15], [15, 18]] as const

/** A calendar day in Bangkok; `m` counts from 0, as in Date. */
export type BangkokDay = { y: number; m: number; d: number }

const HOUR = 3_600_000
const DAY = 24 * HOUR

/** The moment a Bangkok clock shows `hour` on that day. */
export const instant = ({ y, m, d }: BangkokDay, hour: number) => Date.UTC(y, m, d, hour - HOURS.utcOffset)

/** Working days from `from` days after today's date in Bangkok. */
export function workingDays(now: number, count: number, from = 1): BangkokDay[] {
    const days: BangkokDay[] = []
    for (let i = from; days.length < count; i++) {
        const b = new Date(now + HOURS.utcOffset * HOUR + i * DAY)
        if (HOURS.days.includes(b.getUTCDay())) days.push({ y: b.getUTCFullYear(), m: b.getUTCMonth(), d: b.getUTCDate() })
    }
    return days
}

/** The office hours that have not ended yet. `started`: they began earlier today. */
export function officeWindow(now: number) {
    const [first, second] = workingDays(now, 2, 0)
    const day = instant(first, HOURS.close) > now ? first : second
    const start = instant(day, HOURS.open)
    return { start, end: instant(day, HOURS.close), started: start <= now }
}

type City = Record<LocaleKey, string> & { tz: string }

/** The time zones a visitor can choose, by a city they will recognise. Their own is added if it is not here. */
const CITIES: City[] = [
    { tz: 'America/Los_Angeles', en: 'Los Angeles', th: 'ลอสแอนเจลิส', cn: '洛杉矶' },
    { tz: 'America/Vancouver', en: 'Vancouver', th: 'แวนคูเวอร์', cn: '温哥华' },
    { tz: 'America/Denver', en: 'Denver', th: 'เดนเวอร์', cn: '丹佛' },
    { tz: 'America/Chicago', en: 'Chicago', th: 'ชิคาโก', cn: '芝加哥' },
    { tz: 'America/New_York', en: 'New York', th: 'นิวยอร์ก', cn: '纽约' },
    { tz: 'America/Toronto', en: 'Toronto', th: 'โทรอนโต', cn: '多伦多' },
    { tz: 'America/Sao_Paulo', en: 'São Paulo', th: 'เซาเปาลู', cn: '圣保罗' },
    { tz: 'Europe/London', en: 'London', th: 'ลอนดอน', cn: '伦敦' },
    { tz: 'Europe/Dublin', en: 'Dublin', th: 'ดับลิน', cn: '都柏林' },
    { tz: 'Europe/Paris', en: 'Paris', th: 'ปารีส', cn: '巴黎' },
    { tz: 'Europe/Amsterdam', en: 'Amsterdam', th: 'อัมสเตอร์ดัม', cn: '阿姆斯特丹' },
    { tz: 'Europe/Berlin', en: 'Berlin', th: 'เบอร์ลิน', cn: '柏林' },
    { tz: 'Europe/Zurich', en: 'Zurich', th: 'ซูริก', cn: '苏黎世' },
    { tz: 'Europe/Rome', en: 'Rome', th: 'โรม', cn: '罗马' },
    { tz: 'Europe/Stockholm', en: 'Stockholm', th: 'สตอกโฮล์ม', cn: '斯德哥尔摩' },
    { tz: 'Europe/Helsinki', en: 'Helsinki', th: 'เฮลซิงกิ', cn: '赫尔辛基' },
    { tz: 'Europe/Istanbul', en: 'Istanbul', th: 'อิสตันบูล', cn: '伊斯坦布尔' },
    { tz: 'Europe/Moscow', en: 'Moscow', th: 'มอสโก', cn: '莫斯科' },
    { tz: 'Africa/Johannesburg', en: 'Johannesburg', th: 'โจฮันเนสเบิร์ก', cn: '约翰内斯堡' },
    { tz: 'Asia/Jerusalem', en: 'Tel Aviv', th: 'เทลอาวีฟ', cn: '特拉维夫' },
    { tz: 'Asia/Dubai', en: 'Dubai', th: 'ดูไบ', cn: '迪拜' },
    { tz: 'Asia/Kolkata', en: 'New Delhi', th: 'นิวเดลี', cn: '新德里' },
    { tz: 'Asia/Yangon', en: 'Yangon', th: 'ย่างกุ้ง', cn: '仰光' },
    { tz: 'Asia/Bangkok', en: 'Bangkok', th: 'กรุงเทพฯ', cn: '曼谷' },
    { tz: 'Asia/Ho_Chi_Minh', en: 'Ho Chi Minh City', th: 'โฮจิมินห์ซิตี', cn: '胡志明市' },
    { tz: 'Asia/Jakarta', en: 'Jakarta', th: 'จาการ์ตา', cn: '雅加达' },
    { tz: 'Asia/Kuala_Lumpur', en: 'Kuala Lumpur', th: 'กัวลาลัมเปอร์', cn: '吉隆坡' },
    { tz: 'Asia/Singapore', en: 'Singapore', th: 'สิงคโปร์', cn: '新加坡' },
    { tz: 'Asia/Shanghai', en: 'Beijing', th: 'ปักกิ่ง', cn: '北京' },
    { tz: 'Asia/Hong_Kong', en: 'Hong Kong', th: 'ฮ่องกง', cn: '香港' },
    { tz: 'Asia/Taipei', en: 'Taipei', th: 'ไทเป', cn: '台北' },
    { tz: 'Asia/Manila', en: 'Manila', th: 'มะนิลา', cn: '马尼拉' },
    { tz: 'Australia/Perth', en: 'Perth', th: 'เพิร์ท', cn: '珀斯' },
    { tz: 'Asia/Seoul', en: 'Seoul', th: 'โซล', cn: '首尔' },
    { tz: 'Asia/Tokyo', en: 'Tokyo', th: 'โตเกียว', cn: '东京' },
    { tz: 'Australia/Sydney', en: 'Sydney', th: 'ซิดนีย์', cn: '悉尼' },
    { tz: 'Pacific/Auckland', en: 'Auckland', th: 'โอ๊คแลนด์', cn: '奥克兰' },
]

/** older names browsers still report */
const ALIAS: Record<string, string> = { 'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Saigon': 'Asia/Ho_Chi_Minh', 'Asia/Rangoon': 'Asia/Yangon', 'Asia/Tel_Aviv': 'Asia/Jerusalem', 'Asia/Katmandu': 'Asia/Kathmandu', 'Europe/Kiev': 'Europe/Kyiv' }

export const zoneOf = (tz: string | undefined) => (tz ? ALIAS[tz] ?? tz : 'Asia/Bangkok')

/** "Ho Chi Minh City" for Asia/Ho_Chi_Minh; a zone outside the list is named by its own city, in English. */
export function cityName(tz: string, locale: LocaleKey) {
    return CITIES.find(c => c.tz === tz)?.[locale] ?? tz.split('/').pop()!.replaceAll('_', ' ')
}

/** Options for the time-zone list, west to east. */
export function zoneOptions(locale: LocaleKey, own: string) {
    const list = CITIES.map(c => ({ tz: c.tz, name: c[locale] }))
    return CITIES.some(c => c.tz === own) ? list : [{ tz: own, name: cityName(own, locale) }, ...list]
}

const TAG: Record<LocaleKey, string> = { en: 'en-GB', th: 'th-TH', cn: 'zh-CN' }

/** Date and clock formatting in one zone and language: "Tue 1 Dec", "09:00". */
export function clock(tz: string, locale: LocaleKey) {
    const date = new Intl.DateTimeFormat(TAG[locale], { timeZone: tz, weekday: locale === 'th' ? 'long' : 'short', day: 'numeric', month: locale === 'cn' ? 'long' : 'short' })
    const time = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    return {
        date: (t: number) => date.format(t).replace(',', ''),
        // Thai writes 09.00
        time: (t: number) => time.format(t).replace(':', locale === 'th' ? '.' : ':'),
    }
}

/** True when the zone's clock shows the same time as Bangkok's at that moment. */
export function sameAsBangkok(tz: string, t: number) {
    const bkk = clock('Asia/Bangkok', 'en'), own = clock(tz, 'en')
    return bkk.date(t) === own.date(t) && bkk.time(t) === own.time(t)
}

const JOIN: Record<LocaleKey, string> = { en: ' to ', th: ' ถึง ', cn: '至' }

/** The two ends of a period on one zone's clock. The date is repeated only when the period runs past midnight. */
export function ends(tz: string, locale: LocaleKey, from: number, to: number) {
    const c = clock(tz, locale)
    const unit = locale === 'th' ? ' น.' : ''
    const gap = locale === 'en' ? ', ' : ' '
    const sameDay = c.date(from) === c.date(to)
    return {
        start: `${c.date(from)}${gap}${c.time(from)}${unit}`,
        end: `${sameDay ? '' : `${c.date(to)}${gap}`}${c.time(to)}${unit}`,
    }
}

export function period(tz: string, locale: LocaleKey, from: number, to: number) {
    const { start, end } = ends(tz, locale, from, to)
    return `${start}${JOIN[locale]}${end}`
}
