import { CONTACT } from './contact'
import type { LocaleKey } from './practices'

/**
 * Online prescreens: short structured questionnaires a prospective client completes
 * before a paid first step (assessment, clearance search, certification appointment).
 *
 * Rules these follow, on purpose:
 * - They gather facts and route the enquiry. They do not give legal advice, and only the
 *   LTR prescreen gives an indication, from criteria checked against the BOI's own text.
 * - Answered by tapping, one question at a time (Shawn Krairit, 14 December 2026). The only typed answer is the
 *   trademark itself. Elsewhere a category stands in for the visitor's own words (`later`): if the firm can act,
 *   it asks for the detail afterwards.
 * - No identity numbers, no uploads, no amounts beyond ranges. Documents are sent from a checklist
 *   page (/prepare/*), with their own consent (Shawn Krairit, 2 December 2026), or later through the firm.
 * - No sensitive personal data (PDPA section 26: criminal record, health, race, religion,
 *   biometrics). The forms hold no explicit consent for it, so it is never asked here, and every
 *   multi-line box says what to leave out. Health cover is asked by type only, never health itself.
 * - One fee story, told the same way everywhere: (1) the firm checks whether it can act and that
 *   there is no conflict; (2) if it can, it emails a written fee for the first step; (3) the client accepts
 *   the scope and fee in writing and pays before work starts; (4) the firm starts that first step and
 *   confirms the documents. Nothing here promises a reply to everyone, or says who does the work. The fee covers the first step only. No amounts, reply times or crediting are
 *   promised, and nothing is described by what it does not cost (Lawyers Council regulation, clause 17(1)).
 */

export type L = Record<LocaleKey, string>

export type Option = { value: string; label: L }

export type Answers = Record<string, string | string[]>

type Base = {
    id: string
    label: L
    help?: L
    optional?: boolean
    /** show only when this returns true for the answers so far */
    when?: (a: Answers) => boolean
    /** a category chosen in place of the visitor's own words: the form says once that the detail is asked later */
    later?: boolean
}

export type Question =
    | (Base & { kind: 'single'; options: Option[] })
    | (Base & { kind: 'multi'; options: Option[] })
    | (Base & { kind: 'text'; multiline?: boolean; max?: number })

export type Step = { id: string; title: L; questions: Question[]; when?: (a: Answers) => boolean }

/** One line of the result checklist. */
export type Check = { label: L; status: 'met' | 'check' | 'not' }

export type Outcome = {
    tone: 'likely' | 'review' | 'unlikely'
    title: L
    body: L
    /** e.g. the LTR categories the answers point to */
    points?: L[]
    /** the visitor's answers against the criteria, from the same answers evaluate() reads */
    checklist?: Check[]
}

export type Prescreen = {
    key: string
    slug: string
    /** service key in data/services.ts */
    service: string
    /** other service keys whose pages should offer this prescreen too */
    alsoFor?: string[]
    title: L
    /** a short name for cards, e.g. "LTR visa" */
    short: L
    intro: L
    /** for search results, where the intro runs past what Google shows (about 160 characters); otherwise the intro */
    description?: Partial<L>
    /** what the paid first step is called, shown in "What happens next" */
    firstStep: L
    steps: Step[]
    evaluate: (a: Answers) => Outcome
    /** verified facts shown beside the prescreen, each traceable to an official source */
    facts?: L[]
    /** where the facts come from, shown as a small note after them */
    source?: L
    /** the main criteria the questions check, by category */
    criteria?: { title: L; items: L[] }[]
    /** show the indication as soon as the questions are answered, before contact details */
    showsIndication?: boolean
    /** the mailbox for this form's email drafts and mail links, where it is not the firm's main one */
    email?: string
    /** one more sentence for the data box, where the answers concern other people */
    consentExtra?: L
    /** true when a company name is not relevant for these answers, so the contact step leaves it out */
    hideCompany?: (a: Answers) => boolean
}

const opt = (value: string, en: string, th: string, cn: string): Option => ({ value, label: { en, th, cn } })
const l = (en: string, th: string, cn: string): L => ({ en, th, cn })

/** Yes, no, not sure. A Thai answer repeats the verb of its question, so each question brings its own pair. */
const yesNoUnsure = (th: [string, string] = ['ใช่', 'ไม่ใช่'], cn: [string, string] = ['是', '否']) => [
    opt('yes', 'Yes', th[0], cn[0]),
    opt('no', 'No', th[1], cn[1]),
    opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
]

/** The last, optional question of every prescreen: tapped, not typed, so nothing confidential is written into it. */
const NOTES: Question = {
    id: 'notes', kind: 'multi', optional: true,
    label: l('Anything else we should know?', 'มีข้อมูลอื่นที่ต้องการแจ้งให้เราทราบหรือไม่', '还有其他需要我们了解的情况吗？'),
    help: l('Optional. Choose any that apply.', 'ไม่บังคับ เลือกได้มากกว่าหนึ่งข้อ', '选填，可多选。'),
    options: [
        opt('deadline', 'There is a date I need to meet', 'มีกำหนดเวลาที่ต้องดำเนินการให้ทัน', '我有需要赶上的期限'),
        opt('call', 'I would rather talk it through by phone', 'ต้องการพูดคุยทางโทรศัพท์มากกว่า', '我更希望通过电话沟通'),
        opt('others', 'Other people or companies are involved', 'มีบุคคลหรือบริษัทอื่นเกี่ยวข้องด้วย', '还涉及其他人或公司'),
        opt('another_firm', 'Another firm or agent has already started this', 'มีสำนักงานหรือตัวแทนอื่นเริ่มดำเนินการไปแล้ว', '已有其他律所或代理机构开始办理'),
    ],
}

/** Countries and regions, for questions that used to be typed. Short labels: they fit two columns on a phone. */
const PLACES = {
    cn: opt('cn', 'China', 'จีน', '中国'),
    hk: opt('hk', 'Hong Kong', 'ฮ่องกง', '香港'),
    sg: opt('sg', 'Singapore', 'สิงคโปร์', '新加坡'),
    jp: opt('jp', 'Japan', 'ญี่ปุ่น', '日本'),
    kr: opt('kr', 'South Korea', 'เกาหลีใต้', '韩国'),
    in: opt('in', 'India', 'อินเดีย', '印度'),
    us: opt('us', 'United States', 'สหรัฐอเมริกา', '美国'),
    uk: opt('uk', 'United Kingdom', 'สหราชอาณาจักร', '英国'),
    eu: opt('eu', 'Europe', 'ยุโรป', '欧洲'),
    au: opt('au', 'Australia or New Zealand', 'ออสเตรเลียหรือนิวซีแลนด์', '澳大利亚或新西兰'),
    asean: opt('asean', 'Elsewhere in ASEAN', 'ประเทศอื่นในอาเซียน', '东盟其他国家'),
    asia: opt('asia', 'Elsewhere in Asia', 'ประเทศอื่นในเอเชีย', '亚洲其他地区'),
    other: opt('other', 'Elsewhere', 'ประเทศอื่น', '其他地区'),
}

/** Info-gathering prescreens give no indication: this is what the visitor reads once the answers have reached the firm. */
const REVIEW: Outcome = {
    tone: 'review',
    title: l('Thank you. We have your answers', 'ขอบคุณ เราได้รับคำ⁠ตอบของคุณแล้ว', '感谢您的填写，我们已收到您的回答'),
    body: l(
        'We first check whether we can act. If we can, we email you a written fee for the first step. Work starts only after you accept the scope and fee in writing.',
        'เราจะตรวจสอบก่อนว่าสามารถรับดำเนิน⁠การได้หรือไม่ หากรับได้ เราจะส่งอีเมลแจ้งค่า⁠บริการสำหรับขั้นตอนแรกเป็นลายลักษณ์อักษร และจะเริ่มงานต่อเมื่อคุณตอบรับขอบเขตงานและค่า⁠บริการเป็นลายลักษณ์อักษรแล้วเท่านั้น',
        '我们会先确认能否承接您的事务；如能承接，我们通过电子邮件书面告知第一步的费用。仅在您书面接受工作范围和费用后，我们才会开始工作。',
    ),
}

// ─────────────────────────────────────────────────────────────── LTR visa
// Criteria: BOI Office Announcement ป.3/2568 (4 Feb 2025; applies to applications filed from that
// date), procedure ป.4/2568, visa terms in the Ministry of Interior announcement of 25 May 2565, and
// the BOI's evidence checklists "as of 06 Nov 2025". Read in Thai and tested by two refutation
// passes on 30 Nov 2026. The prescreen is deliberately conservative: LIKELY only when every answer
// clears, and anything the BOI decides case by case goes to REVIEW. Re-check this block whenever
// the BOI issues a new LTR announcement or checklist.

const INVEST_HELP = l(
    'Count only what is registered in your sole name today:\n– Thai government bonds with at least 5 years to maturity,\n– shares in a Thai company shown on its shareholder list, or\n– property (a title deed, or a registered lease with at least 10 years left).\nFor jointly owned assets, count only your share.',
    'นับเฉพาะที่จดทะเบียนในนามของคุณเพียงผู้เดียวในวันนี้:\n– พันธบัตรรัฐบาลไทยที่มีอายุคงเหลืออย่างน้อย 5 ปี\n– หุ้นในบริษัทไทยที่ปรากฏในบัญชีรายชื่อผู้ถือหุ้น หรือ\n– อสังหาริมทรัพย์ (โฉนด หรือสัญญาเช่าที่จดทะเบียนซึ่งเหลืออายุอย่างน้อย 10 ปี)\nหากถือกรรมสิทธิ์ร่วม ให้นับเฉพาะส่วนของคุณ',
    '仅计算目前登记在您个人名下的资产：\n– 剩余期限至少5年的泰国政府债券；\n– 在股东名册上登记的泰国公司股份；或\n– 房地产（地契，或剩余期限至少10年的已登记租约）。\n共有资产仅计算您的份额。',
)

const RANGE = (lowLabel: L) => [
    { value: 'lt40', label: lowLabel },
    opt('40to80', 'USD 40,000 to under 80,000', '40,000 ถึงต่ำกว่า 80,000 ดอลลาร์สหรัฐ', '4万美元以上、不满8万美元'),
    opt('ge80', 'USD 80,000 or more', '80,000 ดอลลาร์สหรัฐขึ้นไป', '8万美元及以上'),
    opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
]
const UNDER_40 = l('Under USD 40,000', 'ต่ำกว่า 40,000 ดอลลาร์สหรัฐ', '低于4万美元')

const CATEGORY: Record<string, L> = {
    wgc: l('Wealthy Global Citizen', 'ผู้มีความมั่งคั่งสูง (Wealthy Global Citizen)', '全球富裕公民（Wealthy Global Citizen）'),
    pensioner: l('Wealthy Pensioner', 'ผู้เกษียณอายุที่มีรายได้สูง (Wealthy Pensioner)', '富裕退休人士（Wealthy Pensioner）'),
    wft: l('Work-from-Thailand Professional', 'ผู้ทำงานจากประเทศไทย (Work-from-Thailand Professional)', '在泰远程工作专业人士（Work-from-Thailand Professional）'),
    hsp: l('Highly-Skilled Professional', 'ผู้มีทักษะสูง (Highly-Skilled Professional)', '高技能专业人士（Highly-Skilled Professional）'),
}

