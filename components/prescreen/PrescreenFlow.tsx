'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Turnstile, useTurnstile } from 'react-turnstile'
import { ArrowRight, Check, ChevronDown, CircleHelp, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from '@/i18n/navigation'
import { answerText, prescreenBySlug, validate, visibleAnswers, visibleSteps, type Answers, type Outcome, type Prescreen, type Question, type Step } from '@/data/prescreens'
import { asLocale } from '@/lib/locale'
import { prepareHref } from '@/data/checklists/pages'
import { CONTACT, telHref } from '@/data/contact'
import { isEmail } from '@/lib/email-rule'
import DraftActions, { nowrap } from '@/components/form/DraftActions'
import SendLabel from '@/components/form/SendLabel'
import AnswerRecord from './AnswerRecord'
import { colon, mailboxOf, recordDraft } from './recordText'

type Locale = 'en' | 'th' | 'cn'

// the always-pass test key is used only outside production; production needs NEXT_PUBLIC_TURNSTILE_SITE_KEY
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || (process.env.NODE_ENV !== 'production' ? '1x00000000000000000000AA' : '')
const TURNSTILE_LANG: Record<string, 'en' | 'th' | 'zh-cn'> = { en: 'en', th: 'th', cn: 'zh-cn' }

const fieldCls = 'h-12 w-full rounded-sm border border-field bg-paper px-3.5 text-base text-ink placeholder:text-[#6b776a] outline-none transition-colors duration-150 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand aria-invalid:border-destructive'
const btnPrimary = 'inline-flex min-h-12 cursor-pointer items-center justify-center rounded-sm bg-brand px-6 font-medium text-white transition-[background-color,scale] duration-150 hover:bg-brand-hover active:scale-[0.97] disabled:cursor-default disabled:opacity-60'
const btnQuiet = 'inline-flex min-h-12 cursor-pointer items-center px-2 font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current'
const linkCls = 'font-medium text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-current'
const NO_CONTACT = { name: '', email: '', company: '', phone: '' }
/** shown only once the firm sets CONTACT.replyTime */
const REPLY_TIME = (CONTACT as { replyTime?: Partial<Record<Locale, string>> }).replyTime
/** how long to wait for the security check before offering email instead (a blocked network may never report an error) */
const CHECK_WAIT = 15_000
const noop = () => () => {}

// ───────────────────────────────────────── path, storage and history helpers

/** The furthest step, up to `target`, whose earlier steps are all complete. steps.length means "your details". */
function reachable(p: Prescreen, a: Answers, target: number) {
    const steps = visibleSteps(p, a)
    const last = Math.min(Math.max(target, 0), steps.length)
    const gap = steps.slice(0, last).findIndex(s => !validate({ ...p, steps: [s] }, a).ok)
    return gap === -1 ? last : gap
}

/**
 * Every prescreen starts at its first question (Shawn Krairit, 2 December 2026): nothing is kept between visits.
 * An earlier version kept answers in the tab under this key; they are cleared on arrival.
 */
const storageKey = (slug: string) => `prescreen:${slug}`

function forget(slug: string) {
    try { sessionStorage.removeItem(storageKey(slug)) } catch { /* nothing to clear */ }
}

/** What the visitor chose or typed in the first step before the page's scripts ran; React does not know about it yet. */
function typedSoFar(form: HTMLFormElement, p: Prescreen, uid: string): Answers {
    const data = new FormData(form)
    const early: Answers = {}
    for (const q of visibleSteps(p, {})[0].questions) {
        const values = data.getAll(`${uid}-${q.id}`).map(String).filter(v => v.trim())
        if (values.length) early[q.id] = q.kind === 'multi' ? values : values[0]
    }
    return early
}

/** Which step the current browser-history entry stands for (the entry the page was opened on is step 0). */
function historyStep(slug: string): number {
    const s = window.history.state as { prescreen?: string; prescreenStep?: number } | null
    return s?.prescreen === slug && typeof s.prescreenStep === 'number' ? s.prescreenStep : 0
}

/** One history entry per step, so the browser's Back button goes back a step. Same URL on purpose. */
function pushSteps(slug: string, from: number, to: number) {
    for (let i = from + 1; i <= to; i++) window.history.pushState({ prescreen: slug, prescreenStep: i }, '')
}

/** Put the visitor on one question: its chosen option or field, with the whole question in view. */
function focusQuestion(id: string): boolean {
    const el = document.getElementById(id)
    if (!el) return false
    const group = el.closest('fieldset') ?? el.parentElement ?? el
    const target = group.querySelector<HTMLElement>('input:checked') ?? el
    target.focus({ preventScroll: true })
    requestAnimationFrame(() => group.scrollIntoView({ block: group.offsetHeight > window.innerHeight * 0.8 ? 'start' : 'center', behavior: 'instant' }))
    return true
}

/** Rough text width in ems: Chinese characters are square, Thai marks above and below take no width. */
const ems = (s: string) => [...s.replace(/[\u2060\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, '')].reduce((n, c) => n + (/[\u3000-\u9fff\uff00-\uffef]/.test(c) ? 1 : 0.55), 0)

/** Three short options share one row when every label fits two lines of the narrowest column (about 7.5em); otherwise they stack. */
const fitsRow = (q: Question, locale: Locale) =>
    q.kind === 'single' && q.options.length === 3 && q.options.every(o => ems(o.label[locale]) <= 12.5)

// ───────────────────────────────────────── the flow

/** A short stepped questionnaire. The last step collects contact details and consent; the server re-validates everything. */
function PrescreenFlow({ slug }: { slug: string }) {
    const p = prescreenBySlug(slug)!
    const t = useTranslations('Site.prescreen')
    const tf = useTranslations('ContactForm')
    const locale = asLocale(useLocale())
    const uid = useId()
    const turnstile = useTurnstile()
    const reduce = useReducedMotion()
    // the server markup and the hydrating render agree (false); Continue works only once scripts run
    const hydrated = useSyncExternalStore(noop, () => true, () => false)

    const [answers, setAnswers] = useState<Answers>({})
    // dir: 1 forward, -1 back, 0 before the visitor has moved (first paint and restore: no animation)
    const [nav, setNav] = useState({ step: 0, dir: 0 })
    // the answers at the last move between steps: the step list and "of M" follow these, so the
    // count does not jump while someone is still answering; it changes only when the route does
    const [committed, setCommitted] = useState<Answers>({})
    const [editing, setEditing] = useState(false)
    const [missing, setMissing] = useState<string[]>([])
    const [contact, setContact] = useState(NO_CONTACT)
    const [consent, setConsent] = useState({ data: false, notAdvice: false })
    // fields that failed the last attempt to send; each clears as soon as it is changed
    const [flagged, setFlagged] = useState<string[]>([])
    // "Start again" was used: the notice stays until the next step, the old answers (in memory only) until the next answer
    const [cleared, setCleared] = useState(false)
    const [undo, setUndo] = useState<{ answers: Answers; contact: typeof NO_CONTACT; consent: typeof consent; step: number } | null>(null)
    // coming back from Edit, the list of answers is open on phones too
    const [openReview, setOpenReview] = useState(false)
    const [cfToken, setCfToken] = useState<string | null>(null)
    const [checkFailed, setCheckFailed] = useState(!SITE_KEY)
    const [retrying, setRetrying] = useState(false)
    // > 0 once the visitor has retried a check that never loaded: it is then loaded by hand
    const [ownCheck, setOwnCheck] = useState(0)
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'needs-check'>('idle')
    // false while no delivery channel is connected (see lib/enquiries.ts): the last screen then says so
    const [delivered, setDelivered] = useState(false)

    const headingRef = useRef<HTMLHeadingElement>(null)
    const cardRef = useRef<HTMLDivElement>(null)
    const noticeRef = useRef<HTMLParagraphElement>(null)
    const formRef = useRef<HTMLFormElement>(null)
    const early = useRef<Answers>({})
    const focusNext = useRef<string | null>(null)
    const fallbackRef = useRef<HTMLDivElement>(null)
    const sendRef = useRef<HTMLButtonElement>(null)
    const checkSeen = useRef(false)

    const { step, dir } = nav
    const steps = visibleSteps(p, answers)
    const onDetails = step >= steps.length
    const current = steps[step]
    const path = visibleSteps(p, step === 0 && !p.steps.some(s => s.when) ? answers : committed)
    const total = path.length + 1 // + the last step
    // the number of steps is known once the first step, which chooses the route, has been answered
    const routeKnown = step > 0 || !p.steps.some(s => s.when) || validate({ ...p, steps: [p.steps[0]] }, committed).ok
    const lastTitle = t(p.showsIndication ? 'last_step_result' : 'last_step')

    // what is on screen: a step, or the confirmation
    const view = status === 'sent' ? 'sent' : step
    const shownView = useRef<number | 'sent'>(view)

    const move = (to: number) => {
        setMissing([])
        setCleared(false)
        setUndo(null)
        setCommitted(answers)
        if (to >= steps.length) setEditing(false)
        setNav(n => ({ step: to, dir: to >= n.step ? 1 : -1 }))
    }

    // keep what was filled in before the scripts arrived: read before React paints its own empty fields over it
    useLayoutEffect(() => {
        if (!formRef.current) return
        early.current = typedSoFar(formRef.current, prescreenBySlug(slug)!, uid)
        if (Object.keys(early.current).length) queueMicrotask(() => setAnswers(a => ({ ...early.current, ...a })))
    }, [slug, uid])

    // every visit starts at the first question: clear what an earlier version kept, and after a reload in the
    // middle, make this history entry step 0 again so Back leaves the page instead of walking through empty steps
    useEffect(() => {
        forget(slug)
        if (historyStep(slug) > 0) window.history.replaceState({ ...(window.history.state ?? {}), prescreen: slug, prescreenStep: 0 }, '')
    }, [slug])

    // a page the browser kept for its Back button comes back as it was left: start it again from the first question
    useEffect(() => {
        const onShow = (e: PageTransitionEvent) => {
            if (!e.persisted) return
            setAnswers({})
            setCommitted({})
            setContact(NO_CONTACT)
            setConsent({ data: false, notAdvice: false })
            setFlagged([])
            setMissing([])
            setEditing(false)
            setOpenReview(false)
            setUndo(null)
            setCleared(false)
            setCfToken(null)
            setStatus('idle')
            shownView.current = 0
            setNav({ step: 0, dir: 0 })
            formRef.current?.reset()
            if (historyStep(slug) > 0) window.history.replaceState({ ...(window.history.state ?? {}), prescreen: slug, prescreenStep: 0 }, '')
        }
        window.addEventListener('pageshow', onShow)
        return () => window.removeEventListener('pageshow', onShow)
    }, [slug])

    // browser Back and Forward move between steps
    useEffect(() => {
        if (status === 'sent') return
        const onPop = () => {
            const to = reachable(p, answers, historyStep(slug))
            setMissing([])
            setCommitted(answers)
            if (to >= visibleSteps(p, answers).length) setEditing(false)
            setNav(n => (n.step === to ? n : { step: to, dir: to > n.step ? 1 : -1 }))
        }
        window.addEventListener('popstate', onPop)
        return () => window.removeEventListener('popstate', onPop)
    }, [p, slug, answers, status])

    // when the step (or the confirmation) really changed: focus its heading, then bring the card into view.
    // Comparing with the last view shown, rather than counting renders, survives StrictMode's double effect.
    useEffect(() => {
        if (shownView.current === view) return
        shownView.current = view
        // Edit on one answer goes to that question, not to the top of its step
        const q = focusNext.current
        focusNext.current = null
        if (q && focusQuestion(q)) return
        headingRef.current?.focus({ preventScroll: true })
        // next frame: after the browser has restored its own scroll position on Back. Instant, as in the finder:
        // the new step is already drawn, and a smooth scroll would stream it past while it slides in
        requestAnimationFrame(() => cardRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' }))
    }, [view])

    // after "Start again": put the visitor on the notice that offers the answers back (runs after the effect above)
    useEffect(() => {
        if (!cleared) return
        noticeRef.current?.focus({ preventScroll: true })
        requestAnimationFrame(() => {
            const card = cardRef.current
            if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: 'start', behavior: 'instant' })
        })
    }, [cleared])

    // leaving the page ends the offer, also when the browser keeps the page for its Back button
    useEffect(() => {
        if (!undo) return
        const onHide = () => { setUndo(null); setCleared(false) }
        window.addEventListener('pagehide', onHide)
        return () => window.removeEventListener('pagehide', onHide)
    }, [undo])

    // no answer from the security check for a while: offer email and copy instead of waiting for ever
    useEffect(() => {
        if (!SITE_KEY || !onDetails || status === 'sent') return
        checkSeen.current = false
        const id = window.setTimeout(() => { if (!checkSeen.current) setCheckFailed(true) }, CHECK_WAIT)
        return () => window.clearTimeout(id)
    }, [onDetails, status === 'sent']) // eslint-disable-line react-hooks/exhaustive-deps -- once per visit to the last step

    const set = (id: string, v: string | string[]) => {
        setAnswers(a => ({ ...a, [id]: v }))
        setMissing(m => m.filter(x => x !== id))
        setUndo(null)
    }

    const next = () => {
        const r = validate({ ...p, steps: [current] }, answers)
        if (!r.ok) {
            setMissing(r.missing)
            document.getElementById(`${uid}-${r.missing[0]}`)?.focus()
            return
        }
        const to = editing ? reachable(p, answers, steps.length) : step + 1
        pushSteps(slug, step, to)
        move(to)
    }

    const backTo = (to: number) => {
        // our own history entries: step back through them, and popstate moves the form
        if (historyStep(slug) === step && step > to) window.history.go(to - step)
        else move(to)
    }

    const edit = (to: number, questionId: string) => {
        focusNext.current = `${uid}-${questionId}`
        setEditing(true)
        setOpenReview(true)
        backTo(to)
    }

    /** Clear everything typed here and in this tab's storage. What was typed stays in memory, for one undo. */
    const restart = () => {
        forget(slug)
        setUndo({ answers, contact, consent, step })
        setCleared(true)
        setAnswers({})
        setCommitted({})
        setContact(NO_CONTACT)
        setConsent({ data: false, notAdvice: false })
        setFlagged([])
        setMissing([])
        setEditing(false)
        setOpenReview(false)
        setCfToken(null)
        setStatus('idle')
        setNav({ step: 0, dir: step > 0 ? -1 : 0 })
        const n = historyStep(slug)
        if (n > 0) window.history.go(-n)
    }

    /** Put back what "Start again" cleared. */
    const restore = () => {
        if (!undo) return
        setAnswers(undo.answers)
        setCommitted(undo.answers)
        setContact(undo.contact)
        setConsent(undo.consent)
        setMissing([])
        setCleared(false)
        setUndo(null)
        setNav({ step: undo.step, dir: undo.step > 0 ? 1 : 0 })
        // on the same step the heading takes focus here; on another step the view effect does it
        if (undo.step === step) headingRef.current?.focus()
        pushSteps(slug, historyStep(slug), undo.step)
    }

    const hideCompany = p.hideCompany?.(answers) ?? false
    const contactKeys = (['name', 'email', 'company', 'phone'] as const).filter(k => k !== 'company' || !hideCompany)
    const unflag = (k: string) => setFlagged(f => f.filter(x => x !== k))

    // the security check, whichever way it was loaded
    const onCheckLoad = () => { checkSeen.current = true; setCheckFailed(false) }
    const onCheckPass = (token: string) => {
        checkSeen.current = true
        // the fallback block goes away: do not drop keyboard focus with it
        const hadFocus = fallbackRef.current?.contains(document.activeElement)
        setCfToken(token)
        setCheckFailed(false)
        setRetrying(false)
        setStatus(s => (s === 'needs-check' ? 'idle' : s))
        if (hadFocus) requestAnimationFrame(() => sendRef.current?.focus())
    }
    const onCheckFail = () => { checkSeen.current = true; setCfToken(null); setCheckFailed(true); setRetrying(false) }
    const retryCheck = () => {
        setRetrying(true)
        setCfToken(null)
        window.setTimeout(() => setRetrying(false), CHECK_WAIT)
        try {
            if (!turnstile || ownCheck > 0) throw new Error()
            turnstile.reset()
        } catch {
            setOwnCheck(n => n + 1)
        }
    }

    const unticked = () => [...(consent.data ? [] : ['k-data']), ...(consent.notAdvice ? [] : ['k-notAdvice'])]
    /** Marks what is missing and goes to the first of it. */
    const complete = (bad: string[]) => {
        setFlagged(bad)
        if (bad.length) document.getElementById(`${uid}-${bad[0]}`)?.focus()
        return bad.length === 0
    }

    const submit = async () => {
        if (status === 'sending' || checkFailed) return
        const ok = complete([
            ...(contact.name.trim() ? [] : ['c-name']),
            ...(isEmail(contact.email) ? [] : ['c-email']),
            ...unticked(),
        ])
        if (!ok) return
        if (!cfToken) { setStatus('needs-check'); return }
        setStatus('sending')
        try {
            const res = await fetch('/api/prescreen', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    slug, locale, answers: visibleAnswers(p, answers), consent: { data: true, notAdvice: true }, cfToken,
                    contact: { name: contact.name.trim(), email: contact.email.trim(), company: (!hideCompany && contact.company) || undefined, phone: contact.phone || undefined },
                }),
            })
            if (!res.ok) throw new Error()
            const reached = (await res.json()).delivered === true
            setDelivered(reached)
            setStatus('sent')
            if (reached) forget(slug)
            // rewind to the entry the page opened on, so Back leaves the page instead of replaying the steps
            const n = historyStep(slug)
            if (n > 0) window.history.go(-n)
        } catch {
            setStatus('error')
            setCfToken(null)
            turnstile?.reset()
        }
    }

    const outcome = p.evaluate(answers)
    const firstStep = p.firstStep[locale]

    const record = <AnswerRecord p={p} answers={answers} outcome={outcome} locale={locale} unsent={!(status === 'sent' && delivered)} />

    // ───────────────────────────────────────── not delivered: a preview build with no channel connected
    if (status === 'sent' && !delivered) {
        const draft = recordDraft(p, answers, locale, t('not_answered'))
        return (
            <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-12">
            <div ref={cardRef} className="scroll-mt-2 rounded-sm border border-rule-strong bg-paper p-6 sm:p-10 lg:col-span-8 lg:col-start-5">
                <h2 ref={headingRef} tabIndex={-1} className="text-title outline-none">{t('preview_title')}</h2>
                <p className="mb-6 mt-3 max-w-[60ch]">
                    {t.rich('preview_body', { email: draft.to, phone: CONTACT.phoneDisplay[locale], tel: telLink, mail: nowrap })}
                </p>
                <DraftActions draft={draft} text={draft.body} labels={{ open: t('email_answers'), copied: t('copied'), long: t('long'), byHand: t('copy_by_hand') }} />
                <PrepareNext slug={slug} answers={answers} />
                <div className="mt-8 border-t border-rule pt-6">{record}</div>
            </div>
            </div>
        )
    }

    // ───────────────────────────────────────── sent
    if (status === 'sent') {
        return (
            <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-12">
            <div ref={cardRef} className="scroll-mt-2 rounded-sm border border-rule-strong bg-paper p-6 sm:p-10 lg:col-span-8 lg:col-start-5">
                <p id={`${uid}-sent`} className="flex items-center gap-2 text-[0.9375rem] font-medium text-brand"><Check size={18} aria-hidden />{t('sent')}</p>
                {/* the heading takes focus: it says that the prescreen went, as well as the result */}
                <h2 ref={headingRef} tabIndex={-1} aria-describedby={`${uid}-sent`} className="mt-3 text-title outline-none">{outcome.title[locale]}</h2>
                <p className="mt-3 max-w-[60ch]">{outcome.body[locale]}</p>
                {outcome.points && (
                    <ul className="mt-4 flex flex-col gap-1.5">
                        {outcome.points.map(pt => <li key={pt.en} className="border-l-2 border-brand pl-3">{pt[locale]}</li>)}
                    </ul>
                )}
                <p className="mt-4">{t('sent_to', { email: contact.email })}</p>
                <PrepareNext slug={slug} answers={answers} />
                <div className="mt-8 border-t border-rule pt-6">{record}</div>
                <NextSteps firstStep={firstStep} />
            </div>
            </div>
        )
    }

    // ───────────────────────────────────────── steps
    return (
        <div className="grid grid-cols-1 gap-x-6 gap-y-6 lg:grid-cols-12">
            {/* step list (desktop) */}
            <div className="hidden lg:sticky lg:top-[calc(var(--nav-h)+24px)] lg:col-span-4 lg:row-span-2 lg:block lg:self-start">
                <ol>
                    {[...path.map(x => x.title[locale]), lastTitle].map((title, i) => {
                        const row = (
                            <>
                                <span aria-hidden className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[0.75rem] tabular-nums ${i < step ? 'bg-brand text-white' : i === step ? 'border border-brand text-brand' : 'border border-rule-strong'}`}>
                                    {i < step ? <Check size={13} /> : routeKnown || i === step ? i + 1 : ''}
                                </span>
                                {title}
                            </>
                        )
                        return (
                            <li key={title} aria-current={i === step ? 'step' : undefined} className={`border-l-2 ${i === step ? 'border-brand font-medium' : i < step ? 'border-rule-strong' : 'border-rule'}`}>
                                {i < step
                                    ? <button type="button" onClick={() => backTo(i)} className="flex min-h-12 w-full cursor-pointer items-center gap-3 pl-4 text-left underline decoration-transparent underline-offset-4 hover:decoration-current">{row}</button>
                                    : <span className="flex min-h-12 items-center gap-3 pl-4">{row}</span>}
                            </li>
                        )
                    })}
                </ol>
                <p className="mt-4">{t.rich('or_call', { phone: CONTACT.phoneDisplay[locale], tel: telLink })}</p>
            </div>

            <div ref={cardRef} className="scroll-mt-2 rounded-sm border border-rule-strong bg-paper p-6 sm:p-8 lg:col-span-8">
                {/* method="post": even a native submit can never put answers into the web address */}
                {/* autoComplete off: the browser does not bring back answers that "Start again" cleared */}
                <form ref={formRef} method="post" noValidate autoComplete="off" onSubmit={e => { e.preventDefault(); if (onDetails) submit(); else next() }}>
                    {cleared && (
                        <div className="mb-5 flex flex-wrap items-center gap-x-3 rounded-sm bg-tint px-4 py-3">
                            <p ref={noticeRef} tabIndex={-1} className="outline-none">{t('cleared')}</p>
                            {/* hidden rather than removed once an answer is given, so the questions below do not jump */}
                            <button type="button" onClick={restore} className={`${linkCls} inline-flex min-h-11 cursor-pointer items-center ${undo ? '' : 'invisible'}`}>{t('restore_answers')}</button>
                        </div>
                    )}

                    {/* progress */}
                    <p className="tabular-nums">{routeKnown ? t('step_of', { n: step + 1, total }) : t('step_only', { n: step + 1 })}</p>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-stone" aria-hidden>
                        {routeKnown
                            ? <div className="h-full origin-left bg-brand transition-[scale] duration-300" style={{ scale: `${(step + 1) / total} 1` }} />
                            : <div className="h-full w-1/4 bg-linear-to-r from-brand to-transparent" />}
                    </div>

                    <motion.div
                        key={step}
                        initial={dir === 0 || reduce ? false : { opacity: 0, transform: `translateX(${16 * dir}px)` }}
                        animate={{ opacity: 1, transform: 'translateX(0px)' }}
                        transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                    >
                        {!onDetails && (
                            <>
                                <h2 ref={headingRef} tabIndex={-1} className="mt-5 text-h3 outline-none">{current.title[locale]}</h2>
                                <div className="mt-4 flex flex-col gap-7">
                                    {current.questions.map(q => (
                                        <QuestionField key={q.id} q={q} uid={uid} locale={locale} value={answers[q.id]} invalid={missing.includes(q.id)} note={q.kind === 'text' && q.multiline ? t('privacy_line') : undefined} onChange={v => set(q.id, v)} />
                                    ))}
                                </div>
                            </>
                        )}

                        {onDetails && (
                            <>
                                <h2 ref={headingRef} tabIndex={-1} className={`mt-5 text-ink outline-none ${p.showsIndication ? 'text-title' : 'text-h3'}`}>{lastTitle}</h2>
                                {/* the result, shown before we ask who you are */}
                                {p.showsIndication && <Indication outcome={outcome} locale={locale} source={p.source?.[locale]} />}

                                <div className="mt-5 flex flex-col gap-5">
                                    <Review steps={steps} answers={answers} locale={locale} defaultOpen={openReview} onEdit={edit} onRestart={restart} />

                                    {record}

                                    <h3 className="mt-4 text-h3">{t('send_firm')}</h3>
                                    <p className="-mt-2 text-[0.9375rem] text-ink-soft">{t('privacy_note')}</p>
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        {contactKeys.map(k => {
                                            const required = k === 'name' || k === 'email'
                                            const bad = flagged.includes(`c-${k}`)
                                            return (
                                                <div key={k}>
                                                    <label htmlFor={`${uid}-c-${k}`} className="font-medium">
                                                        {t(k)}{!required && <Optional />}
                                                    </label>
                                                    <input
                                                        id={`${uid}-c-${k}`}
                                                        type={k === 'email' ? 'email' : k === 'phone' ? 'tel' : 'text'}
                                                        inputMode={k === 'email' ? 'email' : k === 'phone' ? 'tel' : undefined}
                                                        autoComplete={{ name: 'name', email: 'email', company: 'organization', phone: 'tel' }[k]}
                                                        value={contact[k]}
                                                        maxLength={k === 'phone' ? 50 : 200}
                                                        onChange={e => { setContact(c => ({ ...c, [k]: e.target.value })); unflag(`c-${k}`) }}
                                                        required={required}
                                                        aria-required={required || undefined}
                                                        aria-invalid={bad || undefined}
                                                        aria-describedby={bad ? `${uid}-c-${k}-err` : undefined}
                                                        className={`mt-1.5 ${fieldCls}`}
                                                    />
                                                    {bad && <p id={`${uid}-c-${k}-err`} role="alert" className="mt-1.5 text-[0.875rem] text-destructive">{k === 'email' ? tf('err_email') : tf('err_name')}</p>}
                                                </div>
                                            )
                                        })}
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        {(['data', 'notAdvice'] as const).map(k => {
                                            const bad = flagged.includes(`k-${k}`)
                                            return (
                                                <label key={k} className="flex min-h-11 cursor-pointer gap-3 text-[0.9375rem] leading-normal text-ink">
                                                    <input
                                                        id={`${uid}-k-${k}`}
                                                        type="checkbox"
                                                        checked={consent[k]}
                                                        onChange={e => { setConsent(c => ({ ...c, [k]: e.target.checked })); unflag(`k-${k}`) }}
                                                        required
                                                        aria-required
                                                        aria-invalid={bad || undefined}
                                                        aria-describedby={bad ? `${uid}-k-err` : undefined}
                                                        className="mt-0.5 size-5 shrink-0 cursor-pointer accent-brand"
                                                    />
                                                    <span>
                                                        {k === 'data'
                                                            ? <>
                                                                {t.rich('consent_data', { email: CONTACT.email, mail: nowrap, policy: c => <a href={`/${locale}/privacy-policy`} target="_blank" rel="noopener" className="underline underline-offset-[4px]">{c}</a> })}
                                                                {p.consentExtra && `${locale === 'cn' ? '' : ' '}${p.consentExtra[locale]}`}
                                                            </>
                                                            : t('consent_advice')}
                                                    </span>
                                                </label>
                                            )
                                        })}
                                        {flagged.some(k => k.startsWith('k-')) && <p id={`${uid}-k-err`} role="alert" className="text-[0.875rem] text-destructive">{t('consent_required')}</p>}
                                    </div>

                                    {SITE_KEY && (ownCheck === 0 ? (
                                        <Turnstile
                                            sitekey={SITE_KEY}
                                            language={TURNSTILE_LANG[locale]}
                                            onLoad={onCheckLoad}
                                            onVerify={onCheckPass}
                                            onExpire={() => setCfToken(null)}
                                            onError={onCheckFail}
                                            onTimeout={onCheckFail}
                                            theme="light"
                                            // the check's own size from the start, so Send does not move when it appears
                                            fixedSize={!checkFailed}
                                        />
                                    ) : (
                                        <OwnCheck key={ownCheck} language={TURNSTILE_LANG[locale]} onPass={onCheckPass} onFail={onCheckFail} onExpire={() => setCfToken(null)} />
                                    ))}
                                    {checkFailed && (
                                        <div ref={fallbackRef}>
                                            <CheckFallback p={p} answers={answers} locale={locale} ready={() => complete(unticked())} retrying={retrying} onRetry={SITE_KEY ? retryCheck : undefined} />
                                        </div>
                                    )}
                                    {status === 'needs-check' && !checkFailed && <p role="alert" className="text-[0.9375rem]">{tf('verify_first')}</p>}
                                    {status === 'error' && <p role="alert" className="text-[0.9375rem] text-destructive">{tf('error')}</p>}
                                </div>
                            </>
                        )}
                    </motion.div>

                    <div className="mt-8 border-t border-rule pt-6">
                        {onDetails && (
                            <p className="mb-5 max-w-[60ch]">
                                {t('send_note')}
                                {REPLY_TIME?.[locale] && ` ${REPLY_TIME[locale]}`}
                            </p>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            {step > 0 ? <button type="button" onClick={() => backTo(step - 1)} className={btnQuiet}>{t('back')}</button> : <span />}
                            {onDetails
                                ? <button ref={sendRef} type="submit" disabled={status === 'sending' || checkFailed} aria-describedby={checkFailed ? `${uid}-paused` : undefined} className={btnPrimary}><SendLabel busy={status === 'sending'} idle={t('submit')} sending={t('submitting')} /></button>
                                : <button type="submit" disabled={!hydrated} className={btnPrimary}>{editing ? t('save') : t('next')}</button>}
                            <span role="status" className="sr-only">{onDetails && status === 'sending' ? t('submitting') : ''}</span>
                        </div>
                        {!onDetails && (
                            <noscript>
                                <p className="mt-3 text-[0.9375rem] sm:text-right">
                                    {t.rich('noscript', {
                                        phone: CONTACT.phoneDisplay[locale],
                                        email: mailboxOf(p),
                                        tel: telLink,
                                        mail: chunks => <a href={`mailto:${mailboxOf(p)}`} className={`${linkCls} whitespace-nowrap`}>{chunks}</a>,
                                    })}
                                </p>
                            </noscript>
                        )}
                        {onDetails && checkFailed && <p id={`${uid}-paused`} className="mt-3 sm:text-right">{t('send_paused')}</p>}
                        <p className="mt-4 lg:hidden">{t.rich('or_call', { phone: CONTACT.phoneDisplay[locale], tel: telLink })}</p>
                    </div>
                </form>
            </div>

            <div className="lg:col-span-8 lg:col-start-5">
                <NextSteps firstStep={firstStep} />
            </div>
        </div>
    )
}

// ───────────────────────────────────────── parts

const telLink = (chunks: ReactNode) => <a href={telHref} className={`${linkCls} whitespace-nowrap`}>{chunks}</a>

/** "(optional)", with full-width brackets in Chinese */
function Optional() {
    const t = useTranslations('Site.prescreen')
    const cn = useLocale() === 'cn'
    return <span className="font-normal text-ink-soft">{cn ? `（${t('optional')}）` : ` (${t('optional')})`}</span>
}

const TONE = {
    likely: 'border-brand bg-tint',
    review: 'border-rule-strong bg-tint',
    unlikely: 'border-[#9a6b2f] bg-[#fbf6ee]',
}

const CHECK_ICON = {
    met: { Icon: Check, cls: 'bg-brand text-white' },
    check: { Icon: CircleHelp, cls: 'border border-rule-strong bg-paper text-ink' },
    not: { Icon: X, cls: 'bg-[#8a5a1f] text-white' },
}

/** After the prescreen: the checklist of documents for the application itself, on the visitor's own category where it has one. */
function PrepareNext({ slug, answers }: { slug: string; answers: Answers }) {
    const t = useTranslations('Site.prescreen')
    const href = prepareHref(slug, answers)
    if (!href) return null
    return (
        <div className="mt-8 border-t-2 border-gold bg-tint p-5">
            <Link href={href} className="inline-flex min-h-11 items-center gap-2 text-[1.0625rem] font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                {t('prepare_next')}<ArrowRight size={18} strokeWidth={1.5} aria-hidden />
            </Link>
            <p className="mt-1 max-w-[60ch] text-[0.9375rem] text-ink-soft">{t('prepare_next_body')}</p>
        </div>
    )
}

function Indication({ outcome, locale, source }: { outcome: Outcome; locale: Locale; source?: string }) {
    const t = useTranslations('Site.prescreen')
    return (
        <div className={`mt-4 rounded-sm border-l-4 p-5 text-ink ${TONE[outcome.tone]}`}>
            <p className="font-medium">{t('indication')}</p>
            <p className="mt-1 text-[1.375rem] font-medium leading-snug">{outcome.title[locale]}</p>
            {outcome.checklist && (
                <ul className="mt-4 border-t border-rule-strong">
                    {outcome.checklist.map(c => {
                        const { Icon, cls } = CHECK_ICON[c.status]
                        return (
                            <li key={c.label.en} className="grid grid-cols-[1.5rem_1fr] gap-x-3 border-b border-rule-strong py-2.5 sm:grid-cols-[1.5rem_1fr_auto]">
                                <span aria-hidden className={`mt-0.5 flex size-5 items-center justify-center rounded-full ${cls}`}><Icon size={13} /></span>
                                <span>{c.label[locale]}</span>
                                <span className="col-start-2 font-medium sm:col-start-3 sm:text-right">{t(`check_${c.status}`)}</span>
                            </li>
                        )
                    })}
                </ul>
            )}
            <p className="mt-4">{outcome.body[locale]}</p>
            {outcome.points && outcome.points.length > 0 && (
                <ul className="mt-3 flex flex-col gap-2">
                    {outcome.points.map(pt => <li key={pt.en} className="border-l-2 border-rule-strong pl-3">{pt[locale]}</li>)}
                </ul>
            )}
            {source && <p className="mt-4 text-[0.9375rem]">{t('source', { source })}</p>}
        </div>
    )
}

/** The optional last question: while it is empty, the list of answers invites a note instead of reporting a gap. */
const NOTE_ID = 'notes'

/** Every answer, each with a way back to its question. Open on wide screens, and after Edit; never part of the server markup. */
function Review({ steps, answers, locale, defaultOpen, onEdit, onRestart }: { steps: Step[]; answers: Answers; locale: Locale; defaultOpen: boolean; onEdit: (step: number, questionId: string) => void; onRestart: () => void }) {
    const t = useTranslations('Site.prescreen')
    const [open, setOpen] = useState(() => defaultOpen || window.matchMedia('(min-width: 1024px)').matches)
    const rows = steps.flatMap((s, i) => s.questions.map(q => ({ q, step: i, text: answerText(q, answers[q.id], locale) })))
    const answered = rows.filter(r => r.text).length
    const blank = rows.filter(r => !r.text && r.q.id !== NOTE_ID).length
    return (
        <details open={open} onToggle={e => setOpen(e.currentTarget.open)} className="group rounded-sm border border-rule-strong">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 font-medium [&::-webkit-details-marker]:hidden">
                {/* one text node and no flex gap: the bracket follows the count as in a sentence */}
                {`${t('check_answers', { n: answered })}${blank ? t('left_blank', { n: blank }) : ''}`}
                <ChevronDown size={18} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <ul className="border-t border-rule px-4">
                {rows.map(({ q, step, text }) => {
                    const add = !text && q.id === NOTE_ID
                    return (
                    <li key={q.id} className="flex items-start justify-between gap-4 border-b border-rule py-2.5">
                        <div className="min-w-0 pt-1.5">
                            <p>{q.label[locale]}</p>
                            {!add && <p className="whitespace-pre-line break-words font-medium">{text || <span className="font-normal text-ink-soft">{t('not_answered')}</span>}</p>}
                        </div>
                        <button type="button" onClick={() => onEdit(step, q.id)} aria-label={add ? `${t('add_note')}${colon(locale)}${q.label[locale]}` : t('edit_q', { question: q.label[locale] })} className="inline-flex min-h-11 shrink-0 cursor-pointer items-center px-2 font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                            {t(add ? 'add_note' : 'edit')}
                        </button>
                    </li>
                    )
                })}
            </ul>
            <button type="button" onClick={onRestart} className="inline-flex min-h-12 cursor-pointer items-center px-4 font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">{t('start_again')}</button>
        </details>
    )
}

type TurnstileGlobal = { render: (el: HTMLElement, o: Record<string, unknown>) => string; remove: (id: string) => void }
const turnstileGlobal = () => (window as unknown as { turnstile?: TurnstileGlobal }).turnstile

/** The security check loaded by hand: react-turnstile gives up for good once its script has failed. */
function OwnCheck({ language, onPass, onFail, onExpire }: { language: string; onPass: (token: string) => void; onFail: () => void; onExpire: () => void }) {
    const box = useRef<HTMLDivElement>(null)
    const on = useRef({ onPass, onFail, onExpire })
    useEffect(() => { on.current = { onPass, onFail, onExpire } })
    useEffect(() => {
        let gone = false
        let widget = ''
        const render = () => {
            const api = turnstileGlobal()
            if (gone || !box.current || !api) return
            widget = api.render(box.current, {
                sitekey: SITE_KEY, language, theme: 'light',
                callback: (token: string) => on.current.onPass(token),
                'error-callback': () => on.current.onFail(),
                'timeout-callback': () => on.current.onFail(),
                'expired-callback': () => on.current.onExpire(),
            })
        }
        if (turnstileGlobal()) render()
        else {
            const script = document.createElement('script')
            script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
            script.onload = render
            script.onerror = () => { script.remove(); if (!gone) on.current.onFail() }
            document.head.appendChild(script)
        }
        return () => { gone = true; if (widget) turnstileGlobal()?.remove(widget) }
    }, [language])
    return <div ref={box} />
}

/** The security check did not load: the answers can still be emailed or copied. Nothing goes into a web address. */
function CheckFallback({ p, answers, locale, ready, retrying, onRetry }: { p: Prescreen; answers: Answers; locale: Locale; ready: () => boolean; retrying: boolean; onRetry?: () => void }) {
    const t = useTranslations('Site.prescreen')
    const draft = recordDraft(p, answers, locale, t('not_answered'))
    return (
        <div className="rounded-sm border border-rule-strong bg-tint p-4">
            <p role="alert" className="mb-3">{t.rich('check_blocked', { email: draft.to, mail: nowrap })}</p>
            <DraftActions
                quiet
                draft={draft}
                text={draft.body}
                ready={ready}
                labels={{ open: t('email_answers'), copy: t('copy_answers'), copied: t('copied'), long: t('long'), byHand: t('copy_by_hand') }}
            >
                {onRetry && <button type="button" onClick={retrying ? undefined : onRetry} aria-disabled={retrying || undefined} className="inline-flex min-h-12 cursor-pointer items-center rounded-sm border border-rule-strong bg-paper px-5 font-medium transition-colors duration-150 hover:border-brand aria-disabled:cursor-default aria-disabled:opacity-60">{retrying ? t('check_retrying') : t('check_retry')}</button>}
            </DraftActions>
        </div>
    )
}

function NextSteps({ firstStep }: { firstStep: string }) {
    const t = useTranslations('Site.prescreen')
    const locale = asLocale(useLocale())
    return (
        <section className="mt-10">
            <h2 className="text-h3">{t('next_title')}</h2>
            <ol className="mt-4 border-t border-rule-strong">
                {(['next1', 'next2', 'next3', 'next4', 'next5'] as const).map((k, i) => (
                    <li key={k} className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-b border-rule py-4">
                        <span aria-hidden className="text-[1.25rem] font-medium leading-[1.3] text-ink-soft tabular-nums">{i + 1}</span>
                        <span>{t(k, { step: firstStep })}{k === 'next2' && REPLY_TIME?.[locale] ? ` ${REPLY_TIME[locale]}` : ''}</span>
                    </li>
                ))}
            </ol>
            <p className="mt-4 max-w-[68ch]">
                {t.rich('fraud', { phone: CONTACT.phoneDisplay[locale], tel: telLink, link: chunks => <Link href="/legal" className={linkCls}>{chunks}</Link> })}
            </p>
        </section>
    )
}

/** "None of these" stands alone: choosing it clears the others, and choosing another clears it. */
const toggle = (chosen: string[], v: string) =>
    v === 'none' ? (chosen.includes('none') ? [] : ['none'])
        : chosen.includes(v) ? chosen.filter(x => x !== v)
            : [...chosen.filter(x => x !== 'none'), v]

type FieldProps = {
    q: Question
    uid: string
    locale: Locale
    value: string | string[] | undefined
    invalid: boolean
    /** one line under the box */
    note?: string
    onChange: (v: string | string[]) => void
}

function QuestionField({ q, uid, locale, value, invalid: missed, note, onChange }: FieldProps) {
    const t = useTranslations('Site.prescreen')
    const id = `${uid}-${q.id}`
    const errId = `${id}-err`
    const helpId = `${id}-help`
    const anyId = `${id}-any`
    const noteId = `${id}-note`
    // a text field is marked only while it is still empty: what is being typed now is not an error
    const invalid = missed && !(q.kind === 'text' && typeof value === 'string' && value.trim())
    const multi = q.kind === 'multi'
    const required = !q.optional
    const describedBy = [q.help ? helpId : '', multi ? anyId : '', note ? noteId : '', invalid ? errId : ''].filter(Boolean).join(' ') || undefined
    const label = <>{q.label[locale]}{q.optional && <Optional />}</>
    const help = q.help && <p id={helpId} className="mt-1 max-w-[68ch] whitespace-pre-line text-base leading-[1.55] text-ink-soft">{q.help[locale]}</p>
    const error = invalid && <p id={errId} role="alert" className="mt-2 text-[0.875rem] text-destructive">{t(q.kind === 'text' ? 'required_text' : 'required_choice')}</p>

    if (q.kind === 'text') {
        const Field = q.multiline ? 'textarea' : 'input'
        return (
            <div>
                <label htmlFor={id} className="block font-medium">{label}</label>
                {help}
                <Field
                    id={id}
                    name={id}
                    value={(value as string) ?? ''}
                    maxLength={q.max ?? 500}
                    onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value)}
                    required={required}
                    aria-required={required || undefined}
                    aria-invalid={invalid || undefined}
                    aria-describedby={describedBy}
                    rows={q.multiline ? 4 : undefined}
                    className={`mt-2 ${fieldCls} ${q.multiline ? 'h-auto min-h-28 resize-y py-3' : ''}`}
                />
                {note && <p id={noteId} className="mt-2 text-[0.875rem] leading-normal text-ink-soft">{note}</p>}
                {error}
            </div>
        )
    }

    const selected = ([] as string[]).concat(value ?? [])
    return (
        <fieldset
            role={multi ? undefined : 'radiogroup'}
            aria-labelledby={`${id}-legend`}
            aria-describedby={describedBy}
            aria-required={multi ? undefined : required || undefined}
            aria-invalid={multi ? undefined : invalid || undefined}
        >
            <legend id={`${id}-legend`} className="font-medium">{label}</legend>
            {help}
            {multi && <p id={anyId} className="mt-1 text-[0.875rem] text-ink-soft">{t('choose_any')}</p>}
            <div className={`mt-3 grid grid-cols-1 gap-2 ${q.options.length > 3 ? 'sm:grid-cols-2' : fitsRow(q, locale) ? 'md:grid-cols-3' : ''}`}>
                {q.options.map((o, i) => {
                    const on = selected.includes(o.value)
                    return (
                        <label
                            key={o.value}
                            className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-sm border px-4 py-2.5 transition-colors duration-150 ${on ? 'border-brand bg-tint' : invalid ? 'border-destructive/60' : 'border-rule-strong hover:border-brand'}`}
                        >
                            <input
                                id={i === 0 ? id : undefined}
                                type={multi ? 'checkbox' : 'radio'}
                                name={id}
                                value={o.value}
                                checked={on}
                                onChange={() => onChange(multi ? toggle(selected, o.value) : o.value)}
                                required={!multi && required}
                                aria-invalid={(multi && invalid) || undefined}
                                aria-describedby={multi && invalid ? errId : undefined}
                                className="size-4.5 shrink-0 cursor-pointer accent-brand"
                            />
                            <span>{o.label[locale]}</span>
                        </label>
                    )
                })}
            </div>
            {error}
        </fieldset>
    )
}

export default PrescreenFlow
