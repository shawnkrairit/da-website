'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { discardPerson, hidePerson, publishPerson, savePerson, type Problem } from '@/app/admin/content-actions'
import { GROUP_ORDER, GROUP_TITLES, HEADS, HEAD_KEYS, RANK_TITLES, type HeadKey, type PeopleGroup, type Person, type Rank } from '@/data/people'

/** The ranks as the list groups them, in the order of RANKS (data/people.ts) */
const RANK_SETS: [string, Rank[]][] = [
    ['Partners', ['partner', 'plain-partner']],
    ['Consultants', ['senior-consultant', 'consultant']],
    ['Associates', ['senior', 'associate', 'patent-associate', 'trademark-associate']],
    ['Paralegals', ['senior-paralegal', 'paralegal']],
]
import type { Profile } from '@/data/profiles'
import type { PersonDoc } from '@/lib/content'
import { checkPerson, type ContentState } from '@/lib/content-admin'
import { slugify } from '@/lib/article-text'
import { searchCheckPerson } from '@/lib/search-check'
import { Card, Field, LANGS, LangSwitch, ListEditor, PublishPanel, inputCls, useLeaveGuard, type HistoryItem, type Lang } from './EditorParts'

type L = Record<Lang, string>
const blankL = (): L => ({ en: '', th: '', cn: '' })

type Props = {
    slug: string | null
    initial: PersonDoc
    state: ContentState | null
    canPublish: boolean
    canDiscard?: boolean
    history: HistoryItem[]
    services: { key: string; title: string }[]
}

const NAME_KEY: Record<Lang, 'name' | 'nameTh' | 'nameCn'> = { en: 'name', th: 'nameTh', cn: 'nameCn' }

