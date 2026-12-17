/**
 * Copies today's people, articles and memberships from the files (data/people.ts, data/profiles.ts, data/articles.ts,
 * data/memberships.ts) into the back office's tables, as published. Runs once: a record already in the database is
 * left as it is, so nothing edited in the back office is overwritten. --force overwrites everything with the files
 * (a membership's logo stays).
 *
 * The old website's articles held back for a decision (LIVE_IMPORT.held in data/articles.ts) go in as drafts only:
 * the back office lists them as not published, and someone who may publish insights decides.
 *
 * A membership whose entry in the files has a logo gets that file (public/images/memberships), marked cleared, as an
 * admin cleared those logos in the back office on 13 December 2026.
 *
 * --once copies only once per database: the deploy job runs it on every deploy. The first run copies every record the
 * database does not have yet (a record already there, such as a draft started in the back office, is left as it is)
 * and leaves a note in content_change (kind 'seed'); every later run sees the note and copies nothing, so a record
 * removed in the back office never comes back.
 *
 * --force overwrites everything with the files, except a held article that has since been published: it stays as the
 * back office published it.
 *
 *   DATABASE_URL=… npx tsx scripts/content-seed.ts [--force | --once]
 */
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { Prisma } from '../app/generated/prisma/client'
import { ARTICLES, LIVE_IMPORT } from '../data/articles'
import { MEMBERSHIPS } from '../data/memberships'
import { PEOPLE } from '../data/people'
import { PROFILES } from '../data/profiles'
import { HELD_BY } from '../lib/content-admin'
import { ArticleSchema, PersonDocSchema } from '../lib/content-schema'
import { readLogo } from '../lib/logo-file'
import prisma from '../lib/prisma'

const force = process.argv.includes('--force')
const once = process.argv.includes('--once')
/** the note --once leaves (content_change, kind 'seed'): not a person, insight or setting, so no history panel shows it */
const NOTE = { kind: 'seed', slug: 'website-files' }

/** the logo file a membership has in the files, as the back office stores an upload */
async function logoOf(src: string) {
    const bytes = await readFile(path.join(process.cwd(), 'public', src))
    const logo = readLogo(bytes)
    if ('problem' in logo) throw new Error(`${src}: ${logo.problem}`)
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12)
    return { logo: bytes, logoType: logo.type, logoWidth: Math.round(logo.width), logoHeight: Math.round(logo.height), logoHash: hash, logoCleared: true }
}

async function main() {
    if (force && once) throw new Error('--force and --once do not go together')
    if (once) {
        const done = await prisma.contentChange.findFirst({ where: NOTE, orderBy: { createdAt: 'asc' } })
        if (done) {
            console.log(`the website files were copied into this database on ${done.createdAt.toISOString().slice(0, 10)}: nothing to do`)
            return
        }
    }
    let people = 0, articles = 0
    for (const [i, person] of PEOPLE.entries()) {
        const doc = { person, profile: PROFILES[person.slug] ?? null }
        PersonDocSchema.parse(doc)
        const data = { order: (i + 1) * 10, published: doc, draft: undefined, hidden: false, publishedAt: new Date(), publishedBy: 'From the website files' }
        const exists = await prisma.webPerson.findUnique({ where: { slug: person.slug }, select: { slug: true } })
        if (exists && !force) continue
        await prisma.webPerson.upsert({ where: { slug: person.slug }, update: data, create: { slug: person.slug, ...data } })
        people++
    }
    for (const a of ARTICLES) {
        ArticleSchema.parse(a)
        const exists = await prisma.webInsight.findUnique({ where: { slug: a.slug }, select: { slug: true } })
        if (exists && !force) continue
        const data = { published: a, hidden: false, publishedAt: new Date(`${a.date}T00:00:00Z`), publishedBy: 'From the website files' }
        await prisma.webInsight.upsert({ where: { slug: a.slug }, update: data, create: { slug: a.slug, ...data } })
        articles++
    }
    let held = 0
    for (const a of LIVE_IMPORT.held) {
        ArticleSchema.parse(a)
        const exists = await prisma.webInsight.findUnique({ where: { slug: a.slug }, select: { published: true } })
        // published since in the back office: someone decided, and the files do not overrule them
        if (exists && (!force || exists.published)) continue
        const data = { published: Prisma.DbNull, draft: a, hidden: false, publishedAt: null, publishedBy: null, updatedBy: HELD_BY }
        await prisma.webInsight.upsert({ where: { slug: a.slug }, update: data, create: { slug: a.slug, ...data } })
        held++
    }
    let memberships = 0
    for (const [i, m] of MEMBERSHIPS.entries()) {
        const exists = await prisma.webMembership.findUnique({ where: { key: m.key }, select: { key: true, logoHash: true } })
        if (exists && !force) continue
        const data = { order: (i + 1) * 10, short: m.short, name: m.name, whose: m.whose, services: m.services, shown: true, updatedBy: 'From the website files' }
        // a logo already in the database stays
        const logo = m.logo && !exists?.logoHash ? await logoOf(m.logo.src) : {}
        await prisma.webMembership.upsert({ where: { key: m.key }, update: { ...data, ...logo }, create: { key: m.key, ...data, ...logo } })
        memberships++
    }
    const what = `copied ${people} people, ${articles} articles (and ${held} held as drafts) and ${memberships} memberships${force ? ' (overwritten)' : ''}`
    if (once) await prisma.contentChange.create({ data: { ...NOTE, userName: 'Deploy job', what } })
    console.log(what)
}

main().then(() => process.exit(0), e => { console.error(e); process.exit(1) })