const NOTE = {
    keep: l('Every criterion must still be met for as long as you hold the visa, including at the five-year check.', 'คุณต้องยังคงมีคุณสมบัติครบทุกข้อตลอดอายุวีซ่า รวมถึงในการตรวจสอบเมื่อครบห้าปี', '在签证有效期内须始终满足各项条件，包括五年时的复核。'),
    income: l('We check your income against your filed tax returns, converted at the World Bank official exchange rate.', 'เราจะตรวจสอบรายได้ของคุณกับแบบแสดงรายการภาษีที่ยื่นไว้ โดยแปลงค่าตามอัตราแลกเปลี่ยนทางการของธนาคารโลก', '我们会根据您已提交的纳税申报表，按世界银行官方汇率核对您的收入。'),
    industry: l('The BOI decides whether your employer is in a targeted industry, and the job must not be one reserved for Thai nationals.', 'BOI เป็นผู้พิจารณาว่านายจ้างของคุณอยู่ในอุตสาหกรรมเป้าหมายหรือไม่ และงานดังกล่าวต้องไม่ใช่งานที่สงวนไว้สำหรับคนไทย', '雇主是否属于目标产业由 BOI 决定，且该工作不得属于保留给泰国国民的职业。'),
    wft: l('As a Work-from-Thailand Professional you cannot work for Thai employers or Thai clients.', 'ผู้ถือวีซ่าประเภทผู้ทำงานจากประเทศไทยไม่สามารถทำงานให้นายจ้างหรือลูกค้าในประเทศไทยได้', '在泰远程工作专业人士不得为泰国雇主或泰国客户工作。'),
    health: l('You need one accepted form of health cover. Insurance or social security can be arranged before endorsement; the deposit route needs 12 months of history before you apply.', 'คุณต้องมีความคุ้มครองด้านสุขภาพแบบใดแบบหนึ่งที่ยอมรับ ประกันหรือประกันสังคมจัดหาได้ก่อนได้รับการรับรองคุณสมบัติ ส่วนการใช้เงินฝากต้องถือครองมาแล้ว 12 เดือนก่อนยื่นคำขอ', '您需要一种认可的医疗保障。保险或社会保险可在获得认可前办理；存款方式则须在申请前已持有满12个月。'),
    // the firm's standing rule: state the operative position only, never the wider 2025 list
    family: l('A spouse and children under 20, up to four people in all, can be included. Who can come with you is confirmed in the eligibility assessment. Each dependant needs their own health cover and government visa fee.', 'ผู้ติดตามได้แก่คู่สมรสและบุตรอายุต่ำกว่า 20 ปี รวมไม่เกินสี่คน ผู้ที่ติดตามคุณได้จะยืนยันในขั้นตอนการประเมินคุณสมบัติ ผู้ติดตามแต่ละคนต้องมีความคุ้มครองด้านสุขภาพและชำระค่าธรรมเนียมวีซ่าของรัฐของตนเอง', '可随行的家属为配偶及未满20岁的子女，合计不超过四人。哪些家属可以随行，在资格评估中确认。每位随行人员均需各自的医疗保障，并缴纳政府签证费。'),
    history: l('Matters such as past criminal or immigration history are discussed with the firm directly, not in this form.', 'เรื่องต่าง ๆ เช่น ประวัติทางอาญาหรือประวัติการเข้าเมืองในอดีต ให้หารือกับสำนักงานโดยตรง ไม่ต้องระบุในแบบนี้', '过往的刑事或移民记录等事项，请与本所直接沟通，无需在此填写。'),
    investNow: l('You can apply only once the investment is complete and registered in your name.', 'คุณยื่นคำขอได้เมื่อการ⁠ลงทุนเสร็จสมบูรณ์และจดทะเบียนในนามของคุณแล้วเท่านั้น', '投资完成并登记在您名下后方可申请。'),
    contract: l('You need a signed employment or service contract before you can apply.', 'คุณต้องมีสัญญาจ้างหรือสัญญาบริการที่ลงนามแล้วก่อนยื่นคำขอ', '申请前须持有已签署的雇佣或服务合同。'),
    retired: l('Pensioners must be retired on the date of the application; salary, fees and self-employment income do not count.', 'ผู้เกษียณอายุต้องมีสถานะเกษียณ ณ วันที่ยื่นคำขอ และไม่นับเงินเดือน ค่าตอบแทน หรือรายได้จากการประกอบอาชีพอิสระ', '退休人士须在申请日已退休；工资、酬金及自雇收入不计入。'),
    gains: l('Capital gains and retirement-account withdrawals are assessed case by case.', 'กำไรจากการขายทรัพย์สินและการถอนเงินจากบัญชีเกษียณจะพิจารณาเป็นรายกรณี', '资本利得及退休账户提款将逐案评估。'),
    assets: l('Assets held mainly in private companies, trusts or holding companies need a closer look.', 'ทรัพย์สินที่ถือผ่านบริษัทเอกชน ทรัสต์ หรือบริษัทโฮลดิ้งเป็นหลัก ต้องพิจารณาเพิ่มเติม', '主要通过私人公司、信托或控股公司持有的资产，需要进一步审查。'),
    recentShares: l('Shares bought on the Thai stock exchange count only after one year.', 'หุ้นที่ซื้อในตลาดหลักทรัพย์แห่งประเทศไทยจะนับได้เมื่อถือครองครบหนึ่งปี', '在泰国证券交易所购买的股票须持有满一年方可计入。'),
    engagement: l('Contract work, and employment through a staffing or employer-of-record company, need a closer look.', 'การรับจ้างอิสระ และการจ้างผ่านบริษัทจัดหางานหรือบริษัท employer-of-record ต้องพิจารณาเพิ่มเติม', '独立承揽、自由职业，以及通过人力派遣或名义雇主（EOR）公司受雇的情况，需要进一步审查。'),
    permission: l('The Board of Investment (BOI) requires a signed letter from your employer permitting you to work remotely from Thailand.', 'สำนักงานคณะกรรมการส่งเสริมการ⁠ลงทุน (BOI) กำหนดให้มีหนังสืออนุญาตที่ลงนามโดยนายจ้าง ให้คุณทำงานทางไกลจากประเทศไทย', '泰国投资促进委员会（BOI）要求提供雇主签署的允许您在泰国远程工作的信函。'),
    foreignHsp: l('A foreign employer without a Thai entity may not be able to provide the Thai company documents the BOI asks for. This needs a closer look.', 'นายจ้างต่างประเทศที่ไม่มีนิติบุคคลในไทยอาจไม่สามารถจัดหาเอกสารบริษัทไทยที่ BOI ขอได้ ต้องพิจารณาเพิ่มเติม', '没有泰国实体的外国雇主可能无法提供 BOI 要求的泰国公司文件，需要进一步审查。'),
    area: l('Qualifying through an area of expertise outside the targeted industries is decided case by case.', 'การขอโดยอาศัยความเชี่ยวชาญนอกอุตสาหกรรมเป้าหมายจะพิจารณาเป็นรายกรณี', '以目标产业以外的专长领域申请，将逐案审批。'),
    expertise: l('Qualifying through expertise rather than a degree depends on the evidence.', 'การขอโดยอาศัยความเชี่ยวชาญแทนวุฒิการศึกษา ขึ้นอยู่กับหลักฐาน', '以专业经验而非学位申请，取决于证明材料。'),
    retiredExpert: l('Retired science and technology professionals may use their income in the two years before retirement.', 'ผู้⁠เชี่ยว⁠ชาญด้านวิทยาศาสตร์และเทคโนโลยีที่เกษียณแล้ว อาจใช้รายได้ในช่วงสองปีก่อนเกษียณได้', '已退休的科技专业人士可使用退休前两年的收入。'),
    returns: l('With fewer than two filed tax returns, how your income can be shown needs a closer look.', 'หากยื่นแบบแสดงรายการภาษีไม่ถึงสองปี ต้องพิจารณาเพิ่มเติมว่าจะแสดงรายได้ของคุณได้อย่างไร', '如已提交的纳税申报表不足两份，如何证明您的收入需要进一步审查。'),
}

/** what the category test looks at, in the words of the result */
const TESTED = (cat: string): L =>
    cat === 'pensioner' ? l('financial and retirement criteria', 'เกณฑ์ด้านการเงินและการเกษียณ', '财务和退休条件')
        : cat === 'wgc' ? l('financial criteria', 'เกณฑ์ด้านการเงิน', '财务条件')
            : l('financial and employment criteria', 'เกณฑ์ด้านการเงินและการทำงาน', '财务和就业条件')

const LTR_OUT = {
    likely: (cat: string, points: L[]): Outcome => ({
        tone: 'likely',
        title: l('You appear to meet the main criteria', 'เบื้องต้นคุณน่าจะมีคุณสมบัติตามเกณฑ์หลัก', '您似乎符合主要条件'),
        body: l(
            `Your answers appear to match the published ${TESTED(cat).en} for the ${CATEGORY[cat].en} category under Board of Investment (BOI) Announcement Por. 3/2568. This is not legal advice and does not predict the result: the BOI and the immigration authorities decide every application. Health cover and immigration checks also apply, and your evidence is checked before anything is filed.`,
            `จากคำ⁠ตอบของคุณ เบื้องต้นน่าจะมีคุณสมบัติตาม${TESTED(cat).th}ที่ประกาศไว้สำหรับประเภท${CATEGORY[cat].th} ตามประกาศสำนักงานคณะกรรมการส่งเสริมการ⁠ลงทุน (BOI) ที่ ป. 3/2568 ผลประเมินนี้ไม่ใช่คำแนะนำทางกฎหมายและมิได้คาดการณ์ผลการพิจารณา โดย BOI และหน่วยงานตรวจคนเข้าเมืองเป็นผู้พิจารณาคำขอทุกกรณี ทั้งนี้ ยังต้องเป็นไปตามเงื่อนไขด้านความคุ้มครองสุขภาพและการตรวจสอบประวัติการเข้าเมือง และต้องตรวจสอบหลักฐานของคุณก่อนยื่นคำขอ`,
            `根据您的回答，您似乎与泰国投资促进委员会（BOI）公告 Por. 3/2568 中${CATEGORY[cat].cn}类别公布的${TESTED(cat).cn}相符。本结果不构成法律意见，也不预示申请结果：每项申请均由 BOI 及移民主管机关决定。另须满足医疗保障及移民审查要求，并须在提交任何申请前核查您的证明材料。`,
        ),
        points,
    }),
    review: (points: L[]): Outcome => ({
        tone: 'review',
        title: l('Your answers need a closer look', 'คำ⁠ตอบของคุณต้องพิจารณาเพิ่มเติม', '您的回答需要进一步审查'),
        body: l(
            'We cannot say from these answers alone which category fits, if any.',
            'จากคำ⁠ตอบเหล่านี้เพียงอย่างเดียว ยังไม่อาจบอกได้ว่าตรงกับประเภทใดหรือไม่',
            '仅凭这些回答，尚无法判断是否有适合的类别。',
        ),
        points,
    }),
    notYet: (points: L[]): Outcome => ({
        tone: 'unlikely',
        title: l('You cannot apply yet', 'คุณยังยื่นคำขอไม่ได้ในตอนนี้', '您目前尚不能申请'),
        body: l(
            'One requirement must be in place before an application can be filed.',
            'มีข้อกำหนดหนึ่งที่ต้องดำเนิน⁠การให้เรียบร้อยก่อนจึงจะยื่นคำขอได้',
            '有一项要求须在提交申请前满足。',
        ),
        points,
    }),
    unlikely: (points: L[]): Outcome => ({
        tone: 'unlikely',
        title: l('You may not meet the current LTR criteria', 'คุณอาจยังมีคุณสมบัติไม่ครบตามเกณฑ์วีซ่า LTR ในปัจจุบัน', '您可能不符合现行 LTR 条件'),
        body: l(
            'On your answers, at least one of the main criteria does not appear to be met. This is an indication only.',
            'จากคำ⁠ตอบของคุณ ดูเหมือนว่ายังไม่ตรงตามเกณฑ์หลักอย่างน้อยหนึ่งข้อ ผลนี้เป็นเพียงข้อบ่งชี้เบื้องต้น',
            '根据您的回答，似乎至少有一项主要条件未满足。此结果仅供参考。',
        ),
        points,
    }),
}

type Verdict = { v: 'likely' | 'review' | 'notYet' | 'unlikely'; why?: L[] }
const V = (v: Verdict['v'], ...why: L[]): Verdict => ({ v, why })

/** "None of these" next to another choice contradicts itself (an answer kept from an earlier version can hold both). */
function extraAnswer(a: Answers): 'some' | 'none' | 'mixed' {
    const extra = ([] as string[]).concat(a.wft_extra ?? [])
    if (extra.every(x => x === 'none')) return 'none'
    return extra.includes('none') ? 'mixed' : 'some'
}

