import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { GROUPS, asLocale, servicesInGroup } from "@/data/services";
import FinderLink from "@/components/finder/FinderLink";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import SituationTile from "./SituationTile";

/**
 * Four photo tiles, one per client situation (layout rules: .tile-* in globals.css). With a mouse a
 * panel with the services slides up over the photo; on phones the tile is one link with a summary.
 */
async function WhatWeDo() {
    const [t, rawLocale] = await Promise.all([getTranslations('Site'), getLocale()]);
    const locale = asLocale(rawLocale);

    return (
        <section id="services" className="section-pad">
            <div className="wrap">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <h2 className="section-rule text-h2">{t('v3.what_title')}</h2>
                    <Link href="/expertise" className="inline-flex min-h-11 items-center font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                        {t('v3.what_view')}
                    </Link>
                </div>
                <Stagger as="ul" className="mt-[clamp(28px,3.5vw,48px)] grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {GROUPS.map(g => (
                        <RevealItem as="li" key={g.key} className="min-w-0">
                            <SituationTile
                                groupKey={g.key}
                                image={g.image}
                                title={g.title[locale]}
                                summary={g.summary[locale]}
                                services={servicesInGroup(g.key).map(s => ({ key: s.key, title: s.title[locale], slug: s.slug }))}
                            />
                        </RevealItem>
                    ))}
                </Stagger>
                <Reveal className="mt-[clamp(20px,2.4vw,32px)]"><FinderLink /></Reveal>
            </div>
        </section>
    );
}

export default WhatWeDo;
