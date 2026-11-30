import type { LocaleKey } from './practices'

/**
 * What stands behind each service page: memberships and listings shown with its overview, and
 * examples of work done. Add only facts the firm can substantiate. Only AMCHAM, INTA and ASEAN IPA
 * are confirmed as the firm's own memberships: AIPPI and IPBA stay on the home page and About, where
 * the label covers the firm's people too. A service with nothing to show renders nothing.
 */

type Localised = Record<LocaleKey, string>

type Trust = {
    /** professional bodies the firm belongs to that matter for this service */
    members?: { name: string; gloss: Localised }[]
    /** an official listing, as one sentence */
    listing?: Localised
    /** anonymised client type plus the work done, for the firm to fill in */
    matters: { client: Localised; work: Localised }[]
}

export const TRUST: Record<string, Trust> = {
    ip: {
        members: [
            { name: 'INTA', gloss: { en: 'International Trademark Association', th: 'สมาคมเครื่องหมายการค้าระหว่างประเทศ', cn: '国际商标协会' } },
            { name: 'ASEAN IPA', gloss: { en: 'ASEAN Intellectual Property Association', th: 'สมาคมทรัพย์สินทางปัญญาอาเซียน', cn: '东盟知识产权协会' } },
        ],
        matters: [],
    },
    immigration: {
        listing: {
            en: 'Dej-Udom & Associates Ltd. is on the Board of Investment’s list of Certified Agencies for the LTR visa.',
            th: 'บริษัท เดชอุดม แอนด์ แอส⁠โซ⁠ซิ⁠เอ⁠ทส์ จำกัด อยู่ในรายชื่อตัวแทนที่ได้รับการรับรอง (Certified Agency) สำหรับวีซ่า LTR ของสำนักงานคณะกรรมการส่งเสริมการลงทุน (BOI)',
            cn: 'Dej-Udom & Associates Ltd. 列于泰国投资促进委员会（BOI）的 LTR 认证代理机构名单。',
        },
        matters: [],
    },
    corporate: { matters: [] },
    boi: { matters: [] },
    realestate: { matters: [] },
    banking: { matters: [] },
    employment: { matters: [] },
    pdpa: { matters: [] },
    tax: { matters: [] },
    litigation: { matters: [] },
    notarial: { matters: [] },
}
