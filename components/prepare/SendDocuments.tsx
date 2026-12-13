'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Turnstile, useTurnstile } from 'react-turnstile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CONTACT, telHref } from '@/data/contact'
import { MESSAGE_MAX, MESSAGE_MIN, isPhone } from '@/lib/contact-rules'
import { KEEP_DAYS, fileSize } from '@/lib/documents'
import { isEmail } from '@/lib/email-rule'
import { asLocale } from '@/lib/locale'
import s from './prepare.module.css'

export type Chosen = { id: string; file: File }
type Props = {
    checklist: string
    category: string
    mailbox: string
    files: Chosen[]
    /** items of the list that have no file yet */
    missing: number
    onSent: () => void
}
type Status = 'idle' | 'sending' | 'sent' | 'preview' | 'blocked' | 'error' | 'too_large' | 'type'
type Fields = { name: string; email: string; phone: string; message: string; consent: boolean }

// as on the contact form: Cloudflare's always-pass key in development only; in production a missing key offers email instead
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
    || (process.env.NODE_ENV !== 'production' ? '1x00000000000000000000AA' : '')
const TURNSTILE_LANG: Record<string, 'en' | 'th' | 'zh-cn'> = { en: 'en', th: 'th', cn: 'zh-cn' }
const CHECK_TIMEOUT_MS = 15_000
const noop = () => () => {}

const linkCls = 'font-medium whitespace-nowrap underline decoration-rule-strong underline-offset-4 hover:decoration-current'
const inputCls = 'h-12 px-3.5 rounded-sm bg-paper border-field text-base md:text-base text-ink placeholder:text-[#6b776a] focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand aria-invalid:border-destructive'
const labelCls = 'text-[0.9375rem] font-medium text-ink'

/** Posts the files and the form, reporting how much has gone up. */
function post(body: FormData, onProgress: (share: number) => void) {
    return new Promise<{ status: number; json: { delivered?: boolean; error?: string } | null }>((resolve, reject) => {
        const x = new XMLHttpRequest()
        x.open('POST', '/api/documents')
        x.responseType = 'json'
        x.upload.onprogress = e => { if (e.lengthComputable) onProgress(e.loaded / e.total) }
        x.onload = () => resolve({ status: x.status, json: x.response })
        x.onerror = () => reject(new Error('network'))
        x.send(body)
    })
}

/**
 * Under a checklist: the visitor's name, email and enquiry, and Send. The files go with them to the department mailbox.
 * "Sent" shows only when the server says they reached the firm (lib/enquiries.ts).
 */
