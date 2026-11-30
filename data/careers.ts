import { plain } from '@/lib/plain'
import { GROUP_TITLES, type PeopleGroup } from './people'
import type { LocaleKey } from './practices'

type L = Record<LocaleKey, string>

/** Departments of the firm, in the order the page shows them, and the photograph behind each (atmosphere only). */
export const CAREER_DEPARTMENTS = [
    { key: 'corporate',   image: '/images/v3/bangkok-spiral-wide.jpg',  focus: '30% 50%', close: false },
    { key: 'litigation',  image: '/images/v3/litigation-columns.jpg',   focus: '14% 40%', close: false },
    { key: 'immigration', image: '/images/v3/suvarnabhumi-hall.jpg',    focus: '50% 70%', close: false },
    { key: 'ip',          image: '/images/v3/brand-design.jpg',         focus: '40% 50%', close: false },
] as const satisfies { key: PeopleGroup; image: string; focus: string; /** crop in from the left edge */ close: boolean }[]

export type Department = (typeof CAREER_DEPARTMENTS)[number]['key']

/** Kinds of role an applicant can name. Listing a kind is not a statement that a vacancy is open. */
export const ROLES = ['lawyer', 'legal', 'intern', 'other'] as const
export type Role = (typeof ROLES)[number]

export type Vacancy = {
    /** short and stable, e.g. "ip-2027-01" */
    id: string
    title: L
    department: Department
    role: Role
    summary?: L
    /** last day to apply, YYYY-MM-DD (Bangkok); the row disappears the day after */
    closes?: string
}

/** Open positions. The firm supplies them; while the list is empty the page shows no vacancy section at all. */
export const VACANCIES: Vacancy[] = []

/** Positions still open today in Bangkok. */
export function openVacancies(now = new Date()) {
    const today = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' })
    return VACANCIES.filter(v => !v.closes || v.closes >= today)
}

/** A date as each language writes it (Buddhist era in Thai). */
export function vacancyDate(iso: string, locale: LocaleKey) {
    const tag = { en: 'en-GB', th: 'th-TH-u-ca-buddhist', cn: 'zh-CN' }[locale]
    return new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))
}

/* ── The email draft. The Chinese page drafts in English until the firm confirms that it takes applications in Chinese. ── */

export type DraftLang = 'en' | 'th'
export const DRAFT_LANG: Record<LocaleKey, DraftLang> = { en: 'en', th: 'th', cn: 'en' }

export type DraftFields = { department: Department | 'any' | ''; role: Role | ''; name: string; about: string; vacancy?: string }

/** A piece of the draft: text, or a blank that the form has not filled yet. */
export type Piece = { text: string; blank?: boolean; filled?: boolean; /** written letter by letter, so it is one piece however long it grows */ typed?: boolean }

type Words = {
    greeting: string
    roles: Record<Role, string>
    subjectRoles: Record<Role, string>
    any: string
    subjectAny: string
    blank: { role: string; department: string; name: string; about: string; subjectRole: string; subjectDepartment: string }
    attached: string
    close: string
}

