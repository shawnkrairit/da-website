import type { Metadata } from "next";
import PolicyDocument from "@/components/policy/PolicyDocument";
import { POLICIES } from "@/data/policies";
import { asLocale } from "@/data/services";
import { metadataFor, pageTitle } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

const SLUG = 'terms-of-use';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const { title, description } = POLICIES[SLUG][asLocale(locale)];
    return metadataFor(locale, `/${SLUG}`, { title: pageTitle(locale, title), description });
}

export default function TermsOfUsePage() {
    return <PolicyDocument slug={SLUG} />;
}
