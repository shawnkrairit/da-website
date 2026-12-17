'use server'

import { randomBytes } from 'node:crypto'
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { revalidatePath } from 'next/cache'
import { Prisma } from '@/app/generated/prisma/client'
import type { Article } from '@/data/articles'
import type { Person } from '@/data/people'
import type { PersonDoc } from '@/lib/content'
import { placeOf } from '@/lib/content-admin'
import { ArticleSchema, PersonDocSchema } from '@/lib/content-schema'
import { deskUserOrNull, type DeskUser } from '@/lib/desk-session'
import { pictureSize, picturesOf } from '@/lib/insight-picture'
import { readRaster } from '@/lib/logo-file'
import prisma from '@/lib/prisma'

/**
 * Changes to the website's people and insights. Anyone signed in may save changes (a draft, seen only in the back
 * office and its preview); only an admin puts them on the website. Every change is written to the record's history.
 */
export type Problem = { where: string; message: string }
export type Outcome = { ok: true; slug: string } | { ok: false; problems: Problem[] }

/**
 * Who puts changes on the website. People: admins only (Shawn Krairit, 7 December 2026). Insights: admins, and the
 * colleagues an admin chooses on the Team page (Shawn Krairit, 7 December 2026). Everyone else saves and previews.
 */
type Kind = 'person' | 'insight'
const mayPublish = (me: DeskUser, kind: Kind) => me.role === 'admin' || (kind === 'insight' && me.publishInsights)
export const canPublish = async (kind: Kind) => { const me = await deskUserOrNull(); return !!me && mayPublish(me, kind) }

/**
 * Who may throw work away: those who may publish it, and otherwise only the one person who did the work (since the
 * last publish, or since they started it). A draft nobody started here, such as an article from the old website held
 * for a decision, is removed only by those who may publish.
 */
async function mayDiscard(me: DeskUser, kind: Kind, slug: string) {
    if (mayPublish(me, kind)) return true
    const row = kind === 'insight'
        ? await prisma.webInsight.findUnique({ where: { slug }, select: { published: true, publishedAt: true } })
        : await prisma.webPerson.findUnique({ where: { slug }, select: { published: true, publishedAt: true } })
    if (!row) return true
    const since = await prisma.contentChange.findMany({
        where: { kind, slug, ...(row.published && row.publishedAt && { createdAt: { gt: row.publishedAt } }) },
        select: { userId: true, what: true },
    })
    // by account, not by name: two people may share a name
    const theirs = since.length > 0 && since.every(c => c.userId === me.id)
    return theirs && (!!row.published || since.some(c => c.what === 'Started' || c.what === 'Added'))
}
export const canDiscard = async (kind: Kind, slug: string) => { const me = await deskUserOrNull(); return !!me && mayDiscard(me, kind, slug) }
const NOT_YOURS: Outcome = { ok: false, problems: [{ where: 'Remove', message: 'Someone else worked on this: only those who may publish can throw it away.' }] }

async function signedIn(publish?: Kind): Promise<DeskUser> {
    const me = await deskUserOrNull()
    if (!me) throw new Error('Not signed in')
    if (publish && !mayPublish(me, publish)) throw new Error(publish === 'person' ? 'Only an admin can change what the website shows' : 'An admin has not chosen you to publish insights')
    return me
}

const log = (kind: 'person' | 'insight', slug: string, me: DeskUser, what: string) =>
    prisma.contentChange.create({ data: { kind, slug, userName: me.name, userId: me.id, what } })

/** the whole website reads people and articles: home page, People, Insights, search, sitemap */
const refresh = () => revalidatePath('/', 'layout')

