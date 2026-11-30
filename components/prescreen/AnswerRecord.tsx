'use client'

import { useEffect, useId, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Check, Copy, Printer } from 'lucide-react'
import type { Answers, L, Outcome, Prescreen } from '@/data/prescreens'
import { CONTACT } from '@/data/contact'
import { copyText } from '@/lib/mailto'
import { plain } from '@/lib/plain'
import { answersText, mailboxOf, recordRows, resultLines } from './recordText'

type Locale = keyof L
type Props = { p: Prescreen; answers: Answers; outcome: Outcome; locale: Locale; /** the answers have not reached the firm */ unsent: boolean }

const DATE_LOCALE: Record<Locale, string> = { en: 'en-GB', th: 'th-TH', cn: 'zh-CN' }
const COPIED_FOR = 2500

/** On paper the sheet is the whole page; the browser's own print command gives the same result as the button. */
const PRINT_CSS = `
@page answers { margin: 16mm; }
@media print {
  body:has(> [data-answer-sheet]) { display: block !important; }
  body:has(> [data-answer-sheet]) > :not([data-answer-sheet]) { display: none !important; }
  [data-answer-sheet] { page: answers; }
}`

/** Copy to the clipboard; when the browser refuses, the caller shows the text to copy by hand. */
function useCopy() {
    const [state, setState] = useState<'idle' | 'copied' | 'by-hand'>('idle')
    useEffect(() => {
        if (state !== 'copied') return
        const id = window.setTimeout(() => setState('idle'), COPIED_FOR)
        return () => window.clearTimeout(id)
    }, [state])
    const copy = async (text: string) => setState(await copyText(text) ? 'copied' : 'by-hand')
    return [state, copy] as const
}

/** The text to copy by hand. */
function CopyByHand({ text }: { text: string }) {
    const t = useTranslations('Site.prescreen')
    return (
        <textarea
            readOnly
            rows={8}
            value={text}
            aria-label={t('copy_answers')}
            onFocus={e => e.currentTarget.select()}
            className="mt-2 w-full rounded-sm border border-field bg-paper px-3.5 py-3 text-base text-ink"
        />
    )
}

const btn = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-sm border border-rule-strong bg-paper px-3.5 text-[0.9375rem] font-medium transition-colors duration-150 hover:border-brand'

