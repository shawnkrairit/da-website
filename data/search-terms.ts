import type { LocaleKey } from './practices'

type L = Record<LocaleKey, string>

/**
 * Words a visitor may type for a service, beyond its own title. They are matched in every language
 * and never shown. Titles and sub-services are indexed already, so only add what they do not say.
 */
export const SERVICE_TERMS: Record<string, string[]> = {
    corporate: [
        'company registration', 'set up a company', 'setup', 'incorporation', 'FBL', 'foreign business license', 'FBA',
        'M&A', 'mergers and acquisitions', 'shareholders agreement', 'joint venture', 'nominee', 'limited company', 'contract',
        'จดบริษัท', 'เปิดบริษัท', 'จัดตั้งบริษัท', 'คนต่างด้าว', 'ผู้ถือหุ้น', 'ควบรวม', 'ร่วมทุน', 'จดทะเบียนบริษัท', 'สัญญา', 'ร่างสัญญา',
        '注册公司', '开公司', '设立公司', '外商', '股东', '并购', '合资', '代持', '合同', '外商独资', '外资公司', '外资企业', '外商经营许可证', '营业执照',
    ],
    boi: [
        'BOI', 'board of investment', 'investment promotion', 'tax holiday', 'EEC', 'OSSC', 'promotion certificate',
        'บีโอไอ', 'ส่งเสริมการลงทุน', 'บัตรส่งเสริม', 'อีอีซี',
        '投资促进', '税收优惠', '东部经济走廊', '投资优惠',
    ],
    realestate: [
        'condo', 'condominium', 'apartment', 'house', 'villa', 'land', 'lease', 'rent', 'buy property', 'developer',
        'คอนโด', 'ห้องชุด', 'บ้าน', 'ที่ดิน', 'เช่า', 'ซื้อขายที่ดิน', 'ก่อสร้าง',
        '公寓', '房产', '买房', '土地', '租赁', '别墅', '房地产', '房产过户', '过户', '产权', '地契',
    ],
    banking: [
        'fintech', 'crypto', 'cryptocurrency', 'digital asset', 'loan', 'lending', 'securities', 'SEC', 'bank of thailand', 'foreign exchange',
        'ธนาคาร', 'ฟินเทค', 'คริปโต', 'สินเชื่อ', 'เงินกู้', 'หลักทรัพย์', 'ก.ล.ต.', 'ธปท.',
        '银行', '金融科技', '加密货币', '贷款', '证券', '外汇', '数字资产',
    ],
    immigration: [
        'visa', 'work permit', 'WP', 'Non-B', 'Non B', 'LTR', 'DTV', '90 day report', 'TM30', 'TM.30', 'TM47', 're-entry',
        'retirement', 'digital nomad', 'expat', 'relocation', 'immigration bureau',
        'วีซ่า', 'ใบอนุญาตทำงาน', 'เวิร์คเพอร์มิต', 'ตม.', 'รายงานตัว', 'ต่างชาติ', 'เกษียณ', 'ต่างด้าว', 'แรงงานต่างด้าว',
        '签证', '工作证', '工作许可', '工签', '移民局', '报到', '养老', '长期居留', '外派', '工作签证', '劳务签', '回头签', '再入境许可', '退休签证', '续签',
        'spouse visa', 'marriage visa', 'thai wife', 'thai husband', 'Non-O', 'Non O', 'O-A', 'elite visa', 'thailand elite', 'blacklist', 'black list', 'entry ban',
        'naturalisation', 'naturalization', 'citizenship', 'visa extension', 'change employer', 'new employer',
        'วีซ่าแต่งงาน', 'วีซ่าคู่สมรส', 'ภรรยาคนไทย', 'สามีคนไทย', 'วีซ่าอีลิท', 'ไทยแลนด์อีลิท', 'แบล็คลิสต์', 'โอเวอร์สเตย์', 'ต่อวีซ่า', 'ขอสัญชาติไทย', 'แปลงสัญชาติ', 'ใบรับรองความประพฤติ', 'เปลี่ยนนายจ้าง',
        '结婚签证', '配偶签证', '泰国配偶', '精英签证', '泰国精英卡', '黑名单', '禁止入境', '入籍', '泰国国籍', '无犯罪记录证明', '签证延期', '换雇主',
    ],
    employment: [
        'labour', 'labor', 'hire', 'hiring', 'severance', 'dismissal', 'termination', 'redundancy', 'layoff', 'employment contract', 'non-compete', 'HR',
        'แรงงาน', 'จ้างงาน', 'เลิกจ้าง', 'ค่าชดเชย', 'สัญญาจ้าง', 'ลูกจ้าง', 'นายจ้าง', 'ไล่ออก',
        '劳动', '雇佣', '解雇', '辞退', '遣散费', '劳动合同', '裁员', '员工', '劳动仲裁', '开除',
    ],
    ip: [
        'trademark', 'trade mark', 'brand', 'logo', 'patent', 'design', 'copyright', 'trade secret', 'counterfeit', 'fake goods', 'Madrid', 'IP', 'DIP',
        'เครื่องหมายการค้า', 'แบรนด์', 'โลโก้', 'สิทธิบัตร', 'ลิขสิทธิ์', 'ของปลอม', 'ละเมิด', 'กรมทรัพย์สินทางปัญญา',
        '商标', '品牌', '专利', '外观设计', '版权', '著作权', '假冒', '侵权', '马德里', '商标抢注', '抢注', '海关备案', '盗版',
    ],
    pdpa: [
        'PDPA', 'GDPR', 'privacy', 'personal data', 'data protection', 'DPO', 'data breach', 'consent',
        'ข้อมูลส่วนบุคคล', 'พีดีพีเอ', 'ความเป็นส่วนตัว', 'ข้อมูลรั่วไหล', 'ความยินยอม',
        '个人信息', '个人数据', '数据保护', '隐私', '数据泄露',
    ],
    tax: [
        'VAT', 'withholding tax', 'income tax', 'corporate tax', 'transfer pricing', 'double tax treaty', 'DTA', 'revenue department', 'tax refund',
        'ภาษี', 'สรรพากร', 'ภาษีเงินได้', 'หัก ณ ที่จ่าย', 'แวต', 'ภาษีมูลค่าเพิ่ม', 'ราคาโอน',
        '税', '税务局', '增值税', '预提税', '所得税', '转让定价', '避免双重征税',
    ],
    litigation: [
        'court', 'lawsuit', 'sue', 'sued', 'dispute', 'case', 'arbitration', 'mediation', 'settlement', 'appeal', 'debt', 'debt collection', 'unpaid invoice', 'not paid', 'breach of contract',
        'คดี', 'คดีความ', 'ฟ้อง', 'ฟ้องร้อง', 'ศาล', 'ข้อพิพาท', 'อนุญาโตตุลาการ', 'ไกล่เกลี่ย', 'อุทธรณ์', 'หนี้', 'ทวงหนี้', 'ลูกหนี้', 'ลูกหนี้ไม่จ่าย', 'เช็คเด้ง', 'ผิดสัญญา', 'โดนฟ้อง', 'ถูกฟ้อง',
        '诉讼', '打官司', '起诉', '法院', '仲裁', '调解', '纠纷', '争议', '上诉', '欠款', '追债', '讨债', '债务', '律师函', '官司', '违约',
    ],
    notarial: [
        'notary', 'notarize', 'notarise', 'notary public', 'certified copy', 'power of attorney', 'POA', 'affidavit', 'apostille', 'legalization', 'legalisation',
        'โนตารี', 'รับรองเอกสาร', 'รับรองสำเนา', 'รับรองลายมือชื่อ', 'มอบอำนาจ', 'นิติกรณ์',
        '公证', '认证', '授权书', '委托书', '宣誓', '副本', '领事认证', '海牙认证', '翻译认证', '委托公证',
    ],
}

