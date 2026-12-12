import type { LocaleKey } from './practices'

/**
 * The associations the website lists: on the home page, on About, and on the service pages chosen for each.
 *
 * With CONTENT_SOURCE=db they come from the back office (table web_membership, page /admin/memberships), where an
 * admin adds a logo; otherwise from this list, which is also what the database started from (scripts/content-seed.ts).
 *
 * Add only what the firm can substantiate. AMCHAM, INTA and ASEAN IPA are the firm's own; AIPPI and IPBA are listed
 * under "of the firm and its people" (fact check of November 2026), so they are not repeated on service pages.
 */
type L = Record<LocaleKey, string>

export type Membership = {
    key: string
    /** "INTA": set in type where there is no logo, and the logo's alternative text */
    short: string
    /** the full name, under the logo or the short name, so nobody has to know the letters */
    name: L
    whose: 'firm' | 'people'
    /** keys of data/services.ts whose page lists it too */
    services: string[]
    /** only from the back office, once a logo is uploaded and cleared */
    logo?: { src: string; width: number; height: number }
}

export const MEMBERSHIPS: Membership[] = [
    { key: 'amcham', short: 'AMCHAM Thailand', name: { en: 'American Chamber of Commerce in Thailand', th: 'หอการค้าอเมริกันในประเทศไทย', cn: '泰国美国商会' }, whose: 'firm', services: [] },
    { key: 'inta', short: 'INTA', name: { en: 'International Trademark Association', th: 'สมาคมเครื่องหมายการค้าระหว่างประเทศ', cn: '国际商标协会' }, whose: 'firm', services: ['ip'] },
    { key: 'aippi', short: 'AIPPI', name: { en: 'International Association for the Protection of Intellectual Property', th: 'International Association for the Protection of Intellectual Property', cn: '国际保护知识产权协会' }, whose: 'people', services: [] },
    { key: 'asean-ipa', short: 'ASEAN IPA', name: { en: 'ASEAN Intellectual Property Association', th: 'สมาคมทรัพย์สินทางปัญญาอาเซียน', cn: '东盟知识产权协会' }, whose: 'firm', services: ['ip'] },
    { key: 'ipba', short: 'IPBA', name: { en: 'Inter-Pacific Bar Association', th: 'Inter-Pacific Bar Association', cn: '环太平洋律师协会' }, whose: 'people', services: [] },
]