/** The financial and employment test for the chosen category. */
function categoryVerdict(a: Answers): Verdict {
    const cat = a.category
    if (cat === 'wgc') {
        if (a.wgc_assets === 'lt1m' || a.wgc_invest === 'lt500') return V('unlikely')
        if (a.wgc_invest === 'planned') return V('notYet', NOTE.investNow)
        if (a.wgc_assets === 'private') return V('review', NOTE.assets)
        if (a.wgc_invest === 'recent_shares') return V('review', NOTE.recentShares)
        if (a.wgc_assets === 'ge1m' && a.wgc_invest === 'ge500') return V('likely')
        return V('review')
    }
    if (cat === 'pensioner') {
        if (a.pen_age === 'no' || a.pen_income === 'lt40') return V('unlikely')
        if (a.pen_retired !== 'yes') return V('review', NOTE.retired)
        if (a.pen_age === 'unsure' || a.pen_income === 'unsure') return V('review')
        if (a.pen_withdrawals !== 'no' || a.pen_gains !== 'no') return V('review', NOTE.gains)
        if (a.pen_income === 'ge80') return V('likely')
        // the investment question shares its answers with Wealthy Global Citizen (threshold USD 250,000 here)
        if (a.pen_invest === 'ge500') return V('likely')
        if (a.pen_invest === 'planned') return V('notYet', NOTE.investNow)
        if (a.pen_invest === 'lt500') return V('unlikely')
        if (a.pen_invest === 'recent_shares') return V('review', NOTE.recentShares)
        return V('review')
    }
    if (cat === 'wft') {
        if (a.wft_employer === 'none' || a.wft_employer === 'thai' || a.inc2y === 'lt40') return V('unlikely')
        if (a.wft_permission === 'no') return V('unlikely', NOTE.permission)
        const extra = extraAnswer(a)
        if (a.inc2y === '40to80' && extra === 'none') return V('unlikely')
        if (a.wft_contract !== 'employee') return V('review', NOTE.engagement)
        if (a.wft_permission !== 'yes') return V('review', NOTE.permission)
        if (a.inc2y === 'fewer') return V('review', NOTE.returns)
        if (a.wft_employer === 'unsure' || a.inc2y === 'unsure') return V('review')
        if (a.inc2y === '40to80' && extra === 'mixed') return V('review')
        return V('likely', NOTE.income, NOTE.wft)
    }
    if (cat === 'hsp') {
        if (a.hsp_field === 'no') return V('unlikely')
        if (a.hsp_employer === 'none' || a.hsp_contract === 'offer' || a.hsp_contract === 'no') return V('notYet', NOTE.contract)
        if (a.hsp_field === 'area') return V('review', NOTE.area)
        if (a.hsp_field === 'unsure') return V('review')
        if (a.hsp_employer === 'foreign') return V('review', NOTE.foreignHsp)
        if (a.hsp_employer === 'public') return V('likely', NOTE.industry)
        if (a.hsp_retired === 'yes') return V('review', NOTE.retiredExpert)
        if (a.inc2y === 'lt40') return V('unlikely')
        if (a.inc2y === 'fewer') return V('review', NOTE.returns)
        if (a.inc2y === 'unsure') return V('review')
        if (a.inc2y === 'ge80') return V('likely', NOTE.income, NOTE.industry)
        if (a.hsp_degree === 'yes') return V('likely', NOTE.income, NOTE.industry)
        if (a.hsp_degree === 'expertise') return V('review', NOTE.expertise)
        return V('unlikely')
    }
    return V('review')
}

// The checklist under the result, and the criteria list on the page, share these labels. They use only
// the figures already in the questions. Each status reads the same answer categoryVerdict() reads;
// the tests run every combination of answers and check that the two never contradict each other.
const CRIT = {
    category: l('A category that fits your situation', 'ประเภทวีซ่าที่เหมาะกับสถานการณ์ของคุณ', '适合您情况的类别'),
    assets: l('Assets of USD 1 million or more worldwide, in your own name', 'ทรัพย์สินทั่วโลกในนามของคุณ 1 ล้านดอลลาร์สหรัฐขึ้นไป', '您名下的全球资产达100万美元及以上'),
    invest500: l('USD 500,000 or more invested in Thailand, complete and registered in your sole name', 'ลงทุนในประเทศไทย 500,000 ดอลลาร์สหรัฐขึ้นไป โดยเสร็จสมบูรณ์และจดทะเบียนในนามของคุณเพียงผู้เดียว', '在泰国的投资达50万美元及以上，已完成并登记在您个人名下'),
    age: l('Aged 50 or over', 'อายุ 50 ปีขึ้นไป', '年满50岁'),
    retired: l('Retired, with no salary, director’s fees or self-employment income', 'เกษียณแล้ว และไม่มีเงินเดือน ค่าตอบแทนกรรมการ หรือรายได้จากการประกอบอาชีพอิสระ', '已退休，且没有工资、董事酬金或自雇收入'),
    passive: l('Passive income of USD 80,000 or more a year, or of USD 40,000 to under 80,000 with USD 250,000 or more invested in Thailand in your sole name', 'รายได้ที่ไม่ได้มาจากการทำงาน (passive income) ปีละ 80,000 ดอลลาร์สหรัฐขึ้นไป หรือ 40,000 ถึงต่ำกว่า 80,000 ดอลลาร์สหรัฐ พร้อมการ⁠ลงทุนในประเทศไทยในนามของคุณเพียงผู้เดียว 250,000 ดอลลาร์สหรัฐขึ้นไป', '每年被动收入8万美元及以上；或4万美元以上、不满8万美元，且以您个人名义在泰国投资25万美元及以上'),
    passive80: l('Passive income of USD 80,000 or more a year', 'รายได้ที่ไม่ได้มาจากการทำงาน (passive income) ปีละ 80,000 ดอลลาร์สหรัฐขึ้นไป', '每年被动收入8万美元及以上'),
    passive40: l('Passive income of USD 40,000 to under 80,000 a year', 'รายได้ที่ไม่ได้มาจากการทำงาน (passive income) ปีละ 40,000 ถึงต่ำกว่า 80,000 ดอลลาร์สหรัฐ', '每年被动收入4万美元以上、不满8万美元'),
    invest250: l('With that income, USD 250,000 or more invested in Thailand, complete and registered in your sole name', 'สำหรับรายได้ระดับนี้ ลงทุนในประเทศไทย 250,000 ดอลลาร์สหรัฐขึ้นไป โดยเสร็จสมบูรณ์และจดทะเบียนในนามของคุณเพียงผู้เดียว', '在该收入水平下，在泰国的投资达25万美元及以上，已完成并登记在您个人名下'),
    sources: l('Income does not depend on retirement-account withdrawals or capital gains', 'รายได้ไม่ได้ขึ้นอยู่กับการถอนเงินจากบัญชีเกษียณหรือกำไรจากการขายทรัพย์สิน', '收入不依赖退休账户提款或资本利得'),
    wftEmployer: l('An employer based outside Thailand that is listed on a stock exchange, or has operated for 3 years or more with combined revenue of USD 50 million or more over those 3 years, or is wholly owned by a company like this', 'นายจ้างตั้งอยู่นอกประเทศไทย ซึ่งจดทะเบียนในตลาดหลักทรัพย์ หรือดำเนินงานมาแล้ว 3 ปีขึ้นไปโดยมีรายได้รวมในช่วง 3 ปีนั้น 50 ล้านดอลลาร์สหรัฐขึ้นไป หรือเป็นบริษัทลูกที่บริษัทลักษณะดังกล่าวถือหุ้นทั้งหมด', '雇主位于泰国境外，且在证券交易所上市，或运营3年及以上且该3年合计收入达5000万美元及以上，或为此类公司的全资子公司'),
    wftContract: l('Employed directly by that company', 'เป็นลูกจ้างโดยตรงของบริษัทนั้น', '直接受雇于该公司'),
    wftPermission: l('A signed letter from your employer allowing you to work remotely from Thailand', 'หนังสือที่ลงนามโดยนายจ้าง อนุญาตให้คุณทำงานทางไกลจากประเทศไทย', '雇主签署的允许您在泰国远程工作的信函'),
    wftIncome: l('Average personal income of USD 80,000 or more a year, or of USD 40,000 to under 80,000 with a master’s degree or higher, a registered intellectual property right you solely and fully own, or Series A funding of USD 1 million or more for a start-up you founded or own', 'รายได้ส่วนบุคคลเฉลี่ยปีละ 80,000 ดอลลาร์สหรัฐขึ้นไป หรือ 40,000 ถึงต่ำกว่า 80,000 ดอลลาร์สหรัฐ พร้อมวุฒิปริญญาโทขึ้นไป หรือทรัพย์สินทางปัญญาที่จดทะเบียนแล้วซึ่งคุณเป็นเจ้าของแต่เพียงผู้เดียวโดยสมบูรณ์ หรือเงินทุน Series A ตั้งแต่ 1 ล้านดอลลาร์สหรัฐขึ้นไปของสตาร์ทอัพที่คุณก่อตั้งหรือเป็นเจ้าของ', '年均个人收入8万美元及以上；或4万美元以上、不满8万美元，且拥有硕士及以上学位，或独自完全享有一项已注册知识产权，或您创办或拥有的初创企业已获得100万美元及以上的A轮融资'),
    wftExtra: l('With that income, a master’s degree or higher, a registered intellectual property right you solely and fully own, or Series A funding of USD 1 million or more for a start-up you founded or own', 'สำหรับรายได้ระดับนี้ มีวุฒิปริญญาโทขึ้นไป หรือทรัพย์สินทางปัญญาที่จดทะเบียนแล้วซึ่งคุณเป็นเจ้าของแต่เพียงผู้เดียวโดยสมบูรณ์ หรือเงินทุน Series A ตั้งแต่ 1 ล้านดอลลาร์สหรัฐขึ้นไปของสตาร์ทอัพที่คุณก่อตั้งหรือเป็นเจ้าของ', '在该收入水平下，拥有硕士及以上学位，或独自完全享有一项已注册知识产权，或您创办或拥有的初创企业已获得100万美元及以上的A轮融资'),
    income80: l('Average personal income of USD 80,000 or more a year on your last two filed tax returns', 'รายได้ส่วนบุคคลเฉลี่ยปีละ 80,000 ดอลลาร์สหรัฐขึ้นไป ตามแบบแสดงรายการภาษีสองปีล่าสุดที่ยื่นไว้', '最近两份已提交的纳税申报表上，年均个人收入8万美元及以上'),
    income40: l('Average personal income of USD 40,000 to under 80,000 a year on your last two filed tax returns', 'รายได้ส่วนบุคคลเฉลี่ยปีละ 40,000 ถึงต่ำกว่า 80,000 ดอลลาร์สหรัฐ ตามแบบแสดงรายการภาษีสองปีล่าสุดที่ยื่นไว้', '最近两份已提交的纳税申报表上，年均个人收入4万美元以上、不满8万美元'),
    hspContract: l('An employer, and a signed employment or service contract', 'มีนายจ้าง และมีสัญญาจ้างหรือสัญญาบริการที่ลงนามแล้ว', '有雇主，并持有已签署的雇佣或服务合同'),
    hspField: l('An employer whose main business is in a Board of Investment (BOI) targeted industry', 'ธุรกิจหลักของนายจ้างอยู่ในอุตสาหกรรมเป้าหมายของสำนักงานคณะกรรมการส่งเสริมการ⁠ลงทุน (BOI)', '雇主的主营业务属于泰国投资促进委员会（BOI）的目标产业'),
    hspFieldOrArea: l('An employer whose main business is in a Board of Investment (BOI) targeted industry (an area of expertise outside those industries is decided case by case)', 'ธุรกิจหลักของนายจ้างอยู่ในอุตสาหกรรมเป้าหมายของสำนักงานคณะกรรมการส่งเสริมการ⁠ลงทุน (BOI) (ความเชี่ยวชาญนอกอุตสาหกรรมเป้าหมายจะพิจารณาเป็นรายกรณี)', '雇主的主营业务属于泰国投资促进委员会（BOI）的目标产业（目标产业以外的专长领域将逐案审批）'),
    hspForeign: l('The Thai company documents the BOI asks for', 'เอกสารบริษัทไทยที่ BOI ขอ', 'BOI 要求的泰国公司文件'),
    hspIncome: l('Average personal income of USD 80,000 or more a year, or of USD 40,000 to under 80,000 with a master’s degree or higher in science or technology, an equivalent, or specialist expertise (not asked where the employer is a Thai public body)', 'รายได้ส่วนบุคคลเฉลี่ยปีละ 80,000 ดอลลาร์สหรัฐขึ้นไป หรือ 40,000 ถึงต่ำกว่า 80,000 ดอลลาร์สหรัฐ พร้อมวุฒิปริญญาโทขึ้นไปหรือเทียบเท่าในสาขาวิทยาศาสตร์หรือเทคโนโลยี หรือความเชี่ยวชาญเฉพาะ (ไม่ถามข้อนี้หากนายจ้างเป็นหน่วยงานของรัฐไทย)', '年均个人收入8万美元及以上；或4万美元以上、不满8万美元，且拥有科学或技术领域的硕士及以上学位、同等学历或专业经验（雇主为泰国公立机构时不询问此项）'),
    hspDegree: l('With that income, a master’s degree or higher in science or technology, an equivalent, or specialist expertise', 'สำหรับรายได้ระดับนี้ มีวุฒิปริญญาโทขึ้นไปหรือเทียบเท่าในสาขาวิทยาศาสตร์หรือเทคโนโลยี หรือความเชี่ยวชาญเฉพาะ', '在该收入水平下，拥有科学或技术领域的硕士及以上学位、同等学历或专业经验'),
    hspRetired: l('Income in the two years before retirement', 'รายได้ในช่วงสองปีก่อนเกษียณ', '退休前两年的收入'),
    health: l('One accepted form of health cover', 'ความคุ้มครองด้านสุขภาพอย่างน้อยหนึ่งแบบที่กำหนดไว้', '一种认可的医疗保障'),
}

/** 'met' and 'not' list the answers that settle the point; every other answer is left to check. */
const check = (label: L, v: string | string[] | undefined, met: string[], not: string[] = []): Check => ({
    label, status: typeof v === 'string' && met.includes(v) ? 'met' : typeof v === 'string' && not.includes(v) ? 'not' : 'check',
})

