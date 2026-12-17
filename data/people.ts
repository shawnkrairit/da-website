import type { LocaleKey } from './practices'

type L = Record<LocaleKey, string>
export type PeopleGroup = 'executive' | 'corporate' | 'litigation' | 'ip' | 'immigration'

/**
 * The people the firm names on its own website and letterhead, in the firm's order of rank (30 November 2026): the
 * executive office; then in each department the senior partners, the senior associates and the associates. Partners
 * follow the letterhead; everyone else is alphabetical within a rank.
 * Photos: none for now, so the page uses no portraits except the founder's.
 * Head the page "People", never "Lawyers": not everyone listed is a lawyer, so a rank never says "lawyer" either.
 */
export type Rank =
    | 'partner' | 'plain-partner' | 'senior-consultant' | 'consultant' | 'senior' | 'associate'
    | 'patent-associate' | 'trademark-associate' | 'senior-paralegal' | 'paralegal'

/**
 * The title a rank gives. The live website leaves the junior ones in English on its Thai pages too, and the Chinese
 * pages do the same. 'partner' is Senior Partner and 'senior' Senior Associate: the keys the firm's records were saved
 * with (30 November 2026). Partner, Senior Consultant, Consultant, Patent Associate, Trademark Associate, Senior
 * Paralegal and Paralegal were added for the back office on 17 December 2026 (Shawn Krairit); the Thai and Chinese
 * for Partner and the two Consultant titles wait for the firm's sign-off.
 */
export const RANK_TITLES: Record<Rank, L> = {
    partner:               { en: 'Senior Partner', th: 'หุ้นส่วนอาวุโส', cn: '高级合伙人' },
    'plain-partner':       { en: 'Partner', th: 'หุ้นส่วน', cn: '合伙人' },
    'senior-consultant':   { en: 'Senior Consultant', th: 'ที่ปรึกษาอาวุโส', cn: '高级顾问' },
    consultant:            { en: 'Consultant', th: 'ที่ปรึกษา', cn: '顾问' },
    senior:                { en: 'Senior Associate', th: 'Senior Associate', cn: 'Senior Associate' },
    associate:             { en: 'Associate', th: 'Associate', cn: 'Associate' },
    'patent-associate':    { en: 'Patent Associate', th: 'Patent Associate', cn: 'Patent Associate' },
    'trademark-associate': { en: 'Trademark Associate', th: 'Trademark Associate', cn: 'Trademark Associate' },
    'senior-paralegal':    { en: 'Senior Paralegal', th: 'Senior Paralegal', cn: 'Senior Paralegal' },
    paralegal:             { en: 'Paralegal', th: 'Paralegal', cn: 'Paralegal' },
}
/** The same over a list of people. */
export const RANK_PLURALS: Record<Rank, L> = {
    partner:               { en: 'Senior Partners', th: 'หุ้นส่วนอาวุโส', cn: '高级合伙人' },
    'plain-partner':       { en: 'Partners', th: 'หุ้นส่วน', cn: '合伙人' },
    'senior-consultant':   { en: 'Senior Consultants', th: 'ที่ปรึกษาอาวุโส', cn: '高级顾问' },
    consultant:            { en: 'Consultants', th: 'ที่ปรึกษา', cn: '顾问' },
    senior:                { en: 'Senior Associates', th: 'Senior Associate', cn: 'Senior Associate' },
    associate:             { en: 'Associates', th: 'Associate', cn: 'Associate' },
    'patent-associate':    { en: 'Patent Associates', th: 'Patent Associate', cn: 'Patent Associate' },
    'trademark-associate': { en: 'Trademark Associates', th: 'Trademark Associate', cn: 'Trademark Associate' },
    'senior-paralegal':    { en: 'Senior Paralegals', th: 'Senior Paralegal', cn: 'Senior Paralegal' },
    paralegal:             { en: 'Paralegals', th: 'Paralegal', cn: 'Paralegal' },
}
export const rankLabel = (r: Rank, n: number, locale: LocaleKey) => (n > 1 ? RANK_PLURALS : RANK_TITLES)[r][locale]
/** Highest first: the order of the back office's list, and of a department's headings on the People page. */
export const RANKS: Rank[] = ['partner', 'plain-partner', 'senior-consultant', 'consultant', 'senior', 'associate', 'patent-associate', 'trademark-associate', 'senior-paralegal', 'paralegal']

/** `title` for the executive office, `rank` in a department; `head` what the person heads (HEADS), which may be in another department than their own */
export type Person = { slug: string; group: PeopleGroup; rank?: Rank; name: string; nameTh?: string; nameCn?: string; title?: L; href?: string; head?: HeadKey }

