import { getTranslations, getLocale } from "next-intl/server";
import type { LocaleKey } from "@/data/practices";
import { FAQS } from "@/data/faq";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";

async function FAQ() {
    const [t, rawLocale] = await Promise.all([
        getTranslations('Site.faq'),
        getLocale(),
    ])
    const locale = (rawLocale as LocaleKey) in { en: 1, th: 1, cn: 1 } ? rawLocale as LocaleKey : 'en'

    return (
        // heading above, questions across eight columns: no sticky side column, a break from the split sections around it
        <section className="border-t border-rule py-[clamp(72px,9vw,128px)]">
            <div className="wrap">
                <h2 className="text-h2">{t('title')}</h2>
                <Accordion type="single" collapsible defaultValue={FAQS[0]?.key} className="mt-[clamp(32px,4vw,56px)] border-t border-rule-strong lg:w-2/3">
                    {FAQS.map(({ key, content }) => {
                        const { question, answer } = content[locale]
                        return (
                            <AccordionItem key={key} value={key} className="border-rule">
                                <AccordionTrigger className="cursor-pointer py-5 text-left font-heading text-[1.375rem] font-normal leading-snug hover:no-underline">
                                    {question}
                                </AccordionTrigger>
                                <AccordionContent className="max-w-[68ch] pb-6 text-[1.0625rem] leading-[1.6] text-ink-soft">
                                    {answer}
                                </AccordionContent>
                            </AccordionItem>
                        )
                    })}
                </Accordion>
            </div>
        </section>
    );
}

export default FAQ;
