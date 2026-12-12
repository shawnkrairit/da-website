/**
 * Copies today's people, articles and memberships from the files (data/people.ts, data/profiles.ts, data/articles.ts,
 * data/memberships.ts) into the back office's tables, as published. Runs once: a record already in the database is
 * left as it is, so nothing edited in the back office is overwritten. --force overwrites everything with the files
 * (a membership's logo stays).
 *
 *   DATABASE_URL=… npx tsx scripts/content-seed.ts [--force]
 */
import { ARTICLES } from '../data/articles'
import { MEMBERSHIPS } from '../data/memberships'
import { PEOPLE } from '../data/people'
import { PROFILES } from '../data/profiles'
import { ArticleSchema, PersonDocSchema } from '../lib/content-schema'
import prisma from '../lib/prisma'

const force = process.argv.includes('--force')

async function main() {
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
    let memberships = 0
    for (const [i, m] of MEMBERSHIPS.entries()) {
        const exists = await prisma.webMembership.findUnique({ where: { key: m.key }, select: { key: true } })
        if (exists && !force) continue
        const data = { order: (i + 1) * 10, short: m.short, name: m.name, whose: m.whose, services: m.services, shown: true, updatedBy: 'From the website files' }
        await prisma.webMembership.upsert({ where: { key: m.key }, update: data, create: { key: m.key, ...data } })
        memberships++
    }
    console.log(`copied ${people} people, ${articles} articles and ${memberships} memberships${force ? ' (overwritten)' : ''}`)
}

main().then(() => process.exit(0), e => { console.error(e); process.exit(1) })
