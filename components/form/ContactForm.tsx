'use client'

import { useForm, Controller } from 'react-hook-form'
import { useId, useState } from 'react'
import { z } from 'zod'
import { useTranslations, useLocale } from 'next-intl'
import { Turnstile, useTurnstile } from 'react-turnstile'
import { Field, FieldLabel, FieldError, FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
    Select, SelectTrigger, SelectValue,
    SelectContent, SelectItem,
} from '@/components/ui/select'
import { DEPARTMENTS } from '@/data/departments'
import type { LocaleKey } from '@/data/practices'

const schema = z.object({
    name:         z.string().min(1, 'Name is required'),
    company:      z.string().optional(),
    email:        z.email('Invalid email address'),
    practiceArea: z.string().min(1, 'Please select a practice area'),
    message:      z.string().min(10, 'Message must be at least 10 characters'),
})

type FormData = z.infer<typeof schema>

// solid brand focus ring (the translucent gold ring was below 3:1 contrast); 16px text at every width so iPad Safari doesn't zoom
const inputCls = 'h-12 rounded-sm bg-paper border-rule-strong text-base md:text-base text-ink placeholder:text-[#6b776a] focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand aria-invalid:border-destructive'
const selectTriggerCls = 'w-full data-[size=default]:h-12 rounded-sm bg-paper border-rule-strong text-base text-ink focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand data-[placeholder]:text-[#6b776a] aria-invalid:border-destructive'
const labelCls = 'text-[0.9375rem] font-medium text-ink'

type Props = {
    /** index into DEPARTMENTS[locale] to preselect, e.g. on a service page */
    defaultDepartment?: number
}

