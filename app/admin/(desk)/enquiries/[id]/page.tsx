import { ArrowLeft, Download, FileText, Mail, Phone } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AssignSelect, KeepFiles, NoteForm, StatusControl } from '@/components/desk/EnquiryControls'
import { dateOnly, dateTime, daysUntil, refOf } from '@/lib/desk'
import { departmentNames } from '@/lib/routing'
import { canSee, deskUser } from '@/lib/desk-session'
import { fileSize } from '@/lib/documents'
import prisma from '@/lib/prisma'

export const metadata = { title: 'Enquiry' }

const LANG: Record<string, string> = { en: 'English', th: 'Thai', cn: 'Chinese' }
const EMAIL_KIND: Record<string, string> = { department: 'To the department', acknowledgement: 'To the sender' }
const EMAIL_STATUS: Record<string, [string, string]> = {
    sent: ['Sent', 'bg-[#e6f0ea] text-brand'],
    'not-sent': ['Not sent', 'bg-stone text-ink-soft'],
    failed: ['Failed', 'bg-[#fbeeec] text-[#8c1d18]'],
}
const card = 'border border-rule bg-paper'
const cardHead = 'border-b border-rule px-5 py-3.5 text-sm font-medium uppercase tracking-[0.08em] text-ink-soft'

/**
 * The text the department email carries, laid out to read: "Label: value" as two columns, the message as one block,
 * "## Step" and "Files (2, 46 KB):" as headings, "- item" as a list. The sender's own words are never split on a colon.
 */
