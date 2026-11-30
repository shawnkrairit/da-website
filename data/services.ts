import { PRACTICES, type LocaleKey } from './practices'
import detailEn from './generated/practice-detail.json'
import detailTh from './generated/practice-detail.th.json'
import detailCn from './generated/practice-detail.cn.json'

/**
 * One record per service page. Titles and one-line descriptions come from
 * data/practices.ts (all three languages); the long-form overview, service list
 * and FAQs come from the firm's approved homepage panels, written in English
 * and translated into Thai and Chinese (same structure in all three files).
 */

type Localised = Record<LocaleKey, string>

type Detail = {
    title: string
    overview: string
    services: { name: string; detail: string }[]
    faqs: { q: string; a: string }[]
    sections?: { title: string; paragraphs: string[]; handles: string }[]
}

export type GroupKey = 'grow' | 'people' | 'protect' | 'resolve'

export type Service = {
    key: string
    slug: string
    group: GroupKey
    image: string
    /** index into DEPARTMENTS[locale] for the enquiry form */
    department: number
    title: Localised
    summary: Localised
    detail: Record<LocaleKey, Detail>
}

export const GROUPS: { key: GroupKey; title: Localised; summary: Localised }[] = [
    {
        key: 'grow',
        title: {
            en: 'Starting and growing a business',
            th: 'การจัดตั้งและขยายธุรกิจ',
            cn: '设立与发展业务',
        },
        summary: {
            en: 'Company set-up, investment incentives, property and financial regulation.',
            th: 'การจัดตั้งบริษัท สิทธิประโยชน์การลงทุน อสังหาริมทรัพย์ และกฎระเบียบทางการเงิน',
            cn: '公司设立、投资优惠、房地产及金融监管。',
        },
    },
    {
        key: 'people',
        title: {
            en: 'Bringing people to Thailand',
            th: 'การนำบุคลากรมาทำงานในประเทศไทย',
            cn: '人员赴泰',
        },
        summary: {
            en: 'Visas, work permits and the employment relationship.',
            th: 'วีซ่า ใบอนุญาตทำงาน และความสัมพันธ์การจ้างงาน',
            cn: '签证、工作许可及雇佣关系。',
        },
    },
    {
        key: 'protect',
        title: {
            en: 'Protecting what you own',
            th: 'การคุ้มครองสิทธิของคุณ',
            cn: '保护您的权益',
        },
        summary: {
            en: 'Trademarks, patents, copyright and personal data.',
            th: 'เครื่องหมายการค้า สิทธิบัตร ลิขสิทธิ์ และข้อมูลส่วนบุคคล',
            cn: '商标、专利、版权及个人数据。',
        },
    },
    {
        key: 'resolve',
        title: {
            en: 'Tax, disputes and documents',
            th: 'ภาษี ข้อพิพาท และเอกสาร',
            cn: '税务、争议与文书',
        },
        summary: {
            en: 'Tax planning and disputes, litigation and arbitration, notarial certification.',
            th: 'การวางแผนภาษีและข้อพิพาท การดำเนินคดีและอนุญาโตตุลาการ การรับรองเอกสาร',
            cn: '税务筹划与争议、诉讼与仲裁、文件公证认证。',
        },
    },
]

const META: Record<string, { slug: string; group: GroupKey; image: string; department: number }> = {
    corporate:   { slug: 'corporate-and-mergers',      group: 'grow',    image: 'contract',        department: 2 },
    boi:         { slug: 'boi-investment-promotion',   group: 'grow',    image: 'factory',         department: 9 },
    realestate:  { slug: 'real-estate-and-property',   group: 'grow',    image: 'office-corridor', department: 7 },
    banking:     { slug: 'banking-and-finance',        group: 'grow',    image: 'towers',          department: 8 },
    immigration: { slug: 'immigration-and-work-permits', group: 'people', image: 'airport',        department: 1 },
    employment:  { slug: 'employment-and-labour',      group: 'people',  image: 'workshop',        department: 4 },
    ip:          { slug: 'intellectual-property',      group: 'protect', image: 'signing',         department: 0 },
    pdpa:        { slug: 'data-privacy-and-pdpa',      group: 'protect', image: 'laptop-notes',    department: 5 },
    tax:         { slug: 'taxation',                   group: 'resolve', image: 'tax-forms',       department: 6 },
    litigation:  { slug: 'litigation-and-arbitration', group: 'resolve', image: 'archive',         department: 3 },
    notarial:    { slug: 'notarial-services',          group: 'resolve', image: 'law-library',     department: 10 },
}

const NOTARIAL = {
    title: { en: 'Notarial Services', th: 'บริการรับรองเอกสาร', cn: '公证认证服务' },
    summary: {
        en: 'Certification of copies, signatures, powers of attorney and sworn statements for use in Thailand and abroad.',
        th: 'การรับรองสำเนาเอกสาร ลายมือชื่อ หนังสือมอบอำนาจ และคำให้การ เพื่อใช้ในประเทศไทยและต่างประเทศ',
        cn: '为在泰国及海外使用的文件副本、签名、授权书及宣誓声明提供认证。',
    },
}

const details: Record<LocaleKey, Record<string, Detail>> = {
    en: detailEn as Record<string, Detail>,
    th: detailTh as Record<string, Detail>,
    cn: detailCn as Record<string, Detail>,
}

export const SERVICES: Service[] = [...PRACTICES.map(p => ({
    key: p.key,
    title: { en: p.content.en.title, th: p.content.th.title, cn: p.content.cn.title },
    summary: { en: p.content.en.description, th: p.content.th.description, cn: p.content.cn.description },
})), { key: 'notarial', ...NOTARIAL }].map(s => ({
    ...s,
    ...META[s.key],
    detail: { en: details.en[s.key], th: details.th[s.key], cn: details.cn[s.key] },
}))

export function serviceBySlug(slug: string) {
    return SERVICES.find(s => s.slug === slug)
}

export function servicesInGroup(group: GroupKey) {
    return SERVICES.filter(s => s.group === group)
}

export function asLocale(raw: string): LocaleKey {
    return raw === 'th' || raw === 'cn' ? raw : 'en'
}

/** The needs a visitor can pick in the homepage finder, in plain words. */
export const NEEDS: { service: string; label: Localised }[] = [
    { service: 'corporate',   label: { en: 'Setting up a company', th: 'จัดตั้งบริษัท', cn: '设立公司' } },
    { service: 'immigration', label: { en: 'A visa or work permit', th: 'วีซ่าหรือใบอนุญาตทำงาน', cn: '签证或工作许可' } },
    { service: 'ip',          label: { en: 'Registering a trademark', th: 'จดทะเบียนเครื่องหมายการค้า', cn: '注册商标' } },
    { service: 'boi',         label: { en: 'BOI tax incentives', th: 'สิทธิประโยชน์ทางภาษีจาก BOI', cn: 'BOI 税收优惠' } },
    { service: 'litigation',  label: { en: 'A dispute or lawsuit', th: 'ข้อพิพาทหรือคดีความ', cn: '纠纷或诉讼' } },
    { service: 'employment',  label: { en: 'Hiring or letting staff go', th: 'การจ้างหรือเลิกจ้างพนักงาน', cn: '员工聘用或解雇' } },
]
