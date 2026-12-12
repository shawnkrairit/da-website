import { Check, ExternalLink, PencilLine, X } from 'lucide-react'
import Link from 'next/link'
import { CheckNow } from '@/components/desk/WebsiteCheck'
import { dateTime } from '@/lib/desk'
import { deskUser } from '@/lib/desk-session'
import prisma from '@/lib/prisma'
import { CHECKS, editorFor, type CheckKey, type Finding, type SiteCheckResult } from '@/lib/site-check'

export const metadata = { title: 'Website health' }

const card = 'border border-rule bg-paper'
const SHOWN = 12

const count = (r: SiteCheckResult, level: 'fix' | 'look') => r.findings.filter(f => CHECKS[f.check].level === level).length

/**
 * Website health: the last check of every public page, what to fix, what to look at, and how the website stands for
 * AI search. Everyone in the back office can see it and run it; it changes nothing on the website.
 */
export default async function WebsitePage() {
    await deskUser()
    const runs = await prisma.siteCheck.findMany({ orderBy: { ranAt: 'desc' }, take: 10 })
    const last = runs[0]
    const r = last?.result as SiteCheckResult | undefined
    const groups = r ? (Object.keys(CHECKS) as CheckKey[]).map(k => ({ k, list: r.findings.filter(f => f.check === k) })).filter(g => g.list.length) : []
    const clear = r ? (Object.keys(CHECKS) as CheckKey[]).filter(k => !groups.some(g => g.k === k) && r.passed[k]) : []
    const fix = groups.filter(g => CHECKS[g.k].level === 'fix')
    const look = groups.filter(g => CHECKS[g.k].level === 'look')

    return (
        <div className="mx-auto max-w-6xl">
            <h1 className="text-[2rem] leading-tight font-medium">Website health</h1>
            <p className="mt-1 max-w-3xl text-ink-soft">
                Every page of the website, in English, Thai and Chinese, read the way Google and AI tools read it, and every link followed.
                The check only reads: nothing on the website changes.
            </p>
            <div className="mt-6 flex flex-wrap items-start gap-x-6 gap-y-3">
                <CheckNow first={!last} />
                {last && r && (
                    <p className="pt-2.5 text-sm text-ink-soft">
                        Last checked {dateTime(last.ranAt)} by {last.ranBy}: {r.pages} pages and {r.links} other links, in {Math.max(1, Math.round(r.ms / 1000))} seconds.
                    </p>
                )}
            </div>

            {!r ? (
                <p className={`${card} mt-8 px-5 py-6 text-ink-soft`}>Not checked yet. The first check takes about a minute.</p>
            ) : (
                <>
                    <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
                        <Tile label="To fix" value={count(r, 'fix')} tone={count(r, 'fix') ? 'text-[#8c1d18]' : 'text-brand'} />
                        <Tile label="To look at" value={count(r, 'look')} tone={count(r, 'look') ? 'text-[#6b4f1d]' : 'text-brand'} />
                        <Tile label="Pages checked" value={r.pages} />
                        <Tile label="AI crawlers let in" value={`${r.ai.bots.filter(b => b.allowed).length} of ${r.ai.bots.length}`} />
                    </dl>

                    <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_340px]">
                        <div className="space-y-10">
                            <Section title="To fix" empty="Nothing to fix." groups={fix} />
                            <Section title="To look at" empty="Nothing to look at." groups={look}
                                note="Advice, not errors. Insights are written in English only, so their Thai and Chinese pages show English by design and are not listed." />
                            {clear.length > 0 && (
                                <section aria-labelledby="passing">
                                    <h2 id="passing" className="text-lg font-medium">Passing</h2>
                                    <ul className={`${card} mt-3 divide-y divide-rule`}>
                                        {clear.map(k => (
                                            <li key={k} className="flex items-start gap-3 px-5 py-3">
                                                <Check size={17} strokeWidth={2} aria-hidden className="mt-0.5 shrink-0 text-brand" />
                                                <span className="flex-1 font-medium">{passLabel(k)}</span>
                                                <span className="text-sm text-ink-soft tabular-nums">{r.passed[k]} {k === 'brokenLink' ? 'links' : 'pages'}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}
                        </div>

                        <div className="space-y-6 lg:sticky lg:top-8">
                            <section aria-labelledby="ai" className={card}>
                                <div className="border-b border-rule px-5 py-3.5">
                                    <h2 id="ai" className="text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">AI search</h2>
                                    <p className="mt-1 text-sm text-ink-soft">Whether ChatGPT, Gemini, Claude and Perplexity can read the website.</p>
                                </div>
                                <ul className="space-y-2 px-5 py-4 text-sm">
                                    {r.ai.bots.map(b => (
                                        <li key={b.name} className="flex items-start gap-2.5">
                                            {b.allowed
                                                ? <Check size={16} strokeWidth={2} aria-label="Let in" className="mt-0.5 shrink-0 text-brand" />
                                                : <X size={16} strokeWidth={2} aria-label="Kept out" className="mt-0.5 shrink-0 text-[#8c1d18]" />}
                                            <span><span className="font-medium">{b.who}</span> <span className="text-ink-soft">({b.name})</span></span>
                                        </li>
                                    ))}
                                </ul>
                                <dl className="space-y-3 border-t border-rule px-5 py-4 text-sm">
                                    <div><dt className="font-medium">Guide for AI tools (llms.txt)</dt><dd className="text-ink-soft">{r.ai.llms ? 'In place.' : 'Not yet. A short plain-text guide to the website that some AI tools read.'}</dd></div>
                                    <div><dt className="font-medium">Sitemap</dt><dd className="text-ink-soft">{r.ai.sitemap === null ? 'Does not open.' : `${r.ai.sitemap} addresses.`}</dd></div>
                                    <div><dt className="font-medium">Structured data</dt><dd className="text-ink-soft">{r.ai.structured} of {r.pages - (r.findings.filter(f => f.check === 'status').length)} pages describe themselves to search engines and AI tools (who the firm is, who wrote an insight).</dd></div>
                                </dl>
                                <p className="border-t border-rule px-5 py-4 text-sm text-ink-soft">
                                    Whether AI answers name the firm is a separate check: it needs accounts with the AI companies and is not set up yet.
                                </p>
                            </section>

                            {runs.length > 1 && (
                                <section aria-labelledby="earlier" className={card}>
                                    <h2 id="earlier" className="border-b border-rule px-5 py-3.5 text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">Earlier checks</h2>
                                    <table className="w-full text-sm">
                                        <thead className="sr-only"><tr><th>When</th><th>To fix</th><th>To look at</th></tr></thead>
                                        <tbody className="divide-y divide-rule">
                                            {runs.map(run => {
                                                const x = run.result as SiteCheckResult
                                                return (
                                                    <tr key={run.id}>
                                                        <td className="px-5 py-2.5"><span className="block">{dateTime(run.ranAt)}</span><span className="text-ink-soft">{run.ranBy}</span></td>
                                                        <td className="py-2.5 text-right tabular-nums"><span className="text-ink-soft">fix </span>{count(x, 'fix')}</td>
                                                        <td className="px-5 py-2.5 text-right tabular-nums"><span className="text-ink-soft">look </span>{count(x, 'look')}</td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </section>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}

function Tile({ label, value, tone = 'text-ink' }: { label: string; value: number | string; tone?: string }) {
    return (
        <div className={`${card} px-5 py-4`}>
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className={`mt-1 text-[1.75rem] leading-none font-medium tabular-nums ${tone}`}>{value}</dd>
        </div>
    )
}

/** A check that every page passed, said positively */
function passLabel(k: CheckKey) {
    const say: Record<CheckKey, string> = {
        status: 'Every page opens', noindex: 'Every page may be listed by search engines', title: 'Every page has a title', description: 'Every page has a description',
        canonical: 'Every page names itself as its main address', lang: 'Every page says its language', brokenLink: 'Every link works',
        titleLong: 'Titles fit in search results', descShort: 'No description is too short', descLong: 'Descriptions fit in search results',
        titleSame: 'Every title is its own', descSame: 'Every description is its own', h1: 'One main heading on every page', alt: 'Every image is described',
        hreflang: 'Language versions are linked', translation: 'Biographies are written in Thai and Chinese',
    }
    return say[k]
}

function Section({ title, empty, groups, note }: { title: string; empty: string; groups: { k: CheckKey; list: Finding[] }[]; note?: string }) {
    const id = title.toLowerCase().replace(/\s+/g, '-')
    return (
        <section aria-labelledby={id}>
            <h2 id={id} className="text-lg font-medium">{title}</h2>
            {note && groups.length > 0 && <p className="mt-1 text-sm text-ink-soft">{note}</p>}
            {!groups.length ? <p className={`${card} mt-3 flex items-center gap-2 px-5 py-4 text-ink-soft`}><Check size={17} strokeWidth={2} aria-hidden className="text-brand" />{empty}</p> : (
                <div className="mt-3 space-y-4">
                    {groups.map(({ k, list }) => (
                        <div key={k} className={card}>
                            <div className="border-b border-rule px-5 py-3.5">
                                <p className="flex items-baseline justify-between gap-3">
                                    <span className="font-medium">{CHECKS[k].label}</span>
                                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums ${CHECKS[k].level === 'fix' ? 'bg-[#fbeeec] text-[#8c1d18]' : 'bg-[#fbf5e9] text-[#6b4f1d]'}`}>{list.length}</span>
                                </p>
                                <p className="mt-0.5 text-sm text-ink-soft">{CHECKS[k].why}</p>
                            </div>
                            <ul className="divide-y divide-rule text-sm">{list.slice(0, SHOWN).map((f, i) => <Row key={i} f={f} />)}</ul>
                            {list.length > SHOWN && (
                                <details className="border-t border-rule text-sm">
                                    <summary className="cursor-pointer px-5 py-3 text-ink-soft hover:text-ink">{list.length - SHOWN} more</summary>
                                    <ul className="divide-y divide-rule border-t border-rule">{list.slice(SHOWN).map((f, i) => <Row key={i} f={f} />)}</ul>
                                </details>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </section>
    )
}

function Row({ f }: { f: Finding }) {
    const edit = editorFor(f.page)
    return (
        <li className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-5 py-3">
            <span className="min-w-0">
                <a href={f.page} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 font-medium break-all underline decoration-gold/60 underline-offset-4 hover:decoration-gold">
                    {f.page}<ExternalLink size={13} strokeWidth={1.75} aria-hidden className="shrink-0" />
                </a>
                {f.detail && <span className="mt-0.5 block break-words text-ink-soft">{f.detail}</span>}
            </span>
            {edit && (
                <Link href={edit} className="inline-flex min-h-9 shrink-0 items-center gap-1.5 text-brand hover:underline">
                    <PencilLine size={15} strokeWidth={1.75} aria-hidden />Edit
                </Link>
            )}
        </li>
    )
}
