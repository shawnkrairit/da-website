import type { CSSProperties } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { asLocale } from "@/data/services";
import { getMemberships } from "@/lib/memberships";
import MembershipLogo from "@/components/global/MembershipLogo";
import BoiLogo from "@/components/global/BoiLogo";
import Rotator from "./Rotator";
import r from "./credentials.module.css";

type L = { en: string; th: string; cn: string };
type Item = { name: L; gloss: L };
const l = (en: string, th = en, cn = en): L => ({ en, th, cn });

/** The LTR listing stands apart: it is not a membership. */
const LISTING: Item = {
    name: l('LTR Certified Agency', 'ตัวแทนวีซ่า LTR ที่ได้รับการรับรอง', 'LTR 认证代理机构'),
    gloss: l('Listed by Thailand’s Board of Investment', 'อยู่ในรายชื่อของ BOI', '列于泰国投资促进委员会名单'),
};

/**
 * The credentials under the hero. The LTR listing stands still; the memberships come from the back office (some are
 * the firm's, some its people's: the label says so), each with its full name under it, so nobody has to know the
 * letters. Where an admin has added a cleared logo, the logo stands in for the letters. From five memberships on they
 * move slowly past on a belt (Shawn Krairit asked for them to rotate, 13 December 2026), with a button to stop them;
 * fewer stay a still row, since a short belt would leave gaps.
 */
async function Credentials() {
    const [t, rawLocale, members] = await Promise.all([getTranslations('Site.proof'), getLocale(), getMemberships()]);
    const locale = asLocale(rawLocale);
    const name = "block text-[1.0625rem] font-medium leading-[1.4] sm:text-[1.1875rem] lg:whitespace-nowrap";
    const gloss = "block text-[0.9375rem] leading-[1.45] text-ink-soft sm:mt-1";
    // with any logo in the row, every first line gets the logo's height, so the full names start level
    const logos = members.some(m => m.logo);
    const mark = logos ? "flex h-10 items-end sm:h-12" : "";
    // the five of today were measured by hand; another count shares the width evenly
    const cols = members.length === 5 && !logos ? "lg:grid-cols-[1.15fr_1fr_1.3fr_1fr_0.8fr]" : "lg:grid-cols-[repeat(var(--n),minmax(0,1fr))]";
    const rotate = members.length >= 5;
    const heading = <h2 id="memberships" className="text-[0.9375rem] font-normal leading-[1.5] tracking-normal text-ink-soft">{t('memberships')}</h2>;
    // one set on the belt; the copy repeats it for the eye only
    const belt = (copy: boolean) => (
        <ul {...(copy ? { 'aria-hidden': true, className: `${r.group} ${r.copy}` } : { 'aria-labelledby': 'memberships', className: r.group })}>
            {members.map(m => (
                <li key={m.key} className="flex w-[12rem] flex-none flex-col sm:w-[13.5rem]">
                    {m.logo
                        ? <span className={`${mark} max-w-[11rem] py-0.5`}><MembershipLogo logo={m.logo} alt={copy ? '' : m.short} /></span>
                        : <span className={`${name} ${mark}`}>{m.short}</span>}
                    <span className={`${gloss} mt-1.5`}>{m.name[locale]}</span>
                </li>
            ))}
        </ul>
    );

    return (
        <section aria-label={t('glance')} className="bg-paper">
            <div className="wrap grid grid-cols-1 gap-x-[clamp(32px,4vw,72px)] gap-y-7 border-b border-rule py-[clamp(28px,3vw,44px)] lg:grid-cols-[minmax(0,3fr)_minmax(0,10fr)] lg:gap-y-3">
                {/* on wide screens the listing sits in the row of the logos, its gold rule starting at their top rule */}
                <p className={`border-l-2 border-gold pl-5 lg:self-start lg:pt-4 ${members.length > 0 ? 'lg:col-start-1 lg:row-start-2' : ''}`}>
                    {/* the Board's mark, at the height of the membership logos */}
                    <span className="mb-3 block h-10 py-0.5 sm:h-12"><BoiLogo /></span>
                    <span className={`${name} text-brand`}>{LISTING.name[locale]}</span>
                    <span className={gloss}>{LISTING.gloss[locale]}</span>
                </p>
                {rotate && <Rotator heading={heading} set={belt(false)} copy={belt(true)} count={members.length} labels={{ pause: t('pause'), play: t('play') }} />}
                {members.length > 0 && !rotate && (
                    <div className="lg:contents">
                        <h2 id="memberships" className="text-[0.9375rem] font-normal leading-[1.5] tracking-normal text-ink-soft lg:col-start-2 lg:row-start-1">{t('memberships')}</h2>
                        <ul aria-labelledby="memberships" style={{ '--n': members.length } as CSSProperties}
                            className={`mt-3 border-t border-rule sm:grid sm:grid-cols-3 sm:gap-x-6 sm:gap-y-5 sm:pt-4 lg:col-start-2 lg:row-start-2 lg:mt-0 ${cols}`}>
                            {members.map(m => (
                                <li key={m.key} className="max-sm:grid max-sm:grid-cols-[9.25rem_1fr] max-sm:items-center max-sm:gap-x-3 max-sm:border-b max-sm:border-rule max-sm:py-2.5 max-sm:last:border-b-0 max-sm:last:pb-0">
                                    {m.logo
                                        ? <span className={`${mark} max-w-[11rem] py-0.5`}><MembershipLogo logo={m.logo} alt={m.short} /></span>
                                        : <span className={`${name} ${mark}`}>{m.short}</span>}
                                    <span className={gloss}>{m.name[locale]}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </section>
    );
}

export default Credentials;
