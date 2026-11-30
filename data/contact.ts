import type { LocaleKey } from './practices'

/** Contact details exactly as published on the firm's site. */
export const CONTACT = {
    phone: '+66 (0) 2233-0055',
    email: 'dej-udom@dejudom.com',
    address: {
        en: 'Charn Issara Tower I, 2nd Floor, 942/69 Rama IV Road, Bangkok 10500',
        th: 'อาคารชาญอิสระทาวเวอร์ 1 ชั้น 2 เลขที่ 942/69 ถนนพระรามที่ 4 กรุงเทพฯ 10500',
        cn: '曼谷拉玛四世路 942/69 号 Charn Issara Tower I 2 楼，邮编 10500',
    } satisfies Record<LocaleKey, string>,
    mapsQuery: 'Charn Issara Tower 1, 942/69 Rama IV Road, Bangkok 10500',
}

export const telHref = 'tel:+6622330055'
export const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`
