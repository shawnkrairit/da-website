import { getTranslations } from 'next-intl/server'
import { CONTACT } from '@/data/contact'
import { openVacancies } from '@/data/careers'
import { Link } from '@/i18n/navigation'
import ApplicationBuilder from './ApplicationBuilder'
import css from './careers.module.css'

/** How to apply. The builder needs JavaScript; the plain instructions and address under it do not. */
export default async function Apply() {
    const t = await getTranslations('Site.careers')
    const vacancies = openVacancies().map(v => ({ id: v.id, title: v.title, department: v.department, role: v.role }))

    return (
        <section id="apply" className="scroll-mt-0 bg-tint py-[clamp(72px,9vw,144px)]" aria-labelledby="apply-title">
            <noscript><style>{'[data-builder]{display:none!important}[data-nojs]{display:list-item!important}'}</style></noscript>
            <div className="wrap">
                <ApplicationBuilder vacancies={vacancies}>
                    <h2 id="apply-title" className={css.name}>{t('apply_title')}</h2>
                </ApplicationBuilder>

                <div className="mt-[clamp(48px,6vw,88px)] grid gap-x-12 gap-y-6 border-t border-rule-strong pt-8 lg:grid-cols-2">
                    <div>
                        <h3 className="text-h3">{t('self_title')}</h3>
                        <p className="mt-2 max-w-[52ch] text-ink-soft">{t('self_body')}</p>
                        <a
                            href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(t('self_subject'))}`}
                            className="mt-3 inline-flex min-h-11 items-center text-[1.25rem] font-medium underline decoration-gold decoration-2 underline-offset-[6px] hover:decoration-brand"
                        >
                            {CONTACT.email}
                        </a>
                    </div>
                    <ul className="space-y-2.5 text-[0.9375rem] text-ink-soft">
                        <li data-nojs className="hidden">{t('note_vacancy')}</li>
                        <li data-nojs className="hidden">{t('note_store')}</li>
                        <li>{t('note_sensitive')}</li>
                        <li>{t.rich('note_privacy', { link: c => <Link href="/privacy-policy#section-6" className="text-ink underline decoration-rule-strong underline-offset-[4px] hover:decoration-current">{c}</Link> })}</li>
                    </ul>
                </div>
            </div>
        </section>
    )
}
