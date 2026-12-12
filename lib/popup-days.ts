/**
 * The days a popup shows, for the server, the back office and the visitor's browser alike. Days are the firm's, in
 * Bangkok, wherever the visitor or the server is: a popup "for 7 December" shows from midnight to midnight there.
 * Dates are kept as YYYY-MM-DD, so they compare as text.
 */
export type PopupDays = { active: boolean; startsOn: string | null; endsOn: string | null }
export type PopupState = 'now' | 'soon' | 'ended' | 'off'

/** today in Bangkok, 2026-12-07 */
export const bangkokDay = (at = new Date()) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(at)

/** a real day written YYYY-MM-DD (not 31 February) */
export function realDay(s: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
    const d = new Date(`${s}T00:00:00Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s
}

export function popupState(p: PopupDays, today: string): PopupState {
    if (!p.active) return 'off'
    if (p.endsOn && p.endsOn < today) return 'ended'
    if (p.startsOn && p.startsOn > today) return 'soon'
    return 'now'
}

/**
 * The one popup for today. When two are on for the same day, the one that started later shows: a one-day tribute
 * inside a longer notice takes its day, and the notice comes back after it. Then the one changed last.
 */
export function pickToday<T extends PopupDays & { updatedAt: Date }>(rows: T[], today: string): T | undefined {
    return rows.filter(r => popupState(r, today) === 'now')
        .sort((a, b) => (b.startsOn ?? '').localeCompare(a.startsOn ?? '') || b.updatedAt.getTime() - a.updatedAt.getTime())[0]
}

/** 7 Dec 2026 */
export const dayLabel = (s: string) =>
    new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${s}T00:00:00Z`))

/** the days, in the back office's words */
export function daysText(p: Pick<PopupDays, 'startsOn' | 'endsOn'>) {
    const { startsOn: a, endsOn: z } = p
    if (a && z) return a === z ? dayLabel(a) : `${dayLabel(a)} to ${dayLabel(z)}`
    if (a) return `From ${dayLabel(a)}, until turned off`
    if (z) return `Until ${dayLabel(z)}`
    return 'Every day while it is on'
}
