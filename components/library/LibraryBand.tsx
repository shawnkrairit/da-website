import type { CSSProperties } from 'react'
import { getTranslations } from 'next-intl/server'
import { ArrowUpRight } from 'lucide-react'
import { LIBRARY_URL } from '@/data/library'
import s from './library.module.css'

/** Drawn books, as on the Founder page: width, height in percent, tone. Decoration only. */
const SPINES: [number, number, string][] = [
    [1, 78, 'stone'], [1.5, 92, 'green'], [1, 84, 'line'], [1.2, 70, 'brass'], [1.9, 96, 'paper'], [1, 80, 'moss'], [1.4, 88, 'stone'],
    [1, 74, 'line'], [1.7, 94, 'green'], [1.1, 82, 'paper'], [1, 90, 'brass'], [1.5, 76, 'moss'], [1, 86, 'stone'], [1.3, 98, 'line'], [1, 80, 'green'],
]

/** The way to the Dej-Udom Library: one link, a shelf of drawn books that rise under the pointer. */
async function LibraryBand() {
    const t = await getTranslations('Site.library')
    return (
        <section aria-labelledby="library-title" className={s.band}>
            <a href={LIBRARY_URL} target="_blank" rel="noopener" className={`on-dark ${s.link}`}>
                <div className={`wrap ${s.inner}`}>
                    <div className={s.words}>
                        <h2 id="library-title" lang="en" className="text-h2">{t('title')}</h2>
                        <p className={s.lead}>{t('lead')}</p>
                        <p className={s.open}><span>{t('open')}</span><ArrowUpRight size={20} strokeWidth={1.5} aria-hidden /><span className="sr-only"> ({t('new_tab')})</span></p>
                    </div>
                    <div aria-hidden className={s.shelf}>
                        {SPINES.map(([w, h, tone], i) => <span key={i} data-tone={tone} style={{ '--w': w, '--h': h, '--i': i } as CSSProperties} />)}
                    </div>
                </div>
            </a>
        </section>
    )
}

export default LibraryBand
