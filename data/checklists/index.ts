import { MAILBOX } from '../mailboxes'
import { localise, type BiChecklist } from './bilingual'
import { COMPANY } from './company'
import { LTR_CHECKLISTS, type CheckGroup } from './ltr'
import { TRADEMARK } from './trademark'
import { WORK_PERMIT } from './work-permit'

/** A checklist page whose documents can be sent to the firm: its name for the firm, its mailbox, and its lists. */
export type SendableChecklist = {
    /** how the firm's email names it */
    title: string
    mailbox: string
    categories: { key: string; name: string; groups: CheckGroup[] }[]
}

const fromBi = (list: BiChecklist, mailbox: string): SendableChecklist => ({
    title: list.title,
    mailbox,
    categories: list.categories.map(c => ({ key: c.key, name: c.name.en, groups: localise(c.groups, 'en') })),
})

export const CHECKLISTS: Record<string, SendableChecklist> = {
    ltr: {
        title: 'LTR visa',
        mailbox: MAILBOX.ltr,
        categories: LTR_CHECKLISTS.map(c => ({ key: c.key, name: c.name.en, groups: c.groups })),
    },
    'work-permit': fromBi(WORK_PERMIT, MAILBOX.immigration),
    company: fromBi(COMPANY, MAILBOX.corporate),
    trademark: fromBi(TRADEMARK, MAILBOX.ip),
}

/** The checklists from Thai official sources, by key. */
export const BI_CHECKLISTS: Record<string, BiChecklist> = { 'work-permit': WORK_PERMIT, company: COMPANY, trademark: TRADEMARK }

/**
 * The "what to prepare" pages: each one's address, the prescreen it belongs to, the service it sits under,
 * and the prefix of its messages (Site.prepare.<msg>_title, _lead, _source). The LTR page has its own route.
 */
export const PREPARE_PAGES = [
    { slug: 'ltr-visa', prescreen: 'ltr-visa', checklist: 'ltr', service: 'immigration', msg: 'ltr', image: '/images/v3/suvarnabhumi-concourse.jpg' },
    { slug: 'work-permit', prescreen: 'work-permit', checklist: 'work-permit', service: 'immigration', msg: 'wp', image: '/images/v3/office-lobby.jpg' },
    { slug: 'company-set-up', prescreen: 'company-set-up', checklist: 'company', service: 'corporate', msg: 'co', image: '/images/v3/bangkok-spiral-wide.jpg' },
    { slug: 'trademark-registration', prescreen: 'trademark-registration', checklist: 'trademark', service: 'ip', msg: 'tm', image: '/images/v3/brand-design.jpg' },
] as const
export type PreparePage = (typeof PREPARE_PAGES)[number]
export const prepareForPrescreen = (prescreen: string) => PREPARE_PAGES.find(p => p.prescreen === prescreen)

/** The item an upload belongs to, by its "group:item" id, with the names the firm reads; none for information items. */
export function itemOf(list: SendableChecklist, category: string, id: string) {
    const [g, i] = id.split(':')
    const group = list.categories.find(c => c.key === category)?.groups.find(x => x.id === g)
    const item = group?.items.find(x => x.id === i)
    return group && item && !item.info ? { group: group.title, item: item.title } : null
}
