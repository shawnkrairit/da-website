/**
 * The "what to prepare" pages: each one's address, the prescreen it belongs to, the service it sits under,
 * and the prefix of its messages (Site.prepare.<msg>_title, _lead, _source). The LTR page has its own route.
 * Kept free of the lists themselves so that the prescreen, in the browser, can link here cheaply.
 */
export const PREPARE_PAGES = [
    { slug: 'ltr-visa', prescreen: 'ltr-visa', checklist: 'ltr', service: 'immigration', msg: 'ltr', image: '/images/v3/suvarnabhumi-concourse.jpg' },
    { slug: 'work-permit', prescreen: 'work-permit', checklist: 'work-permit', service: 'immigration', msg: 'wp', image: '/images/v3/office-lobby.jpg' },
    { slug: 'company-set-up', prescreen: 'company-set-up', checklist: 'company', service: 'corporate', msg: 'co', image: '/images/v3/bangkok-spiral-wide.jpg' },
    { slug: 'trademark-registration', prescreen: 'trademark-registration', checklist: 'trademark', service: 'ip', msg: 'tm', image: '/images/v3/brand-design.jpg' },
] as const
export type PreparePage = (typeof PREPARE_PAGES)[number]
export const prepareForPrescreen = (prescreen: string) => PREPARE_PAGES.find(p => p.prescreen === prescreen)

/** The LTR prescreen's answer to "which describes you best", as the checklist's category (?for=); "not sure" has none. */
const LTR_CATEGORY: Record<string, string> = { wgc: 'wgc', pensioner: 'wp', wft: 'wft', hsp: 'hsp' }

/** Where a finished prescreen goes next: its checklist, on the visitor's own category where there is one. */
export function prepareHref(prescreen: string, answers: Record<string, string | string[] | undefined>) {
    const page = prepareForPrescreen(prescreen)
    if (!page) return null
    const category = prescreen === 'ltr-visa' ? LTR_CATEGORY[String(answers.category ?? '')] : undefined
    return `/prepare/${page.slug}${category ? `?for=${category}` : ''}`
}
