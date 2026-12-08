/**
 * Copies today's people and articles from the files (data/people.ts, data/profiles.ts, data/articles.ts) into the
 * back office's tables, as published. Runs once: a person or article already in the database is left as it is,
 * so nothing edited in the back office is overwritten. --force overwrites everything with the files.
 *
 *   DATABASE_URL=… npx tsx scripts/content-seed.ts [--force]
 */
import { ARTICLES } from '../data/articles'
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
    console.log(`copied ${people} people and ${articles} articles${force ? ' (overwritten)' : ''}`)
}

main().then(() => process.exit(0), e => { console.error(e); process.exit(1) })
