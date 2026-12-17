'use client'

import { ChartBar, Check, ImagePlus, Table2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { addInsightPicture, discardInsight, hideInsight, publishInsight, saveInsight, type Problem } from '@/app/admin/content-actions'
import type { Article, Topic } from '@/data/articles'
import { TEXT_HELP, blocksToText, slugify, textToBlocks } from '@/lib/article-text'
import { checkArticle, type ContentState } from '@/lib/content-admin'
import { pictureSrc } from '@/lib/insight-picture'
import { searchCheckArticle } from '@/lib/search-check'
import { Card, Field, ListEditor, PublishPanel, inputCls, radioKeys, useLeaveGuard, type HistoryItem } from './EditorParts'
import { kb, lighten } from './picture-file'

/** The article as the form holds it: each section's text as one piece of plain text (lib/article-text.ts). */
type Form = Omit<Article, 'sections'> & { sections: { id?: string; title: string; text: string }[] }

const toForm = (a: Article): Form => ({ ...a, sections: a.sections.map(s => ({ ...(s.id && { id: s.id }), title: s.title, text: blocksToText(s.blocks) })) })

function toArticle(f: Form): { article: Article; problems: Problem[] } {
    const problems: Problem[] = []
    // a section keeps its id once it has one: links to #that-part of the page keep working when the title changes
    const taken = new Set(f.sections.map(s => s.id).filter(Boolean))
    const sections = f.sections.map((s, i) => {
        const { blocks, errors } = textToBlocks(s.text)
        errors.forEach(message => problems.push({ where: `Section ${i + 1}`, message }))
        let id = s.id
        if (!id) {
            const base = slugify(s.title, 60) || `section-${i + 1}`
            id = base
            for (let n = 2; taken.has(id); n++) id = `${base}-${n}`
            taken.add(id)
        }
        return { id, title: s.title.trim(), blocks }
    })
    return { article: { ...f, title: f.title.trim(), standfirst: f.standfirst.trim(), takeaways: f.takeaways.map(t => t.trim()).filter(Boolean), sections }, problems }
}

type Props = {
    slug: string | null
    initial: Article
    state: ContentState | null
    canPublish: boolean
    canDiscard?: boolean
    history: HistoryItem[]
    topics: { key: Topic; title: string }[]
    people: { slug: string; name: string; role: string }[]
    photos: string[]
    /** the names of those who may publish insights */
    publishers: string[]
    /** the other insights' titles, to catch a repeat */
    titles: string[]
}

const photoUrl = (name: string) => `/images/v3/${name}.jpg`

export default function InsightEditor({ slug, initial, state, canPublish, canDiscard, history, topics, people, photos, publishers, titles }: Props) {
    const router = useRouter()
    const [form, setForm] = useState<Form>(() => toForm(initial))
    const [saved, setSaved] = useState(() => JSON.stringify(toForm(initial)))
    const [problems, setProblems] = useState<Problem[]>([])
    const [ownSlug, setOwnSlug] = useState(false)
    const dirty = JSON.stringify(form) !== saved
    useLeaveGuard(dirty)
    const built = useMemo(() => toArticle(form), [form])
    const warnings = useMemo(() => checkArticle(built.article), [built])
    const search = useMemo(() => searchCheckArticle(built.article, titles, !slug), [built, titles, slug])
    const set = (v: Partial<Form>) => setForm(f => {
        const n = { ...f, ...v }
        if (!slug && !ownSlug && v.title !== undefined) n.slug = slugify(v.title)
        return n
    })

    async function save() {
        setProblems(built.problems)
        if (built.problems.length) return { ok: false as const, problems: built.problems }
        const r = await saveInsight(slug, built.article)
        if (!r.ok) { setProblems(r.problems); return r }
        setSaved(JSON.stringify(form))
        if (!slug) router.replace(`/admin/insights/${r.slug}`)
        else router.refresh()
        return r
    }
    async function publish() {
        let at = slug
        if (dirty || !slug) { const r = await save(); if (!r.ok) return r; at = r.slug }
        const r = await publishInsight(at!)
        if (!r.ok) setProblems(r.problems)
        router.refresh()
        return r
    }

    const [main, ...more] = form.topics
    // the part of the top photo kept in view, as percentages across and down
    const [fx, fy] = (form.focus ?? '50% 50%').split(' ').map(v => parseFloat(v) || 0)
    const pct = (v: number) => Math.min(100, Math.max(0, Math.round(v)))
    const authorsLeft = people.filter(p => !form.authors.includes(p.slug))
    const nameOf = (s: string) => people.find(p => p.slug === s)?.name ?? s

    return (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-6">
                <p className="text-sm text-ink-soft">Insights are written in English. The Thai and Chinese pages show the English text.</p>

                <Card id="opening" title="Title and opening">
                    <Field label="Title" hint={form.title.length > 110 ? `${form.title.length} characters. Titles over about 110 characters run to many lines on phones and are cut short in the homepage card and the insights list.` : undefined}><input className={`${inputCls} text-lg`} value={form.title} onChange={e => set({ title: e.target.value })} /></Field>
                    {!slug && (
                        <Field label="Web address" hint="Made from the title. It cannot change once saved.">
                            <div className="flex items-center gap-1 text-[0.9375rem]"><span className="text-ink-soft">/insight/</span>
                                <input className={inputCls} value={form.slug} onChange={e => { setOwnSlug(true); set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') }) }} />
                            </div>
                        </Field>
                    )}
                    <Field label="Opening paragraph" hint="Two or three sentences under the title: what the reader will learn.">
                        <textarea rows={4} className={inputCls} value={form.standfirst} onChange={e => set({ standfirst: e.target.value })} />
                    </Field>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field label="Date published"><input type="date" className={inputCls} value={form.date} onChange={e => set({ date: e.target.value })} /></Field>
                        <Field label="Main topic" hint="The service page the insight leads to">
                            <select className={inputCls} value={main ?? ''} onChange={e => set({ topics: [e.target.value as Topic, ...more.filter(t => t !== e.target.value)] })}>
                                <option value="" disabled>Choose</option>
                                {topics.map(t => <option key={t.key} value={t.key}>{t.title}</option>)}
                            </select>
                        </Field>
                    </div>
                    {main && (
                        <fieldset>
                            <legend className="font-medium">Also about <span className="font-normal text-ink-soft">(up to three)</span></legend>
                            <div className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                                {topics.filter(t => t.key !== main).map(t => (
                                    <label key={t.key} className="flex min-h-9 items-center gap-3">
                                        <input type="checkbox" className="size-4 accent-brand" checked={more.includes(t.key)} disabled={!more.includes(t.key) && more.length >= 3}
                                            onChange={e => set({ topics: [main, ...(e.target.checked ? [...more, t.key] : more.filter(x => x !== t.key))] })} />
                                        {t.title}
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    )}
                </Card>

                <Card id="authors" title="Authors" hint="In the order the insight names them. Each author's page lists it.">
                    {form.authors.length > 0 && (
                        <ListEditor items={form.authors} set={authors => set({ authors })} blank={() => ''} add="" max={0}
                            render={s => <p className="flex min-h-9 items-center font-medium">{nameOf(s)}</p>} />
                    )}
                    {authorsLeft.length > 0 && (
                        <select className={inputCls} value="" onChange={e => e.target.value && set({ authors: [...form.authors, e.target.value] })} aria-label="Add an author">
                            <option value="">Add an author…</option>
                            {authorsLeft.map(p => <option key={p.slug} value={p.slug}>{p.name} · {p.role}</option>)}
                        </select>
                    )}
                </Card>

                <Card id="photo" title="Photo" hint="Shown large at the top. Click the photo, or use the arrow keys, to choose the part that must stay in view on a phone.">
                    {form.photo && (
                        <button type="button" className="relative block aspect-[16/7] w-full overflow-hidden bg-stone"
                            aria-label={`Part kept in view: ${pct(fx)}% across, ${pct(fy)}% down. Click the photo, or use the arrow keys, to move it.`}
                            onClick={e => {
                                // Enter or Space has no pointer position: the arrow keys move the point instead
                                if (e.detail === 0) return
                                const r = e.currentTarget.getBoundingClientRect()
                                set({ focus: `${pct(((e.clientX - r.left) / r.width) * 100)}% ${pct(((e.clientY - r.top) / r.height) * 100)}%` })
                            }}
                            onKeyDown={e => {
                                const by = e.shiftKey ? 1 : 5
                                const d = ({ ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] } as Record<string, [number, number]>)[e.key]
                                if (!d) return
                                e.preventDefault()
                                set({ focus: `${pct(fx + d[0])}% ${pct(fy + d[1])}%` })
                            }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={photoUrl(form.photo)} alt="" className="absolute inset-0 size-full object-cover" style={{ objectPosition: form.focus ?? '50% 50%' }} />
                            {form.focus && <span aria-hidden className="absolute size-6 -translate-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_rgba(0,0,0,0.35)]" style={{ left: form.focus.split(' ')[0], top: form.focus.split(' ')[1] }} />}
                        </button>
                    )}
                    <Photos photos={photos} chosen={form.photo} choose={photo => set({ photo, focus: undefined })} label="Top photo" />
                    <div className="border-t border-rule pt-5">
                        <p className="font-medium">Closing photo</p>
                        <p className="text-sm text-ink-soft">Beside &ldquo;what you can do next&rdquo; at the end.</p>
                        <div className="mt-3"><Photos photos={photos} chosen={form.closing} choose={closing => set({ closing })} label="Closing photo" /></div>
                    </div>
                </Card>

                <Card id="points" title="Key points" hint="Up to six sentences a reader can take away. Leave none and the article shows no key points.">
                    <ListEditor items={form.takeaways} set={takeaways => set({ takeaways })} blank={() => ''} add="Add a key point" max={6}
                        render={(t, up, i) => <textarea rows={2} aria-label={`Key point ${i + 1}`} className={inputCls} value={t} onChange={e => up(e.target.value)} />} />
                </Card>

                <Card id="sections" title="Sections" hint={<>Each section has a title and its text. {TEXT_HELP.map(([k, v]) => <span key={k} className="mt-1 block"><span className="font-medium text-ink">{k}:</span> {v}</span>)}</>}>
                    <ListEditor items={form.sections} set={sections => set({ sections })} blank={() => ({ title: '', text: '' })} add="Add a section" max={20}
                        render={(s, up, i) => (
                            <div className="space-y-2 border-l-2 border-gold/50 pl-4">
                                <input aria-label={`Section ${i + 1} title`} placeholder={i === 0 ? 'Section 1 title (leave empty to open the article without a heading)' : `Section ${i + 1} title`} className={`${inputCls} font-medium`} value={s.title} onChange={e => up({ ...s, title: e.target.value })} />
                                <SectionText label={`Section ${i + 1} text`} value={s.text} onChange={text => up({ ...s, text })} />
                            </div>
                        )} />
                </Card>

                <Card id="references" title="References" hint="The laws and sources the insight relies on, e.g. Arbitration Act B.E. 2545 (2002), Sections 40 to 44.">
                    <textarea rows={3} className={inputCls} value={form.references} onChange={e => set({ references: e.target.value })} aria-label="References" />
                </Card>
            </div>

            <PublishPanel state={state} dirty={dirty || !slug} canPublish={canPublish} canDiscard={canDiscard} whoPublishes={`Save your changes: ${publishers.join(', ')} can put them on the website.`} canHide={!!slug && state !== 'new'}
                slug={slug} preview={s => `/en/insight/${s}`}
                problems={problems} warnings={warnings} search={search} history={history}
                onSave={save} onPublish={publish}
                parts={[{ id: 'opening', label: 'Title' }, { id: 'authors', label: 'Authors' }, { id: 'photo', label: 'Photo' }, { id: 'points', label: 'Key points' }, { id: 'sections', label: 'Sections' }, { id: 'references', label: 'References' }]}
                onDiscard={async () => { const r = await discardInsight(slug!); if (!r.ok) setProblems(r.problems); else if (!r.slug) router.replace('/admin/insights'); else window.location.reload() }}
                onHide={async hidden => { await hideInsight(slug!, hidden); router.refresh() }} />
        </div>
    )
}

function Photos({ photos, chosen, choose, label }: { photos: string[]; chosen: string; choose: (p: string) => void; label: string }) {
    return (
        <div role="radiogroup" aria-label={label} onKeyDown={radioKeys} className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {photos.map((p, i) => (
                <button key={p} type="button" role="radio" aria-checked={chosen === p} aria-label={p.replace(/-/g, ' ')} onClick={() => choose(p)}
                    tabIndex={chosen === p || (i === 0 && !photos.includes(chosen)) ? 0 : -1}
                    className={`relative aspect-[4/3] overflow-hidden outline-offset-2 ${chosen === p ? 'outline-2 outline-brand' : 'opacity-80 hover:opacity-100'}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoUrl(p)} alt="" loading="lazy" className="size-full object-cover" />
                    {chosen === p && <span className="absolute top-1 right-1 rounded-full bg-brand p-0.5 text-white"><Check size={14} strokeWidth={2.5} aria-hidden /></span>}
                </button>
            ))}
        </div>
    )
}

const TABLE = '[table]\nHeading | Heading\nCell | Cell\n[/table]'
const CHART = '[chart: What the chart shows]\nFirst | 10\nSecond | 20\nunit: \nnote: \n[/chart]'
const tool = 'inline-flex min-h-9 items-center gap-1.5 rounded-[2px] border border-rule-strong bg-paper px-3 text-sm hover:border-brand hover:text-brand disabled:opacity-50'

/** A section's text, with buttons that put a table, a chart or a picture where the cursor is, and the section's pictures shown small under it */
function SectionText({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
    const area = useRef<HTMLTextAreaElement>(null)
    const chooser = useRef<HTMLInputElement>(null)
    // until the text has been clicked into, a new part goes at the end
    const touched = useRef(false)
    const [busy, setBusy] = useState(false)
    const [problem, setProblem] = useState('')

    /** puts `snippet` in on lines of its own, then selects `from`..`to` of it, the part to write first */
    const insert = (snippet: string, from: number, to = from) => {
        const el = area.current
        const at = touched.current && el ? el.selectionEnd : value.length
        const before = value.slice(0, at), after = value.slice(at)
        const lead = !before || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n'
        const trail = !after || after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n'
        // the new text is on the page before the cursor is placed, so the next key lands where it should
        flushSync(() => onChange(before + lead + snippet + trail + after))
        const base = before.length + lead.length
        el?.focus()
        el?.setSelectionRange(base + from, base + to)
        touched.current = true
    }
    const pick = (snippet: string, word: string) => { const at = snippet.indexOf(word); insert(snippet, at, at + word.length) }

    async function addPicture(f: File) {
        setProblem(''); setBusy(true)
        try {
            const pic = await lighten(f, 1600)
            URL.revokeObjectURL(pic.url)
            if (pic.file.size > 950 * 1024) { setProblem(`This picture is still ${kb(pic.file.size)} after making it lighter. Save it as a JPEG about 1,600 pixels wide and choose it again.`); return }
            const fd = new FormData()
            fd.set('image', pic.file)
            const r = await addInsightPicture(fd).catch(() => ({ ok: false as const, message: 'It could not be sent: the connection or the server failed. Try again.' }))
            if (!r.ok) { setProblem(r.message); return }
            const snippet = `[picture: ${r.file}]\nwords: \ncaption: \n[/picture]`
            const at = snippet.indexOf('words: ') + 7
            insert(snippet, at)
        } catch { setProblem('This picture could not be opened. Use a JPEG, PNG or WebP.') } finally { setBusy(false) }
    }

    const pictures = [...value.matchAll(/\[picture:\s*([^\]\s]+)\s*\][^\S\n]*\n(?:\s*words:([^\n]*))?/gi)].map(m => ({ file: m[1], words: (m[2] ?? '').trim() }))
    return (
        <div>
            <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label={`Add to ${label.toLowerCase()}`}>
                <button type="button" className={tool} onClick={() => pick(TABLE, 'Heading')}><Table2 size={16} strokeWidth={1.75} aria-hidden />Table</button>
                <button type="button" className={tool} onClick={() => pick(CHART, 'What the chart shows')}><ChartBar size={16} strokeWidth={1.75} aria-hidden />Chart</button>
                <button type="button" className={tool} disabled={busy} onClick={() => chooser.current?.click()}><ImagePlus size={16} strokeWidth={1.75} aria-hidden />{busy ? 'Adding the picture…' : 'Picture'}</button>
                <input ref={chooser} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-hidden
                    onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void addPicture(f) }} />
            </div>
            <textarea ref={area} aria-label={label} rows={Math.min(18, Math.max(6, value.split('\n').length + 2))} className={inputCls} value={value}
                onFocus={() => { touched.current = true }} onChange={e => onChange(e.target.value)} />
            {problem && <p role="alert" className="note-in mt-2 border-l-2 border-[#b3261e] bg-[#fbeeec] px-3 py-2 text-sm text-[#8c1d18]">{problem}</p>}
            {pictures.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-3" aria-label="Pictures in this section">
                    {pictures.map(p => (
                        <li key={p.file} className="flex max-w-60 items-start gap-2 text-sm">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={pictureSrc(p.file)} alt="" className="h-14 w-auto max-w-24 shrink-0 border border-rule bg-stone object-cover" />
                            <span className={p.words ? 'text-ink-soft' : 'text-[#8c1d18]'}>{p.words || 'After "words:", write what it shows'}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
