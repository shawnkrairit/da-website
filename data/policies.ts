import raw from './generated/policies.json'
import type { LocaleKey } from './practices'

/** One piece of a section, in the order the firm published it. A labelled list keeps its label beside it. */
export type PolicyBlock = { p?: string; label?: string; ul?: string[] }

export type Policy = {
    title: string
    owner: string
    updated: string
    description: string
    sections: { heading: string; blocks: PolicyBlock[] }[]
    contactLabels: { email: string; phone: string }
}

export type PolicySlug = 'privacy-policy' | 'terms-of-use'

/**
 * The firm's two published policies (dejudomlaw.com, April 2026), word for word, in three languages.
 * Generated from the live pages: do not edit the JSON by hand, and do not rewrite the firm's legal text.
 * Only the contact block at the end is ours: its values come from data/contact.ts.
 */
export const POLICIES: Record<PolicySlug, Record<LocaleKey, Policy>> = raw

/** One line at the top that says where the text comes from. For the preview only: set to false at launch. */
export const SHOW_SOURCE_NOTE = true
