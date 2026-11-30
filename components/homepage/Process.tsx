import { getTranslations } from "next-intl/server";
import { RevealItem, Stagger } from "@/components/motion/Reveal";

/** The four steps after a client gets in touch. Numbered because the order matters. */
async function Process() {
    const t = await getTranslations('Site.process');
    const steps = [1, 2, 3, 4].map(n => ({ n, title: t(`s${n}_t`), text: t(`s${n}_d`) }));

    return (
        <section className="section-pad">
            <div className="wrap grid grid-cols-1 gap-x-6 gap-y-12 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <h2 className="section-rule text-h2">{t('title')}</h2>
                    <p className="mt-4 max-w-[34ch] text-lead text-ink-soft">{t('lead')}</p>
                </div>
                <div className="lg:col-span-6 lg:col-start-7">
                    <Stagger as="ol" className="border-t border-rule-strong">
                        {steps.map(s => (
                            <RevealItem as="li" key={s.n} className="grid grid-cols-[3.5rem_1fr] gap-x-4 border-b border-rule py-7 sm:grid-cols-[5rem_1fr]">
                                <span aria-hidden className="font-heading text-[clamp(2rem,1.6rem+1.4vw,3rem)] leading-none text-ink-soft tabular-nums">{s.n}</span>
                                <div>
                                    <h3 className="text-h3">{s.title}</h3>
                                    <p className="mt-2 max-w-[52ch] text-ink-soft">{s.text}</p>
                                </div>
                            </RevealItem>
                        ))}
                    </Stagger>
                </div>
            </div>
        </section>
    );
}

export default Process;