export const PEOPLE: Person[] = [
    { slug: 'dej-udom-krairit', group: 'executive', name: 'Prof. Dej-Udom Krairit', nameTh: 'ศาสตราจารย์พิเศษเดชอุดม ไกรฤทธิ์', nameCn: 'Dej-Udom Krairit 教授', title: { en: 'Founder and CEO', th: 'ผู้ก่อตั้งและประธานเจ้าหน้าที่บริหาร', cn: '创始人兼首席执行官' }, href: '/about/founder' },
    { slug: 'worawut-krairit', group: 'executive', name: 'Worawut Krairit', nameTh: 'วรวุฒิ ไกรฤทธิ์', title: { en: 'Senior Partner and Executive Director', th: 'หุ้นส่วนอาวุโส และผู้อำนวยการบริหาร', cn: '高级合伙人兼执行董事' } },
    { slug: 'nipa-pakdeechanuan', group: 'executive', name: 'Nipa Pakdeechanuan', nameTh: 'นิภา ภักดีฉนวน', title: { en: 'Senior Partner and Executive Director', th: 'หุ้นส่วนอาวุโส และผู้อำนวยการบริหาร', cn: '高级合伙人兼执行董事' } },
    { slug: 'shawn-krairit', group: 'executive', name: 'Shawn Krairit', nameTh: 'ฌร ไกรฤทธิ์', title: { en: 'Executive Director', th: 'ผู้อำนวยการบริหาร', cn: '执行董事' } },
    { slug: 'benjawan-rasdusade', group: 'corporate', rank: 'partner', name: 'Benjawan Rasdusade' },
    { slug: 'maneenuch-chansiricharoengul', group: 'corporate', rank: 'senior', name: 'Maneenuch Chansiricharoengul' },
    { slug: 'orapin-piriyapanyaporn', group: 'corporate', rank: 'senior', name: 'Orapin Piriyapanyaporn' },
    // Arpamon Sueaim and Phongpat Laogotee: added from the firm's own website, as Associate (its English title; its Thai pages say นิติกร) (Shawn Krairit, 13 December 2026)
    { slug: 'arpamon-sueaim', group: 'corporate', rank: 'associate', name: 'Arpamon Sueaim' },
    { slug: 'phongpat-laogotee', group: 'corporate', rank: 'associate', name: 'Phongpat Laogotee' },
    { slug: 'rachod-chankaew', group: 'corporate', rank: 'associate', name: 'Rachod Chankaew' },
    { slug: 'wanchai-kijchanpaiboon', group: 'litigation', rank: 'partner', name: 'Wanchai Kijchanpaiboon', nameTh: 'วันชัย กิจชาญไพบูลย์' },
    { slug: 'kittitad-rattanakuha', group: 'litigation', rank: 'partner', name: 'Kittitad Rattanakuha', nameTh: 'กิตติทัต รัตนคูหะ' },
    { slug: 'montri-pumingsri', group: 'litigation', rank: 'senior', name: 'Montri Pumingsri' },
    { slug: 'chanon-koaykul', group: 'litigation', rank: 'associate', name: 'Chanon Koaykul' },
    { slug: 'kamol-kongpientam', group: 'litigation', rank: 'associate', name: 'Kamol Kongpientam' },
    { slug: 'nattapas-kempusit', group: 'litigation', rank: 'associate', name: 'Nattapas Kempusit' },
    { slug: 'titinun-pholnangen', group: 'litigation', rank: 'associate', name: 'Titinun Pholnangen' },
    { slug: 'narut-siriphattrasophon', group: 'immigration', rank: 'senior', name: 'Narut Siriphattrasophon' },
    { slug: 'suwanan-chongcharoen', group: 'immigration', rank: 'senior', name: 'Suwanan Chongcharoen' },
    { slug: 'jirarat-jundee', group: 'ip', rank: 'senior', name: 'Jirarat Jundee' },
    { slug: 'khunlarpus-srisombulananont', group: 'ip', rank: 'senior', name: 'Khunlarpus Srisombulananont', head: 'trademarks' },
    { slug: 'saranarat-wisesla', group: 'ip', rank: 'senior', name: 'Saranarat Wisesla', head: 'patents' },
    // Hataichanok Porramasetanatikul (IP, Associate): off the website for now (Shawn Krairit, 13 December 2026); her profile stays in profiles.json
    // Kasamarat Sapsomboon: added from the firm's own website ("Intellectual Property Associate") (Shawn Krairit, 13 December 2026)
    { slug: 'kasamarat-sapsomboon', group: 'ip', rank: 'associate', name: 'Kasamarat Sapsomboon' },
    { slug: 'orawan-samuseneeto', group: 'ip', rank: 'associate', name: 'Orawan Samuseneeto', head: 'overseas' },
]

/** The firm's five main departments, as the firm names them (30 November 2026). */
export const GROUP_TITLES: Record<PeopleGroup, L> = {
    executive:   { en: 'Executive Office', th: 'สำนักผู้บริหาร', cn: '管理层' },
    corporate:   { en: 'Corporate', th: 'กฎหมายบริษัท', cn: '公司业务' },
    litigation:  { en: 'Litigation', th: 'คดีความ', cn: '诉讼业务' },
    ip:          { en: 'Intellectual Property', th: 'ทรัพย์สินทางปัญญา', cn: '知识产权' },
    immigration: { en: 'Immigration', th: 'คนเข้าเมือง', cn: '移民业务' },
}

