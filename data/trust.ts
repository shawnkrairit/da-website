import type { LocaleKey } from './practices'

/**
 * What stands behind each service page: a listing shown with its overview, and examples of work done. Add only
 * facts the firm can substantiate. The memberships a service page lists are chosen in the back office
 * (Memberships: data/memberships.ts, lib/memberships.ts). A service with nothing to show renders nothing.
 */

type Localised = Record<LocaleKey, string>

type Trust = {
    /** an official listing, as one sentence */
    listing?: Localised
    /** anonymised client type plus the work done, for the firm to fill in */
    matters: { client: Localised; work: Localised }[]
}

export const TRUST: Record<string, Trust> = {
    ip: { matters: [] },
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