export default function PersonEditor({ slug, initial, state, canPublish, canDiscard, history, services }: Props) {
    const router = useRouter()
    const [doc, setDoc] = useState<PersonDoc>(initial)
    const [saved, setSaved] = useState(JSON.stringify(initial))
    const [lang, setLang] = useState<Lang>('en')
    const [problems, setProblems] = useState<Problem[]>([])
    const [ownSlug, setOwnSlug] = useState(false)
    const dirty = JSON.stringify(doc) !== saved
    useLeaveGuard(dirty)
    const warnings = useMemo(() => checkPerson(doc), [doc])
    const search = useMemo(() => searchCheckPerson(doc), [doc])
    const p = doc.person
    const pr = doc.profile
    const founder = !!p.href
    const langName = LANGS.find(l => l.key === lang)!.name

    const setPerson = (v: Partial<Person>) => setDoc(d => {
        const person = { ...d.person, ...v }
        if (!slug && !ownSlug && v.name !== undefined) person.slug = slugify(v.name, 60)
        return { ...d, person }
    })
    const setProfile = (v: Partial<Profile>) => setDoc(d => ({ ...d, profile: { ...d.profile!, ...v } }))
    const english = (l?: L) => (lang === 'en' ? undefined : l?.en ?? '')

    async function save() {
        setProblems([])
        const r = await savePerson(slug, doc)
        if (!r.ok) { setProblems(r.problems); return r }
        setSaved(JSON.stringify(doc))
        if (!slug) router.replace(`/admin/people/${r.slug}`)
        else router.refresh()
        return r
    }
    async function publish() {
        let at = slug
        if (dirty || !slug) { const r = await save(); if (!r.ok) return r; at = r.slug }
        const r = await publishPerson(at!)
        if (!r.ok) setProblems(r.problems)
        router.refresh()
        return r
    }

    const localised = (label: string, value: L | undefined, set: (l: L) => void, opts: { long?: boolean; hint?: string } = {}) => (
        <Field label={`${label}${lang === 'en' ? '' : ` (${langName})`}`} hint={lang !== 'en' ? opts.hint ?? 'Left empty, the website shows the English.' : opts.hint} english={english(value)}>
            {opts.long
                ? <textarea rows={4} className={inputCls} value={value?.[lang] ?? ''} onChange={e => set({ ...(value ?? blankL()), [lang]: e.target.value })} lang={lang === 'cn' ? 'zh' : lang} />
                : <input className={inputCls} value={value?.[lang] ?? ''} onChange={e => set({ ...(value ?? blankL()), [lang]: e.target.value })} lang={lang === 'cn' ? 'zh' : lang} />}
        </Field>
    )
    const itemList = (key: 'education' | 'admissions' | 'languages', add: string, placeholder: string) => (
        <ListEditor items={pr![key]} set={v => setProfile({ [key]: v })} blank={blankL} add={add}
            render={(it, up) => (
                <div>
                    {lang !== 'en' && <p className="mb-1 text-sm text-ink-soft">{it.en || <i>No English yet</i>}</p>}
                    <input aria-label={`${add.replace('Add ', '')} (${langName})`} className={inputCls} value={it[lang]} placeholder={lang === 'en' ? placeholder : 'Left empty, the English shows'}
                        onChange={e => up({ ...it, [lang]: e.target.value })} lang={lang === 'cn' ? 'zh' : lang} />
                </div>
            )} />
    )

    return (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <LangSwitch lang={lang} set={setLang} />
                    <p className="text-sm text-ink-soft">{lang === 'en' ? 'Thai and Chinese left empty show the English.' : `Editing the ${langName}. The English is shown above each field.`}</p>
                </div>

                <Card id="name" title="Name and position">
                    {localised('Name', { en: p.name, th: p.nameTh ?? '', cn: p.nameCn ?? '' }, l => setPerson({ [NAME_KEY[lang]]: l[lang] }), { hint: lang === 'en' ? 'As on the letterhead, e.g. Benjawan Rasdusade' : 'Left empty, the website shows the English name.' })}
                    {!slug && (
                        <Field label="Web address" hint="Made from the English name. It cannot change once saved.">
                            <div className="flex items-center gap-1 text-[0.9375rem]"><span className="text-ink-soft">/about/people/</span>
                                <input className={inputCls} value={p.slug} onChange={e => { setOwnSlug(true); setPerson({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') }) }} />
                            </div>
                        </Field>
                    )}
                    {founder ? (
                        <p className="text-sm text-ink-soft">The founder has a page of their own (/about/founder). Only the name and title shown on the People page are changed here.</p>
                    ) : (
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Department">
                                <select className={inputCls} value={p.group} onChange={e => {
                                    const group = e.target.value as PeopleGroup
                                    setPerson(group === 'executive' ? { group, rank: undefined, title: p.title ?? blankL() } : { group, rank: p.rank ?? 'associate', title: undefined })
                                }}>
                                    {GROUP_ORDER.map(g => <option key={g} value={g}>{GROUP_TITLES[g].en}</option>)}
                                </select>
                            </Field>
                            {p.group !== 'executive' && (
                                <Field label="Rank" hint="The heading they are listed under in their department on the People page, highest first.">
                                    <select className={inputCls} value={p.rank ?? ''} onChange={e => setPerson({ rank: e.target.value as Rank })}>
                                        {RANK_SETS.map(([label, ranks]) => (
                                            <optgroup key={label} label={label}>
                                                {ranks.map(r => <option key={r} value={r}>{RANK_TITLES[r].en}</option>)}
                                            </optgroup>
                                        ))}
                                    </select>
                                </Field>
                            )}
                            <Field label="Head of a department or section" hint="Shown after the rank, e.g. Senior Associate and Head of Trademarks. Heads are listed first in their department.">
                                <select className={inputCls} value={p.head ?? ''} onChange={e => setPerson({ head: (e.target.value || undefined) as HeadKey | undefined })}>
                                    <option value="">No</option>
                                    {HEAD_KEYS.map(k => <option key={k} value={k}>{HEADS[k].title.en} ({GROUP_TITLES[HEADS[k].group].en})</option>)}
                                </select>
                            </Field>
                        </div>
                    )}
                    {p.group === 'executive' && localised('Title', p.title, title => setPerson({ title }), { hint: lang === 'en' ? 'The office held, e.g. Executive Director. Only a title the firm has confirmed.' : undefined })}
                </Card>

                {pr && (
                    <>
                        <Card id="contact" title="Contact">
                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field label="Email"><input type="email" className={inputCls} value={pr.email} onChange={e => setProfile({ email: e.target.value })} /></Field>
                                <Field label="LinkedIn" hint="Optional. Only a profile that names the firm.">
                                    <input type="url" className={inputCls} placeholder="https://www.linkedin.com/in/…" value={pr.linkedin ?? ''} onChange={e => setProfile({ linkedin: e.target.value || undefined })} />
                                </Field>
                            </div>
                            <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 size-4 accent-brand" checked={pr.shared} onChange={e => setProfile({ shared: e.target.checked })} />
                                <span>This is the department&apos;s mailbox, not the person&apos;s own</span></label>
                            <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 size-4 accent-brand" checked={pr.line === 'immigration'} onChange={e => setProfile({ line: e.target.checked ? 'immigration' : undefined })} />
                                <span>Show the Immigration department&apos;s direct line</span></label>
                        </Card>

                        <Card id="biography" title="Biography" hint="What the person works on. No results, praise or comparisons with other lawyers (Lawyers Council rules).">
                            <ListEditor items={pr.bio} set={bio => setProfile({ bio })} blank={blankL} add="Add a paragraph"
                                render={(b, up, i) => (
                                    <Field label={`Paragraph ${i + 1}${lang === 'en' ? '' : ` (${langName})`}`} english={english(b)}>
                                        <textarea rows={5} className={inputCls} value={b[lang]} onChange={e => up({ ...b, [lang]: e.target.value })} lang={lang === 'cn' ? 'zh' : lang} />
                                    </Field>
                                )} />
                        </Card>

                        <Card id="education" title="Education">{itemList('education', 'Add a degree', 'e.g. LL.B., Thammasat University')}</Card>
                        <Card id="admissions" title="Admissions">{itemList('admissions', 'Add an admission', 'e.g. Thai Bar')}</Card>
                        <Card id="languages" title="Languages">{itemList('languages', 'Add a language', 'e.g. Thai, English')}</Card>

                        <Card id="areas" title="Areas of work" hint="The services the person's page links to.">
                            <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                                {services.map(s => (
                                    <label key={s.key} className="flex min-h-9 items-center gap-3">
                                        <input type="checkbox" className="size-4 accent-brand" checked={pr.areas.includes(s.key)}
                                            onChange={e => setProfile({ areas: e.target.checked ? [...pr.areas, s.key] : pr.areas.filter(a => a !== s.key) })} />
                                        {s.title}
                                    </label>
                                ))}
                            </div>
                        </Card>
                    </>
                )}
            </div>

            <PublishPanel state={state} dirty={dirty || !slug} canPublish={canPublish} canDiscard={canDiscard} whoPublishes="Save your changes: an admin puts them on the website." canHide={!!slug && state !== 'new'}
                slug={slug} preview={founder ? null : s => `/${lang}/about/people/${s}`}
                problems={problems} warnings={warnings} search={search} history={history}
                onSave={save} onPublish={publish}
                parts={pr ? [{ id: 'name', label: 'Name' }, { id: 'contact', label: 'Contact' }, { id: 'biography', label: 'Biography' }, { id: 'education', label: 'Education' }, { id: 'admissions', label: 'Admissions' }, { id: 'languages', label: 'Languages' }, { id: 'areas', label: 'Areas of work' }] : undefined}
                onDiscard={async () => { const r = await discardPerson(slug!); if (!r.ok) setProblems(r.problems); else if (!r.slug) router.replace('/admin/people'); else window.location.reload() }}
                onHide={async hidden => { await hidePerson(slug!, hidden); router.refresh() }} />
        </div>
    )
}
