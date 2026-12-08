import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Wordmark from "@/components/brand/Wordmark";
import { CONTACT } from "@/data/contact";
import { PRESCREENS } from "@/data/prescreens";
import { asLocale } from "@/data/services";
import { HeroFade, HeroPhoto } from "./HeroIntro";

type L = { en: string; th: string; cn: string };
/** A retiree searches for "retirement", not "LTR": give the LTR link those words. */
const QUICK_LABEL: Record<string, L> = {
    ltr: { en: 'LTR visa: long stay and retirement', th: 'วีซ่า LTR: พำนักระยะยาวและเกษียณ', cn: 'LTR 签证：长期居留与退休' },
};

/**
 * Full-screen opening built on the firm's name: the logo at full width, a brass line, one sentence
 * about the firm and the actions (one on phones, plus direct links to the online enquiries from lg).
 * On an upright screen the skyline fills the upper part and the logo stands directly under it.
 * The header hides its own logo until this one has scrolled under it (Header looks for data-hero-mark).
 */
async function HeroSection() {
    const [t, tu, rawLocale] = await Promise.all([getTranslations('Site.v3'), getTranslations('Site.urgent'), getLocale()]);
    const locale = asLocale(rawLocale);
    const name = CONTACT.firmName[locale];

    return (
        <section className="on-photo relative -mt-(--nav-h) flex min-h-[100svh] items-end overflow-hidden bg-ink text-white">
            <HeroPhoto src="/images/v3/hero-bangkok.jpg" alt={t('hero_alt')} />
            <div aria-hidden className="hero-shade absolute inset-0" />

            <div className="hero-inner wrap relative">
                <h1 data-hero-mark>
                    <span className="sr-only">{[name, CONTACT.descriptor[locale]].filter(Boolean).join(locale === 'cn' ? '，' : ', ')}</span>
                    <Wordmark className="hero-mark" />
                </h1>
                <div aria-hidden className="hero-brass mt-[clamp(20px,2.6vw,40px)]" />
                <div className="mt-[clamp(20px,2.4vw,36px)] grid gap-x-12 gap-y-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
                    <HeroFade step={3}>
                        {/* the logo is in Latin letters: a Thai reader gets the firm's Thai name too (the h1 has it for screen readers) */}
                        {locale === 'th' && <p aria-hidden className="mb-1 whitespace-nowrap text-[clamp(1.1875rem,1rem+0.8vw,1.625rem)] font-medium leading-[1.4]">{name}</p>}
                        <p className="hero-claim">{t('hero_title')}</p>
                        <p className="mt-3 max-w-[52ch] text-[clamp(1.0625rem,1rem+0.3vw,1.25rem)] leading-[1.5] text-white/85 [text-wrap:balance] [:lang(zh-Hans)_&]:break-keep">{t('hero_sub')}</p>
                    </HeroFade>
                    <HeroFade step={4} className="flex flex-wrap items-center gap-3 max-sm:flex-col max-sm:items-stretch max-sm:gap-1">
                        <Link
                            href="/contact#enquire"
                            className="inline-flex min-h-13 items-center justify-center rounded-sm bg-white px-7 font-medium text-brand transition-[background-color,scale] duration-150 hover:bg-tint active:scale-[0.97]"
                        >
                            {t('cta_enquire')}
                        </Link>
                        <Link
                            href="/about"
                            className="inline-flex min-h-12 items-center font-medium text-white underline decoration-white/50 decoration-1 underline-offset-[6px] transition-[background-color,border-color,scale] duration-150 max-sm:self-start sm:min-h-13 sm:rounded-sm sm:border sm:border-white/60 sm:px-7 sm:no-underline sm:hover:border-white sm:hover:bg-white/10 sm:active:scale-[0.97]"
                        >
                            {t('cta_about')}
                        </Link>
                    </HeroFade>
                    {/* someone with a deadline or a detention: one tap from the first screen */}
                    <HeroFade step={5} className="mt-1 sm:mt-4">
                        <Link href="/urgent" className="inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-white underline decoration-gold underline-offset-[5px] transition-colors duration-150 hover:decoration-white">
                            <span aria-hidden className="size-2 shrink-0 rounded-full bg-gold" />{tu('link')}
                        </Link>
                    </HeroFade>
                </div>
                <HeroFade step={5} className="max-lg:hidden">
                    <nav aria-label={t('quick')} className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.9375rem]">
                        <span className="text-white/75">{t('quick')}</span>
                        {PRESCREENS.map(p => (
                            <Link key={p.key} href={`/prescreen/${p.slug}`} className="inline-flex min-h-9 items-center text-white/90 underline decoration-white/40 underline-offset-[5px] transition-colors duration-150 hover:text-white hover:decoration-white">
                                {QUICK_LABEL[p.key]?.[locale] ?? p.short[locale]}
                            </Link>
                        ))}
                        <Link href="/start" className="inline-flex min-h-9 items-center text-white underline decoration-gold underline-offset-[5px] transition-colors duration-150 hover:decoration-white">
                            {t('quick_find')}
                        </Link>
                    </nav>
                </HeroFade>
            </div>
        </section>
    );
}

export default HeroSection;
