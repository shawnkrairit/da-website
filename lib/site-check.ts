import { routing } from '@/i18n/routing'
import type { PersonDoc } from '@/lib/content'
import prisma from '@/lib/prisma'
import { allPages } from '@/lib/routes'
import { DESC_MAX, DESC_MIN, TITLE_MAX, descMin, textWidth } from '@/lib/search-check'
import { SITE_URL } from '@/lib/seo'

/**
 * The website check behind Website health: every page in the sitemap, in every language, read the way a search engine
 * reads it, every link on those pages followed once, and robots.txt read for the AI crawlers. It only reads: nothing on
 * the website changes. Run from the back office (app/admin/site-actions.ts).
 */

export type CheckKey = keyof typeof CHECKS
export type Finding = { check: CheckKey; page: string; detail?: string }
export type Bot = { name: string; who: string; allowed: boolean }
export type SiteCheckResult = {
    ms: number
    pages: number
    links: number
    findings: Finding[]
    /** pages that passed each per-page check */
    passed: Partial<Record<CheckKey, number>>
    ai: { robots: boolean; bots: Bot[]; llms: boolean; sitemap: number | null; structured: number }
}

export const CHECKS = {
    status: { level: 'fix', label: 'Page does not open', why: 'Visitors and search engines get an error or a redirect instead of the page.' },
    noindex: { level: 'fix', label: 'Hidden from search engines', why: 'The page asks search engines not to list it.' },
    title: { level: 'fix', label: 'No page title', why: 'The title is the line people click in search results.' },
    description: { level: 'fix', label: 'No description', why: 'Search engines show it under the title.' },
    canonical: { level: 'fix', label: 'Points search engines elsewhere', why: 'The page names another address as its main one, so search engines may list that one instead.' },
    lang: { level: 'fix', label: 'Wrong language set', why: 'The page says it is written in another language.' },
    brokenLink: { level: 'fix', label: 'Broken link', why: 'A link leads to a page that does not open.' },
    titleLong: { level: 'look', label: 'Title may be cut short in Google', why: `Google shows about ${TITLE_MAX} characters of the page's own title before the firm's name.` },
    descShort: { level: 'look', label: 'Description is short', why: `Under about ${DESC_MIN} characters (fewer in Thai and Chinese), Google often picks other text from the page.` },
    descLong: { level: 'look', label: 'Description may be cut short', why: `Google shows about ${DESC_MAX} characters.` },
    titleSame: { level: 'look', label: 'Same title as another page', why: 'Search engines cannot tell the pages apart by their titles.' },
    descSame: { level: 'look', label: 'Same description as another page', why: 'Each page reads better in search results with its own.' },
    h1: { level: 'look', label: 'Not one main heading', why: 'A page reads best, to people and to search engines, with one main heading.' },
    alt: { level: 'look', label: 'Image without a text description', why: 'Screen readers, search engines and AI tools cannot tell what the image shows.' },
    hreflang: { level: 'look', label: 'Language versions not linked', why: 'Search engines use these links to show a Thai reader the Thai page.' },
    translation: { level: 'look', label: 'Shows English text', why: 'No Thai or Chinese version has been written, so the page shows the English.' },
} as const

/** The crawlers that read pages for search and for AI answers. Checked against robots.txt. */
const BOTS: Omit<Bot, 'allowed'>[] = [
    { name: 'Googlebot', who: 'Google Search' },
    { name: 'Bingbot', who: 'Bing' },
    { name: 'Google-Extended', who: 'Google Gemini' },
    { name: 'OAI-SearchBot', who: 'ChatGPT search' },
    { name: 'GPTBot', who: 'OpenAI' },
    { name: 'ClaudeBot', who: 'Anthropic Claude' },
    { name: 'PerplexityBot', who: 'Perplexity' },
]