const LANG: Record<string, string> = { en: 'English', th: 'Thai', cn: 'Chinese' }
const FIELD: Record<string, string> = {
    name: 'Name', nameTh: 'Name in Thai', nameCn: 'Name in Chinese', title: 'Title', rank: 'Rank', group: 'Department', head: 'Head of',
    slug: 'Web address', email: 'Email', linkedin: 'LinkedIn', bio: 'Biography paragraph', education: 'Education', admissions: 'Admissions',
    languages: 'Languages', areas: 'Areas of work', date: 'Date', topics: 'Topics', authors: 'Authors', photo: 'Photo', closing: 'Closing photo',
    focus: 'Photo focus', standfirst: 'Opening paragraph', takeaways: 'Key point', sections: 'Section', blocks: 'Text', references: 'References',
}
/** ['profile', 'bio', 1, 'th'] → "Biography paragraph 2 (Thai)" */
function where(p: PropertyKey[]) {
    const words: string[] = []
    for (const k of p) {
        if (typeof k === 'number') { if (words.length) words[words.length - 1] += ` ${k + 1}`; continue }
        if (k === 'person' || k === 'profile') continue
        if (LANG[k as string]) { words.push(`(${LANG[k as string]})`); continue }
        words.push(FIELD[k as string] ?? String(k))
    }
    return words.join(' ') || 'This page'
}
const problems = (issues: { path: PropertyKey[]; message: string }[]): Outcome =>
    ({ ok: false, problems: issues.slice(0, 12).map(i => ({ where: where(i.path), message: i.message })) })

/* ---------- People ---------- */

function cleanPerson(input: unknown) {
    const r = PersonDocSchema.safeParse(input)
    if (!r.success) return { error: problems(r.error.issues) }
    const d = r.data
    // leave out what is empty, so the record looks like the ones written by hand
    const person = Object.fromEntries(Object.entries(d.person).filter(([, v]) => v !== undefined && v !== '')) as Person
    if (person.group === 'executive') delete person.rank; else delete person.title
    const profile = d.profile && {
        ...d.profile,
        ...(!d.profile.linkedin && { linkedin: undefined }),
        bio: d.profile.bio.filter(b => b.en || b.th || b.cn),
        education: d.profile.education.filter(b => b.en),
        admissions: d.profile.admissions.filter(b => b.en),
        languages: d.profile.languages.filter(b => b.en),
    }
    if (profile && !profile.linkedin) delete profile.linkedin
    if (profile && !profile.line) delete profile.line
    return { doc: { person, profile } as PersonDoc }
}

export async function savePerson(slug: string | null, input: unknown): Promise<Outcome> {
    const me = await signedIn()
    const { doc, error } = cleanPerson(input)
    if (error) return error
    if (!slug) {
        // a new person
        if (await prisma.webPerson.findUnique({ where: { slug: doc.person.slug }, select: { slug: true } }))
            return { ok: false, problems: [{ where: 'Web address', message: 'Someone already has this web address: add a middle initial or a second word' }] }
        delete doc.person.href
        const rows = await prisma.webPerson.findMany({ select: { order: true, published: true, draft: true } })
        const others = rows.map(r => ({ order: r.order, person: ((r.draft ?? r.published) as PersonDoc).person }))
        await prisma.webPerson.create({ data: { slug: doc.person.slug, order: placeOf(doc.person, others), draft: doc, updatedBy: me.name } })
        await log('person', doc.person.slug, me, 'Added')
        return { ok: true, slug: doc.person.slug }
    }
    const row = await prisma.webPerson.findUnique({ where: { slug } })
    if (!row) return { ok: false, problems: [{ where: 'This page', message: 'This person is no longer in the back office' }] }
    doc.person.slug = slug
    const old = row.published as PersonDoc | null
    // the founder has a page of their own: only the name and title change here
    if (old?.person.href) { doc.person.href = old.person.href; doc.profile = old.profile } else delete doc.person.href
    const same = old && JSON.stringify(old) === JSON.stringify(doc)
    await prisma.webPerson.update({ where: { slug }, data: { draft: same ? Prisma.DbNull : doc, updatedBy: me.name } })
    await log('person', slug, me, same ? 'Saved (same as the website)' : 'Saved changes')
    return { ok: true, slug }
}

export async function publishPerson(slug: string): Promise<Outcome> {
    const me = await signedIn('person')
    const row = await prisma.webPerson.findUnique({ where: { slug } })
    if (!row?.draft) return { ok: true, slug }
    const { doc, error } = cleanPerson(row.draft)
    if (error) return error
    const old = row.published as PersonDoc | null
    let order = row.order
    if (!old || old.person.group !== doc.person.group || old.person.rank !== doc.person.rank) {
        const rows = await prisma.webPerson.findMany({ where: { slug: { not: slug } }, select: { order: true, published: true, draft: true } })
        order = placeOf(doc.person, rows.filter(r => r.published).map(r => ({ order: r.order, person: (r.published as PersonDoc).person })))
    }
    await prisma.webPerson.update({ where: { slug }, data: { published: doc, draft: Prisma.DbNull, order, publishedAt: new Date(), publishedBy: me.name, updatedBy: me.name } })
    await renumber()
    await log('person', slug, me, old ? 'Published the changes' : 'Published: now on the website')
    refresh()
    return { ok: true, slug }
}

