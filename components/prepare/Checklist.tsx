'use client'

import { Check, Clock, FileText, Paperclip, Printer, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import ConfirmPanel from '@/components/global/ConfirmPanel'
import type { CheckGroup } from '@/data/checklists/ltr'
import { ACCEPT, MAX_FILE, MAX_FILE_MB, MAX_FILES, MAX_TOTAL, MAX_TOTAL_MB, fileSize, looksAllowed } from '@/lib/documents'
import SendDocuments, { type Chosen } from './SendDocuments'
import s from './prepare.module.css'

type Labels = {
    category: string
    pick: Record<NonNullable<CheckGroup['pick']>, string>
    later: string
    /** with {done} and {total} in it */
    progress: string
    saved: string
    clear: string
    print: string
}
type Props = {
    /** the checklist's key for sending (data/checklists) */
    checklist: string
    /** where the documents go, shown when they cannot be sent */
    mailbox: string
    categories: { key: string; name: string; groups: CheckGroup[] }[]
    initial: string
    /** the items are in English; on a Thai or Chinese page they are marked as such */
    itemsLang?: 'en'
    labels: Labels
    /** what sits beside the list: the source, the next steps */
    aside: React.ReactNode
}

const EVENT = 'da:prepare'
const subscribe = (cb: () => void) => { window.addEventListener(EVENT, cb); return () => window.removeEventListener(EVENT, cb) }
const chosen = () => { try { return new URL(location.href).searchParams.get('for') } catch { return null } }

/**
 * One category's documents, each with a place to add its files, and a form under the list that sends them
 * with the visitor's name and enquiry. The category is in the address (?for=) so a link keeps it.
 * Files stay in the page until they are sent: nothing is stored in the browser or sent before Send.
 */
export default function Checklist({ checklist, mailbox, categories, initial, itemsLang, labels, aside }: Props) {
    const t = useTranslations('Site.upload')
    const picked = useSyncExternalStore(subscribe, chosen, () => null)
    const current = categories.find(c => c.key === picked) ?? categories.find(c => c.key === initial) ?? categories[0]
    // per category, per item ("group:item"): the files added
    const [files, setFiles] = useState<Record<string, Record<string, File[]>>>({})
    const [problems, setProblems] = useState<Record<string, string>>({})
    const [over, setOver] = useState<string | null>(null)
    const mine = files[current.key] ?? {}

    // information items are written in the enquiry: they take no file and do not count
    const ids = current.groups.flatMap(g => g.items.filter(i => !i.info).map(i => `${g.id}:${i.id}`))
    const done = ids.filter(id => mine[id]?.length).length
    const all = Object.values(mine).flat()

    const choose = (key: string) => {
        const u = new URL(location.href)
        u.searchParams.set('for', key)
        history.replaceState(history.state, '', u)
        window.dispatchEvent(new Event(EVENT))
    }

    const add = (id: string, list: FileList | null) => {
        if (!list?.length) return
        let count = all.length
        let total = all.reduce((n, f) => n + f.size, 0)
        const ok: File[] = []
        let problem = ''
        for (const f of Array.from(list)) {
            if (!looksAllowed(f)) { problem = t('err_type', { name: f.name }); continue }
            if (f.size > MAX_FILE) { problem = t('err_size', { name: f.name, mb: MAX_FILE_MB }); continue }
            if (count + 1 > MAX_FILES) { problem = t('err_count', { n: MAX_FILES }); break }
            if (total + f.size > MAX_TOTAL) { problem = t('err_total', { mb: MAX_TOTAL_MB }); break }
            count += 1; total += f.size; ok.push(f)
        }
        setProblems(p => ({ ...p, [id]: problem }))
        if (ok.length) setFiles(prev => ({ ...prev, [current.key]: { ...prev[current.key], [id]: [...(prev[current.key]?.[id] ?? []), ...ok] } }))
    }
    const remove = (id: string, n: number) => {
        setProblems(p => ({ ...p, [id]: '' }))
        setFiles(prev => ({ ...prev, [current.key]: { ...prev[current.key], [id]: (prev[current.key]?.[id] ?? []).filter((_, k) => k !== n) } }))
    }
    const clear = () => { setFiles(prev => ({ ...prev, [current.key]: {} })); setProblems({}) }

    // files live only in this page: before it is left, closed or reloaded with files not yet sent, ask first.
    // A link within the same page (#send, another category) keeps them, and so do tel: and mailto:.
    const pending = Object.values(files).some(byItem => Object.values(byItem).some(list => list.length > 0))
    // a link clicked while files wait to be sent: the firm's panel asks first. Closing the tab or reloading still
    // shows the browser's own box, which a website cannot change.
    const [leaving, setLeaving] = useState<HTMLAnchorElement | null>(null)
    const allow = useRef(false)
    const ask = useMemo(() => leaving && { title: t('leave'), yes: t('leave_go'), no: t('leave_stay'), danger: true }, [leaving, t])
    useEffect(() => {
        if (!pending) return
        const onUnload = (e: BeforeUnloadEvent) => { if (allow.current) return; e.preventDefault(); e.returnValue = '' }
        const onClick = (e: MouseEvent) => {
            if (allow.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
            const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
            if (!a || a.target === '_blank' || a.hasAttribute('download')) return
            const url = new URL(a.href, location.href)
            if (url.protocol !== 'http:' && url.protocol !== 'https:') return
            if (url.origin === location.origin && url.pathname === location.pathname) return
            e.preventDefault(); e.stopPropagation()
            setLeaving(a)
        }
        window.addEventListener('beforeunload', onUnload)
        document.addEventListener('click', onClick, true)
        return () => { window.removeEventListener('beforeunload', onUnload); document.removeEventListener('click', onClick, true) }
    }, [pending, t])

    // on a phone the panel and Send are at the very end: once files are added, a bar keeps Send in reach
    const [sendInView, setSendInView] = useState(false)
    useEffect(() => {
        const el = document.getElementById('send')
        if (!el) return
        const io = new IntersectionObserver(([e]) => setSendInView(e.isIntersecting), { rootMargin: '0px 0px -25% 0px' })
        io.observe(el)
        return () => io.disconnect()
    }, [])

    const progress = labels.progress.replace('{done}', String(done)).replace('{total}', String(ids.length))
    const send: Chosen[] = current.groups.flatMap(g => g.items.filter(i => !i.info).flatMap(i => (mine[`${g.id}:${i.id}`] ?? []).map(file => ({ id: `${g.id}:${i.id}`, file }))))

    return (
        <div className={s.layout}>
            {categories.length > 1 && <div className={s.tabsWrap}>
                <p className={s.tabsLabel} id="prepare-category">{labels.category}</p>
                <div role="group" aria-labelledby="prepare-category" className={s.tabs}>
                    {categories.map(c => (
                        <a
                            key={c.key}
                            href={`?for=${c.key}`}
                            aria-current={c.key === current.key ? 'true' : undefined}
                            onClick={e => { e.preventDefault(); choose(c.key); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest' }) }}
                            className={s.tab}
                        >
                            {c.name}
                        </a>
                    ))}
                </div>
            </div>}

            <div className={s.list}>
                <h2 className={s.listTitle}>{current.name}</h2>
                {current.groups.map(g => (
                    <section key={g.id} aria-labelledby={`g-${g.id}`} className={s.group}>
                        <div className={s.groupHead}>
                            <h3 id={`g-${g.id}`} lang={itemsLang}>{g.title}</h3>
                            {g.pick && <p className={s.pick}>{labels.pick[g.pick]}</p>}
                        </div>
                        {(g.note || g.later) && (
                            <div className={s.info}>
                                {g.note && <p lang={itemsLang}>{g.note}</p>}
                                {g.later && <p className={s.later}><Clock size={15} strokeWidth={1.75} aria-hidden />{labels.later}</p>}
                            </div>
                        )}
                        <ul>
                            {g.items.map(i => {
                                const id = `${g.id}:${i.id}`
                                if (i.info) return (
                                    <li key={id} className={s.item} data-info>
                                        <span aria-hidden className={s.box} />
                                        <div className={s.itemText} lang={itemsLang}>
                                            <span className={s.itemTitle}>{i.title}</span>
                                            {i.details && <span className={s.details}>{i.details.map(d => <span key={d}>{d}</span>)}</span>}
                                        </div>
                                    </li>
                                )
                                const added = mine[id] ?? []
                                const problem = problems[id]
                                return (
                                    <li
                                        key={id}
                                        className={s.item}
                                        data-on={added.length > 0 || undefined}
                                        data-over={over === id || undefined}
                                        onDragOver={e => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setOver(id) } }}
                                        onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null) }}
                                        onDrop={e => { e.preventDefault(); setOver(null); add(id, e.dataTransfer.files) }}
                                    >
                                        <span aria-hidden className={s.box}><Check size={16} strokeWidth={2.25} /></span>
                                        <div className={s.itemText} lang={itemsLang}>
                                            <span className={s.itemTitle} id={`t-${id}`}>{i.title}</span>
                                            {i.details && <span className={s.details}>{i.details.map(d => <span key={d}>{d}</span>)}</span>}
                                        </div>
                                        <label className={s.add}>
                                            <input
                                                type="file"
                                                multiple
                                                accept={ACCEPT}
                                                className="sr-only"
                                                aria-label={`${added.length ? t('add_more') : t('add')}: ${i.title}`}
                                                onChange={e => { add(id, e.currentTarget.files); e.currentTarget.value = '' }}
                                            />
                                            <Paperclip size={17} strokeWidth={1.75} aria-hidden />
                                            {added.length ? t('add_more') : t('add')}
                                        </label>
                                        {(added.length > 0 || problem) && (
                                            <div className={s.files}>
                                                {added.length > 0 && (
                                                    <ul aria-label={t('files_for', { item: i.title })}>
                                                        {added.map((f, n) => (
                                                            <li key={`${f.name}-${f.size}-${n}`}>
                                                                <FileText size={16} strokeWidth={1.5} aria-hidden />
                                                                <span className={s.fileName}>{f.name}</span>
                                                                <span className={s.fileSize}>{fileSize(f.size)}</span>
                                                                <button type="button" onClick={() => remove(id, n)} aria-label={t('remove', { name: f.name })}>
                                                                    <X size={16} strokeWidth={1.75} aria-hidden />
                                                                </button>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                                {problem && <p role="alert" className={s.fileProblem}>{problem}</p>}
                                            </div>
                                        )}
                                    </li>
                                )
                            })}
                        </ul>
                    </section>
                ))}

                <SendDocuments checklist={checklist} category={current.key} mailbox={mailbox} files={send} missing={ids.length - done} onSent={clear} />
                {all.length > 0 && !sendInView && (
                    <div role="region" aria-label={t('bar_label')} className={s.sendBar}>
                        {/* how far the list has come, as in the panel at its end; only the panel announces it */}
                        <p>{progress}</p>
                        <a href="#send" className={s.sendBarBtn}>{t('bar_send')}</a>
                    </div>
                )}
            </div>

            <aside className={s.aside}>
                <div className={s.panel}>
                    <p className={s.progress} aria-live="polite">{progress}</p>
                    <div className={s.meter} aria-hidden><span style={{ transform: `scaleX(${ids.length ? done / ids.length : 0})` }} /></div>
                    <p className={s.saved}>{labels.saved}</p>
                    <div className={s.tools}>
                        <a href="#send">{t('go_send')}</a>
                        <button type="button" onClick={() => window.print()}><Printer size={18} strokeWidth={1.5} aria-hidden />{labels.print}</button>
                        {done > 0 && <button type="button" onClick={clear}>{labels.clear}</button>}
                    </div>
                </div>
                {aside}
            </aside>
            <ConfirmPanel ask={ask} onAnswer={yes => {
                const link = leaving
                setLeaving(null)
                // leave: follow the link the visitor chose, this time without asking
                if (yes && link) { allow.current = true; link.click(); setTimeout(() => { allow.current = false }, 1000) }
            }} />
        </div>
    )
}
