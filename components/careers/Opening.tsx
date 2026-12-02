import type { CSSProperties } from 'react'
import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import { CAREER_DEPARTMENTS } from '@/data/careers'
import { GROUP_TITLES } from '@/data/people'
import { asLocale } from '@/data/services'
import { Link } from '@/i18n/navigation'
import css from './careers.module.css'
import { FULL_SCREEN } from './sizes'

/**
 * Four columns of one Bangkok photograph rise out of the paper, and become one picture as the page scrolls.
 * Over it: one sentence, and the departments, each in its own column.
 */
export default async function Opening() {
    const [t, raw] = await Promise.all([getTranslations('Site.careers'), getLocale()])
    const locale = asLocale(raw)

    return (
        <section className={css.opening}>
            <div className={css.stage}>
                <div className={`${css.words} absolute inset-x-0 top-0`}>
                    <div className="wrap pb-4 pt-[clamp(24px,5.5svh,64px)]">
                        <h1 className={css.heading}>
                            <span className="hero-fade" style={{ '--step': -4 } as CSSProperties}>{t('h1_a')} </span>
                            <span className="hero-fade" style={{ '--step': -3 } as CSSProperties}>{t('h1_b')}</span>
                        </h1>
                        <div className="hero-fade mt-[clamp(14px,2.6svh,28px)]" style={{ '--step': -1 } as CSSProperties}>
                            <p className="max-w-[40ch] text-balance text-[clamp(1.0625rem,1rem+0.3vw,1.25rem)] leading-[1.5] text-ink-soft lg:max-w-[48ch]">{t('hero_sub')}</p>
                            <div className="mt-[clamp(16px,2.6svh,28px)] flex flex-wrap items-center gap-x-6 gap-y-2">
                                <a href="#apply" className="btn inline-flex min-h-13 items-center rounded-sm bg-brand px-7 font-medium text-white hover:bg-brand-hover">{t('cta_apply')}</a>
                                <Link href="/about/people" className="inline-flex min-h-11 items-center font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">{t('cta_people')}</Link>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={css.columns} role="img" aria-label={t('hero_alt')}>
                    {[0, 1, 2, 3].map(i => (
                        <div key={i} className={css.column} style={{ '--i': i } as CSSProperties}>
                            <div className={css.shaft}>
                                <div className={css.picture}>
                                    <Image src="/images/v3/bangkok-street.jpg" alt="" fill preload={i === 0} quality={60} loading={i === 0 ? undefined : 'eager'} sizes={FULL_SCREEN} className="object-cover" />
                                </div>
                                <div className={css.shade} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className={`${css.joined} on-photo`}>
                <p className={`${css.statement} wrap py-[clamp(72px,16svh,200px)]`}>{t('statement')}</p>
                <nav aria-label={t('departments')} className={`${css.index} mt-auto`}>
                    <ul className="grid border-t border-rule-on-dark lg:grid-cols-4">
                        {CAREER_DEPARTMENTS.map(d => (
                            <li key={d.key} className="border-rule-on-dark max-lg:border-b lg:border-l lg:first:border-l-0">
                                <a href={`#${d.key}`} className="group flex min-h-16 flex-col justify-center px-(--gut) py-4 transition-colors duration-300 hover:bg-brand/70 lg:min-h-[clamp(180px,30svh,320px)] lg:justify-between lg:pb-8 lg:pl-(--edge) lg:pr-5 lg:pt-0">
                                    <span className="hidden h-0.5 w-full origin-left scale-x-[0.2] bg-gold transition-transform duration-500 group-hover:scale-x-100 lg:block" aria-hidden />
                                    <span className="text-[clamp(1.1875rem,1rem+0.7vw,1.75rem)] font-medium leading-tight text-balance [:lang(th)_&]:leading-normal">{GROUP_TITLES[d.key][locale]}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </section>
    )
}
