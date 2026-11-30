import type { LocaleKey } from './practices'
import { GROUPS, SERVICES, servicesInGroup } from './services'

const OTHER: Record<LocaleKey, string> = { en: 'Other', th: 'อื่น ๆ', cn: '其他' }

/** A choice in the enquiry form's service list, and its English name for the firm. */
export type PracticeArea = { label: string; en: string }

/** Options of the enquiry form's practice-area list: the service pages' own titles, then "Other". */
export function practiceAreas(locale: LocaleKey): PracticeArea[] {
    return [...GROUPS.flatMap(g => servicesInGroup(g.key)).map(s => s.title), OTHER].map(title => ({ label: title[locale], en: title.en }))
}

/** The option to preselect for a service's `department` number (see data/services.ts). */
export function practiceAreaFor(department: number | undefined, locale: LocaleKey): string | undefined {
    return SERVICES.find(s => s.department === department)?.title[locale]
}
