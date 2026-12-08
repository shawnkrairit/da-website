import { CONTACT } from '@/data/contact'
import { MAILBOX } from '@/data/mailboxes'
import type { LocaleKey } from '@/data/practices'

/**
 * The back office's departments as they start: each with the mailbox it had in the website code. From then on the
 * admin edits them, their addresses and which part of the website goes to which, on "Who gets emails" (lib/routing.ts).
 */
export const DEFAULT_DEPARTMENTS = [
    { key: 'corporate', name: 'Corporate', mailbox: MAILBOX.corporate },
    { key: 'litigation', name: 'Litigation', mailbox: MAILBOX.litigation },
    { key: 'immigration', name: 'Immigration and employment', mailbox: MAILBOX.immigration },
    { key: 'ltr', name: 'LTR visa', mailbox: MAILBOX.ltr },
    { key: 'ip', name: 'IP in Thailand', mailbox: MAILBOX.ip },
    { key: 'ip-overseas', name: 'IP outside Thailand', mailbox: MAILBOX.ipOverseas },
    { key: 'general', name: 'General', mailbox: CONTACT.email },
] as const

/** the starting department of a mailbox in the website code */
export const departmentOf = (mailbox: string): string => DEFAULT_DEPARTMENTS.find(d => d.mailbox === mailbox)?.key ?? 'general'

/** The department as the sender reads it, in their language: "our Corporate team"; no name, "our team" */
export function teamFor(label: string | undefined, locale: LocaleKey) {
    if (locale === 'th') return label ? `ทีม${label}` : 'ทีมงานของเรา'
    if (locale === 'cn') return label ? `${label}团队` : '我们的团队'
    return label ? `our ${label} team` : 'our team'
}

/** DA-00012 */
export const refOf = (n: number) => `DA-${String(n).padStart(5, '0')}`

export const STATUSES = [
    { key: 'new', name: 'New' },
    { key: 'open', name: 'In progress' },
    { key: 'done', name: 'Done' },
] as const
export type StatusKey = (typeof STATUSES)[number]['key']
export const isStatus = (v: string): v is StatusKey => STATUSES.some(s => s.key === v)

export const ROLES = {
    admin: { name: 'Admin', does: 'Sees every department, publishes, manages the team and who gets emails.' },
    head: { name: 'Head of department', does: 'Sees their departments, assigns work, gets the reminders.' },
    staff: { name: 'Staff', does: 'Sees their departments.' },
} as const

/** Bangkok time, the way the office writes it: 5 Dec 2026, 14:05 */
const DATE_TIME = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const DATE = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric' })
export const dateTime = (d: Date) => DATE_TIME.format(d)
export const dateOnly = (d: Date) => DATE.format(d)

/** "just now", "35 min ago", "3 h ago", then the date */
export function ago(d: Date, now = Date.now()) {
    const min = Math.round((now - d.getTime()) / 60000)
    if (min < 1) return 'just now'
    if (min < 60) return `${min} min ago`
    const h = Math.round(min / 60)
    if (h < 24) return `${h} h ago`
    return dateOnly(d)
}

export const daysUntil = (d: Date, now = Date.now()) => Math.ceil((d.getTime() - now) / 86400000)
