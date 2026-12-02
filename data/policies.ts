import raw from './generated/policies.json'
import type { LocaleKey } from './practices'

/** One piece of a section, in the order the firm published it. A labelled list keeps its label beside it. */
export type PolicyBlock = { p?: string; label?: string; ul?: string[] }

export type Policy = {
    title: string
    owner: string
    updated: string
    description: string
    sections: { heading: string; blocks: PolicyBlock[] }[]
    contactLabels: { email: string; phone: string }
}

export type PolicySlug = 'privacy-policy' | 'terms-of-use'

type Section = Policy['sections'][number]

/**
 * Changes the firm has approved since the April 2026 text, applied on top of it so the generated text stays as published.
 * Approved by Shawn Krairit, 2 December 2026 (draft and notes: docs/internal/privacy-uploads-draft.md):
 * - a new section 7 on documents sent from the checklist pages (/prepare/*), with the 30-day deletion (lib/documents.ts);
 * - sections 7 to 10 become 8 to 11;
 * - section 2 names the document forms, and section 8 lists file storage and email providers;
 * - the date becomes December 2026.
 */
const UPLOADS: Record<LocaleKey, Section> = {
    en: {
        heading: '7. Documents sent from our checklist pages',
        blocks: [
            { p: 'You may send us documents from a checklist page on this website, together with your name, contact details and enquiry. We use them, on the basis of your consent, to check whether we can act for you and to reply to you.' },
            { p: 'They may contain sensitive personal data, such as health information or a police record. We ask for your explicit consent before you send them.' },
            { p: 'The documents go only to the department that handles your enquiry and are kept in storage with restricted access. If you become our client, they become part of your client file. If you do not, we delete them within 30 days of receiving them.' },
            { p: 'You may withdraw your consent at any time by email to dej-udom@dejudom.com.' },
        ],
    },
    th: {
        heading: '7. เอกสารที่ส่งผ่านหน้ารายการเอกสาร',
        blocks: [
            { p: 'ท่านสามารถส่งเอกสารถึงเราจากหน้ารายการเอกสารบนเว็บไซต์นี้ พร้อมชื่อ ข้อมูลติดต่อ และเรื่องที่ต้องการสอบถาม เราใช้เอกสารดังกล่าวโดยอาศัยความยินยอมของท่าน เพื่อตรวจสอบว่าสามารถรับดำเนินการให้ท่านได้หรือไม่ และเพื่อติดต่อกลับ' },
            { p: 'เอกสารอาจมีข้อมูลส่วนบุคคลที่มีความอ่อนไหว เช่น ข้อมูลสุขภาพหรือประวัติอาชญากรรม เราจึงขอความยินยอมโดยชัดแจ้งจากท่านก่อนส่ง' },
            { p: 'เอกสารจะส่งถึงเฉพาะฝ่ายที่ดูแลเรื่องของท่าน และจัดเก็บไว้ในพื้นที่ที่จำกัดการเข้าถึง หากท่านเป็นลูกความของเรา เอกสารจะเป็นส่วนหนึ่งของแฟ้มลูกความ หากไม่ได้เป็นลูกความ เราจะลบเอกสารภายใน 30 วันนับแต่วันที่ได้รับ' },
            { p: 'ท่านถอนความยินยอมได้ทุกเมื่อทางอีเมล dej-udom@dejudom.com' },
        ],
    },
    cn: {
        heading: '7. 通过文件清单页面发送的文件',
        blocks: [
            { p: '您可以在本网站的文件清单页面向我们发送文件，并附上您的姓名、联系方式及咨询内容。我们基于您的同意使用这些文件，以确认能否为您提供服务并回复您。' },
            { p: '文件中可能包含敏感个人数据，例如健康信息或犯罪记录，因此我们会在您发送前征得您的明确同意。' },
            { p: '文件仅发送至负责您事务的部门，并保存在访问受限的存储空间中。如您成为本所客户，文件将纳入您的客户档案；如您未成为本所客户，我们将在收到文件后30天内将其删除。' },
            { p: '您可随时发送电子邮件至 dej-udom@dejudom.com 撤回同意。' },
        ],
    },
}
/** section 2: the forms through which information is given */
const FORMS: Record<LocaleKey, [string, string]> = {
    en: ['through our contact and careers forms', 'through our contact, careers and document forms'],
    th: ['ผ่านแบบฟอร์มติดต่อและแบบฟอร์มสมัครงานของเรา', 'ผ่านแบบฟอร์มติดต่อ แบบฟอร์มสมัครงาน และแบบฟอร์มส่งเอกสารของเรา'],
    cn: ['您通过我们的联系及招聘表单直接提供的信息', '您通过我们的联系、招聘及文件提交表单直接提供的信息'],
}
/** section 8: who else handles the documents */
const PROVIDERS: Record<LocaleKey, string> = {
    en: 'File storage and email providers – to receive and hold documents you send us',
    th: 'ผู้ให้บริการจัดเก็บไฟล์และอีเมล – เพื่อรับและจัดเก็บเอกสารที่ท่านส่งถึงเรา',
    cn: '文件存储及电子邮件服务商 — 用于接收和保存您发送给我们的文件',
}
const UPDATED: Record<LocaleKey, string> = { en: 'Last updated: December 2026', th: 'ปรับปรุงล่าสุด: ธันวาคม 2569', cn: '最后更新：2026年12月' }

