import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import { CAREER_DEPARTMENTS } from '@/data/careers'
import { GROUP_SERVICE, GROUP_TITLES } from '@/data/people'
import { SERVICES, asLocale } from '@/data/services'
import { Link } from '@/i18n/navigation'
import css from './careers.module.css'
import { FULL_SCREEN } from './sizes'

/**
 * A window per department: its name, and its work in the words of the firm's own service page. The words stand left
 * and right in turn, so each photograph keeps its other half.
 */
export default async function Departments() {
    const [t, raw] = await Promise.all([getTranslations('Site.careers'), getLocale()])
    const locale = asLocale(raw)

    return CAREER_DEPARTMENTS.map((d, i) => {
        const service = SERVICES.find(s => s.key === GROUP_SERVICE[d.key])
        return (
            <section key={d.key} id={d.key} aria-labelledby={`${d.key}-name`} className={`${css.window} ${i % 2 ? css.right : ''} on-photo`}>
                <div className={`${css.view} ${d.close ? css.close : ''}`} aria-hidden>
                    {/* not lazy: a photo fixed behind its own window is not reliably seen by the lazy loader */}
                    <Image src={d.image} alt="" fill quality={60} loading="eager" fetchPriority="low" sizes={FULL_SCREEN} className="object-cover" style={{ objectPosition: d.focus }} />
                </div>
                <div className={css.veil} aria-hidden />
                <div className={css.edge} aria-hidden />
                <div className={`wrap ${css.inner}`}>
                    <div className={css.block}>
                        <h2 id={`${d.key}-name`} className={css.dept}>{GROUP_TITLES[d.key][locale]}</h2>
                        {service && <p className="mt-[clamp(16px,1.8vw,28px)] max-w-[34ch] text-[clamp(1.125rem,1rem+0.4vw,1.375rem)] leading-[1.5] text-white/90">{service.line[locale]}</p>}
                        <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-1">
                            <a href="#apply" data-department={d.key} className="inline-flex min-h-11 items-center font-medium underline decoration-gold decoration-2 underline-offset-[6px] transition-colors duration-150 hover:decoration-white">{t('dept_apply')}</a>
                            {service && <Link href={`/expertise/${service.slug}`} className="inline-flex min-h-11 items-center text-white/90 underline decoration-white/40 underline-offset-[6px] transition-colors duration-150 hover:text-white hover:decoration-white">{t('dept_work')}</Link>}
                        </div>
                    </div>
                </div>
            </section>
        )
    })
}