const WORDS: Record<DraftLang, Words> = {
    en: {
        greeting: 'Dear Dej-Udom & Associates,',
        roles: { lawyer: 'as a lawyer', legal: 'as a legal officer or paralegal', intern: 'as an intern', other: 'for another kind of role' },
        subjectRoles: { lawyer: 'lawyer', legal: 'legal officer or paralegal', intern: 'intern', other: 'other role' },
        any: 'in any department',
        subjectAny: 'any department',
        blank: { role: 'as a …', department: 'in the … department', name: 'Your name', about: 'A few lines about you', subjectRole: 'kind of role', subjectDepartment: 'department' },
        attached: 'I attach my CV and a cover letter.',
        close: 'Yours faithfully,',
    },
    th: {
        greeting: 'เรียน บริษัท เดช⁠อุดม แอนด์ แอส⁠โซ⁠ซิ⁠เอ⁠ทส์ จำกัด',
        roles: { lawyer: 'งานในตำแหน่งทนายความ', legal: 'งานในตำแหน่งนิติกรหรือผู้ช่วยทนายความ', intern: 'เป็นนักศึกษาฝึกงาน', other: 'งานในตำแหน่งอื่น' },
        subjectRoles: { lawyer: 'ทนายความ', legal: 'นิติกรหรือผู้ช่วยทนายความ', intern: 'นักศึกษาฝึกงาน', other: 'ตำแหน่งอื่น' },
        any: 'โดยไม่จำกัดฝ่าย',
        subjectAny: 'ไม่จำกัดฝ่าย',
        blank: { role: 'งานในตำแหน่ง …', department: 'ฝ่าย …', name: 'ชื่อและนามสกุล', about: 'แนะนำตัวสั้น ๆ', subjectRole: 'ประเภทงาน', subjectDepartment: 'ฝ่าย' },
        attached: 'พร้อมนี้ได้แนบประวัติย่อ (CV) และจดหมายสมัครงานมาด้วย',
        close: 'ขอแสดงความนับถือ',
    },
}

const deptTitle = (d: Department, lang: DraftLang) => GROUP_TITLES[d][lang]

/** The subject line and the paragraphs of the email, as pieces the page can show and join. */
export function draft(f: DraftFields, lang: DraftLang): { subject: Piece[]; body: Piece[][] } {
    const w = WORDS[lang]
    const val = (text: string, blank: string, typed = false): Piece => (text ? { text, filled: true, typed } : { text: blank, blank: true })
    const name = f.name.trim()
    const about = f.about.trim()
    const plainDept = f.department === 'any' ? w.subjectAny : f.department && (lang === 'en' ? deptTitle(f.department, 'en') : `ฝ่าย${deptTitle(f.department, 'th')}`)
    const dept = f.department === 'any'
        ? w.any
        : f.department && (lang === 'en' ? `in the ${deptTitle(f.department, 'en')} department` : `ฝ่าย${deptTitle(f.department, 'th')}`)

    const subject: Piece[] = [
        { text: lang === 'en' ? 'Application: ' : 'สมัครงาน: ' },
        ...(f.vacancy
            ? [{ text: f.vacancy, filled: true }]
            : [val(f.role && w.subjectRoles[f.role], w.blank.subjectRole), { text: lang === 'en' ? ', ' : ' ' }, val(plainDept, w.blank.subjectDepartment)]),
        { text: ' (' }, val(name, w.blank.name, true), { text: ')' },
    ]
    const body: Piece[][] = [
        [{ text: w.greeting }],
        [
            { text: lang === 'en' ? 'I would like to apply ' : 'ข้าพเจ้ามีความประสงค์จะสมัคร' },
            val(f.role && w.roles[f.role], w.blank.role),
            { text: ' ' },
            val(dept, w.blank.department),
            { text: lang === 'en' ? '.' : '' },
        ],
        [val(about, w.blank.about, true)],
        [{ text: w.attached }],
        [{ text: `${w.close}\n` }, val(name, w.blank.name, true)],
    ]
    return { subject, body }
}

/** as plain text: the characters that keep the firm's name on one line on screen stay behind */
const join = (pieces: Piece[]) => plain(pieces.map(p => p.text).join(''))

/** The draft as plain text; an unfilled "about" paragraph is left out. */
export function draftText(f: DraftFields, lang: DraftLang) {
    const d = draft(f, lang)
    return {
        subject: join(d.subject),
        body: d.body.filter(p => !(p.length === 1 && p[0].blank)).map(join).join('\n\n'),
    }
}

/** A line for readers whose page language is not the draft's language. */
export const DRAFT_NOTE: L = { en: '', th: '', cn: '邮件草稿为英文，请用英文填写。' }
