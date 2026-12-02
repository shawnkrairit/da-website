import { answerText, visibleSteps, type Answers, type L, type Outcome, type Prescreen } from '@/data/prescreens'
import { mailboxFor } from '@/data/mailboxes'
import { DRAFT_NOTICE, type Draft } from '@/lib/mailto'
import { plain } from '@/lib/plain'

type Locale = keyof L

/** Between a label and what it says, as each language writes it. */
export const colon = (locale: Locale) => (locale === 'cn' ? '：' : ': ')

/** Every question on the visitor's route with its answer, step by step. Answers only: contact details are never included. */
export function recordRows(p: Prescreen, answers: Answers, locale: Locale, blank: string) {
    return visibleSteps(p, answers).map(s => ({
        id: s.id,
        title: plain(s.title[locale]),
        rows: s.questions.map(q => ({ id: q.id, question: plain(q.label[locale]), answer: plain(answerText(q, answers[q.id], locale)) || blank })),
    }))
}

/** The result in plain lines, for the prescreens that give one. */
export function resultLines(outcome: Outcome, locale: Locale, heading: string, status: (s: 'met' | 'check' | 'not') => string) {
    return [
        heading,
        outcome.title[locale],
        ...(outcome.checklist ?? []).map(c => `– ${c.label[locale]}${colon(locale)}${status(c.status)}`),
        outcome.body[locale],
        ...(outcome.points ?? []).map(x => `– ${x[locale]}`),
    ].map(plain)
}

/** The answers in plain lines, each step after an empty line. */
export function answersText(p: Prescreen, answers: Answers, locale: Locale, blank: string) {
    return recordRows(p, answers, locale, blank).flatMap(s => ['', s.title, ...s.rows.flatMap(r => [r.question, `– ${r.answer}`])]).join('\r\n')
}

/** Where this form's emails go. */
export const mailboxOf = (p: Prescreen) => p.email ?? mailboxFor(p.service)

/**
 * The email draft: the title, the answers and the notice. A Chinese draft carries the English text below it,
 * so anyone in the office can read it.
 */
export function recordDraft(p: Prescreen, answers: Answers, locale: Locale, blank: string): Draft {
    const langs: Locale[] = locale === 'cn' ? ['cn', 'en'] : [locale]
    return {
        to: mailboxOf(p),
        subject: langs.map(l => plain(p.title[l])).join(' / '),
        body: langs
            .map(l => [plain(p.title[l]), answersText(p, answers, l, l === locale ? blank : 'Not answered'), '', DRAFT_NOTICE[l]].join('\r\n'))
            .join('\r\n\r\n'),
    }
}