/** The change must land where it was written for; if the published text moves, the build fails rather than guessing. */
function must<T>(v: T | undefined | false, what: string): T {
    if (!v) throw new Error(`privacy policy: ${what} not found in the published text`)
    return v
}

function withUploads(p: Policy, locale: LocaleKey): Policy {
    const [from, to] = FORMS[locale]
    const sections = p.sections.map((s, i) => {
        if (i === 1) {
            must(s.blocks.some(b => b.ul?.some(x => x.includes(from))), 'section 2 forms')
            return { ...s, blocks: s.blocks.map(b => (b.ul ? { ...b, ul: b.ul.map(x => x.replace(from, to)) } : b)) }
        }
        if (i >= 6) {
            const renumbered = s.heading.replace(/^(\d+)\./, (_, n) => `${Number(n) + 1}.`)
            if (i === 7) {
                const list = must(s.blocks.findIndex(b => b.ul) + 1, 'section 8 list') - 1
                return { ...s, heading: renumbered, blocks: s.blocks.map((b, k) => (k === list ? { ...b, ul: [...b.ul!, PROVIDERS[locale]] } : b)) }
            }
            return { ...s, heading: renumbered }
        }
        return s
    })
    must(/^6\./.test(p.sections[5]?.heading ?? '') && /^7\./.test(p.sections[6]?.heading ?? ''), 'sections 6 and 7')
    return { ...p, updated: UPDATED[locale], sections: [...sections.slice(0, 6), UPLOADS[locale], ...sections.slice(6)] }
}

const privacy = raw['privacy-policy'] as Record<LocaleKey, Policy>

/**
 * The firm's two published policies (dejudomlaw.com, April 2026), word for word, in three languages, with the
 * changes approved since (above). Generated from the live pages: do not edit the JSON by hand, and do not rewrite
 * the firm's legal text without the firm's approval. Only the contact block at the end is ours: its values come from data/contact.ts.
 */
export const POLICIES: Record<PolicySlug, Record<LocaleKey, Policy>> = {
    'privacy-policy': { en: withUploads(privacy.en, 'en'), th: withUploads(privacy.th, 'th'), cn: withUploads(privacy.cn, 'cn') },
    'terms-of-use': raw['terms-of-use'],
}

/** One line at the top that says where the text comes from. For the preview only: set to false at launch. */
export const SHOW_SOURCE_NOTE = true
