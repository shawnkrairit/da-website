/**
 * Checks the articles brought over from the old website: each passes the back office's schema (so the seed and the
 * editor accept it) and comes back unchanged through the editor's text format (so opening and saving it in the back
 * office loses nothing).
 *
 *   npx tsx scripts/check-live-articles.ts
 */
import { ARTICLES, LIVE_IMPORT } from '../data/articles'
import { blocksToText, textToBlocks } from '../lib/article-text'
import { ArticleSchema } from '../lib/content-schema'
import { PEOPLE } from '../data/people'

let bad = 0
const all = [...ARTICLES, ...LIVE_IMPORT.held]
for (const a of all) {
    const r = ArticleSchema.safeParse(a)
    if (!r.success) { bad++; console.log(`${a.slug}: ${r.error.issues.map(i => `${i.path.join('.')} ${i.message}`).join('; ')}`) }
    for (const s of a.sections) {
        const back = textToBlocks(blocksToText(s.blocks))
        if (back.errors.length || JSON.stringify(back.blocks) !== JSON.stringify(s.blocks)) {
            bad++
            console.log(`${a.slug} "${s.title}": does not read back the same through the editor`, back.errors)
        }
    }
    for (const p of a.authors) if (!PEOPLE.some(x => x.slug === p)) { bad++; console.log(`${a.slug}: no person ${p}`) }
}
const slugs = all.map(a => a.slug)
if (new Set(slugs).size !== slugs.length) { bad++; console.log('two articles share an address') }
console.log(`${all.length} articles checked (${ARTICLES.length} on the website, ${LIVE_IMPORT.held.length} held), ${bad} problems`)
process.exit(bad ? 1 : 0)
