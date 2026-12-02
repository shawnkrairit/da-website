import type { LocaleKey } from './practices'

type LocaleContent = { name: string; detail: string }

export type Sector = {
    key: string
    content: Record<LocaleKey, LocaleContent>
}

export const SECTORS: Sector[] = [
    {
        key: 'manufacturing',
        content: {
            en: {
                name: 'Manufacturing',
                detail: 'BOI investment promotion, factory licensing, employment compliance, protection of industrial designs, and supply agreements.',
            },
            th: {
                name: 'ภาคการผลิต',
                detail: 'การส่งเสริมการลงทุน BOI ใบอนุญาตโรงงาน การปฏิบัติตามกฎหมายแรงงาน การคุ้มครองการออกแบบผลิตภัณฑ์ และสัญญาในห่วงโซ่อุปทาน',
            },
            cn: {
                name: '制造业',
                detail: 'BOI投资促进、工厂许可、劳工合规、工业品外观设计保护及供应链协议。',
            },
        },
    },
    {
        key: 'automotive',
        content: {
            en: {
                name: 'Automotive',
                detail: 'Regulatory compliance, joint ventures, distributor agreements, and incentive applications for electric-vehicle projects.',
            },
            th: {
                name: 'อุตสาหกรรมยานยนต์',
                detail: 'การปฏิบัติตามกฎระเบียบ การร่วมทุน สัญญาผู้จัดจำหน่าย และการขอรับสิทธิประโยชน์สำหรับโครงการยานยนต์ไฟฟ้า',
            },
            cn: {
                name: '汽车行业',
                detail: '法规合规、合资安排、经销商协议，以及电动汽车项目的优惠申请。',
            },
        },
    },
    {
        key: 'lifesciences',
        content: {
            en: {
                name: 'Life sciences & healthcare',
                detail: 'Thai FDA registration, clinical trial agreements and patent protection.',
            },
            th: {
                name: 'วิทยาศาสตร์เพื่อชีวิตและการดูแลสุขภาพ',
                detail: 'การขึ้นทะเบียนกับ อย. สัญญาการทดลองทางคลินิก และการคุ้มครองสิทธิบัตร',
            },
            cn: {
                name: '生命科学与医疗健康',
                detail: '泰国FDA注册、临床试验协议及专利保护。',
            },
        },
    },
    {
        key: 'energy',
        content: {
            en: {
                name: 'Energy & infrastructure',
                detail: 'Power purchase agreements, renewable energy licences, EPC contracts and concessions under Thai law.',
            },
            th: {
                name: 'พลังงานและโครงสร้างพื้นฐาน',
                detail: 'สัญญาซื้อขายไฟฟ้า ใบอนุญาตพลังงานหมุนเวียน สัญญา EPC และสัมปทานตามกฎหมายไทย',
            },
            cn: {
                name: '能源与基础设施',
                detail: '泰国法律下的购电协议、可再生能源许可证、EPC合同及特许经营。',
            },
        },
    },
    {
        key: 'technology',
        content: {
            en: {
                name: 'Technology & digital',
                detail: 'PDPA compliance, software licensing, SaaS agreements, digital platform rules, and intellectual property.',
            },
            th: {
                name: 'เทคโนโลยีและดิจิทัล',
                detail: 'การปฏิบัติตาม PDPA การอนุญาตให้ใช้ซอฟต์แวร์ สัญญา SaaS กฎเกณฑ์แพลตฟอร์มดิจิทัล และทรัพย์สินทางปัญญา',
            },
            cn: {
                name: '科技与数字',
                detail: 'PDPA合规、软件许可、SaaS协议、数字平台监管规则及知识产权。',
            },
        },
    },
    {
        key: 'consumer',
        content: {
            en: {
                name: 'Consumer & retail',
                detail: 'Trademark portfolios, franchise and distribution agreements, product labelling, and consumer protection rules.',
            },
            th: {
                name: 'สินค้าอุปโภคบริโภคและค้าปลีก',
                detail: 'การบริหารเครื่องหมายการค้า สัญญาแฟรนไชส์และสัญญาจัดจำหน่าย การติดฉลากสินค้า และกฎหมายคุ้มครองผู้บริโภค',
            },
            cn: {
                name: '消费品与零售',
                detail: '商标组合、特许经营及分销协议、产品标签及消费者保护规定。',
            },
        },
    },
    {
        key: 'financial',
        content: {
            en: {
                name: 'Financial services',
                detail: 'Loan and security documents, licensing requirements and AML compliance.',
            },
            th: {
                name: 'บริการทางการเงิน',
                detail: 'เอกสารสินเชื่อและหลักประกัน ข้อกำหนดการขอใบอนุญาต และการปฏิบัติตามกฎหมายป้องกันการฟอกเงิน',
            },
            cn: {
                name: '金融服务',
                detail: '贷款与担保文件、许可证要求及反洗钱合规。',
            },
        },
    },
    {
        key: 'trade',
        content: {
            en: {
                name: 'International trade',
                detail: 'Customs rules, trade compliance and free trade agreements.',
            },
            th: {
                name: 'การค้าระหว่างประเทศ',
                detail: 'กฎระเบียบศุลกากร การปฏิบัติตามกฎหมายการค้า และความตกลงการค้าเสรี',
            },
            cn: {
                name: '国际贸易',
                detail: '海关法规、贸易合规及自由贸易协定。',
            },
        },
    },
]