const CATEGORY_CHECKS: Record<string, (a: Answers) => Check[]> = {
    wgc: a => [
        check(CRIT.assets, a.wgc_assets, ['ge1m'], ['lt1m']),
        check(CRIT.invest500, a.wgc_invest, ['ge500'], ['lt500', 'planned']),
    ],
    pensioner: a => [
        check(CRIT.age, a.pen_age, ['yes'], ['no']),
        check(CRIT.retired, a.pen_retired, ['yes']),
        ...(a.pen_income === '40to80'
            ? [check(CRIT.passive40, a.pen_income, ['40to80']), check(CRIT.invest250, a.pen_invest, ['ge500'], ['lt500', 'planned'])]
            : [check(a.pen_income === 'ge80' ? CRIT.passive80 : CRIT.passive, a.pen_income, ['ge80'], ['lt40'])]),
        { label: CRIT.sources, status: a.pen_withdrawals === 'no' && a.pen_gains === 'no' ? 'met' : 'check' },
    ],
    wft: a => [
        check(CRIT.wftEmployer, a.wft_employer, ['listed', 'revenue', 'subsidiary'], ['thai', 'none']),
        check(CRIT.wftContract, a.wft_contract, ['employee']),
        check(CRIT.wftPermission, a.wft_permission, ['yes'], ['no']),
        ...(a.inc2y === '40to80'
            ? [check(CRIT.income40, a.inc2y, ['40to80']), { label: CRIT.wftExtra, status: ({ some: 'met', none: 'not', mixed: 'check' } as const)[extraAnswer(a)] }]
            : [check(a.inc2y === 'ge80' ? CRIT.income80 : CRIT.wftIncome, a.inc2y, ['ge80'], ['lt40'])]),
    ],
    hsp: a => [
        check(CRIT.hspContract, a.hsp_employer === 'none' ? 'no' : a.hsp_contract, ['yes'], ['offer', 'no']),
        check(CRIT.hspField, a.hsp_field, ['yes'], ['no']),
        ...(a.hsp_employer === 'foreign' ? [check(CRIT.hspForeign, undefined, [])] : []),
        ...(a.hsp_employer === 'public' ? []
            : a.hsp_retired === 'yes' ? [check(CRIT.hspRetired, undefined, [])]
                : a.inc2y === '40to80'
                    ? [check(CRIT.income40, a.inc2y, ['40to80']), check(CRIT.hspDegree, a.hsp_degree, ['yes'], ['no'])]
                    : [check(a.inc2y === 'ge80' ? CRIT.income80 : CRIT.hspIncome, a.inc2y, ['ge80'], ['lt40'])]),
    ],
}

/** When the answers need a closer look, no single line is called not met: the review comes first. */
function ltrChecklist(a: Answers, tone: Outcome['tone']): Check[] {
    const items: Check[] = [
        ...(CATEGORY_CHECKS[a.category as string]?.(a) ?? [check(CRIT.category, undefined, [])]),
        check(CRIT.health, a.health, ['insurance', 'social', 'deposit']),
    ]
    return tone === 'review' ? items.map(i => (i.status === 'not' ? { ...i, status: 'check' as const } : i)) : items
}

function evaluateLtr(a: Answers): Outcome {
    const out = ltrOutcome(a)
    return { ...out, checklist: ltrChecklist(a, out.tone) }
}

function ltrOutcome(a: Answers): Outcome {
    const base = categoryVerdict(a)
    const why = base.why ?? []
    const after: L[] = []
    if (a.health === 'none' || a.health === 'unsure') after.push(NOTE.health)
    if (a.family && a.family !== 'none') after.push(NOTE.family)

    // past criminal or immigration history is never asked here: every result says who it is discussed with
    after.push(NOTE.history)

    if (base.v === 'unlikely') return LTR_OUT.unlikely([...why, ...after])
    if (base.v === 'notYet') return LTR_OUT.notYet([...why, ...after])
    if (base.v === 'review') return LTR_OUT.review([...why, ...after])
    return LTR_OUT.likely(a.category as string, [...why, NOTE.keep, ...after])
}

const INVESTED = (id: string, at: L, when: (a: Answers) => boolean): Question => ({
    id, kind: 'single', when,
    label: l(
        `How much have you invested in Thailand, registered in your sole name today?`,
        `ปัจจุบันคุณมีการ⁠ลงทุนในประเทศไทยที่จดทะเบียนในนามของคุณเพียงผู้เดียวเป็นมูลค่าเท่าใด`,
        `您目前在泰国登记于您个人名下的投资有多少？`,
    ),
    help: INVEST_HELP,
    options: [
        { value: 'lt500', label: l(`Less than ${at.en}`, `ต่ำกว่า ${at.th}`, `不满${at.cn}`) },
        { value: 'ge500', label: l(`${at.en} or more`, `${at.th}ขึ้นไป`, `${at.cn}及以上`) },
        { value: 'recent_shares', label: l(`${at.en} or more, partly in shares bought on the Thai stock exchange in the last year`, `${at.th}ขึ้นไป บางส่วนเป็นหุ้นที่ซื้อในตลาดหลักทรัพย์ฯ ภายในหนึ่งปีที่ผ่านมา`, `${at.cn}及以上，其中部分为过去一年内在泰国证券交易所购买的股票`) },
        { value: 'planned', label: l('Not complete yet (for example, off-plan property or funds not yet transferred)', 'ยังไม่เสร็จสมบูรณ์ (เช่น อสังหาริมทรัพย์ที่ยังไม่สร้างเสร็จ หรือยังไม่ได้โอนเงิน)', '尚未完成（例如期房或资金尚未转入）') },
        { value: 'unsure', label: l('Not sure', 'ไม่แน่ใจ', '不确定') },
    ],
})