function Body({ text }: { text: string }) {
    const out: React.ReactNode[] = []
    let message: string[] | null = null
    const row = (key: string, label: string, value: React.ReactNode) => (
        <div key={key} className="grid gap-x-4 sm:grid-cols-[180px_1fr]"><span className="text-ink-soft">{label}</span><div className="min-w-0 break-words">{value}</div></div>
    )
    const flush = (i: number) => {
        if (message) out.push(row(`m${i}`, 'Message', <p className="whitespace-pre-wrap">{message.join('\n').trim()}</p>))
        message = null
    }
    text.split('\n').forEach((line, i) => {
        const heading = line.startsWith('## ') ? line.slice(3) : /^(Files|Items with no file) \(.+\):$/.test(line) ? line.slice(0, -1) : null
        const ends = heading !== null || /^Consent box(es)?:/.test(line)
        if (message && !ends) { message.push(line); return }
        flush(i)
        if (heading !== null) { out.push(<h3 key={i} className="pt-4 font-medium">{heading}</h3>); return }
        if (line === 'Message:') { message = []; return }
        if (line.startsWith('- ')) { out.push(<p key={i} className="flex gap-2 text-[0.9375rem] sm:pl-[196px]"><span aria-hidden className="text-gold">–</span><span className="min-w-0 break-words">{line.slice(2)}</span></p>); return }
        // a label, or a prescreen question ending in "?"
        const m = /^([A-Z][A-Za-z ,()/'?-]{0,78}):\s(.+)$/.exec(line)
        if (m) { out.push(row(String(i), m[1], m[2])); return }
        if (line.trim()) out.push(<p key={i} className="whitespace-pre-wrap break-words">{line}</p>)
    })
    flush(-1)
    return <div className="space-y-2 px-5 py-4 leading-relaxed">{out}</div>
}

export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
    const me = await deskUser()
    const { id } = await params
    if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
    const e = await prisma.enquiry.findUnique({
        where: { id },
        include: {
            assignedTo: { select: { id: true, name: true } },
            files: { orderBy: { createdAt: 'asc' } },
            emails: { orderBy: { createdAt: 'asc' } },
            notes: { orderBy: { createdAt: 'asc' }, include: { author: { select: { name: true } } } },
            events: { orderBy: { createdAt: 'desc' }, include: { user: { select: { name: true } } } },
        },
    })
    if (!e || !canSee(me, e.department)) notFound()

    // who has read it: written once per person, for the firm's own record
    if (!e.events.some(x => x.userId === me.id && x.what === 'Opened')) {
        await prisma.enquiryEvent.create({ data: { enquiryId: e.id, userId: me.id, what: 'Opened' } })
    }
    const team = await prisma.user.findMany({
        where: { OR: [{ role: 'admin' }, { departments: { has: e.department } }] },
        select: { id: true, name: true }, orderBy: { name: 'asc' },
    })
    const live = e.files.filter(f => !f.keptAt && !f.deletedAt)
    const ref = refOf(e.number)
    const replySubject = encodeURIComponent(`Re: your enquiry (${ref})`)

    return (
        <div className="mx-auto max-w-6xl">
            <Link href="/admin" className="inline-flex min-h-11 items-center gap-2 text-ink-soft hover:text-ink">
                <ArrowLeft size={17} strokeWidth={1.75} aria-hidden />Inbox
            </Link>
            <h1 className="mt-2 text-[2rem] leading-tight font-medium break-words">{e.name}</h1>
            <p className="mt-1 text-ink-soft">
                <span className="tabular-nums">{ref}</span> · {e.kind} · {(await departmentNames()).get(e.department) ?? e.department} · Received {dateTime(e.createdAt)}
            </p>

            {/* on a phone the status, who handles it and Reply come straight after the heading; on a computer they sit on the right */}
            <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
                <div className="space-y-6 lg:sticky lg:top-8 lg:col-start-2 lg:row-start-1">
                    <section className={card} aria-labelledby="status">
                        <h2 id="status" className={cardHead}>Status</h2>
                        <div className="px-5 py-4">
                            <StatusControl id={e.id} status={e.status} />
                            <AssignSelect id={e.id} to={e.assignedTo?.id ?? ''} team={team} />
                        </div>
                    </section>

                    <section className={card} aria-labelledby="contact">
                        <h2 id="contact" className={cardHead}>Contact</h2>
                        <div className="space-y-3 px-5 py-4">
                            <a href={`mailto:${e.email}?subject=${replySubject}`} className="flex min-h-11 items-center justify-center gap-2 rounded-[2px] bg-brand font-medium text-white hover:bg-brand-hover">
                                <Mail size={17} strokeWidth={1.75} aria-hidden />Reply by email
                            </a>
                            <p className="break-all">{e.email}</p>
                            {e.phone && (
                                <a href={`tel:${e.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 underline decoration-gold underline-offset-4">
                                    <Phone size={15} strokeWidth={1.75} aria-hidden />{e.phone}
                                </a>
                            )}
                            <p className="text-sm text-ink-soft">Wrote in {LANG[e.locale] ?? e.locale}. Sent to: {e.mailbox}</p>
                        </div>
                    </section>
                </div>

                <div className="space-y-6 lg:col-start-1 lg:row-start-1">
                    <section className={card} aria-labelledby="sent">
                        <h2 id="sent" className={cardHead}>What they sent</h2>
                        <Body text={e.body} />
                    </section>

                    {e.files.length > 0 && (
                        <section className={card} aria-labelledby="docs">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-3">
                                <h2 id="docs" className="text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">Documents · {e.files.length}</h2>
                                {live.length > 0 && <KeepFiles id={e.id} />}
                            </div>
                            <ul className="divide-y divide-rule">
                                {e.files.map(f => (
                                    <li key={f.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3">
                                        <FileText size={18} strokeWidth={1.5} className="shrink-0 text-ink-soft" aria-hidden />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-medium">{f.name}</p>
                                            <p className="text-sm text-ink-soft">{f.item} · {fileSize(f.size)}</p>
                                        </div>
                                        <p className="text-sm text-ink-soft">
                                            {f.deletedAt ? `Deleted ${dateOnly(f.deletedAt)}` : f.keptAt ? 'Kept for the client file' : `Deleted ${dateOnly(f.deleteAt)} (${daysUntil(f.deleteAt)} d)`}
                                        </p>
                                        {!f.deletedAt && (
                                            <a href={`/admin/files/${f.id}`} className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-brand underline decoration-gold underline-offset-4">
                                                <Download size={15} strokeWidth={1.75} aria-hidden />Download
                                            </a>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    <section className={card} aria-labelledby="emails">
                        <h2 id="emails" className={cardHead}>Automatic emails</h2>
                        <ul className="divide-y divide-rule">
                            {e.emails.map(m => {
                                const [label, tone] = EMAIL_STATUS[m.status] ?? [m.status, 'bg-stone']
                                return (
                                    <li key={m.id} className="px-5 py-3.5">
                                        <details className="group">
                                            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1">
                                                <span className="font-medium">{EMAIL_KIND[m.kind] ?? m.kind}</span>
                                                <span className="min-w-0 break-all text-ink-soft">{m.to}{m.cc && <> · copy to {m.cc}</>}</span>
                                                <span className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}>{label}</span>
                                            </summary>
                                            <p className="mt-1 text-sm text-ink-soft">{m.detail}</p>
                                            <div className="mt-3 border-l-2 border-gold bg-tint px-4 py-3 text-sm">
                                                <p className="font-medium">{m.subject}</p>
                                                <p className="mt-2 whitespace-pre-wrap">{m.body}</p>
                                            </div>
                                        </details>
                                    </li>
                                )
                            })}
                        </ul>
                    </section>

                    <section className={card} aria-labelledby="notes">
                        <h2 id="notes" className={cardHead}>Team notes</h2>
                        <div className="px-5 py-4">
                            {e.notes.length === 0 && <p className="text-ink-soft">No notes yet. The sender never sees these.</p>}
                            <ul className="space-y-4">
                                {e.notes.map(n => (
                                    <li key={n.id}>
                                        <p className="text-sm text-ink-soft">{n.author?.name ?? 'Former member'} · {dateTime(n.createdAt)}</p>
                                        <p className="mt-1 whitespace-pre-wrap">{n.text}</p>
                                    </li>
                                ))}
                            </ul>
                            <NoteForm id={e.id} />
                        </div>
                    </section>

                    <section className={card} aria-labelledby="activity">
                        <h2 id="activity" className={cardHead}>Activity</h2>
                        <ol className="space-y-2.5 px-5 py-4 text-sm">
                            {e.events.map(x => (
                                <li key={x.id}>
                                    <span>{x.what}{x.user ? ` · ${x.user.name}` : ''}</span>
                                    <span className="block text-ink-soft">{dateTime(x.createdAt)}</span>
                                </li>
                            ))}
                        </ol>
                    </section>
                </div>
            </div>
        </div>
    )
}