/** keeps the order numbers 10 apart, so the next person always fits between two */
async function renumber() {
    const rows = await prisma.webPerson.findMany({ orderBy: [{ order: 'asc' }, { slug: 'asc' }], select: { slug: true, order: true } })
    for (const [i, r] of rows.entries()) if (r.order !== (i + 1) * 10) await prisma.webPerson.update({ where: { slug: r.slug }, data: { order: (i + 1) * 10 } })
}

export async function discardPerson(slug: string): Promise<Outcome> {
    const me = await signedIn()
    if (!(await mayDiscard(me, 'person', slug))) return NOT_YOURS
    const row = await prisma.webPerson.findUnique({ where: { slug }, select: { published: true } })
    if (!row) return { ok: true, slug }
    if (!row.published) {
        await prisma.webPerson.delete({ where: { slug } })
        await log('person', slug, me, 'Removed before publishing')
        return { ok: true, slug: '' }
    }
    await prisma.webPerson.update({ where: { slug }, data: { draft: Prisma.DbNull, updatedBy: me.name } })
    await log('person', slug, me, 'Threw away the changes')
    return { ok: true, slug }
}

export async function hidePerson(slug: string, hidden: boolean): Promise<Outcome> {
    const me = await signedIn('person')
    await prisma.webPerson.update({ where: { slug }, data: { hidden, updatedBy: me.name } })
    await log('person', slug, me, hidden ? 'Hidden from the website' : 'Shown on the website again')
    refresh()
    return { ok: true, slug }
}

/* ---------- Insights ---------- */

const PHOTOS = path.join(process.cwd(), 'public/images/v3')
export async function photoNames() {
    return (await readdir(PHOTOS).catch(() => [] as string[])).filter(f => f.endsWith('.jpg')).map(f => f.slice(0, -4)).sort()
}

async function cleanArticle(input: unknown) {
    const r = ArticleSchema.safeParse(input)
    if (!r.success) return { error: problems(r.error.issues) }
    const a = r.data as Article
    const photos = await photoNames()
    const missing = [a.photo, a.closing].filter(p => !photos.includes(p))
    if (missing.length) return { error: { ok: false as const, problems: [{ where: 'Photo', message: `No photo called ${missing[0]}` }] } }
    const people = await prisma.webPerson.findMany({ where: { slug: { in: a.authors } }, select: { slug: true } })
    if (people.length !== new Set(a.authors).size) return { error: { ok: false as const, problems: [{ where: 'Authors', message: 'An author is not in the People list' }] } }
    const pictures = [...new Set(picturesOf(a.sections))]
    if (pictures.length) {
        const ids = pictures.map(f => pictureSize(f)!.id)
        const found = await prisma.webInsightImage.findMany({ where: { id: { in: ids } }, select: { id: true } })
        if (found.length !== ids.length) return { error: { ok: false as const, problems: [{ where: 'Section', message: 'A picture in the text is no longer here: add it again with the Picture button' }] } }
    }
    const ids = a.sections.map(s => s.id)
    if (new Set(ids).size !== ids.length) return { error: { ok: false as const, problems: [{ where: 'Section', message: 'Two sections have the same title' }] } }
    if (!a.focus) delete a.focus
    return { article: a }
}

export async function saveInsight(slug: string | null, input: unknown): Promise<Outcome> {
    const me = await signedIn()
    const { article, error } = await cleanArticle(input)
    if (error) return error
    if (!slug) {
        if (await prisma.webInsight.findUnique({ where: { slug: article.slug }, select: { slug: true } }))
            return { ok: false, problems: [{ where: 'Web address', message: 'Another insight has this web address: change a word of it' }] }
        await prisma.webInsight.create({ data: { slug: article.slug, draft: article, updatedBy: me.name } })
        await log('insight', article.slug, me, 'Started')
        return { ok: true, slug: article.slug }
    }
    const row = await prisma.webInsight.findUnique({ where: { slug } })
    if (!row) return { ok: false, problems: [{ where: 'This page', message: 'This insight is no longer in the back office' }] }
    article.slug = slug // the address stays once it exists: links to it would break
    const same = row.published && JSON.stringify(row.published) === JSON.stringify(article)
    await prisma.webInsight.update({ where: { slug }, data: { draft: same ? Prisma.DbNull : article, updatedBy: me.name } })
    await log('insight', slug, me, same ? 'Saved (same as the website)' : 'Saved changes')
    return { ok: true, slug }
}

