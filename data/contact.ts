import type { LocaleKey } from './practices'

/** Contact details as published on the firm's site. */
export const CONTACT = {
    /** the firm's name as each language writes it; the firm has no confirmed Chinese name yet (see firmNameZh) */
    firmName: {
        en: 'Dej-Udom & Associates',
        th: 'เดชอุดม แอนด์ แอสโซซิเอทส์',
        cn: 'Dej-Udom & Associates',
    } satisfies Record<LocaleKey, string>,
    /** official Chinese name: nothing shows until the firm supplies one */
    firmNameZh: '' as string,
    /** what the firm is, beside its name; only Chinese readers have no name to read it from */
    descriptor: {
        en: '',
        th: '',
        cn: '泰国曼谷律师事务所',
    } as Record<LocaleKey, string>,
    phone: '+66 2 233 0055',
    /** how the number is written in each language; always link with telHref */
    phoneDisplay: {
        en: '+66 2 233 0055',
        th: '0 2233 0055',
        cn: '+66 2 233 0055',
    } satisfies Record<LocaleKey, string>,
    email: 'dej-udom@dejudom.com',
    /** the company page */
    linkedin: 'https://www.linkedin.com/company/dej-udom-%26-associates-attorneys-at-law',
    /** the firm's pages, from Shawn Krairit (2 December 2026) */
    facebook: 'https://www.facebook.com/profile.php?id=61586031935367',
    instagram: 'https://www.instagram.com/dejudomlaw.th/',
    /** WhatsApp Business: digits with the country code, no plus (66…). Nothing shows until it is set. */
    whatsapp: '' as string,
    /** LINE Official Account ID with its @. Nothing shows until it is set. */
    line: '' as string,
    /** WeChat ID. WeChat has no web link, so the page shows the ID to copy, with the QR code if wechatQr is set. Nothing shows until it is set. */
    wechat: '' as string,
    /** the WeChat QR code under public/, e.g. /images/wechat-qr.png */
    wechatQr: '' as string,
    /** mailbox for LTR visa enquiries */
    ltrEmail: 'ltr@dejudom.com',
    /** no-break spaces (U+00A0) keep each number with the word it belongs to */
    address: {
        en: 'Charn Issara Tower I, 2nd Floor, 942/69 Rama IV Road, Suriyawong, Bang Rak, Bangkok 10500, Thailand',
        th: 'เลขที่ 942/69 อาคารชาญอิสสระ ทาวเวอร์ 1 ชั้น 2 ถนนพระรามที่ 4 แขวงสุริยวงศ์ เขตบางรัก กรุงเทพมหานคร 10500',
        cn: '泰国曼谷挽叻区（Bang Rak）素里旺分区（Suriyawong）拉玛四世路 942/69 号，Charn Issara Tower I（一座）二楼，邮编 10500',
    } satisfies Record<LocaleKey, string>,
    mapsQuery: 'Charn Issara Tower I, 942/69 Rama IV Road, Suriyawong, Bang Rak, Bangkok 10500',
    /** the firm's Google Business Profile, which the firm manages (Shawn Krairit, 13 December 2026): its listing number and place ID */
    googleProfile: { cid: '12306713425660032867', placeId: 'ChIJO0a46yuf4jARYzf_KKg6yqo' },
    /** one sentence on which languages replies and fee emails come in: nothing shows until the firm confirms it */
    replyLanguages: { en: '', th: '', cn: '' } as Record<LocaleKey, string>,
}

/** the address as it goes to the clipboard, with ordinary spaces */
export const plainAddress = (locale: LocaleKey) => CONTACT.address[locale].replaceAll('\u00a0', ' ')

export const telHref = 'tel:+6622330055'

/** The firm's pages elsewhere, in the order they are shown. */
export const SOCIAL = [
    { label: 'LinkedIn', href: CONTACT.linkedin },
    { label: 'Facebook', href: CONTACT.facebook },
    { label: 'Instagram', href: CONTACT.instagram },
]

export type ChatKey = 'line' | 'whatsapp' | 'wechat'
/** A chat app: a link to open it at the firm's account, or (WeChat) the ID to copy; `pending` while its account is not set. */
export type Chat = { key: ChatKey; label: string; href?: string; id?: string; pending?: boolean }

/**
 * Only for looking at the layout on localhost (NEXT_PUBLIC_MESSAGING_PREVIEW=1): the apps whose account is not set
 * yet show too, marked as to be added. A real build leaves the variable unset, so an app without an account never shows.
 */
const PREVIEW = process.env.NEXT_PUBLIC_MESSAGING_PREVIEW === '1'

/** Chat apps the firm answers on, once their number or ID is set above. LINE first: most of the firm's clients are in Thailand. */
export const MESSAGING: Chat[] = ([
    { key: 'line', label: 'LINE', id: CONTACT.line, href: CONTACT.line && `https://line.me/R/ti/p/${encodeURIComponent(CONTACT.line)}` },
    { key: 'whatsapp', label: 'WhatsApp', id: CONTACT.whatsapp, href: CONTACT.whatsapp && `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}` },
    { key: 'wechat', label: 'WeChat', id: CONTACT.wechat },
] as const).filter(c => c.id || PREVIEW).map(c => ({ key: c.key, label: c.label, ...(c.id ? { id: c.id, ...('href' in c && c.href && { href: c.href }) } : { pending: true }) }))
/** Opens the firm's own Google listing (directions, hours, reviews), found by its place ID; the address is the fallback search. */
export const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}&query_place_id=${CONTACT.googleProfile.placeId}`
/** The listing's permanent address, for search engines (sameAs, hasMap). */
export const googleProfileHref = `https://maps.google.com/?cid=${CONTACT.googleProfile.cid}`