/** The service page that belongs to a department (keys of SERVICES). */
export const GROUP_SERVICE: Partial<Record<PeopleGroup, string>> = {
    corporate: 'corporate', litigation: 'litigation', ip: 'ip', immigration: 'immigration',
}

/** Department order on the People page. */
export const GROUP_ORDER: PeopleGroup[] = ['executive', 'corporate', 'litigation', 'immigration', 'ip']

/**
 * What a person can head: a whole department, or a section of one. Either way they are listed with their department's
 * heads. IP has three section heads (Shawn Krairit, 13 December 2026): trademarks, Khunlarpus Srisombulananont;
 * patents, Saranarat Wisesla (who moved from Corporate to IP on 2 December 2026); overseas, Orawan Samuseneeto.
 */
export const HEADS = {
    ip:         { group: 'ip', title: { en: 'Head of Intellectual Property', th: 'หัวหน้าฝ่ายทรัพย์สินทางปัญญา', cn: '知识产权部负责人' } },
    trademarks: { group: 'ip', title: { en: 'Head of Trademarks', th: 'หัวหน้าฝ่ายเครื่องหมายการค้า', cn: '商标部负责人' } },
    patents:    { group: 'ip', title: { en: 'Head of Patents', th: 'หัวหน้าฝ่ายสิทธิบัตร', cn: '专利部负责人' } },
    overseas:   { group: 'ip', title: { en: 'Head of Overseas', th: 'หัวหน้าฝ่ายต่างประเทศ', cn: '海外事务负责人' } },
} satisfies Record<string, { group: PeopleGroup; title: L }>
export type HeadKey = keyof typeof HEADS
export const HEAD_KEYS = Object.keys(HEADS) as HeadKey[]
export const HEAD_TITLES = Object.fromEntries(HEAD_KEYS.map(k => [k, HEADS[k].title])) as Record<HeadKey, L>
/** The department a person heads, or heads a section of. */
export const headGroup = (p: Person): PeopleGroup | undefined => (p.head ? HEADS[p.head]?.group : undefined)
const HEAD_LABELS: Record<LocaleKey, [string, string]> = {
    en: ['Head of department', 'Heads of department'], th: ['หัวหน้าฝ่าย', 'หัวหน้าฝ่าย'], cn: ['部门负责人', '部门负责人'],
}

/** The rungs a department is listed in, highest first: its heads, then the ranks. */
export type Tier = 'head' | Rank
export const TIERS: Tier[] = ['head', ...RANKS]
/** Where a person sits in a department's list: with its heads if they head it, otherwise by rank. */
export const tierOf = (p: Person, g: PeopleGroup): Tier | undefined => (headGroup(p) === g ? 'head' : p.rank)
export const tierLabel = (tier: Tier, n: number, locale: LocaleKey) => tier === 'head' ? HEAD_LABELS[locale][n > 1 ? 1 : 0] : rankLabel(tier, n, locale)
/** How large a rung's names are set on About and People: heads and partners at full size, then two steps down. */
const STEPS: Partial<Record<Rank, 'senior' | 'associate'>> = {
    'senior-consultant': 'senior', consultant: 'senior', senior: 'senior',
    associate: 'associate', 'patent-associate': 'associate', 'trademark-associate': 'associate', 'senior-paralegal': 'associate', paralegal: 'associate',
}
export const tierStep = (tier?: Tier) => (tier && tier !== 'head' ? STEPS[tier] : undefined)

/** A department's people: its heads first (by rank, then name), then everyone else in the firm's order. */
export const peopleIn = (g: PeopleGroup, list: Person[] = PEOPLE) => {
    const heads = list.filter(p => headGroup(p) === g).sort((a, b) => RANKS.indexOf(a.rank!) - RANKS.indexOf(b.rank!) || a.name.localeCompare(b.name))
    return [...heads, ...list.filter(p => p.group === g && headGroup(p) !== g)]
}
/** A person's title: the office held in the executive office, the rank in a department, and the department they head. */
export const shownTitle = (p: Person, locale: LocaleKey) => {
    const base = p.title?.[locale] ?? (p.rank && RANK_TITLES[p.rank][locale])
    const head = p.head && HEADS[p.head]?.title[locale]
    if (!head) return base
    if (!base) return head
    return locale === 'cn' ? `${base} 兼${head}` : locale === 'th' ? `${base} และ${head}` : `${base} and ${head}`
}
export const personName = (p: Person, locale: LocaleKey) => (locale === 'th' && p.nameTh) || (locale === 'cn' && p.nameCn) || p.name