const ltr: Prescreen = {
    key: 'ltr',
    short: l('LTR visa eligibility', 'คุณสมบัติวีซ่า LTR', 'LTR 签证资格'),
    slug: 'ltr-visa',
    service: 'immigration',
    email: CONTACT.ltrEmail,
    title: l('LTR visa eligibility prescreen', 'แบบประเมินคุณสมบัติเบื้อง⁠ต้น วีซ่า LTR', 'LTR 签证资格初步评估'),
    intro: l(
        'For the LTR (Long-Term Resident) visa: if we can act for you, we email you the fee for the eligibility assessment.',
        'สำหรับวีซ่าผู้พำนักระยะยาว LTR (Long-Term Resident) หากรับดำเนิน⁠การได้ เราจะส่งอีเมลแจ้งค่า⁠บริการสำหรับการประเมินคุณสมบัติ',
        '适用于 LTR（Long-Term Resident，长期居留）签证：如能承接，我们通过电子邮件告知资格评估的费用。',
    ),
    firstStep: l('eligibility assessment', 'การประเมินคุณสมบัติ', '资格评估'),
    showsIndication: true,
    hideCompany: a => a.category === 'pensioner',
    source: l('criteria in BOI Announcement Por. 3/2568, for applications filed from 4 February 2025.', 'หลักเกณฑ์ตามประกาศสำนักงานคณะกรรมการส่งเสริมการ⁠ลงทุน ที่ ป. 3/2568 สำหรับคำขอที่ยื่นตั้งแต่วันที่ 4 กุมภาพันธ์ 2568', '资格条件依据 BOI 公告 Por. 3/2568，适用于2025年2月4日起提交的申请。'),
    facts: [
        l('The visa runs for 10 years. To stay beyond the first 5, you must show you still meet the criteria.', 'วีซ่ามีอายุ 10 ปี หากต้องการอยู่ต่อหลัง 5 ปีแรก คุณต้องแสดงว่ายังคงมีคุณสมบัติครบ', '签证有效期10年。如需在首个5年后继续居留，须证明仍符合各项条件。'),
        l('The government visa fee is THB 50,000 per person when issued in Thailand, and usually more at an embassy. It is separate from our professional fees.', 'ค่าธรรมเนียมวีซ่าของรัฐ 50,000 บาทต่อคนเมื่อออกในประเทศไทย และมักสูงกว่านี้หากออกที่สถานทูต แยกต่างหากจากค่า⁠บริการวิชาชีพของเรา', '在泰国签发的政府签证费为每人 50,000 泰铢，在使馆签发通常更高。此费用与我们的专业服务费分开计算。'),
        l('Dej-Udom & Associates Ltd. is listed by the Board of Investment (BOI) as an LTR Certified Agency.', 'บริษัท เดช⁠อุดม แอนด์ แอส⁠โซ⁠ซิ⁠เอ⁠ทส์ จำกัด อยู่ในรายชื่อตัวแทนที่ได้รับการรับรอง (Certified Agency) สำหรับวีซ่า LTR ที่สำนักงานคณะกรรมการส่งเสริมการ⁠ลงทุน (BOI) เผยแพร่', 'Dej-Udom & Associates Ltd. 列于泰国投资促进委员会（BOI）公布的 LTR 认证代理机构名单中。'),
    ],
    criteria: [
        { title: CATEGORY.wgc, items: [CRIT.assets, CRIT.invest500] },
        { title: CATEGORY.pensioner, items: [CRIT.age, CRIT.retired, CRIT.passive] },
        { title: CATEGORY.wft, items: [CRIT.wftEmployer, CRIT.wftContract, CRIT.wftPermission, CRIT.wftIncome] },
        { title: CATEGORY.hsp, items: [CRIT.hspContract, CRIT.hspFieldOrArea, CRIT.hspIncome] },
    ],
    steps: [
        {
            id: 'situation', title: l('Your situation', 'สถานการณ์ของคุณ', '您的情况'),
            questions: [{
                id: 'category', kind: 'single', label: l('Which of these describes you best?', 'ข้อใดตรงกับคุณมากที่สุด', '以下哪项最符合您的情况？'),
                options: [
                    opt('wgc', 'I hold substantial assets and investments', 'มีทรัพย์สินและการ⁠ลงทุนจำนวนมาก', '我拥有大量资产和投资'),
                    opt('pensioner', 'I am retired and live on a pension or investments', 'เกษียณแล้ว และมีรายได้จากบำนาญหรือการ⁠ลงทุน', '我已退休，以养老金或投资收入为生'),
                    opt('wft', 'I work remotely for a company based outside Thailand', 'ทำงานทางไกลให้บริษัทที่ตั้งอยู่นอกประเทศไทย', '我为泰国境外的公司远程工作'),
                    opt('hsp', 'I work, or will work, in Thailand in a specialist role', 'ทำงานหรือจะทำงานในประเทศไทยในตำแหน่งผู้⁠เชี่ยว⁠ชาญ', '我在泰国从事或将从事专业岗位工作'),
                    opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
                ],
            }],
        },
        {
            id: 'wgc', title: l('Assets and investment', 'ทรัพย์สินและการ⁠ลงทุน', '资产与投资'), when: a => a.category === 'wgc',
            questions: [
                {
                    id: 'wgc_assets', kind: 'single',
                    label: l('What are the assets in your own name worth in total, worldwide?', 'ทรัพย์สินในนามของคุณทั่วโลกมีมูลค่ารวมเท่าใด', '您名下的全球资产总值是多少？'),
                    help: l(
                        'Include your investment in Thailand.\nDo not count cryptocurrency, tokens, gold futures, art, watches, jewellery, designer items or amulets.\nConvert at the World Bank official annual exchange rate.',
                        'รวมการ⁠ลงทุนในประเทศไทยด้วย\nไม่นับคริปโทเคอร์เรนซี โทเคน สัญญาซื้อขายทองคำล่วงหน้า งานศิลปะ นาฬิกา เครื่องประดับ สินค้าแบรนด์เนม หรือพระเครื่อง\nแปลงค่าตามอัตราแลกเปลี่ยนเฉลี่ยรายปีอย่างเป็นทางการของธนาคารโลก',
                        '包括您在泰国的投资。\n不计加密货币、代币、黄金期货、艺术品、手表、珠宝、名牌物品或佛牌。\n请按世界银行官方年度汇率换算。',
                    ),
                    options: [
                        opt('lt1m', 'Less than USD 1 million', 'ต่ำกว่า 1 ล้านดอลลาร์สหรัฐ', '低于100万美元'),
                        opt('ge1m', 'USD 1 million or more', '1 ล้านดอลลาร์สหรัฐขึ้นไป', '100万美元及以上'),
                        opt('private', 'USD 1 million or more, but mostly in private companies, a trust or a holding company', '1 ล้านดอลลาร์สหรัฐขึ้นไป แต่ส่วนใหญ่ถือผ่านบริษัทเอกชน ทรัสต์ หรือบริษัทโฮลดิ้ง', '100万美元及以上，但主要通过私人公司、信托或控股公司持有'),
                        opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
                    ],
                },
                INVESTED('wgc_invest', l('USD 500,000', '500,000 ดอลลาร์สหรัฐ', '50万美元'), () => true),
            ],
        },
        {
            id: 'pensioner', title: l('Age and income', 'อายุและรายได้', '年龄与收入'), when: a => a.category === 'pensioner',
            questions: [
                { id: 'pen_age', kind: 'single', label: l('Are you aged 50 or over?', 'คุณอายุ 50 ปีขึ้นไปหรือไม่', '您是否年满50岁？'), options: yesNoUnsure() },
                {
                    id: 'pen_retired', kind: 'single',
                    label: l('Are you retired, with no salary, director’s fees or self-employment income?', 'คุณเกษียณแล้ว และไม่มีเงินเดือน ค่าตอบแทนกรรมการ หรือรายได้จากการประกอบอาชีพอิสระหรือไม่', '您是否已退休，且没有工资、董事酬金或自雇收入？'),
                    options: [
                        opt('yes', 'Yes', 'ใช่', '是'),
                        opt('no', 'No, I still have some of that income', 'ไม่ใช่ ยังมีรายได้ประเภทนี้อยู่', '否，仍有此类收入'),
                        opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
                    ],
                },
                {
                    id: 'pen_income', kind: 'single',
                    label: l('How much passive income do you receive each year now (for example a pension, dividends or rent)?', 'ปัจจุบันคุณมีรายได้ที่ไม่ได้มาจากการทำงาน (passive income) เช่น บำนาญ เงินปันผล หรือค่าเช่า ปีละเท่าใด', '您目前每年的被动收入（例如养老金、股息或租金）是多少？'),
                    help: l(
                        'A pension already being paid, interest, dividends, rent, royalties or realised capital gains.\nDo not count salary, fees, allowances or money drawn from bank savings. If you draw on a retirement account such as an IRA or 401(k), include it here and answer “Yes” to the next question: it is assessed case by case.\nSocial Security, a company pension and an annuity: include them if already being paid. If your income is not in US dollars, an estimate is fine.',
                        'บำนาญที่ได้รับอยู่แล้ว ดอกเบี้ย เงินปันผล ค่าเช่า ค่าสิทธิ หรือกำไรจากการขายทรัพย์สินที่เกิดขึ้นจริง\nไม่นับเงินเดือน ค่าตอบแทน เบี้ยเลี้ยง หรือเงินที่ถอนจากบัญชีเงินฝาก หากคุณถอนเงินจากบัญชีเกษียณ เช่น IRA หรือ 401(k) ให้นับรวมในข้อนี้ และตอบว่า “นับรวม” ในข้อถัดไป ซึ่งจะพิจารณาเป็นรายกรณี\nเงินประกันสังคม บำนาญจากบริษัท และเงินรายปี (annuity): ให้นับรวมหากได้รับอยู่แล้ว หากรายได้ไม่ได้เป็นดอลลาร์สหรัฐ ให้ประมาณการได้',
                        '已在领取的养老金、利息、股息、租金、特许权使用费或已实现的资本利得。\n不计工资、酬金、津贴或从银行储蓄中提取的款项。如您从 IRA 或 401(k) 等退休账户提款，请计入本题，并在下一题选择“是”；此项将逐案评估。\n社会保障金、企业养老金和年金：如已在领取，请计入。如收入并非美元，估算即可。',
                    ),
                    options: RANGE(UNDER_40),
                },
                // any answer other than 'no' to either of these two goes to review
                {
                    id: 'pen_withdrawals', kind: 'single',
                    label: l('Did you include any withdrawals from a retirement account (for example an IRA or 401(k)) in that figure?', 'คุณได้นับรวมการถอนเงินจากบัญชีเกษียณ (เช่น IRA หรือ 401(k)) ในตัวเลขดังกล่าวหรือไม่', '上述金额是否包含退休账户（例如 IRA 或 401(k)）的提款？'),
                    options: yesNoUnsure(['นับรวม', 'ไม่ได้นับรวม']),
                },
                {
                    id: 'pen_gains', kind: 'single',
                    label: l('Does most of that income come from realised capital gains?', 'รายได้ดังกล่าวส่วนใหญ่มาจากกำไรจากการขายทรัพย์สินที่เกิดขึ้นจริงหรือไม่', '上述收入是否主要来自已实现的资本利得？'),
                    help: l('Profit from selling shares, funds or property', 'กำไรจากการขายหุ้น กองทุน หรืออสังหาริมทรัพย์', '出售股票、基金或房地产所获得的利润'),
                    options: yesNoUnsure(),
                },
                INVESTED('pen_invest', l('USD 250,000', '250,000 ดอลลาร์สหรัฐ', '25万美元'), a => a.pen_income === '40to80'),
            ],
        },
        {
            id: 'work', title: l('Your work', 'งานของคุณ', '您的工作'), when: a => a.category === 'wft' || a.category === 'hsp',
            questions: [
                {
                    id: 'wft_employer', kind: 'single', when: a => a.category === 'wft',
                    label: l('Which of these describes your employer?', 'ข้อใดตรงกับนายจ้างของคุณ', '以下哪项符合您雇主的情况？'),
                    options: [
                        opt('listed', 'Based outside Thailand and listed on a stock exchange', 'ตั้งอยู่นอกประเทศไทยและจดทะเบียนในตลาดหลักทรัพย์', '位于泰国境外，并在证券交易所上市'),
                        opt('revenue', 'Based outside Thailand, operating for 3 years or more, with combined revenue of USD 50 million or more over those 3 years', 'ตั้งอยู่นอกประเทศไทย ดำเนินงานมาแล้ว 3 ปีขึ้นไป และมีรายได้รวมในช่วง 3 ปีนั้น 50 ล้านดอลลาร์สหรัฐขึ้นไป', '位于泰国境外，运营3年及以上，且该3年合计收入达5000万美元及以上'),
                        opt('subsidiary', 'A wholly owned subsidiary of a company like this', 'บริษัทลูกที่บริษัทลักษณะดังกล่าวถือหุ้นทั้งหมด', '上述公司的全资子公司'),
                        opt('thai', 'A company in Thailand', 'บริษัทในประเทศไทย', '泰国境内的公司'),
                        opt('none', 'None of these', 'ไม่ตรงกับข้อใดเลย', '以上皆非'),
                        opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
                    ],
                },
                {
                    id: 'wft_contract', kind: 'single', when: a => a.category === 'wft',
                    label: l('How are you engaged by that company?', 'คุณทำงานกับบริษัทนั้นในรูปแบบใด', '您以何种方式受聘于该公司？'),
                    options: [
                        opt('employee', 'Employed directly by it', 'เป็นลูกจ้างโดยตรง', '直接受雇'),
                        opt('contractor', 'As a contractor or freelancer', 'เป็นผู้รับจ้างอิสระหรือฟรีแลนซ์', '以独立承揽人或自由职业者身份'),
                        opt('eor', 'Through a staffing or employer-of-record company', 'ผ่านบริษัทจัดหางานหรือบริษัท employer-of-record', '通过人力派遣或名义雇主（EOR）公司'),
                    ],
                },
                {
                    id: 'wft_permission', kind: 'single', when: a => a.category === 'wft',
                    label: l('Will the company give you a signed letter allowing you to work remotely from Thailand?', 'บริษัทจะออกหนังสือที่ลงนามแล้วอนุญาตให้คุณทำงานทางไกลจากประเทศไทยหรือไม่', '公司是否会出具允许您在泰国远程工作的签字信函？'),
                    options: [
                        opt('yes', 'Yes', 'ออกให้', '会'),
                        opt('no', 'No', 'ไม่ออกให้', '不会'),
                        opt('not_asked', 'I have not asked yet', 'ยังไม่ได้สอบถาม', '尚未询问'),
                    ],
                },
                {
                    id: 'hsp_employer', kind: 'single', when: a => a.category === 'hsp',
                    label: l('Who do you work for, or will you work for?', 'คุณทำงานหรือจะทำงานให้กับใคร', '您为谁工作或将为谁工作？'),
                    options: [
                        opt('thai', 'A business in Thailand', 'ธุรกิจในประเทศไทย', '泰国的企业'),
                        opt('foreign', 'A foreign business sending me to work in Thailand', 'ธุรกิจต่างประเทศที่ส่งมาทำงานในประเทศไทย', '派我到泰国工作的外国企业'),
                        opt('public', 'A Thai public university, public research or training institute, or government agency', 'สถาบันอุดมศึกษาของรัฐ สถาบันวิจัยหรือสถาบันฝึกอบรมของรัฐ หรือหน่วยงานภาครัฐของไทย', '泰国公立大学、公立研究或培训机构，或政府机构'),
                        opt('private_inst', 'A private university, research or training institute in Thailand', 'สถาบันอุดมศึกษา สถาบันวิจัยหรือสถาบันฝึกอบรมเอกชนในประเทศไทย', '泰国的私立大学、研究或培训机构'),
                        opt('none', 'No employer yet', 'ยังไม่มีนายจ้าง', '尚无雇主'),
                    ],
                },
                {
                    id: 'hsp_contract', kind: 'single', when: a => a.category === 'hsp' && a.hsp_employer !== 'none',
                    label: l('Do you have a signed employment or service contract?', 'คุณมีสัญญาจ้างหรือสัญญาบริการที่ลงนามแล้วหรือไม่', '您是否持有已签署的雇佣或服务合同？'),
                    options: [
                        opt('yes', 'Yes', 'มี', '有'),
                        opt('offer', 'An offer, not yet signed', 'มีข้อเสนอแต่ยังไม่ได้ลงนาม', '有录用意向，尚未签署'),
                        opt('no', 'No', 'ไม่มี', '没有'),
                    ],
                },
                {
                    id: 'hsp_field', kind: 'single', when: a => a.category === 'hsp',
                    label: l('Is your employer’s main business in one of the Board of Investment (BOI) targeted industries?', 'ธุรกิจหลักของนายจ้างอยู่ในอุตสาหกรรมเป้าหมายของสำนักงานคณะกรรมการส่งเสริมการ⁠ลงทุน (BOI) หรือไม่', '您雇主的主营业务是否属于泰国投资促进委员会（BOI）的目标产业？'),
                    help: l(
                        'Automotive; electronics; quality tourism; agriculture, food and biotechnology; transport and logistics; automation and robotics; aviation and space; biofuels and biochemicals; petrochemicals and chemicals; digital; medical; defence; circular economy; international business centres.',
                        'ยานยนต์ อิเล็กทรอนิกส์ การท่องเที่ยวคุณภาพ เกษตร อาหารและเทคโนโลยีชีวภาพ ขนส่งและโลจิสติกส์ ระบบอัตโนมัติและหุ่นยนต์ การบินและอวกาศ เชื้อเพลิงชีวภาพและเคมีชีวภาพ ปิโตรเคมีและเคมีภัณฑ์ ดิจิทัล การแพทย์ ป้องกันประเทศ เศรษฐกิจหมุนเวียน และศูนย์ธุรกิจระหว่างประเทศ',
                        '汽车；电子；优质旅游；农业、食品与生物技术；交通与物流；自动化与机器人；航空与航天；生物燃料与生物化学；石化与化工；数字；医疗；国防；循环经济；国际商务中心。',
                    ),
                    options: [
                        opt('yes', 'Yes', 'ใช่', '是'),
                        opt('area', 'No, but my own expertise is in R&D, teaching, AI or automation, digital systems, finance or marketing advice, environment or energy, start-up programmes, dispute resolution or trade promotion', 'ไม่ใช่ แต่มีความเชี่ยวชาญด้านการวิจัยและพัฒนา การสอน AI หรือระบบอัตโนมัติ ระบบดิจิทัล การให้คำปรึกษาด้านการเงินหรือการตลาด สิ่งแวดล้อมหรือพลังงาน โครงการสตาร์ทอัพ การระงับข้อพิพาท หรือการส่งเสริมการค้า', '不是，但我本人的专长在研发、教学、人工智能或自动化、数字系统、金融或营销咨询、环境或能源、初创企业项目、争议解决或贸易促进'),
                        opt('no', 'Neither', 'ไม่ใช่ทั้งสองอย่าง', '都不是'),
                        opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
                    ],
                },
            ],
        },
        {
            id: 'income', title: l('Income', 'รายได้', '收入'),
            when: a => a.category === 'wft' || (a.category === 'hsp' && a.hsp_employer !== 'public'),
            questions: [
                {
                    id: 'hsp_retired', kind: 'single', when: a => a.category === 'hsp',
                    label: l('Are you a retired science or technology professional?', 'คุณเป็นผู้⁠เชี่ยว⁠ชาญด้านวิทยาศาสตร์หรือเทคโนโลยีที่เกษียณแล้วหรือไม่', '您是否为已退休的科技专业人士？'),
                    options: [opt('yes', 'Yes', 'ใช่', '是'), opt('no', 'No', 'ไม่ใช่', '否')],
                },
                {
                    id: 'inc2y', kind: 'single', when: a => !(a.category === 'hsp' && a.hsp_retired === 'yes'),
                    label: l('What is the average personal income on your last two filed tax returns?', 'รายได้ส่วนบุคคลเฉลี่ยตามแบบแสดงรายการภาษีสองปีล่าสุดที่ยื่นไว้เป็นเท่าใด', '您最近两份已提交的纳税申报表上，年均个人收入是多少？'),
                    help: l(
                        'Per year, before tax. If your country has no income tax, use your payslips.\nConvert at the World Bank official annual exchange rate.',
                        'ต่อปี ก่อนหักภาษี หากประเทศของคุณไม่มีภาษีเงินได้ ให้ใช้สลิปเงินเดือน\nแปลงค่าตามอัตราแลกเปลี่ยนเฉลี่ยรายปีอย่างเป็นทางการของธนาคารโลก',
                        '每年，税前。如您所在国家不征收个人所得税，请以工资单为准。\n请按世界银行官方年度汇率换算。',
                    ),
                    options: [...RANGE(UNDER_40), opt('fewer', 'I have fewer than two filed tax returns', 'ยื่นแบบแสดงรายการภาษีไม่ถึงสองปี', '已提交的纳税申报表不足两份')],
                },
                {
                    id: 'wft_extra', kind: 'multi', when: a => a.category === 'wft' && a.inc2y === '40to80',
                    label: l('Do any of these apply to you?', 'ข้อใดต่อไปนี้ตรงกับคุณ', '以下哪些适用于您？'),
                    options: [
                        opt('masters', 'A master’s degree or higher', 'ปริญญาโทขึ้นไป', '硕士及以上学位'),
                        opt('ip', 'I am the sole, full owner of a registered intellectual property right', 'เป็นเจ้าของทรัพย์สินทางปัญญาที่จดทะเบียนแล้วแต่เพียงผู้เดียวโดยสมบูรณ์', '我独自完全享有一项已注册知识产权'),
                        opt('seriesa', 'A start-up I founded or own has raised Series A funding of USD 1 million or more', 'สตาร์ทอัพที่ตนก่อตั้งหรือเป็นเจ้าของได้รับเงินทุน Series A ตั้งแต่ 1 ล้านดอลลาร์สหรัฐขึ้นไป', '我创办或拥有的初创企业已获得100万美元及以上的A轮融资'),
                        opt('none', 'None of these', 'ไม่มีข้อใดตรง', '以上皆非'),
                    ],
                },
                {
                    id: 'hsp_degree', kind: 'single', when: a => a.category === 'hsp' && a.hsp_retired !== 'yes' && a.inc2y === '40to80',
                    label: l('Do you hold a master’s degree or higher in science or technology, or an equivalent?', 'คุณมีวุฒิปริญญาโทขึ้นไปหรือเทียบเท่าในสาขาวิทยาศาสตร์หรือเทคโนโลยีหรือไม่', '您是否拥有科学或技术领域的硕士及以上学位或同等学历？'),
                    options: [
                        opt('yes', 'Yes', 'มี', '有'),
                        opt('expertise', 'No, but I have specialist expertise in this line of work', 'ไม่มี แต่มีความเชี่ยวชาญเฉพาะในสายงานนี้', '没有，但我在该领域有专业经验'),
                        opt('no', 'No', 'ไม่มี', '没有'),
                    ],
                },
            ],
        },
        {
            id: 'cover', title: l('Health cover and family', 'ความคุ้มครองด้านสุขภาพและครอบครัว', '医疗保障与家属'),
            questions: [
                {
                    id: 'health', kind: 'single',
                    label: l('Which health cover do you have, or can you arrange?', 'คุณมีหรือสามารถจัดหาความคุ้มครองด้านสุขภาพแบบใด', '您已有或能够安排哪种医疗保障？'),
                    help: l(
                        'Travel insurance and life-only policies are not accepted. Cover that does not pay for treatment in Thailand does not count.\nIf US Medicare is your only cover, choose “Not sure”.',
                        'ไม่รับประกันการเดินทางและประกันชีวิตที่ไม่คุ้มครองสุขภาพ ความคุ้มครองที่ไม่จ่ายค่ารักษาในประเทศไทยนับไม่ได้\nหากคุณมีเพียง Medicare ของสหรัฐฯ ให้เลือก “ไม่แน่ใจ”',
                        '不接受旅行保险及纯寿险。不承担在泰国治疗费用的保障不计入。\n如您仅有美国 Medicare，请选择“不确定”。',
                    ),
                    options: [
                        opt('insurance', 'Health insurance of USD 50,000 or more covering treatment in Thailand, with at least 10 months of cover left', 'ประกันสุขภาพวงเงิน 50,000 ดอลลาร์สหรัฐขึ้นไป ที่คุ้มครองการรักษาในประเทศไทย และเหลือระยะเวลาคุ้มครองอย่างน้อย 10 เดือน', '保额5万美元及以上、涵盖在泰治疗且剩余保障期至少10个月的健康保险'),
                        opt('social', 'Thai social security that covers your treatment', 'ประกันสังคมของไทยที่คุ้มครองค่ารักษาพยาบาล', '涵盖医疗费用的泰国社会保险'),
                        opt('deposit', 'Savings instead of insurance: USD 100,000 or more in a bank account in my own name for the last 12 months', 'เงินฝากแทนประกัน: มีเงินฝากในบัญชีธนาคารในนามของตนเองตั้งแต่ 100,000 ดอลลาร์สหรัฐขึ้นไปตลอด 12 เดือนที่ผ่านมา', '以存款代替保险：过去12个月内，我本人名下银行账户中有10万美元及以上的存款'),
                        opt('none', 'None yet', 'ยังไม่มี', '暂无'),
                        opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
                    ],
                },
                {
                    id: 'family', kind: 'single', label: l('Will anyone come with you?', 'จะมีผู้ติดตามมาด้วยหรือไม่', '是否有人随行？'),
                    options: [
                        opt('none', 'No one', 'ไม่มี', '无'),
                        opt('spouse_children', 'A spouse or children under 20', 'คู่สมรสหรือบุตรอายุต่ำกว่า 20 ปี', '配偶或未满20岁的子女'),
                        opt('parents', 'Other family members', 'สมาชิกในครอบครัวคนอื่น', '其他家庭成员'),
                    ],
                },
                NOTES,
            ],
        },
    ],
    evaluate: evaluateLtr,
}

