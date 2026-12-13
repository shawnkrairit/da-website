'use client'

import { ArrowDown, ArrowUp, ImageOff, Pencil, Plus, Upload } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { deleteMembership, moveMembership, removeLogo, saveMembership, uploadLogo, type MembershipInput } from '@/app/admin/membership-actions'
import { useConfirm } from './Confirm'
import { foldAway, useArrived } from './DeskMotion'
import { SavedNote, inputCls, useLeaveGuard, useSaid } from './EditorParts'

/** One membership: how it reads at a glance and, for an admin, the form that opens in its place. */

type L = { en: string; th: string; cn: string }
export type MembershipView = {
    key: string; short: string; name: L; whose: 'firm' | 'people'; services: string[]; shown: boolean; logoCleared: boolean; note: string
    logo: { src: string; width: number; height: number } | null; logoType: string | null
}
type Form = Omit<MembershipInput, 'name'> & { name: L }

const chip = (tone: 'live' | 'wait' | 'off') => `rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${tone === 'live' ? 'bg-[#e6f0ea] text-brand' : tone === 'wait' ? 'bg-[#f6ecd9] text-[#6b4f1d]' : 'bg-stone text-ink-soft'}`
const LANG = [['en', 'English'], ['th', 'Thai'], ['cn', 'Chinese']] as const
const alert = 'note-in border-l-2 border-[#b3261e] bg-[#fbeeec] px-3 py-2 text-sm text-[#8c1d18]'

/** the logo, or the letters set as the home page sets them */
export function Mark({ m, height = 'h-12' }: { m: Pick<MembershipView, 'short' | 'logo'>; height?: string }) {
    return (
        <span className={`flex ${height} max-w-[11rem] items-center`}>
            {m.logo
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={m.logo.src} width={m.logo.width} height={m.logo.height} alt={m.short} className="block h-full w-auto max-w-full object-contain object-left" />
                : <span className="text-[1.1875rem] leading-tight font-medium whitespace-nowrap">{m.short}</span>}
        </span>
    )
}

function where(m: Pick<MembershipView, 'whose' | 'services'>, services: { key: string; title: string }[]) {
    const pages = ['Home page', 'About', ...m.services.map(k => services.find(s => s.key === k)?.title ?? k)]
    return `${m.whose === 'firm' ? 'The firm’s' : 'Its people’s'} · ${pages.join(', ')}`
}

