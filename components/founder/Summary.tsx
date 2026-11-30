import type { CSSProperties } from 'react'
import { getLocale } from 'next-intl/server'
import { FOUNDER } from '@/data/founder'
import { asLocale } from '@/data/services'
import { words } from './split'
import s from './founder.module.css'

/** The summary, set large; the words brighten one after another as the reader scrolls. */
export default async function Summary() {
    const locale = asLocale(await getLocale())
    const text = FOUNDER.summary[locale].replace(/'/g, '’')
    // English is split at its spaces, so a hyphenated word never breaks
    const parts = locale === 'en' ? text.split(/(\s+)/) : words(text, locale === 'cn' ? 'zh' : locale)
    return (
        <section className={`on-dark bg-brand text-white ${s.summary}`}>
            <div className="wrap">
                <p className={s.summaryText}>
                    <span className="sr-only">{text}</span>
                    <span aria-hidden>
                        {parts.map((w, i) => /^\s+$/.test(w) ? w : <span key={i} className={s.word} style={{ '--p': +(i / parts.length).toFixed(3) } as CSSProperties}>{w}</span>)}
                    </span>
                </p>
            </div>
        </section>
    )
}
