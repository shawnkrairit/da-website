import { ChevronDown } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'
import ConnectBand from '@/components/global/ConnectBand'
import { CONTACT, telHref } from '@/data/contact'
import { POLICIES, SHOW_SOURCE_NOTE, type PolicyBlock, type PolicySlug } from '@/data/policies'
import { asLocale } from '@/data/services'
import { keepFirm, keepWord } from '@/lib/plain'
import Contents from './Contents'
import PolicyHero from './PolicyHero'
import s from './policy.module.css'

function Block({ p, label, ul }: PolicyBlock) {
    if (p) return <p>{keepFirm(p)}</p>
    const list = ul && <ul>{ul.map(item => <li key={item}>{keepFirm(item)}</li>)}</ul>
    return label ? <div><p className="font-medium">{label}</p>{list}</div> : <>{list}</>
}

/** "1. Introduction" in two parts, so the firm's number can hang in the margin. The text stays as published. */
const split = (heading: string) => /^(\d+\.)\s*(.+)$/.exec(heading)?.slice(1) ?? ['', heading]

/** One of the firm's published policies: opening, contents, the document, the closing band. */
export default async function PolicyDocument({ slug }: { slug: PolicySlug }) {
    const [t, raw] = await Promise.all([getTranslations('Site.policy'), getLocale()])
    const locale = asLocale(raw)
    const policy = POLICIES[slug][locale]
    const sections = policy.sections.map((section, i) => {
        const [n, title] = split(section.heading)
        return { ...section, id: `section-${i + 1}`, n, title }
    })
    const items = sections.map(({ id, title }) => ({ id, label: title }))

    return (
        <>
            <PolicyHero current={`/${slug}`} title={policy.title}>
                <p>{keepFirm(policy.owner)}</p>
                <p>{policy.updated}</p>
            </PolicyHero>

            <div className={`wrap grid grid-cols-1 gap-x-6 pb-[clamp(32px,4vw,56px)] pt-[clamp(28px,5vw,80px)] lg:grid-cols-12 ${s.page}`}>
                <div className={`lg:col-span-4 ${s.noPrint}`}>
                    <details className="group mb-10 border-y border-rule lg:hidden">
                        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[1.0625rem] font-medium [&::-webkit-details-marker]:hidden">
                            {t('contents')}
                            <ChevronDown size={20} strokeWidth={1.5} aria-hidden className="transition-transform duration-200 group-open:rotate-180" />
                        </summary>
                        <nav aria-label={t('contents')} className="pb-4">
                            <ol>
                                {items.map(i => <li key={i.id}><a href={`#${i.id}`} className="flex min-h-11 items-center py-1.5 leading-snug text-ink-soft">{i.label}</a></li>)}
                            </ol>
                        </nav>
                    </details>
                    <div className="sticky top-[calc(var(--nav-h)+32px)] max-w-[21rem] max-lg:hidden">
                        <Contents label={t('contents')} print={t('print')} items={items} />
                    </div>
                </div>

                <article className="min-w-0 lg:col-span-8">
                    {SHOW_SOURCE_NOTE && <p className={`mb-6 text-[0.9375rem] text-ink-soft lg:mb-8 ${s.noPrint}`}>{t(slug === 'privacy-policy' ? 'note_privacy' : 'note')}</p>}
                    {sections.map(({ id, n, title, blocks }) => (
                        <section key={id} id={id} aria-labelledby={`${id}-title`} className={s.section}>
                            <span aria-hidden className={s.rule} />
                            <div className={s.inner}>
                                <h2 id={`${id}-title`} className={s.heading}>{n && <span className={s.num}>{n}</span>} <span>{title}</span></h2>
                                <div className={s.text}>{blocks.map((b, i) => <Block key={i} {...b} />)}</div>
                            </div>
                        </section>
                    ))}

                    <address className={`grid gap-x-10 gap-y-5 bg-tint px-[clamp(20px,3vw,40px)] py-[clamp(24px,3vw,40px)] not-italic sm:grid-cols-2 ${s.contact}`}>
                        <div>
                            <p className="text-h3 font-medium leading-snug">{keepWord(CONTACT.firmName[locale])}</p>
                            <p className="mt-2 text-ink-soft">{CONTACT.address[locale]}</p>
                        </div>
                        <dl className="grid content-start gap-y-2 sm:justify-self-end">
                            <div>
                                <dt className="text-[0.9375rem] text-ink-soft">{policy.contactLabels.email}</dt>
                                <dd><a href={`mailto:${CONTACT.email}`} className="inline-flex min-h-11 items-center font-medium underline decoration-rule-strong underline-offset-[6px] [overflow-wrap:anywhere] hover:decoration-current">{CONTACT.email}</a></dd>
                            </div>
                            <div>
                                <dt className="text-[0.9375rem] text-ink-soft">{policy.contactLabels.phone}</dt>
                                <dd><a href={telHref} className="inline-flex min-h-11 items-center font-medium tabular-nums underline decoration-rule-strong underline-offset-[6px] hover:decoration-current">{CONTACT.phoneDisplay[locale]}</a></dd>
                            </div>
                        </dl>
                    </address>
                </article>
            </div>

            <div className={s.noPrint}><ConnectBand /></div>
        </>
    )
}