// Next.js streams a page's title and description late for browsers but puts them in the <head> for search engines:
// the check announces itself as a crawler to read the page as Google does.
const UA = 'Mozilla/5.0 (compatible; DA-website-check; like Googlebot)'
const HREFLANG = { en: 'en', th: 'th', cn: 'zh-Hans' } as const
const HTML_LANG = { en: 'en', th: 'th', cn: 'zh-Hans' } as const

type Got = { status: number; html: string; location: string | null }

async function get(url: string, method: 'GET' | 'HEAD' = 'GET'): Promise<Got> {
    try {
        const r = await fetch(url, { method, redirect: 'manual', cache: 'no-store', headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) })
        const html = method === 'GET' && /text|xml/.test(r.headers.get('content-type') ?? '') ? await r.text() : (await r.body?.cancel(), '')
        return { status: r.status, html, location: r.headers.get('location') }
    } catch {
        return { status: 0, html: '', location: null }
    }
}

async function pool<T, R>(items: T[], n: number, f: (x: T) => Promise<R>): Promise<R[]> {
    const out: R[] = new Array(items.length)
    let next = 0
    await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
        while (next < items.length) { const i = next++; out[i] = await f(items[i]) }
    }))
    return out
}

const decode = (s: string) => s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&#x27;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')

function attr(tag: string, name: string) {
    const m = new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)')`, 'i').exec(tag)
    return m ? decode(m[1] ?? m[2]) : null
}

/** What a search engine takes from a page. Plain patterns: the pages are the firm's own, from one template. */
function read(raw: string) {
    const html = raw.replace(/<svg[\s\S]*?<\/svg>/gi, '').replace(/<script\b(?![^>]*ld\+json)[\s\S]*?<\/script>/gi, '')
    const tags = (name: string) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) ?? []
    const meta = (n: string) => { const t = tags('meta').find(m => attr(m, 'name')?.toLowerCase() === n); return t ? attr(t, 'content') : null }
    const links = tags('link')
    const body = html.slice(Math.max(0, html.search(/<body\b/i)))
    return {
        title: decode(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '').trim(),
        description: meta('description')?.trim() ?? '',
        robots: meta('robots')?.toLowerCase() ?? '',
        canonical: attr(links.find(l => attr(l, 'rel') === 'canonical') ?? '', 'href'),
        hreflang: new Set(links.filter(l => attr(l, 'rel') === 'alternate').map(l => attr(l, 'hreflang')).filter(Boolean)),
        lang: attr(tags('html')[0] ?? '', 'lang'),
        h1: (body.match(/<h1\b/gi) ?? []).length,
        noAlt: (body.match(/<img\b[^>]*>/gi) ?? []).filter(i => !/\salt=/i.test(i)).length,
        structured: /application\/ld\+json/i.test(html),
        hrefs: [...body.matchAll(/<a\b[^>]*?\shref="([^"]+)"/gi)].map(m => decode(m[1])),
    }
}

/** An internal link's path, or null for anything not to follow (other sites, mail, the back office). */
function internal(href: string) {
    let h = href
    if (h.startsWith(SITE_URL)) h = h.slice(SITE_URL.length) || '/'
    if (!h.startsWith('/') || h.startsWith('//')) return null
    h = h.split('#')[0].split('?')[0]
    if (!h || /^\/(_next|admin|api)(\/|$)/.test(h)) return null
    return h
}