/** The same for the online prescreens, by slug. */
export const PRESCREEN_TERMS: Record<string, string[]> = {
    'ltr-visa': [
        'LTR', 'long term resident', 'long-term resident', 'retirement', 'retire', 'visa', 'wealthy pensioner', 'remote work',
        'วีซ่า', 'พำนักระยะยาว', 'เกษียณ', 'แบบประเมิน',
        '签证', '长期居留', '退休', '养老',
    ],
    'trademark-registration': [
        'trademark', 'trade mark', 'brand', 'logo', 'register a mark',
        'เครื่องหมายการค้า', 'จดเครื่องหมาย', 'แบรนด์', 'โลโก้',
        '商标', '注册商标', '品牌',
    ],
    'company-set-up': [
        'company registration', 'set up a company', 'setup', 'incorporation', 'BOI', 'start a business',
        'จดบริษัท', 'เปิดบริษัท', 'จัดตั้งบริษัท', 'เริ่มธุรกิจ', 'จดทะเบียนบริษัท',
        '注册公司', '开公司', '设立公司', '创业', '公司注册', '外商独资', '外资公司',
    ],
    'work-permit': [
        'WP', 'Non-B', 'Non B', 'visa', 'work visa', 'hire a foreigner',
        'เวิร์คเพอร์มิต', 'ใบอนุญาตทำงาน', 'วีซ่าทำงาน', 'จ้างต่างชาติ', 'แรงงานต่างด้าว',
        '工作证', '工签', '工作签证', '工作许可', '劳务签',
    ],
    'notarial-certification': [
        'notary', 'notarize', 'notarise', 'certified copy', 'power of attorney', 'POA',
        'โนตารี', 'รับรองสำเนา', 'รับรองลายมือชื่อ', 'มอบอำนาจ',
        '公证', '认证', '授权书', '委托书',
    ],
}

