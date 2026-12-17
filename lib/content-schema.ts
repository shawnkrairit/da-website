import { z } from 'zod'
import { GROUP_ORDER, HEAD_KEYS, RANKS } from '@/data/people'
import { SERVICES } from '@/data/services'
import { PICTURE_FILE } from '@/lib/insight-picture'

/**
 * What the back office may save for a person or an article: the same shapes as data/people.ts, data/profiles.ts and
 * data/articles.ts, checked here so a page never meets a broken record. Thai and Chinese may be left empty: the page
 * then shows the English (lib/content.ts).
 */
const text = (max: number) => z.string().trim().max(max)
export const Localised = z.object({ en: text(4000), th: text(4000), cn: text(4000) })
const Slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Lower-case letters, numbers and single hyphens only').max(120)
const Group = z.enum(GROUP_ORDER as [string, ...string[]])
const HEADED = HEAD_KEYS as [string, ...string[]]

export const PersonSchema = z.object({
    slug: Slug,
    group: Group,
    rank: z.enum(RANKS as [string, ...string[]]).optional(),
    name: text(120).min(2, 'The English name is needed'),
    nameTh: text(120).optional(),
    nameCn: text(120).optional(),
    title: Localised.optional(),
    href: z.string().startsWith('/').max(120).optional(),
    head: z.enum(HEADED).optional(),
}).refine(p => p.group !== 'executive' || !!p.title?.en, { message: 'A title is needed in the executive office', path: ['title'] })
  .refine(p => p.group === 'executive' || !!p.rank, { message: 'Choose a rank', path: ['rank'] })

export const ProfileSchema = z.object({
    email: z.string().trim().email('Not an email address').max(200),
    shared: z.boolean(),
    line: z.literal('immigration').optional(),
    linkedin: z.string().trim().url('Not a web address').refine(u => /^https:\/\/([a-z]+\.)?linkedin\.com\//.test(u), 'Must be a linkedin.com address').optional(),
    bio: z.array(Localised).min(1, 'Write at least one paragraph').max(12),
    education: z.array(Localised).max(12),
    admissions: z.array(Localised).max(12),
    languages: z.array(Localised).max(12),
    areas: z.array(z.enum(SERVICES.map(s => s.key) as [string, ...string[]])).max(12),
})

export const PersonDocSchema = z.object({ person: PersonSchema, profile: ProfileSchema.nullable() })

const Period = z.object({ value: text(40).min(1), days: z.number().int().positive().max(100000), what: text(200).min(1), from: text(200).min(1) })
const Block = z.union([
    z.object({ p: text(6000).min(1) }),
    z.object({ list: z.array(text(1000).min(1)).min(1).max(40), ordered: z.boolean().optional() }),
    z.object({ pull: text(400).min(1) }),
    z.object({ periods: z.array(Period).min(1).max(6), title: text(200).min(1), note: text(400).optional() }),
    z.object({ h: text(200).min(1) }),
    z.object({ quote: text(6000).min(1) }),
    z.object({ head: z.array(text(200)).min(1).max(8), rows: z.array(z.array(text(1000))).min(1).max(60) })
        .refine(t => t.rows.every(r => r.length === t.head.length), 'Every row of a table needs as many cells as its head')
        .refine(t => t.head.some(Boolean), 'Give the head of a table at least one heading'),
    z.object({ bars: z.array(z.object({ label: text(120).min(1), value: z.number().finite().min(0).max(1e15) })).min(1).max(12), title: text(200).min(1), unit: text(24).optional(), note: text(400).optional() })
        .refine(c => c.bars.some(x => x.value > 0), 'Every bar of a chart is 0'),
    z.object({ picture: z.string().regex(PICTURE_FILE), alt: text(400).min(1, 'Write what the picture shows'), caption: text(400).optional() }),
])
const Photo = z.string().regex(/^[a-z0-9-]+$/).max(80)

export const ArticleSchema = z.object({
    slug: Slug,
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date'),
    topics: z.array(z.enum(['corporate', 'boi', 'realestate', 'banking', 'immigration', 'employment', 'ip', 'pdpa', 'tax', 'litigation'])).min(1, 'Choose at least one topic').max(4),
    authors: z.array(Slug).min(1, 'Choose at least one author').max(10),
    photo: Photo,
    focus: z.string().regex(/^\d{1,3}% \d{1,3}%$/).optional(),
    closing: Photo,
    title: text(200).min(5, 'Write a title'),
    standfirst: text(1200).min(20, 'Write the opening paragraph'),
    // an article brought over from the old website may have none
    takeaways: z.array(text(900).min(1)).max(6),
    // only the first section may go without a heading: the text that opens the article
    sections: z.array(z.object({ id: Slug, title: text(200), blocks: z.array(Block).min(1) })).min(1, 'Write at least one section').max(20)
        .refine(ss => ss.every((s, i) => i === 0 || s.title.length > 0), 'Give every section after the first a title'),
    references: text(2000),
})

export type PersonDocInput = z.infer<typeof PersonDocSchema>
export type ArticleInput = z.infer<typeof ArticleSchema>
