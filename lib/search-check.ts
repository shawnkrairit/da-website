import type { Article } from '@/data/articles'
import type { PersonDoc } from '@/lib/content'

/**
 * How a page will read in Google and in AI answers (ChatGPT, Perplexity, Gemini, Claude), checked in the editor before
 * publishing. Advice, not rules: nothing here stops a save or a publish. The same measures are used for the whole
 * website on the Website health page (lib/site-check.ts).
 */
export type SearchNote = { ok: boolean; label: string; detail?: string }

const COMBINING = /[̀-ͯัิ-ฺ็-๎]/
const WIDE = /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/

/** Length as a search results page measures it, roughly: a Chinese character takes two places, a Thai vowel mark none. */
export function textWidth(s: string) {
    let n = 0
    for (const ch of s) if (!COMBINING.test(ch)) n += WIDE.test(ch) ? 2 : 1
    return n
}

/** Google shows about this much of a title, and of a description */
export const TITLE_MAX = 60
export const DESC_MIN = 70
/** Thai and Chinese say more in fewer places: a shorter description still reads as one */
export const DESC_MIN_COMPACT = 50
export const descMin = (locale: string) => (locale === 'en' ? DESC_MIN : DESC_MIN_COMPACT)
export const DESC_MAX = 160

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

const blockText = (b: Article['sections'][number]['blocks'][number]) =>
    'p' in b ? b.p : 'list' in b ? b.list.join(' ') : 'pull' in b ? b.pull : [b.title, b.note, ...b.periods.map(p => `${p.value} ${p.what} ${p.from}`)].join(' ')

/** `others`: the titles of the other insights. `isNew`: the web address can still change. */
export function searchCheckArticle(a: Article, others: string[], isNew: boolean): SearchNote[] {
    const out: SearchNote[] = []
    const tw = textWidth(a.title)
    if (a.title) out.push(tw <= TITLE_MAX
        ? { ok: true, label: 'The title fits in search results' }
        : { ok: false, label: 'The title may be cut short in search results', detail: `Google shows about ${TITLE_MAX} characters and this title has ${tw}. Put the words a reader would search for first.` })
    const same = others.find(t => t.trim().toLowerCase() === a.title.trim().toLowerCase())
    if (same) out.push({ ok: false, label: 'Another insight has the same title', detail: 'Search engines cannot tell the two apart. Change one of them.' })

    const d = a.takeaways[0] ?? ''
    const dw = textWidth(d)
    if (d) out.push(dw < DESC_MIN
        ? { ok: false, label: 'The first key point is short for a search description', detail: `It is shown under the title in Google (${dw} characters). Under about ${DESC_MIN}, Google often picks other text from the page.` }
        : dw > DESC_MAX
            ? { ok: false, label: 'The first key point may be cut short in Google', detail: `It is the search description, and Google shows about ${DESC_MAX} characters; it has ${dw}. Keep the first one tight.` }
            : { ok: true, label: 'The first key point fits as the search description' })

    const sw = words(a.standfirst)
    if (sw) out.push(sw <= 90
        ? { ok: true, label: 'The opening paragraph answers in a few sentences' }
        : { ok: false, label: 'The opening paragraph is long', detail: `${sw} words. AI answers tend to quote a short, direct opening: say what the reader needs to know first.` })

    const total = words([a.standfirst, ...a.takeaways, ...a.sections.flatMap(s => [s.title, ...s.blocks.map(blockText)])].join(' '))
    out.push(total >= 300
        ? { ok: true, label: `About ${Math.round(total / 10) * 10} words` }
        : { ok: false, label: 'Short for a search page', detail: `About ${total} words. A fuller answer gives search engines and AI tools more to go on.` })

    const named = a.sections.filter(s => s.title.trim()).length
    out.push(named >= 2
        ? { ok: true, label: `${named} sections with their own headings` }
        : { ok: false, label: 'One section only', detail: 'Headings help readers, search engines and AI tools find each part.' })

    out.push(a.references.trim()
        ? { ok: true, label: 'Sources are named' }
        : { ok: false, label: 'No sources named', detail: 'Naming the laws relied on lets readers, search engines and AI tools check the text.' })

    if (isNew && a.slug.length > 75) out.push({ ok: false, label: 'The web address is long', detail: 'Shorten it before saving: it cannot change afterwards.' })
    return out
}

const LANG_NAME = { th: 'Thai', cn: 'Chinese' } as const

export function searchCheckPerson(d: PersonDoc): SearchNote[] {
    const p = d.person
    const pr = d.profile
    const out: SearchNote[] = []
    const noName = (['th', 'cn'] as const).filter(l => !(l === 'th' ? p.nameTh : p.nameCn)?.trim())
    out.push(noName.length
        ? { ok: false, label: `No ${noName.map(l => LANG_NAME[l]).join(' or ')} name`, detail: 'That page shows the English name, so a search in that language may not find it.' }
        : { ok: true, label: 'Name in English, Thai and Chinese' })
    if (p.title?.en) {
        const noTitle = (['th', 'cn'] as const).filter(l => !p.title?.[l]?.trim())
        if (noTitle.length) out.push({ ok: false, label: `No ${noTitle.map(l => LANG_NAME[l]).join(' or ')} title`, detail: 'That page shows the English title.' })
    }
    if (!pr || p.href) return out

    const en = words(pr.bio.map(b => b.en).join(' '))
    out.push(en >= 40
        ? { ok: true, label: 'The biography says what the person works on' }
        : { ok: false, label: 'The biography is short', detail: `About ${en} words in English. Two or three sentences on the work give search engines and AI tools something to describe.` })
    const noBio = (['th', 'cn'] as const).filter(l => pr.bio.some(b => b.en.trim() && !b[l].trim()))
    out.push(noBio.length
        ? { ok: false, label: `No ${noBio.map(l => LANG_NAME[l]).join(' or ')} biography`, detail: 'That page shows the English text.' }
        : { ok: true, label: 'Biography in English, Thai and Chinese' })
    out.push(pr.areas.length
        ? { ok: true, label: `Links to ${pr.areas.length} service page${pr.areas.length === 1 ? '' : 's'}` }
        : { ok: false, label: 'No areas of work', detail: 'The page then links to no service page.' })
    out.push(pr.education.length || pr.admissions.length
        ? { ok: true, label: 'Qualifications are listed' }
        : { ok: false, label: 'No education or admissions', detail: 'Qualifications show readers, and search engines, who the person is.' })
    out.push(pr.linkedin
        ? { ok: true, label: 'LinkedIn is linked' }
        : { ok: false, label: 'No LinkedIn link', detail: 'Optional. With one, search engines can tie this page to the person’s profile.' })
    return out
}