// ─────────────────────────────────────────────────────────────── trademark
const trademark: Prescreen = {
    key: 'trademark',
    short: l('Trademark registration', 'การ⁠จด⁠ทะเบียนเครื่องหมาย⁠การ⁠ค้า', '商标注册'),
    slug: 'trademark-registration',
    service: 'ip',
    title: l('Trademark registration prescreen', 'แบบ⁠สอบ⁠ถาม⁠เบื้อง⁠ต้น การ⁠จด⁠ทะเบียนเครื่องหมาย⁠การ⁠ค้า', '商标注册初步问卷'),
    intro: l(
        'Tell us about your mark: if we can act for you, we email you the fee for the clearance search.',
        'แจ้งข้อมูลเครื่องหมายของคุณ หากรับดำเนิน⁠การได้ เราจะส่งอีเมลแจ้งค่า⁠บริการสำหรับการตรวจ⁠ค้นเครื่องหมาย',
        '请介绍您的商标：如能承接，我们通过电子邮件告知商标检索的费用。',
    ),
    firstStep: l('clearance search', 'การตรวจ⁠ค้นเครื่องหมาย', '商标检索'),
    steps: [
        {
            id: 'mark', title: l('Your mark', 'เครื่องหมายของคุณ', '您的商标'),
            questions: [
                {
                    id: 'mark_type', kind: 'single', label: l('What kind of mark is it?', 'เครื่องหมายเป็นแบบใด', '商标属于哪种类型？'),
                    options: [
                        opt('word', 'A word or name', 'คำหรือชื่อ', '文字或名称'),
                        opt('logo', 'A logo', 'โลโก้', '图形标志'),
                        opt('both', 'A word with a logo', 'คำพร้อมโลโก้', '文字加图形'),
                        opt('other', 'Something else (shape, colour, sound)', 'อื่น ๆ (รูปทรง สี เสียง)', '其他（形状、颜色、声音）'),
                    ],
                },
                {
                    id: 'mark_text', kind: 'text', max: 200,
                    label: l('The mark as it appears', 'เครื่องหมายตามที่ปรากฏ', '商标的具体内容'),
                    help: l('For a logo, describe it in a few words.', 'หากเป็นโลโก้ ให้อธิบายสั้น ๆ', '如为图形，请简要描述。'),
                },
            ],
        },
        {
            id: 'goods', title: l('Goods and services', 'สินค้าและบริการ', '商品与服务'),
            questions: [
                {
                    id: 'goods', kind: 'multi', later: true,
                    label: l('What will the mark be used for?', 'จะใช้เครื่องหมายกับสินค้าหรือบริการใด', '该商标将用于哪些商品或服务？'),
                    help: l('Choose all that apply.', 'เลือกได้มากกว่าหนึ่งข้อ', '可多选。'),
                    options: [
                        opt('cosmetics', 'Cosmetics, skincare or personal care', 'เครื่องสำอาง ผลิตภัณฑ์ดูแลผิวหรือของใช้ส่วนตัว', '化妆品、护肤品或个人护理用品'),
                        opt('food', 'Food or drink', 'อาหารหรือเครื่องดื่ม', '食品或饮料'),
                        opt('clothing', 'Clothing, shoes or accessories', 'เสื้อผ้า รองเท้า หรือเครื่องประดับ', '服装、鞋类或配饰'),
                        opt('electronics', 'Electronics or devices', 'อุปกรณ์อิเล็กทรอนิกส์', '电子产品或设备'),
                        opt('pharma', 'Medicines, supplements or medical products', 'ยา อาหารเสริม หรือผลิตภัณฑ์ทางการแพทย์', '药品、保健品或医疗产品'),
                        opt('software', 'Software, apps or online services', 'ซอฟต์แวร์ แอปพลิเคชัน หรือบริการออนไลน์', '软件、应用程序或在线服务'),
                        opt('retail', 'Shops or online retail', 'ร้านค้าหรือการขายปลีกออนไลน์', '门店或网上零售'),
                        opt('hospitality', 'Restaurants, cafés or hotels', 'ร้านอาหาร คาเฟ่ หรือโรงแรม', '餐厅、咖啡馆或酒店'),
                        opt('business', 'Professional or business services', 'บริการวิชาชีพหรือบริการธุรกิจ', '专业或商业服务'),
                        opt('media', 'Education, media or entertainment', 'การศึกษา สื่อ หรือความบันเทิง', '教育、媒体或娱乐'),
                        opt('other', 'Something else', 'อื่น ๆ', '其他'),
                    ],
                },
                {
                    id: 'used_th', kind: 'single', label: l('Is the mark already in use in Thailand?', 'ปัจจุบันใช้เครื่องหมายนี้ในประเทศไทยแล้วหรือไม่', '该商标是否已在泰国使用？'),
                    options: [
                        opt('yes', 'Yes', 'ใช้แล้ว', '已使用'),
                        opt('soon', 'Not yet, launching soon', 'ยัง กำลังจะเปิดตัว', '尚未使用，计划推出'),
                        opt('no', 'No plans yet', 'ยังไม่มีแผน', '尚未使用，暂无计划'),
                    ],
                },
                {
                    id: 'used_by_others', kind: 'single', optional: true,
                    label: l('Is anyone else in Thailand already using or registering this mark?', 'มีผู้อื่นในประเทศไทยใช้หรือจดทะเบียนเครื่องหมายนี้อยู่แล้วหรือไม่', '泰国是否已有其他人在使用或注册该商标？'),
                    options: [
                        opt('yes', 'Yes', 'มี', '有'),
                        opt('no', 'No', 'ไม่มี', '没有'),
                        opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
                    ],
                },
            ],
        },
        {
            id: 'elsewhere', title: l('Protection elsewhere', 'การคุ้มครองในประเทศอื่น', '其他国家的保护'),
            questions: [
                { id: 'abroad', kind: 'single', label: l('Have you filed or registered the mark in another country?', 'คุณเคยยื่นหรือจดทะเบียนเครื่องหมายนี้ในประเทศอื่นหรือไม่', '您是否已在其他国家申请或注册该商标？'), options: yesNoUnsure(['เคย', 'ไม่เคย']) },
                {
                    id: 'abroad_where', kind: 'multi', optional: true, later: true, when: a => a.abroad === 'yes',
                    label: l('Where?', 'ประเทศใด', '在哪些国家或地区？'),
                    help: l('Optional. Choose all that apply.', 'ไม่บังคับ เลือกได้มากกว่าหนึ่งข้อ', '选填，可多选。'),
                    options: [PLACES.cn, PLACES.hk, PLACES.sg, PLACES.jp, PLACES.kr, PLACES.us, PLACES.uk, PLACES.eu, PLACES.au, PLACES.asean, PLACES.asia, PLACES.other],
                },
                {
                    id: 'abroad_when', kind: 'single', optional: true, when: a => a.abroad === 'yes',
                    label: l('When was it first filed there?', 'ยื่นคำขอครั้งแรกในต่างประเทศเมื่อใด', '首次在当地申请是什么时候？'),
                    options: [
                        opt('lt6m', 'Within the last 6 months', 'ภายใน 6 เดือนที่ผ่านมา', '最近6个月内'),
                        opt('gt6m', 'More than 6 months ago', 'มากกว่า 6 เดือนมาแล้ว', '6个月以前'),
                        opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
                    ],
                },
                {
                    id: 'deadline', kind: 'single', optional: true,
                    label: l('Any date we should work to?', 'มีกำหนดเวลาที่เราควรทราบหรือไม่', '是否有需要我们配合的时间节点？'),
                    help: l('A product launch, an investor meeting, a filing abroad.', 'เช่น การเปิดตัวสินค้า การประชุมนักลงทุน การยื่นคำขอในต่างประเทศ', '例如产品发布、投资人会议、海外申请。'),
                    options: [
                        opt('1m', 'Within a month', 'ภายใน 1 เดือน', '一个月内'),
                        opt('1-3m', 'In 1 to 3 months', '1–3 เดือน', '1至3个月内'),
                        opt('later', 'More than 3 months away', 'มากกว่า 3 เดือน', '3个月以后'),
                        opt('none', 'No fixed date', 'ไม่มีกำหนดเวลาแน่นอน', '没有固定日期'),
                    ],
                },
                NOTES,
            ],
        },
    ],
    evaluate: () => REVIEW,
}

