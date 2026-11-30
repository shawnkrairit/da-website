import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { NEEDS, SERVICES, asLocale } from "@/data/services";
import { CONTACT, telHref } from "@/data/contact";

async function HeroSection() {
    const [t, rawLocale] = await Promise.all([getTranslations('Site.hero'), getLocale()]);
    const locale = asLocale(rawLocale);
    const facts = [t('fact_founded'), t('fact_areas'), t('fact_langs'), t('fact_boi')];

    return (
        <section className="pb-[clamp(48px,6vw,88px)] pt-[clamp(32px,4vw,56px)]">
            <div className="wrap grid grid-cols-1 items-stretch gap-x-6 gap-y-10 lg:grid-cols-12">
                <div className="flex flex-col lg:col-span-7 lg:py-6">
                    <h1 className="max-w-[16ch] text-display">{t('title')}</h1>
                    <p className="mt-[clamp(20px,2.5vw,32px)] max-w-[50ch] text-[clamp(1.125rem,1.05rem+0.3vw,1.3125rem)] leading-[1.55] text-ink-soft">
                        {t('lead')}
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                        <Link
                            href="/contact#enquire"
                            className="inline-flex min-h-12 items-center rounded-sm bg-brand px-6 font-medium text-white transition-[background-color,scale] duration-150 hover:bg-brand-hover active:scale-[0.97]"
                        >
                            {t('cta')}
                        </Link>
                        <a href={telHref} className="inline-flex min-h-11 items-center font-medium tabular-nums underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                            {CONTACT.phone}
                        </a>
                    </div>

                    {/* need finder: plain-language starting points that lead straight to the right service */}
                    <div className="mt-[clamp(28px,3vw,40px)] rounded-sm bg-tint p-5 sm:p-6">
                        <h2 className="font-sans text-[1.0625rem] font-medium tracking-normal">{t('finder')}</h2>
                        <ul className="mt-4 flex flex-wrap gap-2">
                            {NEEDS.map(n => {
                                const s = SERVICES.find(x => x.key === n.service)!
                                return (
                                    <li key={n.service}>
                                        <Link
                                            href={`/expertise/${s.slug}`}
                                            className="inline-flex min-h-11 items-center rounded-sm border border-rule-strong bg-paper px-4 text-[0.9375rem] font-medium transition-[border-color,background-color,color,scale] duration-150 hover:border-brand hover:bg-brand hover:text-white active:scale-[0.97]"
                                        >
                                            {n.label[locale]}
                                        </Link>
                                    </li>
                                )
                            })}
                            <li>
                                <Link href="/expertise" className="group inline-flex min-h-11 items-center gap-1.5 px-2 text-[0.9375rem] font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                                    {t('finder_more')}
                                    <ArrowRight size={16} strokeWidth={1.75} aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5" />
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="relative min-h-[320px] overflow-hidden rounded-sm lg:col-span-5 lg:min-h-0">
                    <Image
                        src="/images/laptop-notes.jpg"
                        alt="Two people reviewing handwritten notes beside a laptop"
                        fill
                        priority
                        sizes="(min-width: 1024px) 40vw, 100vw"
                        className="object-cover object-[70%_center]"
                    />
                </div>
            </div>

            <ul className="wrap mt-[clamp(28px,3.5vw,48px)] grid grid-cols-1 gap-x-6 border-t border-rule pt-5 text-[0.9375rem] text-ink-soft sm:grid-cols-2 lg:grid-cols-4">
                {facts.map(f => (
                    <li key={f} className="flex items-center gap-3 py-1.5">
                        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-gold" />
                        {f}
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default HeroSection;
