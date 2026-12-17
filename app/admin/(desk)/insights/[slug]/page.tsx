import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { canDiscard, canPublish, photoNames } from '@/app/admin/content-actions'
import InsightEditor from '@/components/desk/InsightEditor'
import type { Article, Topic } from '@/data/articles'
import { GROUP_TITLES, RANK_TITLES } from '@/data/people'
import { SERVICES } from '@/data/services'
import type { PersonDoc } from '@/lib/content'
import { personSort, stateOf, working } from '@/lib/content-admin'
import { dateTime } from '@/lib/desk'
import { deskUser, insightPublishers } from '@/lib/desk-session'
import prisma from '@/lib/prisma'

export const metadata = { title: 'Insight' }

const TOPICS: Topic[] = ['corporate', 'boi', 'realestate', 'banking', 'immigration', 'employment', 'ip', 'pdpa', 'tax', 'litigation']

export default async function InsightPage({ params }: { params: Promise<{ slug: string }> }) {
    await deskUser()
    const { slug } = await params
    const [publisher, photos, rows] = await Promise.all([canPublish('insight'), photoNames(), prisma.webPerson.findMany({ where: { hidden: false }, orderBy: { order: 'asc' } })])
    const people = rows.map(r => working<PersonDoc>(r).person)
        .sort((a, b) => { const [ag, ar] = personSort(a), [bg, br] = personSort(b); return ag - bg || ar - br })
        .map(p => ({ slug: p.slug, name: p.name, role: p.title?.en ?? `${p.rank ? RANK_TITLES[p.rank].en : ''}, ${GROUP_TITLES[p.group].en}` }))
    const topics = TOPICS.map(key => ({ key, title: SERVICES.find(s => s.key === key)?.title.en ?? key }))
    const publishers = await insightPublishers()
    const others = await prisma.webInsight.findMany({ where: { slug: { not: slug } } })
    const titles = others.map(r => working<Article>(r).title).filter(Boolean)
    const shared = { canPublish: publisher, topics, people, photos, publishers, titles }

    if (slug === 'new') {
        const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' }).format(new Date())
        const blank: Article = { slug: '', date: today, topics: [], authors: [], photo: photos[0] ?? '', closing: photos[1] ?? photos[0] ?? '', title: '', standfirst: '', takeaways: [''], sections: [{ id: '', title: '', blocks: [] }], references: '' }
        return (
            <div className="mx-auto max-w-6xl">
                <Back />
                <h1 className="mt-2 text-[2rem] leading-tight font-medium">Write an insight</h1>
                <p className="mt-1 mb-8 max-w-2xl text-ink-soft">Saved here first. It shows on the website once an admin publishes it.</p>
                <InsightEditor slug={null} initial={blank} state={null} history={[]} {...shared} />
            </div>
        )
    }

    if (!/^[a-z0-9-]{1,120}$/.test(slug)) notFound()
    const row = await prisma.webInsight.findUnique({ where: { slug } })
    if (!row) notFound()
    const a = working<Article>(row)
    const changes = await prisma.contentChange.findMany({ where: { kind: 'insight', slug }, orderBy: { createdAt: 'desc' }, take: 12 })
    const history = changes.map(c => ({ when: dateTime(c.createdAt), who: c.userName, what: c.what }))
    if (row.publishedAt && !changes.length) history.push({ when: dateTime(row.publishedAt), who: row.publishedBy ?? '', what: 'On the website' })

    return (
        <div className="mx-auto max-w-6xl">
            <Back />
            <h1 className="mt-2 text-[2rem] leading-tight font-medium">{a.title}</h1>
            <p className="mt-1 mb-8 text-ink-soft">
                {row.published && !row.hidden
                    ? <>On the website at <a className="underline decoration-gold underline-offset-4" href={`/en/insight/${slug}`} target="_blank" rel="noopener">/insight/{slug.length > 50 ? `${slug.slice(0, 50)}…` : slug}</a></>
                    : 'Not on the website'}
            </p>
            <InsightEditor slug={slug} initial={a} state={stateOf(row)} history={history} canDiscard={await canDiscard('insight', slug)} {...shared} />
        </div>
    )
}

const Back = () => (
    <Link href="/admin/insights" className="inline-flex min-h-11 items-center gap-2 text-ink-soft hover:text-ink">
        <ArrowLeft size={17} strokeWidth={1.75} aria-hidden />Insights
    </Link>
)
