import type { LocaleKey } from '@/data/practices'

export type Draft = { to: string; subject: string; body: string }

/** An email draft in the visitor's own mail program; nothing is sent from here. */
export const mailto = ({ to, subject, body }: Draft) =>
    `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`

/** The last lines of every enquiry drafted as an email: what the forms ask people to confirm before Send. */
export const DRAFT_NOTICE: Record<LocaleKey, string> = {
    en: 'I am sending this so that Dej-Udom & Associates can check whether it can act for me and reply. I have read the privacy policy (dejudomlaw.com/en/privacy-policy). I understand this is not legal advice and that no lawyer–client relationship exists until I accept the firm’s written engagement terms.',
    th: 'ข้าพเจ้าส่งข้อมูลนี้เพื่อให้เดชอุดม แอนด์ แอสโซซิเอทส์ ตรวจสอบว่าสามารถรับดำเนินการให้ได้หรือไม่และติดต่อกลับ ข้าพเจ้าได้อ่านนโยบายความเป็นส่วนตัวแล้ว (dejudomlaw.com/th/privacy-policy) และเข้าใจว่านี่ไม่ใช่คำแนะนำทางกฎหมาย และยังไม่มีความสัมพันธ์ระหว่างทนายความกับลูกความจนกว่าข้าพเจ้าจะยอมรับเงื่อนไขการว่าจ้างเป็นลายลักษณ์อักษร',
    cn: '本人发送此信息，以便 Dej-Udom & Associates 确认能否为本人提供服务并回复。本人已阅读隐私政策（dejudomlaw.com/cn/privacy-policy），并理解此信息不构成法律意见；在本人接受事务所的书面委托条款之前，不存在律师—委托人关系。',
}

// ───────────────────────────────────────── long drafts on Windows

/** Windows drops a mailto link longer than about 2,000 characters without saying so; a Thai letter takes nine each. */
const MAILTO_LIMIT_WINDOWS = 1900

/** The whole body of the short draft that opens instead: the text is on the clipboard. */
const PASTE_HERE: Record<LocaleKey, string> = { en: '[Paste your text here]', th: '[วางข้อความที่นี่]', cn: '[请在此粘贴内容]' }

export async function copyText(text: string): Promise<boolean> {
    try { await navigator.clipboard.writeText(text); return true } catch { return false }
}

/**
 * The click on a draft link. Where the link is too long for Windows, the text is copied first and a short draft
 * opens with a line that says where to paste it; `done` hears whether the copy worked, so the page can say so.
 */
export function openDraft(e: { currentTarget: { href: string }; preventDefault(): void }, draft: Draft, text: string, lang: LocaleKey, done: (copied: boolean) => void) {
    if (!/Windows/.test(navigator.userAgent) || e.currentTarget.href.length <= MAILTO_LIMIT_WINDOWS) return
    e.preventDefault()
    copyText(text).then(ok => {
        done(ok)
        window.location.href = mailto({ ...draft, body: PASTE_HERE[lang] })
    })
}
