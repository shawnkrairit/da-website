import { getLocale, getTranslations } from "next-intl/server";
import { asLocale } from "@/data/services";

type L = { en: string; th: string; cn: string };
type Item = { name: L; gloss: L };
const l = (en: string, th = en, cn = en): L => ({ en, th, cn });

/** The LTR listing stands apart: it is not a membership. */
const LISTING: Item = {
    name: l('LTR Certified Agency', 'ตัวแทนวีซ่า LTR ที่ได้รับการรับรอง', 'LTR 认证代理机构'),
    gloss: l('Listed by Thailand’s Board of Investment', 'อยู่ในรายชื่อของ BOI', '列于泰国投资促进委员会名单'),
};

/** Some are the firm's, some its people's (the label says so). Each has a gloss, so nobody has to know the letters. */
const MEMBERSHIPS: Item[] = [
    { name: l('AMCHAM Thailand'), gloss: l('American Chamber of Commerce in Thailand', 'หอการค้าอเมริกันในประเทศไทย', '泰国美国商会') },
    { name: l('INTA'), gloss: l('International Trademark Association', 'สมาคมเครื่องหมายการค้าระหว่างประเทศ', '国际商标协会') },
    { name: l('AIPPI'), gloss: l('International Association for the Protection of Intellectual Property', 'International Association for the Protection of Intellectual Property', '国际保护知识产权协会') },
    { name: l('ASEAN IPA'), gloss: l('ASEAN Intellectual Property Association', 'สมาคมทรัพย์สินทางปัญญาอาเซียน', '东盟知识产权协会') },
    { name: l('IPBA'), gloss: l('Inter-Pacific Bar Association', 'Inter-Pacific Bar Association', '环太平洋律师协会') },
];

/** A still row of credentials under the hero. Readable at a glance; nothing moves. */
async function Credentials() {
    const [t, rawLocale] = await Promise.all([getTranslations('Site.proof'), getLocale()]);
    const locale = asLocale(rawLocale);
    const name = "block text-[1.0625rem] font-medium leading-[1.4] sm:text-[1.1875rem] lg:whitespace-nowrap";
    const gloss = "block text-[0.9375rem] leading-[1.45] text-ink-soft sm:mt-1";

    return (
        <section aria-label={t('glance')} className="bg-paper">
            <div className="wrap grid grid-cols-1 gap-x-[clamp(32px,4vw,72px)] gap-y-7 border-b border-rule py-[clamp(28px,3vw,44px)] lg:grid-cols-[minmax(0,3fr)_minmax(0,10fr)]">
                <p className="border-l-2 border-gold pl-5 lg:self-start">
                    <span className={`${name} text-brand`}>{LISTING.name[locale]}</span>
                    <span className={gloss}>{LISTING.gloss[locale]}</span>
                </p>
                <div className="lg:-mt-1">
                    <h2 id="memberships" className="text-[0.9375rem] font-normal leading-[1.5] tracking-normal text-ink-soft">{t('memberships')}</h2>
                    <ul aria-labelledby="memberships" className="mt-3 border-t border-rule sm:grid sm:grid-cols-3 sm:gap-x-6 sm:gap-y-5 sm:pt-4 lg:grid-cols-[1.15fr_1fr_1.3fr_1fr_0.8fr]">
                        {MEMBERSHIPS.map(m => (
                            <li key={m.name.en} className="max-sm:grid max-sm:grid-cols-[9.25rem_1fr] max-sm:items-baseline max-sm:gap-x-3 max-sm:border-b max-sm:border-rule max-sm:py-2.5 max-sm:last:border-b-0 max-sm:last:pb-0">
                                <span className={name}>{m.name[locale]}</span>
                                <span className={gloss}>{m.gloss[locale]}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}

export default Credentials;
