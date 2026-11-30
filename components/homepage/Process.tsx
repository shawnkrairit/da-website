import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";

/** The four steps after a client gets in touch. Numbered because the order matters. */
async function Process({ withPhoto = true, withCta = true }: { withPhoto?: boolean; withCta?: boolean }) {
    const t = await getTranslations('Site.process');
    const steps = [1, 2, 3, 4].map(n => ({ n, title: t(`s${n}_t`), text: t(`s${n}_d`) }));

    return (
        <section className="py-[clamp(72px,9vw,128px)]">
            <div className="wrap grid grid-cols-1 gap-x-6 gap-y-12 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <h2 className="text-h2">{t('title')}</h2>
                    <p className="mt-4 max-w-[34ch] text-lead text-ink-soft">{t('lead')}</p>
                    {withPhoto && (
                        <div className="relative mt-10 hidden aspect-[4/5] overflow-hidden rounded-sm lg:block">
                            <Image src="/images/law-library.jpg" alt="" fill sizes="35vw" className="object-cover" />
                        </div>
                    )}
                </div>
                <div className="lg:col-span-6 lg:col-start-7">
                    <ol className="border-t border-rule-strong">
                        {steps.map(s => (
                            <li key={s.n} className="grid grid-cols-[3.5rem_1fr] gap-x-4 border-b border-rule py-7 sm:grid-cols-[5rem_1fr]">
                                <span aria-hidden className="font-heading text-[clamp(2rem,1.6rem+1.4vw,3rem)] leading-none text-gold tabular-nums">{s.n}</span>
                                <div>
                                    <h3 className="text-h3">{s.title}</h3>
                                    <p className="mt-2 max-w-[52ch] text-ink-soft">{s.text}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                    {withCta && (
                        <Link
                            href="/contact#enquire"
                            className="mt-8 inline-flex min-h-12 items-center rounded-sm bg-brand px-6 font-medium text-white transition-[background-color,scale] duration-150 hover:bg-brand-hover active:scale-[0.97]"
                        >
                            {t('cta')}
                        </Link>
                    )}
                </div>
            </div>
        </section>
    );
}

export default Process;
