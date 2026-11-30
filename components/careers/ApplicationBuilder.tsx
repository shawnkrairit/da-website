'use client'

import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Check, Copy } from 'lucide-react'
import { CONTACT } from '@/data/contact'
import {
    CAREER_DEPARTMENTS, DRAFT_LANG, DRAFT_NOTE, ROLES,
    draft, draftText, type Department, type DraftFields, type Piece, type Vacancy,
} from '@/data/careers'
import { GROUP_TITLES } from '@/data/people'
import { asLocale } from '@/lib/locale'
import { copyText, mailto, openDraft } from '@/lib/mailto'
import css from './careers.module.css'

type OpenVacancy = Pick<Vacancy, 'id' | 'title' | 'department' | 'role'>
type Missing = 'department' | 'role' | 'name'

const EMPTY: DraftFields = { department: '', role: '', name: '', about: '' }

/** One run of the letter: plain, waiting for an answer, or just answered (the ink settles from brass). */
function Run({ p }: { p: Piece }) {
    if (p.blank) return <span className={css.blank}>{p.text}</span>
    if (p.filled) return <span className={css.filled}>{p.text}</span>
    return p.text
}
/** a new choice is a new run, so its ink plays again; typing is not */
const runKey = (p: Piece, i: number) => `${i}${p.typed ? 'typed' : p.text}`

/**
 * Four questions on the left, the email they write on the right. Everything stays in this component's
 * memory: the link opens the visitor's own mail program, and nothing is sent or saved from here.
 */
