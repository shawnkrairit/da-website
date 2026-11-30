import { ChevronDown } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { keepNames } from "@/components/service/keep";
import css from "@/components/service/services.module.css";
import { SECTORS } from "@/data/sectors";
import { asLocale } from "@/data/services";

/** One row per sector: its name is the button. Each row has its own address (#sector-energy) and opens when that names it. */
async function SectorsWeServe() {
    const [t, rawLocale] = await Promise.all([getTranslations('Site.sectors'), getLocale()]);
    const locale = asLocale(rawLocale);

    return (
        <section id="sectors" className={css.sectors}>
            <div className={`wrap ${css.split}`}>
                <div className={css.splitHead}>
                    <h2 className="section-rule text-h2">{t('title')}</h2>
                    <p className="mt-4 max-w-[36ch] text-lead text-ink-soft">{t('lead')}</p>
                </div>
                <ul className={css.rows}>
                    {SECTORS.map(s => {
                        const { name, detail } = s.content[locale]
                        return (
                            <li key={s.key}>
                                <details id={`sector-${s.key}`} className={`group ${css.sector}`}>
                                    <summary className={css.sectorHead}>
                                        <h3 className={css.sectorName}>{keepNames(name)}</h3>
                                        <ChevronDown size={24} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-200 group-open:rotate-180" />
                                    </summary>
                                    <p className={css.sectorText}>{keepNames(detail)}</p>
                                </details>
                            </li>
                        )
                    })}
                </ul>
            </div>
        </section>
    );
}

export default SectorsWeServe;