export function MembershipCard({ m, first, last, admin, services }: { m: MembershipView | null; first?: boolean; last?: boolean; admin: boolean; services: { key: string; title: string }[] }) {
    const router = useRouter()
    const blank: Form = { short: '', name: { en: '', th: '', cn: '' }, whose: 'firm', services: [], shown: false, logoCleared: false, note: '' }
    const fromView = (v: MembershipView): Form => ({ short: v.short, name: v.name, whose: v.whose, services: v.services, shown: v.shown, logoCleared: v.logoCleared, note: v.note })
    const [open, setOpen] = useState(false)
    const [form, setForm] = useState<Form>(m ? fromView(m) : blank)
    const [problem, setProblem] = useState('')
    const [advice, setAdvice] = useState('')
    const [busy, start] = useTransition()
    const confirm = useConfirm()
    const arrived = useArrived(m?.key ?? '')
    const card = useRef<HTMLElement>(null)
    const file = useRef<HTMLInputElement>(null)
    const heading = useRef<HTMLHeadingElement>(null)
    // Edit (or Add a membership): the focus goes back to it when the form closes
    const opener = useRef<HTMLButtonElement>(null)
    const back = useRef(false)
    const [said, say] = useSaid()
    const changed = open && JSON.stringify(form) !== JSON.stringify(m ? fromView(m) : blank)
    useLeaveGuard(changed)

    useEffect(() => {
        if (open) heading.current?.focus()
        else if (back.current) { back.current = false; opener.current?.focus() }
    }, [open])

    const close = () => { back.current = true; setOpen(false); setProblem(''); setAdvice(''); setForm(m ? fromView(m) : blank) }
    const cancel = async () => {
        if (changed && !(await confirm({ title: 'Close without saving?', body: 'Your changes to this membership are not saved.', yes: 'Close without saving', no: 'Keep editing', danger: true }))) return
        close()
    }
    const save = () => start(async () => {
        setProblem('')
        const r = await saveMembership(m?.key ?? null, form)
        if (!r.ok) { setProblem(r.message); return }
        back.current = true
        setOpen(false)
        if (!m) setForm(blank)
        else say(form.shown ? 'Saved. On the website now.' : 'Saved.')
        router.refresh()
    })
    const move = (by: -1 | 1) => m && start(async () => { await moveMembership(m.key, by); router.refresh() })
    const upload = (f: File | undefined) => m && f && start(async () => {
        setProblem(''); setAdvice('')
        const fd = new FormData()
        fd.set('logo', f)
        const r = await uploadLogo(m.key, fd)
        if (file.current) file.current.value = ''
        if (!r.ok) { setProblem(r.message); return }
        setAdvice(r.advice ?? '')
        // a new file starts uncleared, on the server and here
        setForm(x => ({ ...x, logoCleared: false }))
        router.refresh()
    })
    const dropLogo = async () => {
        if (!m || !(await confirm({ title: `Remove the ${m.short} logo?`, body: 'The website sets the name in type instead. You can upload a logo again at any time.', yes: 'Remove the logo' }))) return
        start(async () => { const r = await removeLogo(m.key); if (!r.ok) setProblem(r.message); setForm(x => ({ ...x, logoCleared: false })); router.refresh() })
    }
    const remove = async () => {
        if (!m || !(await confirm({ title: `Remove ${m.short}?`, body: 'It comes off the website and out of this list, with its logo. To keep it here but off the website, untick "Show on the website" instead.', yes: 'Remove it', danger: true }))) return
        start(async () => {
            const r = await deleteMembership(m.key)
            if (!r.ok) { setProblem(r.message); return }
            await foldAway(card.current)
            router.refresh()
        })
    }

    if (!open) {
        if (!m) return admin ? (
            <button ref={opener} type="button" onClick={() => setOpen(true)} className="flex min-h-20 w-full items-center justify-center gap-2 border border-dashed border-rule-strong bg-paper/60 font-medium text-brand hover:bg-paper">
                <Plus size={18} strokeWidth={1.75} aria-hidden />Add a membership
            </button>
        ) : null
        const logoChip = !m.logo ? <span className={chip('off')}>No logo: name in type</span>
            : m.logoCleared ? <span className={chip('live')}>Logo shown</span> : <span className={chip('wait')}>Logo not cleared yet</span>
        return (
            <section ref={card} aria-label={m.short} className={`grid gap-x-6 gap-y-3 border border-rule px-5 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center ${arrived} ${m.shown ? 'bg-paper' : 'bg-paper/60'}`}>
                {/* on a phone the letters are already in the heading */}
                <div className={`${m.shown ? '' : 'opacity-60'} ${m.logo ? '' : 'max-sm:hidden'}`}><Mark m={m} /></div>
                <div className="min-w-0">
                    <div className="flex items-start justify-between gap-4">
                        <h3 className="min-w-0"><span className="font-medium">{m.short}</span> <span className="text-ink-soft">{m.name.en}</span></h3>
                        {admin && (
                            <span className="-my-1.5 -mr-2 flex shrink-0 items-center">
                                <button type="button" disabled={busy || first} onClick={() => move(-1)} aria-label={`Move ${m.short} up`} className="inline-flex size-9 items-center justify-center text-ink-soft hover:text-ink disabled:opacity-30"><ArrowUp size={16} strokeWidth={1.75} /></button>
                                <button type="button" disabled={busy || last} onClick={() => move(1)} aria-label={`Move ${m.short} down`} className="inline-flex size-9 items-center justify-center text-ink-soft hover:text-ink disabled:opacity-30"><ArrowDown size={16} strokeWidth={1.75} /></button>
                                <button ref={opener} type="button" onClick={() => { setForm(fromView(m)); setOpen(true) }} aria-label={`Edit ${m.short}`} className="ml-1 inline-flex min-h-9 items-center gap-1.5 px-2 text-sm font-medium text-brand"><Pencil size={14} strokeWidth={1.75} aria-hidden />Edit</button>
                            </span>
                        )}
                    </div>
                    <p className="mt-0.5 text-sm text-ink-soft">{m.shown ? where(m, services) : 'Not on the website'}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className={chip(m.shown ? 'live' : 'off')}>{m.shown ? 'On the website' : 'Hidden'}</span>
                        {logoChip}
                    </div>
                    {m.note && <p className="mt-2 line-clamp-2 text-sm text-[#6b4f1d]"><span className="font-medium">Note: </span>{m.note}</p>}
                    {said && <p role="status" className="mt-2 text-sm"><SavedNote text={said} /></p>}
                </div>
            </section>
        )
    }

    const preview = { short: form.short || 'Short name', logo: m?.logo && form.logoCleared ? m.logo : null }
    return (
        <section ref={card} className="note-in border-2 border-brand bg-paper" aria-label={m ? `Edit ${m.short}` : 'New membership'}>
            <div className="border-b border-rule px-5 py-3.5"><h3 ref={heading} tabIndex={-1} className="font-medium outline-none">{m ? `Edit ${m.short}` : 'New membership'}</h3></div>
            <div className="grid gap-8 px-5 py-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="space-y-5">
                    <label className="block"><span className="font-medium">Short name</span><span className="block text-sm text-ink-soft">The letters people know it by, e.g. INTA. Shown when there is no logo, and read out for the logo.</span>
                        <input className={`${inputCls} mt-2 max-w-xs`} value={form.short} onChange={e => setForm({ ...form, short: e.target.value })} /></label>
                    <fieldset>
                        <legend className="font-medium">Full name</legend>
                        <p className="text-sm text-ink-soft">Under the logo, so nobody has to know the letters. Thai or Chinese left empty shows the English.</p>
                        <div className="mt-2 space-y-2">
                            {LANG.map(([l, label]) => (
                                <label key={l} className="grid items-center gap-x-3 text-sm sm:grid-cols-[4.5rem_minmax(0,1fr)]"><span className="text-ink-soft">{label}</span>
                                    <input className={`${inputCls} max-sm:mt-1`} lang={l === 'cn' ? 'zh' : l} value={form.name[l]} onChange={e => setForm({ ...form, name: { ...form.name, [l]: e.target.value } })} /></label>
                            ))}
                        </div>
                    </fieldset>
                    <fieldset>
                        <legend className="font-medium">Whose membership</legend>
                        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                            {([['firm', 'The firm’s'], ['people', 'One of its people’s']] as const).map(([v, label]) => (
                                <label key={v} className="inline-flex min-h-9 items-center gap-2"><input type="radio" name={`whose-${m?.key ?? 'new'}`} checked={form.whose === v} onChange={() => setForm({ ...form, whose: v })} className="size-4 accent-brand" />{label}</label>
                            ))}
                        </div>
                        <p className="mt-1 text-sm text-ink-soft">The home page and About say &ldquo;Memberships of the firm and its people&rdquo;. Service pages list only the firm&apos;s own.</p>
                    </fieldset>
                    <fieldset disabled={form.whose !== 'firm'} className="disabled:opacity-50">
                        <legend className="font-medium">Service pages that list it too</legend>
                        <div className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                            {services.map(s => (
                                <label key={s.key} className="flex min-h-9 items-start gap-2 py-1.5 text-[0.9375rem] leading-snug">
                                    <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-brand" checked={form.services.includes(s.key)}
                                        onChange={e => setForm({ ...form, services: e.target.checked ? [...form.services, s.key] : form.services.filter(k => k !== s.key) })} />{s.title}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    <label className="block"><span className="font-medium">Note for the team</span><span className="block text-sm text-ink-soft">Not on the website: since when, who the contact is, when it renews.</span>
                        <textarea rows={2} className={`${inputCls} mt-2`} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} /></label>
                </div>

                <div className="space-y-5">
                    <div>
                        <p className="font-medium">Logo</p>
                        {m ? (
                            <>
                                <div className="mt-2 flex h-24 items-center border border-rule bg-[#fbfaf7] px-4">
                                    {m.logo ? <Mark m={m} /> : <span className="text-sm text-ink-soft">No logo yet: the website sets the short name in type.</span>}
                                </div>
                                <input ref={file} type="file" accept=".svg,.png,.jpg,.jpeg,.webp,image/svg+xml,image/png,image/jpeg,image/webp" className="sr-only" id={`logo-${m.key}`} onChange={e => upload(e.target.files?.[0])} />
                                <div className="mt-2 flex flex-wrap items-center gap-x-4">
                                    <label htmlFor={`logo-${m.key}`} className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-sm font-medium text-brand"><Upload size={15} strokeWidth={1.75} aria-hidden />{m.logo ? 'Replace the logo' : 'Upload a logo'}</label>
                                    {m.logo && <button type="button" disabled={busy} onClick={dropLogo} className="inline-flex min-h-9 items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ImageOff size={15} strokeWidth={1.75} aria-hidden />Remove</button>}
                                </div>
                                <p className="text-sm text-ink-soft">SVG is best; or a PNG with a clear background, about 600 pixels wide. Under 600 KB.</p>
                                {advice && <p className="note-in mt-2 border-l-2 border-gold bg-tint px-3 py-2 text-sm">{advice}</p>}
                                <label className={`mt-3 flex items-start gap-2 ${m.logo ? '' : 'opacity-50'}`}>
                                    <input type="checkbox" disabled={!m.logo} className="mt-1 size-4 shrink-0 accent-brand" checked={form.logoCleared} onChange={e => setForm({ ...form, logoCleared: e.target.checked })} />
                                    <span><span className="font-medium">Cleared to show the logo</span><span className="block text-sm text-ink-soft">Tick once the association allows its members to use this logo. Until then the website shows the name, not the logo. A new file needs ticking again.</span></span>
                                </label>
                            </>
                        ) : <p className="mt-1 text-sm text-ink-soft">Add the membership first, then upload its logo.</p>}
                    </div>
                    <label className="flex items-start gap-2">
                        <input type="checkbox" className="mt-1 size-4 shrink-0 accent-brand" checked={form.shown} onChange={e => setForm({ ...form, shown: e.target.checked })} />
                        <span><span className="font-medium">Show on the website</span><span className="block text-sm text-ink-soft">Only a membership the firm can show papers for: an invoice, a receipt or a member listing.</span></span>
                    </label>
                    <div>
                        <p className="text-sm text-ink-soft">On the home page it will read</p>
                        <div className="mt-2 border border-rule bg-[#fbfaf7] px-4 py-3">
                            <Mark m={preview} height="h-10" />
                            <p className="mt-1 text-[0.9375rem] leading-[1.45] text-ink-soft">{form.name.en || 'Full name'}</p>
                        </div>
                        {!form.shown && <p className="mt-1 text-sm text-ink-soft">Not shown while &ldquo;Show on the website&rdquo; is off.</p>}
                    </div>
                </div>
            </div>
            <div className="space-y-3 border-t border-rule px-5 py-4">
                {problem && <p role="alert" className={alert}>{problem}</p>}
                <div className="flex flex-wrap items-center gap-3">
                    <button type="button" disabled={busy} onClick={save} className="inline-flex min-h-11 items-center rounded-[2px] bg-brand px-5 font-medium text-white hover:bg-brand-hover disabled:opacity-50">{busy ? 'Saving…' : !m ? 'Add the membership' : form.shown ? 'Save to the website' : 'Save'}</button>
                    <button type="button" disabled={busy} onClick={cancel} className="min-h-11 px-3 text-ink-soft hover:text-ink">Cancel</button>
                    {m && <button type="button" disabled={busy} onClick={remove} className="ml-auto min-h-11 text-sm text-ink-soft underline underline-offset-4 hover:text-[#8c1d18]">Remove this membership</button>}
                </div>
                {m && <p className="text-sm text-ink-soft">Saving puts the change on the website at once. A logo upload is kept as soon as it is chosen.</p>}
            </div>
        </section>
    )
}
