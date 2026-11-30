import authors from './generated/article-authors.json'
import profiles from './generated/profiles.json'
import { LIVE_ARTICLES } from './live-insights'
import type { LocaleKey } from './practices'

/**
 * The profile of each person on the People page. Biographies are shortened from the firm's own published profiles
 * (read on 30 November 2026): what the person works on, education and admissions, without years, results or praise.
 * Titles and ranks are in data/people.ts.
 * Emails as the firm uses them; where a person has no mailbox of their own on file, the department's (`shared`).
 * `linkedin` only where the profile itself names the firm; add one here when a person sends theirs.
 */
type L = Record<LocaleKey, string>
export type Profile = {
    email: string
    /** the department's mailbox, not the person's own */
    shared: boolean
    line?: 'immigration'
    linkedin?: string
    bio: L[]
    education: L[]
    admissions: L[]
    languages: L[]
    /** keys of SERVICES */
    areas: string[]
}

export const PROFILES = profiles as Record<string, Profile>

/** The direct line a department publishes; everyone else is reached through the switchboard (CONTACT.phone). */
export const DEPARTMENT_LINES = {
    immigration: { href: 'tel:+6626327364', display: { en: '+66 2 632 7364', th: '0 2632 7364', cn: '+66 2 632 7364' } satisfies L },
}

/** The articles that carry a person's name on the firm's site, newest first. */
export const articlesBy = (slug: string) => LIVE_ARTICLES.filter(a => (authors as Record<string, string[]>)[a.slug]?.includes(slug))
