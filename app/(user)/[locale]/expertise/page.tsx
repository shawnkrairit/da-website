import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getTranslations } from "next-intl/server";
import Breadcrumb from "@/components/global/Breadcrumb";
import SectorsWeServe from "@/components/homepage/SectorsWeServe";
import TalkToUs from "@/components/homepage/TalkToUs";
import GroupPanel from "@/components/service/GroupPanel";
import OpenFromAddress from "@/components/service/OpenFromAddress";
import css from "@/components/service/services.module.css";
import { GROUPS, asLocale } from "@/data/services";
import { metadataFor } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Site.expertise' });
    return metadataFor(locale, '/expertise', { title: `${t('title')} | Dej-Udom & Associates`, description: t('lead') });
}

export default async function ExpertisePage({ params }: Props) {
    const { locale: raw } = await params;
    const locale = asLocale(raw);
    const t = await getTranslations('Site');

    return (
        <>
            <OpenFromAddress />
            <section className={css.opening}>
                <div className="wrap">
                    <Breadcrumb items={[{ label: t('service.home'), href: '/' }, { label: t('expertise.title') }]} />
                    <h1 className={css.title}><span className={css.window}><span className={css.rise}>{t('expertise.title')}</span></span></h1>
                    <div aria-hidden className="hero-brass" />
                    <div className={`hero-fade ${css.foot}`} style={{ '--step': -1 } as CSSProperties}>
                        <p className={css.lead}>{t('expertise.lead')}</p>
                        {/* a phone reaches every group within a few swipes */}
                        <nav aria-label={t('service.on_this_page')} className={css.index}>
                            <ul>
                                {[...GROUPS.map(g => ({ id: g.key as string, label: g.title[locale] })), { id: 'sectors', label: t('sectors.title') }].map(i => (
                                    <li key={i.id}><a href={`#${i.id}`}>{i.label}</a></li>
                                ))}
                            </ul>
                        </nav>
                    </div>
                </div>
            </section>

            {GROUPS.map((g, i) => <GroupPanel key={g.key} group={g} locale={locale} first={i === 0} />)}

            <SectorsWeServe />
            <TalkToUs />
        </>
    );
}
