import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { PRESCREENS } from "@/data/prescreens";
import { asLocale } from "@/data/services";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import s from "./StartOnline.module.css";

/** This section's photograph. InsightCards reads it, so the home page never shows one photo twice. */
export const ONLINE_PHOTO = '/images/v3/stamp-seal.jpg';

type L = { en: string; th: string; cn: string };
/** Who each prescreen is for, in the words a client would use. */
const FOR: Record<string, L> = {
    ltr: { en: 'A long-term visa for retirees, remote workers and skilled professionals', th: 'วีซ่าพำนักระยะยาว สำหรับผู้เกษียณ ผู้ทำงานทางไกล และผู้มีทักษะสูง', cn: '面向退休人士、远程工作者及高技能专业人士的长期签证' },
    trademark: { en: 'Protect your brand in Thailand', th: 'คุ้มครองแบรนด์ของคุณในประเทศไทย', cn: '在泰国保护您的品牌' },
    company: { en: 'Set up in Thailand, including BOI promotion', th: 'จัดตั้งบริษัทในไทย รวมถึงการขอรับการส่ง⁠เสริมจาก BOI', cn: '在泰国设立公司，包括 BOI 投资促进' },
    'work-permit': { en: 'For employers bringing in foreign staff', th: 'สำหรับนายจ้างที่ต้องการจ้างพนักงานต่าง⁠ชาติ', cn: '面向聘用外籍员工的雇主' },
    notarial: { en: 'Certified copies and powers of attorney', th: 'รับรองสำเนาเอกสารและหนังสือมอบอำนาจ', cn: '文件副本及授权书认证' },
};

/**
 * What a client can start online: a photograph to the edge of the screen and one ruled list. The four
 * steps that follow an enquiry hang from a brass line under it (Contact explains them in full).
 */
async function StartOnline() {
    const [t, rawLocale] = await Promise.all([getTranslations('Site'), getLocale()]);
    const locale = asLocale(rawLocale);

    return (
        <section id="online" className={s.section}>
            <div className={s.photo}>
                <Image src={ONLINE_PHOTO} alt="" fill sizes="(min-width: 1024px) 80vw, 130vw" className="object-cover" />
            </div>
            <div className={s.text}>
                <h2 className="text-h2">{t('v3.online_title')}</h2>
                <p className="mt-3 text-lead text-ink-soft">{t('v3.online_lead')}</p>
                <Stagger as="ul" className={s.list}>
                    {PRESCREENS.map(p => (
                        <RevealItem as="li" key={p.key}>
                            <Link href={`/prescreen/${p.slug}`} className={s.row}>
                                <span className={s.rowText}>
                                    <span className={s.title}>{p.short[locale]}</span>
                                    <span className={s.who}>{FOR[p.key]?.[locale]}</span>
                                </span>
                                <ArrowRight size={26} strokeWidth={1.25} aria-hidden className={s.arrow} />
                            </Link>
                        </RevealItem>
                    ))}
                </Stagger>
                <Reveal className={s.after}>
                    <h3 className={s.afterTitle}>{t('v3.how_title')}</h3>
                    <div aria-hidden className={s.brass} />
                    <ol className={s.steps}>
                        {([1, 2, 3, 4] as const).map(n => (
                            <li key={n}><span className={s.n}>{n}</span>{t(`process.s${n}_t`)}</li>
                        ))}
                    </ol>
                </Reveal>
            </div>
        </section>
    );
}

export default StartOnline;
