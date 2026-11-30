import { SECTORS } from "@/data/sectors";
import { getTranslations, getLocale } from "next-intl/server";
import { asLocale } from "@/data/services";

/** Heading row on the shared split, then every sector in a full-width three-column grid. */
async function SectorsWeServe() {
    const [t, rawLocale] = await Promise.all([getTranslations('Site.sectors'), getLocale()]);
    const locale = asLocale(rawLocale);

    return (
        <section className="py-[clamp(72px,9vw,128px)]">
            <div className="wrap">
                <div className="grid grid-cols-1 items-end gap-x-6 gap-y-4 lg:grid-cols-12">
                    <h2 className="text-h2 lg:col-span-5">{t('title')}</h2>
                    <p className="max-w-[44ch] text-lead text-ink-soft lg:col-span-6 lg:col-start-7">{t('lead')}</p>
                </div>
                <ul className="mt-[clamp(32px,4vw,56px)] grid grid-cols-1 gap-x-6 border-t border-rule-strong sm:grid-cols-2 lg:grid-cols-3">
                    {SECTORS.map(s => {
                        const { name, detail } = s.content[locale]
                        return (
                            <li key={s.key} className="border-b border-rule pb-7 pt-6 sm:pr-4">
                                <h3 className="text-h3">{name}</h3>
                                <p className="mt-2 max-w-[42ch] text-base leading-[1.6] text-ink-soft">{detail}</p>
                            </li>
                        )
                    })}
                </ul>
            </div>
        </section>
    );
}

export default SectorsWeServe;