/** The same for the sectors, by key (data/sectors.ts). */
export const SECTOR_TERMS: Record<string, string[]> = {
    manufacturing: ['factory', 'factory licence', 'factory license', 'plant', 'machinery', 'โรงงาน', 'เครื่องจักร', '工厂', '设备'],
    automotive: ['car', 'cars', 'vehicle', 'EV', 'distribution agreement', 'รถยนต์', 'ยานยนต์', 'รถยนต์ไฟฟ้า', '汽车', '电动车', '经销'],
}

/** The pages that are not a service, prescreen or article. `terms` as above. */
export const PAGES: { href: string; title: L; terms: string[] }[] = [
    {
        href: '/prepare/work-permit',
        title: { en: 'Work permit: what to prepare', th: 'ใบอนุญาตทำงาน: เอกสารที่ต้องเตรียม', cn: '工作许可：需准备的文件' },
        terms: ['work permit documents', 'work permit checklist', 'WP.46', 'บต.25', 'บต.46', 'medical certificate', 'เอกสารใบอนุญาตทำงาน', 'ต่ออายุใบอนุญาตทำงาน', '工作许可文件', '工作证'],
    },
    {
        href: '/prepare/company-set-up',
        title: { en: 'Company set-up: what to prepare', th: 'จัดตั้งบริษัท: เอกสารที่ต้องเตรียม', cn: '设立公司：需准备的文件' },
        terms: ['company registration documents', 'register a company', 'DBD Biz Regist', 'memorandum of association', 'promoters', 'จดทะเบียนบริษัท', 'เอกสารจัดตั้งบริษัท', 'หนังสือบริคณห์สนธิ', '注册公司', '公司注册文件'],
    },
    {
        href: '/prepare/trademark-registration',
        title: { en: 'Trademark registration: what to prepare', th: 'จดทะเบียนเครื่องหมายการค้า: เอกสารที่ต้องเตรียม', cn: '商标注册：需准备的文件' },
        terms: ['trademark documents', 'trademark application', 'power of attorney trademark', 'priority claim', 'จดเครื่องหมายการค้า', 'เอกสารจดทะเบียนเครื่องหมายการค้า', 'ก.01', '商标申请文件', '注册商标'],
    },
    {
        href: '/urgent',
        title: { en: 'Urgent matter?', th: 'มีเรื่องเร่งด่วน?', cn: '有紧急事务？' },
        terms: ['urgent', 'emergency', 'arrest', 'detained', 'police', 'court date', 'summons', 'overstay', 'deadline', 'ด่วน', 'ฉุกเฉิน', 'ถูกจับ', 'หมายเรียก', 'อยู่เกินกำหนด', '紧急', '被捕', '传票', '逾期居留'],
    },
    {
        href: '/start',
        title: { en: 'Find the right service', th: 'ค้นหาบริการที่ตรงกับเรื่องของคุณ', cn: '查找对应的服务' },
        terms: ['not sure', 'help', 'start', 'ไม่แน่ใจ', 'เริ่มต้น', '不确定', '帮助'],
    },
    {
        href: '/expertise',
        title: { en: 'All services', th: 'บริการทั้งหมด', cn: '全部服务' },
        terms: ['expertise', 'practice areas', 'what we do', 'บริการของเรา', '业务领域'],
    },
    {
        href: '/expertise#sectors',
        title: { en: 'Sectors', th: 'กลุ่มอุตสาหกรรม', cn: '服务行业' },
        terms: ['industries', 'industry', 'อุตสาหกรรม', '行业', '产业'],
    },
    {
        href: '/about',
        title: { en: 'About the firm', th: 'เกี่ยวกับสำนักงาน', cn: '关于本所' },
        terms: ['about us', 'history', '1986', 'law firm', 'Dej-Udom', 'Dejudom', 'เดชอุดม', 'ประวัติ', '2529', '关于我们', '律所', '历史'],
    },
    {
        href: '/about/founder',
        title: { en: 'The founder', th: 'ผู้ก่อตั้ง', cn: '创始人' },
        terms: [
            'Prof. Dej-Udom Krairit', 'Dejudom', 'professor', 'founder',
            // always with พิเศษ; the plain name and the spoken title also lead here
            'ศาสตราจารย์พิเศษเดชอุดม ไกรฤทธิ์', 'ศ.พิเศษเดชอุดม ไกรฤทธิ์', 'เดชอุดม ไกรฤทธิ์', 'อาจารย์เดชอุดม', 'นายกสภาทนายความ', 'สภาทนายความ',
            '教授',
        ],
    },
    {
        href: '/about/people',
        title: { en: 'People', th: 'บุคลากร', cn: '团队' },
        terms: ['team', 'lawyers', 'partners', 'associates', 'staff', 'ทีมงาน', 'ทนายความ', 'หุ้นส่วน', '律师', '合伙人', '成员'],
    },
    {
        href: '/insight',
        title: { en: 'Insights', th: 'บทความ', cn: '专业文章' },
        terms: ['articles', 'guides', 'news', 'publications', 'ข่าว', 'คู่มือ', '文章', '指南', '新闻'],
    },
    {
        href: '/careers',
        title: { en: 'Careers', th: 'ร่วมงานกับเรา', cn: '加入我们' },
        terms: ['jobs', 'vacancies', 'internship', 'apply', 'recruitment', 'สมัครงาน', 'ฝึกงาน', 'ตำแหน่งงาน', '招聘', '职位', '实习'],
    },
    {
        href: '/contact',
        title: { en: 'Contact us', th: 'ติดต่อเรา', cn: '联系我们' },
        terms: [
            'address', 'map', 'phone', 'telephone', 'email', 'office hours', 'enquiry', 'inquiry',
            'ที่อยู่', 'แผนที่', 'โทรศัพท์', 'อีเมล', 'เวลาทำการ', '地址', '电话', '邮箱', '地图', '咨询', '办公时间',
            // no fee is published: the question leads to the firm
            'fee', 'fees', 'cost', 'price', 'how much', 'quote', 'ค่าทนาย', 'ค่าปรึกษา', 'ค่าบริการ', 'ค่าใช้จ่าย', 'ราคา', '律师费', '费用', '收费', '报价',
        ],
    },
    {
        href: '/legal',
        title: { en: 'Legal notice', th: 'ประกาศทางกฎหมาย', cn: '法律声明' },
        terms: ['disclaimer', 'confidential', 'scam', 'ข้อจำกัดความรับผิด', 'ความลับ', '免责声明', '保密'],
    },
    {
        href: '/privacy-policy',
        title: { en: 'Privacy policy', th: 'นโยบายความเป็นส่วนตัว', cn: '隐私政策' },
        terms: ['personal data', 'data protection', 'ข้อมูลส่วนบุคคล', '个人信息', '个人数据'],
    },
    {
        href: '/terms-of-use',
        title: { en: 'Terms of use', th: 'ข้อกำหนดการใช้งาน', cn: '使用条款' },
        terms: ['terms and conditions', 'เงื่อนไข', '条款'],
    },
]

