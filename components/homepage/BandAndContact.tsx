import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { CONTACT, telHref, MESSAGING, SOCIAL } from "@/data/contact";
import ChatLink from "@/components/global/ChatLink";
import ChatMark from "@/components/global/ChatMark";
import { asLocale } from "@/data/services";
import s from "./ContactBand.module.css";

export const CONTACT_PHOTO = '/images/v3/chao-phraya-dusk-wide.jpg';

/** The close: the city again, at dusk, with one line and the ways to reach the firm (data-connect: the footer does not repeat them). */
export async function ContactBand() {
    const [t, rawLocale] = await Promise.all([getTranslations('Site.v3'), getLocale()]);
    const locale = asLocale(rawLocale);
    const link = "inline-flex min-h-11 items-center underline decoration-white/50 underline-offset-[5px] transition-colors duration-150 hover:decoration-white";
    return (
        <section data-connect="" className={`on-photo ${s.close}`}>
            <div className={s.photo}>
                <Image src={CONTACT_PHOTO} alt="" fill quality={60} sizes="(max-aspect-ratio: 1/1) 200vw, 110vw" className="object-cover" />
            </div>
            <div aria-hidden className={s.shade} />
            <div className={`wrap ${s.inner}`}>
                <Reveal>
                    <h2 className={s.title}>{t('contact_title')}</h2>
                    <p className="mt-3 max-w-[36ch] text-lead text-white/90 [text-wrap:balance] [:lang(zh-Hans)_&]:break-keep">{t('contact_lead')}</p>
                </Reveal>
                <Reveal delay={0.1} className={s.ways}>
                    <div className="flex flex-wrap gap-3">
                        <Link href="/contact#enquire" className="btn inline-flex min-h-13 items-center rounded-sm bg-white px-7 font-medium text-brand hover:bg-tint">
                            {t('cta_enquire')}
                        </Link>
                        <a href={telHref} className="inline-flex min-h-13 items-center rounded-sm border border-white/60 px-7 font-medium tabular-nums transition-colors duration-150 hover:border-white hover:bg-white/10">
                            {CONTACT.phoneDisplay[locale]}
                        </a>
                    </div>
                    <p className="flex flex-wrap gap-x-7">
                        <a href={`mailto:${CONTACT.email}`} className={link}>{CONTACT.email}</a>
                        {MESSAGING.map(x => <ChatLink key={x.key} chat={x} where="home" className={`${link} inline-flex items-center gap-2`}><ChatMark app={x.key} size={18} tone="current" />{x.label}</ChatLink>)}
                        {SOCIAL.map(x => <a key={x.label} href={x.href} target="_blank" rel="noopener" className={link}>{x.label}</a>)}
                    </p>
                </Reveal>
            </div>
        </section>
    );
}
