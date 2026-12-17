import { Arrival, Arrivals } from '@/components/desk/DeskMotion'
import { AcknowledgementSwitch, DepartmentCard, FromAddress, RouteSelect, TestEmail } from '@/components/desk/SettingsEditors'
import { dateTime } from '@/lib/desk'
import { deskUser } from '@/lib/desk-session'
import { KEEP_DAYS } from '@/lib/documents'
import prisma from '@/lib/prisma'
import { SOURCES, routing } from '@/lib/routing'
import { storageKind } from '@/lib/storage'
import { mailReady, mailService } from '@/lib/mail'

export const metadata = { title: 'Who gets emails' }

const FORMS = [
    { form: 'Contact form', note: 'By the service the visitor chose' },
    { form: 'Prescreen', note: 'The short questionnaires' },
    { form: 'Documents', note: 'Documents sent from a checklist page' },
] as const

const card = 'border border-rule bg-paper'
const badge = (on: boolean) => `rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${on ? 'bg-[#e6f0ea] text-brand' : 'bg-stone text-ink-soft'}`

export default async function EmailsPage() {
    const me = await deskUser()
    const admin = me.role === 'admin'
    const [{ departments, routes, settings }, changes] = await Promise.all([
        routing(),
        prisma.contentChange.findMany({ where: { kind: 'settings' }, orderBy: { createdAt: 'desc' }, take: 15 }),
    ])
    const deptOf = (source: string) => departments.find(d => d.key === routes.get(source)) ?? departments.find(d => d.key === 'general')
    const short = { 'Contact form': 'Contact form', Prescreen: 'Prescreen', Documents: 'Documents' } as const
    const sending = mailReady()
    const saving = process.env.ENQUIRY_STORE === 'on'
    const list = departments.map(d => ({ key: d.key, name: d.name, senderName: d.senderName, sendTo: d.sendTo, copyTo: d.copyTo }))

    return (
        <div className="mx-auto max-w-6xl">
            <h1 className="text-[2rem] leading-tight font-medium">Who gets emails</h1>
            <p className="mt-1 max-w-3xl text-ink-soft">
                Every enquiry is saved in the Inbox first, then emailed to its department.
                {admin ? ' Change an address or a route here: it applies to the next enquiry, and the change is recorded at the bottom of this page.' : ' Only an admin can change this page.'}
            </p>

            <dl className="mt-6 grid gap-px border border-rule bg-rule sm:grid-cols-3">
                {[
                    ['Saving enquiries here', saving ? 'On' : 'Off', saving],
                    ['Sending emails', sending ? `On (${mailService()})` : 'Not connected yet', sending],
                    ['Private storage for documents', ({ bucket: 'On (private bucket)', folder: 'On (this computer)', none: 'Not connected yet' } as const)[storageKind() ?? 'none'], storageKind() !== null],
                ].map(([k, v, ok]) => (
                    <div key={String(k)} className="bg-paper px-5 py-4">
                        <dt className="text-sm text-ink-soft">{k}</dt>
                        <dd className="mt-1 flex items-center gap-2 font-medium"><span className={`size-2 rounded-full ${ok ? 'bg-[#2f7d4f]' : 'bg-gold'}`} aria-hidden />{v}</dd>
                    </div>
                ))}
            </dl>

            <h2 className="mt-12 text-xl font-medium">Departments</h2>
            <p className="mt-1 text-ink-soft">Each department has its own Inbox, and the addresses its enquiries are emailed to.</p>
            <Arrivals ids={list.map(d => d.key)}>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map(d => (
                    <DepartmentCard key={`${d.key}-${d.sendTo.join()}-${d.copyTo.join()}-${d.name}`} dept={d} admin={admin}
                        sources={SOURCES.filter(s => deptOf(s.key)?.key === d.key).map(s => `${short[s.form]}: ${s.name}`)} />
                ))}
                <DepartmentCard dept={null} admin={admin} sources={[]} />
            </div>
            </Arrivals>

            <h2 className="mt-12 text-xl font-medium">From the website to each department</h2>
            <p className="mt-1 text-ink-soft">{admin ? 'Choose a department and it is saved at once.' : 'Which department each part of the website sends to.'}</p>
            <div className="mt-4 space-y-6">
                {FORMS.map(f => (
                    <section key={f.form} className={card} aria-label={f.form}>
                        <div className="border-b border-rule px-5 py-3.5">
                            <h3 className="text-sm font-medium uppercase tracking-[0.08em] text-ink-soft">{f.form}</h3>
                            <p className="text-sm text-ink-soft">{f.note}</p>
                        </div>
                        <ul className="divide-y divide-rule">
                            {SOURCES.filter(s => s.form === f.form).map(s => {
                                const d = deptOf(s.key)
                                return (
                                    <li key={s.key} className="grid gap-x-6 gap-y-2 px-5 py-3 sm:grid-cols-[1fr_300px_1fr] sm:items-center">
                                        <p className="font-medium">{s.name}</p>
                                        {admin
                                            ? <RouteSelect source={s.key} label={`${f.form}, ${s.name}`} value={d?.key ?? 'general'} departments={departments.map(x => ({ key: x.key, name: x.name }))} />
                                            : <p>{d?.name}</p>}
                                        <p className="text-sm break-all text-ink-soft">{d?.sendTo.join(', ')}{d && d.copyTo.length > 0 && <> · copy {d.copyTo.join(', ')}</>}</p>
                                    </li>
                                )
                            })}
                        </ul>
                    </section>
                ))}
            </div>

            <h2 className="mt-12 text-xl font-medium">Automatic emails</h2>
            <ul className={`mt-4 divide-y divide-rule ${card}`}>
                <li className="grid gap-x-6 gap-y-2 px-5 py-4 sm:grid-cols-[220px_1fr_auto] sm:items-center">
                    <div><p className="font-medium">The department</p><p className="text-sm text-ink-soft">Every new enquiry</p></div>
                    <p className="text-sm">Everything the sender wrote, with a link to it here, to the addresses above. Documents stay here, never attached.</p>
                    <span className={`justify-self-start ${badge(true)}`}>On</span>
                </li>
                <li className="grid gap-x-6 gap-y-2 px-5 py-4 sm:grid-cols-[220px_1fr_auto] sm:items-center">
                    <div><p className="font-medium">The sender</p><p className="text-sm text-ink-soft">Every new enquiry</p></div>
                    <p className="text-sm">In their language: it arrived, their DA- reference number, and that this is not legal advice yet. Replies go to the department&apos;s first address.</p>
                    {admin ? <AcknowledgementSwitch on={settings.acknowledgement} /> : <span className={`justify-self-start ${badge(settings.acknowledgement)}`}>{settings.acknowledgement ? 'On' : 'Off'}</span>}
                </li>
                {[
                    ['The head of department', 'Still New after one working day', 'A reminder with the names waiting, and a link to each.'],
                    ['The person handling it', `${KEEP_DAYS - 3} days after documents arrive`, 'The documents are deleted in 3 days unless kept for a client file.'],
                    ['Shawn Krairit', 'Monday morning', 'Last week in numbers: enquiries by department, and how long first replies took.'],
                ].map(([who, when, what]) => (
                    <li key={who} className="grid gap-x-6 gap-y-1 px-5 py-4 sm:grid-cols-[220px_1fr_auto] sm:items-center">
                        <div><p className="font-medium">{who}</p><p className="text-sm text-ink-soft">{when}</p></div>
                        <p className="text-sm">{what}</p>
                        <span className={`justify-self-start ${badge(false)}`}>Planned</span>
                    </li>
                ))}
            </ul>

            <div className={`mt-4 px-5 py-4 ${card}`}>
                <p className="font-medium">Emails come from</p>
                <p className="mb-3 text-sm text-ink-soft">An address on dejudom.com, such as website@dejudom.com, shown with the firm&apos;s name. It needs no mailbox of its own: replies go to the sender or to the department, never to it.</p>
                {admin ? <FromAddress value={settings.fromAddress} /> : <p>{settings.fromAddress || 'Not set yet'}</p>}
                {admin && sending && (
                    <div className="mt-4 border-t border-rule pt-4">
                        <p className="mb-3 text-sm text-ink-soft">Check that emails go out: one email to your own address, recorded below.</p>
                        <TestEmail to={me.email} />
                    </div>
                )}
            </div>
            <p className="mt-4 text-sm text-ink-soft">The addresses printed on the public website (the Contact page and the service pages) are not changed here.</p>

            {changes.length > 0 && (
                <section aria-label="Changes">
                    <h2 className="mt-12 text-xl font-medium">Changes</h2>
                    <Arrivals ids={changes.map(c => c.id)}>
                    <ul className={`mt-4 divide-y divide-rule text-sm ${card}`}>
                        {changes.map(c => (
                            <Arrival key={c.id} id={c.id} className="grid gap-x-6 gap-y-0.5 px-5 py-3 sm:grid-cols-[1fr_auto]">
                                <p>{c.what}</p><p className="text-ink-soft">{c.userName}, {dateTime(c.createdAt)}</p>
                            </Arrival>
                        ))}
                    </ul>
                    </Arrivals>
                </section>
            )}
        </div>
    )
}
