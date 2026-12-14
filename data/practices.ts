import {
    Plane,
    Fingerprint,
    Building2,
    Scale,
    Users,
    ShieldCheck,
    Receipt,
    Building,
    Landmark,
    TrendingUp,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type LocaleKey = 'en' | 'th' | 'cn'

type LocaleContent = { title: string; description: string }

export type Practice = {
    key: string
    icon: LucideIcon
    content: Record<LocaleKey, LocaleContent>
}

export const PRACTICES: Practice[] = [
    {
        key: 'immigration',
        icon: Plane,
        content: {
            en: {
                title: 'Immigration & work permits',
                description: 'Work permits and visas for foreign nationals in Thailand: business, LTR, DTV, retirement and Thai family visas, BOI & OSSC processing, extensions, 90-day reporting, overstays and personal documents.',
            },
            th: {
                title: 'วีซ่าและใบอนุญาตทำงาน',
                description: 'ใบอนุญาตทำงานและวีซ่าสำหรับชาวต่างชาติในประเทศไทย ได้แก่ วีซ่าธุรกิจ วีซ่า LTR วีซ่า DTV วีซ่าเกษียณอายุ และวีซ่าคู่สมรสคนไทย การยื่นเรื่องผ่าน BOI และศูนย์ OSSC การขยายระยะเวลาพำนัก การรายงานตัว 90 วัน การอยู่เกินกำหนด และเอกสารส่วนบุคคล',
            },
            cn: {
                title: '移民与工作许可',
                description: '为在泰外籍人士办理工作许可及各类签证：商务签证、LTR、DTV、退休签证及泰国配偶签证，BOI及OSSC申请、延期居留、90天报到、逾期居留及个人文件。',
            },
        },
    },
    {
        key: 'ip',
        icon: Fingerprint,
        content: {
            en: {
                title: 'Intellectual property',
                description: 'Trademarks, patents, copyright and trade secrets: registration, enforcement, licensing and portfolio management.',
            },
            th: {
                title: 'ทรัพย์สินทางปัญญา',
                description: 'เครื่องหมายการค้า สิทธิบัตร ลิขสิทธิ์ และความลับทางการค้า: การจดทะเบียน การบังคับสิทธิ การอนุญาตให้ใช้สิทธิ และการบริหารพอร์ตโฟลิโอ',
            },
            cn: {
                title: '知识产权',
                description: '商标、专利、版权及商业秘密的注册、维权、许可及组合管理。',
            },
        },
    },
    {
        key: 'corporate',
        icon: Building2,
        content: {
            en: {
                title: 'Corporate & M&A',
                description: 'Market entry, company formation, Foreign Business Licence, mergers & acquisitions, joint ventures and corporate governance.',
            },
            th: {
                title: 'กฎหมายบริษัทและการควบรวมกิจการ',
                description: 'การเข้าสู่ตลาด การจัดตั้งบริษัท ใบอนุญาตประกอบธุรกิจของคนต่างด้าว การควบรวมและซื้อกิจการ การร่วมทุน และการกำกับดูแลกิจการ',
            },
            cn: {
                title: '公司及并购',
                description: '市场准入、公司设立、外商经营许可证、并购、合资企业及公司治理。',
            },
        },
    },
    {
        key: 'litigation',
        icon: Scale,
        content: {
            en: {
                title: 'Litigation, mediation & ADR',
                description: 'Commercial litigation across Thai courts, domestic and international arbitration, and structured mediation.',
            },
            th: {
                title: 'คดีความและการระงับข้อพิพาท',
                description: 'การดำเนินคดีพาณิชย์ในศาลไทย อนุญาโตตุลาการในประเทศและระหว่างประเทศ และการไกล่เกลี่ยข้อพิพาท',
            },
            cn: {
                title: '诉讼、调解与替代争议解决',
                description: '在泰国各级法院代理商事诉讼，处理国内及国际仲裁，以及结构性调解。',
            },
        },
    },
    {
        key: 'employment',
        icon: Users,
        content: {
            en: {
                title: 'Employment & labour law',
                description: 'Employment contracts, termination & severance, Labour Court litigation, non-compete enforcement and workforce restructuring.',
            },
            th: {
                title: 'กฎหมายแรงงานและการจ้างงาน',
                description: 'สัญญาจ้างงาน การเลิกจ้างและค่าชดเชย การดำเนินคดีในศาลแรงงาน การบังคับใช้ข้อตกลงห้ามประกอบกิจการแข่งขัน และการปรับโครงสร้างบุคลากร',
            },
            cn: {
                title: '劳动与雇佣法',
                description: '劳动合同、终止雇佣与遣散费、劳动法院诉讼、竞业限制执行及人员重组。',
            },
        },
    },
    {
        key: 'pdpa',
        icon: ShieldCheck,
        content: {
            en: {
                title: 'Data privacy & PDPA',
                description: 'PDPA compliance programmes, DPO appointment advice, breach response, cross-border data transfers and privacy impact assessments.',
            },
            th: {
                title: 'การคุ้มครองข้อมูลส่วนบุคคลและ PDPA',
                description: 'โปรแกรมการปฏิบัติตาม PDPA การให้คำปรึกษาเรื่องการแต่งตั้ง DPO การรับมือเหตุข้อมูลรั่วไหล การโอนข้อมูลข้ามพรมแดน และการประเมินผลกระทบด้านความเป็นส่วนตัว',
            },
            cn: {
                title: '数据隐私与PDPA',
                description: 'PDPA合规方案、DPO任命咨询、数据泄露应对、跨境数据传输及隐私影响评估。',
            },
        },
    },
    {
        key: 'tax',
        icon: Receipt,
        content: {
            en: {
                title: 'Taxation',
                description: 'Corporate tax planning, transfer pricing, international tax & DTA planning, tax disputes, VAT and expatriate tax structuring.',
            },
            th: {
                title: 'กฎหมายภาษี',
                description: 'การวางแผนภาษีนิติบุคคล การกำหนดราคาโอน การวางแผนภาษีระหว่างประเทศและอนุสัญญาภาษีซ้อน ข้อพิพาทด้านภาษี ภาษีมูลค่าเพิ่ม และการวางแผนภาษีสำหรับชาวต่างชาติ',
            },
            cn: {
                title: '税务',
                description: '企业税务筹划、转让定价、国际税务及税收协定规划、税务争议、增值税及外籍人员税务架构。',
            },
        },
    },
    {
        key: 'realestate',
        icon: Building,
        content: {
            en: {
                title: 'Real estate & property',
                description: 'Condominium acquisition, leasehold structuring, property due diligence, commercial property and construction matters.',
            },
            th: {
                title: 'กฎหมายอสังหาริมทรัพย์',
                description: 'การซื้อคอนโดมิเนียม การจัดโครงสร้างสิทธิเช่า การตรวจสอบวิเคราะห์สถานะ อสังหาริมทรัพย์เชิงพาณิชย์ และงานก่อสร้าง',
            },
            cn: {
                title: '房地产',
                description: '公寓购置、租赁权结构安排、房地产尽职调查、商业地产及建筑事务。',
            },
        },
    },
    {
        key: 'banking',
        icon: Landmark,
        content: {
            en: {
                title: 'Banking & finance',
                description: 'Loan and security documentation, enforcement of loan debts, and financial regulation.',
            },
            th: {
                title: 'กฎหมายธนาคารและการเงิน',
                description: 'เอกสารสินเชื่อและหลักประกัน การบังคับชำระหนี้เงินกู้ และกฎระเบียบทางการเงิน',
            },
            cn: {
                title: '银行与金融',
                description: '贷款及担保文件的准备、贷款债权的执行，以及金融监管事务。',
            },
        },
    },
    {
        key: 'boi',
        icon: TrendingUp,
        content: {
            en: {
                title: 'BOI & investment promotion',
                description: 'BOI application strategy, post-promotion compliance, OSSC immigration, EEC & special zone incentives and audit defence.',
            },
            th: {
                title: 'BOI และการส่งเสริมการลงทุน',
                description: 'การวางแผนขอรับการส่งเสริมจาก BOI การปฏิบัติตามเงื่อนไขหลังได้รับการส่งเสริม วีซ่าและใบอนุญาตทำงานผ่าน OSSC สิทธิประโยชน์ใน EEC และการชี้แจงเมื่อถูกตรวจสอบ',
            },
            cn: {
                title: 'BOI与投资促进',
                description: 'BOI申请策略、获批后合规、OSSC移民事务、EEC及特区优惠、审查应对。',
            },
        },
    },
]
