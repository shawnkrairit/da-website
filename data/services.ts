import { PRACTICES, type LocaleKey } from './practices'
import detailEn from './generated/practice-detail.json'
import detailTh from './generated/practice-detail.th.json'
import detailCn from './generated/practice-detail.cn.json'

/**
 * One record per service page. Titles and one-line descriptions come from
 * data/practices.ts (all three languages); the long-form overview, service list
 * and FAQs come from the old homepage panels, corrected in the November 2026 fact
 * and conduct audits. The statements of law in them still need a legal check.
 * Same structure in all three files. Call these services, never practice areas,
 * and never count them.
 */

type Localised = Record<LocaleKey, string>

type Detail = {
    title: string
    /** the firm's own sentences first; a line break folds the text after it (the law) behind "Read more", a blank line only starts a new paragraph */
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
    /** object-position of the header photo's crop, when the centre is not the subject */
    focus?: string
    /** a very wide photo: the crop uses its height, so the browser needs a larger file than the box suggests */
    panorama?: boolean
    /** at most ten words, for lists */
    line: Localised
    /** index into DEPARTMENTS[locale] for the enquiry form */
    department: number
    title: Localised
    /** the title in the pieces a display heading may break between, never inside (see `TITLE_PIECES`) */
    pieces: Record<LocaleKey, string[]>
    summary: Localised
    detail: Record<LocaleKey, Detail>
}

/** `image` is shared by the homepage tile and the services page (view-transition name: `group-${key}`). */
export const GROUPS: { key: GroupKey; image: string; title: Localised; summary: Localised }[] = [
    {
        key: 'grow',
        image: '/images/v3/finance-towers.jpg',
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
        image: '/images/v3/suvarnabhumi-concourse.jpg',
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
        image: '/images/v3/brand-design.jpg',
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
        image: '/images/v3/litigation-columns.jpg',
        title: {
            en: 'Tax, disputes and documents',
            th: 'ภาษี ข้อพิพาท และเอกสาร',
            cn: '税务、争议与文书',
        },
        summary: {
            en: 'Tax planning and disputes, litigation and arbitration, notarial certification.',
            th: 'การวางแผนภาษีและข้อพิพาท การดำเนินคดีและอนุญาโตตุลาการ การรับรองเอกสาร',
            cn: '税务筹划与争议、诉讼与仲裁、文件认证。',
        },
    },
]

const META: Record<string, { slug: string; group: GroupKey; image: string; focus?: string; panorama?: boolean; department: number }> = {
    corporate:   { slug: 'corporate-and-mergers',      group: 'grow',    image: 'v3/bangkok-spiral-wide', department: 2 },
    boi:         { slug: 'boi-investment-promotion',   group: 'grow',    image: 'v3/chao-phraya-dusk-wide', department: 9 },
    realestate:  { slug: 'real-estate-and-property',   group: 'grow',    image: 'v3/condo', department: 7 },
    banking:     { slug: 'banking-and-finance',        group: 'grow',    image: 'v3/finance-towers',          department: 8 },
    immigration: { slug: 'immigration-and-work-permits', group: 'people', image: 'v3/suvarnabhumi-hall', panorama: true, department: 1 },
    employment:  { slug: 'employment-and-labour',      group: 'people',  image: 'v3/bangkok-station-stairs', department: 4 },
    ip:          { slug: 'intellectual-property',      group: 'protect', image: 'v3/brand-design',         department: 0 },
    pdpa:        { slug: 'data-privacy-and-pdpa',      group: 'protect', image: 'v3/architecture-columns', department: 5 },
    tax:         { slug: 'taxation',                   group: 'resolve', image: 'v3/calculator-tax',       department: 6 },
    litigation:  { slug: 'litigation-and-arbitration', group: 'resolve', image: 'v3/litigation-columns', focus: '0% 50%', department: 3 },
    notarial:    { slug: 'notarial-services',          group: 'resolve', image: 'v3/stamp-seal',     department: 10 },
}

