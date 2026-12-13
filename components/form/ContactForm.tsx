'use client'

import { Check } from 'lucide-react'
import { useForm, useWatch, Controller, type Control } from 'react-hook-form'
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { Turnstile, useTurnstile } from 'react-turnstile'
import { Field, FieldLabel, FieldError, FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
    Select, SelectTrigger, SelectValue,
    SelectContent, SelectItem,
} from '@/components/ui/select'
import { CONTACT, telHref } from '@/data/contact'
import type { PracticeArea } from '@/data/departments'
import { MESSAGE_MAX, MESSAGE_MIN, isPhone } from '@/lib/contact-rules'
import { isEmail } from '@/lib/email-rule'
import { asLocale } from '@/lib/locale'
import { DRAFT_NOTICE, type Draft } from '@/lib/mailto'
import { plain } from '@/lib/plain'
import { useAttention } from './Attention'
import DraftActions, { nowrap } from './DraftActions'
import SendLabel from './SendLabel'

type FormData = {
    name: string
    company?: string
    email: string
    phone?: string
    contactMethod: 'email' | 'phone'
    practiceArea: string
    message: string
    consent: boolean
    /** they have pressed Send once; not part of the enquiry */
    tried?: boolean
}

// Cloudflare's always-pass test key is for development only. In production a missing key shows the email fallback instead.
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
    || (process.env.NODE_ENV !== 'production' ? '1x00000000000000000000AA' : '')
const TURNSTILE_LANG: Record<string, 'en' | 'th' | 'zh-cn'> = { en: 'en', th: 'th', cn: 'zh-cn' }
/** how long the security check may take to appear before we offer email instead */
const CHECK_TIMEOUT_MS = 15_000
const noop = () => () => {}

const linkCls = 'font-medium whitespace-nowrap underline decoration-rule-strong underline-offset-4 hover:decoration-current'
const telLink = (chunks: ReactNode) => <a href={telHref} className={linkCls}>{chunks}</a>
const mailLink = (chunks: ReactNode) => <a href={`mailto:${CONTACT.email}`} className={linkCls}>{chunks}</a>

// solid brand focus ring (the translucent gold ring was below 3:1 contrast); 16px text at every width so iPad Safari doesn't zoom
const inputCls = 'h-12 px-3.5 rounded-sm bg-paper border-field text-base md:text-base text-ink placeholder:text-[#6b776a] focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand aria-invalid:border-destructive'
const selectTriggerCls = 'w-full data-[size=default]:h-12 px-3.5 rounded-sm bg-paper border-field text-base text-ink focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand data-[placeholder]:text-[#6b776a] aria-invalid:border-destructive'
const labelCls = 'text-[0.9375rem] font-medium text-ink'

type Props = {
    /** practice-area options in the visitor's language */
    areas: PracticeArea[]
    /** the label of the option to preselect, e.g. on a service page */
    defaultArea?: string
}

/** why an enquiry that was ready to go has not gone */
type NotSentReason = 'blocked' | 'undelivered' | 'error'

