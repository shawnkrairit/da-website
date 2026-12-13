import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from '@/i18n/navigation'
import s from './policy.module.css'

/** The firm's three legal documents, in the order the footer lists them. */
const DOCUMENTS = [
    { path: '/legal', key: 'legal.title' },
    { path: '/privacy-policy', key: 'nav.privacy' },
    { path: '/terms-of-use', key: 'nav.terms' },
] as const

export type DocumentPath = (typeof DOCUMENTS)[number]['path']

/** each document shows its own part of the same wall */
const CROP: Record<DocumentPath, string> = { '/legal': '100% 40%', '/privacy-policy': '0% 45%', '/terms-of-use': '55% 62%' }

type Props = { current: DocumentPath; title: string; children: ReactNode }

const LANG: Record<string, string> = { en: 'en', th: 'th', cn: 'zh-Hans' }

/** The title word by word: Thai and Chinese put no spaces between words, so the segmenter finds them. */
function Title({ text, locale }: { text: string; locale: string }) {
    const words = [...new Intl.Segmenter(LANG[locale], { granularity: 'word' }).segment(text)]
    return words.map(({ segment, index, isWordLike }, i) =>
        isWordLike
            ? <span key={index} className={s.word}><span className={s.rise} style={{ '--i': words.slice(0, i).filter(w => w.isWordLike).length } as CSSProperties}>{segment}</span></span>
            : segment,
    )
}

/**
 * Sibling of the homepage opening: the title at the page-title size, a brass line drawn under it, a photograph
 * of stone columns behind that sinks into the firm's green where the words stand.
 * CSS only: the words are in place before any script runs.
 */
export default async function PolicyHero({ current, title, children }: Props) {
    const [t, locale] = await Promise.all([getTranslations('Site'), getLocale()])
    return (
        <section className={`on-photo relative isolate overflow-hidden bg-brand text-white ${s.hero}`}>
            <div className={`hero-photo absolute inset-0 -z-10 bg-brand ${s.photo}`}>
                <Image src="/images/v3/architecture-columns.jpg" alt="" fill priority quality={60} sizes="(max-aspect-ratio: 1/1) 200vw, 100vw" style={{ objectPosition: CROP[current] }} />
            </div>
            <div aria-hidden className={`absolute inset-0 -z-10 ${s.tint}`} />
            <div aria-hidden className={`absolute inset-0 -z-10 ${s.shade}`} />

            <div className={`wrap flex min-h-[clamp(380px,62svh,680px)] flex-col justify-end pt-16 ${s.heroInner}`}>
                <h1 className={s.title}><Title text={title} locale={locale} /></h1>
                <div aria-hidden className="hero-brass mt-[clamp(20px,2.4vw,40px)]" />
                <div className="flex flex-col gap-x-12 gap-y-1 py-4 lg:flex-row lg:items-center lg:justify-between lg:py-5">
                    <div className="max-w-[60ch] leading-snug text-white/85">{children}</div>
                    <nav aria-label={t('policy.documents')} className={`shrink-0 max-lg:mt-2 ${s.tabs}`}>
                        <ul className="flex flex-wrap gap-x-7">
                            {DOCUMENTS.map(d => (
                                <li key={d.path}>
                                    <Link
                                        href={d.path}
                                        aria-current={d.path === current ? 'page' : undefined}
                                        className="relative inline-flex min-h-11 items-center text-[0.9375rem] text-white/80 transition-colors duration-150 after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:text-white hover:after:scale-x-100 aria-[current=page]:font-medium aria-[current=page]:text-white aria-[current=page]:after:scale-x-100"
                                    >
                                        {t(d.key)}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
            </div>
        </section>
    )
}
