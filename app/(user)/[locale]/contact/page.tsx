import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import Breadcrumb from "@/components/global/Breadcrumb";
import Process from "@/components/homepage/Process";
import TalkToUs from "@/components/homepage/TalkToUs";
import { CONTACT, mapsHref } from "@/data/contact";
import { asLocale } from "@/data/services";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Site.contact' });
    return { title: `${t('page_title')} | Dej-Udom & Associates`, description: t('page_lead') };
}

export default async function ContactPage({ params }: Props) {
    const { locale: raw } = await params;
    const locale = asLocale(raw);
    const t = await getTranslations('Site');

    return (
        <>
            <section className="pb-[clamp(48px,6vw,88px)] pt-[clamp(32px,4vw,56px)]">
                <div className="wrap">
                    <Breadcrumb items={[{ label: t('service.home'), href: '/' }, { label: t('contact.page_title') }]} />
                    <div className="mt-8 grid grid-cols-1 items-end gap-x-6 gap-y-8 lg:grid-cols-12">
                        <div className="lg:col-span-6">
                            <h1 className="text-display">{t('contact.page_title')}</h1>
                            <p className="mt-5 max-w-[46ch] text-lead text-ink-soft">{t('contact.page_lead')}</p>
                            <div className="mt-8 border-t border-rule-strong pt-5">
                                <p className="text-[0.9375rem] font-medium">{t('contact.office')}</p>
                                <p className="mt-1 max-w-[38ch]">{CONTACT.address[locale]}</p>
                                <p className="mt-1 text-[0.9375rem] text-ink-soft">{t('contact.hours_note')}</p>
                                <a href={mapsHref} target="_blank" rel="noopener" className="mt-3 inline-flex min-h-11 items-center font-medium underline decoration-rule-strong underline-offset-[5px] hover:decoration-current">
                                    {t('contact.maps')}
                                </a>
                            </div>
                        </div>
                        <div className="relative aspect-[4/3] overflow-hidden rounded-sm lg:col-span-5 lg:col-start-8">
                            <Image src="/images/office-corridor.jpg" alt="An open-plan office interior" fill priority sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
                        </div>
                    </div>
                </div>
            </section>
            <TalkToUs headingLevel="h2" />
            <Process withPhoto={false} withCta={false} />
        </>
    );
}
