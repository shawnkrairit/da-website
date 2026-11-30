import { getLocale, getTranslations } from 'next-intl/server'
import { RevealItem, Stagger } from '@/components/motion/Reveal'
import { openVacancies, vacancyDate } from '@/data/careers'
import { GROUP_TITLES } from '@/data/people'
import { asLocale } from '@/data/services'

/** Open positions as the firm lists them in data/careers.ts. Renders nothing while there are none. */
export default async function Vacancies() {
    const rows = openVacancies()
    if (!rows.length) return null
    const [t, raw] = await Promise.all([getTranslations('Site.careers'), getLocale()])
    const locale = asLocale(raw)

    return (
        <section className="section-pad border-t border-rule" aria-labelledby="vacancies-title">
            <div className="wrap">
                <h2 id="vacancies-title" className="text-h2">{t('vac_title')}</h2>
                <Stagger as="ul" className="mt-[clamp(24px,3vw,48px)] border-t border-rule-strong">
                    {rows.map(v => (
                        <RevealItem as="li" key={v.id} className="border-b border-rule">
                            <div className="grid gap-x-8 gap-y-2 py-6 lg:grid-cols-[minmax(0,1fr)_16rem_auto] lg:items-baseline">
                                <div>
                                    <h3 className="text-h3">{v.title[locale]}</h3>
                                    {v.summary && <p className="mt-1.5 max-w-[60ch] text-ink-soft">{v.summary[locale]}</p>}
                                </div>
                                <p className="text-ink-soft">
                                    {GROUP_TITLES[v.department][locale]}
                                    {v.closes && <span className="block">{t('vac_closes', { date: vacancyDate(v.closes, locale) })}</span>}
                                </p>
                                <a href="#apply" data-vacancy={v.id} aria-label={`${t('vac_apply')}${locale === 'cn' ? '：' : ': '}${v.title[locale]}`} className="inline-flex min-h-11 items-center font-medium underline decoration-gold decoration-2 underline-offset-[6px] hover:decoration-brand">{t('vac_apply')}</a>
                            </div>
                        </RevealItem>
                    ))}
                </Stagger>
            </div>
        </section>
    )
}