/** Print or copy what was answered, for the visitor's own records. Browser only: never part of the server markup. */
function AnswerRecord({ p, answers, outcome, locale, unsent }: Props) {
    const t = useTranslations('Site.answers')
    const tp = useTranslations('Site.prescreen')
    const id = useId()
    const [state, copy] = useCopy()
    const [date] = useState(() => new Intl.DateTimeFormat(DATE_LOCALE[locale], { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()))

    const result = p.showsIndication ? outcome : undefined
    const source = p.source && tp('source', { source: p.source[locale] })
    const foot = t('foot', { date })
    const text = [
        CONTACT.firmName[locale],
        plain(p.title[locale]),
        ...(unsent ? [t('unsent')] : []),
        ...(result ? ['', ...resultLines(result, locale, tp('indication'), s => tp(`check_${s}`))] : []),
        answersText(p, answers, locale, tp('not_answered')),
        '',
        ...(source ? [plain(source)] : []),
        foot,
    ].join('\r\n')

    return (
        <section aria-labelledby={id}>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <div>
                    <h3 id={id} className="text-[1.0625rem] tracking-normal">{t('title')}</h3>
                    <p>{t('lead')}</p>
                </div>
                <div className="grid w-full gap-3 sm:flex sm:w-auto sm:flex-wrap">
                    <button type="button" onClick={() => window.print()} className={btn}>
                        <Printer size={16} strokeWidth={1.5} aria-hidden />{t('print')}
                    </button>
                    <button type="button" onClick={() => copy(text)} className={btn}>
                        {state === 'copied' ? <Check size={16} strokeWidth={1.5} aria-hidden /> : <Copy size={16} strokeWidth={1.5} aria-hidden />}
                        {/* both labels share one cell, so the button keeps its width; the spoken name never changes */}
                        <span className="sr-only">{t('copy')}</span>
                        <span aria-hidden className="grid text-left *:[grid-area:1/1]">
                            <span className={state === 'copied' ? 'invisible' : undefined}>{t('copy')}</span>
                            <span className={state === 'copied' ? undefined : 'invisible'}>{t('copied')}</span>
                        </span>
                    </button>
                </div>
            </div>
            <p role="status" className={state === 'by-hand' ? 'mt-3' : 'sr-only'}>
                {state === 'copied' ? t('copied') : state === 'by-hand' ? tp('copy_by_hand') : ''}
            </p>
            {state === 'by-hand' && <CopyByHand text={text} />}
            {createPortal(
                <Sheet title={plain(p.title[locale])} mailbox={mailboxOf(p)} locale={locale} note={unsent ? t('unsent') : undefined} source={source} foot={foot}>
                    {result && (
                        <Part title={tp('indication')}>
                            <p className="text-[1.125rem] font-medium leading-snug">{result.title[locale]}</p>
                            {result.checklist && (
                                <dl className="mt-2 border-t border-rule-strong">
                                    {result.checklist.map(c => <Row key={c.label.en} name={c.label[locale]} narrow>{tp(`check_${c.status}`)}</Row>)}
                                </dl>
                            )}
                            <p className="mt-3 break-inside-avoid">{result.body[locale]}</p>
                            {result.points?.map(x => <p key={x.en} className="mt-2 break-inside-avoid border-l-2 border-rule-strong pl-3">{x[locale]}</p>)}
                        </Part>
                    )}
                    {recordRows(p, answers, locale, tp('not_answered')).map(s => (
                        <Part key={s.id} title={s.title}>
                            <dl className="border-t border-rule-strong">
                                {s.rows.map(r => <Row key={r.id} name={r.question}>{r.answer}</Row>)}
                            </dl>
                        </Part>
                    ))}
                </Sheet>,
                document.body,
            )}
        </section>
    )
}

// ───────────────────────────────────────── the printed sheet

function Sheet({ title, mailbox, note, source, foot, locale, children }: { title: string; mailbox: string; note?: string; source?: string; foot: string; locale: Locale; children: ReactNode }) {
    return (
        <div data-answer-sheet className="hidden bg-paper text-[0.875rem] leading-[1.5] text-ink print:block">
            <style>{PRINT_CSS}</style>
            <div className="flex items-end justify-between gap-8 border-b-2 border-brand pb-4">
                <Image src="/dejudom-associates-logo-ink.png" width={216} height={44} alt={CONTACT.firmName[locale]} loading="eager" unoptimized className="h-10 w-auto" />
                <p className="text-right tabular-nums">
                    {/* the logo is in English only */}
                    {CONTACT.firmName[locale] !== CONTACT.firmName.en && <>{CONTACT.firmName[locale]}<br /></>}
                    {CONTACT.phoneDisplay[locale]}<br />{mailbox}
                </p>
            </div>
            <h1 className="mt-6 text-[1.625rem]">{title}</h1>
            {note && <p className="mt-1">{note}</p>}
            {children}
            <div className="mt-7 break-inside-avoid border-t border-rule-strong pt-3 text-[0.8125rem]">
                {source && <p>{source}</p>}
                <p className={source ? 'mt-1' : undefined}>{foot}</p>
            </div>
        </div>
    )
}

function Part({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="mt-6">
            <h2 className="mb-2 break-after-avoid text-[1rem] leading-snug tracking-normal">{title}</h2>
            {children}
        </section>
    )
}

/** One question and answer, or one criterion and its status. */
function Row({ name, narrow, children }: { name: string; narrow?: boolean; children: ReactNode }) {
    return (
        <div className={`grid gap-x-6 border-b border-rule-strong py-2 ${narrow ? 'grid-cols-[1fr_auto]' : 'grid-cols-2'} break-inside-avoid`}>
            <dt>{name}</dt>
            <dd className={`whitespace-pre-line font-medium wrap-anywhere ${narrow ? 'text-right' : ''}`}>{children}</dd>
        </div>
    )
}

export default AnswerRecord