export async function publishInsight(slug: string): Promise<Outcome> {
    const me = await signedIn('insight')
    const row = await prisma.webInsight.findUnique({ where: { slug } })
    if (!row?.draft) return { ok: true, slug }
    const { article, error } = await cleanArticle(row.draft)
    if (error) return error
    await prisma.webInsight.update({ where: { slug }, data: { published: article, draft: Prisma.DbNull, publishedAt: new Date(), publishedBy: me.name, updatedBy: me.name } })
    await log('insight', slug, me, row.published ? 'Published the changes' : 'Published: now on the website')
    refresh()
    return { ok: true, slug }
}

export async function discardInsight(slug: string): Promise<Outcome> {
    const me = await signedIn()
    if (!(await mayDiscard(me, 'insight', slug))) return NOT_YOURS
    const row = await prisma.webInsight.findUnique({ where: { slug }, select: { published: true } })
    if (!row) return { ok: true, slug }
    if (!row.published) {
        await prisma.webInsight.delete({ where: { slug } })
        await log('insight', slug, me, 'Removed before publishing')
        return { ok: true, slug: '' }
    }
    await prisma.webInsight.update({ where: { slug }, data: { draft: Prisma.DbNull, updatedBy: me.name } })
    await log('insight', slug, me, 'Threw away the changes')
    return { ok: true, slug }
}

export async function hideInsight(slug: string, hidden: boolean): Promise<Outcome> {
    const me = await signedIn('insight')
    await prisma.webInsight.update({ where: { slug }, data: { hidden, updatedBy: me.name } })
    await log('insight', slug, me, hidden ? 'Hidden from the website' : 'Shown on the website again')
    refresh()
    return { ok: true, slug }
}

const PICTURE_MAX_BYTES = 950 * 1024

/** A picture for an insight's text, from the editor's Picture button. It shows on the website only once an insight
 * that uses it is published. `form`: the picture in "image", already made lighter in the browser. */
export async function addInsightPicture(form: FormData): Promise<{ ok: true; file: string } | { ok: false; message: string }> {
    const me = await signedIn()
    const f = form.get('image')
    if (!(f instanceof File) || !f.size) return { ok: false, message: 'Choose a picture.' }
    if (f.size > PICTURE_MAX_BYTES) return { ok: false, message: `The picture is ${Math.round(f.size / 1024)} KB: keep it under ${Math.round(PICTURE_MAX_BYTES / 1024)} KB.` }
    const bytes = Buffer.from(await f.arrayBuffer())
    const img = readRaster(bytes)
    if (!img || 'problem' in img) return { ok: false, message: img?.problem ?? 'Use a JPEG, PNG or WebP picture.' }
    if (img.width < 200 || img.height < 100) return { ok: false, message: `The picture is ${img.width} × ${img.height} pixels: too small to read in an article. Use one at least 800 pixels wide.` }
    const id = randomBytes(6).toString('hex')
    await prisma.webInsightImage.create({ data: { id, image: bytes, imageType: img.type, imageWidth: img.width, imageHeight: img.height, createdBy: me.name } })
    return { ok: true, file: `${id}-${img.width}x${img.height}.${img.ext}` }
}

/** The insight shown first on the Insights page and the home page; '' leaves it to the newest. */
export async function setFeaturedInsight(slug: string): Promise<{ ok: true } | { ok: false; message: string }> {
    const me = await signedIn('insight')
    if (slug) {
        const row = await prisma.webInsight.findUnique({ where: { slug }, select: { published: true, hidden: true } })
        if (!row?.published || row.hidden) return { ok: false, message: 'Only an insight on the website can be shown first.' }
    }
    await prisma.deskSetting.upsert({ where: { key: 'featuredInsight' }, update: { value: slug, updatedBy: me.name }, create: { key: 'featuredInsight', value: slug, updatedBy: me.name } })
    await log('insight', slug || 'newest', me, slug ? 'Shown first on the Insights page and the home page' : 'The newest insight shown first again')
    refresh()
    return { ok: true }
}
