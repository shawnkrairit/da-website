import { CONTACT } from './contact'
import type { LocaleKey } from './practices'

type L = Record<LocaleKey, string>

/**
 * The firm's department mailboxes, as its verified fact base confirms them (row 17, 19 October 2026: company profile
 * pages 5-7, the IP brochure, the LTR flyer). Send a test email to each before relying on it.
 * Not confirmed, so never used here: notarial@, tax@ and info@dejudomlaw.com.
 */
export const MAILBOX = {
    corporate: 'corporate@dejudom.com',
    litigation: 'litigation@dejudom.com',
    immigration: 'immigration-employment@dejudom.com',
    /** trademarks, patents and copyright in Thailand */
    ip: 'ceo_ip@dejudom.com',
    /** filings outside Thailand */
    ipOverseas: 'ip-overseas@dejudom.com',
    ltr: CONTACT.ltrEmail,
} as const

/**
 * The mailbox of each service (keys of SERVICES). Real estate, banking, BOI, employment, data privacy, tax and
 * notarial services use the firm's general one, as Shawn decided on 2 December 2026.
 */
const SERVICE_MAILBOX: Partial<Record<string, string>> = {
    corporate: MAILBOX.corporate,
    litigation: MAILBOX.litigation,
    immigration: MAILBOX.immigration,
    ip: MAILBOX.ip,
}

/** Where an enquiry about this service goes: its department's mailbox, else the firm's general one. */
export const mailboxFor = (serviceKey?: string) => (serviceKey && SERVICE_MAILBOX[serviceKey]) || CONTACT.email

/** True when the service has a mailbox of its own. */
export const hasOwnMailbox = (serviceKey?: string) => !!(serviceKey && SERVICE_MAILBOX[serviceKey])

/** The list on the Contact page, in the order of the firm's departments. */
export const DEPARTMENT_MAILBOXES: { email: string; label: L }[] = [
    { email: MAILBOX.corporate, label: { en: 'Corporate', th: 'กฎหมายบริษัท', cn: '公司业务' } },
    { email: MAILBOX.litigation, label: { en: 'Litigation', th: 'คดีความ', cn: '诉讼业务' } },
    { email: MAILBOX.immigration, label: { en: 'Immigration and employment', th: 'คนเข้าเมืองและการจ้างงาน', cn: '移民与雇佣' } },
    { email: MAILBOX.ltr, label: { en: 'LTR visa', th: 'วีซ่า LTR', cn: 'LTR 签证' } },
    { email: MAILBOX.ip, label: { en: 'Intellectual property in Thailand', th: 'ทรัพย์สินทางปัญญาในประเทศไทย', cn: '泰国知识产权' } },
    { email: MAILBOX.ipOverseas, label: { en: 'Intellectual property outside Thailand', th: 'ทรัพย์สินทางปัญญาในต่างประเทศ', cn: '海外知识产权' } },
]

/** A second mailbox a service page names beside its own, with a label short enough for the line it sits on. */
export const EXTRA_MAILBOX: Partial<Record<string, { email: string; label: L }>> = {
    ip: { email: MAILBOX.ipOverseas, label: { en: 'Overseas', th: 'ต่างประเทศ', cn: '海外' } },
}
