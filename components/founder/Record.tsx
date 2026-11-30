import { getLocale, getTranslations } from 'next-intl/server'
import { FOUNDER } from '@/data/founder'
import { asLocale } from '@/data/services'
import PrintButton from './PrintButton'
import s from './founder.module.css'

/** Several terms in one office read better as one line each. */
const terms = (years: string) => years.split(/,\s*|\s+and\s+|\s+และ\s+|、/)

/** A date the record was checked on, not the date of an office: set smaller. */
const NOTE = /^(As at|ข้อมูล ณ|截至)/

/**
 * Offices held, as a ledger. Public offices are a record only: nothing in this section links to a service,
 * a prescreen or an enquiry.
 */
export default async function Record() {
    const [t, raw] = await Promise.all([getTranslations('Site.founder'), getLocale()])
    const locale = asLocale(raw)
    return (
        <section id="record" aria-labelledby="record-title" className={s.record}>
            <div className="wrap">
                <div className={s.recordHead}>
                    <h2 id="record-title" className="section-rule text-h2">{t('record_title')}</h2>
                    <PrintButton label={t('print')} />
                </div>
                {FOUNDER.sections.map(sec => (
                    <div key={sec.id} className={s.chapter}>
                        <div className={s.chapterHead}><h3 className={s.chapterTitle}>{sec.title[locale]}</h3></div>
                        <ul className={s.ledger}>
                            {sec.items.map(it => (
                                <li key={it.text.en} className={s.entry}>
                                    <p className={s.years}>
                                        {it.years && terms(it.years[locale]).map(y => (
                                            <span key={y} className={NOTE.test(y) ? s.yearNote : s.year}>{y}</span>
                                        ))}
                                    </p>
                                    <p className={s.entryText}>{it.text[locale]}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </section>
    )
}