export default function ApplicationBuilder({ vacancies, children }: { vacancies: OpenVacancy[]; children: ReactNode }) {
    const t = useTranslations('Site.careers')
    const locale = asLocale(useLocale())
    const lang = DRAFT_LANG[locale]
    const id = useId()
    const form = useRef<HTMLFormElement>(null)
    const fallback = useRef<HTMLTextAreaElement>(null)
    const [f, setF] = useState<DraftFields>(EMPTY)
    const [tried, setTried] = useState(false)
    const [status, setStatus] = useState<'' | 'copied' | 'long' | 'failed'>('')
    const [vacancyId, setVacancyId] = useState('')
    const set = (patch: Partial<DraftFields>) => { setF(prev => ({ ...prev, ...patch })); setStatus('') }

    // answers given before the script arrived (slow networks, a page the browser restored) reach the letter too
    useEffect(() => {
        const el = form.current
        if (!el) return
        const data = new FormData(el)
        const text = (k: string) => String(data.get(`${id}-${k}`) ?? '')
        const early: DraftFields = {
            department: text('department') as DraftFields['department'], role: text('role') as DraftFields['role'],
            name: text('name'), about: text('about'),
        }
        if (Object.values(early).some(Boolean)) queueMicrotask(() => setF(early))
    }, [id])

    // "Apply to this department" and "Apply" on a position fill the first answers on the way down the page
    useEffect(() => {
        const onClick = (e: globalThis.MouseEvent) => {
            const el = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-department], [data-vacancy]') : null
            if (!el) return
            const v = vacancies.find(x => x.id === el.dataset.vacancy)
            setVacancyId(v?.id ?? '')
            setF(prev => v
                ? { ...prev, department: v.department, role: v.role, vacancy: v.title[lang] }
                : { ...prev, department: el.dataset.department as Department, vacancy: undefined })
        }
        document.addEventListener('click', onClick)
        return () => document.removeEventListener('click', onClick)
    }, [vacancies, lang])

    const letter = draft(f, lang)
    const text = draftText(f, lang)
    const full = `${CONTACT.email}\n${text.subject}\n\n${text.body}`
    const missing: Missing[] = [
        ...(f.department ? [] : ['department' as const]),
        ...(f.role ? [] : ['role' as const]),
        ...(f.name.trim() ? [] : ['name' as const]),
    ]
    const done = [f.department, f.role, f.name.trim(), f.about.trim()].filter(Boolean).length / 4
    const err = (m: Missing) => (tried && missing.includes(m) ? t(m === 'department' ? 'err_dept' : `err_${m}`) : null)
    const vacancy = vacancies.find(v => v.id === vacancyId)

    const email = { to: CONTACT.email, ...text }
    const showFallback = () => {
        setStatus('failed')
        requestAnimationFrame(() => { fallback.current?.focus(); fallback.current?.select() })
    }
    /** Both buttons need the three answers first: show what is missing and go there. */
    const ready = () => {
        setTried(true)
        if (!missing.length) return true
        form.current?.querySelector<HTMLElement>(`[name="${id}-${missing[0]}"]`)?.focus()
        return false
    }
    const open = (e: MouseEvent<HTMLAnchorElement>) => {
        if (!ready()) { e.preventDefault(); return }
        openDraft(e, email, full, lang, copied => { if (copied) setStatus('long'); else showFallback() })
    }
    const copy = async () => {
        if (!ready()) return
        if (await copyText(full)) setStatus('copied'); else showFallback()
    }

    // an English letter on the Chinese page keeps the site's Latin type
    const face = lang === 'en' ? 'font-[family-name:var(--font-plex),sans-serif]' : ''
    const legend = 'mb-1 text-[1.125rem] font-medium'
    const errCls = 'mt-2 text-[0.9375rem] font-medium text-[#a3261c]'

    return (
        <div className="grid grid-cols-1 gap-x-12 gap-y-14 lg:grid-cols-12 lg:gap-x-6">
            <div className="lg:col-span-6">
                {children}
                <p data-builder className="mt-5 max-w-[42ch] text-lead text-ink-soft">{t('apply_lead')}</p>
                <form data-builder ref={form} noValidate onSubmit={e => e.preventDefault()} className="mt-[clamp(36px,4vw,64px)] space-y-11">
                    {vacancy && (
                        <p className="flex flex-wrap items-baseline gap-x-4 border-b border-gold pb-3">
                            <span className="text-ink-soft">{t('vac_for')}</span>
                            <span className="font-medium">{vacancy.title[locale]}</span>
                            <button type="button" className="ml-auto inline-flex min-h-11 cursor-pointer items-center underline decoration-rule-strong underline-offset-[4px]" onClick={() => { setVacancyId(''); set({ vacancy: undefined }) }}>{t('vac_clear')}</button>
                        </p>
                    )}
                    <div className="grid gap-x-10 gap-y-11 sm:grid-cols-2">
                        <fieldset role="radiogroup" aria-labelledby={`${id}-department`} aria-required aria-invalid={!!err('department') || undefined} aria-describedby={err('department') ? `${id}-department-err` : undefined}>
                            <legend id={`${id}-department`} className={legend}>{t('f_dept')}</legend>
                            {[...CAREER_DEPARTMENTS.map(d => ({ key: d.key as Department | 'any', label: GROUP_TITLES[d.key][locale] })), { key: 'any' as const, label: t('f_any') }].map(o => (
                                <label key={o.key} className={css.choice}>
                                    <input type="radio" name={`${id}-department`} value={o.key} checked={f.department === o.key} onChange={() => { setVacancyId(''); set({ department: o.key, vacancy: undefined }) }} />
                                    <span className="leading-snug">{o.label}</span>
                                </label>
                            ))}
                            {err('department') && <p id={`${id}-department-err`} className={errCls}>{err('department')}</p>}
                        </fieldset>
                        <fieldset role="radiogroup" aria-labelledby={`${id}-role`} aria-required aria-invalid={!!err('role') || undefined} aria-describedby={err('role') ? `${id}-role-err` : undefined}>
                            <legend id={`${id}-role`} className={legend}>{t('f_role')}</legend>
                            {ROLES.map(r => (
                                <label key={r} className={css.choice}>
                                    <input type="radio" name={`${id}-role`} value={r} checked={f.role === r} onChange={() => { setVacancyId(''); set({ role: r, vacancy: undefined }) }} />
                                    <span className="leading-snug">{t(`r_${r}`)}</span>
                                </label>
                            ))}
                            {err('role') && <p id={`${id}-role-err`} className={errCls}>{err('role')}</p>}
                            <p className="mt-3.5 text-[0.875rem] leading-snug text-ink-soft">{t('note_vacancy')}</p>
                        </fieldset>
                    </div>
                    <div>
                        <label htmlFor={`${id}-name`} className="text-[1.125rem] font-medium">{t('f_name')}</label>
                        <input id={`${id}-name`} name={`${id}-name`} type="text" autoComplete="name" maxLength={120} value={f.name} onChange={e => set({ name: e.target.value })} aria-required aria-invalid={!!err('name')} aria-describedby={err('name') ? `${id}-name-err` : undefined} className={css.field} />
                        {err('name') && <p id={`${id}-name-err`} className={errCls}>{err('name')}</p>}
                    </div>
                    <div>
                        <label htmlFor={`${id}-about`} className="text-[1.125rem] font-medium">{t('f_about')} <span className="font-normal text-ink-soft">({t('optional')})</span></label>
                        <p id={`${id}-about-hint`} className="mt-1 text-[0.9375rem] text-ink-soft">{t('f_about_hint')} {DRAFT_NOTE[locale]}</p>
                        <textarea id={`${id}-about`} name={`${id}-about`} rows={4} maxLength={700} value={f.about} onChange={e => set({ about: e.target.value })} aria-describedby={`${id}-about-hint`} className={css.field} />
                    </div>
                </form>
            </div>

            <div data-builder className="lg:col-span-6 lg:col-start-7 lg:pl-[clamp(0px,4vw,88px)]">
                <div className="lg:sticky lg:top-[calc(var(--nav-h)+clamp(16px,4svh,48px))]">
                    <section aria-label={t('draft_label')} className={`${css.sheet} rounded-sm`}>
                        <div className={css.progress} style={{ '--done': done } as CSSProperties} aria-hidden />
                        <dl className="px-[clamp(20px,3vw,44px)] pt-6 text-[0.9375rem]">
                            <div className="flex gap-3 border-b border-rule py-3 sm:gap-4">
                                <dt className="w-14 shrink-0 text-ink-soft sm:w-16">{t('to')}</dt>
                                <dd className="min-w-0 whitespace-nowrap max-[359px]:text-[0.875rem]">{CONTACT.email}</dd>
                            </div>
                            <div className="flex gap-3 border-b border-rule py-3 sm:gap-4">
                                <dt className="w-14 shrink-0 text-ink-soft sm:w-16">{t('subject')}</dt>
                                <dd lang={lang} className={`min-w-0 font-medium [overflow-wrap:anywhere] ${face}`}>{letter.subject.map((p, i) => <Run key={runKey(p, i)} p={p} />)}</dd>
                            </div>
                        </dl>
                        <div lang={lang} className={`space-y-[1.1em] px-[clamp(20px,3vw,44px)] pb-10 pt-8 text-[clamp(1.0625rem,1rem+0.25vw,1.25rem)] leading-[1.65] lg:min-h-[22rem] ${face}`}>
                            {letter.body.map((para, i) => (
                                <p key={i} className="whitespace-pre-line [overflow-wrap:anywhere]">{para.map((p, j) => <Run key={runKey(p, j)} p={p} />)}</p>
                            ))}
                        </div>
                        <div className="border-t border-rule px-[clamp(20px,3vw,44px)] py-5"><fieldset>
                            <legend className="flex items-center text-[0.9375rem] font-medium sm:float-left sm:mr-6 sm:min-h-11">{t('attach_title')}</legend>
                            <div className="flex flex-wrap gap-x-6">
                                {(['attach_cv', 'attach_letter'] as const).map(k => (
                                    <label key={k} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-[0.9375rem]">
                                        <input type="checkbox" className="size-5 cursor-pointer accent-brand" />{t(k)}
                                    </label>
                                ))}
                            </div>
                        </fieldset></div>
                    </section>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                        <a href={mailto(email)} onClick={open} className="btn inline-flex min-h-13 items-center rounded-sm bg-brand px-7 font-medium text-white hover:bg-brand-hover">{t('open')}</a>
                        <button type="button" onClick={copy} className="btn inline-flex min-h-13 cursor-pointer items-center gap-2.5 rounded-sm border border-rule-strong px-6 font-medium hover:border-brand">
                            {status === 'copied' ? <Check size={18} strokeWidth={1.75} aria-hidden /> : <Copy size={18} strokeWidth={1.75} aria-hidden />}
                            <span aria-live="polite">{status === 'copied' ? t('copied') : t('copy')}</span>
                        </button>
                    </div>
                    <p className="mt-4 max-w-[52ch] text-[0.9375rem] text-ink-soft">{t('note_store')}</p>
                    <p role="status" className="mt-2 text-[0.9375rem] font-medium empty:hidden">
                        {status === 'long' ? t('long_note') : status === 'failed' ? t('copy_failed') : ''}
                    </p>
                    {status === 'failed' && (
                        <textarea ref={fallback} readOnly rows={8} value={full} aria-label={t('draft_label')} className="mt-3 w-full rounded-sm border border-rule-strong bg-white p-4 text-[0.9375rem]" />
                    )}
                </div>
            </div>
        </div>
    )
}
