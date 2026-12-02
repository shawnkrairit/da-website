import { ShieldCheck } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'
import { CONTACT, telHref } from '@/data/contact'
import { asLocale } from '@/data/services'
import { Link } from '@/i18n/navigation'

/**
 * The firm's payment rule, where a client may be about to pay: bank details are never on an invoice, and payment
 * instructions are confirmed by phone before any transfer. The full notice is on the Legal page (#payments).
 */
export default async function PaymentNotice({ className = '' }: { className?: string }) {
    const [t, raw] = await Promise.all([getTranslations('Site'), getLocale()])
    const locale = asLocale(raw)
    return (
        <aside aria-labelledby="payment-notice" className={`flex gap-3.5 border-l-2 border-gold bg-paper/70 py-3.5 pl-4 pr-3 ${className}`}>
            <ShieldCheck size={22} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0 text-brand" />
            <div className="min-w-0">
                <h2 id="payment-notice" className="text-[1.0625rem] font-medium leading-snug tracking-normal">{t('legal.s5_t')}</h2>
                <p className="mt-1 max-w-[52ch] text-[0.9375rem] leading-[1.55] text-ink-soft [text-wrap:pretty]">
                    {t.rich('pay.body', {
                        phone: CONTACT.phoneDisplay[locale],
                        tel: chunks => <a href={telHref} className="whitespace-nowrap font-medium text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-current">{chunks}</a>,
                    })}{' '}
                    <Link href="/legal#payments" className="whitespace-nowrap text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-current">{t('pay.more')}</Link>
                </p>
            </div>
        </aside>
    )
}