// ─────────────────────────────────────────────────────────────── company set-up
const company: Prescreen = {
    key: 'company',
    short: l('Company set‑up', 'การจัดตั้งบริษัท', '公司设立'),
    slug: 'company-set-up',
    service: 'corporate',
    alsoFor: ['boi'],
    title: l('Company set‑up prescreen', 'แบบ⁠สอบ⁠ถาม⁠เบื้อง⁠ต้น การ⁠จัด⁠ตั้ง⁠บริษัท', '公司设立初步问卷'),
    intro: l(
        'Tell us about the business, including any Board of Investment (BOI) promotion you are considering: if we can act for you, we email you the fee for the structuring consultation.',
        'แจ้งข้อมูลธุรกิจของคุณ รวมถึงการขอรับการส่งเสริมจาก BOI ที่สนใจ หากรับดำเนิน⁠การได้ เราจะส่งอีเมลแจ้งค่า⁠บริการสำหรับการปรึกษาเรื่องโครงสร้าง',
        '请介绍您的业务（包括您考虑的 BOI 投资促进）：如能承接，我们通过电子邮件告知架构咨询的费用。',
    ),
    description: { en: 'Tell us about the business, including any BOI promotion you are considering: if we can act for you, we email you the fee for the structuring consultation.' },
    firstStep: l('structuring consultation', 'การปรึกษาเรื่องโครงสร้าง', '架构咨询'),
    steps: [
        {
            id: 'business', title: l('The business', 'ธุรกิจ', '业务'),
            questions: [
                {
                    id: 'activity', kind: 'multi', later: true,
                    label: l('What will the company do in Thailand?', 'บริษัทจะประกอบธุรกิจอะไรในประเทศไทย', '公司将在泰国从事哪些业务？'),
                    help: l('Choose all that apply.', 'เลือกได้มากกว่าหนึ่งข้อ', '可多选。'),
                    options: [
                        opt('trade', 'Buy and sell goods, import or export', 'ซื้อขายสินค้า นำเข้า หรือส่งออก', '买卖商品、进口或出口'),
                        opt('manufacture', 'Make goods in Thailand', 'ผลิตสินค้าในประเทศไทย', '在泰国生产商品'),
                        opt('services', 'Provide services to other businesses', 'ให้บริการแก่ธุรกิจอื่น', '为其他企业提供服务'),
                        opt('consumers', 'Sell to consumers: shops, restaurants or online', 'ขายให้ผู้บริโภค เช่น ร้านค้า ร้านอาหาร หรือออนไลน์', '面向消费者销售：门店、餐厅或网上'),
                        opt('digital', 'Software, apps or a digital platform', 'ซอฟต์แวร์ แอปพลิเคชัน หรือแพลตฟอร์มดิจิทัล', '软件、应用程序或数字平台'),
                        opt('regional', 'A regional office or headquarters for a group', 'สำนักงานภูมิภาคหรือสำนักงานใหญ่ของกลุ่มบริษัท', '集团的地区办事处或总部'),
                        opt('property', 'Hold or develop property', 'ถือครองหรือพัฒนาอสังหาริมทรัพย์', '持有或开发房地产'),
                        opt('other', 'Something else', 'อื่น ๆ', '其他'),
                    ],
                },
                {
                    id: 'timeline', kind: 'single', label: l('When do you want to start operating?', 'ต้องการเริ่มดำเนินธุรกิจเมื่อใด', '您希望何时开始运营？'),
                    options: [
                        opt('0-3m', 'Within 3 months', 'ภายใน 3 เดือน', '3个月内'),
                        opt('3-6m', '3–6 months', '3–6 เดือน', '3至6个月'),
                        opt('6-12m', '6–12 months', '6–12 เดือน', '6至12个月'),
                        opt('exploring', 'Exploring', 'อยู่ระหว่างศึกษาข้อมูล', '仍在了解阶段'),
                    ],
                },
            ],
        },
        {
            id: 'owners', title: l('Ownership', 'ผู้ถือหุ้น', '股权'),
            questions: [
                {
                    id: 'foreign_share', kind: 'single', label: l('How much of the company will foreign shareholders own?', 'ผู้ถือหุ้นต่างชาติจะถือหุ้นในสัดส่วนเท่าใด', '外国股东将持有多少股份？'),
                    options: [
                        opt('all', '100%', '100%', '100%'),
                        opt('majority', 'A majority, but not all', 'มากกว่าครึ่งหนึ่ง แต่ไม่ทั้งหมด', '过半数，但非全部'),
                        opt('half', 'Half or less', 'ครึ่งหนึ่งหรือน้อยกว่า', '一半或以下'),
                        opt('none', 'None', 'ไม่มี', '无'),
                        opt('unsure', 'Not decided', 'ยังไม่ได้ตัดสินใจ', '尚未决定'),
                    ],
                },
                {
                    id: 'parent_country', kind: 'single', optional: true,
                    label: l('Where is the parent or main shareholder based?', 'บริษัทแม่หรือผู้ถือหุ้นหลักตั้งอยู่ในประเทศใด', '母公司或主要股东位于哪个国家或地区？'),
                    options: [PLACES.cn, PLACES.hk, PLACES.sg, PLACES.jp, PLACES.kr, PLACES.us, PLACES.uk, PLACES.eu, PLACES.au, PLACES.asia, PLACES.other, opt('thai', 'Thailand', 'ไทย', '泰国')],
                },
                {
                    id: 'us_owner', kind: 'single', label: l('Will any shareholder be a US citizen or a US company?', 'มีผู้ถือหุ้นที่เป็นพลเมืองหรือบริษัทสหรัฐอเมริกาหรือไม่', '是否有股东为美国公民或美国公司？'),
                    help: l('Some treaties can affect foreign ownership; tell us if this may apply.', 'สนธิสัญญาบางฉบับอาจมีผลต่อการถือหุ้นของชาวต่างชาติ โปรดแจ้งให้เราทราบหากอาจเกี่ยวข้องกับคุณ', '某些条约可能影响外资持股；如可能适用，请告知我们。'),
                    options: yesNoUnsure(['มี', 'ไม่มี']),
                },
                { id: 'boi', kind: 'single', label: l('Are you interested in investment promotion from the Board of Investment (BOI)?', 'สนใจขอรับการส่งเสริมการ⁠ลงทุนจากสำนักงานคณะกรรมการส่งเสริมการ⁠ลงทุน (BOI) หรือไม่', '您是否有意申请泰国投资促进委员会（BOI）的投资促进？'), options: yesNoUnsure(['สนใจ', 'ไม่สนใจ']) },
                {
                    id: 'investment', kind: 'single', optional: true, when: a => a.boi === 'yes',
                    label: l('Planned investment', 'เงินลงทุนที่วางแผนไว้', '计划投资额'),
                    options: [
                        opt('lt10m', 'Under THB 10 million', 'ต่ำกว่า 10 ล้านบาท', '不满1000万泰铢'),
                        opt('10-50m', 'THB 10–50 million', '10–50 ล้านบาท', '1000万至5000万泰铢'),
                        opt('50-100m', 'THB 50–100 million', '50–100 ล้านบาท', '5000万至1亿泰铢'),
                        opt('100-500m', 'THB 100–500 million', '100–500 ล้านบาท', '1亿至5亿泰铢'),
                        opt('gt500m', 'Over THB 500 million', 'มากกว่า 500 ล้านบาท', '超过5亿泰铢'),
                        opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
                    ],
                },
            ],
        },
        {
            id: 'people', title: l('People', 'บุคลากร', '人员'),
            questions: [
                {
                    id: 'foreign_staff', kind: 'single', label: l('How many foreign staff will need work permits in the first year?', 'ในปีแรกจะมีพนักงานต่างชาติที่ต้องขอใบอนุญาตทำงานกี่คน', '第一年有多少外籍员工需要工作许可？'),
                    options: [
                        opt('0', 'None', 'ไม่มี', '无'),
                        opt('1-3', '1 to 3', '1–3 คน', '1至3人'),
                        opt('4+', '4 or more', '4 คนขึ้นไป', '4人或以上'),
                    ],
                },
                NOTES,
            ],
        },
    ],
    evaluate: () => REVIEW,
}

