'use client'

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Turnstile, useTurnstile } from 'react-turnstile'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, Check, ChevronLeft, CircleHelp, X } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { answerText, prescreenBySlug, validate, visibleAnswers, visibleSteps, type Answers, type Prescreen, type Question, type Step } from '@/data/prescreens'
import { prepareHref } from '@/data/checklists/pages'
import { CONTACT, telHref } from '@/data/contact'
import DraftActions, { nowrap } from '@/components/form/DraftActions'
import SendLabel from '@/components/form/SendLabel'
import { keepNames } from '@/components/service/keep'
import { isEmail } from '@/lib/email-rule'
import { asLocale } from '@/lib/locale'
import AnswerRecord from './AnswerRecord'
import { recordDraft } from './recordText'
import css from './PrescreenFlow.module.css'

/**
 * The prescreen: one question at a time, answered by tapping (Shawn Krairit, 14 December 2026; chosen from four
 * designs compared on the prescreen lab).
 *
 * A single-choice tap draws a tick, waits DWELL ms and brings in the next question. The visitor is told so before the
 * first tap (WCAG 3.2.2). Multi-choice questions move on only with Done, and the last question never moves on by
 * itself: the visitor reaches the result, the details and the two consents only by pressing a button. Each move is a
 * browser-history entry, so the phone's Back gesture goes back one question instead of leaving the page.
 *
 * The last screen shows the indication (LTR only) before any contact detail is asked for, then every answer with
 * Edit, then the details, the two unticked consents, the security check and Send. The server re-validates everything.
 */

type Locale = 'en' | 'th' | 'cn'
type Entry = { q: Question; step: Step }
type Choice = Extract<Question, { kind: 'single' | 'multi' }>
type Nav = { at: string; dir: -1 | 0 | 1; editing: boolean }
type HistoryMark = { prescreen: string; n: number; at: string; editing: boolean }

// the always-pass test key is used only outside production; production needs NEXT_PUBLIC_TURNSTILE_SITE_KEY
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || (process.env.NODE_ENV !== 'production' ? '1x00000000000000000000AA' : '')
const TURNSTILE_LANG: Record<string, 'en' | 'th' | 'zh-cn'> = { en: 'en', th: 'th', cn: 'zh-cn' }
/** shown only once the firm sets CONTACT.replyTime */
const REPLY_TIME = (CONTACT as { replyTime?: Partial<Record<Locale, string>> }).replyTime
/** how long to wait for the security check before offering email instead (a blocked network may never report an error) */
const CHECK_WAIT = 15_000

/** the last screen: the result, every answer, the details and the two consents */
const END = '@end'
/**
 * How long the chosen answer stays in view, its tick drawn, before the next question comes in. About 600 ms, as the
 * firm's design rule for auto-advance asks: long enough to see what was chosen and to tap another answer instead.
 */
const DWELL = 600
const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1]
const noop = () => () => {}
const NO_CONTACT = { name: '', email: '', company: '', phone: '' }
/**
 * The browser's Thai dictionary reads อย่างน้อยหนึ่ง as อย่าง|น้อยห|นึ่ง and can end a line inside หนึ่ง. A zero-width space
 * between the two words puts the break where it belongs.
 */
const keepLocal = (s: string) => keepNames(s).replaceAll('น้อยหนึ่ง', 'น้อย​หนึ่ง')

const fieldCls = 'h-12 w-full rounded-sm border border-field bg-paper px-3.5 text-base text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand aria-invalid:border-destructive'
const press = 'transition-transform duration-150 ease-out active:scale-[0.97]'
const btnPrimary = 'inline-flex min-h-12 cursor-pointer items-center justify-center rounded-sm bg-brand px-6 font-medium text-white hover:bg-brand-hover disabled:cursor-default disabled:opacity-60'
const btnOutline = 'inline-flex min-h-12 cursor-pointer items-center justify-center rounded-sm border border-rule-strong bg-paper px-6 font-medium hover:border-brand'
const btnQuiet = 'inline-flex min-h-11 cursor-pointer items-center px-1 font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current'
const linkCls = 'font-medium text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-current'

/** Every question on the route these answers take, in order. */
const pathOf = (p: Prescreen, a: Answers): Entry[] => visibleSteps(p, a).flatMap(step => step.questions.map(q => ({ q, step })))
/** One question checked by the server's own rule. */
const isValid = (p: Prescreen, q: Question, a: Answers) => validate({ ...p, steps: [{ id: q.id, title: q.label, questions: [q] }] }, a).ok
const listOf = (v: Answers[string] | undefined) => ([] as string[]).concat(v ?? [])

/** "None of these" stands alone: choosing it clears the others, and choosing another clears it. */
const toggle = (chosen: string[], v: string) =>
    v === 'none' ? (chosen.includes('none') ? [] : ['none'])
        : chosen.includes(v) ? chosen.filter(x => x !== v)
            : [...chosen.filter(x => x !== 'none'), v]

/** Rough text width in ems: Chinese characters are square, Thai marks above and below take no width. */
const ems = (s: string) => [...s.replace(/[⁠ัิ-ฺ็-๎]/g, '')].reduce((n, c) => n + (/[　-鿿＀-￯]/.test(c) ? 1 : 0.55), 0)
/** A long list of short answers (countries) takes two columns, so it fits a phone's screen. */
const twoColumns = (q: Choice, locale: Locale) => q.options.length > 6 && q.options.every(o => ems(o.label[locale]) <= 14)

/**
 * Every prescreen starts at its first question (Shawn Krairit, 2 December 2026): nothing is kept between visits.
 * An earlier version kept answers in the tab under this key; they are cleared on arrival.
 */
function forget(slug: string) {
    try { sessionStorage.removeItem(`prescreen:${slug}`) } catch { /* nothing to clear */ }
}