/** robots.txt: may this crawler read the home page? Longest matching rule wins; Allow wins a tie. */
function allowed(robots: string, bot: string, path: string) {
    const groups: { agents: string[]; rules: { allow: boolean; path: string }[] }[] = []
    let open = false
    for (const line of robots.split(/\r?\n/)) {
        const [k, ...rest] = line.replace(/#.*/, '').split(':')
        const key = k.trim().toLowerCase(), val = rest.join(':').trim()
        if (key === 'user-agent') {
            if (!open) groups.push({ agents: [], rules: [] })
            groups[groups.length - 1].agents.push(val.toLowerCase())
            open = true
        } else if ((key === 'allow' || key === 'disallow') && groups.length) {
            open = false
            if (val) groups[groups.length - 1].rules.push({ allow: key === 'allow', path: val })
        }
    }
    const b = bot.toLowerCase()
    const group = groups.find(g => g.agents.some(a => a !== '*' && b.includes(a))) ?? groups.find(g => g.agents.includes('*'))
    if (!group) return true
    const matches = (rule: string) => new RegExp(`^${rule.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')}`).test(path)
    const hit = group.rules.filter(r => matches(r.path)).sort((x, y) => y.path.length - x.path.length || Number(y.allow) - Number(x.allow))[0]
    return !hit || hit.allow
}

/** `origin`: where this server answers, e.g. http://localhost:3123. Pages are fetched there, not from the public URL. */
export async function runSiteCheck(origin: string): Promise<SiteCheckResult> {
    const t0 = Date.now()
    const findings: Finding[] = []
    const passed: Partial<Record<CheckKey, number>> = {}
    const pass = (k: CheckKey) => { passed[k] = (passed[k] ?? 0) + 1 }

    const paths = (await allPages()).flatMap(({ path }) => routing.locales.map(l => ({ locale: l as keyof typeof HREFLANG, page: `/${l}${path}` })))
    const pages = await pool(paths, 6, async p => ({ ...p, got: await get(origin + p.page) }))

    const linkedFrom = new Map<string, string[]>()
    const titles = new Map<string, string[]>()
    const descs = new Map<string, string[]>()
    let structured = 0
    for (const { locale, page, got } of pages) {
        if (got.status !== 200) {
            findings.push({ check: 'status', page, detail: got.status === 0 ? 'No answer' : got.location ? `Redirects (${got.status}) to ${got.location}` : `Error ${got.status}` })
            continue
        }
        pass('status')
        const r = read(got.html)
        if (r.robots.includes('noindex')) findings.push({ check: 'noindex', page }); else pass('noindex')
        if (r.lang !== HTML_LANG[locale]) findings.push({ check: 'lang', page, detail: `Says "${r.lang ?? 'nothing'}"` }); else pass('lang')
        const want = SITE_URL + page
        if (r.canonical && r.canonical !== want) findings.push({ check: 'canonical', page, detail: `Names ${r.canonical.replace(SITE_URL, '')}` }); else pass('canonical')

        if (!r.title) findings.push({ check: 'title', page })
        else {
            pass('title')
            const own = r.title.includes(' | ') ? r.title.slice(0, r.title.lastIndexOf(' | ')) : r.title
            const w = textWidth(own)
            if (w > TITLE_MAX) findings.push({ check: 'titleLong', page, detail: `${w} characters: "${own}"` }); else pass('titleLong')
            titles.set(`${locale}\n${r.title}`, [...(titles.get(`${locale}\n${r.title}`) ?? []), page])
        }
        if (!r.description) findings.push({ check: 'description', page })
        else {
            pass('description')
            const w = textWidth(r.description)
            if (w < descMin(locale)) findings.push({ check: 'descShort', page, detail: `${w} characters: "${r.description}"` })
            else if (w > DESC_MAX) findings.push({ check: 'descLong', page, detail: `${w} characters` })
            else { pass('descShort'); pass('descLong') }
            descs.set(`${locale}\n${r.description}`, [...(descs.get(`${locale}\n${r.description}`) ?? []), page])
        }
        if (r.h1 !== 1) findings.push({ check: 'h1', page, detail: `${r.h1} main headings` }); else pass('h1')
        if (r.noAlt) findings.push({ check: 'alt', page, detail: `${r.noAlt} image${r.noAlt === 1 ? '' : 's'}` }); else pass('alt')
        const missing = [...Object.values(HREFLANG), 'x-default'].filter(h => !r.hreflang.has(h))
        if (missing.length) findings.push({ check: 'hreflang', page, detail: `Missing ${missing.join(', ')}` }); else pass('hreflang')
        if (r.structured) structured++
        for (const h of new Set(r.hrefs.map(internal).filter((x): x is string => !!x))) linkedFrom.set(h, [...(linkedFrom.get(h) ?? []), page])
    }
    for (const [key, list] of titles) if (list.length > 1) findings.push({ check: 'titleSame', page: list[0], detail: `"${key.split('\n')[1]}", also on ${list.slice(1).join(', ')}` })
    for (const [, list] of titles) if (list.length === 1) pass('titleSame')
    for (const [key, list] of descs) if (list.length > 1) findings.push({ check: 'descSame', page: list[0], detail: `"${key.split('\n')[1].slice(0, 90)}…", also on ${list.slice(1).join(', ')}` })
    for (const [, list] of descs) if (list.length === 1) pass('descSame')

    // every link found, followed once: the pages already read count as checked
    const read200 = new Set(pages.filter(p => p.got.status === 200).map(p => p.page))
    const targets = [...linkedFrom.keys()].filter(h => !read200.has(h))
    const results = await pool(targets, 6, async h => {
        let g = await get(origin + h, 'HEAD')
        if (g.status === 405 || g.status === 0) g = await get(origin + h)
        // a redirect is fine when it lands on a page that opens (e.g. /en/insight?topic=...)
        if (g.status >= 300 && g.status < 400 && g.location) {
            const to = internal(g.location.startsWith('http') ? g.location.replace(/^https?:\/\/[^/]+/, '') : g.location)
            if (to) g = await get(origin + to, 'HEAD')
        }
        return { h, status: g.status }
    })
    for (const { h, status } of results) {
        if (status >= 200 && status < 400) { pass('brokenLink'); continue }
        const from = linkedFrom.get(h)!
        findings.push({ check: 'brokenLink', page: h, detail: `${status ? `Error ${status}` : 'No answer'}. Linked from ${from.length === 1 ? from[0] : `${from.length} pages, e.g. ${from.slice(0, 3).join(', ')}`}` })
    }

    // what the back office knows and the HTML cannot show: a biography not yet written in Thai or Chinese
    const people = await prisma.webPerson.findMany({ where: { hidden: false } })
    for (const row of people) {
        const d = row.published as PersonDoc | null
        if (!d?.profile || d.person.href) continue
        for (const l of ['th', 'cn'] as const) {
            if (d.profile.bio.some(b => b.en.trim() && !b[l].trim())) findings.push({ check: 'translation', page: `/${l}/about/people/${d.person.slug}`, detail: 'Biography' })
            else pass('translation')
        }
    }

    // AI search: may the crawlers read the site, is there a guide for them, a sitemap, structured data
    const [robotsTxt, llms, sitemap] = await Promise.all([get(`${origin}/robots.txt`), get(`${origin}/llms.txt`, 'HEAD'), get(`${origin}/sitemap.xml`)])
    return {
        ms: Date.now() - t0,
        pages: pages.length,
        links: targets.length,
        findings,
        passed,
        ai: {
            robots: robotsTxt.status === 200,
            bots: BOTS.map(b => ({ ...b, allowed: robotsTxt.status !== 200 || allowed(robotsTxt.html, b.name, `/${routing.defaultLocale}`) })),
            llms: llms.status === 200,
            sitemap: sitemap.status === 200 ? (sitemap.html.match(/<loc>/g) ?? []).length : null,
            structured,
        },
    }
}

/** The back office page to change what a finding is about, if any. */
export function editorFor(page: string) {
    const m = /^\/(?:en|th|cn)\/(about\/people|insight)\/([a-z0-9-]+)$/.exec(page)
    return m ? `/admin/${m[1] === 'insight' ? 'insights' : 'people'}/${m[2]}` : null
}
