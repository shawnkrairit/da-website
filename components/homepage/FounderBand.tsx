import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { FOUNDER, FOUNDER_CUTOUT } from "@/data/founder";
import { asLocale } from "@/data/services";
import { Link } from "@/i18n/navigation";
import s from "./FounderBand.module.css";

/**
 * One sentence as a poster beside the founder's portrait. While the page scrolls, each line rises out of its
 * own edge and the figure comes up past the top of a green panel. CSS only: without scroll timelines, or with
 * reduced motion, everything stands in place.
 */
async function FounderBand() {
    const [t, rawLocale] = await Promise.all([getTranslations('Site.v3'), getLocale()]);
    const locale = asLocale(rawLocale);
    return (
        <section data-founder-band className={s.band}>
            <div className={`wrap ${s.grid}`}>
                <div className={s.text}>
                    <h2 className={s.title}>{t.rich('band', { l: line => <span className={s.line}><span>{line}</span></span> })}</h2>
                    <div aria-hidden className={s.brass} />
                    <div className={s.foot}>
                        <p>{FOUNDER.title[locale]}</p>
                        <Link href="/about/founder" className="group inline-flex min-h-11 items-center gap-2 font-medium underline decoration-rule-strong underline-offset-[6px] hover:decoration-current">
                            {t('band_link')}
                            <ArrowRight size={18} strokeWidth={1.75} aria-hidden className="transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                    </div>
                </div>
                {/* the figure stands in front of a green panel that runs to the edge of the screen; the head rises above it */}
                <div className={s.figure}>
                    <div aria-hidden className={s.panel} />
                    <Image src={FOUNDER_CUTOUT.src} width={FOUNDER_CUTOUT.width} height={FOUNDER_CUTOUT.height} alt={FOUNDER.name[locale]} sizes="(min-width: 1024px) 40vw, 100vw" className={s.portrait} />
                </div>
            </div>
        </section>
    );
}

export default FounderBand;