/** The short line under each service in lists (ten words at most); the full summary leads the service page. */
const LINES: Record<string, Localised> = {
    corporate: {
        en: 'Market entry, company formation, licences, M&A, joint ventures and governance.',
        th: 'เข้าสู่ตลาด จัดตั้งบริษัท ใบอนุญาต ควบรวมกิจการ ร่วมทุน และกำกับดูแลกิจการ',
        cn: '市场准入、公司设立、外商经营许可、并购、合资及公司治理。',
    },
    boi: {
        en: 'BOI applications, post-promotion compliance, OSSC, EEC incentives and audit defence.',
        th: 'การขอรับการส่งเสริม BOI การปฏิบัติตามเงื่อนไข OSSC สิทธิประโยชน์ EEC และการตรวจสอบ',
        cn: 'BOI申请、获批后合规、OSSC、EEC优惠及审查应对。',
    },
    realestate: {
        en: 'Condominiums, leaseholds, due diligence, commercial property and construction.',
        th: 'คอนโดมิเนียม สิทธิการเช่า การตรวจสอบสถานะ อสังหาริมทรัพย์เชิงพาณิชย์ และงานก่อสร้าง',
        cn: '公寓、租赁权、尽职调查、商业地产及建筑。',
    },
    banking: {
        en: 'Loan and security documents, debt enforcement and financial regulation.',
        th: 'เอกสารสินเชื่อและหลักประกัน การบังคับชำระหนี้ และกฎระเบียบทางการเงิน',
        cn: '贷款与担保文件、债权执行及金融监管。',
    },
    immigration: {
        en: 'Visas, work permits, LTR, OSSC, 90-day reporting and re-entry permits.',
        th: 'วีซ่า ใบอนุญาตทำงาน LTR OSSC รายงานตัว 90 วัน และใบอนุญาตกลับเข้าราชอาณาจักร',
        cn: '签证、工作许可、LTR、OSSC、90天报到及再入境许可。',
    },
    employment: {
        en: 'Contracts, termination, Labour Court, non-compete and workforce restructuring.',
        th: 'สัญญาจ้าง การเลิกจ้าง คดีแรงงาน ข้อตกลงห้ามประกอบกิจการแข่งขัน และการปรับโครงสร้างบุคลากร',
        cn: '劳动合同、解雇、劳动诉讼、竞业限制及人员重组。',
    },
    ip: {
        en: 'Trademarks, patents, copyright and trade secrets: registration, enforcement, licensing.',
        th: 'จดทะเบียน บังคับสิทธิ และอนุญาตใช้สิทธิ: เครื่องหมายการค้า สิทธิบัตร ลิขสิทธิ์ ความลับทางการค้า',
        cn: '商标、专利、版权及商业秘密的注册、维权与许可。',
    },
    pdpa: {
        en: 'Compliance programmes, DPO advice, breach response and cross-border transfers.',
        th: 'การปฏิบัติตาม PDPA คำปรึกษาเรื่อง DPO การรับมือข้อมูลรั่วไหล และการโอนข้อมูลข้ามพรมแดน',
        cn: 'PDPA合规、DPO咨询、泄露应对及跨境数据传输。',
    },
    tax: {
        en: 'Tax planning, transfer pricing, treaties, disputes, VAT and expatriate tax.',
        th: 'การวางแผนภาษี ราคาโอน อนุสัญญาภาษีซ้อน ข้อพิพาททางภาษี ภาษีมูลค่าเพิ่ม และภาษีของชาวต่างชาติ',
        cn: '税务筹划、转让定价、税收协定、争议、增值税及外籍人员税务。',
    },
    litigation: {
        en: 'Litigation in Thai courts, domestic and international arbitration, and mediation.',
        th: 'คดีพาณิชย์ในศาลไทย อนุญาโตตุลาการในประเทศและระหว่างประเทศ และการไกล่เกลี่ย',
        cn: '泰国法院诉讼、国内外仲裁及调解。',
    },
    notarial: {
        en: 'Certified copies, signatures, powers of attorney and sworn statements.',
        th: 'การรับรองสำเนา ลายมือชื่อ หนังสือมอบอำนาจ และบันทึกถ้อยคำภายใต้คำสาบาน',
        cn: '文件副本、签名、授权委托书及宣誓声明认证。',
    },
}

const NOTARIAL = {
    title: { en: 'Notarial services', th: 'บริการรับรองเอกสาร', cn: '律师文件认证服务' },
    summary: {
        en: 'Certification of copies, signatures, powers of attorney and sworn statements for use in Thailand and abroad.',
        th: 'การรับรองสำเนาเอกสาร ลายมือชื่อ หนังสือมอบอำนาจ และบันทึกถ้อยคำภายใต้คำสาบาน เพื่อใช้ในประเทศไทยและต่างประเทศ',
        cn: '为在泰国及海外使用的文件副本、签名、授权委托书及宣誓声明提供认证。',
    },
}

/**
 * Thai and Chinese put no spaces between words, so a large heading would break inside a compound. These are
 * the same titles cut where a line may end; the plain titles stay the ones for menus, search and metadata.
 */
const TITLE_PIECES: Record<string, { th: string[]; cn: string[] }> = {
    immigration: { th: ['วีซ่า', 'และใบอนุญาตทำงาน'], cn: ['移民与', '工作许可'] },
    ip:          { th: ['ทรัพย์สินทางปัญญา'], cn: ['知识产权'] },
    corporate:   { th: ['กฎหมายบริษัท', 'และการควบรวมกิจการ'], cn: ['公司', '及并购'] },
    litigation:  { th: ['คดีความ', 'และการระงับข้อพิพาท'], cn: ['诉讼、', '调解与', '替代争议解决'] },
    employment:  { th: ['กฎหมายแรงงาน', 'และการจ้างงาน'], cn: ['劳动与', '雇佣法'] },
    pdpa:        { th: ['การคุ้มครอง', 'ข้อมูลส่วนบุคคล', 'และ\u00a0PDPA'], cn: ['数据隐私', '与PDPA'] },
    tax:         { th: ['กฎหมายภาษี'], cn: ['税务'] },
    realestate:  { th: ['กฎหมาย', 'อสังหาริมทรัพย์'], cn: ['房地产'] },
    banking:     { th: ['กฎหมายธนาคาร', 'และการเงิน'], cn: ['银行与', '金融'] },
    boi:         { th: ['BOI\u00a0และ', 'การส่งเสริมการลงทุน'], cn: ['BOI与', '投资促进'] },
    notarial:    { th: ['บริการ', 'รับรองเอกสาร'], cn: ['律师文件', '认证服务'] },
}

/** An English title breaks at its spaces, but never after an ampersand. */
const englishPieces = (title: string) => title.replace(/& /g, '&\u00a0').split(' ')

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
    line: LINES[s.key],
    pieces: { en: englishPieces(s.title.en), ...TITLE_PIECES[s.key] },
    detail: { en: details.en[s.key], th: details.th[s.key], cn: details.cn[s.key] },
}))

/** An article that answers a FAQ better than a short list would: service key and FAQ position -> page. */
export const FAQ_LINKS: Record<string, Record<number, string>> = {}

export function serviceBySlug(slug: string) {
    return SERVICES.find(s => s.slug === slug)
}

export function servicesInGroup(group: GroupKey) {
    return SERVICES.filter(s => s.group === group)
}

export { asLocale } from '@/lib/locale'
