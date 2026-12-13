'use client'

import { ImageUp, Pencil, Plus, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { deletePopup, savePopup, type PopupInput } from '@/app/admin/popup-actions'
import { bangkokDay, dayLabel, daysText, popupState, type PopupState } from '@/lib/popup-days'
import { useConfirm } from './Confirm'
import { foldAway, useArrived } from './DeskMotion'
import { SavedNote, inputCls, useLeaveGuard, useSaid } from './EditorParts'

/** One popup: a card in the grid and, for someone who may change it, the form that opens in its place. */

type L = { en: string; th: string; cn: string }
export type PopupView = {
    id: string; title: L; imageText: string; startsOn: string | null; endsOn: string | null; active: boolean
    src: string; width: number; height: number; state: PopupState
}
type Form = Omit<PopupInput, 'title' | 'startsOn' | 'endsOn'> & { title: L; startsOn: string; endsOn: string }
type Picture = { file: File; url: string; width: number; height: number; note: string }

const chip = (tone: 'live' | 'wait' | 'off') => `rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${tone === 'live' ? 'bg-[#e6f0ea] text-brand' : tone === 'wait' ? 'bg-[#f6ecd9] text-[#6b4f1d]' : 'bg-stone text-ink-soft'}`
const LANG = [['en', 'English'], ['th', 'Thai'], ['cn', 'Chinese']] as const
const alert = 'note-in border-l-2 border-[#b3261e] bg-[#fbeeec] px-3 py-2 text-sm text-[#8c1d18]'
const kb = (n: number) => n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`

export function StateChip({ p }: { p: Pick<PopupView, 'state' | 'startsOn'> }) {
    const [tone, label] = p.state === 'now' ? ['live', 'Showing now'] as const
        : p.state === 'soon' ? ['wait', `Starts ${p.startsOn ? dayLabel(p.startsOn).replace(/ \d{4}$/, '') : 'soon'}`] as const
        : p.state === 'ended' ? ['off', 'Ended'] as const : ['off', 'Off'] as const
    return <span className={chip(tone)}>{label}</span>
}

/**
 * A big picture is made lighter here before it is sent: about 1,400 pixels across is more than the popup needs on
 * the sharpest phone, and the visitor downloads it. A small one goes as it is.
 */
const AIM = 900 * 1024
async function lighten(f: File): Promise<Picture> {
    const bmp = await createImageBitmap(f)
    const { width, height } = bmp
    const scale = Math.min(1, 1400 / width, 1800 / height)
    if (f.size <= AIM && scale === 1) { bmp.close(); return { file: f, url: URL.createObjectURL(f), width, height, note: '' } }
    const c = document.createElement('canvas')
    c.width = Math.round(width * scale); c.height = Math.round(height * scale)
    const g = c.getContext('2d')
    if (!g) { bmp.close(); return { file: f, url: URL.createObjectURL(f), width, height, note: '' } }
    // a clear background becomes white, as the popup shows it
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height)
    g.drawImage(bmp, 0, 0, c.width, c.height)
    bmp.close()
    for (const q of [0.88, 0.8, 0.7]) {
        const blob = await new Promise<Blob | null>(res => c.toBlob(res, 'image/jpeg', q))
        if (blob && blob.size <= AIM) {
            const file = new File([blob], `${f.name.replace(/\.[^.]+$/, '') || 'popup'}.jpg`, { type: 'image/jpeg' })
            return { file, url: URL.createObjectURL(file), width: c.width, height: c.height, note: `Made lighter for phones: ${kb(f.size)} to ${kb(blob.size)}, ${c.width} × ${c.height} pixels.` }
        }
    }
    return { file: f, url: URL.createObjectURL(f), width, height, note: '' }
}

/** what a visitor sees: the picture, and under it the heading and Close */
function Frame({ src, width, height, title }: { src: string; width: number; height: number; title: string }) {
    return (
        <div className="mx-auto border border-rule bg-paper shadow-[0_12px_32px_-16px_rgba(10,22,16,0.35)]" style={{ width: `min(100%, calc(22rem * ${width / height}))` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} width={width} height={height} alt="" className="block h-auto w-full bg-[#fbfaf7]" />
            <div className="flex items-center gap-3 border-t-2 border-gold px-3 py-2">
                <p className="min-w-0 flex-1 text-sm leading-snug font-medium">{title || 'Heading'}</p>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-[2px] border border-rule-strong px-2.5 py-1 text-xs font-medium"><X size={12} strokeWidth={2} aria-hidden />Close</span>
            </div>
        </div>
    )
}

export function PopupCard({ p, canEdit }: { p: PopupView | null; canEdit: boolean }) {
    const router = useRouter()
    const blank: Form = { title: { en: '', th: '', cn: '' }, imageText: '', startsOn: '', endsOn: '', active: true }
    const fromView = (v: PopupView): Form => ({ title: v.title, imageText: v.imageText, startsOn: v.startsOn ?? '', endsOn: v.endsOn ?? '', active: v.active })
    const [open, setOpen] = useState(false)
    const [form, setForm] = useState<Form>(p ? fromView(p) : blank)
    const [pic, setPic] = useState<Picture | null>(null)
    const [problem, setProblem] = useState('')
    const [reading, setReading] = useState(false)
    const [busy, start] = useTransition()
    const confirm = useConfirm()
    const arrived = useArrived(p?.id ?? '')
    const card = useRef<HTMLElement>(null)
    const file = useRef<HTMLInputElement>(null)
    const heading = useRef<HTMLHeadingElement>(null)
    // Edit (or Add a popup): the focus goes back to it when the form closes
    const opener = useRef<HTMLButtonElement>(null)
    const back = useRef(false)
    const [said, say] = useSaid()
    const changed = open && (!!pic || JSON.stringify(form) !== JSON.stringify(p ? fromView(p) : blank))
    useLeaveGuard(changed)

    // the chosen picture's preview lives until another is chosen or the form closes
    useEffect(() => () => { if (pic) URL.revokeObjectURL(pic.url) }, [pic])
    useEffect(() => {
        if (open) heading.current?.focus()
        else if (back.current) { back.current = false; opener.current?.focus() }
    }, [open])

    const reset = () => { back.current = true; setOpen(false); setProblem(''); setPic(null); setForm(p ? fromView(p) : blank) }
    const cancel = async () => {
        if (changed && !(await confirm({ title: 'Close without saving?', body: 'Your changes to this popup are not saved.', yes: 'Close without saving', no: 'Keep editing', danger: true }))) return
        reset()
    }
    const choose = async (f: File | undefined) => {
        if (file.current) file.current.value = ''
        if (!f) return
        setProblem(''); setReading(true)
        try {
            const next = await lighten(f)
            // the server refuses more (lib/popups.ts), and a server action takes at most 1 MB
            if (next.file.size > 950 * 1024) { URL.revokeObjectURL(next.url); setProblem(`This picture is still ${kb(next.file.size)} after making it lighter. Save it as a JPEG about 1,200 pixels wide and choose it again.`); return }
            setPic(next)
        } catch { setProblem('This picture could not be opened. Use a JPEG, PNG or WebP.') } finally { setReading(false) }
    }
    const save = () => start(async () => {
        setProblem('')
        const fd = new FormData()
        fd.set('data', JSON.stringify(form))
        if (pic) fd.set('image', pic.file)
        const r = await savePopup(p?.id ?? null, fd).catch(() => ({ ok: false as const, message: 'It could not be saved: the connection or the server failed. Try again.' }))
        if (!r.ok) { setProblem(r.message); return }
        reset()
        const now = popupState({ active: form.active, startsOn: form.startsOn || null, endsOn: form.endsOn || null }, bangkokDay()) === 'now'
        if (p) say(now ? 'Saved. On the website now.' : 'Saved.')
        router.refresh()
    })
    const remove = async () => {
        if (!p || !(await confirm({ title: `Remove ${'“'}${p.title.en}${'”'}?`, body: 'It comes off the website and out of this list, with its picture. To keep it here but stop it showing, untick "Turned on" instead.', yes: 'Remove it', danger: true }))) return
        start(async () => {
            const r = await deletePopup(p.id)
            if (!r.ok) { setProblem(r.message); return }
            await foldAway(card.current)
            router.refresh()
        })
    }

    if (!open) {
        if (!p) return canEdit ? (
            <button ref={opener} type="button" onClick={() => setOpen(true)} className="flex min-h-48 w-full flex-col items-center justify-center gap-2 border border-dashed border-rule-strong bg-paper/60 font-medium text-brand hover:bg-paper">
                <Plus size={20} strokeWidth={1.75} aria-hidden />Add a popup
            </button>
        ) : null
        const dim = p.state === 'off' || p.state === 'ended'
        return (
            <article ref={card} aria-label={p.title.en} className={`flex flex-col border border-rule bg-paper ${arrived}`}>
                <div className="relative aspect-[4/3] overflow-hidden border-b border-rule bg-[#f4f1ea]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} width={p.width} height={p.height} alt="" loading="lazy" className={`size-full object-contain ${dim ? 'opacity-55 grayscale-[40%]' : ''}`} />
                    <span className="absolute top-2.5 right-2.5"><StateChip p={p} /></span>
                </div>
                <div className="flex-1 px-4 py-3">
                    <h3 className="line-clamp-2 leading-snug font-medium">{p.title.en}</h3>
                    {p.title.th && <p lang="th" className="mt-0.5 line-clamp-1 text-sm text-ink-soft">{p.title.th}</p>}
                </div>
                {said && <p role="status" className="px-4 pb-3 text-sm"><SavedNote text={said} /></p>}
                <div className="flex min-h-11 items-center justify-between gap-3 border-t border-rule px-4 text-sm text-ink-soft">
                    <span>{daysText(p)}</span>
                    {canEdit && <button ref={opener} type="button" onClick={() => { setForm(fromView(p)); setOpen(true) }} aria-label={`Edit ${p.title.en}`} className="-mr-2 inline-flex min-h-9 items-center gap-1.5 px-2 font-medium text-brand"><Pencil size={14} strokeWidth={1.75} aria-hidden />Edit</button>}
                </div>
            </article>
        )
    }

    const shown = pic ?? (p && { url: p.src, width: p.width, height: p.height, note: '' })
    const today = bangkokDay()
    const would = popupState({ active: form.active, startsOn: form.startsOn || null, endsOn: form.endsOn || null }, today)
    const whenLine = !form.active ? 'Turned off: it does not show.'
        : would === 'ended' ? 'Its last day has passed: it does not show.'
        : would === 'soon' ? `It shows from ${dayLabel(form.startsOn)}, Bangkok time.`
        : 'It shows now, once to each visitor.'
    const label = p ? `Edit ${p.title.en}` : 'New popup'
    return (
        <section ref={card} className="note-in col-span-full border-2 border-brand bg-paper" aria-label={label}>
            <div className="border-b border-rule px-5 py-3.5"><h3 ref={heading} tabIndex={-1} className="font-medium outline-none">{label}</h3></div>
            <div className="grid gap-8 px-5 py-5 lg:grid-cols-[22rem_minmax(0,1fr)]">
                <div>
                    <p className="font-medium">How a visitor sees it</p>
                    <div className="mt-2 flex min-h-56 items-center justify-center bg-[rgb(10_22_16/0.42)] px-4 py-5">
                        {shown ? <Frame src={shown.url} width={shown.width} height={shown.height} title={form.title.en} />
                            : <p className="max-w-56 text-center text-sm text-white">{reading ? 'Opening the picture…' : 'Choose the picture: the firm’s tribute, or the notice, as one image.'}</p>}
                    </div>
                    <input ref={file} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" className="sr-only" id={`pic-${p?.id ?? 'new'}`} onChange={e => choose(e.target.files?.[0])} />
                    <label htmlFor={`pic-${p?.id ?? 'new'}`} className="mt-2 inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-sm font-medium text-brand"><ImageUp size={15} strokeWidth={1.75} aria-hidden />{shown ? 'Choose another picture' : 'Choose the picture'}</label>
                    <p className="text-sm text-ink-soft">JPEG, PNG or WebP, about 1,200 pixels wide. A bigger one is made lighter before it is sent.</p>
                    {pic?.note && <p className="note-in mt-2 text-sm text-ink-soft">{pic.note}</p>}
                    {pic && p && <p className="mt-1 text-sm text-[#6b4f1d]">Not kept until you save.</p>}
                    {pic && pic.width < 800 && pic.height < 800 && <p className="note-in mt-2 border-l-2 border-gold bg-tint px-3 py-2 text-sm">Only {pic.width} × {pic.height} pixels: it may look soft on sharp screens. About 1,200 pixels wide is better.</p>}
                </div>

                <div className="space-y-5">
                    <fieldset>
                        <legend className="font-medium">Heading</legend>
                        <p className="text-sm text-ink-soft">Under the picture, and what screen readers call the popup. Thai or Chinese left empty shows the English.</p>
                        <div className="mt-2 space-y-2">
                            {LANG.map(([l, name]) => (
                                <label key={l} className="grid items-center gap-x-3 text-sm sm:grid-cols-[4.5rem_minmax(0,1fr)]"><span className="text-ink-soft">{name}</span>
                                    <input className={`${inputCls} max-sm:mt-1`} lang={l === 'cn' ? 'zh' : l} value={form.title[l]} onChange={e => setForm({ ...form, title: { ...form.title, [l]: e.target.value } })} /></label>
                            ))}
                        </div>
                    </fieldset>
                    <label className="block"><span className="font-medium">Words on the picture</span><span className="block text-sm text-ink-soft">For visitors who cannot see it. Copy the words as they are written, in their own language.</span>
                        <textarea rows={3} className={`${inputCls} mt-2`} value={form.imageText} onChange={e => setForm({ ...form, imageText: e.target.value })} /></label>
                    <fieldset>
                        <legend className="font-medium">Days</legend>
                        <p className="text-sm text-ink-soft">Bangkok time, both days included. Leave the first empty to start as soon as it is turned on, the last to keep it until it is turned off.</p>
                        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                            <label className="text-sm"><span className="block text-ink-soft">First day</span><input type="date" className={`${inputCls} mt-1 w-44`} value={form.startsOn} onChange={e => setForm({ ...form, startsOn: e.target.value })} /></label>
                            <label className="text-sm"><span className="block text-ink-soft">Last day</span><input type="date" className={`${inputCls} mt-1 w-44`} min={form.startsOn || undefined} value={form.endsOn} onChange={e => setForm({ ...form, endsOn: e.target.value })} /></label>
                        </div>
                    </fieldset>
                    <label className="flex items-start gap-2">
                        <input type="checkbox" className="mt-1 size-4 shrink-0 accent-brand" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} />
                        <span><span className="font-medium">Turned on</span><span className="block text-sm text-ink-soft">On the days above, each visitor sees it once, on the first page they open.</span></span>
                    </label>
                    <p className={`border-l-2 px-3 py-2 text-sm ${would === 'now' ? 'border-brand bg-[#e6f0ea]' : 'border-rule-strong bg-tint'}`}>{whenLine}</p>
                </div>
            </div>
            <div className="space-y-3 border-t border-rule px-5 py-4">
                {problem && <p role="alert" className={alert}>{problem}</p>}
                <div className="flex flex-wrap items-center gap-3">
                    <button type="button" disabled={busy || reading} onClick={save} className="inline-flex min-h-11 items-center rounded-[2px] bg-brand px-5 font-medium text-white hover:bg-brand-hover disabled:opacity-50">{busy ? 'Saving…' : !p ? 'Add the popup' : would === 'now' ? 'Save and show now' : 'Save'}</button>
                    <button type="button" disabled={busy} onClick={cancel} className="min-h-11 px-3 text-ink-soft hover:text-ink">Cancel</button>
                    {p && <button type="button" disabled={busy} onClick={remove} className="ml-auto min-h-11 text-sm text-ink-soft underline underline-offset-4 hover:text-[#8c1d18]">Remove this popup</button>}
                </div>
                <p className="text-sm text-ink-soft">Saving puts the change on the website at once.</p>
            </div>
        </section>
    )
}