function ContactForm({ areas, defaultArea }: Props) {
    const t = useTranslations('ContactForm')
    const locale = asLocale(useLocale())
    // before hydration a press on Send would put the answers in the page address
    const hydrated = useSyncExternalStore(noop, () => true, () => false)

    const [cfToken, setCfToken] = useState<string | null>(null)
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | NotSentReason>('idle')
    // counts presses of Send that ended in the same message, so it takes focus again
    const [attempt, setAttempt] = useState(0)
    const [needsCheck, setNeedsCheck] = useState(false)
    const [checkLoaded, setCheckLoaded] = useState(false)
    const [checkFailed, setCheckFailed] = useState(!SITE_KEY)
    const turnstile = useTurnstile()
    // the person a link to this form named, until the visitor removes the line
    const named = useAttention()
    const [removed, setRemoved] = useState('')
    const person = named && named.slug !== removed ? named : null
    const id = useId()
    const ids = {
        name: `${id}-name`, company: `${id}-company`, email: `${id}-email`, phone: `${id}-phone`,
        area: `${id}-area`, areaLabel: `${id}-area-label`, message: `${id}-message`, note: `${id}-message-note`,
        consent: `${id}-consent`, check: `${id}-check`, checkFailed: `${id}-check-failed`,
    }

    const {
        register,
        handleSubmit,
        control,
        reset,
        trigger,
        getValues,
        setFocus,
        setValue,
        formState: { errors },
    } = useForm<FormData>({ mode: 'onTouched', defaultValues: { contactMethod: 'email', practiceArea: defaultArea ?? '' } })

    // the script can be blocked without any error event (some networks hold the request open)
    useEffect(() => {
        if (checkLoaded || !SITE_KEY) return
        const timer = setTimeout(() => setCheckFailed(true), CHECK_TIMEOUT_MS)
        return () => clearTimeout(timer)
    }, [checkLoaded])

    // a missing number is an error only once they try to send: showing it on blur would push the
    // email/phone choice down the page between the press and the release of the click on it
    const checkPhone = (raw: string | undefined) => {
        const v = raw?.trim() ?? ''
        if (!v) return getValues('contactMethod') !== 'phone' || !getValues('tried') || t('err_phone_needed')
        return isPhone(v) || t('err_phone')
    }

    const checkMessage = (raw: string | undefined) => {
        const n = raw?.trim().length ?? 0
        return n < MESSAGE_MIN ? t('err_message') : n > MESSAGE_MAX ? t('err_message_long') : true
    }

    const methodField = register('contactMethod')
    // the chosen service's mailbox: the draft goes there, and the form says so
    const area = useWatch({ control, name: 'practiceArea' })
    const chosen = areas.find(a => a.label === area)
    const mailbox = chosen?.email ?? CONTACT.email
    const phoneNeeded = useWatch({ control, name: 'contactMethod' }) === 'phone'
    // arrow keys move between the radios, so only a tap or click sends focus on to the phone field
    const byPointer = useRef(false)
    // a tap on the service list moves focus into it: leaving the button then is not leaving the field.
    // Held here so Radix reports opening at once, before that focus moves
    const [areaOpen, setAreaOpen] = useState(false)

    /** Nothing has gone: say so, with what they wrote as an email draft. */
    const notSent = (reason: NotSentReason) => { setStatus(reason); setAttempt(n => n + 1) }

    /** The service as the visitor chose it; a Chinese name carries the English one for the firm. */
    const serviceOf = (label: string) => {
        const en = areas.find(a => a.label === label)?.en
        return plain(locale === 'cn' && en && en !== label ? `${label} / ${en}` : label)
    }

    const onSubmit = async (data: FormData) => {
        if (!cfToken) {
            // explain instead of silently disabling the button while the spam check is still running
            if (checkFailed) notSent('blocked')
            else setNeedsCheck(true)
            return
        }
        setStatus('loading')
        try {
            const res = await fetch('/api/form', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: data.name.trim(), company: data.company, email: data.email.trim(), phone: data.phone,
                    contactMethod: data.contactMethod, practiceArea: serviceOf(data.practiceArea), message: data.message,
                    service: areas.find(a => a.label === data.practiceArea)?.key, attention: person?.slug, consent: data.consent, cfToken, locale,
                }),
            })
            if (!res.ok) throw new Error()
            // "sent" only when the server says the enquiry reached the firm (lib/enquiries.ts); otherwise keep what they wrote
            if ((await res.json().catch(() => null))?.delivered === true) {
                setStatus('success')
                reset()
            } else notSent('undelivered')
        } catch {
            notSent('error')
        }
        // a token works once: get a new one for the next attempt
        setCfToken(null)
        turnstile?.reset()
    }

    const draftOf = (d: Partial<FormData>): Draft => {
        const colon = locale === 'cn' ? '：' : ': '
        const line = (label: string, v: string | undefined) => (v?.trim() ? [`${label}${colon}${v.trim()}`] : [])
        const to = person ? [t.markup('attention', { name: person.name, n: c => c })] : []
        const byPhone = d.contactMethod === 'phone'
        const body = [
            ...to,
            ...line(t('name'), d.name),
            ...line(t('company'), d.company),
            ...line(t('email'), d.email),
            ...line(t('phone'), d.phone),
            `${t('contactMethod')}${colon}${t(byPhone ? 'methodPhone' : 'methodEmail')}`,
            '',
            d.message?.trim() ?? '',
            '',
            DRAFT_NOTICE[locale],
        ]
        // a Chinese draft carries the same lines in English, so anyone in the office can read it
        if (locale === 'cn') {
            const en = (label: string, v: string | undefined) => (v?.trim() ? [`${label}: ${v.trim()}`] : [])
            body.push(
                '',
                ...(person ? [`For the attention of ${person.nameEn}`] : []),
                ...en('Service', plain(areas.find(a => a.label === d.practiceArea)?.en ?? '')),
                ...en('Name', d.name), ...en('Company', d.company), ...en('Email', d.email), ...en('Phone', d.phone),
                `Preferred contact method: ${byPhone ? 'Phone' : 'Email'}`,
                '',
                DRAFT_NOTICE.en,
            )
        }
        return { to: areas.find(a => a.label === d.practiceArea)?.email ?? CONTACT.email, subject: serviceOf(d.practiceArea ?? ''), body: body.join('\r\n') }
    }

    const optional = <span className="font-normal text-ink-soft">{locale === 'cn' ? `（${t('optional')}）` : `(${t('optional')})`}</span>
    // once Send has been pressed, the box under it says the same and more
    const checkNote = checkFailed && status !== 'blocked'
    const describe = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ') || undefined

    return (
        <div className="flex flex-col gap-6">

            {/* noValidate: the browser's own bubbles would come first, in the browser's language */}
            <form noValidate onSubmit={e => { setValue('tried', true); return handleSubmit(onSubmit)(e) }}>
                <FieldGroup className="gap-4">
                    {person && (
                        <p className="flex items-baseline justify-between gap-x-4 border-b border-gold pb-1 text-ink-soft">
                            <span>{t.rich('attention', { name: person.name, n: c => <span className="font-medium text-ink">{c}</span> })}</span>
                            <button type="button" onClick={() => setRemoved(person.slug)} className="inline-flex min-h-11 shrink-0 cursor-pointer items-center text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-current">{t('attention_remove')}</button>
                        </p>
                    )}

                    {/* Row 1 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field data-invalid={!!errors.name}>
                            <FieldLabel htmlFor={ids.name} className={labelCls}>{t('name')}</FieldLabel>
                            <Input
                                id={ids.name}
                                {...register('name', { validate: v => v?.trim().length > 0 || t('err_name') })}
                                autoComplete="name"
                                enterKeyHint="next"
                                placeholder={t('namePlaceholder')}
                                maxLength={200}
                                aria-required
                                aria-invalid={!!errors.name}
                                aria-describedby={errors.name ? `${ids.name}-err` : undefined}
                                className={inputCls}
                            />
                            <FieldError id={`${ids.name}-err`} errors={[errors.name]} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor={ids.company} className={labelCls}><span>{t('company')} {optional}</span></FieldLabel>
                            <Input id={ids.company} {...register('company')} autoComplete="organization" enterKeyHint="next" placeholder={t('companyPlaceholder')} maxLength={200} className={inputCls} />
                        </Field>
                    </div>

                    {/* Row 2 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field data-invalid={!!errors.email}>
                            <FieldLabel htmlFor={ids.email} className={labelCls}>{t('email')}</FieldLabel>
                            <Input
                                id={ids.email}
                                {...register('email', { validate: v => isEmail(v ?? '') || t('err_email') })}
                                type="email"
                                inputMode="email"
                                autoComplete="email"
                                enterKeyHint="next"
                                placeholder={t('emailPlaceholder')}
                                aria-required
                                aria-invalid={!!errors.email}
                                aria-describedby={errors.email ? `${ids.email}-err` : undefined}
                                className={inputCls}
                            />
                            <FieldError id={`${ids.email}-err`} errors={[errors.email]} />
                        </Field>
                        <Field data-invalid={!!errors.phone}>
                            <FieldLabel htmlFor={ids.phone} className={labelCls}><span>{t('phone')} {!phoneNeeded && optional}</span></FieldLabel>
                            <Input
                                id={ids.phone}
                                {...register('phone', { validate: checkPhone })}
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                enterKeyHint="next"
                                placeholder={t('phonePlaceholder')}
                                maxLength={40}
                                aria-required={phoneNeeded}
                                aria-invalid={!!errors.phone}
                                aria-describedby={errors.phone ? `${ids.phone}-err` : undefined}
                                className={inputCls}
                            />
                            <FieldError id={`${ids.phone}-err`} errors={[errors.phone]} />
                        </Field>
                    </div>

                    {/* Row 3 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field data-invalid={!!errors.practiceArea}>
                            <FieldLabel id={ids.areaLabel} htmlFor={ids.area} className={labelCls}>{t('practiceArea')}</FieldLabel>
                            <Controller
                                name="practiceArea"
                                control={control}
                                rules={{ required: t('err_area') }}
                                defaultValue={defaultArea ?? ''}
                                render={({ field }) => (
                                    // checked when the list closes (after a choice, which Radix reports first), not when it opens
                                    <Select onValueChange={field.onChange} value={field.value} open={areaOpen} onOpenChange={open => { setAreaOpen(open); if (!open) field.onBlur() }}>
                                        <SelectTrigger
                                            id={ids.area}
                                            ref={field.ref}
                                            onBlur={() => { if (!areaOpen) field.onBlur() }}
                                            aria-labelledby={ids.areaLabel}
                                            aria-required
                                            aria-invalid={!!errors.practiceArea}
                                            aria-describedby={[errors.practiceArea && `${ids.area}-err`, chosen && `${ids.area}-to`].filter(Boolean).join(' ') || undefined}
                                            className={selectTriggerCls}
                                        >
                                            <SelectValue placeholder={t('practiceAreaPlaceholder')} />
                                        </SelectTrigger>
                                        <SelectContent className="bg-paper border-rule">
                                            {areas.map(a => (
                                                <SelectItem key={a.en} value={a.label} className="min-h-11 py-2.5 text-base">{a.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            <FieldError id={`${ids.area}-err`} errors={[errors.practiceArea]} />
                            {/* where the chosen service's enquiries go: its department's mailbox */}
                            {chosen && <p id={`${ids.area}-to`} className="text-[0.8125rem] leading-snug text-ink-soft [overflow-wrap:anywhere]">{t('goes_to', { email: mailbox })}</p>}
                        </Field>
                        <fieldset>
                            <legend className={`${labelCls} leading-snug`}>{t('contactMethod')}</legend>
                            <div className="mt-2 flex h-12 items-center gap-x-6">
                                {(['email', 'phone'] as const).map(m => (
                                    <label key={m} onPointerDown={() => { byPointer.current = true }} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-base text-ink">
                                        <input
                                            type="radio"
                                            value={m}
                                            defaultChecked={m === 'email'}
                                            {...methodField}
                                            // choosing "phone" makes the number required and goes to it; choosing "email" clears that error
                                            onChange={e => {
                                                methodField.onChange(e)
                                                if (m === 'email') trigger('phone')
                                                else if (byPointer.current && !getValues('phone')?.trim()) setFocus('phone')
                                                byPointer.current = false
                                            }}
                                            className="size-4.5 shrink-0 cursor-pointer accent-brand"
                                        />
                                        {t(m === 'email' ? 'methodEmail' : 'methodPhone')}
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    </div>

                    {/* Row 4 */}
                    <Field data-invalid={!!errors.message}>
                        <FieldLabel htmlFor={ids.message} className={labelCls}>{t('message')}</FieldLabel>
                        <textarea
                            id={ids.message}
                            {...register('message', { validate: checkMessage })}
                            rows={4}
                            placeholder={t('messagePlaceholder')}
                            className="min-h-34 w-full resize-y rounded-sm border border-field bg-paper px-3.5 py-3 text-base text-ink placeholder:text-[#6b776a] outline-none transition-[border-color,box-shadow] duration-150 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand aria-invalid:border-destructive"
                            aria-required
                            aria-invalid={!!errors.message}
                            aria-describedby={describe(!!errors.message && `${ids.message}-err`, ids.note)}
                        />
                        <FieldError id={`${ids.message}-err`} errors={[errors.message]} />
                        <p id={ids.note} className="text-[0.875rem] leading-normal text-ink-soft">{t('sensitive')}</p>
                    </Field>

                    {/* Turnstile */}
                    <div className="empty:hidden">
                        {SITE_KEY && (
                            <Turnstile
                                sitekey={SITE_KEY}
                                language={TURNSTILE_LANG[locale]}
                                onLoad={() => { setCheckLoaded(true); setCheckFailed(false) }}
                                onVerify={tok => { setCfToken(tok); setNeedsCheck(false); setCheckFailed(false); setStatus(s => (s === 'blocked' ? 'idle' : s)) }}
                                onExpire={() => setCfToken(null)}
                                onError={() => { setCfToken(null); setCheckFailed(true) }}
                                onTimeout={() => { setCfToken(null); setCheckFailed(true) }}
                                theme="light"
                                // the check's own size from the start, so the consent box and Send do not move when it appears
                                fixedSize={!checkFailed || checkLoaded}
                            />
                        )}
                        {checkNote && (
                            <p id={ids.checkFailed} role="alert" className="note-in text-[0.875rem] leading-normal text-ink-soft">{t('check_failed')}</p>
                        )}
                    </div>

                    <div className="border-t border-rule pt-4">
                        <label className="flex min-h-11 cursor-pointer gap-3 text-[0.875rem] leading-normal text-ink-soft">
                            <input
                                type="checkbox"
                                {...register('consent', { required: t('err_consent') })}
                                aria-required
                                aria-invalid={!!errors.consent}
                                aria-describedby={errors.consent ? `${ids.consent}-err` : undefined}
                                className="mt-0.5 size-5 shrink-0 cursor-pointer accent-brand"
                            />
                            <span>
                                {t.rich('consent', {
                                    email: CONTACT.email,
                                    mail: nowrap,
                                    policy: c => <a href={`/${locale}/privacy-policy`} target="_blank" rel="noopener" className={`text-ink ${linkCls}`}>{c}</a>,
                                })}
                            </span>
                        </label>
                        <FieldError id={`${ids.consent}-err`} errors={[errors.consent]} className="mt-1.5" />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                        <Button
                            type="submit"
                            disabled={!hydrated || status === 'loading'}
                            aria-describedby={checkNote ? ids.checkFailed : needsCheck && !checkFailed ? ids.check : undefined}
                            className="h-12 w-full cursor-pointer rounded-sm px-6.5 text-base font-medium sm:w-fit"
                        >
                            <SendLabel busy={status === 'loading'} idle={t('submit')} sending={t('submitting')} />
                        </Button>
                        <span role="status" className="sr-only">{status === 'loading' ? t('submitting') : ''}</span>
                        <p className="max-w-[36ch] text-[0.875rem] leading-normal text-ink-soft">{t('terms_line')}</p>
                    </div>

                    <noscript>
                        <p className="text-[0.9375rem]">{t.rich('noscript', { phone: CONTACT.phoneDisplay[locale], email: CONTACT.email, tel: telLink, mail: mailLink })}</p>
                    </noscript>

                    {needsCheck && !checkFailed && (
                        <p id={ids.check} role="alert" className="note-in text-[0.9375rem] text-ink">{t('verify_first')}</p>
                    )}
                    {status === 'success' && (
                        <p role="status" className="note-in flex items-start gap-2 text-[0.9375rem] text-emerald">
                            <Check size={18} strokeWidth={2} aria-hidden className="tick-draw mt-0.5 shrink-0" />{t('success')}
                        </p>
                    )}
                    {(status === 'blocked' || status === 'undelivered' || status === 'error') && (
                        <NotSent key={attempt} reason={status} control={control} draftOf={draftOf} mailbox={mailbox} />
                    )}
                </FieldGroup>
            </form>
        </div>
    )
}

/** The enquiry has not gone: why, and what they wrote as an email draft that follows any further change. */
function NotSent({ reason, control, draftOf, mailbox }: { reason: NotSentReason; control: Control<FormData>; draftOf: (d: Partial<FormData>) => Draft; mailbox: string }) {
    const t = useTranslations('ContactForm')
    const locale = asLocale(useLocale())
    const draft = draftOf(useWatch({ control }))
    const title = useRef<HTMLParagraphElement>(null)
    const id = useId()
    useEffect(() => { title.current?.focus() }, [])

    const values = {
        email: mailbox,
        phone: CONTACT.phoneDisplay[locale],
        tel: telLink,
        mail: nowrap,
    }
    return (
        <div role="group" aria-labelledby={id} className="note-in rounded-sm border border-rule-strong bg-tint p-5">
            <p id={id} ref={title} tabIndex={-1} className="font-medium outline-none">{t(reason === 'undelivered' ? 'preview_title' : 'not_sent')}</p>
            <p className="mb-4 mt-1">
                {t.rich(reason === 'undelivered' ? 'preview_body' : reason === 'blocked' ? 'blocked_body' : 'error_body', values)}
            </p>
            <DraftActions
                draft={draft}
                labels={{
                    open: t('preview_draft'),
                    copy: t('draft_copy'),
                    copied: t.rich('draft_copied', { email: mailbox, mail: nowrap }),
                    long: t('draft_long'),
                    byHand: t('draft_by_hand'),
                }}
            />
        </div>
    )
}

export default ContactForm
