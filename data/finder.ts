import type { LocaleKey } from './practices'
import { GROUPS, SERVICES, type GroupKey, type Service } from './services'

type L = Record<LocaleKey, string>

/**
 * The second question of the service finder (/start): what a client would say they need, in plain
 * words. Labels stay neutral, and each one only routes to a service; it never advises. The first
 * question is GROUPS in data/services.ts. Thai compounds carry word joiners so a line does not break
 * inside them. Ids appear in the address (?n=), so do not rename them.
 */
export type FinderNeed = {
    id: string
    /** service key in data/services.ts */
    service: string
    /** the group it is asked under, when that is not the service's own group */
    group?: GroupKey
    /** slug in data/prescreens.ts, when this need has an online start */
    prescreen?: string
    label: L
}

const l = (en: string, th: string, cn: string): L => ({ en, th, cn })

export const FINDER_NEEDS: FinderNeed[] = [
    { id: 'company', service: 'corporate', prescreen: 'company-set-up', label: l('Set up a company', 'จัดตั้งบริษัท', '设立公司') },
    { id: 'deal', service: 'corporate', label: l('Buy, sell or merge a business', 'ซื้อ ขาย หรือควบรวมกิจการ', '收购、出售或合并企业') },
    { id: 'contract', service: 'corporate', label: l('A business contract', 'สัญญาทางธุรกิจ', '商业合同') },
    { id: 'boi', service: 'boi', prescreen: 'company-set-up', label: l('BOI investment promotion', 'การส่งเสริมการลงทุนจาก BOI', 'BOI 投资促进') },
    { id: 'property', service: 'realestate', label: l('Buy or lease property', 'ซื้อหรือเช่าอสังหา\u2060ริมทรัพย์', '购买或租赁房产') },
    { id: 'finance', service: 'banking', label: l('Banking, fintech or lending', 'ธนาคาร ฟินเทค หรือสินเชื่อ', '银行、金融科技或贷款') },
    { id: 'work-permit', service: 'immigration', prescreen: 'work-permit', label: l('Work permit or Non-B visa', 'ใบอนุญาตทำงานหรือวีซ่า Non-B', '工作许可或 Non-B 签证') },
    { id: 'ltr', service: 'immigration', prescreen: 'ltr-visa', label: l('LTR visa', 'วีซ่า LTR', 'LTR 签证') },
    { id: 'visa', service: 'immigration', label: l('Another visa, or 90-day report', 'วีซ่าอื่น หรือรายงานตัว 90 วัน', '其他签证或90天报到') },
    { id: 'staff', service: 'employment', label: l('Hire or let staff go', 'จ้างหรือเลิกจ้างพนักงาน', '聘用或解雇员工') },
    { id: 'trademark', service: 'ip', prescreen: 'trademark-registration', label: l('Register a trademark', 'จดทะเบียนเครื่องหมายการค้า', '注册商标') },
    { id: 'patent', service: 'ip', label: l('Patent, design or copyright', 'สิทธิบัตร การออกแบบ หรือลิขสิทธิ์', '专利、外观设计或版权') },
    { id: 'copying', service: 'ip', label: l('Someone is copying my brand or work', 'มีผู้ลอกเลียนแบรนด์หรือผลงาน', '品牌或作品遭仿冒') },
    { id: 'data', service: 'pdpa', label: l('Personal data (PDPA)', 'ข้อมูลส่วนบุคคล (PDPA)', '个人数据（PDPA）') },
    { id: 'tax', service: 'tax', label: l('Tax planning or a tax dispute', 'วางแผนภาษีหรือข้อ\u2060พิพาทภาษี', '税务筹划或税务争议') },
    { id: 'dispute', service: 'litigation', label: l('A dispute, court case or arbitration', 'ข้อ\u2060พิพาท คดีความ หรืออนุญาโตตุลาการ', '纠纷、诉讼或仲裁') },
    { id: 'debt', service: 'litigation', label: l('A customer or debtor has not paid', 'ลูกค้าหรือลูกหนี้ไม่ชำระเงิน', '客户或债务人拖欠款项') },
    { id: 'employee', service: 'employment', group: 'resolve', label: l('A problem with an employee', 'ปัญหากับลูกจ้างหรือพนักงาน', '与员工的纠纷') },
    { id: 'certify', service: 'notarial', prescreen: 'notarial-certification', label: l('Certify documents or a power of attorney', 'รับรองเอกสารหรือหนังสือมอบ\u2060อำนาจ', '文件或授权书认证') },
]

const serviceOf = (n: FinderNeed) => SERVICES.find(s => s.key === n.service)!
const groupOf = (n: FinderNeed) => n.group ?? serviceOf(n).group

/** The rows of the second question, each with the service it leads to. */
export function needsInGroup(group: GroupKey) {
    return FINDER_NEEDS.filter(need => groupOf(need) === group).map(need => ({ need, service: serviceOf(need) }))
}

type Group = (typeof GROUPS)[number]

/** Which screen the address asks for: no group = the first question, group = the second, need and service = the result. */
export type FinderState =
    | { group?: undefined; need?: undefined; service?: undefined }
    | { group: Group; need?: undefined; service?: undefined }
    | { group: Group; need: FinderNeed; service: Service }

/** Reads ?g= and ?n=. Only known ids count, and they have to agree; anything else is the first question. */
export function finderState(g: unknown, n: unknown): FinderState {
    if (n !== undefined) {
        const need = FINDER_NEEDS.find(x => x.id === n)
        const service = need && serviceOf(need)
        const group = need && GROUPS.find(x => x.key === groupOf(need))
        return need && service && group && (g === undefined || g === group.key) ? { group, need, service } : {}
    }
    const group = GROUPS.find(x => x.key === g)
    return group ? { group } : {}
}