export default function SendDocuments({ checklist, category, mailbox, files, missing, onSent }: Props) {
    const t = useTranslations('Site.upload')
    const f = useTranslations('ContactForm')
    const locale = asLocale(useLocale())
    const hydrated = useSyncExternalStore(noop, () => true, () => false)
    const id = useId()
    const [v, setV] = useState<Fields>({ name: '', email: '', phone: '', message: '', consent: false })
    const [errors, setErrors] = useState<Partial<Record<keyof Fields | 'files', string>>>({})
    const [status, setStatus] = useState<Status>('idle')
    const [share, setShare] = useState(0)
    const [sentTo, setSentTo] = useState('')
    const [cfToken, setCfToken] = useState<string | null>(null)
    const [checkLoaded, setCheckLoaded] = useState(false)
    const [checkFailed, setCheckFailed] = useState(!SITE_KEY)
    const [needsCheck, setNeedsCheck] = useState(false)
    const turnstile = useTurnstile()
    const note = useRef<HTMLParagraphElement>(null)

    useEffect(() => {
        if (checkLoaded || !SITE_KEY) return
        const timer = setTimeout(() => setCheckFailed(true), CHECK_TIMEOUT_MS)
        return () => clearTimeout(timer)
    }, [checkLoaded])
    // the outcome takes focus, so a screen reader hears it
    useEffect(() => { if (status !== 'idle' && status !== 'sending') note.current?.focus() }, [status])

    const total = files.reduce((n, x) => n + x.file.size, 0)
    const set = <K extends keyof Fields>(k: K, value: Fields[K]) => { setV(p => ({ ...p, [k]: value })); if (errors[k]) setErrors(e => ({ ...e, [k]: undefined })) }

    const check = () => {
        const e: typeof errors = {}
        if (!v.name.trim()) e.name = f('err_name')
        if (!isEmail(v.email.trim())) e.email = f('err_email')
        if (v.phone.trim() && !isPhone(v.phone.trim())) e.phone = f('err_phone')
        if (v.message.trim().length < MESSAGE_MIN) e.message = f('err_message')
        else if (v.message.trim().length > MESSAGE_MAX) e.message = f('err_message_long')
        if (!v.consent) e.consent = t('err_consent')
        if (files.length === 0) e.files = t('err_none')
        setErrors(e)
        const first = (['files', 'name', 'email', 'phone', 'message', 'consent'] as const).find(k => e[k])
        if (first) document.getElementById(`${id}-${first}`)?.focus()
        return !first
    }

    const submit = async (ev: React.FormEvent) => {
        ev.preventDefault()
        if (!check()) return
        if (!cfToken) {
            if (checkFailed) setStatus('blocked')
            else setNeedsCheck(true)
            return
        }
        const body = new FormData()
        body.set('checklist', checklist)
        body.set('category', category)
        body.set('name', v.name.trim())
        body.set('email', v.email.trim())
        if (v.phone.trim()) body.set('phone', v.phone.trim())
        body.set('message', v.message.trim())
        body.set('consent', 'true')
        body.set('locale', locale)
        body.set('cfToken', cfToken)
        for (const x of files) body.append(`f:${x.id}`, x.file, x.file.name)

        setStatus('sending'); setShare(0)
        try {
            const res = await post(body, setShare)
            if (res.status === 413) setStatus('too_large')
            else if (res.status === 415) setStatus('type')
            else if (res.status >= 400) setStatus('error')
            else if (res.json?.delivered === true) {
                setSentTo(v.name.trim())
                setStatus('sent')
                setV({ name: '', email: '', phone: '', message: '', consent: false })
                onSent()
            } else setStatus('preview')
        } catch {
            setStatus('error')
        }
        setCfToken(null)
        turnstile?.reset()
    }

    const mail = (c: ReactNode) => <a href={`mailto:${mailbox}`} className={linkCls}>{c}</a>
    const tel = (c: ReactNode) => <a href={telHref} className={linkCls}>{c}</a>
    const values = { email: mailbox, phone: CONTACT.phoneDisplay[locale], mail, tel }
    const optional = <span className="font-normal text-ink-soft">{locale === 'cn' ? `（${f('optional')}）` : `(${f('optional')})`}</span>
    const err = (k: keyof typeof errors) => errors[k] && <p id={`${id}-${k}-err`} className="text-[0.875rem] text-destructive">{errors[k]}</p>
    const aria = (k: keyof Fields) => ({ id: `${id}-${k}`, 'aria-invalid': !!errors[k] || undefined, 'aria-describedby': errors[k] ? `${id}-${k}-err` : undefined })

    return (
        <section id="send" aria-labelledby={`${id}-title`} className={s.send}>
            <h2 id={`${id}-title`} className={s.sendTitle}>{t('title')}</h2>
            <p className={s.sendLead}>{t('lead')}</p>

            {/* what goes */}
            <p id={`${id}-files`} tabIndex={-1} className={s.sendCount} aria-live="polite">
                {files.length ? t('count', { n: files.length, size: fileSize(total) }) : t('count_none')}
                {files.length > 0 && missing > 0 && <span> {t('missing', { n: missing })}</span>}
            </p>
            {err('files')}

            <form noValidate onSubmit={submit} className="mt-6 grid gap-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="grid gap-1.5">
                        <label htmlFor={`${id}-name`} className={labelCls}>{f('name')}</label>
                        <Input {...aria('name')} value={v.name} onChange={e => set('name', e.target.value)} autoComplete="name" maxLength={200} aria-required className={inputCls} />
                        {err('name')}
                    </div>
                    <div className="grid gap-1.5">
                        <label htmlFor={`${id}-email`} className={labelCls}>{f('email')}</label>
                        <Input {...aria('email')} type="email" inputMode="email" autoComplete="email" value={v.email} onChange={e => set('email', e.target.value)} aria-required className={inputCls} />
                        {err('email')}
                    </div>
                    <div className="grid gap-1.5">
                        <label htmlFor={`${id}-phone`} className={labelCls}><span>{f('phone')} {optional}</span></label>
                        <Input {...aria('phone')} type="tel" inputMode="tel" autoComplete="tel" value={v.phone} onChange={e => set('phone', e.target.value)} className={inputCls} />
                        {err('phone')}
                    </div>
                </div>
                <div className="grid gap-1.5">
                    <label htmlFor={`${id}-message`} className={labelCls}>{t('message')}</label>
                    <textarea
                        {...aria('message')}
                        rows={4}
                        value={v.message}
                        onChange={e => set('message', e.target.value)}
                        placeholder={t('message_placeholder')}
                        aria-required
                        className="min-h-34 w-full resize-y rounded-sm border border-field bg-paper px-3.5 py-3 text-base text-ink placeholder:text-[#6b776a] outline-none transition-[border-color,box-shadow] duration-150 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand aria-invalid:border-destructive"
                    />
                    {err('message')}
                </div>

                <div className="empty:hidden">
                    {SITE_KEY && (
                        <Turnstile
                            sitekey={SITE_KEY}
                            language={TURNSTILE_LANG[locale]}
                            onLoad={() => { setCheckLoaded(true); setCheckFailed(false) }}
                            onVerify={tok => { setCfToken(tok); setNeedsCheck(false); setCheckFailed(false); setStatus(x => (x === 'blocked' ? 'idle' : x)) }}
                            onExpire={() => setCfToken(null)}
                            onError={() => { setCfToken(null); setCheckFailed(true) }}
                            onTimeout={() => { setCfToken(null); setCheckFailed(true) }}
                            theme="light"
                            // the check's own size from the start, so the consent box and Send do not move when it appears.
                            // Kept if it never loads: no note takes its place here, so closing it would move them unasked
                            fixedSize
                        />
                    )}
                </div>

                <div className="border-t border-rule pt-4">
                    <p className="mb-3 text-[0.9375rem] text-ink">{t('keep', { days: KEEP_DAYS })}</p>
                    <label className="flex min-h-11 cursor-pointer gap-3 text-[0.875rem] leading-normal text-ink-soft">
                        <input
                            type="checkbox"
                            {...aria('consent')}
                            checked={v.consent}
                            onChange={e => set('consent', e.target.checked)}
                            aria-required
                            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-brand"
                        />
                        <span>
                            {t.rich('consent', {
                                email: CONTACT.email,
                                mail: c => <span className="whitespace-nowrap">{c}</span>,
                                policy: c => <a href={`/${locale}/privacy-policy`} target="_blank" rel="noopener" className={`text-ink ${linkCls}`}>{c}</a>,
                            })}
                        </span>
                    </label>
                    {err('consent')}
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                    <Button type="submit" disabled={!hydrated || status === 'sending'} className="h-12 w-full cursor-pointer rounded-sm px-6.5 text-base font-medium sm:w-fit">
                        {status === 'sending' ? t('sending', { pct: Math.round(share * 100) }) : t('send')}
                    </Button>
                    <p className="max-w-[40ch] text-[0.875rem] leading-normal text-ink-soft">{t('terms')}</p>
                </div>
                {status === 'sending' && <div className={s.meter} aria-hidden><span style={{ transform: `scaleX(${share})` }} /></div>}

                {needsCheck && !checkFailed && <p role="alert" className="text-[0.9375rem] text-ink">{f('verify_first')}</p>}

                {status === 'sent' && (
                    <p ref={note} tabIndex={-1} role="status" className="rounded-sm border-t-2 border-emerald bg-tint p-5 font-medium text-ink outline-none">{t('sent', { name: sentTo })}</p>
                )}
                {(['preview', 'blocked', 'error', 'too_large', 'type'] as const).includes(status as never) && (
                    <div role="group" aria-labelledby={`${id}-out`} className="rounded-sm border border-rule-strong bg-tint p-5">
                        <p id={`${id}-out`} ref={note} tabIndex={-1} className="font-medium outline-none">{t(status === 'preview' ? 'preview_title' : 'not_sent')}</p>
                        <p className="mt-1">{t.rich(`${status as 'preview' | 'blocked' | 'error' | 'too_large' | 'type'}_body`, values)}</p>
                    </div>
                )}
            </form>
        </section>
    )
}
