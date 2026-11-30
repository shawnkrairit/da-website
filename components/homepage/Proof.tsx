import { getTranslations } from "next-intl/server";

/** Facts the firm has already published and that survived the October 2026 fact check. */
const MEMBERSHIPS = [
    { name: 'INTA', full: 'International Trademark Association' },
    { name: 'AIPPI', full: 'Thailand National Group' },
    { name: 'ASEAN IPA', full: 'ASEAN Intellectual Property Association' },
    { name: 'IPBA', full: 'Inter-Pacific Bar Association' },
];

async function Proof() {
    const t = await getTranslations('Site.proof');

    return (
        <section className="on-dark bg-brand text-white">
            <div className="wrap py-[clamp(72px,9vw,128px)]">
                <div className="grid grid-cols-1 gap-x-6 gap-y-4 lg:grid-cols-12">
                    <h2 className="text-h2 lg:col-span-6">{t('title')}</h2>
                    <p className="max-w-[40ch] text-lead text-on-dark-soft lg:col-span-6 lg:col-start-7 lg:self-end">{t('lead')}</p>
                </div>

                <div className="mt-[clamp(40px,5vw,72px)] grid grid-cols-1 gap-x-6 gap-y-6 border-t border-rule-on-dark pt-8 lg:grid-cols-12">
                    <h3 className="font-sans text-[0.9375rem] font-medium tracking-normal lg:col-span-5">{t('memberships')}</h3>
                    <ul className="grid grid-cols-2 gap-x-6 gap-y-6 lg:col-span-6 lg:col-start-7">
                        {MEMBERSHIPS.map(m => (
                            <li key={m.name}>
                                <span className="block font-heading text-[1.5rem] leading-tight">{m.name}</span>
                                <span className="mt-1 block text-[0.8125rem] text-on-dark-soft">{m.full}</span>
                            </li>
                        ))}
                    </ul>
                    <p className="text-[0.9375rem] text-on-dark-soft lg:col-span-6 lg:col-start-7">{t('boi')}</p>
                </div>
            </div>
        </section>
    );
}

export default Proof;
