import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { metadataFor } from "@/lib/seo";
import { ContactBand } from "@/components/homepage/BandAndContact";
import Credentials from "@/components/homepage/Credentials";
import FounderBand from "@/components/homepage/FounderBand";
import HeroSection from "@/components/homepage/HeroSection";
import InsightCards from "@/components/homepage/InsightCards";
import StartOnline from "@/components/homepage/StartOnline";
import WhatWeDo from "@/components/homepage/WhatWeDo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Metadata' });
    return {
        ...metadataFor(locale, '', { title: t('ogTitle'), description: t('ogDescription') }),
        title: t('title'),
        description: t('description'),
    };
}

/** Image first, few words, one action per section: hero, credentials, services, start online, founder, insights, contact. */
function UserHomePage() {
    return (
        <>
            <HeroSection />
            <Credentials />
            <WhatWeDo />
            <StartOnline />
            <FounderBand />
            <InsightCards />
            <ContactBand />
        </>
    );
}

export default UserHomePage;
