import { draftMode } from 'next/headers'
import { cache } from 'react'
import { ARTICLES, type Article } from '@/data/articles'
import { bangkokDay } from './popup-days'
import { GROUP_ORDER, PEOPLE, RANKS, type Person } from '@/data/people'
import { PROFILES, type Profile } from '@/data/profiles'
import type { LocaleKey } from '@/data/practices'
import prisma from './prisma'

/**
 * The people and articles the website shows.
 *
 * With CONTENT_SOURCE=db they come from the back office (tables web_person and web_insight): what was published,
 * or, for a signed-in member of the team previewing (draft mode), the unpublished edits too. Otherwise they come
 * from the files (data/people.ts, data/profiles.ts, data/articles.ts), which are also what the database started from
 * (scripts/content-seed.ts). The online preview on GitHub Pages is built from the files.
 */
export type PersonDoc = { person: Person; profile: Profile | null }
export type Content = { people: Person[]; profiles: Record<string, Profile>; articles: Article[] }

export const contentInDatabase = () => process.env.CONTENT_SOURCE === 'db'

const FILES: Content = { people: PEOPLE, profiles: PROFILES, articles: ARTICLES }

type L = Record<LocaleKey, string>
/** Thai or Chinese left empty shows the English */
const fill = (l: L): L => ({ en: l.en, th: l.th || l.en, cn: l.cn || l.en })
const filled = (p: Profile): Profile => ({
    ...p,
    bio: p.bio.map(fill), education: p.education.map(fill), admissions: p.admissions.map(fill), languages: p.languages.map(fill),
})
const filledPerson = (p: Person): Person => ({ ...p, ...(p.title && { title: fill(p.title) }) })

/** The local database takes one connection at a time and may drop an idle one: try again before giving up. */
export async function retry<T>(run: () => Promise<T>): Promise<T> {
    for (let i = 0; ; i++) {
        try { return await run() } catch (e) {
            if (i >= 2) throw e
            await new Promise(r => setTimeout(r, 300 * (i + 1)))
        }
    }
}

async function fromDatabase(drafts: boolean): Promise<Content> {
    const rows = await retry(() => prisma.webPerson.findMany({ where: { hidden: false }, orderBy: { order: 'asc' } }))
    const posts = await retry(() => prisma.webInsight.findMany({ where: { hidden: false } }))
    const people: Person[] = []
    const profiles: Record<string, Profile> = {}
    for (const r of rows) {
        const doc = ((drafts && r.draft) || r.published) as PersonDoc | null
        if (!doc) continue
        people.push(filledPerson(doc.person))
        if (doc.profile) profiles[doc.person.slug] = filled(doc.profile)
    }
    // by department and rank first, so a person who moves lands in the right place; the stored order within those
    const at = (p: Person) => [GROUP_ORDER.indexOf(p.group), p.rank ? RANKS.indexOf(p.rank) : -1]
    people.sort((a, b) => { const [ag, ar] = at(a), [bg, br] = at(b); return ag - bg || ar - br })
    // a later publish is the article's "updated" day (Bangkok), shown beside its date and given to search engines
    const articles = posts
        .map(r => {
            const a = ((drafts && r.draft) || r.published) as Article | null
            const last = r.publishedAt && bangkokDay(r.publishedAt)
            return a && (last && last > a.date ? { ...a, updated: last } : a)
        })
        .filter((a): a is Article => !!a)
        .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
    return { people, profiles, articles }
}

async function previewing() {
    try { return (await draftMode()).isEnabled } catch { return false }
}

/** Once per request. */
export const getContent = cache(async (): Promise<Content> => {
    if (!contentInDatabase()) return FILES
    return fromDatabase(await previewing())
})

/** For proxy.ts: is there a page at /about/people/<slug> or /insight/<slug>? Drafts count while previewing. */
export async function contentHas(kind: 'person' | 'insight', slug: string, drafts: boolean) {
    if (!/^[a-z0-9-]{1,120}$/.test(slug)) return false
    if (!contentInDatabase()) return kind === 'person' ? PEOPLE.some(p => p.slug === slug && !p.href) : ARTICLES.some(a => a.slug === slug)
    const row = kind === 'person'
        ? await retry(() => prisma.webPerson.findUnique({ where: { slug }, select: { hidden: true, published: true, draft: true } }))
        : await retry(() => prisma.webInsight.findUnique({ where: { slug }, select: { hidden: true, published: true, draft: true } }))
    if (!row || row.hidden) return false
    const doc = (drafts && row.draft) || row.published
    if (!doc) return false
    return kind === 'insight' || !(doc as PersonDoc).person.href
}