/** This page's own history entry, or null for any other. */
function ours(slug: string): HistoryMark | null {
    const s = window.history.state as Partial<HistoryMark> | null
    return s?.prescreen === slug && typeof s.n === 'number' && typeof s.at === 'string' ? { prescreen: slug, n: s.n, at: s.at, editing: !!s.editing } : null
}

const navHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72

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

function PrescreenFlow({ slug }: { slug: string }) {
    const p = prescreenBySlug(slug)!
    const locale = asLocale(useLocale()) as Locale
    const t = useTranslations('Site.prescreen')
    const tf = useTranslations('ContactForm')
    const reduce = useReducedMotion()
    const uid = useId()
    const turnstile = useTurnstile()
    // Thai is kept from breaking mid-word once the page runs here: the server's word dictionary may cut differently
    const hydrated = useSyncExternalStore(noop, () => true, () => false)
    const k = (s: string) => (hydrated ? keepLocal(s) : s)

    const first = useMemo(() => pathOf(p, {})[0].q.id, [p])

    const [answers, setAnswers] = useState<Answers>({})
    const [nav, setNav] = useState<Nav>({ at: first, dir: 0, editing: false })
    const [seen, setSeen] = useState<string[]>([first])
    // `${question}:${value}` of the answer just chosen: its tick is drawn
    const [fresh, setFresh] = useState('')
    const [missing, setMissing] = useState(false)
    // the summary row just changed: it stays marked until the next change
    const [landed, setLanded] = useState('')
    const [contact, setContact] = useState(NO_CONTACT)
    const [consent, setConsent] = useState({ data: false, notAdvice: false })
    // fields that failed the last attempt to send; each clears as soon as it is changed
    const [flagged, setFlagged] = useState<string[]>([])
    const [cfToken, setCfToken] = useState<string | null>(null)
    const [checkFailed, setCheckFailed] = useState(!SITE_KEY)
    const [retrying, setRetrying] = useState(false)
    // > 0 once the visitor has retried a check that never loaded: it is then loaded by hand
    const [ownCheck, setOwnCheck] = useState(0)
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'needs-check'>('idle')
    // false while no delivery channel is connected (see lib/enquiries.ts): the last screen then says so
    const [delivered, setDelivered] = useState(false)

    const timer = useRef({ id: 0 })
    const depth = useRef(0)
    const stack = useRef<string[]>([first])
    const intent = useRef<-1 | 1 | null>(null)
    const focusRow = useRef<string | null>(null)
    const moved = useRef(false)
    const checkSeen = useRef(false)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const cardRef = useRef<HTMLDivElement>(null)
    const optionRefs = useRef<(HTMLButtonElement | null)[]>([])
    const fallbackRef = useRef<HTMLDivElement>(null)
    const sendRef = useRef<HTMLButtonElement>(null)

    const path = pathOf(p, answers)
    const onEnd = nav.at === END
    const found = path.findIndex(x => x.q.id === nav.at)
    const idx = onEnd ? path.length : Math.max(found, 0)
    const current = onEnd ? undefined : path[idx]
    const steps = visibleSteps(p, answers)
    const stepAt = onEnd ? steps.length : steps.findIndex(s => s.id === current?.step.id)
    // until the first answer chooses the route, the number of questions is not known
    const routeKnown = onEnd || idx > 0 || answers[first] !== undefined || !p.steps.some(s => s.when)
    const endTitle = t(p.showsIndication ? 'last_step_result' : 'last_step')
    const counter = onEnd ? ''
        : nav.editing ? t('editing')
            : routeKnown ? t('question_of', { n: idx + 1, total: path.length }) : t('question_n', { n: idx + 1 })
    /** the first question, not yet left: nothing to go back to. (Not "not yet answered": the row would appear during the dwell and move the tapped answer.) */
    const untouched = !onEnd && idx === 0 && !nav.editing && seen.length === 1
    /** a part of the route whose every question has been seen and answered */
    const stepDone = (s: Step) => s.questions.every(x => seen.includes(x.id) && isValid(p, x, answers))
    const progress = onEnd ? 1 : idx / (path.length + 1)

    // ───────────────────────────────────────── moving between questions

    const clear = () => { window.clearTimeout(timer.current.id); timer.current.id = 0 }

    /** Put a question (or the last screen) on view. Browser history is handled by the caller. */
    const show = (to: string, dir: -1 | 1, editing: boolean) => {
        clear()
        setFresh('')
        setMissing(false)
        if (to === END) setLanded(focusRow.current ?? '')
        else setSeen(s => (s.includes(to) ? s : [...s, to]))
        setNav({ at: to, dir, editing: editing && to !== END })
        moved.current = true
    }

    /** A move the visitor makes: one step back through history when that is where it leads, otherwise a new entry. */
    const moveTo = (to: string, dir: -1 | 1, editing = false) => {
        clear()
        const n = depth.current
        if (n > 0 && stack.current[n - 1] === to && ours(slug)?.n === n) {
            intent.current = dir
            window.history.back()
            return
        }
        depth.current = n + 1
        stack.current = [...stack.current.slice(0, n + 1), to]
        window.history.pushState({ prescreen: slug, n: n + 1, at: to, editing: editing && to !== END }, '')
        show(to, dir, editing)
    }

    /** The first question on the route not yet seen or not yet answered; the last screen when there is none. */
    const pendingIn = (a: Answers, s: string[]) => pathOf(p, a).find(({ q }) => !s.includes(q.id) || !isValid(p, q, a))?.q.id ?? END

    /** Where an answer leads: the next question, or (after a change made from the summary) back to the summary. */
    const nextAfter = (q: Question, a: Answers): string | undefined => {
        if (nav.editing) return pendingIn(a, seen)
        const list = pathOf(p, a)
        return list[list.findIndex(x => x.q.id === q.id) + 1]?.q.id
    }

    /** Any change to the answers: an earlier failed send is no longer what is on screen. */
    const touched = () => setStatus(s => (s === 'error' ? 'idle' : s))

    /** A single-choice tap: the tick is drawn, then the next question comes in. Never from the last question. */
    const chooseOne = (q: Question, value: string) => {
        if (fresh === `${q.id}:${value}` && timer.current.id) return
        clear()
        const a = { ...answers, [q.id]: value }
        setAnswers(a)
        setFresh(`${q.id}:${value}`)
        setMissing(false)
        touched()
        const to = nextAfter(q, a)
        if (!to) return
        if (to === END) focusRow.current = q.id
        const editing = nav.editing
        timer.current.id = window.setTimeout(() => { timer.current.id = 0; moveTo(to, 1, editing) }, DWELL)
    }

    const toggleOne = (q: Question, value: string) => {
        const next = toggle(listOf(answers[q.id]), value)
        setAnswers(a => ({ ...a, [q.id]: next }))
        setFresh(next.includes(value) ? `${q.id}:${value}` : '')
        setMissing(false)
        touched()
    }

    /** The visitor's own button (Done, Continue, Skip, or the way to the last screen). */
    const advance = (q: Question, a: Answers = answers) => {
        if (!isValid(p, q, a)) {
            setMissing(true)
            if (q.kind === 'text') document.getElementById(`${uid}-input`)?.focus()
            else optionRefs.current[0]?.focus()
            return
        }
        const to = nextAfter(q, a) ?? END
        if (to === END && nav.editing) focusRow.current = q.id
        moveTo(to, 1, nav.editing)
    }

    const skip = (q: Question) => {
        const a = { ...answers }
        delete a[q.id]
        setAnswers(a)
        touched()
        advance(q, a)
    }

    const back = () => {
        if (nav.editing && current) focusRow.current = current.q.id
        const to = onEnd ? path[path.length - 1]?.q.id : nav.editing ? END : path[idx - 1]?.q.id
        if (to) moveTo(to, -1)
    }

    const edit = (id: string) => {
        setLanded('')
        moveTo(id, -1, true)
    }

    // every visit starts at the first question: clear what an earlier version kept, and make this history entry the
    // first question, so after a reload in the middle Back leaves the page instead of walking through empty questions
    useEffect(() => {
        forget(slug)
        depth.current = 0
        stack.current = [first]
        window.history.replaceState({ ...(window.history.state ?? {}), prescreen: slug, n: 0, at: first, editing: false }, '')
    }, [slug, first])

    // a page the browser kept for its Back button comes back as it was left: start it again from the first question
    useEffect(() => {
        const onShow = (e: PageTransitionEvent) => {
            if (!e.persisted) return
            clear()
            setAnswers({})
            setSeen([first])
            setFresh('')
            setMissing(false)
            setLanded('')
            setContact(NO_CONTACT)
            setConsent({ data: false, notAdvice: false })
            setFlagged([])
            setCfToken(null)
            setStatus('idle')
            setNav({ at: first, dir: 0, editing: false })
            depth.current = 0
            stack.current = [first]
            window.history.replaceState({ ...(window.history.state ?? {}), prescreen: slug, n: 0, at: first, editing: false }, '')
        }
        window.addEventListener('pageshow', onShow)
        return () => window.removeEventListener('pageshow', onShow)
    }, [slug, first])

    // the browser's Back and Forward (and the phone's Back gesture) move between questions
    useEffect(() => {
        if (status === 'sent') return
        const onPop = () => {
            const m = ours(slug)
            if (!m) return
            const was = depth.current
            depth.current = m.n
            const list = pathOf(p, answers)
            let to = m.at
            // an entry the route no longer has (an earlier answer changed): the first open question instead
            if (to === END ? !validate(p, answers).ok : !list.some(x => x.q.id === to)) to = pendingIn(answers, seen)
            const dir = intent.current ?? (m.n < was ? -1 : 1)
            intent.current = null
            show(to, dir, m.editing)
        }
        window.addEventListener('popstate', onPop)
        return () => window.removeEventListener('popstate', onPop)
    })

    // keys 1 to 9 choose an answer (not while typing)
    useEffect(() => {
        const q = current?.q
        if (!q || q.kind === 'text' || status === 'sent') return
        const onKey = (e: KeyboardEvent) => {
            if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
            const el = e.target as HTMLElement | null
            if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return
            const n = Number(e.key)
            if (!Number.isInteger(n) || n < 1 || n > Math.min(9, q.options.length)) return
            e.preventDefault()
            const value = q.options[n - 1].value
            if (q.kind === 'single') chooseOne(q, value)
            else toggleOne(q, value)
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    })

    // a new question: focus its heading (a screen reader reads it) and bring the card into view if it is above
    useEffect(() => {
        if (!moved.current) return
        const row = focusRow.current
        focusRow.current = null
        const el = row && nav.at === END ? document.getElementById(`${uid}-row-${row}`) : null
        if (el) {
            el.focus({ preventScroll: true })
            el.scrollIntoView({ block: 'center', behavior: 'instant' })
            return
        }
        headingRef.current?.focus({ preventScroll: true })
        const card = cardRef.current
        if (card && card.getBoundingClientRect().top < navHeight()) card.scrollIntoView({ block: 'start', behavior: 'instant' })
    }, [nav, uid])

    // sent: the confirmation's heading takes focus, with the card in view
    useEffect(() => {
        if (status !== 'sent') return
        headingRef.current?.focus({ preventScroll: true })
        requestAnimationFrame(() => cardRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' }))
    }, [status])

    useEffect(() => {
        const box = timer.current
        return () => window.clearTimeout(box.id)
    }, [])

    // no answer from the security check for a while: offer email and copy instead of waiting for ever
    useEffect(() => {
        if (!SITE_KEY || !onEnd || status === 'sent') return
        checkSeen.current = false
        const id = window.setTimeout(() => { if (!checkSeen.current) setCheckFailed(true) }, CHECK_WAIT)
        return () => window.clearTimeout(id)
    }, [onEnd, status === 'sent']) // eslint-disable-line react-hooks/exhaustive-deps -- once per visit to the last screen

    // ───────────────────────────────────────── details, consent and sending

    const hideCompany = p.hideCompany?.(answers) ?? false
    const contactKeys = (['name', 'email', 'company', 'phone'] as const).filter(key => key !== 'company' || !hideCompany)
    const unflag = (key: string) => setFlagged(f => f.filter(x => x !== key))
    const unticked = () => [...(consent.data ? [] : ['k-data']), ...(consent.notAdvice ? [] : ['k-notAdvice'])]
    /** Marks what is missing and goes to the first of it. */
    const flag = (bad: string[]) => {
        setFlagged(bad)
        if (bad.length) document.getElementById(`${uid}-${bad[0]}`)?.focus()
        return bad.length === 0
    }
    /** Every required answer is there; otherwise the first gap is opened to be answered. */
    const answersComplete = () => {
        const v = validate(p, answers)
        if (!v.ok) moveTo(v.missing[0], -1, true)
        return v.ok
    }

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

    const send = async () => {
        if (status === 'sending' || checkFailed) return
        const ok = flag([
            ...(contact.name.trim() ? [] : ['c-name']),
            ...(isEmail(contact.email) ? [] : ['c-email']),
            ...unticked(),
        ])
        if (!ok || !answersComplete()) return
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
            // rewind to the entry the page opened on, so Back leaves the page instead of replaying the questions
            const n = depth.current
            depth.current = 0
            if (n > 0) window.history.go(-n)
        } catch {
            setStatus('error')
            setCfToken(null)
            turnstile?.reset()
            // Send was disabled while sending, which dropped keyboard focus: put it back where the visitor was
            requestAnimationFrame(() => sendRef.current?.focus())
        }
    }

    const tel = (chunks: ReactNode) => <a href={telHref} className={`${linkCls} whitespace-nowrap`}>{chunks}</a>
    const optional = <span className="font-normal text-ink-soft">{locale === 'cn' ? `（${t('optional')}）` : ` (${t('optional')})`}</span>

    const outcome = p.evaluate(visibleAnswers(p, answers))
    const firstStep = p.firstStep[locale]
    const draft = recordDraft(p, answers, locale, t('not_answered'))
    const source = p.source?.[locale]

    // ───────────────────────────────────────── after sending

    if (status === 'sent') {
        const record = <AnswerRecord p={p} answers={answers} outcome={outcome} locale={locale} unsent={!delivered} />
        return (
            <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-12">
                <div className="lg:col-span-8 lg:col-start-5">
                    {delivered ? (
                        <div ref={cardRef} className="scroll-mt-2 rounded-sm border border-rule-strong bg-paper p-6 sm:p-10">
                            <p id={`${uid}-sent`} className="flex items-center gap-2 text-[0.9375rem] font-medium text-brand"><Check size={18} aria-hidden />{t('sent')}</p>
                            {p.showsIndication && <p className="mt-3 text-[0.9375rem] text-ink-soft">{t('indication_from')} · {t('meta_advice')}</p>}
                            {/* the heading takes focus: it says that the prescreen went, as well as the result */}
                            <h2 ref={headingRef} tabIndex={-1} aria-describedby={`${uid}-sent`} className={`${p.showsIndication ? 'mt-1' : 'mt-3'} text-title outline-none`}>{k(outcome.title[locale])}</h2>
                            <p className="mt-3 max-w-[60ch]">{k(outcome.body[locale])}</p>
                            {outcome.points && (
                                <ul className="mt-4 flex flex-col gap-1.5">
                                    {outcome.points.map(pt => <li key={pt.en} className="border-l-2 border-brand pl-3">{k(pt[locale])}</li>)}
                                </ul>
                            )}
                            <p className="mt-4">{t('sent_to', { email: contact.email })}</p>
                            <PrepareNext slug={slug} answers={answers} />
                            <div className="mt-8 border-t border-rule pt-6">{record}</div>
                        </div>
                    ) : (
                        // a preview build with no delivery channel connected: the answers have not reached the firm
                        <div ref={cardRef} className="scroll-mt-2 rounded-sm border border-rule-strong bg-paper p-6 sm:p-10">
                            <h2 ref={headingRef} tabIndex={-1} className="text-title outline-none">{t('preview_title')}</h2>
                            <p className="mb-6 mt-3 max-w-[60ch]">
                                {t.rich('preview_body', { email: draft.to, phone: CONTACT.phoneDisplay[locale], tel, mail: nowrap })}
                            </p>
                            <DraftActions draft={draft} text={draft.body} labels={{ open: t('email_answers'), copied: t('copied'), long: t('long'), byHand: t('copy_by_hand') }} />
                            <PrepareNext slug={slug} answers={answers} />
                            <div className="mt-8 border-t border-rule pt-6">{record}</div>
                        </div>
                    )}
                    {delivered && <NextSteps firstStep={firstStep} />}
                </div>
            </div>
        )
    }

    // ───────────────────────────────────────── one question

    /** Arrow keys move between the answers of a question; Space or Enter chooses. */
    const rove = (e: ReactKeyboardEvent<HTMLButtonElement>, i: number, n: number) => {
        const to = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null
        if (to === null) return
        e.preventDefault()
        optionRefs.current[(to + n) % n]?.focus()
    }

    // the question on view
    const q = current?.q
    const value = q ? answers[q.id] : undefined
    const typed = typeof value === 'string' ? value : ''
    const selected = listOf(value)
    const multi = q?.kind === 'multi'
    // the first question on the route that offers categories in place of the visitor's own words says so, once
    const later = !!q?.later && path.find(x => x.q.later)?.q.id === q.id
    const isLast = !nav.editing && idx === path.length - 1
    // a single-choice tap moves on by itself: the visitor is told so before the first tap, and again while changing an answer
    const autoHint = q?.kind === 'single' && !isLast ? (nav.editing ? k(t('edit_hint')) : idx === 0 ? k(t('go_on')) : '') : ''
    const describedBy = q ? [q.help ? `${uid}-help` : '', multi && !q.help ? `${uid}-any` : '', later ? `${uid}-later` : '', autoHint ? `${uid}-auto` : '', missing ? `${uid}-err` : ''].filter(Boolean).join(' ') || undefined : undefined
    // the heading says "(optional)" unless the help under it already does
    const saysOptional = !!q?.optional && !q.help?.[locale].toLowerCase().includes(t('optional').toLowerCase())

    return (
        <div className="grid grid-cols-1 gap-x-6 gap-y-4 lg:grid-cols-12">
            {/* where the visitor is (desktop): the parts of this route, and the last screen */}
            <aside className="hidden lg:sticky lg:top-[calc(var(--nav-h)+24px)] lg:col-span-4 lg:row-span-2 lg:block lg:self-start">
                <ol>
                    {[...steps.map(s => ({ id: s.id, title: k(s.title[locale]), step: s })), { id: END, title: endTitle, step: null }].map(({ id, title, step }, i) => {
                        const now = i === stepAt
                        // ticked once answered, so a change made from the summary does not make the other parts look open
                        const done = !now && (step ? stepDone(step) : false)
                        return (
                            <li key={id} aria-current={now ? 'step' : undefined} className={`flex min-h-12 items-center gap-3 border-l-2 pl-4 ${now ? 'border-brand font-medium' : done ? 'border-rule-strong' : 'border-rule text-ink-soft'}`}>
                                <span aria-hidden className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[0.75rem] tabular-nums ${done ? 'bg-brand text-white' : now ? 'border border-brand text-brand' : 'border border-rule-strong'}`}>
                                    {done ? <Check size={13} /> : routeKnown || now ? i + 1 : ''}
                                </span>
                                {title}
                            </li>
                        )
                    })}
                </ol>
                <p className="mt-4">{t.rich('or_call', { phone: CONTACT.phoneDisplay[locale], tel })}</p>
            </aside>

            {/* on a phone no frame: the progress line is the rule, so no two lines sit together under the header or the last answer */}
            <div ref={cardRef} className="scroll-mt-3 overflow-x-clip bg-paper pb-2 sm:rounded-sm sm:border sm:border-rule-strong sm:p-8 lg:col-span-8">
                {/* on a phone's very first view there is nothing to go back to and no total yet: the row gives its room to the answers */}
                <div className={`flex min-h-11 items-center justify-between gap-3 ${untouched ? 'max-sm:hidden' : ''}`}>
                    <button type="button" onClick={back} className={`-ml-2 inline-flex min-h-11 cursor-pointer items-center gap-1 px-2 font-medium ${onEnd || idx > 0 || nav.editing ? '' : 'invisible'}`}>
                        <ChevronLeft size={18} strokeWidth={1.75} aria-hidden />{t('back')}
                    </button>
                    <p className="text-[0.9375rem] text-ink-soft tabular-nums">{counter}</p>
                </div>
                <div aria-hidden className={`mt-2 h-0.5 overflow-hidden rounded-full bg-stone ${untouched ? 'max-sm:hidden' : ''}`}>
                    <div className="h-full origin-left bg-brand transition-transform duration-300 ease-out motion-reduce:transition-none" style={{ transform: `scaleX(${progress})` }} />
                </div>
                {/* the question's number when it changes; its heading takes focus and is read too */}
                <p aria-live="polite" className="sr-only">{counter}</p>

                <motion.div
                    key={nav.at}
                    initial={nav.dir === 0 ? false : { opacity: 0, transform: `translateX(${reduce ? 0 : 20 * nav.dir}px)` }}
                    animate={{ opacity: 1, transform: 'translateX(0px)' }}
                    transition={{ duration: reduce ? 0.15 : 0.22, ease: EASE }}
                    className="mt-6"
                >
                    {current && q ? (
                        <>
                            <p className="text-[0.9375rem] text-ink-soft">{k(current.step.title[locale])}</p>
                            <h2 id={`${uid}-h`} ref={headingRef} tabIndex={-1} className="mt-1.5 text-pretty text-[clamp(1.375rem,1.2rem+0.75vw,1.875rem)] leading-[1.25] outline-none">
                                {k(q.label[locale])}
                                {saysOptional && optional}
                            </h2>
                            {q.help && <p id={`${uid}-help`} className="mt-2.5 max-w-[62ch] whitespace-pre-line text-[0.9375rem] leading-[1.55] text-ink-soft">{k(q.help[locale])}</p>}
                            {multi && !q.help && <p id={`${uid}-any`} className="mt-2 text-[0.9375rem] text-ink-soft">{t('choose_any')}</p>}
                            {later && <p id={`${uid}-later`} className="mt-2 max-w-[62ch] text-[0.9375rem] leading-[1.55] text-ink-soft">{k(t('later'))}</p>}
                            {autoHint && <p id={`${uid}-auto`} className="mt-2 max-w-[62ch] text-[0.9375rem] leading-[1.55] text-ink-soft">{autoHint}</p>}

                            {q.kind === 'text' ? (
                                // method="post": even a native submit can never put an answer into the web address
                                <form method="post" noValidate onSubmit={e => { e.preventDefault(); if (q.optional && !typed.trim()) skip(q); else advance(q) }} className="mt-5">
                                    {q.multiline ? (
                                        <textarea
                                            id={`${uid}-input`}
                                            value={typed}
                                            maxLength={q.max ?? 500}
                                            rows={4}
                                            onChange={e => { setAnswers(a => ({ ...a, [q.id]: e.target.value })); setMissing(false); touched() }}
                                            aria-labelledby={`${uid}-h`}
                                            aria-describedby={[describedBy, `${uid}-privacy`].filter(Boolean).join(' ')}
                                            aria-required={!q.optional || undefined}
                                            aria-invalid={missing || undefined}
                                            className={`${fieldCls} h-auto min-h-28 resize-y py-3`}
                                        />
                                    ) : (
                                        <input
                                            id={`${uid}-input`}
                                            value={typed}
                                            maxLength={q.max ?? 500}
                                            autoComplete="off"
                                            onChange={e => { setAnswers(a => ({ ...a, [q.id]: e.target.value })); setMissing(false); touched() }}
                                            aria-labelledby={`${uid}-h`}
                                            aria-describedby={describedBy}
                                            aria-required={!q.optional || undefined}
                                            aria-invalid={missing || undefined}
                                            className={fieldCls}
                                        />
                                    )}
                                    {q.multiline && <p id={`${uid}-privacy`} className="mt-2 text-[0.875rem] leading-normal text-ink-soft">{t('privacy_line')}</p>}
                                    {missing && <p id={`${uid}-err`} role="alert" className="mt-2 text-[0.875rem] text-destructive">{t('required_text')}</p>}
                                    <div className="mt-6">
                                        <button type="submit" className={`${q.optional && !typed.trim() ? btnOutline : btnPrimary} ${press} max-sm:w-full`}>
                                            {q.optional && !typed.trim() ? t('skip') : isLast ? endTitle : t('next')}
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <>
                                    <div
                                        role={multi ? 'group' : 'radiogroup'}
                                        aria-labelledby={`${uid}-h`}
                                        aria-describedby={describedBy}
                                        aria-required={!multi && !q.optional ? true : undefined}
                                        className={`mt-5 grid border-t border-rule-strong ${twoColumns(q, locale) ? 'grid-cols-2 gap-x-4 sm:gap-x-6' : 'grid-cols-1'}`}
                                    >
                                        {q.options.map((o, i) => {
                                            const on = selected.includes(o.value)
                                            const stop = Math.max(0, q.options.findIndex(x => selected.includes(x.value)))
                                            return (
                                                <button
                                                    key={o.value}
                                                    ref={el => { optionRefs.current[i] = el }}
                                                    type="button"
                                                    role={multi ? 'checkbox' : 'radio'}
                                                    aria-checked={on}
                                                    aria-keyshortcuts={i < 9 ? String(i + 1) : undefined}
                                                    tabIndex={multi || i === stop ? 0 : -1}
                                                    onClick={() => (multi ? toggleOne(q, o.value) : chooseOne(q, o.value))}
                                                    onKeyDown={e => rove(e, i, q.options.length)}
                                                    className={`group relative flex min-h-14 w-full cursor-pointer items-center gap-3.5 border-b border-rule-strong px-2.5 py-3 text-left leading-snug focus-visible:outline-offset-[-2px] sm:px-3 ${on ? 'bg-tint' : 'active:bg-tint'} after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:origin-left after:scale-x-0 after:bg-brand after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 motion-reduce:after:transition-none`}
                                                >
                                                    <Tick multi={multi} on={on} draw={fresh === `${q.id}:${o.value}`} />
                                                    <span className="min-w-0 flex-1 text-pretty">{k(o.label[locale])}</span>
                                                    {i < 9 && (
                                                        <kbd aria-hidden className="hidden size-6 shrink-0 items-center justify-center rounded-sm border border-rule font-sans text-[0.8125rem] text-ink-soft tabular-nums pointer-fine:inline-flex">{i + 1}</kbd>
                                                    )}
                                                </button>
                                            )
                                        })}
                                    </div>
                                    {missing && <p id={`${uid}-err`} role="alert" className="mt-3 text-[0.875rem] text-destructive">{multi ? k(t('pick_one')) : t('required_choice')}</p>}

                                    {multi && (
                                        <div className="mt-6">
                                            {q.optional && selected.length === 0
                                                ? <button type="button" onClick={() => skip(q)} className={`${btnOutline} ${press} max-sm:w-full`}>{t('skip')}</button>
                                                : <button type="button" onClick={() => advance(q)} className={`${btnPrimary} ${press} max-sm:w-full`}>{isLast ? endTitle : t('done')}</button>}
                                        </div>
                                    )}
                                    {!multi && isLast && selected.length > 0 && (
                                        <div className="mt-6">
                                            <button type="button" onClick={() => advance(q)} className={`${btnPrimary} ${press} max-sm:w-full`}>{endTitle}</button>
                                        </div>
                                    )}
                                    {!multi && q.optional && selected.length === 0 && (
                                        <div className="mt-4"><button type="button" onClick={() => skip(q)} className={btnQuiet}>{t('skip')}</button></div>
                                    )}
                                </>
                            )}
                        </>
                    ) : (
                        <>
                            <h2 ref={headingRef} tabIndex={-1} className="text-title outline-none">{endTitle}</h2>

                            {/* the result, shown before we ask who you are, labelled as resting on the answers alone */}
                            {p.showsIndication && (
                                <div className={`mt-5 rounded-sm border-l-4 p-4 text-ink sm:p-5 ${TONE[outcome.tone]}`}>
                                    <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                        <span className="font-medium">{t('indication_from')}</span>
                                        <span className="whitespace-nowrap text-[0.9375rem] text-ink-soft">{t('meta_advice')}</span>
                                    </p>
                                    <p className="mt-1 text-[1.375rem] font-medium leading-snug">{k(outcome.title[locale])}</p>
                                    {outcome.checklist && (
                                        <ul className="mt-4 border-t border-rule-strong">
                                            {outcome.checklist.map(c => {
                                                const { Icon, cls } = CHECK_ICON[c.status]
                                                return (
                                                    <li key={c.label.en} className="grid grid-cols-[1.5rem_1fr] gap-x-3 border-b border-rule-strong py-2.5 sm:grid-cols-[1.5rem_1fr_auto]">
                                                        <span aria-hidden className={`mt-0.5 flex size-5 items-center justify-center rounded-full ${cls}`}><Icon size={13} /></span>
                                                        <span>{k(c.label[locale])}</span>
                                                        <span className="col-start-2 font-medium sm:col-start-3 sm:text-right">{t(`check_${c.status}`)}</span>
                                                    </li>
                                                )
                                            })}
                                        </ul>
                                    )}
                                    <p className="mt-4">{k(outcome.body[locale])}</p>
                                    {outcome.points && outcome.points.length > 0 && (
                                        <ul className="mt-3 flex flex-col gap-2">
                                            {outcome.points.map(pt => <li key={pt.en} className="border-l-2 border-rule-strong pl-3">{k(pt[locale])}</li>)}
                                        </ul>
                                    )}
                                    {source && <p className="mt-4 text-[0.9375rem]">{t('source', { source })}</p>}
                                </div>
                            )}

                            {/* every answer that would be sent, each a way back to its question */}
                            <section aria-labelledby={`${uid}-sum`} className="mt-8">
                                <h3 id={`${uid}-sum`} className="text-[1.25rem] leading-snug">{t('summary')}</h3>
                                <ul className="mt-3 border-t border-rule-strong">
                                    {path.map(({ q }) => {
                                        const text = answerText(q, answers[q.id], locale)
                                        const mark = landed === q.id
                                        return (
                                            <li key={q.id} className="border-b border-rule">
                                                <button
                                                    id={`${uid}-row-${q.id}`}
                                                    type="button"
                                                    onClick={() => edit(q.id)}
                                                    className={`group flex min-h-12 w-full cursor-pointer items-start justify-between gap-4 px-2 py-2.5 text-left focus-visible:outline-offset-[-2px] ${mark ? 'bg-tint' : 'active:bg-tint'}`}
                                                >
                                                    <span className="min-w-0">
                                                        <span className="block text-[0.875rem] leading-snug text-ink-soft">{k(q.label[locale])}</span>
                                                        <span className={`mt-0.5 block whitespace-pre-line break-words font-medium leading-snug ${mark ? css.landed : ''}`}>
                                                            {text ? k(text) : <span className="font-normal text-ink-soft">{t('not_answered')}</span>}
                                                        </span>
                                                    </span>
                                                    <span className="shrink-0 pt-0.5 text-[0.9375rem] font-medium underline decoration-rule-strong underline-offset-[5px] group-hover:decoration-current">{t('edit')}</span>
                                                </button>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </section>

                            {/* method="post": even a native submit can never put answers into the web address */}
                            <form method="post" noValidate onSubmit={e => { e.preventDefault(); send() }} aria-labelledby={`${uid}-you`} className="mt-10">
                                <h3 id={`${uid}-you`} className="text-[1.25rem] leading-snug">{t('send_firm')}</h3>
                                <p className="mt-1 max-w-[60ch] text-[0.9375rem] text-ink-soft">{k(t('browser_fills'))}</p>
                                {/* before anything is collected: what to leave out (PDPA s.26) */}
                                <p className="mt-2 max-w-[60ch] text-[0.9375rem] text-ink-soft">{k(t('privacy_note'))}</p>
                                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    {contactKeys.map(key => {
                                        const required = key === 'name' || key === 'email'
                                        const bad = flagged.includes(`c-${key}`)
                                        return (
                                            <div key={key}>
                                                <label htmlFor={`${uid}-c-${key}`} className="font-medium">
                                                    {t(key)}{!required && optional}
                                                </label>
                                                <input
                                                    id={`${uid}-c-${key}`}
                                                    type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'}
                                                    inputMode={key === 'email' ? 'email' : key === 'phone' ? 'tel' : undefined}
                                                    autoComplete={{ name: 'name', email: 'email', company: 'organization', phone: 'tel' }[key]}
                                                    value={contact[key]}
                                                    maxLength={key === 'phone' ? 50 : 200}
                                                    onChange={e => { setContact(c => ({ ...c, [key]: e.target.value })); unflag(`c-${key}`) }}
                                                    required={required}
                                                    aria-required={required || undefined}
                                                    aria-invalid={bad || undefined}
                                                    aria-describedby={bad ? `${uid}-c-${key}-err` : undefined}
                                                    className={`mt-1.5 ${fieldCls}`}
                                                />
                                                {bad && <p id={`${uid}-c-${key}-err`} role="alert" className="mt-1.5 text-[0.875rem] text-destructive">{key === 'email' ? tf('err_email') : tf('err_name')}</p>}
                                            </div>
                                        )
                                    })}
                                </div>

                                {/* the two consents, unticked, kept apart from each other and from the rest */}
                                <div className="mt-6 flex flex-col gap-3">
                                    <p className="text-[0.9375rem] leading-normal">{k(t('adults'))}</p>
                                    {(['data', 'notAdvice'] as const).map(key => {
                                        const bad = flagged.includes(`k-${key}`)
                                        return (
                                            <label key={key} className="flex min-h-11 cursor-pointer gap-3 text-[0.9375rem] leading-normal text-ink">
                                                <input
                                                    id={`${uid}-k-${key}`}
                                                    type="checkbox"
                                                    checked={consent[key]}
                                                    onChange={e => { setConsent(c => ({ ...c, [key]: e.target.checked })); unflag(`k-${key}`) }}
                                                    required
                                                    aria-required
                                                    aria-invalid={bad || undefined}
                                                    aria-describedby={bad ? `${uid}-k-err` : undefined}
                                                    className="mt-0.5 size-5 shrink-0 cursor-pointer accent-brand"
                                                />
                                                <span>
                                                    {key === 'data'
                                                        ? <>
                                                            {t.rich('consent_data', { email: CONTACT.email, mail: nowrap, policy: c => <a href={`/${locale}/privacy-policy`} target="_blank" rel="noopener" className="underline underline-offset-[4px]">{c}</a> })}
                                                            {p.consentExtra && `${locale === 'cn' ? '' : ' '}${p.consentExtra[locale]}`}
                                                        </>
                                                        : t('consent_advice')}
                                                </span>
                                            </label>
                                        )
                                    })}
                                    {flagged.some(x => x.startsWith('k-')) && <p id={`${uid}-k-err`} role="alert" className="text-[0.875rem] text-destructive">{t('consent_required')}</p>}
                                </div>

                                <div className="mt-6 flex flex-col gap-3">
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
                                            <CheckFallback p={p} answers={answers} locale={locale} ready={() => flag(unticked()) && answersComplete()} retrying={retrying} onRetry={SITE_KEY ? retryCheck : undefined} />
                                        </div>
                                    )}
                                    {status === 'needs-check' && !checkFailed && <p role="alert" className="text-[0.9375rem]">{tf('verify_first')}</p>}
                                    {status === 'error' && <p role="alert" className="text-[0.9375rem] text-destructive">{tf('error')}</p>}
                                </div>

                                <div className="mt-6 border-t border-rule pt-5">
                                    <p className="max-w-[60ch]">{t('send_note')}{REPLY_TIME?.[locale] && ` ${REPLY_TIME[locale]}`}</p>
                                </div>
                                <div className="mt-4">
                                    <button ref={sendRef} type="submit" disabled={status === 'sending' || checkFailed} aria-describedby={checkFailed ? `${uid}-paused` : undefined} className={`${btnPrimary} max-sm:w-full`}>
                                        <SendLabel busy={status === 'sending'} idle={t('submit')} sending={t('submitting')} />
                                    </button>
                                    <span role="status" className="sr-only">{status === 'sending' ? t('submitting') : ''}</span>
                                    {checkFailed && <p id={`${uid}-paused`} className="mt-3">{t('send_paused')}</p>}
                                </div>
                            </form>

                            {/* no typing at all: the answers go from the visitor's own email app, after the same two consents */}
                            {!checkFailed && (
                                <div className="mt-6 border-t border-rule pt-5">
                                    <p className="mb-3 font-medium">{t('rather_not')}</p>
                                    <DraftActions
                                        quiet
                                        draft={draft}
                                        text={draft.body}
                                        ready={() => flag(unticked()) && answersComplete()}
                                        labels={{ open: t('email_app'), copied: t('copied'), long: t('long'), byHand: t('copy_by_hand') }}
                                    />
                                    <p className="mt-2 max-w-[60ch] text-[0.9375rem] text-ink-soft">{k(t('email_app_note'))}</p>
                                </div>
                            )}
                        </>
                    )}
                </motion.div>
            </div>

            <div className="lg:col-span-8 lg:col-start-5">
                <p className="lg:hidden">{t.rich('or_call', { phone: CONTACT.phoneDisplay[locale], tel })}</p>
                <NextSteps firstStep={firstStep} />
            </div>
        </div>
    )
}

// ───────────────────────────────────────── parts

const telLink = (chunks: ReactNode) => <a href={telHref} className={`${linkCls} whitespace-nowrap`}>{chunks}</a>

/** The answer's box: a circle (one answer) or a square (several). Once chosen it fills, and its tick is drawn in. */
function Tick({ multi, on, draw }: { multi: boolean; on: boolean; draw: boolean }) {
    return (
        <span aria-hidden className={`flex size-[22px] shrink-0 items-center justify-center border-[1.5px] ${multi ? 'rounded-[3px]' : 'rounded-full'} ${on ? 'border-brand bg-brand text-white' : 'border-field bg-paper'}`}>
            {on && (
                <span className={draw ? css.draw : 'inline-flex'}>
                    <svg viewBox="0 0 24 24" className="size-[14px]" fill="none" stroke="currentColor" strokeWidth={3.25} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                </span>
            )}
        </span>
    )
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
                {(['next1', 'next2', 'next3', 'next4', 'next5'] as const).map((key, i) => (
                    <li key={key} className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-b border-rule py-4">
                        <span aria-hidden className="text-[1.25rem] font-medium leading-[1.3] text-ink-soft tabular-nums">{i + 1}</span>
                        <span>{t(key, { step: firstStep })}{key === 'next2' && REPLY_TIME?.[locale] ? ` ${REPLY_TIME[locale]}` : ''}</span>
                    </li>
                ))}
            </ol>
            <p className="mt-4 max-w-[68ch]">
                {t.rich('fraud', { phone: CONTACT.phoneDisplay[locale], tel: telLink, link: chunks => <Link href="/legal" className={linkCls}>{chunks}</Link> })}
            </p>
        </section>
    )
}

export default PrescreenFlow
