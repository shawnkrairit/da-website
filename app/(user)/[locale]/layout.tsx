import type { Metadata } from 'next';
import { Suspense } from 'react';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import PreviewBar from '@/components/global/PreviewBar';
import { routing } from '@/i18n/routing';
import Header from '@/components/global/Header';
import HistoryFix from '@/components/global/HistoryFix';
import PageProgress from '@/components/global/PageProgress';
import Footer from '@/components/global/Footer';
import MobileActionBar from '@/components/global/MobileActionBar';
import JsonLd from '@/components/global/JsonLd';
import Letterhead from '@/components/global/Letterhead';
import PrintSource from '@/components/global/PrintSource';
import SitePopup from '@/components/global/SitePopup';
import { mailboxFor } from '@/data/mailboxes';
import { SERVICES, asLocale } from '@/data/services';
import { siteMenu } from '@/lib/menu';
import { getPopup } from '@/lib/popups';
import { openGraphFor, SITE_URL, twitterFor } from '@/lib/seo';

type Props = {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Metadata' });

    // defaults only: each page sets its own canonical, hreflang and Open Graph URL (lib/seo.ts)
    const text = { title: t('ogTitle'), description: t('ogDescription') };

    return {
        title: t('title'),
        description: t('description'),
        metadataBase: new URL(SITE_URL),
        openGraph: { ...openGraphFor(locale, '', text), url: undefined },
        twitter: twitterFor(text),
        robots: {
            index: true,
            follow: true,
        },
    };
}

/** Text only server components read. Everything else goes to the browser, so keep nothing here that a page must not say. */
const SERVER_ONLY = ['about', 'legal', 'policy', 'contact', 'founder', 'sectors', 'footer', 'expertise', 'connect', 'service', 'proof', 'profile', 'library', 'article', 'pay', 'prepare'];

function clientMessages(all: Record<string, unknown>) {
    const site = Object.fromEntries(Object.entries(all.Site as Record<string, unknown>).filter(([k]) => !SERVER_ONLY.includes(k)));
    return { ContactForm: all.ContactForm, Site: site };
}

export default async function LocaleLayout({ children, params }: Props) {
    const { locale } = await params;
    if (!hasLocale(routing.locales, locale)) {
        notFound();
    }

    const [messages, tSite, popup] = await Promise.all([getMessages(), getTranslations('Site'), getPopup(asLocale(locale))]);

    return (
        <NextIntlClientProvider locale={locale} messages={clientMessages(messages)}>
            <JsonLd locale={locale} />
            <HistoryFix />
            {/* a gold line while the next page is on its way: seen only on a slow connection */}
            <Suspense fallback={null}><PageProgress area="site" /></Suspense>
            <div className='flex min-h-svh w-full flex-col'>
                <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-100 focus:rounded-sm focus:bg-brand focus:px-4 focus:py-2.5 focus:text-white">
                    {tSite('skip')}
                </a>
                <Letterhead locale={asLocale(locale)} />
                <Header menu={siteMenu(locale)} />
                <main id="main" className="flex-1">
                    {children}
                </main>
                <Footer />
                <PrintSource note={tSite('service.general_info')} />
                <PreviewBar />
                {/* today's popup from the back office, if any: once to each visitor */}
                <SitePopup popup={popup} close={tSite('popup_close')} />
                <MobileActionBar mailboxes={Object.fromEntries(SERVICES.map(s => [`/expertise/${s.slug}`, mailboxFor(s.key)]))} />
            </div>
        </NextIntlClientProvider>
    );
}
