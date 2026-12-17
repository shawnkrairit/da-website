import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { canDiscard, canPublish } from '@/app/admin/content-actions'
import PersonEditor from '@/components/desk/PersonEditor'
import { SERVICES } from '@/data/services'
import type { PersonDoc } from '@/lib/content'
import { blankProfile, stateOf, working } from '@/lib/content-admin'
import { dateTime } from '@/lib/desk'
import { deskUser } from '@/lib/desk-session'
import prisma from '@/lib/prisma'

export const metadata = { title: 'Person' }

export default async function PersonPage({ params }: { params: Promise<{ slug: string }> }) {
    await deskUser()
    const { slug } = await params
    const services = SERVICES.map(s => ({ key: s.key, title: s.title.en }))
    const publisher = await canPublish('person')

    if (slug === 'new') {
        const blank: PersonDoc = { person: { slug: '', group: 'corporate', rank: 'associate', name: '' }, profile: blankProfile() }
        return (
            <div className="mx-auto max-w-6xl">
                <Back />
                <h1 className="mt-2 text-[2rem] leading-tight font-medium">Add a person</h1>
                <p className="mt-1 mb-8 max-w-2xl text-ink-soft">Saved here first. The person shows on the website once an admin publishes them.</p>
                <PersonEditor slug={null} initial={blank} state={null} canPublish={publisher} history={[]} services={services} />
            </div>
        )
    }

    if (!/^[a-z0-9-]{1,120}$/.test(slug)) notFound()
    const row = await prisma.webPerson.findUnique({ where: { slug } })
    if (!row) notFound()
    const doc = working<PersonDoc>(row)
    const changes = await prisma.contentChange.findMany({ where: { kind: 'person', slug }, orderBy: { createdAt: 'desc' }, take: 12 })
    const history = changes.map(c => ({ when: dateTime(c.createdAt), who: c.userName, what: c.what }))
    if (row.publishedAt && !changes.length) history.push({ when: dateTime(row.publishedAt), who: row.publishedBy ?? '', what: 'On the website' })

    return (
        <div className="mx-auto max-w-6xl">
            <Back />
            <h1 className="mt-2 text-[2rem] leading-tight font-medium">{doc.person.name}</h1>
            <p className="mt-1 mb-8 text-ink-soft">
                {row.published && !row.hidden
                    ? <>On the website at <a className="underline decoration-gold underline-offset-4" href={doc.person.href ? `/en${doc.person.href}` : `/en/about/people/${slug}`} target="_blank" rel="noopener">/about/people/{slug}</a></>
                    : 'Not on the website'}
            </p>
            <PersonEditor slug={slug} initial={doc} state={stateOf(row)} canPublish={publisher} canDiscard={await canDiscard('person', slug)} history={history} services={services} />
        </div>
    )
}

const Back = () => (
    <Link href="/admin/people" className="inline-flex min-h-11 items-center gap-2 text-ink-soft hover:text-ink">
        <ArrowLeft size={17} strokeWidth={1.75} aria-hidden />People
    </Link>
)