/** An English title (an article, a part of a service) with the word on the left is also found by the words on the right. */
export const TITLE_WORDS: [string, string[]][] = [
    ['trademark', ['เครื่องหมายการค้า', '商标']],
    ['patent', ['สิทธิบัตร', '专利']],
    ['visa', ['วีซ่า', '签证']],
    ['LTR', ['พำนักระยะยาว', '长期居留']],
    ['90-day', ['รายงานตัว', '报到']],
    ['re-entry', ['กลับเข้าประเทศ', '回头签', '再入境许可']],
    ['deportation', ['เนรเทศ', '驱逐出境', '递解出境']],
    ['employer', ['นายจ้าง', 'แรงงาน', '雇主', '劳动']],
    ['BOI', ['บีโอไอ', 'ส่งเสริมการลงทุน', '投资促进']],
    ['foreign business', ['ธุรกิจของคนต่างด้าว', '外商经营']],
    ['foreign investor', ['นักลงทุนต่างชาติ', '外国投资者']],
    ['nominee', ['นอมินี', 'ถือหุ้นแทน', '代持']],
    ['tax', ['ภาษี', '税']],
    ['VAT', ['ภาษีมูลค่าเพิ่ม', '增值税']],
    ['customs', ['ศุลกากร', '海关', '关税']],
    ['import', ['นำเข้า', '进口']],
    ['export', ['ส่งออก', '出口']],
    ['land', ['ที่ดิน', '土地']],
    ['arbitration', ['อนุญาโตตุลาการ', '仲裁']],
    ['data', ['ข้อมูล', '数据']],
    ['cabinet', ['คณะรัฐมนตรี', 'ครม.', '内阁']],
]
