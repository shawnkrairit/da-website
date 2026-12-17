import type { Article } from '@/data/articles'
import { blockText } from './article-text'
import { GROUP_ORDER, RANKS, type Person } from '@/data/people'
import type { Profile } from '@/data/profiles'
import { copyCheck, type Warning } from './copy-check'
import type { PersonDoc } from './content'

/**
 * What the back office's People and Insights pages share: where a record stands, and the copy check.
 * A record holds what the website shows (published) and, while someone is working on it, the edited version (draft).
 */
type Row = { published: unknown; draft: unknown; hidden: boolean }
export type ContentState = 'live' | 'changed' | 'new' | 'hidden'

/**
 * Who a draft is marked as from when it is one of the old website's articles held back for a decision
 * (scripts/content-seed.ts). Until someone saves it here, it is not counted as waiting to publish.
 */
export const HELD_BY = 'From the old website, held for a decision'

export const stateOf = (r: Row): ContentState => r.hidden ? 'hidden' : !r.published ? 'new' : r.draft ? 'changed' : 'live'

export const STATE_LABEL: Record<ContentState, [string, string]> = {
    live: ['On the website', 'bg-[#e6f0ea] text-brand'],
    changed: ['Waiting to publish', 'bg-[#f6ecd9] text-[#6b4f1d]'],
    new: ['Not published yet', 'bg-[#f6ecd9] text-[#6b4f1d]'],
    hidden: ['Hidden', 'bg-stone text-ink-soft'],
}

/** The version to edit: the draft if there is one. */
export const working = <T,>(r: { published: unknown; draft: unknown }) => (r.draft ?? r.published) as T

/** Department, then rank, then the firm's order: where a person sits in the list. */
export const personSort = (p: Person) => [GROUP_ORDER.indexOf(p.group), p.rank ? RANKS.indexOf(p.rank) : -1] as const

/**
 * Where a new person, or one who moved department or rank, goes: partners and the executive office after the
 * last of theirs (the letterhead's order is the firm's to set), everyone else alphabetically within their rank.
 */
export function placeOf(p: Person, others: { order: number; person: Person }[]) {
    const same = others.filter(o => o.person.group === p.group && o.person.rank === p.rank).sort((a, b) => a.order - b.order)
    if (!same.length) {
        const [g, r] = personSort(p)
        const before = others.filter(o => { const [og, or] = personSort(o.person); return og < g || (og === g && or < r) })
        return before.length ? Math.max(...before.map(o => o.order)) + 5 : 5
    }
    if (p.group === 'executive' || p.rank === 'partner' || p.rank === 'plain-partner') return same[same.length - 1].order + 5
    const after = same.find(o => o.person.name.localeCompare(p.name) > 0)
    return after ? after.order - 5 : same[same.length - 1].order + 5
}

const LANG = { en: 'English', th: 'Thai', cn: 'Chinese' } as const
type L = Record<keyof typeof LANG, string>
const each = (label: string, l?: L): [string, string | undefined][] =>
    l ? (Object.keys(LANG) as (keyof L)[]).map(k => [`${label} (${LANG[k]})`, l[k]]) : []

export function checkPerson(d: PersonDoc): Warning[] {
    const pr = d.profile
    return copyCheck([
        ['Name', d.person.name], ['Name (Thai)', d.person.nameTh], ['Name (Chinese)', d.person.nameCn],
        ...each('Title', d.person.title),
        ...(pr ? [
            ...pr.bio.flatMap((b, i) => each(`Biography, paragraph ${i + 1}`, b)),
            ...pr.education.flatMap((b, i) => each(`Education ${i + 1}`, b)),
            ...pr.admissions.flatMap((b, i) => each(`Admissions ${i + 1}`, b)),
        ] : []),
    ])
}

export function checkArticle(a: Article): Warning[] {
    return copyCheck([
        ['Title', a.title], ['Opening paragraph', a.standfirst],
        ...a.takeaways.map((t, i): [string, string] => [`Key point ${i + 1}`, t]),
        ...a.sections.flatMap(s => [
            [`Section "${s.title || 'opening'}", title`, s.title] as [string, string],
            ...s.blocks.map((b): [string, string] => [`Section "${s.title || 'opening'}"`, blockText(b)]),
        ]),
        ['References', a.references],
    ])
}

/** an empty profile for a new person */
export const blankProfile = (): Profile => ({ email: '', shared: false, bio: [{ en: '', th: '', cn: '' }], education: [], admissions: [], languages: [], areas: [] })
