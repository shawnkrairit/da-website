import type { LocaleKey } from './practices'

/**
 * The associations the website lists: on the home page, on About, and on the service pages chosen for each.
 *
 * With CONTENT_SOURCE=db they come from the back office (table web_membership, page /admin/memberships), where an
 * admin adds a logo; otherwise from this list, which is also what the database started from (scripts/content-seed.ts).
 * The logos below are the five an admin cleared in the back office on 13 December 2026, and ICC and APAA, added the same
 * day with logos Shawn Krairit supplied and confirmed for the main website by him ("Both go live"); all are copied to
 * public/images/memberships so that a copy of the site without the database (the online preview) shows them too.
 *
 * Add only what the firm can substantiate. AMCHAM, INTA and ASEAN IPA are the firm's own; AIPPI and IPBA are listed
 * under "of the firm and its people" (fact check of November 2026), so they are not repeated on service pages; nor are ICC
 * and APAA.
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
    /** shown only once an admin has cleared it: uploaded in the back office, or one of the files below */
    logo?: { src: string; width: number; height: number }
}

export const MEMBERSHIPS: Membership[] = [
    { key: 'amcham', short: 'AMCHAM Thailand', name: { en: 'American Chamber of Commerce in Thailand', th: 'หอการค้าอเมริกันในประเทศไทย', cn: '泰国美国商会' }, whose: 'firm', services: [], logo: { src: '/images/memberships/amcham.png', width: 399, height: 297 } },
    { key: 'inta', short: 'INTA', name: { en: 'International Trademark Association', th: 'สมาคมเครื่องหมายการค้าระหว่างประเทศ', cn: '国际商标协会' }, whose: 'firm', services: ['ip'], logo: { src: '/images/memberships/inta.png', width: 192, height: 84 } },
    { key: 'aippi', short: 'AIPPI', name: { en: 'International Association for the Protection of Intellectual Property', th: 'International Association for the Protection of Intellectual Property', cn: '国际保护知识产权协会' }, whose: 'people', services: [], logo: { src: '/images/memberships/aippi.svg', width: 129, height: 90 } },
    { key: 'asean-ipa', short: 'ASEAN IPA', name: { en: 'ASEAN Intellectual Property Association', th: 'สมาคมทรัพย์สินทางปัญญาอาเซียน', cn: '东盟知识产权协会' }, whose: 'firm', services: ['ip'], logo: { src: '/images/memberships/asean-ipa.png', width: 179, height: 71 } },
    { key: 'ipba', short: 'IPBA', name: { en: 'Inter-Pacific Bar Association', th: 'Inter-Pacific Bar Association', cn: '环太平洋律师协会' }, whose: 'people', services: [], logo: { src: '/images/memberships/ipba.png', width: 500, height: 185 } },
    { key: 'icc', short: 'ICC', name: { en: 'International Chamber of Commerce', th: 'หอการค้านานาชาติ', cn: '国际商会' }, whose: 'people', services: [], logo: { src: '/images/memberships/icc.png', width: 504, height: 314 } },
    { key: 'apaa', short: 'APAA', name: { en: 'Asian Patent Attorneys Association', th: 'Asian Patent Attorneys Association', cn: '亚洲专利代理人协会' }, whose: 'people', services: [], logo: { src: '/images/memberships/apaa.png', width: 243, height: 257 } },
]