// ─────────────────────────────────────────────────────────────── work permit
const workPermit: Prescreen = {
    key: 'work-permit',
    short: l('Work permit and Non‑B visa', 'ใบ⁠อนุญาต⁠ทำงานและวีซ่า Non‑B', '工作许可与 Non‑B 签证'),
    slug: 'work-permit',
    service: 'immigration',
    title: l('Work permit and Non‑B visa prescreen', 'แบบ⁠สอบ⁠ถาม⁠เบื้อง⁠ต้น ใบ⁠อนุญาต⁠ทำงานและวีซ่า Non‑B', '工作许可与 Non‑B 签证初步问卷'),
    intro: l(
        'Tell us about the employer and the positions: if we can act for you, we email you the fee for the document review.',
        'แจ้งข้อมูลนายจ้างและตำแหน่งงาน หากรับดำเนิน⁠การได้ เราจะส่งอีเมลแจ้งค่า⁠บริการสำหรับการตรวจสอบเอกสาร',
        '请介绍雇主和职位的情况：如能承接，我们通过电子邮件告知文件审核的费用。',
    ),
    firstStep: l('document review', 'การตรวจสอบเอกสาร', '文件审核'),
    consentExtra: l('If my answers concern other people, I have told them or will tell them.', 'หากคำ⁠ตอบเกี่ยวกับบุคคลอื่น ข้าพเจ้าได้แจ้งหรือจะแจ้งให้บุคคลนั้นทราบ', '如回答涉及他人，本人已告知或将告知相关人员。'),
    steps: [
        {
            id: 'employer', title: l('The employer', 'นายจ้าง', '雇主'),
            questions: [
                {
                    id: 'employer_type', kind: 'single', label: l('What kind of employer is it?', 'นายจ้างเป็นนิติบุคคลประเภทใด', '雇主属于哪种类型？'),
                    options: [
                        opt('thai_co', 'A Thai limited company', 'บริษัทจำกัดในประเทศไทย', '泰国有限公司'),
                        opt('boi', 'A company promoted by the Board of Investment (BOI)', 'บริษัทที่ได้รับการส่งเสริมจากสำนักงานคณะกรรมการส่งเสริมการ⁠ลงทุน (BOI)', '获泰国投资促进委员会（BOI）促进的企业'),
                        opt('office', 'A representative or regional office', 'สำนักงานผู้แทนหรือสำนักงานภูมิภาค', '代表处或地区办事处'),
                        opt('not_yet', 'Not set up yet', 'ยังไม่ได้จัดตั้ง', '尚未设立'),
                        opt('other', 'Other', 'อื่น ๆ', '其他'),
                    ],
                },
                {
                    id: 'thai_staff', kind: 'single', label: l('How many Thai employees does it have?', 'มีพนักงานคนไทยกี่คน', '有多少泰籍员工？'),
                    when: a => a.employer_type !== 'not_yet',
                    options: [
                        opt('0-3', 'Fewer than 4', 'น้อยกว่า 4 คน', '少于4人'),
                        opt('4-7', '4–7', '4–7 คน', '4至7人'),
                        opt('8-11', '8–11', '8–11 คน', '8至11人'),
                        opt('12-19', '12–19', '12–19 คน', '12至19人'),
                        opt('20+', '20 or more', '20 คนขึ้นไป', '20人或以上'),
                        opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
                    ],
                },
                {
                    id: 'foreign_now', kind: 'single', optional: true, when: a => a.employer_type !== 'not_yet',
                    label: l('How many foreign employees does it already have?', 'ปัจจุบันมีพนักงานต่างชาติกี่คน', '目前已有多少外籍员工？'),
                    options: [
                        opt('0', 'None', 'ไม่มี', '无'),
                        opt('1-3', '1 to 3', '1–3 คน', '1至3人'),
                        opt('4-10', '4 to 10', '4–10 คน', '4至10人'),
                        opt('11+', 'More than 10', 'มากกว่า 10 คน', '超过10人'),
                        opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
                    ],
                },
                {
                    id: 'capital', kind: 'single', optional: true, when: a => a.employer_type !== 'not_yet',
                    label: l('Registered capital', 'ทุนจดทะเบียน', '注册资本'),
                    options: [
                        opt('lt2m', 'Under THB 2 million', 'ต่ำกว่า 2 ล้านบาท', '不满200万泰铢'),
                        opt('2-5m', 'THB 2 to 5 million', '2–5 ล้านบาท', '200万至500万泰铢'),
                        opt('5-10m', 'THB 5 to 10 million', '5–10 ล้านบาท', '500万至1000万泰铢'),
                        opt('gt10m', 'Over THB 10 million', 'มากกว่า 10 ล้านบาท', '超过1000万泰铢'),
                        opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
                    ],
                },
            ],
        },
        {
            id: 'employee', title: l('The foreign employees', 'ลูกจ้างต่างชาติ', '外籍员工'),
            questions: [
                {
                    id: 'foreign_count', kind: 'single', label: l('How many foreign employees need a work permit?', 'มีลูกจ้างต่างชาติที่ต้องขอใบอนุญาตทำงานกี่คน', '有多少外籍员工需要工作许可？'),
                    help: l('Please do not name the employees or identify them. Describe the position only.', 'กรุณาอย่าระบุชื่อหรือข้อมูลที่ระบุตัวลูกจ้าง ให้อธิบายเฉพาะตำแหน่งงาน', '请勿填写员工姓名或可识别其身份的信息，仅说明职位即可。'),
                    options: [
                        opt('1', '1', '1 คน', '1人'),
                        opt('2-3', '2–3', '2–3 คน', '2至3人'),
                        opt('4-10', '4–10', '4–10 คน', '4至10人'),
                        opt('11+', 'More than 10', 'มากกว่า 10 คน', '超过10人'),
                    ],
                },
                {
                    id: 'nationality', kind: 'multi', later: true,
                    label: l('Nationality', 'สัญชาติ', '国籍'),
                    help: l('Choose all that apply, if there are several.', 'หากมีหลายสัญชาติ เลือกได้มากกว่าหนึ่งข้อ', '如有多个国籍，可多选。'),
                    options: [PLACES.cn, PLACES.jp, PLACES.in, PLACES.kr, PLACES.sg, PLACES.us, PLACES.uk, PLACES.eu, PLACES.au, PLACES.asean, PLACES.asia, PLACES.other],
                },
                {
                    id: 'position', kind: 'multi', later: true,
                    label: l('What kind of position?', 'ตำแหน่งงานประเภทใด', '职位类型'),
                    help: l('Choose all that apply.', 'เลือกได้มากกว่าหนึ่งข้อ', '可多选。'),
                    options: [
                        opt('director', 'Director or managing director', 'กรรมการหรือกรรมการผู้จัดการ', '董事或总经理'),
                        opt('manager', 'Manager', 'ผู้จัดการ', '经理'),
                        opt('specialist', 'Specialist, engineer or technician', 'ผู้เชี่ยวชาญ วิศวกร หรือช่างเทคนิค', '专家、工程师或技术人员'),
                        opt('it', 'IT or software', 'ไอทีหรือซอฟต์แวร์', 'IT或软件'),
                        opt('sales', 'Sales or business development', 'ฝ่ายขายหรือพัฒนาธุรกิจ', '销售或业务拓展'),
                        opt('finance', 'Finance or accounting', 'การเงินหรือบัญชี', '财务或会计'),
                        opt('teacher', 'Teacher or trainer', 'ครูหรือผู้ฝึกอบรม', '教师或培训师'),
                        opt('other', 'Something else', 'อื่น ๆ', '其他'),
                    ],
                },
                {
                    id: 'location', kind: 'single', label: l('Where are they now?', 'ปัจจุบันลูกจ้างอยู่ที่ใด', '员工目前在哪里？'),
                    options: [
                        opt('in_th', 'In Thailand', 'อยู่ในประเทศไทย', '在泰国'),
                        opt('abroad', 'Outside Thailand', 'อยู่นอกประเทศไทย', '在泰国境外'),
                        opt('both', 'Some in Thailand, some abroad', 'บางส่วนอยู่ในประเทศไทย บางส่วนอยู่ต่างประเทศ', '部分在泰国，部分在境外'),
                    ],
                },
                {
                    id: 'current_visa', kind: 'multi', optional: true, when: a => a.location === 'in_th' || a.location === 'both',
                    label: l('Current visa type', 'ประเภทวีซ่าปัจจุบัน', '当前签证类型'),
                    help: l('Optional. Choose all that apply.', 'ไม่บังคับ เลือกได้มากกว่าหนึ่งข้อ', '选填，可多选。'),
                    options: [
                        opt('tourist', 'Tourist visa or visa exemption', 'วีซ่าท่องเที่ยวหรือการยกเว้นวีซ่า', '旅游签证或免签入境'),
                        opt('non_b', 'Non‑Immigrant B', 'Non‑Immigrant B', '非移民 B 类签证'),
                        opt('non_o', 'Non‑Immigrant O', 'Non‑Immigrant O', '非移民 O 类签证'),
                        opt('non_ed', 'Non‑Immigrant ED', 'Non‑Immigrant ED', '非移民 ED 类签证'),
                        opt('ltr_smart', 'LTR or SMART visa', 'วีซ่า LTR หรือ SMART', 'LTR 或 SMART 签证'),
                        opt('other', 'Another visa', 'วีซ่าประเภทอื่น', '其他签证'),
                        opt('unsure', 'Not sure', 'ไม่แน่ใจ', '不确定'),
                    ],
                },
            ],
        },
        {
            id: 'timing', title: l('Timing', 'กำหนดเวลา', '时间安排'),
            questions: [
                {
                    id: 'start', kind: 'single', label: l('When should work start?', 'ต้องการให้ลูกจ้างเริ่มงานเมื่อใด', '员工应何时开始工作？'),
                    options: [
                        opt('1m', 'Within a month', 'ภายใน 1 เดือน', '一个月内'),
                        opt('3m', 'In 1 to 3 months', '1–3 เดือน', '1至3个月内'),
                        opt('later', 'In more than 3 months', 'มากกว่า 3 เดือน', '3个月以后'),
                    ],
                },
                NOTES,
            ],
        },
    ],
    evaluate: () => REVIEW,
}

// ─────────────────────────────────────────────────────────────── notarial
const notarial: Prescreen = {
    key: 'notarial',
    short: l('Notarial certification', 'การ⁠รับ⁠รองเอกสาร', '文件认证'),
    slug: 'notarial-certification',
    service: 'notarial',
    title: l('Notarial certification prescreen', 'แบบ⁠สอบ⁠ถาม⁠เบื้อง⁠ต้น การ⁠รับ⁠รองเอกสาร', '文件认证初步问卷'),
    intro: l(
        'Tell us about your documents: if we can act for you, we email you the fee for the certification appointment.',
        'แจ้งข้อมูลเอกสารของคุณ หากรับดำเนิน⁠การได้ เราจะส่งอีเมลแจ้งค่า⁠บริการสำหรับการนัดหมายรับรองเอกสาร',
        '请介绍您的文件：如能承接，我们通过电子邮件告知认证预约的费用。',
    ),
    firstStep: l('certification appointment', 'การนัดหมายรับรองเอกสาร', '认证预约'),
    steps: [
        {
            id: 'documents', title: l('The documents', 'เอกสาร', '文件'),
            questions: [
                {
                    id: 'doc_types', kind: 'multi', label: l('Which documents need certifying?', 'เอกสารใดที่ต้องรับรอง', '哪些文件需要认证？'),
                    options: [
                        opt('poa', 'Power of attorney', 'หนังสือมอบอำนาจ', '授权书'),
                        opt('company', 'Company documents', 'เอกสารบริษัท', '公司文件'),
                        opt('personal', 'Personal documents', 'เอกสารส่วนบุคคล', '个人文件'),
                        opt('copies', 'Copies of originals', 'สำเนาเอกสารต้นฉบับ', '原件副本'),
                        opt('statement', 'A sworn statement or affidavit', 'คำให้การหรือคำยืนยันภายใต้คำสาบาน', '宣誓声明'),
                        opt('other', 'Other', 'อื่น ๆ', '其他'),
                    ],
                },
                {
                    id: 'count', kind: 'single', label: l('How many documents?', 'จำนวนเอกสาร', '文件数量'),
                    options: [
                        opt('1', 'One', '1 ฉบับ', '1份'),
                        opt('2-5', '2 to 5', '2–5 ฉบับ', '2至5份'),
                        opt('6+', '6 or more', '6 ฉบับขึ้นไป', '6份或以上'),
                    ],
                },
            ],
        },
        {
            id: 'use', title: l('Where they will be used', 'สถานที่ใช้เอกสาร', '使用地'),
            questions: [
                {
                    id: 'country', kind: 'multi', later: true,
                    label: l('Country where the documents will be used', 'ประเทศที่จะใช้เอกสาร', '文件使用的国家'),
                    help: l('Choose all that apply.', 'เลือกได้มากกว่าหนึ่งข้อ', '可多选。'),
                    options: [PLACES.cn, PLACES.hk, PLACES.sg, PLACES.jp, PLACES.kr, PLACES.in, PLACES.us, PLACES.uk, PLACES.eu, PLACES.au, PLACES.asean, PLACES.asia, PLACES.other],
                },
                {
                    id: 'legalisation', kind: 'single', label: l('Has the receiving authority asked for legalisation by a ministry or embassy?', 'หน่วยงานผู้รับเอกสารกำหนดให้รับรองโดยกระทรวงหรือสถานทูตหรือไม่', '接收机构是否要求经外交部或使馆认证？'),
                    options: yesNoUnsure(['กำหนด', 'ไม่ได้กำหนด']),
                },
                {
                    id: 'signer', kind: 'single', label: l('Can the person signing come to our Bangkok office?', 'ผู้ลงนามสามารถมาที่สำนักงานของเราในกรุงเทพฯ ได้หรือไม่', '签署人能否到我们的曼谷办公室？'),
                    options: yesNoUnsure(['ได้', 'ไม่ได้'], ['能', '不能']),
                },
                NOTES,
            ],
        },
    ],
    evaluate: () => REVIEW,
}

export const PRESCREENS: Prescreen[] = [ltr, trademark, company, workPermit, notarial]

export function prescreenBySlug(slug: string) {
    return PRESCREENS.find(p => p.slug === slug)
}

export function prescreensForService(serviceKey: string) {
    return PRESCREENS.filter(p => p.service === serviceKey || p.alsoFor?.includes(serviceKey))
}

/** Steps and questions that apply to these answers. */
export function visibleSteps(p: Prescreen, a: Answers) {
    return p.steps
        .filter(s => !s.when || s.when(a))
        .map(s => ({ ...s, questions: s.questions.filter(q => !q.when || q.when(a)) }))
        .filter(s => s.questions.length > 0)
}

/** Only the answers to questions on the visible path, so nothing left over from another route is sent or read. */
export function visibleAnswers(p: Prescreen, a: Answers): Answers {
    const out: Answers = {}
    for (const s of visibleSteps(p, a)) for (const q of s.questions) if (a[q.id] !== undefined) out[q.id] = a[q.id]
    return out
}

/** An answer as the visitor saw it, or '' when there is none. */
export function answerText(q: Question, v: string | string[] | undefined, locale: LocaleKey): string {
    if (q.kind === 'text') return typeof v === 'string' ? v.trim() : ''
    return ([] as string[]).concat(v ?? [])
        .map(x => q.options.find(o => o.value === x)?.label[locale] ?? x)
        .join(locale === 'cn' ? '；' : '; ')
}

/** Server and client share this: true when every required visible question has a valid answer. */
export function validate(p: Prescreen, a: Answers): { ok: true } | { ok: false; missing: string[] } {
    const missing: string[] = []
    for (const s of visibleSteps(p, a)) {
        for (const q of s.questions) {
            const v = a[q.id]
            if (q.kind === 'single') {
                if (typeof v !== 'string' || !q.options.some(o => o.value === v)) { if (!q.optional || v !== undefined) missing.push(q.id) }
            } else if (q.kind === 'multi') {
                const ok = Array.isArray(v) && v.length > 0 && v.every(x => q.options.some(o => o.value === x))
                if (!ok && !q.optional) missing.push(q.id)
            } else {
                const ok = typeof v === 'string' && v.trim().length > 0 && v.length <= (q.max ?? 500)
                if (!ok && !(q.optional && (v === undefined || (typeof v === 'string' && v.trim() === '')))) missing.push(q.id)
            }
        }
    }
    return missing.length ? { ok: false, missing } : { ok: true }
}
