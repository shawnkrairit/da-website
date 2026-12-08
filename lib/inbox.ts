import { randomUUID } from 'node:crypto'
import { CONTACT } from '@/data/contact'
import type { LocaleKey } from '@/data/practices'
import { departmentOf, refOf, teamFor } from './desk'
import { routingNow } from './routing'
import { KEEP_DAYS, fileSize } from './documents'
import type { EnquiryRecord } from './enquiries'
import { sendMail } from './mail'
import prisma from './prisma'
import { deleteFile, putFile, storageReady } from './storage'

const FIRM = { en: 'Dej-Udom & Associates', th: 'เดชอุดม แอนด์ แอสโซซิเอทส์', cn: 'Dej-Udom & Associates' } satisfies Record<LocaleKey, string>
const deskUrl = () => (process.env.DESK_URL ?? process.env.BETTER_AUTH_URL ?? '').replace(/\/$/, '')
const dateIn = (d: Date, locale: LocaleKey) =>
    new Intl.DateTimeFormat(locale === 'th' ? 'th-TH' : locale === 'cn' ? 'zh-CN' : 'en-GB', { timeZone: 'Asia/Bangkok', dateStyle: 'long' }).format(d)

/**
 * The email that tells the sender their enquiry arrived: their language, the reference, and no advice in it.
 * Shawn Krairit decided on 7 December 2026 that every sender gets it.
 */
function acknowledgement(locale: LocaleKey, name: string, ref: string, team: string, files: number) {
    if (locale === 'th') return {
        subject: `เราได้รับข้อความของท่านแล้ว (${ref})`,
        text: [
            `เรียน คุณ${name}`, '',
            `ขอบคุณที่ติดต่อ${FIRM.th} ข้อความของท่านถึง${team}แล้ว และทีมจะติดต่อท่านกลับ`, '',
            `เลขอ้างอิงของท่านคือ ${ref} โปรดระบุเลขนี้เมื่อติดต่อเราเกี่ยวกับเรื่องนี้`,
            ...(files ? [`เราได้รับเอกสาร ${files} ไฟล์ หากท่านไม่ได้เป็นลูกความของสำนักงาน เอกสารจะถูกลบภายใน ${KEEP_DAYS} วัน`] : []), '',
            'การส่งข้อความถึงเรายังไม่ถือว่าท่านเป็นลูกความของสำนักงาน และอีเมลฉบับนี้ไม่ใช่คำแนะนำทางกฎหมาย', '',
            FIRM.th, CONTACT.phoneDisplay.th,
        ].join('\n'),
    }
    if (locale === 'cn') return {
        subject: `我们已收到您的咨询（${ref}）`,
        text: [
            `${name}，您好：`, '',
            `感谢您联系 ${FIRM.cn}。您的咨询已转至${team}，我们会与您联系。`, '',
            `您的参考编号为 ${ref}，日后就此事联系我们时请注明。`,
            ...(files ? [`我们已收到 ${files} 个文件。如您未成为本所客户，文件将在 ${KEEP_DAYS} 天内删除。`] : []), '',
            '发送咨询并不代表您已成为本所客户，本邮件亦不构成法律意见。', '',
            FIRM.cn, CONTACT.phoneDisplay.cn,
        ].join('\n'),
    }
    return {
        subject: `We have received your enquiry (${ref})`,
        text: [
            `Dear ${name},`, '',
            `Thank you for contacting ${FIRM.en}. Your enquiry has reached ${team}, who will be in touch with you.`, '',
            `Your reference is ${ref}. Please quote it if you write to us about this.`,
            ...(files ? [`We have received ${files} file${files === 1 ? '' : 's'}. Unless you become our client, they are deleted within ${KEEP_DAYS} days.`] : []), '',
            'Sending an enquiry does not make you our client, and this email is not legal advice.', '',
            FIRM.en, CONTACT.phoneDisplay.en,
        ].join('\n'),
    }
}

/**
 * Saves an enquiry in the back office, then sends its automatic emails and records each one.
 * It is saved first, so nothing is lost when an email fails. Files go to private storage, never into an email.
 */
export async function storeEnquiry(r: EnquiryRecord) {
    const files = r.files ?? []
    if (files.length && !storageReady()) throw new Error('no private storage for files')
    const locale: LocaleKey = r.locale ?? 'en'
    const deleteAt = new Date(Date.now() + KEEP_DAYS * 86400000)

    // where it goes: the department the admin chose for this part of the website, and that department's addresses
    const { departments, routes, settings } = await routingNow()
    const key = routes.get(r.route) ?? departmentOf(r.to)
    const dept = departments.find(d => d.key === key) ?? departments.find(d => d.key === 'general') ?? departments[0]
    const to = dept?.sendTo.length ? dept.sendTo : [r.to]
    const cc = dept?.copyTo ?? []

    const e = await prisma.enquiry.create({
        data: {
            source: r.source, kind: r.kind, department: dept?.key ?? departmentOf(r.to), mailbox: to.join(', '),
            name: r.name, email: r.replyTo, phone: r.phone, locale, subject: r.subject, body: r.lines.join('\n'),
            events: { create: { what: 'Received from the website' } },
        },
    })

    const kept: { id: string; key: string }[] = []
    try {
        for (const f of files) {
            const id = randomUUID()
            const key = `${e.id}/${id}`
            await putFile(key, f.data)
            kept.push({ id, key })
            await prisma.enquiryFile.create({ data: { id, enquiryId: e.id, item: f.item, name: f.name, type: f.type, size: f.data.byteLength, storageKey: key, deleteAt } })
        }
    } catch (err) {
        // half an enquiry is worse than none: the sender is told it did not arrive, and can send it again
        await Promise.all(kept.map(k => deleteFile(k.key).catch(() => {})))
        await prisma.enquiry.delete({ where: { id: e.id } })
        throw err
    }

    const ref = refOf(e.number)
    const link = deskUrl() ? `${deskUrl()}/admin/enquiries/${e.id}` : ''
    const mails: { kind: string; to: string[]; cc?: string[]; replyTo: string; subject: string; text: string }[] = [
        {
            kind: 'department', to, cc, replyTo: r.replyTo,
            subject: `[${ref}] ${r.subject}`,
            text: [
                ...r.lines, '',
                ...(files.length ? [`The ${files.length} file${files.length === 1 ? ' is' : 's are'} in the back office, not attached (${fileSize(files.reduce((n, f) => n + f.data.byteLength, 0))}). Deleted on ${dateIn(deleteAt, 'en')} unless kept for a client file.`] : []),
                ...(link ? [`Open it in the back office: ${link}`] : []),
                `Replying to this email writes to ${r.replyTo}.`,
            ].join('\n'),
        },
        // the note to the sender, unless the admin turned it off on "Who gets emails"
        ...(settings.acknowledgement ? [{ kind: 'acknowledgement', to: [r.replyTo], replyTo: to[0], ...acknowledgement(locale, r.name, ref, teamFor(dept?.senderName[locale], locale), files.length) }] : []),
    ]
    for (const m of mails) {
        const res = await sendMail({ ...m, from: settings.fromAddress || undefined }).catch((): Awaited<ReturnType<typeof sendMail>> => ({ status: 'failed', detail: 'The email service did not answer' }))
        await prisma.emailLog.create({ data: { enquiryId: e.id, kind: m.kind, to: m.to.join(', '), cc: m.cc?.length ? m.cc.join(', ') : null, subject: m.subject, body: m.text, status: res.status, detail: res.detail } })
    }
    return e
}