function ContactForm({ defaultDepartment }: Props) {
    const t = useTranslations('ContactForm')
    const rawLocale = useLocale()
    const locale = (rawLocale as LocaleKey) in { en: 1, th: 1, cn: 1 } ? rawLocale as LocaleKey : 'en'
    const practiceAreas = DEPARTMENTS[locale]

    const [cfToken, setCfToken] = useState<string | null>(null)
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
    const [needsCheck, setNeedsCheck] = useState(false)
    const turnstile = useTurnstile()
    const id = useId()
    const ids = {
        name: `${id}-name`, company: `${id}-company`, email: `${id}-email`,
        area: `${id}-area`, areaLabel: `${id}-area-label`, message: `${id}-message`, check: `${id}-check`,
    }

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors },
    } = useForm<FormData>({ mode: 'onTouched' })

    const onSubmit = async (data: FormData) => {
        // explain instead of silently disabling the button while the spam check is still running
        if (!cfToken) { setNeedsCheck(true); return }

        const parsed = schema.safeParse(data)
        if (!parsed.success) return

        setStatus('loading')
        try {
            const res = await fetch('/api/form', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...parsed.data, cfToken }),
            })
            if (!res.ok) throw new Error()
            setStatus('success')
            reset()
            setCfToken(null)
        } catch {
            setStatus('error')
            turnstile.reset()
        }
    }

    return (
        <div className="flex flex-col gap-6">

            <form onSubmit={handleSubmit(onSubmit)}>
                <FieldGroup className="gap-4">
                    {/* Row 1 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field data-invalid={!!errors.name}>
                            <FieldLabel htmlFor={ids.name} className={labelCls}>{t('name')}</FieldLabel>
                            <Input
                                id={ids.name}
                                {...register('name', { required: t('err_name'), validate: v => v.trim().length > 0 || t('err_name') })}
                                autoComplete="name"
                                enterKeyHint="next"
                                placeholder={t('namePlaceholder')}
                                aria-invalid={!!errors.name}
                                aria-describedby={errors.name ? `${ids.name}-err` : undefined}
                                className={inputCls}
                            />
                            <FieldError id={`${ids.name}-err`} errors={[errors.name]} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor={ids.company} className={labelCls}>{t('company')}</FieldLabel>
                            <Input id={ids.company} {...register('company')} autoComplete="organization" enterKeyHint="next" placeholder={t('companyPlaceholder')} className={inputCls} />
                        </Field>
                    </div>

                    {/* Row 2 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field data-invalid={!!errors.email}>
                            <FieldLabel htmlFor={ids.email} className={labelCls}>{t('email')}</FieldLabel>
                            <Input
                                id={ids.email}
                                {...register('email', { required: t('err_email'), validate: v => schema.shape.email.safeParse(v).success || t('err_email') })}
                                type="email"
                                inputMode="email"
                                autoComplete="email"
                                enterKeyHint="next"
                                placeholder={t('emailPlaceholder')}
                                aria-invalid={!!errors.email}
                                aria-describedby={errors.email ? `${ids.email}-err` : undefined}
                                className={inputCls}
                            />
                            <FieldError id={`${ids.email}-err`} errors={[errors.email]} />
                        </Field>
                        <Field data-invalid={!!errors.practiceArea}>
                            <FieldLabel id={ids.areaLabel} htmlFor={ids.area} className={labelCls}>{t('practiceArea')}</FieldLabel>
                            <Controller
                                name="practiceArea"
                                control={control}
                                rules={{ required: t('err_area') }}
                                defaultValue={defaultDepartment !== undefined ? practiceAreas[defaultDepartment] ?? '' : ''}
                                render={({ field }) => (
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <SelectTrigger
                                            id={ids.area}
                                            aria-labelledby={ids.areaLabel}
                                            aria-invalid={!!errors.practiceArea}
                                            aria-describedby={errors.practiceArea ? `${ids.area}-err` : undefined}
                                            className={selectTriggerCls}
                                        >
                                            <SelectValue placeholder={t('practiceAreaPlaceholder')} />
                                        </SelectTrigger>
                                        <SelectContent className="bg-paper border-rule">
                                            {practiceAreas.map(a => (
                                                <SelectItem key={a} value={a}>{a}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            <FieldError id={`${ids.area}-err`} errors={[errors.practiceArea]} />
                        </Field>
                    </div>

                    {/* Row 3 */}
                    <Field data-invalid={!!errors.message}>
                        <FieldLabel htmlFor={ids.message} className={labelCls}>{t('message')}</FieldLabel>
                        <textarea
                            id={ids.message}
                            {...register('message', { required: t('err_message'), minLength: { value: 10, message: t('err_message') } })}
                            rows={4}
                            placeholder={t('messagePlaceholder')}
                            className="min-h-34 w-full resize-y rounded-sm border border-rule-strong bg-paper px-3.5 py-3 text-base text-ink placeholder:text-[#6b776a] outline-none transition-[border-color,box-shadow] duration-150 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand aria-invalid:border-destructive"
                            aria-invalid={!!errors.message}
                            aria-describedby={errors.message ? `${ids.message}-err` : undefined}
                        />
                        <FieldError id={`${ids.message}-err`} errors={[errors.message]} />
                    </Field>

                    {/* Turnstile */}
                    <div>
                        <Turnstile
                            sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '1x00000000000000000000AA'}
                            onVerify={tok => { setCfToken(tok); setNeedsCheck(false) }}
                            onExpire={() => setCfToken(null)}
                            theme="light"
                        />
                    </div>

                    <Button
                        type="submit"
                        disabled={status === 'loading'}
                        aria-describedby={needsCheck ? ids.check : undefined}
                        className="h-12 w-full cursor-pointer rounded-sm px-6.5 text-base font-medium sm:w-fit"
                    >
                        {status === 'loading' ? t('submitting') : t('submit')}
                    </Button>

                    {needsCheck && (
                        <p id={ids.check} role="alert" className="text-[0.9375rem] text-ink">{t('verify_first')}</p>
                    )}
                    {status === 'success' && (
                        <p role="status" className="text-[0.9375rem] text-emerald">{t('success')}</p>
                    )}
                    {status === 'error' && (
                        <p role="alert" className="text-[0.9375rem] text-destructive">{t('error')}</p>
                    )}
                </FieldGroup>
            </form>
        </div>
    )
}

export default ContactForm
